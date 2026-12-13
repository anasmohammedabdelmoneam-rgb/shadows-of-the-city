/* =========================================================================
   رأس الشخصية — ملامح واقعية، عيون، شعر، لحية خفيفة، أقراط
   ========================================================================= */

function createHeroHeadGeometry(isFemale, widthSegments = 32, heightSegments = 24) {
  const geo = new THREE.SphereGeometry(1, widthSegments, heightSegments);
  const pos = geo.attributes.position;
  const v = new THREE.Vector3();
  const width = isFemale ? 0.090 : 0.095;
  const depth = isFemale ? 0.100 : 0.104;
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const ny = clamp(v.y, -1, 1);
    const nz = v.z;
    const lower = Math.max(0, -ny);
    const upper = Math.max(0, ny);
    let x = v.x * width;
    const y = ny * 0.112;
    let z = nz * depth;

    // فك متدرج طبيعي بدل كرة الذقن المنفصلة
    const jaw = Math.pow(lower, 1.15);
    x *= 1 - 0.26 * jaw;
    z *= 1 - 0.10 * jaw;

    // استدارة الخدين وعظام الوجنتين
    const cheekBand = Math.max(0, 1 - Math.abs(ny - 0.02) / 0.30);
    x += (v.x < 0 ? -1 : 1) * 0.0032 * cheekBand * Math.min(1, Math.abs(v.x) * 1.5);
    if (nz > 0) z += (0.003 + 0.012 * lower) * nz;

    // مؤخرة الجمجمة ممتلئة والجبهة مسطحة قليلاً
    if (nz < 0) z *= 1 + 0.05 * (-nz) * (0.35 + 0.65 * upper);
    if (nz > 0 && upper > 0.45) z *= 0.97;

    pos.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();
  return geo;
}

