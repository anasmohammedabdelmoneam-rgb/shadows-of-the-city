/* =========================================================================
   السكان والمدنيون — نماذج بشرية خفيفة بالكامل عبر InstancedMesh
   أجساد مستديرة، أذرع وأرجل مفصلية، ملامح وجه، وحركة مشي طبيعية
   يتجولون في المدينة، ويفرّون ويهرعون عند ظهور الوحوش أو سماع إطلاق النار
   ========================================================================= */

/* أبعاد الهيكل المدني (بالمتر) — الأقدام على الأرض */
const CIV_HIP_Y = 0.93;
const CIV_HIP_X = 0.08;
const CIV_KNEE_DROP = 0.43;
const CIV_SHOULDER_Y = 1.375;
const CIV_SHOULDER_X = 0.205;
const CIV_TOP_Y = 1.8;

const CIV_WHITE = new THREE.Color(0xffffff);

/* إضافة لون رؤوس للهندسة حتى نستطيع تلوين أجزاء الجسم داخل النموذج الواحد */
function civPaint(geometry, color) {
  const count = geometry.attributes.position.count;
  const colors = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    colors[i * 3] = color.r;
    colors[i * 3 + 1] = color.g;
    colors[i * 3 + 2] = color.b;
  }
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  return geometry;
}

/* تجهيز قطعة: تحويل إلى non-indexed ثم تحجيم/تدوير/إزاحة ثم تلوين */
function civPart(geometry, color, opts = {}) {
  let geo = geometry.index ? geometry.toNonIndexed() : geometry;
  const sx = opts.sx ?? 1, sy = opts.sy ?? 1, sz = opts.sz ?? 1;
  if (sx !== 1 || sy !== 1 || sz !== 1) geo.scale(sx, sy, sz);
  if (opts.rx) geo.rotateX(opts.rx);
  if (opts.ry) geo.rotateY(opts.ry);
  if (opts.rz) geo.rotateZ(opts.rz);
  if (opts.x || opts.y || opts.z) geo.translate(opts.x || 0, opts.y || 0, opts.z || 0);
  return civPaint(geo, color);
}

function civLathe(profile, segments, zScale, color) {
  const points = profile.map(([r, y]) => new THREE.Vector2(r, y));
  return civPart(new THREE.LatheGeometry(points, segments), color, { sz: zScale });
}

function civMerge(parts) {
  const merged = mergeGeometries(parts, false);
  for (const g of parts) g.dispose();
  return merged;
}

/* ------------------------------- الجذع ------------------------------- */
function makeCivilianBodyGeometry() {
  const parts = [];
  const cloth = CIV_WHITE;
  const dark = new THREE.Color(0.22, 0.22, 0.22);

  // قميص بخصر طبيعي وأكتاف منحدرة
  parts.push(civLathe([
    [0.150, 0.93],
    [0.156, 1.00],
    [0.152, 1.06],
    [0.158, 1.14],
    [0.172, 1.24],
    [0.180, 1.32],
    [0.172, 1.39],
    [0.146, 1.445],
    [0.084, 1.482]
  ], 22, 0.68, cloth));

  // حوض وشورت بقطعة واحدة تمنع انتفاخ منطقة المنشعب
  parts.push(civLathe([
    [0.156, 0.982],
    [0.160, 0.945],
    [0.156, 0.905],
    [0.149, 0.865],
    [0.144, 0.815],
    [0.140, 0.775]
  ], 20, 0.70, cloth));

  // فتحتا أرجل الشورت (تختفي تحت البنطال الطويل)
  for (const side of [-1, 1]) {
    parts.push(civPart(
      new THREE.CylinderGeometry(0.094, 0.086, 0.24, 12),
      cloth,
      { x: side * CIV_HIP_X, y: 0.845, sz: 0.92 }
    ));
  }

  // حزام داكن
  parts.push(civPart(
    new THREE.CylinderGeometry(0.158, 0.161, 0.045, 14),
    dark,
    { y: 0.972, sz: 0.71 }
  ));

  // ياقة القميص
  parts.push(civPart(
    new THREE.TorusGeometry(0.066, 0.008, 6, 16),
    cloth,
    { y: 1.484, sy: 0.72, rx: Math.PI / 2 }
  ));

  // كتفان مستديران يدمجان الكم مع القميص
  for (const side of [-1, 1]) {
    parts.push(civPart(
      new THREE.SphereGeometry(0.062, 10, 8),
      cloth,
      { x: side * 0.185, y: 1.385, sy: 0.62, sz: 0.72 }
    ));
  }

  return civMerge(parts);
}

