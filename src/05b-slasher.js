/* =========================================================================
   الجلاد — كائن نخبة مستوحى من قناع الهوكي والملابس الممزقة والساطور
   يظهر كزعيم داخل فيلا الظلال
   ========================================================================= */

function makeSlasherSkinTexture(seed) {
  const rnd = mulberry32(seed);
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#9c8578';
  ctx.fillRect(0, 0, 256, 256);
  // بشرة متحللة: بقع رمادية وبنفسجية
  for (let i = 0; i < 4200; i++) {
    const pick = rnd();
    ctx.fillStyle = pick < 0.36
      ? `rgba(60,52,48,${rnd() * 0.09})`
      : pick < 0.68
        ? `rgba(184,154,142,${rnd() * 0.08})`
        : `rgba(92,52,64,${rnd() * 0.075})`;
    ctx.fillRect(rnd() * 256, rnd() * 256, rnd() * 2.4 + 0.4, rnd() * 2.4 + 0.4);
  }
  // كدمات وتلف
  for (let i = 0; i < 22; i++) {
    const x = rnd() * 256;
    const y = rnd() * 256;
    const r = 5 + rnd() * 22;
    const g = ctx.createRadialGradient(x, y, 1, x, y, r);
    const red = rnd() < 0.5;
    g.addColorStop(0, red ? `rgba(96,34,44,${0.24 + rnd() * 0.3})` : `rgba(52,42,58,${0.2 + rnd() * 0.26})`);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  // عروق وعضلات مكشوفة
  for (let i = 0; i < 30; i++) {
    ctx.strokeStyle = rnd() < 0.55
      ? `rgba(72,49,62,${0.16 + rnd() * 0.22})`
      : `rgba(126,66,66,${0.12 + rnd() * 0.2})`;
    ctx.lineWidth = 0.6 + rnd() * 1.2;
    let x = rnd() * 256;
    let y = rnd() * 256;
    ctx.beginPath();
    ctx.moveTo(x, y);
    for (let k = 0; k < 4; k++) {
      x += rnd() * 26 - 13;
      y += rnd() * 26 - 13;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  // شقوق وجروح قديمة
  for (let i = 0; i < 13; i++) {
    const x = rnd() * 256;
    const y = rnd() * 256;
    ctx.strokeStyle = `rgba(48,22,24,${0.3 + rnd() * 0.35})`;
    ctx.lineWidth = 0.8 + rnd() * 1.4;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + rnd() * 18 - 9, y + 6, x + rnd() * 26 - 13, y + 16 + rnd() * 12);
    ctx.stroke();
    ctx.strokeStyle = `rgba(166,112,100,${rnd() * 0.18})`;
    ctx.beginPath();
    ctx.moveTo(x + 1, y + 1);
    ctx.quadraticCurveTo(x + rnd() * 16 - 8, y + 7, x + rnd() * 22 - 11, y + 16);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1.4, 1.4);
  tex.anisotropy = 4;
  return tex;
}

function makeTatteredClothTexture(seed, base = '#4b503f', holeCount = 24, ripCount = 4) {
  const rnd = mulberry32(seed);
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 5200; i++) {
    const light = rnd() < 0.45;
    ctx.fillStyle = light
      ? `rgba(160,158,128,${rnd() * 0.055})`
      : `rgba(8,10,7,${rnd() * 0.09})`;
    ctx.fillRect(rnd() * 256, rnd() * 256, rnd() * 2 + 0.3, rnd() * 2 + 0.3);
  }
  // خطوط نسيج
  ctx.strokeStyle = 'rgba(18,20,14,.14)';
  ctx.lineWidth = 1;
  for (let y = 0; y < 256; y += 4) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(256, y + rnd() * 2);
    ctx.stroke();
  }
  // بقع داكنة وبقايا دم جاف
  for (let i = 0; i < 16; i++) {
    const x = rnd() * 256;
    const y = rnd() * 256;
    const r = 3 + rnd() * 16;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, rnd() < 0.28 ? `rgba(70,24,18,${0.2 + rnd() * 0.25})` : `rgba(10,12,8,${0.2 + rnd() * 0.22})`);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  // تمزيقات شفافة
  ctx.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < holeCount; i++) {
    const x = rnd() * 256;
    const y = rnd() * 256;
    const r = 2.5 + rnd() * 11;
    const points = 14;
    ctx.beginPath();
    for (let k = 0; k < points; k++) {
      const a = (k / points) * Math.PI * 2;
      const rr = r * (0.45 + rnd() * 0.75);
      const px = x + Math.cos(a) * rr;
      const py = y + Math.sin(a) * rr;
      if (k === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  }
  for (let i = 0; i < ripCount; i++) {
    const y = rnd() * 256;
    const x = rnd() * 150;
    const w = 45 + rnd() * 110;
    ctx.beginPath();
    ctx.moveTo(x, y);
    for (let k = 1; k <= 8; k++) {
      ctx.lineTo(x + (w / 8) * k, y + Math.sin(k * 1.7 + i) * 3 + rnd() * 3 - 1.5);
    }
    for (let k = 8; k >= 0; k--) {
      ctx.lineTo(x + (w / 8) * k, y + 2 + rnd() * 6);
    }
    ctx.closePath();
    ctx.fill();
  }
  ctx.globalCompositeOperation = 'source-over';
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1.4, 1.6);
  tex.anisotropy = 4;
  return tex;
}