/* غطاء شعر مشتق من هندسة الرأس: يتبع الجمجمة بهامش خارجي وخط شعر نظيف */
function createHairCapGeometry(isFemale) {
  const head = createHeroHeadGeometry(isFemale, 48, 36);
  const pos = head.attributes.position;
  const nrm = head.attributes.normal;
  const index = head.index;
  const positions = [];
  const normals = [];
  const a = new THREE.Vector3();
  const b = new THREE.Vector3();
  const c = new THREE.Vector3();
  const na = new THREE.Vector3();
  const nb = new THREE.Vector3();
  const nc = new THREE.Vector3();
  const pushVertex = (v, n) => {
    positions.push(v.x + n.x * 0.0055, v.y + n.y * 0.0055, v.z + n.z * 0.0055);
    normals.push(n.x, n.y, n.z);
  };
  for (let i = 0; i < index.count; i += 3) {
    const ia = index.getX(i);
    const ib = index.getX(i + 1);
    const ic = index.getX(i + 2);
    a.fromBufferAttribute(pos, ia);
    b.fromBufferAttribute(pos, ib);
    c.fromBufferAttribute(pos, ic);
    const cy = (a.y + b.y + c.y) / 3;
    const cz = (a.z + b.z + c.z) / 3;
    const hairline = 0.008 + 0.72 * clamp(cz, -0.09, 0.062);
    if (cy < hairline) continue;
    na.fromBufferAttribute(nrm, ia);
    nb.fromBufferAttribute(nrm, ib);
    nc.fromBufferAttribute(nrm, ic);
    pushVertex(a, na);
    pushVertex(b, nb);
    pushVertex(c, nc);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  return geo;
}

Character.prototype.buildHead = function () {
  const hg = this.headGroup;
  const isFemale = this.key === 'female';
  const skin = this.mats.skin;
  const skinDark = this.mats.skinDark;

  /* ----------------------------- الجمجمة والفك ----------------------------- */
  const skull = new THREE.Mesh(createHeroHeadGeometry(isFemale), skin);
  skull.position.set(0, 0.115, 0);
  hg.add(skull);
  this.parts.head = skull;

  /* --------------------------------- الأنف --------------------------------- */
  const bridge = new THREE.Mesh(new THREE.CapsuleGeometry(0.011, 0.055, 4, 10), skin);
  bridge.scale.set(1.0, 1.0, 0.95);
  bridge.position.set(0, 0.124, 0.096);
  bridge.rotation.x = 0.06;
  hg.add(bridge);
  const noseTip = new THREE.Mesh(new THREE.SphereGeometry(0.0155, 14, 10), skin);
  noseTip.scale.set(1.0, 0.82, 1.02);
  noseTip.position.set(0, 0.089, 0.104);
  hg.add(noseTip);
  for (const side of [-1, 1]) {
    const nostril = new THREE.Mesh(new THREE.SphereGeometry(0.0048, 8, 6), skinDark);
    nostril.scale.set(1.1, 0.65, 0.6);
    nostril.position.set(side * 0.0102, 0.0805, 0.1115);
    hg.add(nostril);
  }

  /* --------------------------------- العيون --------------------------------- */
  this.eyeGroups = [];
  for (const side of [-1, 1]) {
    const eyeGroup = new THREE.Group();
    eyeGroup.position.set(side * 0.041, 0.132, 0.0935);
    eyeGroup.rotation.y = side * 0.05;
    hg.add(eyeGroup);

    const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.018, 18, 14), this.mats.eyeWhite);
    sclera.scale.set(1.15, 0.66, 0.38);
    eyeGroup.add(sclera);

    const iris = new THREE.Mesh(new THREE.CircleGeometry(0.0086, 18), this.mats.iris);
    iris.position.z = 0.0069;
    eyeGroup.add(iris);

    const pupil = new THREE.Mesh(new THREE.CircleGeometry(0.0040, 14), this.mats.pupil);
    pupil.position.z = 0.0073;
    eyeGroup.add(pupil);

    const glint = new THREE.Mesh(
      new THREE.CircleGeometry(0.0014, 8),
      new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false })
    );
    glint.position.set(-side * 0.0021, 0.0025, 0.0076);
    eyeGroup.add(glint);

    // جفن علوي رفيع بدل الكرة البارزة
    const lid = new THREE.Mesh(new THREE.CapsuleGeometry(0.0078, 0.026, 3, 8), skin);
    lid.rotation.z = Math.PI / 2;
    lid.position.set(0, 0.0102, 0.0062);
    eyeGroup.add(lid);

    this.eyeGroups.push(eyeGroup);
  }

  // حواجب
  for (const side of [-1, 1]) {
    const brow = new THREE.Mesh(new THREE.BoxGeometry(isFemale ? 0.046 : 0.052, 0.008, 0.011), this.mats.brow);
    brow.position.set(side * 0.042, 0.158, 0.094);
    brow.rotation.z = side * (isFemale ? -0.15 : -0.09);
    brow.rotation.y = side * -0.07;
    hg.add(brow);
  }

  /* -------------------------------- الشفاه -------------------------------- */
  const upperLip = new THREE.Mesh(new THREE.SphereGeometry(0.0135, 16, 10), this.mats.lip);
  upperLip.scale.set(2.05, 0.44, 0.55);
  upperLip.position.set(0, 0.049, 0.078);
  hg.add(upperLip);
  const lowerLip = new THREE.Mesh(new THREE.SphereGeometry(0.0145, 16, 10), this.mats.lip);
  lowerLip.scale.set(1.8, 0.5, 0.58);
  lowerLip.position.set(0, 0.034, 0.077);
  hg.add(lowerLip);
  const mouthLine = new THREE.Mesh(
    new THREE.BoxGeometry(0.042, 0.0026, 0.0035),
    new THREE.MeshBasicMaterial({ color: 0x2a0e0e })
  );
  mouthLine.position.set(0, 0.042, 0.087);
  hg.add(mouthLine);

  /* --------------------------------- الأذنان -------------------------------- */
  for (const side of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.028, 12, 10), skin);
    ear.scale.set(0.27, 0.7, 0.5);
    ear.position.set(side * 0.098, 0.112, 0.0);
    ear.rotation.z = side * 0.15;
    hg.add(ear);
    const innerEar = new THREE.Mesh(new THREE.SphereGeometry(0.018, 10, 8), skinDark);
    innerEar.scale.set(0.22, 0.55, 0.32);
    innerEar.position.set(side * 0.101, 0.112, 0.006);
    hg.add(innerEar);
    if (isFemale) {
      const stud = new THREE.Mesh(new THREE.SphereGeometry(0.0048, 8, 6), this.mats.gold);
      stud.position.set(side * 0.105, 0.088, 0.009);
      hg.add(stud);
      const hoop = new THREE.Mesh(new THREE.TorusGeometry(0.0135, 0.0026, 6, 16), this.mats.gold);
      hoop.position.set(side * 0.108, 0.072, 0.010);
      hg.add(hoop);
    }
  }

  /* --------------------------------- الشعر --------------------------------- */
  // غطاء يتبع الجمجمة بخط شعر أمامي واضح ويغطي القفا دون لمس الوجه
  const hairCap = new THREE.Mesh(createHairCapGeometry(isFemale), this.mats.hair);
  hairCap.position.set(0, 0.115, 0);
  hg.add(hairCap);

  if (!isFemale) {
    /* ------------------- شعر قصير + قبعة حمراء/بيضاء ممزقة ------------------- */
    for (let i = 0; i < 5; i++) {
      const t = (i / 4) * 2 - 1;
      const tuft = new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 6), i % 2 ? this.mats.hair : this.mats.hairHighlight);
      tuft.scale.set(0.7, 0.36, 0.8);
      tuft.position.set(t * 0.083, 0.165 - Math.abs(t) * 0.008, -0.095);
      tuft.rotation.x = 0.24;
      hg.add(tuft);
    }
    for (const side of [-1, 1]) {
      const sideburn = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.055, 0.026), this.mats.hair);
      sideburn.position.set(side * 0.102, 0.135, 0.037);
      sideburn.rotation.z = side * 0.18;
      hg.add(sideburn);
    }


    const capGroup = new THREE.Group();
    capGroup.position.set(0, -0.007, 0.004);
    capGroup.rotation.z = -0.035;
    capGroup.rotation.x = -0.03;
    hg.add(capGroup);

    const crownCap = new THREE.Mesh(
      new THREE.SphereGeometry(0.108, 26, 18, 0, Math.PI * 2, 0, Math.PI * 0.56),
      this.mats.capRed
    );
    crownCap.scale.set(1.02, 0.80, 1.07);
    crownCap.position.set(0, 0.188, -0.008);
    capGroup.add(crownCap);

    const frontPanel = new THREE.Mesh(
      new THREE.SphereGeometry(0.1092, 20, 14, Math.PI * 0.25, Math.PI * 0.5, Math.PI * 0.3, Math.PI * 0.2),
      this.mats.capWhite
    );
    frontPanel.scale.set(1.02, 0.80, 1.07);
    frontPanel.position.copy(crownCap.position);
    capGroup.add(frontPanel);

    // زر القبعة
    const button = new THREE.Mesh(new THREE.SphereGeometry(0.011, 10, 8), this.mats.capRed);
    button.position.set(0, 0.278, -0.008);
    capGroup.add(button);

    // حافة ممزقة غير منتظمة
    const brimShape = new THREE.Shape();
    brimShape.moveTo(-0.115, 0);
    brimShape.lineTo(-0.105, 0.085);
    brimShape.lineTo(-0.078, 0.066);
    brimShape.lineTo(-0.046, 0.1);
    brimShape.lineTo(-0.014, 0.076);
    brimShape.lineTo(0.018, 0.106);
    brimShape.lineTo(0.052, 0.079);
    brimShape.lineTo(0.084, 0.094);
    brimShape.lineTo(0.111, 0.065);
    brimShape.lineTo(0.115, 0);
    brimShape.closePath();
    const brimGeo = new THREE.ExtrudeGeometry(brimShape, {
      depth: 0.011,
      bevelEnabled: true,
      bevelThickness: 0.0025,
      bevelSize: 0.0025,
      bevelSegments: 1,
      curveSegments: 2
    });
    const brim = new THREE.Mesh(brimGeo, this.mats.capWhite);
    brim.rotation.x = Math.PI / 2 + 0.04;
    brim.position.set(0, 0.181, 0.05);
    capGroup.add(brim);

    // خيوط ممزقة على الحافة
    for (let i = 0; i < 3; i++) {
      const thread = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.003, 0.03 + i * 0.008), this.mats.capWhite);
      thread.position.set(-0.05 + i * 0.05, 0.176, 0.145 - i * 0.008);
      thread.rotation.x = 0.32;
      thread.rotation.y = -0.2 + i * 0.2;
      capGroup.add(thread);
    }

    // ثقوب/بقع داكنة في القبعة
    for (let i = 0; i < 3; i++) {
      const tear = new THREE.Mesh(new THREE.SphereGeometry(0.013 + i * 0.003, 7, 5), this.mats.capDark);
      tear.scale.set(1.0, 0.32, 0.75);
      tear.position.set(-0.06 + i * 0.055, 0.235 + (i % 2) * 0.018, 0.06 - i * 0.014);
      tear.rotation.x = -0.9;
      capGroup.add(tear);
    }

    // ندبة خفيفة فوق الحاجب الأيمن
    const scar = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.037, 0.008), skinDark);
    scar.position.set(-0.048, 0.19, 0.098);
    scar.rotation.z = -0.28;
    hg.add(scar);
  } else {
    /* ---------------------- تسريحة علوية بنية مبعثرة ---------------------- */
    // كتلة شعر مرفوعة في الأعلى
    const sweep = new THREE.Mesh(new THREE.SphereGeometry(0.088, 16, 12), this.mats.hair);
    sweep.scale.set(1.18, 0.7, 0.9);
    sweep.position.set(0.012, 0.235, -0.022);
    sweep.rotation.z = -0.16;
    hg.add(sweep);

    // كعكة مبعثرة من عدة كتل
    const bunSpecs = [
      { x: 0.0, y: 0.252, z: -0.092, s: 0.072, sx: 1.25, sy: 0.82, sz: 0.95 },
      { x: -0.045, y: 0.238, z: -0.105, s: 0.048, sx: 1.0, sy: 0.9, sz: 0.9 },
      { x: 0.052, y: 0.242, z: -0.1, s: 0.052, sx: 1.05, sy: 0.85, sz: 0.95 },
      { x: 0.012, y: 0.292, z: -0.116, s: 0.044, sx: 1.1, sy: 0.8, sz: 0.85 }
    ];
    for (let i = 0; i < bunSpecs.length; i++) {
      const spec = bunSpecs[i];
      const lobe = new THREE.Mesh(new THREE.SphereGeometry(spec.s, 12, 10), i === 3 ? this.mats.hairHighlight : this.mats.hair);
      lobe.scale.set(spec.sx, spec.sy, spec.sz);
      lobe.position.set(spec.x, spec.y, spec.z);
      lobe.rotation.z = (i - 1.5) * 0.35;
      hg.add(lobe);
    }

    // رباط الشعر
    const tie = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.008, 5, 16), this.mats.hairTie);
    tie.position.set(0.005, 0.235, -0.075);
    tie.rotation.x = 1.05;
    tie.rotation.z = 0.12;
    hg.add(tie);

    // خصلات مبعثرة تخرج من الكعكة
    const wispSpecs = [
      { a: -0.55, len: 0.095, r: 0.012, lift: 0.025 },
      { a: 0.2, len: 0.11, r: 0.01, lift: 0.035 },
      { a: 0.75, len: 0.09, r: 0.012, lift: 0.02 },
      { a: 1.5, len: 0.08, r: 0.009, lift: 0.015 },
      { a: -1.35, len: 0.085, r: 0.011, lift: 0.02 }
    ];
    for (let i = 0; i < wispSpecs.length; i++) {
      const w = wispSpecs[i];
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.01, 0.25, -0.09),
        new THREE.Vector3(Math.sin(w.a) * 0.06, 0.278 + w.lift, -0.105 + Math.cos(w.a) * 0.015),
        new THREE.Vector3(Math.sin(w.a) * 0.085, 0.262 + w.lift * 0.5, -0.115 + Math.cos(w.a) * 0.03),
        new THREE.Vector3(Math.sin(w.a) * w.len, 0.235, -0.1 + Math.cos(w.a) * 0.05)
      ]);
      const wisp = new THREE.Mesh(new THREE.TubeGeometry(curve, 10, w.r, 5, false), i % 2 ? this.mats.hairHighlight : this.mats.hair);
      hg.add(wisp);
    }

    // لفات صغيرة حول الكعكة
    for (let i = 0; i < 2; i++) {
      const curl = new THREE.Mesh(new THREE.TorusGeometry(0.035 + i * 0.008, 0.011, 5, 14, Math.PI * 1.4), this.mats.hairHighlight);
      curl.position.set(-0.02 + i * 0.045, 0.282 - i * 0.012, -0.075);
      curl.rotation.x = 0.9;
      curl.rotation.z = -0.5 + i * 0.7;
      hg.add(curl);
    }

    // غرة جانبية خفيفة على الجبهة
    const fringeCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.074, 0.238, 0.052),
      new THREE.Vector3(-0.048, 0.226, 0.094),
      new THREE.Vector3(-0.016, 0.216, 0.108),
      new THREE.Vector3(0.02, 0.218, 0.103)
    ]);
    const fringe = new THREE.Mesh(new THREE.TubeGeometry(fringeCurve, 12, 0.011, 6, false), this.mats.hair);
    hg.add(fringe);
    for (let i = 0; i < 2; i++) {
      const strand = new THREE.Mesh(new THREE.SphereGeometry(0.018 - i * 0.003, 8, 6), i === 1 ? this.mats.hairHighlight : this.mats.hair);
      strand.scale.set(0.6, 0.34, 0.85);
      strand.position.set(-0.058 + i * 0.04, 0.214 - i * 0.004, 0.103);
      strand.rotation.z = -0.3 + i * 0.28;
      hg.add(strand);
    }

    // خصلات جانبية رفيعة تحيط بالوجه
    for (const side of [-1, 1]) {
      const tuft = new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 8), this.mats.hair);
      tuft.scale.set(0.5, 0.85, 0.6);
      tuft.position.set(side * 0.098, 0.17, 0.028);
      tuft.rotation.z = side * 0.22;
      hg.add(tuft);
    }

    /* ------------------------ نظارة شمسية على الشعر ------------------------ */
    const glasses = new THREE.Group();
    glasses.position.set(0, 0.248, 0.062);
    glasses.rotation.x = -0.38;
    glasses.rotation.z = 0.03;
    hg.add(glasses);
    for (const side of [-1, 1]) {
      const frame = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.036, 0.014), this.mats.sunglassFrame);
      frame.position.set(side * 0.043, 0, 0);
      frame.rotation.z = side * 0.05;
      glasses.add(frame);
      const lens = new THREE.Mesh(new THREE.BoxGeometry(0.046, 0.027, 0.006), this.mats.sunglassLens);
      lens.position.set(side * 0.043, 0, 0.009);
      lens.rotation.z = side * 0.05;
      glasses.add(lens);
      const hinge = new THREE.Mesh(new THREE.BoxGeometry(0.007, 0.008, 0.008), this.mats.gold);
      hinge.position.set(side * 0.072, 0.006, 0);
      glasses.add(hinge);
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.007, 0.115), this.mats.sunglassFrame);
      arm.position.set(side * 0.074, 0.006, -0.061);
      arm.rotation.x = 0.08;
      glasses.add(arm);
    }
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.007, 0.008), this.mats.sunglassFrame);
    bridge.position.set(0, 0.002, 0);
    glasses.add(bridge);

    /* ------------------------------ مكياج محدد ------------------------------ */
    for (const side of [-1, 1]) {
      // ظلال جفن رفيع جداً يندمج مع البشرة
      const shadow = new THREE.Mesh(new THREE.SphereGeometry(0.015, 12, 8), this.mats.shadow);
      shadow.scale.set(1.35, 0.38, 0.18);
      shadow.position.set(side * 0.041, 0.148, 0.100);
      hg.add(shadow);
    }

    // آيلاينر وأهداب داخل مجموعة العين حتى تتحرك مع الرمش
    for (let e = 0; e < this.eyeGroups.length; e++) {
      const eyeGroup = this.eyeGroups[e];
      const side = e === 0 ? -1 : 1;
      const linerCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.021, 0.005, 0.015),
        new THREE.Vector3(-0.008, 0.011, 0.0165),
        new THREE.Vector3(0.008, 0.011, 0.0165),
        new THREE.Vector3(0.021, 0.006, 0.015)
      ]);
      const liner = new THREE.Mesh(new THREE.TubeGeometry(linerCurve, 10, 0.0019, 4, false), this.mats.eyeliner);
      eyeGroup.add(liner);
      const wing = new THREE.Mesh(new THREE.BoxGeometry(0.011, 0.0026, 0.003), this.mats.eyeliner);
      wing.position.set(side * 0.024, 0.009, 0.016);
      wing.rotation.z = side * 0.42;
      eyeGroup.add(wing);
      for (let l = 0; l < 3; l++) {
        const lash = new THREE.Mesh(new THREE.BoxGeometry(0.0016, 0.007 + l * 0.0015, 0.002), this.mats.eyeliner);
        lash.position.set(side * (0.019 + l * 0.004), 0.013 + l * 0.002, 0.016);
        lash.rotation.z = side * (0.45 + l * 0.18);
        eyeGroup.add(lash);
      }
    }

    // وشم صغير خلف الأذن
    const ink = new THREE.MeshBasicMaterial({ color: 0x1b2b35, transparent: true, opacity: 0.7 });
    for (let i = 0; i < 3; i++) {
      const line = new THREE.Mesh(new THREE.BoxGeometry(0.002, 0.016 + i * 0.004, 0.002), ink);
      line.position.set(0.105, 0.065 - i * 0.009, -0.02 - i * 0.004);
      line.rotation.z = 0.4 + i * 0.2;
      hg.add(line);
    }
  }

  // لحية خفيفة للبطل
  if (!isFemale) {
    const stubble = new THREE.Mesh(
      new THREE.SphereGeometry(0.074, 18, 12, 0, Math.PI, Math.PI * 0.56, Math.PI * 0.36),
      this.mats.stubble
    );
    stubble.scale.set(0.94, 0.92, 0.94);
    stubble.position.set(0, 0.045, 0.018);
    hg.add(stubble);
  }
};