/* ------------------------------- الرأس ------------------------------- */
function makeCivilianHeadGeometry() {
  const parts = [];
  const skin = CIV_WHITE;
  const eye = new THREE.Color(0.045, 0.035, 0.03);
  const brow = new THREE.Color(0.16, 0.10, 0.065);
  const lip = new THREE.Color(0.55, 0.27, 0.23);

  // رقبة ظاهرة
  parts.push(civPart(new THREE.CylinderGeometry(0.049, 0.057, 0.16, 10), skin, { y: 1.505 }));

  // جمجمة وفك
  parts.push(civPart(new THREE.SphereGeometry(0.112, 18, 14), skin, { y: 1.65, z: 0.002, sy: 1.05, sz: 0.96 }));
  parts.push(civPart(new THREE.SphereGeometry(0.083, 14, 10), skin, { y: 1.594, z: 0.02, sy: 0.8, sz: 0.86 }));

  // أذنان
  for (const side of [-1, 1]) {
    parts.push(civPart(new THREE.SphereGeometry(0.022, 8, 6), skin, {
      x: side * 0.104, y: 1.645, sy: 0.72, sx: 0.34, sz: 0.5
    }));
  }

  // أنف صغير طبيعي
  parts.push(civPart(new THREE.BoxGeometry(0.016, 0.038, 0.026), skin, { y: 1.648, z: 0.096, rx: 0.1 }));
  parts.push(civPart(new THREE.SphereGeometry(0.014, 8, 6), skin, { y: 1.631, z: 0.108, sy: 0.82, sz: 0.9 }));

  // عيون وحواجب
  for (const side of [-1, 1]) {
    parts.push(civPart(new THREE.SphereGeometry(0.012, 10, 8), eye, {
      x: side * 0.041, y: 1.662, z: 0.104, sy: 0.7, sz: 0.5
    }));
    parts.push(civPart(new THREE.BoxGeometry(0.042, 0.008, 0.012), brow, {
      x: side * 0.042, y: 1.687, z: 0.1, rz: side * 0.09
    }));
  }

  // فم
  parts.push(civPart(new THREE.BoxGeometry(0.036, 0.005, 0.006), lip, { y: 1.588, z: 0.09 }));

  return civMerge(parts);
}

/* ------------------------------- الشعر ------------------------------- */
function makeCivilianHairShortGeometry() {
  const parts = [];
  const hair = CIV_WHITE;
  // قبعة علوية تنتهي فوق الحواجب حتى تبقى العيون ظاهرة
  parts.push(civPart(
    new THREE.SphereGeometry(0.121, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.4),
    hair,
    { y: 1.66, z: -0.002, sx: 1.02, sy: 1.0, sz: 1.06 }
  ));
  // كتلة خلفية تغطي مؤخرة الرأس وجوانبه وتتراكب مع القبعة
  parts.push(civPart(new THREE.SphereGeometry(0.104, 14, 10), hair, {
    y: 1.655, z: -0.038, sx: 1.16, sy: 1.06, sz: 0.86
  }));
  // غرة أمامية خفيفة فوق الحواجب
  parts.push(civPart(new THREE.BoxGeometry(0.115, 0.028, 0.036), hair, {
    y: 1.713, z: 0.086, rx: 0.42, rz: 0.04
  }));
  return civMerge(parts);
}

