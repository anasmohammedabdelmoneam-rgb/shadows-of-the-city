/* =========================================================================
   الملابس، الحزام، الحقيبة، السلاح، الهالة — تفاصيل الشخصية
   ========================================================================= */

Character.prototype.buildClothes = function () {
  const isFemale = this.key === 'female';
  const chest = this.chest;
  const spine = this.spine;
  const hips = this.hips;

  /* ------------------------------- القميص الداخلي ------------------------------- */
  const tankChest = new THREE.Mesh(new THREE.CapsuleGeometry(0.164, 0.264, 6, 18), this.mats.tank);
  tankChest.scale.set(1.2, 1.02, 0.82);
  tankChest.position.set(0, 0.135, 0.002);
  chest.add(tankChest);

  const tankAbdomen = new THREE.Mesh(new THREE.CapsuleGeometry(0.143, 0.16, 5, 16), this.mats.tank);
  tankAbdomen.scale.set(1.16, 1, 0.82);
  tankAbdomen.position.set(0, 0.13, 0.002);
  spine.add(tankAbdomen);

  // ياقة القميص
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.062, 0.014, 6, 20, Math.PI * 1.25), this.mats.tank);
  collar.rotation.x = Math.PI / 2;
  collar.rotation.z = Math.PI * 0.37;
  collar.position.set(0, 0.3, 0.028);
  chest.add(collar);

  /* --------------------------------- السترة --------------------------------- */
  const jacket = this.mats.jacket;

  if (isFemale) {
    // سترة جينز قصيرة
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.345, 0.33, 0.055), jacket);
    back.position.set(0, 0.205, -0.135);
    back.rotation.x = -0.04;
    chest.add(back);

    for (const side of [-1, 1]) {
      const panel = new THREE.Mesh(new THREE.BoxGeometry(0.125, 0.34, 0.045), jacket);
      panel.position.set(side * 0.147, 0.2, 0.13);
      panel.rotation.y = side * -0.18;
      panel.rotation.z = side * 0.035;
      chest.add(panel);
      const hem = new THREE.Mesh(new THREE.BoxGeometry(0.128, 0.035, 0.05), this.mats.jeans);
      hem.position.set(side * 0.147, 0.035, 0.132);
      hem.rotation.y = side * -0.18;
      chest.add(hem);

      const lapel = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.16, 0.024), jacket);
      lapel.position.set(side * 0.092, 0.33, 0.137);
      lapel.rotation.z = side * 0.52;
      lapel.rotation.y = side * -0.3;
      chest.add(lapel);

      const button = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.005, 8), this.mats.gold);
      button.rotation.x = Math.PI / 2;
      button.position.set(side * 0.1, 0.16 + side * 0.035, 0.158);
      chest.add(button);

      // جيب صدر
      const pocket = new THREE.Mesh(new THREE.BoxGeometry(0.062, 0.055, 0.008), this.mats.jeans);
      pocket.position.set(side * 0.15, 0.27, 0.158);
      pocket.rotation.y = side * -0.18;
      chest.add(pocket);
    }

    // أكمام قصيرة مطوية
    for (const name of ['R', 'L']) {
      const arm = this.arms[name];
      const side = name === 'R' ? -1 : 1;
      const sleeve = new THREE.Mesh(new THREE.CapsuleGeometry(0.069, 0.12, 4, 12), jacket);
      sleeve.position.y = -0.105;
      arm.shoulder.add(sleeve);
      const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.073, 0.069, 0.035, 12), this.mats.jeans);
      cuff.position.y = -0.192;
      arm.shoulder.add(cuff);
      const seam = new THREE.Mesh(new THREE.BoxGeometry(0.005, 0.2, 0.005), this.mats.gold);
      seam.position.set(side * 0.033, -0.11, 0.058);
      arm.shoulder.add(seam);
    }
  } else {
    // سترة جلدية مفتوحة
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.39, 0.52, 0.06), jacket);
    back.position.set(0, 0.115, -0.135);
    back.rotation.x = -0.03;
    chest.add(back);

    for (const side of [-1, 1]) {
      const panel = new THREE.Mesh(new THREE.BoxGeometry(0.132, 0.5, 0.05), jacket);
      panel.position.set(side * 0.153, 0.13, 0.126);
      panel.rotation.y = side * -0.16;
      panel.rotation.z = side * 0.025;
      chest.add(panel);

      const lapel = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.205, 0.032), jacket);
      lapel.position.set(side * 0.1, 0.31, 0.138);
      lapel.rotation.z = side * 0.62;
      lapel.rotation.y = side * -0.35;
      chest.add(lapel);

      const zip = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.48, 0.005), this.mats.darkMetal);
      zip.position.set(side * 0.087, 0.125, 0.154);
      chest.add(zip);
    }

    // ياقة مرفوعة
    const collarBack = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.075, 0.03), jacket);
    collarBack.position.set(0, 0.39, -0.04);
    collarBack.rotation.x = -0.28;
    chest.add(collarBack);
    for (const side of [-1, 1]) {
      const collarSide = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.15, 0.026), jacket);
      collarSide.position.set(side * 0.145, 0.33, 0.055);
      collarSide.rotation.z = side * 0.36;
      collarSide.rotation.y = side * -0.25;
      chest.add(collarSide);
    }

    // أكمام كاملة
    for (const name of ['R', 'L']) {
      const arm = this.arms[name];
      const upper = new THREE.Mesh(new THREE.CapsuleGeometry(0.067, 0.18, 4, 12), jacket);
      upper.position.y = -0.14;
      arm.shoulder.add(upper);
      const lower = new THREE.Mesh(new THREE.CapsuleGeometry(0.056, 0.18, 4, 12), jacket);
      lower.position.y = -0.125;
      arm.elbow.add(lower);
      const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.06, 0.034, 12), this.mats.leather);
      cuff.position.y = -0.232;
      arm.elbow.add(cuff);
      const shoulderSeam = new THREE.Mesh(new THREE.TorusGeometry(0.072, 0.004, 4, 14), this.mats.leather);
      shoulderSeam.rotation.x = Math.PI / 2;
      shoulderSeam.position.y = -0.035;
      arm.shoulder.add(shoulderSeam);
    }
  }

  /* -------------------------------- الحزام -------------------------------- */
  const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.182, 0.185, 0.075, 18, 1, true), this.mats.leather);
  belt.scale.set(1.03, 1, 0.82);
  belt.position.y = 0.055;
  hips.add(belt);

  const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.056, 0.014), this.mats.gold);
  buckle.position.set(0, 0.055, 0.163);
  hips.add(buckle);
  const buckleIn = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.032, 0.008), this.mats.darkMetal);
  buckleIn.position.set(0, 0.055, 0.172);
  hips.add(buckleIn);

  for (const loopX of [-0.12, 0.12]) {
    const loop = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.085, 0.012), this.mats.leather);
    loop.position.set(loopX, 0.058, 0.158);
    hips.add(loop);
  }

  // جيوب خلفية/جانبية
  for (const side of [-1, 1]) {
    const pocket = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.09, 0.012), this.mats.jeans);
    pocket.position.set(side * 0.09, 0.095, -0.122);
    pocket.rotation.x = 0.06;
    hips.add(pocket);
  }

  /* ------------------------------- حزام/حقيبة ------------------------------- */
  if (!isFemale) {
    // حزام تكتيكي مائل + ذخيرة
    const strap = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.57, 0.026), this.mats.leather);
    strap.position.set(0.005, 0.115, 0.145);
    strap.rotation.z = 0.6;
    strap.rotation.x = 0.04;
    chest.add(strap);

    for (let i = 0; i < 4; i++) {
      const bullet = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.037, 8), this.mats.gold);
      bullet.position.set(0.005 + Math.sin(0.6) * (0.1 - i * 0.05), 0.115 + Math.cos(0.6) * (0.1 - i * 0.05), 0.165);
      bullet.rotation.x = 0.1;
      chest.add(bullet);
    }

    // حقيبة فخذ
    const holster = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.19, 0.07), this.mats.leather);
    holster.position.set(-0.15, 0.0, 0.07);
    holster.rotation.z = 0.1;
    hips.add(holster);
    const holsterStrap = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.22, 0.012), this.mats.leather);
    holsterStrap.position.set(-0.14, 0.09, 0.095);
    hips.add(holsterStrap);

    // أقراط/لوحة معدنية على السترة
    const patch = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.04, 0.006), this.mats.darkMetal);
    patch.position.set(0.165, 0.28, 0.15);
    patch.rotation.y = -0.18;
    chest.add(patch);
  } else {
    // قلادة وسلسلة
    const chain = new THREE.Mesh(new THREE.TorusGeometry(0.063, 0.0032, 5, 26), this.mats.gold);
    chain.rotation.x = Math.PI / 2;
    chain.scale.z = 0.8;
    chain.position.set(0, 0.285, 0.032);
    chest.add(chain);
    const pendant = new THREE.Mesh(new THREE.OctahedronGeometry(0.017, 0), this.mats.gold);
    pendant.scale.set(0.8, 1.3, 0.45);
    pendant.position.set(0, 0.235, 0.128);
    chest.add(pendant);
    const pendantChain = new THREE.Mesh(new THREE.BoxGeometry(0.003, 0.04, 0.003), this.mats.gold);
    pendantChain.position.set(0, 0.262, 0.12);
    chest.add(pendantChain);

    // وشم على الذراع اليسرى
    const ink = new THREE.MeshBasicMaterial({ color: 0x162832, transparent: true, opacity: 0.62 });
    const tattoo = new THREE.Group();
    for (let i = 0; i < 4; i++) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.004, 0.03 + i * 0.009, 0.002), ink);
      bar.position.set(0.002 + i * 0.007, -0.12 - i * 0.026, 0.062);
      bar.rotation.z = -0.35 + i * 0.11;
      tattoo.add(bar);
    }
    this.arms.L.shoulder.add(tattoo);

    // رباط معصم
    const wristBand = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.025, 10), this.mats.leather);
    wristBand.position.y = -0.005;
    this.arms.R.wrist.add(wristBand);
  }

  // خياطة الجينز
  for (const name of ['R', 'L']) {
    const leg = this.legs[name];
    const seam = new THREE.Mesh(new THREE.BoxGeometry(0.004, 0.47, 0.004), this.mats.leather);
    seam.position.set(0, -0.24, 0.085);
    leg.hip.add(seam);
    const kneePatch = new THREE.Mesh(new THREE.BoxGeometry(0.115, 0.14, 0.012), this.mats.jeans);
    kneePatch.position.set(0, -0.2, 0.08);
    kneePatch.rotation.x = 0.04;
    leg.hip.add(kneePatch);
  }

};

