/* =========================================================================
   رأس الشخصية — ملامح واقعية، عيون، شعر، لحية خفيفة، أقراط
   ========================================================================= */

Character.prototype.buildHead = function () {
  const hg = this.headGroup;
  const isFemale = this.key === 'female';
  const skin = this.mats.skin;
  const skinDark = this.mats.skinDark;

  /* ----------------------------- الجمجمة والفك ----------------------------- */
  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.116, 28, 22), skin);
  skull.scale.set(0.92, 1.08, 1.0);
  skull.position.set(0, 0.125, -0.004);
  hg.add(skull);
  this.parts.head = skull;

  const crown = new THREE.Mesh(new THREE.SphereGeometry(0.095, 20, 16), skin);
  crown.scale.set(0.98, 0.72, 0.9);
  crown.position.set(0, 0.19, -0.022);
  hg.add(crown);

  const jaw = new THREE.Mesh(new THREE.SphereGeometry(0.084, 22, 16), skin);
  jaw.scale.set(0.94, 0.8, 0.86);
  jaw.position.set(0, 0.052, 0.026);
  hg.add(jaw);

  const chin = new THREE.Mesh(new THREE.SphereGeometry(0.033, 14, 10), skin);
  chin.scale.set(isFemale ? 1.05 : 1.24, 0.72, 0.9);
  chin.position.set(0, 0.018, 0.09);
  hg.add(chin);

  // عظمتا الوجنتين
  for (const side of [-1, 1]) {
    const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.032, 12, 10), skin);
    cheek.scale.set(0.9, 0.62, 0.55);
    cheek.position.set(side * 0.059, 0.094, 0.072);
    hg.add(cheek);
    const temple = new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 8), skinDark);
    temple.scale.set(0.55, 0.95, 0.6);
    temple.position.set(side * 0.084, 0.15, 0.045);
    hg.add(temple);
  }

  /* --------------------------------- الأنف --------------------------------- */
  const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.027, 0.093, 0.033), skin);
  bridge.position.set(0, 0.126, 0.102);
  bridge.rotation.x = 0.18;
  hg.add(bridge);
  const noseTip = new THREE.Mesh(new THREE.SphereGeometry(0.026, 14, 10), skin);
  noseTip.scale.set(1.0, 0.8, 1.04);
  noseTip.position.set(0, 0.086, 0.128);
  hg.add(noseTip);
  for (const side of [-1, 1]) {
    const nostril = new THREE.Mesh(new THREE.SphereGeometry(0.0085, 8, 6), skinDark);
    nostril.scale.set(1.1, 0.75, 0.8);
    nostril.position.set(side * 0.017, 0.069, 0.127);
    hg.add(nostril);
    const wing = new THREE.Mesh(new THREE.SphereGeometry(0.014, 10, 8), skin);
    wing.scale.set(0.9, 0.8, 0.8);
    wing.position.set(side * 0.031, 0.077, 0.12);
    hg.add(wing);
  }

  /* --------------------------------- العيون --------------------------------- */
  this.eyeGroups = [];
  for (const side of [-1, 1]) {
    const eyeGroup = new THREE.Group();
    eyeGroup.position.set(side * 0.0435, 0.132, 0.105);
    eyeGroup.rotation.y = side * 0.06;
    hg.add(eyeGroup);

    const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.0215, 18, 14), this.mats.eyeWhite);
    sclera.scale.set(1.12, 0.74, 0.5);
    eyeGroup.add(sclera);

    const iris = new THREE.Mesh(new THREE.CircleGeometry(0.0104, 18), this.mats.iris);
    iris.position.z = 0.0103;
    eyeGroup.add(iris);

    const pupil = new THREE.Mesh(new THREE.CircleGeometry(0.0047, 14), this.mats.pupil);
    pupil.position.z = 0.0108;
    eyeGroup.add(pupil);

    const glint = new THREE.Mesh(
      new THREE.CircleGeometry(0.0016, 8),
      new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false })
    );
    glint.position.set(-side * 0.0025, 0.003, 0.0112);
    eyeGroup.add(glint);

    // جفن علوي يمنح نظرة واقعية بدل كرة العين الظاهرة
    const lid = new THREE.Mesh(new THREE.CapsuleGeometry(0.0105, 0.026, 3, 8), skin);
    lid.rotation.z = Math.PI / 2;
    lid.position.set(0, 0.0125, 0.009);
    eyeGroup.add(lid);

    this.eyeGroups.push(eyeGroup);

    // جفن/هالة أسفل العين
    const under = new THREE.Mesh(new THREE.SphereGeometry(0.014, 8, 6), skinDark);
    under.scale.set(1.6, 0.4, 0.4);
    under.position.set(side * 0.0435, 0.114, 0.113);
    hg.add(under);
  }

  // حواجب
  for (const side of [-1, 1]) {
    const brow = new THREE.Mesh(new THREE.BoxGeometry(isFemale ? 0.052 : 0.058, 0.011, 0.014), this.mats.brow);
    brow.position.set(side * 0.0445, 0.166, 0.112);
    brow.rotation.z = side * (isFemale ? -0.16 : -0.1);
    brow.rotation.y = side * -0.08;
    hg.add(brow);
  }

  /* -------------------------------- الشفاه -------------------------------- */
  const upperLip = new THREE.Mesh(new THREE.SphereGeometry(0.0195, 16, 10), this.mats.lip);
  upperLip.scale.set(1.9, 0.46, 0.52);
  upperLip.position.set(0, 0.045, 0.119);
  hg.add(upperLip);
  const lowerLip = new THREE.Mesh(new THREE.SphereGeometry(0.02, 16, 10), this.mats.lip);
  lowerLip.scale.set(1.65, 0.58, 0.55);
  lowerLip.position.set(0, 0.027, 0.118);
  hg.add(lowerLip);
  const mouthLine = new THREE.Mesh(
    new THREE.BoxGeometry(0.044, 0.0032, 0.004),
    new THREE.MeshBasicMaterial({ color: 0x2a0e0e })
  );
  mouthLine.position.set(0, 0.036, 0.13);
  hg.add(mouthLine);
  const philtrum = new THREE.Mesh(new THREE.BoxGeometry(0.007, 0.022, 0.01), skinDark);
  philtrum.position.set(0, 0.062, 0.127);
  hg.add(philtrum);

  /* --------------------------------- الأذنان -------------------------------- */
  for (const side of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.032, 12, 10), skin);
    ear.scale.set(0.26, 0.62, 0.45);
    ear.position.set(side * 0.106, 0.112, 0.006);
    ear.rotation.z = side * 0.16;
    hg.add(ear);
    const innerEar = new THREE.Mesh(new THREE.SphereGeometry(0.021, 10, 8), skinDark);
    innerEar.scale.set(0.2, 0.46, 0.3);
    innerEar.position.set(side * 0.111, 0.112, 0.013);
    hg.add(innerEar);
    if (isFemale) {
      const stud = new THREE.Mesh(new THREE.SphereGeometry(0.0055, 8, 6), this.mats.gold);
      stud.position.set(side * 0.113, 0.085, 0.014);
      hg.add(stud);
      const hoop = new THREE.Mesh(new THREE.TorusGeometry(0.016, 0.003, 6, 16), this.mats.gold);
      hoop.position.set(side * 0.118, 0.068, 0.014);
      hg.add(hoop);
    }
  }

  /* --------------------------------- الشعر --------------------------------- */
  // غلاف شعر يغطي أعلى/خلف الرأس ويترك الوجه والأذنين مكشوفين
  const hairShell = new THREE.Mesh(
    new THREE.SphereGeometry(0.118, 26, 20, Math.PI * 0.66, Math.PI * 1.68, 0, Math.PI * (isFemale ? 0.74 : 0.6)),
    this.mats.hair
  );
  hairShell.scale.set(isFemale ? 0.88 : 0.93, isFemale ? 1.0 : 0.96, isFemale ? 1.08 : 1.06);
  hairShell.position.set(0, 0.137, isFemale ? -0.008 : -0.004);
  hg.add(hairShell);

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
      sideburn.position.set(side * 0.099, 0.135, 0.037);
      sideburn.rotation.z = side * 0.18;
      hg.add(sideburn);
    }

    const capGroup = new THREE.Group();
    capGroup.position.set(0, 0.0, 0.004);
    capGroup.rotation.z = -0.035;
    capGroup.rotation.x = -0.03;
    hg.add(capGroup);

    const crownCap = new THREE.Mesh(
      new THREE.SphereGeometry(0.132, 26, 18, 0, Math.PI * 2, 0, Math.PI * 0.56),
      this.mats.capRed
    );
    crownCap.scale.set(1.0, 0.84, 1.08);
    crownCap.position.set(0, 0.183, -0.008);
    capGroup.add(crownCap);

    const frontPanel = new THREE.Mesh(
      new THREE.SphereGeometry(0.1335, 20, 14, Math.PI * 0.25, Math.PI * 0.5, Math.PI * 0.3, Math.PI * 0.2),
      this.mats.capWhite
    );
    frontPanel.scale.set(1.0, 0.84, 1.08);
    frontPanel.position.copy(crownCap.position);
    capGroup.add(frontPanel);

    // زر القبعة
    const button = new THREE.Mesh(new THREE.SphereGeometry(0.012, 10, 8), this.mats.capRed);
    button.position.set(0, 0.292, -0.008);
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
      // ظلال الجفن
      const shadow = new THREE.Mesh(new THREE.SphereGeometry(0.02, 12, 8), this.mats.shadow);
      shadow.scale.set(1.45, 0.55, 0.35);
      shadow.position.set(side * 0.0435, 0.151, 0.107);
      hg.add(shadow);
      // إضاءة عظمة الوجنة
      const glow = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 6), this.mats.blush);
      glow.scale.set(1.5, 0.55, 0.3);
      glow.position.set(side * 0.062, 0.092, 0.104);
      hg.add(glow);
      // أحمر خدود خفيف
      const blush = new THREE.Mesh(new THREE.SphereGeometry(0.019, 8, 6), this.mats.blush);
      blush.scale.set(1.15, 0.7, 0.25);
      blush.position.set(side * 0.058, 0.078, 0.112);
      hg.add(blush);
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
      new THREE.SphereGeometry(0.088, 18, 12, 0, Math.PI * 2, Math.PI * 0.55, Math.PI * 0.4),
      this.mats.stubble
    );
    stubble.scale.set(0.92, 0.86, 0.92);
    stubble.position.set(0, 0.048, 0.02);
    hg.add(stubble);
  }
};