function makeCivilianHairLongGeometry() {
  const parts = [];
  const hair = CIV_WHITE;
  parts.push(civPart(
    new THREE.SphereGeometry(0.121, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.4),
    hair,
    { y: 1.66, z: -0.002, sx: 1.02, sy: 1.0, sz: 1.06 }
  ));
  // كتلة شعر خلفية طويلة تتراكب مع القبعة وتمتد إلى الكتفين
  parts.push(civPart(new THREE.SphereGeometry(0.114, 14, 12), hair, {
    y: 1.607, z: -0.036, sx: 1.12, sy: 1.4, sz: 0.72
  }));
  // كعكة/ربطة أعلى الخلف
  parts.push(civPart(new THREE.SphereGeometry(0.05, 10, 8), hair, { y: 1.748, z: -0.062, sy: 0.88 }));
  // خصلتان جانبيتان مستديرتان خلف الأذنين
  for (const side of [-1, 1]) {
    parts.push(civPart(new THREE.CapsuleGeometry(0.014, 0.15, 4, 8), hair, {
      x: side * 0.106, y: 1.598, z: -0.018, rz: side * -0.03, sx: 0.9, sz: 0.8
    }));
  }
  // غرة أمامية مائلة
  parts.push(civPart(new THREE.BoxGeometry(0.118, 0.03, 0.036), hair, {
    y: 1.713, z: 0.086, rx: 0.42, rz: -0.06
  }));
  return civMerge(parts);
}

/* ------------------------------- الأطراف ------------------------------- */
function makeCivilianArmGeometry() {
  const parts = [];
  const skin = CIV_WHITE;

  // عضد وساعد بقطعة واحدة ناعمة بدون خطوط مفاصل
  const profile = [
    [0.029, -0.552],
    [0.031, -0.50],
    [0.034, -0.42],
    [0.037, -0.36],
    [0.040, -0.30],
    [0.0415, -0.24],
    [0.044, -0.12],
    [0.047, -0.04],
    [0.048, 0.0]
  ];
  parts.push(civPart(
    new THREE.LatheGeometry(profile.map(([r, y]) => new THREE.Vector2(r, y)), 12),
    skin,
    { sz: 0.95 }
  ));

  // رسغ وكف مستدير
  parts.push(civPart(new THREE.SphereGeometry(0.03, 8, 6), skin, { y: -0.556, sy: 0.85 }));
  parts.push(civPart(new THREE.SphereGeometry(0.036, 10, 8), skin, {
    y: -0.588, z: 0.006, sx: 0.85, sy: 1.22, sz: 0.62
  }));

  return civMerge(parts);
}

/* كم قصير يتحرك مع الذراع — يُلوَّن بلون القميص */
function makeCivilianSleeveGeometry() {
  const parts = [];
  const cloth = CIV_WHITE;
  parts.push(civPart(new THREE.SphereGeometry(0.068, 12, 8), cloth, { y: 0.002, sy: 0.86, sz: 0.94 }));
  parts.push(civPart(new THREE.CylinderGeometry(0.068, 0.055, 0.175, 12), cloth, { y: -0.085, sz: 0.94 }));
  return civMerge(parts);
}

function makeCivilianThighGeometry() {
  const parts = [];
  const skin = CIV_WHITE;
  parts.push(civPart(new THREE.CylinderGeometry(0.084, 0.064, 0.41, 10), skin, { y: -0.21, sz: 0.94 }));
  parts.push(civPart(new THREE.SphereGeometry(0.066, 10, 8), skin, { y: -0.43, sz: 0.95 }));
  return civMerge(parts);
}

function makeCivilianShinGeometry() {
  const parts = [];
  const skin = CIV_WHITE;
  const shoe = new THREE.Color(0.085, 0.085, 0.09);
  const sole = new THREE.Color(0.16, 0.16, 0.17);

  parts.push(civPart(new THREE.CylinderGeometry(0.06, 0.044, 0.40, 10), skin, { y: -0.20, sz: 0.95 }));
  parts.push(civPart(new THREE.SphereGeometry(0.044, 8, 6), skin, { y: -0.397, sy: 0.8 }));

  // حذاء مستدير طبيعي بدل الصندوق
  parts.push(civPart(new THREE.SphereGeometry(0.067, 12, 8), shoe, {
    y: -0.442, z: 0.052, sx: 0.80, sy: 0.62, sz: 1.72
  }));
  parts.push(civPart(new THREE.BoxGeometry(0.104, 0.026, 0.235), sole, { y: -0.474, z: 0.05 }));
  parts.push(civPart(new THREE.SphereGeometry(0.058, 10, 8), shoe, {
    y: -0.452, z: 0.145, sx: 0.85, sy: 0.5, sz: 0.7
  }));

  return civMerge(parts);
}

