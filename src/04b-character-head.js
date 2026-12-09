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
      stud.position.set(side * 0.113, 0.083, 0.013);
      hg.add(stud);
      const hoop = new THREE.Mesh(new THREE.TorusGeometry(0.0135, 0.0024, 5, 12), this.mats.gold);
      hoop.position.set(side * 0.113, 0.07, 0.012);
      hoop.rotation.y = Math.PI / 2;
      hg.add(hoop);
    }
  }

  /* --------------------------------- الشعر --------------------------------- */
  // قبعة شعر علوية
  const capGeo = new THREE.SphereGeometry(0.122, 26, 18, 0, Math.PI * 2, 0, Math.PI * 0.62);
  const cap = new THREE.Mesh(capGeo, this.mats.hair);
  cap.scale.set(0.98, 1.02, 1.04);
  cap.position.set(0, 0.135, -0.006);
  hg.add(cap);

  // كتلة خلفية تغطي مؤخرة الرأس (لا تغطي الوجه لأنها تغوص داخل الجمجمة)
  const backHair = new THREE.Mesh(new THREE.SphereGeometry(0.114, 22, 16), this.mats.hair);
  backHair.scale.set(1.02, 1.02, 1.0);
  backHair.position.set(0, 0.12, -0.042);
  hg.add(backHair);

  if (!isFemale) {
    // شعر قصير مموج: خصلات صغيرة أمام وخط جانبي
    for (let i = 0; i < 7; i++) {
      const t = (i / 6) * 2 - 1;
      const tuft = new THREE.Mesh(new THREE.SphereGeometry(0.026, 8, 6), i % 2 ? this.mats.hair : this.mats.hairHighlight);
      tuft.scale.set(0.7, 0.42, 0.85);
      tuft.position.set(t * 0.075, 0.222 + Math.abs(t) * -0.01, 0.062 - Math.abs(t) * 0.025);
      tuft.rotation.x = -0.35;
      tuft.rotation.z = t * 0.4;
      hg.add(tuft);
    }
    // جوانب قصيرة
    for (const side of [-1, 1]) {
      const sideburn = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.055, 0.026), this.mats.hair);
      sideburn.position.set(side * 0.099, 0.135, 0.037);
      sideburn.rotation.z = side * 0.18;
      hg.add(sideburn);
    }
    // ندبة خفيفة فوق الحاجب الأيمن
    const scar = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.037, 0.008), skinDark);
    scar.position.set(-0.048, 0.19, 0.098);
    scar.rotation.z = -0.28;
    hg.add(scar);
  } else {
    // شعر طويل: خصلات انسيابية على الظهر والكتفين
    const strandSpecs = [
      { x: -0.072, tilt: -0.2, len: 0.34, front: false },
      { x: -0.034, tilt: -0.08, len: 0.4, front: false },
      { x: 0.004, tilt: 0.02, len: 0.42, front: false },
      { x: 0.04, tilt: 0.1, len: 0.39, front: false },
      { x: 0.075, tilt: 0.22, len: 0.33, front: false }
    ];
    for (let i = 0; i < strandSpecs.length; i++) {
      const s = strandSpecs[i];
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(s.x, 0.17, -0.085),
        new THREE.Vector3(s.x * 1.3 + s.tilt * 0.1, 0.05, -0.145),
        new THREE.Vector3(s.x * 1.4, -0.1, -0.15),
        new THREE.Vector3(s.x * 1.45 + s.tilt * 0.2, -0.22, -0.115),
        new THREE.Vector3(s.x * 1.35 + s.tilt * 0.3, -s.len, -0.06)
      ]);
      const geo = new THREE.TubeGeometry(curve, 16, i % 2 ? 0.019 : 0.024, 6, false);
      const strand = new THREE.Mesh(geo, i % 3 === 0 ? this.mats.hairHighlight : this.mats.hair);
      hg.add(strand);
    }
    // خصلات تحيط بالوجه
    for (const side of [-1, 1]) {
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * 0.082, 0.19, 0.06),
        new THREE.Vector3(side * 0.105, 0.11, 0.075),
        new THREE.Vector3(side * 0.111, 0.02, 0.065),
        new THREE.Vector3(side * 0.106, -0.05, 0.045)
      ]);
      const strand = new THREE.Mesh(new THREE.TubeGeometry(curve, 12, 0.012, 5, false), this.mats.hair);
      hg.add(strand);
    }
    // كعكة شعر خلفية
    const bun = new THREE.Mesh(new THREE.SphereGeometry(0.066, 16, 12), this.mats.hair);
    bun.scale.set(1.15, 0.95, 0.85);
    bun.position.set(0, 0.185, -0.112);
    hg.add(bun);
    const bunBand = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.006, 5, 16), this.mats.hairHighlight);
    bunBand.position.set(0, 0.165, -0.105);
    bunBand.rotation.x = 0.25;
    hg.add(bunBand);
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

  // وشم صغير خلف الأذن
  if (isFemale) {
    const ink = new THREE.MeshBasicMaterial({ color: 0x1b2b35, transparent: true, opacity: 0.7 });
    for (let i = 0; i < 3; i++) {
      const line = new THREE.Mesh(new THREE.BoxGeometry(0.002, 0.016 + i * 0.004, 0.002), ink);
      line.position.set(0.105, 0.065 - i * 0.009, -0.02 - i * 0.004);
      line.rotation.z = 0.4 + i * 0.2;
      hg.add(line);
    }
  }
};