function createHockeyMaskGroup(materials) {
  const group = new THREE.Group();

  const shape = new THREE.Shape();
  shape.moveTo(0, 0.16);
  shape.bezierCurveTo(0.06, 0.16, 0.095, 0.14, 0.105, 0.09);
  shape.bezierCurveTo(0.115, 0.02, 0.105, -0.03, 0.085, -0.075);
  shape.bezierCurveTo(0.067, -0.12, 0.04, -0.16, 0, -0.172);
  shape.bezierCurveTo(-0.04, -0.16, -0.067, -0.12, -0.085, -0.075);
  shape.bezierCurveTo(-0.105, -0.03, -0.115, 0.02, -0.105, 0.09);
  shape.bezierCurveTo(-0.095, 0.14, -0.06, 0.16, 0, 0.16);

  const maskGeo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.03,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.006,
    bevelSegments: 2,
    curveSegments: 12
  });
  const mask = new THREE.Mesh(maskGeo, materials.mask);
  mask.castShadow = true;
  mask.receiveShadow = true;
  group.add(mask);

  const frontZ = 0.04;
  const holeMat = materials.maskHole;
  // فتحات العينين
  for (const side of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.CircleGeometry(0.0165, 18), holeMat);
    eye.scale.set(1.25, 0.82, 1);
    eye.position.set(side * 0.044, 0.028, frontZ);
    group.add(eye);
    // لمعة حمراء خافتة داخل القناع
    const glint = new THREE.Mesh(new THREE.CircleGeometry(0.0038, 8), materials.eyeGlow);
    glint.position.set(side * 0.044, 0.027, frontZ + 0.002);
    group.add(glint);
  }
  // فتحات التهوية
  const ventPositions = [
    [-0.065, 0.055], [0.065, 0.055], [-0.03, 0.075], [0.03, 0.075], [0, 0.085],
    [-0.056, -0.028], [0.056, -0.028], [-0.07, -0.052], [0.07, -0.052],
    [-0.04, -0.075], [0.04, -0.075], [0, -0.09], [-0.028, -0.108], [0.028, -0.108],
    [-0.052, -0.115], [0.052, -0.115]
  ];
  for (const [x, y] of ventPositions) {
    const hole = new THREE.Mesh(new THREE.CircleGeometry(0.0042, 8), holeMat);
    hole.position.set(x, y, frontZ);
    group.add(hole);
  }
  // أنف مرتفع
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.04, 4), materials.mask);
  nose.rotation.x = Math.PI / 2;
  nose.position.set(0, -0.005, frontZ + 0.012);
  group.add(nose);

  // علامات حمراء
  const redMat = materials.maskRed;
  const makeTriangle = (pts, x, y, z, rot = 0, scale = 1) => {
    const s = new THREE.Shape();
    s.moveTo(pts[0][0], pts[0][1]);
    s.lineTo(pts[1][0], pts[1][1]);
    s.lineTo(pts[2][0], pts[2][1]);
    s.closePath();
    const tri = new THREE.Mesh(new THREE.ShapeGeometry(s), redMat);
    tri.position.set(x, y, z);
    tri.rotation.z = rot;
    tri.scale.setScalar(scale);
    group.add(tri);
  };
  makeTriangle([[0, 0.022], [0.022, -0.01], [-0.018, -0.012]], -0.026, 0.082, frontZ + 0.001, 0.2);
  makeTriangle([[0, 0.018], [0.02, -0.008], [-0.016, -0.01]], 0.052, 0.07, frontZ + 0.001, -0.25);
  makeTriangle([[0, 0.018], [0.018, -0.006], [-0.014, -0.008]], -0.065, -0.058, frontZ + 0.001, 0.55);

  // شقوق
  for (const [x1, y1, x2, y2] of [
    [-0.02, 0.11, -0.045, 0.01],
    [0.046, 0.09, 0.065, 0.0],
    [-0.06, -0.02, -0.035, -0.09]
  ]) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.hypot(dx, dy);
    const crack = new THREE.Mesh(new THREE.BoxGeometry(0.0035, len, 0.002), holeMat);
    crack.position.set((x1 + x2) / 2, (y1 + y2) / 2, frontZ + 0.0015);
    crack.rotation.z = Math.atan2(dx, dy);
    group.add(crack);
  }

  // بقع أوساخ
  for (let i = 0; i < 5; i++) {
    const dirt = new THREE.Mesh(
      new THREE.CircleGeometry(0.012 + i * 0.003, 10),
      new THREE.MeshBasicMaterial({ color: 0x4d4031, transparent: true, opacity: 0.22, depthWrite: false })
    );
    dirt.position.set(-0.055 + (i % 3) * 0.045, 0.06 - i * 0.035, frontZ + 0.0008);
    dirt.scale.set(1.4, 0.8, 1);
    group.add(dirt);
  }

  // شريط معدني علوي
  const bracket = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.045, 0.016), materials.rust);
  bracket.position.set(0, 0.158, frontZ - 0.01);
  group.add(bracket);
  for (const side of [-1, 1]) {
    const rivet = new THREE.Mesh(new THREE.SphereGeometry(0.005, 6, 5), materials.maskHole);
    rivet.position.set(side * 0.015, 0.158, frontZ + 0.002);
    group.add(rivet);
  }

  // أحزمة حول الرأس
  const strap = new THREE.Mesh(new THREE.TorusGeometry(0.116, 0.012, 5, 22), materials.strap);
  strap.rotation.x = Math.PI / 2;
  strap.position.set(0, 0.028, -0.015);
  group.add(strap);
  group.traverse((o) => {
    if (o.isMesh) {
      o.castShadow = SETTINGS.quality !== 'low';
      o.receiveShadow = true;
    }
  });
  return group;
}