/* -------------------------------- السلاح -------------------------------- */
Character.prototype.buildWeapon = function () {
  const wrist = this.arms.R.wrist;
  const gun = new THREE.Group();
  gun.name = 'pistol';
  gun.position.set(0, -0.085, 0.016);
  gun.rotation.x = Math.PI / 2;
  wrist.add(gun);
  this.gun = gun;

  // المزلاج/الجسم
  const slide = new THREE.Mesh(new THREE.BoxGeometry(0.043, 0.052, 0.235), this.mats.gun);
  slide.position.set(0, 0.008, 0.055);
  gun.add(slide);
  const frame = new THREE.Mesh(new THREE.BoxGeometry(0.037, 0.036, 0.17), this.mats.gunPolymer);
  frame.position.set(0, -0.033, 0.03);
  gun.add(frame);
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.06, 10), this.mats.darkMetal);
  barrel.rotation.x = Math.PI / 2;
  barrel.position.set(0, 0.012, 0.29);
  gun.add(barrel);
  const muzzleRing = new THREE.Mesh(new THREE.TorusGeometry(0.014, 0.003, 5, 12), this.mats.darkMetal);
  muzzleRing.position.set(0, 0.012, 0.318);
  gun.add(muzzleRing);

  // القبضة
  const grip = new THREE.Mesh(new THREE.BoxGeometry(0.037, 0.13, 0.055), this.mats.gunPolymer);
  grip.position.set(0, -0.095, -0.058);
  grip.rotation.x = -0.22;
  gun.add(grip);
  for (let i = 0; i < 5; i++) {
    const check = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.006, 0.003), this.mats.darkMetal);
    check.position.set(0, -0.05 - i * 0.02, -0.035 - i * 0.004);
    check.rotation.x = -0.22;
    gun.add(check);
  }

  // واقي الزناد
  const guard = new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.005, 5, 12, Math.PI * 1.2), this.mats.darkMetal);
  guard.rotation.z = Math.PI * 0.9;
  guard.position.set(0, -0.048, 0.022);
  gun.add(guard);
  const trigger = new THREE.Mesh(new THREE.BoxGeometry(0.007, 0.023, 0.006), this.mats.darkMetal);
  trigger.position.set(0, -0.045, 0.012);
  trigger.rotation.x = 0.3;
  gun.add(trigger);

  // شريط Picatinny + كشاف تكتيكي
  const rail = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.012, 0.13), this.mats.darkMetal);
  rail.position.set(0, -0.063, 0.12);
  gun.add(rail);
  const lightBody = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.019, 0.075, 10), this.mats.darkMetal);
  lightBody.rotation.x = Math.PI / 2;
  lightBody.position.set(0, -0.082, 0.135);
  gun.add(lightBody);
  const lens = new THREE.Mesh(new THREE.CircleGeometry(0.0135, 12), this.mats.gunLight);
  lens.position.set(0, -0.082, 0.174);
  gun.add(lens);

  // نقاط التصويب
  for (const z of [0.02, 0.16]) {
    const sight = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.011, 0.009), this.mats.darkMetal);
    sight.position.set(0, 0.04, z);
    gun.add(sight);
  }

  // كشاف SpotLight حقيقي يسير مع السلاح
  const spot = new THREE.SpotLight(0xfff2d2, 90, 34, Math.PI / 7.5, 0.55, 1.25);
  spot.position.set(0, -0.082, 0.16);
  spot.target.position.set(0, -0.082, 12);
  spot.castShadow = false;
  gun.add(spot);
  gun.add(spot.target);
  this.spotlight = spot;

  // وميض الرماية
  const flashSprite = new THREE.Sprite(new THREE.SpriteMaterial({
    map: makeGlowTexture('rgba(255,245,215,1)', 'rgba(255,140,40,0)'),
    color: 0xffd59a,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    toneMapped: false
  }));
  flashSprite.position.set(0, 0.012, 0.34);
  flashSprite.scale.set(0.34, 0.34, 1);
  flashSprite.visible = false;
  gun.add(flashSprite);

  const flashCone = new THREE.Mesh(
    new THREE.ConeGeometry(0.045, 0.24, 8, 1, true),
    new THREE.MeshBasicMaterial({
      color: 0xffdba0,
      transparent: true,
      opacity: 0.8,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
      toneMapped: false
    })
  );
  flashCone.rotation.x = Math.PI / 2;
  flashCone.position.set(0, 0.012, 0.45);
  flashCone.visible = false;
  gun.add(flashCone);

  this.muzzleFlashObjects = [flashSprite, flashCone];

  this.muzzlePoint = new THREE.Object3D();
  this.muzzlePoint.position.set(0, 0.012, 0.34);
  gun.add(this.muzzlePoint);

  this.muzzleLight = new THREE.PointLight(0xffd7a3, 0, 9, 2);
  this.muzzleLight.position.set(0, 0.012, 0.36);
  this.muzzleLight.visible = false;
  gun.add(this.muzzleLight);

  // استبدال السلاح بنموذج GLB ممكن هنا: أضف gltf.scene إلى this.gun بعد إفراغ محتواه.
};

