/* =========================================================================
   الملابس، البندانة، الحزام، السلاح، الهالة — تفاصيل الشخصية
   ========================================================================= */

Character.prototype.buildClothes = function () {
  const isFemale = this.key === 'female';
  const chest = this.chest;
  const spine = this.spine;
  const hips = this.hips;

  /* -------------------------- قميص قطني بقصة طبيعية -------------------------- */
  const shirtChestProfile = isFemale ? [
    [0.148, -0.235], [0.152, -0.20], [0.160, -0.10], [0.164, -0.02],
    [0.172, 0.05], [0.180, 0.11], [0.183, 0.15], [0.184, 0.18],
    [0.182, 0.205], [0.176, 0.222], [0.155, 0.238], [0.120, 0.247], [0.085, 0.252], [0.073, 0.254]
  ] : [
    [0.156, -0.235], [0.162, -0.20], [0.174, -0.10], [0.182, -0.02],
    [0.193, 0.05], [0.201, 0.11], [0.205, 0.15], [0.206, 0.18],
    [0.202, 0.205], [0.194, 0.222], [0.180, 0.238], [0.140, 0.247], [0.095, 0.252], [0.074, 0.254]
  ];
  const shirtChest = new THREE.Mesh(new THREE.LatheGeometry(
    shirtChestProfile.map(([r, y]) => new THREE.Vector2(r, y)), 22
  ), this.mats.tank);
  shirtChest.scale.z = 0.64;
  chest.add(shirtChest);

  const shirtAbdomen = new THREE.Mesh(new THREE.LatheGeometry((isFemale ? [
    [0.133, -0.02], [0.140, 0.02], [0.146, 0.08], [0.150, 0.13], [0.146, 0.16]
  ] : [
    [0.142, -0.02], [0.150, 0.02], [0.156, 0.08], [0.159, 0.13], [0.154, 0.16]
  ]).map(([r, y]) => new THREE.Vector2(r, y)), 18), this.mats.tank);
  shirtAbdomen.scale.z = 0.66;
  spine.add(shirtAbdomen);

  // ياقة دائرية ضيقة
  const collar = new THREE.Mesh(new THREE.TorusGeometry(isFemale ? 0.075 : 0.079, 0.0055, 6, 24), this.mats.tank);
  collar.rotation.x = Math.PI / 2;
  collar.scale.z = 0.76;
  collar.position.set(0, 0.255, 0);
  chest.add(collar);

  // أكمام قصيرة متصلة بالذراعين
  for (const side of [-1, 1]) {
    const arm = this.arms[side < 0 ? 'R' : 'L'];
    const sleeveProfile = isFemale ? [
      [0.063, -0.150], [0.066, -0.115], [0.069, -0.065],
      [0.071, -0.012], [0.069, 0.000], [0.056, 0.004], [0.030, 0.007], [0.0, 0.008]
    ] : [
      [0.064, -0.150], [0.067, -0.115], [0.070, -0.065],
      [0.072, -0.012], [0.070, 0.020], [0.062, 0.048], [0.042, 0.063], [0.0, 0.068]
    ];
    const sleeve = new THREE.Mesh(new THREE.LatheGeometry(
      sleeveProfile.map(([r, y]) => new THREE.Vector2(r, y)), 14
    ), this.mats.tank);
    sleeve.scale.z = 0.95;
    sleeve.visible = !isFemale;
    arm.shoulder.add(sleeve);
    const hem = new THREE.Mesh(new THREE.TorusGeometry(0.066, 0.004, 5, 16), this.mats.tank);
    hem.rotation.x = Math.PI / 2;
    hem.scale.z = 0.95;
    hem.position.y = -0.148;
    hem.visible = !isFemale;
    arm.shoulder.add(hem);
  }

  /* ------------------------------- الذيول/الثنيات ------------------------------- */
  // لا نضيف خطوطاً فوق القميص حتى لا تبدو كعلامات حبر

  const beltMat = this.mats.leather;
  const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.167, 0.170, 0.065, 18, 1, true), beltMat);
  belt.scale.set(1.03, 1, 0.82);
  belt.position.y = 0.055;
  hips.add(belt);

  const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.062, 0.048, 0.012), this.mats.metal);
  buckle.position.set(0, 0.055, 0.145);
  hips.add(buckle);
  const buckleIn = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.027, 0.007), this.mats.darkMetal);
  buckleIn.position.set(0, 0.055, 0.152);
  hips.add(buckleIn);

  if (!isFemale) {
    /* ============================== جيسون ============================== */

    // قلادة معدنية فضية على الصدر
    for (const side of [-1, 1]) {
      const chainCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * 0.052, 0.218, 0.128),
        new THREE.Vector3(side * 0.038, 0.175, 0.131),
        new THREE.Vector3(side * 0.012, 0.13, 0.130)
      ]);
      const chain = new THREE.Mesh(new THREE.TubeGeometry(chainCurve, 9, 0.0028, 5, false), this.mats.silver);
      chest.add(chain);
    }
    for (let i = 0; i < 2; i++) {
      const tagX = (i - 0.5) * 0.024;
      const tag = new THREE.Mesh(new THREE.BoxGeometry(0.036 - i * 0.006, 0.046 - i * 0.008, 0.004), this.mats.silver);
      tag.position.set(tagX, 0.112 - i * 0.025, 0.132);
      tag.rotation.x = 0.07;
      tag.rotation.z = (i - 0.5) * 0.2;
      chest.add(tag);
      const stamp = new THREE.Mesh(new THREE.BoxGeometry(0.021, 0.003, 0.0014), this.mats.darkMetal);
      stamp.position.set(tagX, tag.position.y + 0.004, 0.1345);
      stamp.rotation.z = tag.rotation.z;
      chest.add(stamp);
      const hole = new THREE.Mesh(new THREE.CircleGeometry(0.003, 8), this.mats.darkMetal);
      hole.position.set(tagX, tag.position.y + 0.017, 0.1345);
      hole.rotation.z = tag.rotation.z;
      chest.add(hole);
    }

    // أربطة معصم حمراء/بيضاء
    for (const name of ['R', 'L']) {
      const arm = this.arms[name];
      const band = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.034, 0.022, 10), this.mats.capRed);
      band.position.y = -0.010;
      arm.wrist.add(band);
      const stripe = new THREE.Mesh(new THREE.CylinderGeometry(0.0345, 0.0345, 0.007, 10), this.mats.capWhite);
      stripe.position.y = 0.003;
      arm.wrist.add(stripe);
    }

    // خصر الشورت
    const waistband = new THREE.Mesh(new THREE.CylinderGeometry(0.174, 0.177, 0.05, 14, 1, true), this.mats.camoDark);
    waistband.scale.set(1.02, 1, 0.84);
    waistband.position.y = 0.085;
    hips.add(waistband);

    for (const name of ['R', 'L']) {
      const side = name === 'R' ? -1 : 1;
      const leg = this.legs[name];
      const shorts = new THREE.Mesh(new THREE.CylinderGeometry(0.101, 0.096, 0.285, 12), this.mats.camo);
      shorts.position.set(side * 0.008, -0.16, 0.002);
      shorts.rotation.z = side * 0.025;
      leg.hip.add(shorts);
      if (!isFemale) {
        const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.098, 0.100, 0.032, 12), this.mats.camoDark);
        cuff.position.set(side * 0.008, -0.297, 0.002);
        leg.hip.add(cuff);
      }
      const pocket = new THREE.Mesh(new THREE.BoxGeometry(0.046, 0.105, 0.105), this.mats.camo);
      pocket.position.set(side * 0.104, -0.205, 0.012);
      pocket.rotation.z = side * 0.05;
      leg.hip.add(pocket);
      const flap = new THREE.Mesh(new THREE.BoxGeometry(0.049, 0.023, 0.108), this.mats.camoDark);
      flap.position.set(side * 0.104, -0.151, 0.012);
      flap.rotation.z = side * 0.05;
      leg.hip.add(flap);
      const seam = new THREE.Mesh(new THREE.BoxGeometry(0.0026, 0.245, 0.003), this.mats.camoDark);
      seam.position.set(side * 0.008, -0.16, 0.096);
      leg.hip.add(seam);
    }

    // جيوب خلفية
    for (const side of [-1, 1]) {
      const pocket = new THREE.Mesh(new THREE.BoxGeometry(0.066, 0.076, 0.01), this.mats.camo);
      pocket.position.set(side * 0.082, 0.09, -0.113);
      pocket.rotation.x = 0.06;
      hips.add(pocket);
    }

    // حقيبة فخذ صغيرة
    const pouch = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.09, 0.042), this.mats.leather);
    pouch.position.set(-0.152, 0.0, 0.07);
    pouch.rotation.z = 0.1;
    hips.add(pouch);
  } else {
    /* ============================== لوسيا ============================== */

    // بندانة حمراء بنقشة بيزلي حول الرقبة
    const neckBand = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.070, 0.052, 16, 1, true), this.mats.bandana);
    neckBand.position.set(0, 0.278, 0.006);
    neckBand.rotation.y = 0.18;
    chest.add(neckBand);
    const topFold = new THREE.Mesh(new THREE.TorusGeometry(0.063, 0.0065, 6, 20), this.mats.bandana);
    topFold.rotation.x = Math.PI / 2;
    topFold.scale.z = 0.92;
    topFold.position.set(0, 0.304, 0.006);
    chest.add(topFold);
    const bottomFold = new THREE.Mesh(new THREE.TorusGeometry(0.071, 0.0075, 6, 20), this.mats.bandana);
    bottomFold.rotation.x = Math.PI / 2;
    bottomFold.scale.z = 0.92;
    bottomFold.position.set(0, 0.252, 0.006);
    chest.add(bottomFold);

    // عقدة البندانة
    const knot = new THREE.Mesh(new THREE.SphereGeometry(0.019, 12, 10), this.mats.bandana);
    knot.scale.set(1.15, 0.85, 0.8);
    knot.position.set(0.048, 0.266, 0.058);
    chest.add(knot);

    // ذيلا البندانة على الصدر
    const tailShape = (w, h) => {
      const s = new THREE.Shape();
      s.moveTo(-w * 0.5, 0);
      s.quadraticCurveTo(w * 0.5, -h * 0.35, w * 0.2, -h);
      s.quadraticCurveTo(-w * 0.1, -h * 0.82, -w * 0.62, -h * 0.96);
      s.quadraticCurveTo(-w * 0.7, -h * 0.4, -w * 0.5, 0);
      return new THREE.ShapeGeometry(s, 8);
    };
    const tailA = new THREE.Mesh(tailShape(0.045, 0.08), this.mats.bandana);
    tailA.position.set(0.054, 0.262, 0.073);
    tailA.rotation.z = -0.24;
    tailA.rotation.x = -0.12;
    chest.add(tailA);
    const tailB = new THREE.Mesh(tailShape(0.032, 0.055), this.mats.bandana);
    tailB.position.set(0.036, 0.260, 0.077);
    tailB.rotation.z = 0.4;
    tailB.rotation.x = -0.1;
    chest.add(tailB);

    // حزام خصر أسود مع إبزيم معدني
    const waist = new THREE.Mesh(new THREE.CylinderGeometry(0.169, 0.172, 0.055, 16, 1, true), this.mats.cargoBlack);
    waist.scale.set(1.02, 1, 0.83);
    waist.position.y = 0.085;
    hips.add(waist);
    const smallBuckle = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.036, 0.011), this.mats.gold);
    smallBuckle.position.set(0, 0.075, 0.143);
    hips.add(smallBuckle);
    const smallBuckleIn = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.020, 0.006), this.mats.darkMetal);
    smallBuckleIn.position.set(0, 0.075, 0.150);
    hips.add(smallBuckleIn);

    // جيوب كارجو على الفخذين
    for (const name of ['R', 'L']) {
      const side = name === 'R' ? -1 : 1;
      const leg = this.legs[name];
      const pocket = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.10, 0.098), this.mats.cargoBlack);
      pocket.position.set(side * 0.096, -0.19, 0.008);
      pocket.rotation.z = side * 0.05;
      leg.hip.add(pocket);
      const flap = new THREE.Mesh(new THREE.BoxGeometry(0.047, 0.022, 0.101), this.mats.leather);
      flap.position.set(side * 0.096, -0.142, 0.008);
      flap.rotation.z = side * 0.05;
      leg.hip.add(flap);
      const snap = new THREE.Mesh(new THREE.SphereGeometry(0.005, 6, 5), this.mats.gold);
      snap.position.set(side * 0.112, -0.146, 0.06);
      leg.hip.add(snap);

      // ساق كارجو كابري تنتهي تحت الركبة
      const capri = new THREE.Mesh(new THREE.CylinderGeometry(0.066, 0.069, 0.16, 12), this.mats.cargoBlack);
      capri.position.set(0, -0.065, 0);
      leg.knee.add(capri);
      const capriCuff = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.070, 0.030, 12), this.mats.leather);
      capriCuff.position.set(0, -0.135, 0);
      leg.knee.add(capriCuff);
      const capriSeam = new THREE.Mesh(new THREE.BoxGeometry(0.0026, 0.22, 0.003), this.mats.clothDark);
      capriSeam.position.set(side * 0.004, -0.15, 0.066);
      leg.hip.add(capriSeam);
      const kneePatch = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.08, 0.01), this.mats.leather);
      kneePatch.position.set(0, -0.17, 0.070);
      leg.hip.add(kneePatch);
    }

    // جيوب خلفية سوداء
    for (const side of [-1, 1]) {
      const pocket = new THREE.Mesh(new THREE.BoxGeometry(0.062, 0.074, 0.009), this.mats.cargoBlack);
      pocket.position.set(side * 0.080, 0.09, -0.113);
      hips.add(pocket);
      const flap = new THREE.Mesh(new THREE.BoxGeometry(0.064, 0.016, 0.011), this.mats.leather);
      flap.position.set(side * 0.080, 0.122, -0.111);
      hips.add(flap);
    }

    // جيب صغير على الحزام
    const hipPouch = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.082, 0.048), this.mats.cargoBlack);
    hipPouch.position.set(0.142, 0.01, 0.026);
    hipPouch.rotation.y = -0.25;
    hips.add(hipPouch);
    const hipFlap = new THREE.Mesh(new THREE.BoxGeometry(0.078, 0.018, 0.052), this.mats.leather);
    hipFlap.position.set(0.142, 0.046, 0.026);
    hips.add(hipFlap);

    // وشم على الذراع اليسرى
    const ink = new THREE.MeshBasicMaterial({ color: 0x162832, transparent: true, opacity: 0.62 });
    const tattoo = new THREE.Group();
    for (let i = 0; i < 4; i++) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.0035, 0.026 + i * 0.008, 0.002), ink);
      bar.position.set(0.002 + i * 0.006, -0.10 - i * 0.023, 0.047);
      bar.rotation.z = -0.35 + i * 0.11;
      tattoo.add(bar);
    }
    this.arms.L.shoulder.add(tattoo);

    // رباط معصم جلدي
    const wristBand = new THREE.Mesh(new THREE.CylinderGeometry(0.033, 0.033, 0.022, 10), this.mats.leather);
    wristBand.position.y = -0.008;
    this.arms.R.wrist.add(wristBand);
  }

  // خطوط جانبية للساق (خياطة)
  for (const name of ['R', 'L']) {
    const leg = this.legs[name];
    if (isFemale) continue;
    const seam = new THREE.Mesh(new THREE.BoxGeometry(0.003, 0.45, 0.003), this.mats.camoDark);
    seam.position.set(0, -0.23, 0.063);
    leg.hip.add(seam);
  }
};