Object.assign(Monster.prototype, {
  buildSlasher() {
    const skinTex = makeSlasherSkinTexture(Math.floor(rand(1, 99999)));
    const shirtTex = makeTatteredClothTexture(8831, '#575c46', 26, 5);
    const pantsTex = makeTatteredClothTexture(8832, '#3d4235', 12, 2);

    const skin = new THREE.MeshStandardMaterial({
      map: skinTex,
      color: 0xffffff,
      roughness: 0.78,
      metalness: 0.02,
      envMapIntensity: 0.3
    });
    const skinDark = new THREE.MeshStandardMaterial({
      color: 0x5b443e,
      roughness: 0.9,
      metalness: 0.01
    });
    const shirt = new THREE.MeshStandardMaterial({
      map: shirtTex,
      color: 0xffffff,
      roughness: 0.96,
      metalness: 0,
      alphaTest: 0.45,
      side: THREE.DoubleSide,
      envMapIntensity: 0.18
    });
    const pants = new THREE.MeshStandardMaterial({
      map: pantsTex,
      color: 0xffffff,
      roughness: 0.95,
      metalness: 0,
      alphaTest: 0.45,
      side: THREE.DoubleSide,
      envMapIntensity: 0.16
    });
    const clothPlain = new THREE.MeshStandardMaterial({ color: 0x525744, roughness: 0.96, metalness: 0, side: THREE.DoubleSide });
    const boot = new THREE.MeshStandardMaterial({ color: 0x17120e, roughness: 0.72, metalness: 0.12 });
    const strap = new THREE.MeshStandardMaterial({ color: 0x201b16, roughness: 0.68, metalness: 0.3 });
    const rust = new THREE.MeshStandardMaterial({ color: 0x6c5b4b, roughness: 0.64, metalness: 0.62, envMapIntensity: 0.5 });
    const maskMat = new THREE.MeshStandardMaterial({ color: 0xd9d0b6, roughness: 0.56, metalness: 0.04, envMapIntensity: 0.36, emissive: 0x17120e, emissiveIntensity: 1 });
    const maskHole = new THREE.MeshStandardMaterial({ color: 0x080706, roughness: 0.9, metalness: 0 });
    const maskRed = new THREE.MeshStandardMaterial({ color: 0xa32a22, roughness: 0.7, metalness: 0.02 });
    const steel = new THREE.MeshStandardMaterial({ color: 0xb0b6b7, roughness: 0.24, metalness: 0.94, envMapIntensity: 1.5 });
    const bladeDark = new THREE.MeshStandardMaterial({ color: 0x4a5255, roughness: 0.34, metalness: 0.9 });
    const blood = new THREE.MeshStandardMaterial({ color: 0x5c0c0c, roughness: 0.52, metalness: 0.12, transparent: true, opacity: 0.9 });
    const eyeGlow = new THREE.MeshBasicMaterial({ color: 0xff2d1c, toneMapped: false });
    this.materials.push(skin, skinDark, shirt, pants, clothPlain, boot, strap, rust, maskMat, maskHole, maskRed, steel, bladeDark, blood, eyeGlow);
    this.skinMat = skin;
    this.eyeMat = eyeGlow;
    this.maskMat = maskMat;

    /* --------------------------------- الحوض --------------------------------- */
    this.hips = new THREE.Group();
    this.hips.position.y = 1.0;
    this.group.add(this.hips);
    const pelvis = new THREE.Mesh(new THREE.SphereGeometry(0.185, 12, 10), pants);
    pelvis.scale.set(1.16, 0.72, 0.78);
    this.hips.add(pelvis);
    this.tag(pelvis, false, 0.9);

    /* --------------------------------- الجذع --------------------------------- */
    this.chest = new THREE.Group();
    this.chest.position.y = 0.35;
    this.hips.add(this.chest);
    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.205, 0.36, 6, 14), skin);
    torso.scale.set(1.18, 1, 0.72);
    torso.position.y = 0.07;
    this.chest.add(torso);
    this.tag(torso, false, 1);

    // قميص ممزق يغطي الجذع
    const shirtTorso = new THREE.Mesh(new THREE.CapsuleGeometry(0.215, 0.35, 6, 16), shirt);
    shirtTorso.scale.set(1.19, 1.02, 0.75);
    shirtTorso.position.y = 0.07;
    this.chest.add(shirtTorso);
    this.tag(shirtTorso, false, 1);

    // ذيل قميص ممزق حول الحوض
    const shirtSkirt = new THREE.Mesh(new THREE.CylinderGeometry(0.205, 0.24, 0.5, 14, 1, true), shirt);
    shirtSkirt.position.y = 0.19;
    this.hips.add(shirtSkirt);
    this.tag(shirtSkirt, false, 0.75);
    for (let i = 0; i < 9; i++) {
      const stripShape = new THREE.Shape();
      const w = 0.045 + rand(0, 0.03);
      stripShape.moveTo(-w, 0);
      stripShape.lineTo(w, 0);
      stripShape.lineTo(w * 0.55, -0.2 - rand(0, 0.2));
      stripShape.lineTo(0, -0.12 - rand(0, 0.2));
      stripShape.lineTo(-w * 0.6, -0.16 - rand(0, 0.18));
      stripShape.closePath();
      const strip = new THREE.Mesh(new THREE.ShapeGeometry(stripShape), i % 3 ? shirt : clothPlain);
      const a = (i / 9) * Math.PI * 2 + rand(-0.18, 0.18);
      strip.position.set(Math.sin(a) * 0.22, 0.02, Math.cos(a) * 0.16);
      strip.rotation.y = a;
      strip.rotation.x = 0.08;
      this.hips.add(strip);
    }

    // ياقة/كتف ممزق
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.035, 5, 16, Math.PI * 1.4), clothPlain);
    collar.rotation.x = Math.PI / 2;
    collar.rotation.z = Math.PI * 0.3;
    collar.position.set(0, 0.43, 0.015);
    this.chest.add(collar);

    /* --------------------------------- الرأس --------------------------------- */
    this.headGroup = new THREE.Group();
    this.headGroup.position.set(0, 0.63, 0.04);
    this.chest.add(this.headGroup);

    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.075, 0.18, 9), skin);
    neck.position.y = -0.05;
    this.headGroup.add(neck);

    const skull = new THREE.Mesh(new THREE.SphereGeometry(0.128, 24, 18), skin);
    skull.scale.set(0.88, 1.1, 1.0);
    skull.position.set(0, 0.1, -0.002);
    this.headGroup.add(skull);
    this.tag(skull, true, 2.3);

    const jaw = new THREE.Mesh(new THREE.SphereGeometry(0.087, 18, 12), skin);
    jaw.scale.set(0.92, 0.82, 0.9);
    jaw.position.set(0, 0.01, 0.03);
    this.headGroup.add(jaw);
    this.tag(jaw, true, 1.7);

    // أذنان متآكلتان
    for (const side of [-1, 1]) {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), skin);
      ear.scale.set(0.32, 0.66, 0.48);
      ear.position.set(side * 0.112, 0.1, 0.0);
      this.headGroup.add(ear);
    }

    // قناع الهوكي
    const mask = createHockeyMaskGroup({ mask: maskMat, maskHole, maskRed, rust, strap, eyeGlow });
    mask.position.set(0, 0.09, 0.105);
    mask.rotation.x = -0.04;
    this.headGroup.add(mask);
    mask.traverse((o) => {
      if (o.isMesh) this.tag(o, true, 2.1);
    });

    // ندوب على الجمجمة الخلفية والجانبية
    for (const side of [-1, 1]) {
      const scar = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.055 + rand(0, 0.03), 0.008), skinDark);
      scar.position.set(side * 0.095, 0.17 + rand(-0.02, 0.03), -0.045);
      scar.rotation.z = side * (0.25 + rand(0, 0.3));
      this.headGroup.add(scar);
      const bruise = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), skinDark);
      bruise.scale.set(1, 0.6, 0.5);
      bruise.position.set(side * 0.075, 0.15, -0.085);
      this.headGroup.add(bruise);
    }
    // خصلات شعر متفرقة
    for (let i = 0; i < 7; i++) {
      const hair = new THREE.Mesh(new THREE.CylinderGeometry(0.0035, 0.006, 0.075 + rand(0, 0.05), 4), this.maskMat);
      hair.material = new THREE.MeshStandardMaterial({ color: 0x1d1712, roughness: 0.92 });
      hair.position.set(rand(-0.075, 0.075), 0.19 + rand(0, 0.03), -0.08 + rand(-0.02, 0.02));
      hair.rotation.z = rand(-0.5, 0.5);
      hair.rotation.x = -0.6 - rand(0, 0.4);
      this.headGroup.add(hair);
      this.materials.push(hair.material);
    }

    /* --------------------------------- الذراعان --------------------------------- */
    this.arms = {};
    for (const side of [-1, 1]) {
      const name = side < 0 ? 'R' : 'L';
      const shoulder = new THREE.Group();
      shoulder.position.set(side * 0.335, 0.24, 0);
      this.chest.add(shoulder);
      const shoulderBall = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), skin);
      shoulderBall.scale.set(1.05, 0.95, 1.05);
      shoulder.add(shoulderBall);
      const upper = new THREE.Mesh(new THREE.CapsuleGeometry(0.058, 0.32, 4, 10), skin);
      upper.position.y = -0.235;
      shoulder.add(upper);
      this.tag(upper, false, 0.55);
      // كم قميص ممزق
      const sleeve = new THREE.Mesh(new THREE.CapsuleGeometry(0.071, 0.24, 4, 10), shirt);
      sleeve.position.y = -0.18;
      shoulder.add(sleeve);
      this.tag(sleeve, false, 0.6);
      const elbow = new THREE.Group();
      elbow.position.y = -0.47;
      shoulder.add(elbow);
      const forearm = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.31, 4, 10), skin);
      forearm.position.y = -0.18;
      elbow.add(forearm);
      this.tag(forearm, false, 0.55);
      const wrist = new THREE.Group();
      wrist.position.y = -0.38;
      elbow.add(wrist);
      const palm = new THREE.Mesh(new THREE.SphereGeometry(0.055, 9, 7), skin);
      palm.scale.set(0.82, 1.15, 0.55);
      palm.position.y = -0.02;
      wrist.add(palm);
      for (let f = 0; f < 4; f++) {
        const finger = new THREE.Mesh(new THREE.CapsuleGeometry(0.0085, 0.045, 3, 6), skin);
        finger.position.set((f - 1.5) * 0.018, -0.09, 0.012);
        finger.rotation.x = 0.3;
        wrist.add(finger);
      }
      this.arms[name] = { shoulder, elbow, wrist };
    }

    // سلسلة ثقيلة حول الرقبة والصدر
    const chainPoints = [];
    for (let i = 0; i <= 18; i++) {
      const t = i / 18;
      chainPoints.push(new THREE.Vector3(
        lerp(-0.205, 0.205, t),
        0.38 - Math.sin(t * Math.PI) * 0.24,
        0.175 + Math.sin(t * Math.PI) * 0.055
      ));
    }
    for (let i = 0; i < chainPoints.length; i++) {
      const link = new THREE.Mesh(new THREE.TorusGeometry(0.022, 0.0062, 5, 9), rust);
      link.position.copy(chainPoints[i]);
      link.rotation.z = (i % 2 ? Math.PI / 2 : 0) + rand(-0.18, 0.18);
      link.rotation.y = i % 2 ? 0.42 : 0;
      link.castShadow = SETTINGS.quality !== 'low';
      this.chest.add(link);
    }
    // سلسلة متدلية في المنتصف
    for (let i = 0; i < 5; i++) {
      const link = new THREE.Mesh(new THREE.TorusGeometry(0.019, 0.0056, 5, 9), rust);
      link.position.set(0, 0.13 - i * 0.035, 0.212);
      link.rotation.z = i % 2 ? Math.PI / 2 : 0;
      link.rotation.x = 0.22;
      this.chest.add(link);
    }
    // لوحة معدنية صغيرة في نهاية السلسلة
    const pendant = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.06, 0.008), rust);
    pendant.position.set(0, -0.055, 0.228);
    pendant.rotation.x = 0.16;
    pendant.rotation.z = 0.08;
    pendant.castShadow = SETTINGS.quality !== 'low';
    this.chest.add(pendant);

    /* --------------------------------- الساقان --------------------------------- */
    this.legs = {};
    for (const side of [-1, 1]) {
      const name = side < 0 ? 'R' : 'L';
      const hip = new THREE.Group();
      hip.position.set(side * 0.135, -0.03, 0);
      this.hips.add(hip);
      const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.34, 4, 9), pants);
      thigh.position.y = -0.23;
      hip.add(thigh);
      this.tag(thigh, false, 0.5);
      const knee = new THREE.Group();
      knee.position.y = -0.48;
      hip.add(knee);
      const shin = new THREE.Mesh(new THREE.CapsuleGeometry(0.063, 0.34, 4, 9), pants);
      shin.position.y = -0.2;
      knee.add(shin);
      this.tag(shin, false, 0.5);
      // رقبة/كاحل
      const ankle = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.12, 8), boot);
      ankle.position.y = -0.4;
      knee.add(ankle);
      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.08, 0.27), boot);
      foot.position.set(0, -0.47, 0.08);
      knee.add(foot);
      const sole = new THREE.Mesh(new THREE.BoxGeometry(0.135, 0.03, 0.29), strap);
      sole.position.set(0, -0.52, 0.085);
      knee.add(sole);
      this.legs[name] = { hip, knee };
    }

    /* --------------------------------- الساطور --------------------------------- */
    const machete = new THREE.Group();
    machete.position.set(0, -0.045, 0.02);
    machete.rotation.x = 0.08;
    machete.rotation.z = -0.08;
    this.arms.R.wrist.add(machete);

    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.025, 0.17, 8), strap);
    handle.position.y = 0.015;
    machete.add(handle);
    for (let i = 0; i < 3; i++) {
      const pin = new THREE.Mesh(new THREE.SphereGeometry(0.006, 6, 5), rust);
      pin.position.set(0.022, 0.05 - i * 0.045, 0.0);
      machete.add(pin);
    }
    const guard = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.016, 0.03), bladeDark);
    guard.position.y = -0.075;
    machete.add(guard);

    const bladeShape = new THREE.Shape();
    bladeShape.moveTo(-0.032, 0);
    bladeShape.lineTo(0.058, 0.012);
    bladeShape.lineTo(0.075, -0.34);
    bladeShape.quadraticCurveTo(0.06, -0.46, 0.018, -0.53);
    bladeShape.lineTo(-0.012, -0.5);
    bladeShape.lineTo(-0.034, -0.12);
    bladeShape.closePath();
    const blade = new THREE.Mesh(new THREE.ExtrudeGeometry(bladeShape, {
      depth: 0.012,
      bevelEnabled: true,
      bevelThickness: 0.002,
      bevelSize: 0.002,
      bevelSegments: 1,
      curveSegments: 6
    }), steel);
    blade.position.set(0, -0.08, -0.006);
    blade.scale.set(1.15, 1.06, 1);
    blade.castShadow = SETTINGS.quality !== 'low';
    machete.add(blade);

    // بقع دم على النصل
    for (let i = 0; i < 4; i++) {
      const stain = new THREE.Mesh(new THREE.CircleGeometry(0.018 + rand(0, 0.02), 8), blood);
      stain.scale.set(1.4, 0.45, 1);
      stain.position.set(rand(-0.01, 0.04), -0.22 - i * 0.07, 0.007);
      stain.rotation.z = rand(0, Math.PI);
      machete.add(stain);
    }
    this.machete = machete;

    // حواف ممزقة على البنطال
    for (const name of ['R', 'L']) {
      const leg = this.legs[name];
      for (let i = 0; i < 2; i++) {
        const tear = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.02, 0.005), skinDark);
        tear.position.set(0, -0.36 + i * 0.12, 0.068);
        leg.knee.add(tear);
      }
    }

    this.group.traverse((o) => {
      if (o.isMesh) {
        o.castShadow = SETTINGS.quality !== 'low';
        o.receiveShadow = true;
      }
    });
  },

  animateSlasher(dt, time, speed) {
    this.walkPhase += dt * (speed > 0.1 ? 1.8 + speed * 1.25 : 0.42);
    const s = Math.sin(this.walkPhase);
    const amp = speed > 0.1 ? clamp(speed / 3.2, 0.35, 1.05) : 0.1;
    const chase = this.state === 'chase';
    const attackProgress = this.attackAnim > 0 ? 1 - this.attackAnim / 0.55 : 0;

    for (const name of ['R', 'L']) {
      const dir = name === 'R' ? 1 : -1;
      const leg = this.legs[name];
      leg.hip.rotation.x = s * dir * 0.46 * amp;
      leg.knee.rotation.x = Math.max(0, -s * dir) * 0.8 * amp + 0.1;
    }

    const R = this.arms.R;
    const L = this.arms.L;
    if (this.attackAnim > 0) {
      const wind = clamp(attackProgress / 0.35, 0, 1);
      const slash = clamp((attackProgress - 0.33) / 0.4, 0, 1);
      R.shoulder.rotation.x = -0.25 - wind * 2.35 + slash * 3.25;
      R.shoulder.rotation.z = -0.15 - wind * 0.18 + slash * 0.1;
      R.shoulder.rotation.y = wind * 0.18 - slash * 0.12;
      R.elbow.rotation.x = -0.22 - wind * 0.55 + slash * 0.36;
      L.shoulder.rotation.x = -0.2 + wind * 0.5;
      L.shoulder.rotation.z = 0.22 + wind * 0.2;
      L.elbow.rotation.x = -0.35 - wind * 0.25;
      this.chest.rotation.y = -wind * 0.18 + slash * 0.28;
    } else {
      R.shoulder.rotation.x = -s * 0.3 * amp - (chase ? 0.42 : 0.18);
      R.shoulder.rotation.z = -0.13;
      R.shoulder.rotation.y = 0.03;
      R.elbow.rotation.x = -0.38 - (chase ? 0.16 : 0.04);
      L.shoulder.rotation.x = s * 0.34 * amp - (chase ? 0.28 : 0.08);
      L.shoulder.rotation.z = 0.12;
      L.shoulder.rotation.y = -0.03;
      L.elbow.rotation.x = -0.3 - Math.max(0, s) * 0.24 * amp;
      this.chest.rotation.y = s * 0.05 * amp;
    }

    this.chest.rotation.x = 0.06 + (chase ? 0.17 : 0.03) + Math.sin(this.walkPhase * 2) * 0.018;
    this.chest.rotation.z = Math.sin(this.walkPhase) * 0.04 * amp;
    this.headGroup.rotation.x = -0.12 + (chase ? -0.06 : 0) + Math.sin(time * 0.7) * 0.03;
    this.headGroup.rotation.y = Math.sin(time * 0.47) * 0.1;
    this.headGroup.rotation.z = Math.sin(time * 0.33) * 0.02;
    this.hips.position.y = 1.0 + Math.abs(Math.cos(this.walkPhase)) * 0.028 * amp;
    this.eyeMat.color.setHSL(0.01, 1, 0.44 + Math.sin(time * 3.4) * 0.08);
  }
});
