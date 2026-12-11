/* =========================================================================
   دمج هندسة المدينة الثابتة — تقليل استدعاءات الرسم من آلاف إلى عشرات
   ========================================================================= */

CityBuilder.prototype.optimizeStaticScene = function () {
  if (this._staticOptimized) return;
  this._staticOptimized = true;

  const scene = this.scene;
  const skip = new Set();
  const skipTree = (obj) => {
    if (!obj) return;
    obj.traverse((o) => skip.add(o));
  };

  // كل ما تغيّر حالته أو مواده أثناء اللعب يبقى منفصلاً
  if (this.gate) skipTree(this.gate.group);
  for (const beacon of this.beacons || []) skipTree(beacon);
  for (const hazard of this.carHazards || []) skipTree(hazard.mesh);
  for (const dynamic of this.landmarkDynamic || []) skipTree(dynamic);

  const animatedMaterials = new Set();
  for (const mat of this.signMaterials || []) animatedMaterials.add(mat.uuid);

  const buckets = new Map();
  scene.traverse((mesh) => {
    if (!mesh.isMesh || mesh.isInstancedMesh || !mesh.visible || skip.has(mesh)) return;
    if (Array.isArray(mesh.material)) return;
    const mat = mesh.material;
    if (!mat || mat.isShaderMaterial || animatedMaterials.has(mat.uuid)) return;

    const attrs = Object.keys(mesh.geometry.attributes).sort().join(',');
    const key = `${mat.uuid}|${attrs}|${mesh.renderOrder || 0}`;
    let bucket = buckets.get(key);
    if (!bucket) {
      bucket = { material: mat, renderOrder: mesh.renderOrder || 0, meshes: [], cast: false, receive: false };
      buckets.set(key, bucket);
    }
    bucket.meshes.push(mesh);
    bucket.cast = bucket.cast || mesh.castShadow;
    bucket.receive = bucket.receive || mesh.receiveShadow;
  });

  const mergedMeshes = [];
  let sourceCount = 0;

  for (const bucket of buckets.values()) {
    if (bucket.meshes.length < 2) continue;

    const geometries = [];
    for (const mesh of bucket.meshes) {
      const source = mesh.geometry;
      let geo = source.index ? source.toNonIndexed() : source.clone();
      geo.applyMatrix4(mesh.matrixWorld);

      // توحيد الخصائص حتى تقبل الهندسة الدمج
      for (const name of Object.keys(geo.attributes)) {
        if (name !== 'position' && name !== 'normal' && name !== 'uv') geo.deleteAttribute(name);
      }
      if (!geo.attributes.normal) geo.computeVertexNormals();
      if (!geo.attributes.uv) {
        const count = geo.attributes.position.count;
        geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(count * 2), 2));
      }
      geo.clearGroups();
      geometries.push(geo);
    }

    let merged = null;
    try {
      merged = mergeGeometries(geometries, false);
    } catch (err) {
      merged = null;
    }
    for (const geo of geometries) geo.dispose();

    if (!merged) continue;
    merged.computeBoundingSphere();

    const mesh = new THREE.Mesh(merged, bucket.material);
    mesh.castShadow = bucket.cast && SETTINGS.quality !== 'low';
    mesh.receiveShadow = bucket.receive;
    mesh.userData.castShadowSource = bucket.cast;
    mesh.renderOrder = bucket.renderOrder;
    mesh.matrixAutoUpdate = false;
    mesh.updateMatrix();
    mesh.userData.cityStaticMerged = true;
    scene.add(mesh);
    mergedMeshes.push(mesh);

    for (const source of bucket.meshes) {
      source.visible = false;
      sourceCount++;
    }
  }

  this.staticMergedMeshes = mergedMeshes;
  if (sourceCount > 0) {
    console.info(`[SHADOWS] static merge: ${sourceCount} meshes → ${mergedMeshes.length} draw calls`);
  }
};

CityBuilder.prototype.applyStaticShadowQuality = function (quality) {
  const cast = quality !== 'low';
  for (const mesh of this.staticMergedMeshes || []) {
    mesh.castShadow = cast && mesh.userData.castShadowSource !== false;
  }
};

/* =========================================================================
   دمج أجزاء الهيكل الصلبة — شخصيات، كائنات، محطات
   يدمج الأشقاء الثابتين داخل كل مفصل مع الحفاظ على العقد المتحركة
   ========================================================================= */