class CivilianSystem {
  constructor(scene, nav, city) {
    this.scene = scene;
    this.nav = nav;
    this.city = city;
    this.list = [];
    this.total = 28;
    this._threatTimer = 0;
    this._startleAt = -9;
    this._panicSprite = null;
    this._panicTarget = null;
    this._tmp = new THREE.Vector3();

    // مصفوفات مؤقتة تُعاد استخدامها كل إطار
    this._mBase = new THREE.Matrix4();
    this._mHip = new THREE.Matrix4();
    this._mThigh = new THREE.Matrix4();
    this._mKnee = new THREE.Matrix4();
    this._mShin = new THREE.Matrix4();
    this._mShoulder = new THREE.Matrix4();
    this._mArm = new THREE.Matrix4();
    this._mHidden = new THREE.Matrix4().makeScale(0.0001, 0.0001, 0.0001);
    this._mHidden.setPosition(0, -50, 0);
    this._vPivot = new THREE.Vector3();
    this._vPos = new THREE.Vector3();
    this._vScale = new THREE.Vector3();
    this._qYaw = new THREE.Quaternion();
    this._qSwing = new THREE.Quaternion();
    this._qKnee = new THREE.Quaternion();
    this._qArm = new THREE.Quaternion();
    this._qSplay = new THREE.Quaternion();
    this._qIdle = new THREE.Quaternion();
    this._one = new THREE.Vector3(1, 1, 1);
    this._axisX = new THREE.Vector3(1, 0, 0);
    this._axisY = new THREE.Vector3(0, 1, 0);
    this._axisZ = new THREE.Vector3(0, 0, 1);

    const bodyGeo = makeCivilianBodyGeometry();
    const headGeo = makeCivilianHeadGeometry();
    const hairShortGeo = makeCivilianHairShortGeometry();
    const hairLongGeo = makeCivilianHairLongGeometry();
    const armGeo = makeCivilianArmGeometry();
    const sleeveGeo = makeCivilianSleeveGeometry();
    const thighGeo = makeCivilianThighGeometry();
    const shinGeo = makeCivilianShinGeometry();

    // مادة واحدة مع ألوان رؤوس + لون لكل نسخة
    const mat = new THREE.MeshStandardMaterial({
      roughness: 0.8,
      metalness: 0.02,
      vertexColors: true
    });
    this.material = mat;

    const makeMesh = (geo, cast) => {
      const mesh = new THREE.InstancedMesh(geo, mat, this.total);
      mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      mesh.frustumCulled = false;
      mesh.castShadow = cast && SETTINGS.quality !== 'low';
      mesh.receiveShadow = false;
      scene.add(mesh);
      return mesh;
    };

    this.bodies = makeMesh(bodyGeo, true);
    this.heads = makeMesh(headGeo, true);
    this.hairs = makeMesh(hairShortGeo, false);
    this.hairsLong = makeMesh(hairLongGeo, false);
    this.armsL = makeMesh(armGeo, false);
    this.armsR = makeMesh(armGeo, false);
    this.sleevesL = makeMesh(sleeveGeo, false);
    this.sleevesR = makeMesh(sleeveGeo, false);
    this.thighsL = makeMesh(thighGeo, true);
    this.thighsR = makeMesh(thighGeo, true);
    this.shinsL = makeMesh(shinGeo, true);
    this.shinsR = makeMesh(shinGeo, true);

    this.meshes = [
      this.bodies, this.heads, this.hairs, this.hairsLong,
      this.armsL, this.armsR, this.sleevesL, this.sleevesR,
      this.thighsL, this.thighsR, this.shinsL, this.shinsR
    ];

    this.spawnPopulation();
    this.buildPanicSprite();
    GAME.civilians = this;
  }