function legsCuff(leg, mesh) {
  leg.hip.add(mesh);
}

/* -------------------------------- السلاح -------------------------------- */
Character.prototype.buildWeapon = function () {
  const wrist = this.arms.R.wrist;
  const gun = new THREE.Group();
  gun.name = 'rifle';
  gun.position.set(0, -0.065, 0.018);
  gun.rotation.x = Math.PI / 2;
  gun.scale.setScalar(0.92);
  wrist.add(gun);
  this.gun = gun;

  const metal = this.mats.darkMetal;
  const polymer = this.mats.gunPolymer;
  const body = this.mats.gun;
  const tan = this.mats.rifleTan;

  // جسم البندقية
  const receiver = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.076, 0.28), body);
  receiver.position.set(0, 0.02, 0.08);
  gun.add(receiver);
  const upper = new THREE.Mesh(new THREE.BoxGeometry(0.043, 0.038, 0.31), metal);
  upper.position.set(0, 0.058, 0.09);
  gun.add(upper);

  // حاضن اليد
  const handguard = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.054, 0.25), tan);
  handguard.position.set(0, 0.034, 0.36);
  gun.add(handguard);
  for (let i = 0; i < 6; i++) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.008, 0.018), metal);
    rail.position.set(0, 0.068, 0.27 + i * 0.038);
    gun.add(rail);
  }

  // السبطانة
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.31, 10), metal);
  barrel.rotation.x = Math.PI / 2;
  barrel.position.set(0, 0.034, 0.62);
  gun.add(barrel);
  const brake = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.065, 10), metal);
  brake.rotation.x = Math.PI / 2;
  brake.position.set(0, 0.034, 0.795);
  gun.add(brake);
  for (let i = 0; i < 2; i++) {
    const slot = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.008, 0.012), polymer);
    slot.position.set(0, 0.034, 0.78 + i * 0.024);
    gun.add(slot);
  }

  // منظار أمامي وخلفي
  const frontSight = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.042, 0.014), metal);
  frontSight.position.set(0, 0.082, 0.475);
  gun.add(frontSight);
  const rearSight = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.014, 0.02), metal);
  rearSight.position.set(0, 0.086, 0.16);
  gun.add(rearSight);

  // مخزن الذخيرة المنحني
  const mag1 = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.13, 0.062), polymer);
  mag1.position.set(0, -0.075, 0.12);
  mag1.rotation.x = 0.14;
  gun.add(mag1);
  const mag2 = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.075, 0.058), polymer);
  mag2.position.set(0, -0.146, 0.145);
  mag2.rotation.x = 0.2;
  gun.add(mag2);

  // القبضة والزناد
  const grip = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.115, 0.052), polymer);
  grip.position.set(0, -0.058, -0.028);
  grip.rotation.x = -0.26;
  gun.add(grip);
  const guard = new THREE.Mesh(new THREE.TorusGeometry(0.034, 0.005, 5, 12, Math.PI * 1.2), metal);
  guard.rotation.z = Math.PI * 0.9;
  guard.position.set(0, -0.042, 0.038);
  gun.add(guard);
  const trigger = new THREE.Mesh(new THREE.BoxGeometry(0.007, 0.023, 0.006), metal);
  trigger.position.set(0, -0.04, 0.028);
  trigger.rotation.x = 0.3;
  gun.add(trigger);

  // الأخمص والكتف
  const buffer = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.16, 8), metal);
  buffer.rotation.x = Math.PI / 2;
  buffer.position.set(0, 0.045, -0.14);
  gun.add(buffer);
  const stock = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.092, 0.16), polymer);
  stock.position.set(0, 0.018, -0.29);
  gun.add(stock);
  const stockPad = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.1, 0.02), this.mats.leather);
  stockPad.position.set(0, 0.018, -0.372);
  gun.add(stockPad);
  const cheek = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.028, 0.12), polymer);
  cheek.position.set(0, 0.068, -0.285);
  gun.add(cheek);

  // منظار تكتيكي صغير
  const scope = new THREE.Mesh(new THREE.CylinderGeometry(0.021, 0.021, 0.11, 10), metal);
  scope.rotation.x = Math.PI / 2;
  scope.position.set(0, 0.105, 0.105);
  gun.add(scope);
  const scopeLens = new THREE.Mesh(new THREE.CircleGeometry(0.017, 12), this.mats.gunLight);
  scopeLens.position.set(0, 0.105, 0.161);
  gun.add(scopeLens);
  const scopeMount = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.03, 0.06), polymer);
  scopeMount.position.set(0, 0.082, 0.105);
  gun.add(scopeMount);

  // كشاف تكتيكي
  const lightBody = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.018, 0.07, 10), metal);
  lightBody.rotation.x = Math.PI / 2;
  lightBody.position.set(-0.036, 0.062, 0.32);
  gun.add(lightBody);
  const lens = new THREE.Mesh(new THREE.CircleGeometry(0.013, 12), this.mats.gunLight);
  lens.position.set(-0.036, 0.062, 0.356);
  gun.add(lens);

  // كشاف SpotLight حقيقي يسير مع السلاح
  const spot = new THREE.SpotLight(0xfff2d2, 90, 34, Math.PI / 7.5, 0.55, 1.25);
  spot.position.set(-0.036, 0.062, 0.36);
  spot.target.position.set(0, 0.062, 12);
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
  flashSprite.position.set(0, 0.034, 0.84);
  flashSprite.scale.set(0.38, 0.38, 1);
  flashSprite.visible = false;
  gun.add(flashSprite);

  const flashCone = new THREE.Mesh(
    new THREE.ConeGeometry(0.05, 0.28, 8, 1, true),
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
  flashCone.position.set(0, 0.034, 0.96);
  flashCone.visible = false;
  gun.add(flashCone);

  this.muzzleFlashObjects = [flashSprite, flashCone];

  this.muzzlePoint = new THREE.Object3D();
  this.muzzlePoint.position.set(0, 0.034, 0.84);
  gun.add(this.muzzlePoint);

  this.muzzleLight = new THREE.PointLight(0xffd7a3, 0, 9, 2);
  this.muzzleLight.position.set(0, 0.034, 0.86);
  this.muzzleLight.visible = false;
  gun.add(this.muzzleLight);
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