function bakeMergeGeometry(mesh, matrix, index) {
  const source = mesh.geometry;
  let geo = source.index ? source.toNonIndexed() : source.clone();
  geo.applyMatrix4(matrix);
  for (const name of Object.keys(geo.attributes)) {
    if (name !== 'position' && name !== 'normal' && name !== 'uv') geo.deleteAttribute(name);
  }
  if (!geo.attributes.normal) geo.computeVertexNormals();
  if (!geo.attributes.uv) {
    geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(geo.attributes.position.count * 2), 2));
  }
  geo.clearGroups();
  return geo;
}

function mergeRigidMeshes(target, excludeGroups = null, excludeMeshes = null) {
  if (!target) return 0;
  target.updateWorldMatrix(true, true);
  const invWorld = new THREE.Matrix4().copy(target.matrixWorld).invert();
  const buckets = new Map();
  const localMatrix = new THREE.Matrix4();

  const collect = (node) => {
    for (const child of node.children) {
      if (excludeGroups && excludeGroups.has(child)) continue;
      if (excludeMeshes && excludeMeshes.has(child)) continue;
      if (child.isMesh) {
        if (child.isInstancedMesh || !child.visible) continue;
        const mat = child.material;
        if (!mat || Array.isArray(mat) || mat.isShaderMaterial) continue;
        const attrs = Object.keys(child.geometry.attributes).sort().join(',');
        const key = `${mat.uuid}|${attrs}|${child.renderOrder || 0}`;
        let bucket = buckets.get(key);
        if (!bucket) {
          bucket = { material: mat, renderOrder: child.renderOrder || 0, meshes: [], cast: false, receive: false };
          buckets.set(key, bucket);
        }
        bucket.meshes.push(child);
        bucket.cast = bucket.cast || child.castShadow;
        bucket.receive = bucket.receive || child.receiveShadow;
      } else if (child.isGroup || child.isObject3D) {
        if (child.isSprite || child.isLight || child.isPoints || child.isLine) continue;
        collect(child);
      }
    }
  };
  collect(target);

  let mergedCount = 0;
  let sourceCount = 0;
  for (const bucket of buckets.values()) {
    if (bucket.meshes.length < 2) continue;
    const geometries = [];
    for (const mesh of bucket.meshes) {
      localMatrix.copy(invWorld).multiply(mesh.matrixWorld);
      geometries.push(bakeMergeGeometry(mesh, localMatrix));
    }
    let merged = null;
    try {
      merged = mergeGeometries(geometries, false);
    } catch (err) {
      merged = null;
    }
    for (const geo of geometries) geo.dispose();
    if (!merged) continue;
    merged.computeBoundingSphere();

    const mesh = new THREE.Mesh(merged, bucket.material);
    mesh.castShadow = bucket.cast;
    mesh.receiveShadow = bucket.receive;
    mesh.renderOrder = bucket.renderOrder;
    mesh.matrixAutoUpdate = false;
    mesh.updateMatrix();
    mesh.userData.rigMerged = true;
    target.add(mesh);
    for (const source of bucket.meshes) {
      source.visible = false;
      sourceCount++;
    }
    mergedCount++;
  }
  return mergedCount;
}

function mergeCharacterRig(character) {
  const { hips, chest, headGroup, spine, arms, legs, gun } = character;
  mergeRigidMeshes(hips, new Set([chest, legs.R.hip, legs.L.hip]));
  mergeRigidMeshes(spine, new Set([chest]));
  mergeRigidMeshes(chest, new Set([headGroup, arms.R.shoulder, arms.L.shoulder]));
  mergeRigidMeshes(headGroup, new Set(character.eyeGroups));
  for (const name of ['R', 'L']) {
    mergeRigidMeshes(arms[name].shoulder, new Set([arms[name].elbow]));
    mergeRigidMeshes(arms[name].elbow, new Set([arms[name].wrist]));
    mergeRigidMeshes(arms[name].wrist, gun ? new Set([gun]) : null);
    mergeRigidMeshes(legs[name].hip, new Set([legs[name].knee]));
    mergeRigidMeshes(legs[name].knee);
  }
  if (gun) {
    mergeRigidMeshes(gun, null, new Set(character.muzzleFlashObjects));
  }
}