  buildPanicSprite() {
    const tex = makeTextTexture('!', { w: 96, h: 128, size: 102, color: '#ffe1e5', glow: '#ff354e', stroke: '#ff354e' });
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({
      map: tex,
      transparent: true,
      depthWrite: false,
      toneMapped: false
    }));
    sprite.scale.set(0.62, 0.82, 1);
    sprite.visible = false;
    sprite.renderOrder = 8;
    this.scene.add(sprite);
    this._panicSprite = sprite;
  }

  spawnPopulation() {
    const anchors = [
      [0, 109], [6, 103], [-7, 99], [11, 111], [-13, 108], [3, 87],
      [-12, 82], [15, 91], [-21, 113], [20, 101], [-3, 118], [26, 112]
    ];
    for (const site of Object.values(this.city.landmarks || {})) {
      anchors.push([site.x - 4.5, site.z + 11.5]);
      anchors.push([site.x + 5, site.z + 12.5]);
    }
    const villa = this.city.villa;
    if (villa && villa.gate) {
      anchors.push([villa.gate.x - 3, villa.gate.z + 5]);
      anchors.push([villa.gate.x - 6, villa.gate.z - 5]);
    }
    while (anchors.length < this.total) {
      anchors.push([rand(-110, 110), rand(-110, 110)]);
    }

    const clothes = [
      0x495a70, 0x6b4a3d, 0x3d5646, 0x6f6049, 0x50445f, 0x2f4658,
      0x5a3b42, 0x3a3f45, 0x77584b, 0x445c62, 0x5c5140, 0x2c3b4d,
      0x6a5a52, 0x384f43, 0x55455e, 0x4d5b55, 0x5b4b3a, 0x33424f
    ];
    const skins = [0xe8bd98, 0xd6a67c, 0xb98358, 0x96603f, 0x74452e, 0xf0c9a7];
    const hairs = [0x17110d, 0x25180f, 0x3a2918, 0x0d0c0b, 0x4a3320, 0x2a2a2a, 0x5a4128];

    const used = [];
    for (let i = 0; i < this.total; i++) {
      const [ax, az] = anchors[i];
      let point = this.nav.nearestWalkableWorld(ax, az);
      if (!point) point = this.nav.randomWalkableInBounds(10);
      let guard = 0;
      while (guard++ < 12 && used.some((u) => Math.hypot(u.x - point.x, u.z - point.z) < 2.2)) {
        point = this.nav.randomWalkableNear(point, 3, 12);
      }
      used.push(point.clone());

      const shorts = Math.random() < 0.42;
      const longHair = Math.random() < 0.46;
      const civ = {
        index: i,
        x: point.x,
        z: point.z,
        yaw: rand(0, Math.PI * 2),
        scale: rand(0.88, 1.06),
        walkPhase: rand(0, Math.PI * 2),
        state: 'wander',
        wait: rand(0, 5),
        targetX: point.x,
        targetZ: point.z,
        speed: rand(1.1, 1.7),
        runSpeed: rand(3.2, 4.2),
        panicUntil: 0,
        retarget: 0,
        threatX: 0,
        threatZ: 0,
        wanderRadius: rand(9, 22),
        bob: rand(0, 1),
        moving: false,
        shorts,
        longHair
      };
      this.pickWanderTarget(civ);
      this.list.push(civ);

      const clothColor = new THREE.Color(choice(clothes));
      const skinColor = new THREE.Color(choice(skins));
      const hairColor = new THREE.Color(choice(hairs));
      const legColor = shorts ? skinColor : clothColor;

      this.bodies.setColorAt(i, clothColor);
      this.heads.setColorAt(i, skinColor);
      this.hairs.setColorAt(i, hairColor);
      this.hairsLong.setColorAt(i, hairColor);
      this.armsL.setColorAt(i, skinColor);
      this.armsR.setColorAt(i, skinColor);
      this.sleevesL.setColorAt(i, clothColor);
      this.sleevesR.setColorAt(i, clothColor);
      this.thighsL.setColorAt(i, legColor);
      this.thighsR.setColorAt(i, legColor);
      this.shinsL.setColorAt(i, legColor);
      this.shinsR.setColorAt(i, legColor);
    }

    for (const mesh of this.meshes) {
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    }
    this.writeMatrices();
  }

  writeMatrices() {
    const base = this._mBase;
    const one = this._one;
    const axisX = this._axisX;
    const axisY = this._axisY;
    const axisZ = this._axisZ;

    for (let i = 0; i < this.list.length; i++) {
      const civ = this.list[i];
      const fleeing = civ.state === 'flee';
      const moving = civ.moving;
      const phase = civ.walkPhase;
      const bob = fleeing
        ? Math.abs(Math.sin(phase * 1.7)) * 0.055
        : moving
          ? Math.abs(Math.sin(phase)) * 0.022
          : 0;

      const sway = fleeing ? Math.sin(phase * 3.2) * 0.06 : 0;
      this._vPos.set(civ.x, bob, civ.z);
      this._vScale.setScalar(civ.scale);
      this._qYaw.setFromAxisAngle(axisY, civ.yaw + sway);
      base.compose(this._vPos, this._qYaw, this._vScale);

      this.bodies.setMatrixAt(i, base);
      this.heads.setMatrixAt(i, base);

      if (civ.longHair) {
        this.hairs.setMatrixAt(i, this._mHidden);
        this.hairsLong.setMatrixAt(i, base);
      } else {
        this.hairs.setMatrixAt(i, base);
        this.hairsLong.setMatrixAt(i, this._mHidden);
      }

      const stride = fleeing ? 0.82 : moving ? 0.52 : 0;
      const armStride = fleeing ? 0.62 : moving ? 0.38 : 0;
      const legL = Math.sin(phase) * stride;
      const legR = Math.sin(phase + Math.PI) * stride;
      const kneeAmp = fleeing ? 0.95 : moving ? 0.55 : 0;
      const kneeL = Math.max(0, -Math.sin(phase + 0.55)) * kneeAmp;
      const kneeR = Math.max(0, -Math.sin(phase + Math.PI + 0.55)) * kneeAmp;
      const idleSway = moving || fleeing ? 0 : Math.sin(GAME.time * 1.6 + civ.bob * 6) * 0.018;
      const armL = -Math.sin(phase) * armStride + idleSway;
      const armR = -Math.sin(phase + Math.PI) * armStride + idleSway;

      // الرجل اليسرى
      this._qSwing.setFromAxisAngle(axisX, legL);
      this._vPivot.set(CIV_HIP_X, CIV_HIP_Y, 0);
      this._mHip.compose(this._vPivot, this._qSwing, one);
      this._mThigh.multiplyMatrices(base, this._mHip);
      this.thighsL.setMatrixAt(i, this._mThigh);
      this._qKnee.setFromAxisAngle(axisX, kneeL);
      this._vPivot.set(0, -CIV_KNEE_DROP, 0);
      this._mKnee.compose(this._vPivot, this._qKnee, one);
      this._mShin.multiplyMatrices(this._mThigh, this._mKnee);
      this.shinsL.setMatrixAt(i, this._mShin);

      // الرجل اليمنى
      this._qSwing.setFromAxisAngle(axisX, legR);
      this._vPivot.set(-CIV_HIP_X, CIV_HIP_Y, 0);
      this._mHip.compose(this._vPivot, this._qSwing, one);
      this._mThigh.multiplyMatrices(base, this._mHip);
      this.thighsR.setMatrixAt(i, this._mThigh);
      this._qKnee.setFromAxisAngle(axisX, kneeR);
      this._vPivot.set(0, -CIV_KNEE_DROP, 0);
      this._mKnee.compose(this._vPivot, this._qKnee, one);
      this._mShin.multiplyMatrices(this._mThigh, this._mKnee);
      this.shinsR.setMatrixAt(i, this._mShin);

      // الذراع اليسرى
      this._qSplay.setFromAxisAngle(axisZ, 0.09);
      this._qArm.setFromAxisAngle(axisX, armL);
      this._qArm.premultiply(this._qSplay);
      this._vPivot.set(CIV_SHOULDER_X, CIV_SHOULDER_Y, 0);
      this._mShoulder.compose(this._vPivot, this._qArm, one);
      this._mArm.multiplyMatrices(base, this._mShoulder);
      this.armsL.setMatrixAt(i, this._mArm);
      this.sleevesL.setMatrixAt(i, this._mArm);

      // الذراع اليمنى
      this._qSplay.setFromAxisAngle(axisZ, -0.09);
      this._qArm.setFromAxisAngle(axisX, armR);
      this._qArm.premultiply(this._qSplay);
      this._vPivot.set(-CIV_SHOULDER_X, CIV_SHOULDER_Y, 0);
      this._mShoulder.compose(this._vPivot, this._qArm, one);
      this._mArm.multiplyMatrices(base, this._mShoulder);
      this.armsR.setMatrixAt(i, this._mArm);
      this.sleevesR.setMatrixAt(i, this._mArm);
    }

    for (const mesh of this.meshes) {
      mesh.instanceMatrix.needsUpdate = true;
    }
  }

  pickWanderTarget(civ) {
    for (let i = 0; i < 18; i++) {
      const angle = rand(0, Math.PI * 2);
      const dist = rand(4, civ.wanderRadius);
      const tx = civ.x + Math.cos(angle) * dist;
      const tz = civ.z + Math.sin(angle) * dist;
      if (Math.abs(tx) > 128 || Math.abs(tz) > 132) continue;
      if (!this.nav.isWalkableWorld(tx, tz)) continue;
      civ.targetX = tx;
      civ.targetZ = tz;
      civ.retarget = rand(3.5, 7);
      return;
    }
    const p = this.nav.randomWalkableNear(new THREE.Vector3(civ.x, 0, civ.z), 4, civ.wanderRadius);
    civ.targetX = p.x;
    civ.targetZ = p.z;
    civ.retarget = rand(3.5, 7);
  }

  pickFleeTarget(civ) {
    const awayX = civ.x - civ.threatX;
    const awayZ = civ.z - civ.threatZ;
    const baseAngle = Math.atan2(awayZ, awayX);
    for (let i = 0; i < 20; i++) {
      const angle = baseAngle + rand(-0.85, 0.85);
      const dist = rand(9, 24);
      const tx = civ.x + Math.cos(angle) * dist;
      const tz = civ.z + Math.sin(angle) * dist;
      if (Math.abs(tx) > 128 || Math.abs(tz) > 132) continue;
      if (!this.nav.isWalkableWorld(tx, tz)) continue;
      civ.targetX = tx;
      civ.targetZ = tz;
      civ.retarget = rand(1.6, 2.8);
      return;
    }
    const p = this.nav.randomWalkableNear(new THREE.Vector3(civ.x, 0, civ.z), 5, 16);
    civ.targetX = p.x;
    civ.targetZ = p.z;
    civ.retarget = 2.2;
  }

  panic(civ, threatX, threatZ, duration = 6) {
    civ.state = 'flee';
    civ.wait = 0;
    civ.threatX = threatX;
    civ.threatZ = threatZ;
    civ.panicUntil = Math.max(civ.panicUntil, GAME.time + duration);
    this.pickFleeTarget(civ);
  }

  panicAt(position, radius = 48, duration = 8) {
    if (!position) return;
    for (const civ of this.list) {
      if (Math.hypot(civ.x - position.x, civ.z - position.z) <= radius) {
        this.panic(civ, position.x, position.z, duration);
      }
    }
  }

  startle(position, radius = 34) {
    if (!position) return;
    if (GAME.time - this._startleAt < 0.25) return;
    this._startleAt = GAME.time;
    for (const civ of this.list) {
      const dist = Math.hypot(civ.x - position.x, civ.z - position.z);
      if (dist <= radius) this.panic(civ, position.x, position.z, rand(4.5, 7.5));
    }
  }

  refreshThreats() {
    if (!GAME.monsterSystem) return;
    const monsters = GAME.monsterSystem.list;
    for (const civ of this.list) {
      let nearest = null;
      let nearestD = 24;
      for (const m of monsters) {
        if (m.dead) continue;
        const d = Math.hypot(m.group.position.x - civ.x, m.group.position.z - civ.z);
        if (d < nearestD) {
          nearestD = d;
          nearest = m;
        }
      }
      if (nearest) {
        this.panic(civ, nearest.group.position.x, nearest.group.position.z, 5);
        civ.panicUntil = Math.max(civ.panicUntil, GAME.time + 4.5);
      } else if (state.chapterStage === 'clear' || state.chapterStage === 'boss') {
        const site = GAME.chapters && GAME.chapters.currentSite();
        const center = site ? site.roomCenter : null;
        if (center && Math.hypot(civ.x - center.x, civ.z - center.z) < 28) {
          this.panic(civ, center.x, center.z, 4);
        }
      }
    }
  }

  update(dt) {
    if (state.phase !== 'playing' && state.phase !== 'menu') return;
    if (state.phase === 'menu') {
      this.writeMatrices();
      return;
    }
    this._threatTimer -= dt;
    if (this._threatTimer <= 0) {
      this._threatTimer = 0.28;
      this.refreshThreats();
    }

    for (const civ of this.list) {
      const fleeing = civ.state === 'flee' && GAME.time < civ.panicUntil;
      if (civ.state === 'flee' && !fleeing) {
        civ.state = 'wander';
        civ.wait = rand(0.6, 2.6);
        civ.retarget = 0;
      }

      civ.retarget -= dt;
      if (civ.retarget <= 0) {
        if (civ.state === 'flee') this.pickFleeTarget(civ);
        else this.pickWanderTarget(civ);
      }

      let moving = false;
      if (civ.wait > 0) {
        civ.wait -= dt;
        civ.walkPhase += dt * 0.75;
      } else {
        const dx = civ.targetX - civ.x;
        const dz = civ.targetZ - civ.z;
        const dist = Math.hypot(dx, dz);
        if (dist < 0.5) {
          if (civ.state === 'flee') {
            this.pickFleeTarget(civ);
          } else {
            civ.wait = rand(2.4, 6.5);
            civ.retarget = 0;
          }
        } else {
          const speed = (civ.state === 'flee' ? civ.runSpeed : civ.speed) * (0.92 + Math.sin(civ.bob * 8.2) * 0.08);
          const step = Math.min(dist, speed * dt);
          const nx = civ.x + (dx / dist) * step;
          const nz = civ.z + (dz / dist) * step;
          if (this.nav.isWalkableWorld(nx, nz)) {
            civ.x = nx;
            civ.z = nz;
            const targetYaw = Math.atan2(dx, dz);
            civ.yaw = dampAngle(civ.yaw, targetYaw, civ.state === 'flee' ? 9 : 6, dt);
            civ.walkPhase += dt * (civ.state === 'flee' ? 17 : 8.4);
            moving = true;
          } else {
            civ.retarget = 0;
            if (civ.state === 'flee') this.pickFleeTarget(civ);
            else this.pickWanderTarget(civ);
          }
        }
      }
      civ.moving = moving;
      if (!moving && civ.wait <= 0 && civ.state !== 'flee') {
        civ.walkPhase += dt * 0.6;
      }
      // اهتزاز خفيف عند الفزع
      if (civ.state === 'flee') {
        civ.yaw += Math.sin(GAME.time * 8 + civ.bob) * 0.012;
      }
    }

    this.writeMatrices();
    this.updatePanicSprite();
  }

  updatePanicSprite() {
    if (!this._panicSprite) return;
    const player = GAME.player;
    let best = null;
    let bestD = 40;
    if (player) {
      for (const civ of this.list) {
        if (civ.state !== 'flee' || GAME.time >= civ.panicUntil) continue;
        const d = Math.hypot(civ.x - player.position.x, civ.z - player.position.z);
        if (d < bestD) {
          bestD = d;
          best = civ;
        }
      }
    }
    if (!best) {
      this._panicSprite.visible = false;
      this._panicTarget = null;
      return;
    }
    this._panicTarget = best;
    this._panicSprite.visible = true;
    this._panicSprite.position.set(best.x, 2.42 * best.scale, best.z);
    this._panicSprite.material.opacity = 0.75 + Math.sin(GAME.time * 9) * 0.25;
    this._panicSprite.scale.setScalar(0.58 + Math.sin(GAME.time * 7) * 0.06);
    this._panicSprite.scale.y = 0.88;
  }

  setQuality(quality) {
    const cast = quality !== 'low';
    const shadowMeshes = new Set([this.bodies, this.heads, this.thighsL, this.thighsR, this.shinsL, this.shinsR]);
    for (const mesh of this.meshes) {
      if (mesh) mesh.castShadow = cast && shadowMeshes.has(mesh);
    }
  }
}
