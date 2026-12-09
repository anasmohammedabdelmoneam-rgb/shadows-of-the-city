/* =========================================================================
   الشخصيات — materiales، الهيكل العظمي، الأطراف، اليدين
   ========================================================================= */

function createSkinTexture(baseColor, seed) {
  const rnd = mulberry32(seed);
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2600; i++) {
    const light = rnd() < 0.5;
    ctx.fillStyle = light
      ? `rgba(255,220,195,${rnd() * 0.045})`
      : `rgba(70,35,25,${rnd() * 0.045})`;
    ctx.beginPath();
    ctx.arc(rnd() * 256, rnd() * 256, rnd() * 2 + 0.3, 0, Math.PI * 2);
    ctx.fill();
  }
  for (let i = 0; i < 90; i++) {
    ctx.fillStyle = `rgba(90,50,35,${rnd() * 0.09})`;
    ctx.fillRect(rnd() * 256, rnd() * 256, rnd() * 1.4, rnd() * 1.4);
  }
  for (let i = 0; i < 24; i++) {
    ctx.strokeStyle = `rgba(115,65,50,${rnd() * 0.055})`;
    ctx.lineWidth = 0.5 + rnd();
    ctx.beginPath();
    const x = rnd() * 256, y = rnd() * 256;
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + rnd() * 12 - 6, y + rnd() * 10, x + rnd() * 20 - 10, y + rnd() * 20);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createFabricTexture(base, seed, type = 'weave') {
  const rnd = mulberry32(seed);
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 256, 256);
  if (type === 'denim') {
    for (let i = 0; i < 256; i += 2) {
      ctx.strokeStyle = `rgba(${rnd() < 0.5 ? '255,255,255' : '0,0,0'},${0.012 + rnd() * 0.025})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + 64, 256);
      ctx.stroke();
    }
    for (let i = 0; i < 5000; i++) {
      ctx.fillStyle = rnd() < 0.5 ? `rgba(160,180,195,${rnd() * 0.04})` : `rgba(0,0,0,${rnd() * 0.05})`;
      ctx.fillRect(rnd() * 256, rnd() * 256, 1, 1);
    }
  } else {
    for (let y = 0; y < 256; y += 2) {
      for (let x = 0; x < 256; x += 2) {
        if (rnd() < 0.36) {
          ctx.fillStyle = rnd() < 0.5 ? `rgba(255,255,255,${rnd() * 0.035})` : `rgba(0,0,0,${rnd() * 0.045})`;
          ctx.fillRect(x, y, 1, 1);
        }
      }
    }
    if (type === 'leather') {
      for (let i = 0; i < 60; i++) {
        ctx.strokeStyle = `rgba(255,255,255,${rnd() * 0.025})`;
        ctx.beginPath();
        ctx.moveTo(rnd() * 256, rnd() * 256);
        ctx.lineTo(rnd() * 256, rnd() * 256);
        ctx.stroke();
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.anisotropy = 4;
  return tex;
}

function makeCapsule(radius, length, material, segments = 10) {
  return new THREE.Mesh(new THREE.CapsuleGeometry(radius, length, 4, segments), material);
}

class Character {
  constructor(key, scene) {
    this.key = key;
    this.def = CHARACTER_DEFS[key];
    this.scene = scene;
    this.root = new THREE.Group();
    this.root.name = `character-${key}`;
    this.root.rotation.order = 'YXZ';
    this.root.visible = false;
    this.baseScale = key === 'female' ? 0.965 : 1;
    this.root.scale.setScalar(this.baseScale);

    this.walkPhase = rand(0, Math.PI * 2);
    this.idleTime = rand(0, 20);
    this.aimBlend = 0;
    this.crouchBlend = 0;
    this.abilityBlend = 0;
    this.hurtFlash = 0;
    this.muzzleTimer = 0;
    this.blinkTimer = rand(1.5, 5);
    this.blinkValue = 1;
    this.recoil = 0;
    this.recoilSide = 0;
    this.weaponKick = 0;
    this.footstepDistance = 0;
    this.lastFootstep = 0;
    this.isActive = false;
    this.reloadT = 0;
    this.skinMaterials = [];
    this.fabricMaterials = [];
    this.eyeGroups = [];
    this.parts = {};
    this.muzzleFlashObjects = [];

    this.buildMaterials();
    this.buildRig();
    this.buildBody();
    this.buildHead();
    this.buildClothes();
    this.buildWeapon();
    this.buildAura();
    this.finalize();
    scene.add(this.root);
  }

  buildMaterials() {
    const isFemale = this.key === 'female';
    const skinPalette = isFemale ? '#b98166' : '#a97355';
    const skinTex = createSkinTexture(skinPalette, isFemale ? 7107 : 4113);
    this.mats = {};
    this.mats.skin = new THREE.MeshPhysicalMaterial({
      map: skinTex,
      color: 0xffffff,
      roughness: 0.56,
      metalness: 0.02,
      clearcoat: 0.09,
      clearcoatRoughness: 0.48,
      sheen: 0.18,
      sheenColor: new THREE.Color(isFemale ? 0xdba894 : 0xd0a080),
      sheenRoughness: 0.72,
      envMapIntensity: 0.5
    });
    this.skinMaterials.push(this.mats.skin);
    this.mats.skinDark = this.mats.skin.clone();
    this.mats.skinDark.color.set(isFemale ? 0x9b6d57 : 0x8f634b);
    this.skinMaterials.push(this.mats.skinDark);

    this.mats.hair = new THREE.MeshPhysicalMaterial({
      color: isFemale ? 0x1b100d : 0x2b1a12,
      roughness: 0.48,
      metalness: 0.16,
      clearcoat: 0.36,
      clearcoatRoughness: 0.32,
      sheen: 0.4,
      sheenColor: isFemale ? 0x5b3826 : 0x6a4632,
      sheenRoughness: 0.5
    });
    this.mats.hairHighlight = new THREE.MeshPhysicalMaterial({
      color: isFemale ? 0x34201a : 0x3e2a1f,
      roughness: 0.5,
      metalness: 0.1,
      clearcoat: 0.2
    });
    this.mats.eyeWhite = new THREE.MeshPhysicalMaterial({
      color: 0xd9ded8,
      roughness: 0.2,
      clearcoat: 0.6,
      clearcoatRoughness: 0.1
    });
    this.mats.iris = new THREE.MeshPhysicalMaterial({
      color: isFemale ? 0x4a2c1c : 0x59502f,
      roughness: 0.24,
      clearcoat: 0.7,
      clearcoatRoughness: 0.1
    });
    this.mats.pupil = new THREE.MeshBasicMaterial({ color: 0x010101 });
    this.mats.lip = new THREE.MeshPhysicalMaterial({
      color: isFemale ? 0x7c4148 : 0x70433a,
      roughness: 0.48,
      clearcoat: 0.22,
      sheen: 0.25,
      sheenColor: new THREE.Color(0xc77a77)
    });
    this.mats.stubble = new THREE.MeshStandardMaterial({
      color: 0x2b1b12,
      roughness: 0.9,
      transparent: true,
      opacity: 0.26,
      depthWrite: false
    });
    this.mats.brow = new THREE.MeshStandardMaterial({ color: isFemale ? 0x24150f : 0x2d1b11, roughness: 0.8 });

    const tankBase = isFemale ? '#0d0f12' : '#c7c2b4';
    const tankTex = createFabricTexture(tankBase, isFemale ? 141 : 142, 'weave');
    this.mats.tank = new THREE.MeshPhysicalMaterial({
      map: tankTex,
      color: 0xffffff,
      roughness: 0.86,
      metalness: 0,
      sheen: 0.3,
      sheenColor: new THREE.Color(isFemale ? 0x2e343b : 0xede7d9),
      sheenRoughness: 0.85
    });
    const jacketBase = isFemale ? '#2a3949' : '#22241f';
    const jacketTex = createFabricTexture(jacketBase, isFemale ? 552 : 553, 'leather');
    this.mats.jacket = new THREE.MeshPhysicalMaterial({
      map: jacketTex,
      color: 0xffffff,
      roughness: isFemale ? 0.8 : 0.42,
      metalness: isFemale ? 0.05 : 0.12,
      clearcoat: isFemale ? 0.08 : 0.24,
      clearcoatRoughness: 0.44,
      sheen: 0.3,
      sheenColor: new THREE.Color(isFemale ? 0x506b84 : 0x414437),
      sheenRoughness: 0.7
    });
    const pantsBase = isFemale ? '#263546' : '#1a2029';
    const pantsTex = createFabricTexture(pantsBase, isFemale ? 489 : 490, 'denim');
    this.mats.jeans = new THREE.MeshPhysicalMaterial({
      map: pantsTex,
      color: 0xffffff,
      roughness: 0.86,
      metalness: 0.02,
      sheen: 0.22,
      sheenColor: new THREE.Color(isFemale ? 0x4a6581 : 0x343d4d),
      sheenRoughness: 0.8
    });
    this.mats.leather = new THREE.MeshStandardMaterial({ color: 0x161412, roughness: 0.55, metalness: 0.2 });
    this.mats.boot = new THREE.MeshPhysicalMaterial({ color: 0x15110d, roughness: 0.5, metalness: 0.12, clearcoat: 0.25 });
    this.mats.metal = new THREE.MeshStandardMaterial({ color: 0x707a80, roughness: 0.26, metalness: 0.95, envMapIntensity: 1.2 });
    this.mats.darkMetal = new THREE.MeshStandardMaterial({ color: 0x101317, roughness: 0.35, metalness: 0.85, envMapIntensity: 0.9 });
    this.mats.gold = new THREE.MeshStandardMaterial({ color: 0xc99b4c, roughness: 0.25, metalness: 0.95, envMapIntensity: 1.3 });
    this.mats.clothDark = new THREE.MeshStandardMaterial({ color: 0x0b0d0f, roughness: 0.92 });

    const gunTex = createFabricTexture('#171b1e', 872, 'leather');
    this.mats.gun = new THREE.MeshStandardMaterial({ map: gunTex, color: 0xffffff, roughness: 0.32, metalness: 0.8, envMapIntensity: 1 });
    this.mats.gunPolymer = new THREE.MeshStandardMaterial({ color: 0x111417, roughness: 0.68, metalness: 0.12 });
    this.mats.gunLight = new THREE.MeshBasicMaterial({ color: 0xe7f5ff, toneMapped: false });
  }

  buildRig() {
    const hips = new THREE.Group();
    hips.position.y = 0.95;
    this.root.add(hips);
    this.hips = hips;
    this.hipsBaseY = 0.95;

    this.spine = new THREE.Group();
    this.spine.position.y = 0.04;
    hips.add(this.spine);

    this.chest = new THREE.Group();
    this.chest.position.y = 0.27;
    this.spine.add(this.chest);

    this.headGroup = new THREE.Group();
    this.headGroup.position.y = 0.36;
    this.chest.add(this.headGroup);

    this.legs = {};
    for (const side of [-1, 1]) {
      const name = side < 0 ? 'R' : 'L';
      const hip = new THREE.Group();
      hip.position.set(side * 0.105, -0.03, 0);
      hips.add(hip);
      const knee = new THREE.Group();
      knee.position.y = -0.43;
      hip.add(knee);
      const ankle = new THREE.Group();
      ankle.position.y = -0.4;
      knee.add(ankle);
      this.legs[name] = { hip, knee, ankle };
    }

    this.arms = {};
    for (const side of [-1, 1]) {
      const name = side < 0 ? 'R' : 'L';
      const shoulder = new THREE.Group();
      shoulder.position.set(side * 0.225, 0.25, 0);
      this.chest.add(shoulder);
      const elbow = new THREE.Group();
      elbow.position.y = -0.31;
      shoulder.add(elbow);
      const wrist = new THREE.Group();
      wrist.position.y = -0.285;
      elbow.add(wrist);
      this.arms[name] = { shoulder, elbow, wrist };
    }
  }

  buildBody() {
    // الحوض
    const pelvis = new THREE.Mesh(new THREE.SphereGeometry(0.17, 16, 12), this.mats.jeans);
    pelvis.scale.set(1.18, 0.7, 0.82);
    pelvis.position.y = 0.01;
    this.hips.add(pelvis);
    this.parts.pelvis = pelvis;

    // جذع أساسي يمنع الفراغات تحت الملابس
    const core = makeCapsule(0.155, 0.27, this.mats.skin, 12);
    core.scale.set(1.28, 1, 0.72);
    core.position.y = 0.15;
    this.chest.add(core);

    const abdomen = makeCapsule(0.135, 0.16, this.mats.skin, 12);
    abdomen.scale.set(1.25, 1, 0.72);
    abdomen.position.y = 0.12;
    this.spine.add(abdomen);

    for (const side of [-1, 1]) {
      const name = side < 0 ? 'R' : 'L';
      const leg = this.legs[name];
      const thigh = makeCapsule(0.088, 0.27, this.mats.jeans, 12);
      thigh.position.y = -0.215;
      thigh.scale.z = 0.96;
      leg.hip.add(thigh);
      const kneeCap = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), this.mats.jeans);
      kneeCap.position.y = -0.43;
      leg.hip.add(kneeCap);
      const shin = makeCapsule(0.066, 0.27, this.mats.jeans, 10);
      shin.position.y = -0.2;
      shin.scale.x = 0.94;
      leg.knee.add(shin);

      const boot = new THREE.Group();
      const bootBody = new THREE.Mesh(new THREE.BoxGeometry(0.145, 0.17, 0.29), this.mats.boot);
      bootBody.position.set(0, -0.04, 0.055);
      const sole = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.045, 0.32), this.mats.leather);
      sole.position.set(0, -0.125, 0.06);
      const ankleCuff = new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.09, 0.16, 8), this.mats.boot);
      ankleCuff.position.set(0, 0.03, 0);
      boot.add(bootBody, sole, ankleCuff);
      for (let i = 0; i < 3; i++) {
        const lace = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.009, 0.012), this.mats.gunPolymer);
        lace.position.set(0, 0.01 + i * 0.038, 0.18 - i * 0.015);
        lace.rotation.x = -0.5;
        boot.add(lace);
      }
      leg.ankle.add(boot);

      const arm = this.arms[name];
      const shoulderCap = new THREE.Mesh(new THREE.SphereGeometry(0.078, 12, 8), this.mats.skin);
      shoulderCap.scale.set(1.1, 0.9, 1.0);
      shoulderCap.position.y = -0.015;
      arm.shoulder.add(shoulderCap);
      const upper = makeCapsule(0.058, 0.2, this.mats.skin, 10);
      upper.position.y = -0.16;
      arm.shoulder.add(upper);
      const elbowJoint = new THREE.Mesh(new THREE.SphereGeometry(0.053, 10, 8), this.mats.skin);
      elbowJoint.position.y = -0.31;
      arm.shoulder.add(elbowJoint);
      const forearm = makeCapsule(0.048, 0.195, this.mats.skin, 10);
      forearm.position.y = -0.145;
      forearm.scale.z = 0.95;
      arm.elbow.add(forearm);

      // اليد والأصابع
      const palm = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), this.mats.skin);
      palm.scale.set(0.9, 1.25, 0.56);
      palm.position.set(0, -0.048, 0.012);
      arm.wrist.add(palm);
      const fingerBase = side < 0 ? 0.55 : 0.28;
      for (let f = 0; f < 4; f++) {
        const finger = makeCapsule(0.009, 0.042, this.mats.skin, 6);
        finger.position.set((f - 1.5) * 0.018, -0.115, 0.02);
        finger.rotation.x = fingerBase;
        arm.wrist.add(finger);
      }
      const thumb = makeCapsule(0.011, 0.033, this.mats.skin, 6);
      thumb.position.set(side * -0.052, -0.06, 0.025);
      thumb.rotation.z = side * 0.8;
      thumb.rotation.x = 0.4;
      arm.wrist.add(thumb);
      // معصم/ساعة
      if (name === 'L' && this.key === 'male') {
        const watch = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.056, 0.035, 10), this.mats.darkMetal);
        watch.position.y = -0.015;
        watch.rotation.x = Math.PI / 2;
        arm.wrist.add(watch);
        const face = new THREE.Mesh(new THREE.CircleGeometry(0.033, 12), new THREE.MeshBasicMaterial({ color: 0x74d8c7, transparent: true, opacity: 0.26, toneMapped: false }));
        face.position.set(0, -0.015, 0.02);
        arm.wrist.add(face);
      }
    }

    // رقبة
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.053, 0.066, 0.17, 10), this.mats.skin);
    neck.position.y = -0.045;
    this.headGroup.add(neck);
    if (this.key === 'male') {
      const adam = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 6), this.mats.skin);
      adam.position.set(0, -0.045, 0.052);
      this.headGroup.add(adam);
    }
  }

  finalize() {
    this.root.traverse((o) => {
      if (o.isMesh) {
        o.castShadow = SETTINGS.quality !== 'low';
        o.receiveShadow = true;
        if (o.material && o.material.isMeshStandardMaterial) {
          if (o.material.envMapIntensity === undefined) o.material.envMapIntensity = 0.5;
        }
      }
    });
    this.root.updateMatrixWorld(true);
  }

  setActive(active) {
    this.isActive = active;
    this.root.visible = active;
    if (this.spotlight) this.spotlight.visible = active && playerStats.flashlight;
    if (this.muzzleLight) this.muzzleLight.visible = false;
  }

  setFlashlight(on) {
    if (this.spotlight) this.spotlight.visible = this.isActive && on;
  }

  getMuzzleWorldPosition(target = new THREE.Vector3()) {
    if (this.muzzlePoint) this.muzzlePoint.getWorldPosition(target);
    else this.root.getWorldPosition(target);
    return target;
  }

  flashMuzzle() {
    this.muzzleTimer = 0.065;
    this.recoil = Math.min(1.4, this.recoil + 0.8);
    this.weaponKick = Math.min(1, this.weaponKick + 0.9);
    this.muzzleFlashObjects.forEach((o) => { o.visible = true; });
    if (this.muzzleLight) this.muzzleLight.visible = true;
  }

  kickRecoil(strength = 1) {
    this.recoil = Math.min(1.5, this.recoil + strength);
    this.weaponKick = Math.min(1, this.weaponKick + strength);
  }

  hurt() {
    this.hurtFlash = 1;
  }
}