Character.prototype.buildAura = function () {
  const color = this.key === 'female' ? 0xff4f90 : 0x62e9ff;
  const aura = new THREE.Group();
  aura.position.y = 0.03;
  this.root.add(aura);

  const ringMat = new THREE.MeshBasicMaterial({
    color,
    transparent: true,
    opacity: 0.5,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
    toneMapped: false
  });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.012, 5, 48), ringMat);
  ring.rotation.x = -Math.PI / 2;
  aura.add(ring);
  const ring2 = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.007, 4, 36), ringMat.clone());
  ring2.rotation.x = -Math.PI / 2;
  ring2.position.y = 0.06;
  aura.add(ring2);

  const glow = new THREE.Sprite(new THREE.SpriteMaterial({
    map: makeGlowTexture(`rgba(${this.key === 'female' ? '255,90,150' : '110,235,255'},.7)`, 'rgba(0,0,0,0)'),
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    toneMapped: false
  }));
  glow.scale.set(2.1, 2.1, 1);
  glow.position.y = 0.12;
  aura.add(glow);

  const light = new THREE.PointLight(color, 0, 8, 2);
  light.position.y = 1.15;
  aura.add(light);

  aura.visible = false;
  this.aura = aura;
  this.auraRing = ring;
  this.auraRing2 = ring2;
  this.auraGlow = glow;
  this.abilityLight = light;
  this.auraColor = color;
};
