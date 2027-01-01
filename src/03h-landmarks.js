/* =========================================================================
   معالم الفصول — مبنى إداري، مستشفى، بيت مهجور، مدرسة
   أربعة مواقع قابلة للدخول، لكل منها فناء وختم هولوجرامي وبوابة طاقة
   ========================================================================= */

const LANDMARK_BLOCKS = {
  '2,5': 'office',
  '0,4': 'hospital',
  '1,0': 'house',
  '5,0': 'school'
};

const LANDMARK_DEFS = {
  office: {
    key: 'office',
    chapter: 1,
    name: 'المبنى الإداري',
    chapterTitle: 'الفصل الأول — المبنى الإداري',
    district: 'الحي الشمالي',
    sign: 'المبنى الإداري',
    subSign: 'MUNICIPAL ARCHIVE',
    color: 0x58e6ff,
    accent: '#58e6ff',
    killGoal: 3,
    wall: 0x232e38,
    trim: 0x0c1218,
    innerLight: 0x86d8ff
  },
  hospital: {
    key: 'hospital',
    chapter: 2,
    name: 'المستشفى',
    chapterTitle: 'الفصل الثاني — المستشفى',
    district: 'الحي الغربي',
    sign: 'مستشفى المدينة',
    subSign: 'EMERGENCY WARD',
    color: 0x70ffb0,
    accent: '#70ffb0',
    killGoal: 4,
    wall: 0x5f6d70,
    trim: 0x173238,
    innerLight: 0xa8ffe6
  },
  house: {
    key: 'house',
    chapter: 3,
    name: 'البيت المهجور',
    chapterTitle: 'الفصل الثالث — البيت المهجور',
    district: 'الحي الجنوبي الغربي',
    sign: 'بيت آل الرمادي',
    subSign: 'CONDEMNED',
    color: 0xffb066,
    accent: '#ffb066',
    killGoal: 3,
    wall: 0x3a2a20,
    trim: 0x1b120c,
    innerLight: 0xffc27a
  },
  school: {
    key: 'school',
    chapter: 4,
    name: 'المدرسة',
    chapterTitle: 'الفصل الرابع — المدرسة',
    district: 'الحي الجنوبي الشرقي',
    sign: 'مدرسة الأفق',
    subSign: 'AFTER HOURS',
    color: 0xff8f6b,
    accent: '#ff8f6b',
    killGoal: 4,
    wall: 0x554a38,
    trim: 0x18313c,
    innerLight: 0xffd49a
  }
};

function makeLandmarkSealTexture() {
  return makeCanvasTexture(64, 256, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, 'rgba(255,255,255,0.02)');
    g.addColorStop(0.45, 'rgba(255,255,255,0.24)');
    g.addColorStop(0.55, 'rgba(255,255,255,0.5)');
    g.addColorStop(1, 'rgba(255,255,255,0.02)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(255,255,255,0.36)';
    for (let y = 0; y < h; y += 14) ctx.fillRect(0, y, w, 1);
    for (let x = 0; x < w; x += 16) ctx.fillRect(x, 0, 1, h);
    ctx.strokeStyle = 'rgba(255,255,255,0.65)';
    ctx.lineWidth = 3;
    ctx.strokeRect(2, 2, w - 4, h - 4);
  }, { wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping });
}

Object.assign(CityBuilder.prototype, {
  landmarkMaterials() {
    if (this._landmarkMats) return this._landmarkMats;
    const M = this.materials;
    this._landmarkMats = {
      officeWall: new THREE.MeshStandardMaterial({ color: 0x232e38, roughness: 0.52, metalness: 0.32, envMapIntensity: 0.55 }),
      hospitalWall: new THREE.MeshStandardMaterial({ color: 0x5f6d70, roughness: 0.74, metalness: 0.08, envMapIntensity: 0.4 }),
      houseWall: new THREE.MeshStandardMaterial({ color: 0x3a2a20, roughness: 0.9, metalness: 0.03 }),
      schoolWall: new THREE.MeshStandardMaterial({ color: 0x554a38, roughness: 0.82, metalness: 0.06 }),
      plaster: new THREE.MeshStandardMaterial({ color: 0x8a938f, roughness: 0.8, metalness: 0.04 }),
      trim: new THREE.MeshStandardMaterial({ color: 0x111820, roughness: 0.38, metalness: 0.78, envMapIntensity: 0.6 }),
      wood: new THREE.MeshStandardMaterial({ color: 0x24170f, roughness: 0.94, metalness: 0.02 }),
      white: new THREE.MeshStandardMaterial({ color: 0xb7bfbd, roughness: 0.72, metalness: 0.08 }),
      rust: M.rust,
      dark: M.darkMetal,
      base: M.base,
      glass: M.glass,
      roof: M.roof,
      glowWarm: new THREE.MeshBasicMaterial({ color: 0xffc987, toneMapped: false }),
      glowCold: new THREE.MeshBasicMaterial({ color: 0x9be8ff, toneMapped: false }),
      glowGreen: new THREE.MeshBasicMaterial({ color: 0x7bffc2, toneMapped: false }),
      red: new THREE.MeshBasicMaterial({ color: 0xff445a, toneMapped: false }),
      chalk: new THREE.MeshStandardMaterial({ color: 0x1d3a2d, roughness: 0.9, metalness: 0.02 }),
      paper: new THREE.MeshStandardMaterial({ color: 0x9ca48f, roughness: 0.92, metalness: 0.02 })
    };
    this._landmarkSealTexture = makeLandmarkSealTexture();
    return this._landmarkMats;
  },

  createLandmarkSite(cx, cz, info, key) {
    const def = LANDMARK_DEFS[key];
    if (!def) return;
    const M = this.landmarkMaterials();
    const group = new THREE.Group();
    group.name = `landmark-${key}`;
    group.position.set(cx, 0, cz);
    this.scene.add(group);
    this.landmarks = this.landmarks || {};

    const wallMat = key === 'office' ? M.officeWall : key === 'hospital' ? M.hospitalWall : key === 'house' ? M.houseWall : M.schoolWall;
    const wallTrim = M.trim;
    const box = (w, h, d, x, y, z, mat, cast = true, receive = true) => {
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      mesh.position.set(x, y, z);
      mesh.castShadow = cast && SETTINGS.quality !== 'low';
      mesh.receiveShadow = receive;
      group.add(mesh);
      return mesh;
    };
    const cyl = (rt, rb, h, seg, x, y, z, mat, cast = true) => {
      const mesh = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat);
      mesh.position.set(x, y, z);
      mesh.castShadow = cast && SETTINGS.quality !== 'low';
      mesh.receiveShadow = true;
      group.add(mesh);
      return mesh;
    };
    const addCollider = (x, y, z, w, h, d) => {
      this.addStaticBox(cx + x, y, cz + z, w, h, d);
    };

    /* ------------------------------ الأرض والمدخل ------------------------------ */
    box(26.5, 0.07, 26.5, 0, 0.035, 0, M.base, false, true);
    const path = box(6.4, 0.05, 7.2, 0, 0.075, 11.3, M.plaster, false, true);
    path.receiveShadow = true;
    // خطوط إرشاد أرضية
    for (let i = 0; i < 4; i++) {
      box(0.16, 0.02, 6.2, -2.3 + i * 1.52, 0.105, 11.2, M.red, false, false);
    }

    /* ------------------------------ هيكل المبنى ------------------------------ */
    const W = 20;
    const D = 15;
    const H = 5.45;
    const T = 0.62;
    // الجدار الخلفي والجانبي
    box(W, H, T, 0, H / 2, -D / 2, wallMat, true, true);
    box(T, H, D, -W / 2, H / 2, 0, wallMat, true, true);
    box(T, H, D, W / 2, H / 2, 0, wallMat, true, true);
    // الجدار الأمامي مع فتحة مدخل 6 أمتار
    box(7, H, T, -6.5, H / 2, D / 2, wallMat, true, true);
    box(7, H, T, 6.5, H / 2, D / 2, wallMat, true, true);
    // اصطدامات الجدران — تترك فتحة المدخل سالكة بعد رفع الختم
    addCollider(0, H / 2, -D / 2, W, H, T);
    addCollider(-W / 2, H / 2, 0, T, H, D);
    addCollider(W / 2, H / 2, 0, T, H, D);
    addCollider(-6.5, H / 2, D / 2, 7, H, T);
    addCollider(6.5, H / 2, D / 2, 7, H, T);
    // عتب علوي فوق المدخل
    box(6.6, 1.05, T + 0.12, 0, H - 0.52, D / 2, wallTrim, true, true);
    // سقف + إفريز
    const roof = box(W + 0.9, 0.55, D + 0.9, 0, H + 0.25, 0, M.roof, true, true);
    this.cameraColliders.push(roof);
    this.raycastMeshes.push(roof);
    box(W + 1.2, 0.22, D + 1.2, 0, H + 0.02, 0, wallTrim, false, true);
    this.cameraColliders.push(group.children[group.children.length - 1]);

    // أعمدة المدخل
    for (const side of [-1, 1]) {
      box(0.62, 4.6, 0.62, side * 3.55, 2.3, D / 2 + 0.55, wallTrim, true, true);
      this.raycastMeshes.push(group.children[group.children.length - 1]);
      box(0.9, 0.24, 0.9, side * 3.55, 4.72, D / 2 + 0.55, M.plaster, true, true);
      this.lampCandidates.push({
        position: new THREE.Vector3(cx + side * 3.55, 1.7, cz + D / 2 + 1.35),
        color: def.color,
        intensity: 24,
        distance: 9
      });
    }

    /* ------------------------------ واجهة مميزة لكل موقع ------------------------------ */
    if (key === 'office') {
      // شبكة زجاجية وجسور معدنية
      for (let i = -1; i <= 1; i++) {
        box(4.8, 2.7, 0.1, i * 5.15, 3.55, D / 2 + 0.33, M.glass, false, false);
      }
      for (let i = 0; i < 5; i++) {
        box(0.12, 2.7, 0.16, -9.2 + i * 4.6, 3.55, D / 2 + 0.36, wallTrim, false, false);
      }
      box(20.2, 0.16, 0.22, 0, 2.18, D / 2 + 0.38, M.glowCold, false, false);
    } else if (key === 'hospital') {
      // لافتة طبية وشرائط إضاءة
      box(8.4, 0.16, 0.24, 0, 3.0, D / 2 + 0.37, M.glowGreen, false, false);
      const crossV = box(0.52, 1.5, 0.12, 6.7, 4.0, D / 2 + 0.38, M.red, false, false);
      const crossH = box(1.5, 0.52, 0.12, 6.7, 4.0, D / 2 + 0.39, M.red, false, false);
      void crossV; void crossH;
      for (let i = 0; i < 4; i++) {
        box(3.3, 1.4, 0.08, -7.2 + i * 4.8, 1.2, D / 2 + 0.33, M.glass, false, false);
      }
    } else if (key === 'house') {
      // ألواح خشبية ممزقة وسقف مائل مكسور
      for (let i = 0; i < 7; i++) {
        const plank = box(0.34, 3.6 + (i % 3) * 0.4, 0.08, -8.6 + i * 2.85, 2.0, D / 2 + 0.36, M.wood, false, false);
        plank.rotation.z = rand(-0.05, 0.05);
      }
      const brokenBeam = box(8.8, 0.22, 0.26, -5.3, 4.5, D / 2 + 0.62, M.wood, true, true);
      brokenBeam.rotation.z = -0.12;
      this.raycastMeshes.push(brokenBeam);
      // نوافذ مظلمة
      for (const side of [-5.8, 5.6]) {
        box(3.1, 1.8, 0.09, side, 2.3, D / 2 + 0.34, M.dark, false, false);
      }
    } else {
      // مدرسة: لوحة كبيرة وشرائط صفراء
      box(9.2, 1.9, 0.1, -5.3, 3.55, D / 2 + 0.34, M.chalk, false, false);
      box(9.4, 0.12, 0.16, -5.3, 2.52, D / 2 + 0.4, M.glowWarm, false, false);
      box(4.2, 1.2, 0.1, 6.6, 3.55, D / 2 + 0.34, M.glass, false, false);
      box(4.4, 0.12, 0.16, 6.6, 2.9, D / 2 + 0.4, M.glowCold, false, false);
    }

    // لوحة اسم الموقع
    const signTex = makeTextTexture(def.sign, {
      w: 1024,
      h: 220,
      size: 92,
      color: '#ffffff',
      glow: def.accent,
      stroke: def.accent,
      background: 'rgba(3,8,12,0.62)'
    });
    const signMat = new THREE.MeshBasicMaterial({
      map: signTex,
      transparent: true,
      depthWrite: false,
      // AAA: أحادية الوجه باتجاه الخارج — النص لا ينعكس أبدًا عند رؤيته من الداخل
      side: THREE.FrontSide,
      toneMapped: false
    });
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(8.8, 1.9), signMat);
    sign.position.set(0, 6.35, D / 2 + 0.72);
    sign.renderOrder = 4;
    group.add(sign);
    const subTex = makeTextTexture(def.subSign, {
      w: 768,
      h: 96,
      size: 40,
      color: '#b9d7e0',
      glow: def.accent
    });
    const subSign = new THREE.Mesh(new THREE.PlaneGeometry(5.4, 0.52), new THREE.MeshBasicMaterial({
      map: subTex, transparent: true, depthWrite: false, side: THREE.FrontSide, toneMapped: false, opacity: 0.8
    }));
    subSign.position.set(0, 5.25, D / 2 + 0.73);
    group.add(subSign);

    /* ------------------------------ الداخل ------------------------------ */
    box(W - 1.2, 0.05, D - 1.2, 0, 0.09, 0, M.base, false, true);
    // شرائط إضاءة بالسقف
    for (let i = 0; i < 3; i++) {
      box(3.8, 0.06, 0.2, 0, H - 0.18, -4.7 + i * 4.2, M.glowWarm, false, false);
    }
    // أعمدة داخلية خفيفة
    for (const x of [-7.6, 7.6]) {
      for (const z of [-4.2, 3.4]) {
        cyl(0.16, 0.2, H - 0.2, 8, x, (H - 0.2) / 2, z, wallTrim, true);
      }
    }

    const prop = (w, h, d, x, y, z, mat = M.dark) => box(w, h, d, x, y, z, mat, true, true);

    if (key === 'office') {
      // استقبال + خزائن ملفات
      prop(4.2, 0.95, 0.9, -4.4, 0.52, 4.05, M.wood);
      prop(0.18, 0.44, 0.7, -4.4, 1.2, 4.05, M.glowCold);
      for (let i = 0; i < 3; i++) prop(1.1, 2.1, 0.7, -8.8, 1.05, -4.8 + i * 1.0, M.dark);
      prop(4.2, 0.16, 1.4, 4.7, 0.95, -4.0, M.wood);
      for (let i = 0; i < 3; i++) prop(0.12, 0.9, 0.12, 3.4 + i * 1.3, 0.45, -4.0, M.trim);
      for (let i = 0; i < 5; i++) prop(0.32, 0.02, 0.42, 4.2 + i * 0.3, 1.04, -4.0, M.paper);
      // طاولة بوسط الغرفة
      prop(2.4, 0.12, 1.2, 0, 0.92, 1.0, M.wood);
      for (const x of [-0.9, 0.9]) for (const z of [0.55, 1.45]) prop(0.1, 0.88, 0.1, x, 0.44, z, M.trim);
      addCollider(-4.4, 0.52, 4.05, 4.2, 1.0, 0.9);
      addCollider(0, 0.5, 1.0, 2.4, 1.0, 1.2);
    } else if (key === 'hospital') {
      // أسرّة وأجهزة مراقبة
      for (const z of [-3.6, 1.4]) {
        prop(3.5, 0.22, 1.25, 5.5, 0.7, z, M.white);
        for (const x of [4.1, 6.9]) for (const dz of [-0.5, 0.5]) prop(0.09, 0.62, 0.09, x, 0.31, z + dz, M.trim);
        prop(0.8, 0.18, 0.55, 5.5, 1.0, z, M.plaster);
      }
      for (let i = 0; i < 3; i++) {
        prop(0.5, 2.4, 0.4, -8.7, 1.2, -4.6 + i * 1.7, M.plaster);
        cyl(0.03, 0.03, 2.4, 6, -8.7, 1.2, -4.6 + i * 1.7, M.trim, false);
      }
      prop(4.6, 0.9, 0.8, -4.7, 0.45, 4.0, M.white);
      prop(4.7, 0.08, 0.9, -4.7, 0.95, 4.0, M.glass);
      addCollider(5.5, 0.7, -3.6, 3.5, 1.0, 1.25);
      addCollider(5.5, 0.7, 1.4, 3.5, 1.0, 1.25);
      addCollider(-4.7, 0.45, 4.0, 4.6, 0.95, 0.8);
    } else if (key === 'house') {
      // أثاث مكسور ومقعد بجانب المدفأة
      prop(3.4, 0.85, 1.4, -5.9, 0.45, -2.4, M.wood);
      prop(3.5, 0.12, 1.5, -5.9, 0.93, -2.4, M.dark);
      prop(1.3, 0.7, 1.3, 7.2, 0.4, -3.1, M.wood);
      prop(0.7, 0.8, 0.7, 8.3, 0.4, 3.4, M.rust);
      prop(2.2, 1.8, 0.3, 8.5, 0.95, -5.3, M.dark);
      // ألواح وجذوع ملقاة
      for (let i = 0; i < 6; i++) {
        const plank = box(rand(1.0, 2.6), 0.09, rand(0.3, 0.5), rand(-7, 7), 0.14, rand(-5.6, 5.5), M.wood, false, true);
        plank.rotation.y = rand(0, Math.PI);
      }
      // شموع
      for (const [x, z] of [[-4.1, 0.8], [4.8, -1.7]]) {
        cyl(0.06, 0.07, 0.4, 7, x, 0.22, z, M.plaster, false);
        const flame = new THREE.Mesh(new THREE.SphereGeometry(0.07, 6, 5), M.glowWarm);
        flame.position.set(x, 0.5, z);
        group.add(flame);
        this.lampCandidates.push({
          position: new THREE.Vector3(cx + x, 1.0, cz + z),
          color: 0xffa85e, intensity: 14, distance: 6
        });
      }
      addCollider(-5.9, 0.45, -2.4, 3.4, 0.95, 1.4);
      addCollider(7.5, 0.9, -5.3, 2.2, 1.8, 0.4);
    } else {
      // مقاعد مدرسية وسبورة
      const rows = 2;
      const cols = 2;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const x = -5.4 + c * 3.0;
          const z = -3.5 + r * 3.2;
          prop(1.6, 0.09, 0.85, x, 0.7, z, M.wood);
          prop(0.09, 0.68, 0.1, x - 0.65, 0.34, z + 0.28, M.trim);
          prop(0.09, 0.68, 0.1, x + 0.65, 0.34, z + 0.28, M.trim);
          prop(1.6, 0.06, 0.3, x, 1.0, z - 0.3, M.wood);
        }
      }
      prop(7.8, 2.5, 0.16, 0, 3.2, -7.15, M.chalk);
      for (let i = 0; i < 4; i++) prop(0.06, 2.55, 0.2, -4 + i * 2.65, 3.2, -7.12, M.wood);
      prop(2.2, 0.85, 0.8, 6.8, 0.45, 4.4, M.wood);
      prop(0.8, 0.12, 0.8, 5.2, 0.45, 5.2, M.plaster);
      addCollider(-5.4, 0.7, -3.5, 1.6, 1.0, 0.85);
      addCollider(-2.4, 0.7, -3.5, 1.6, 1.0, 0.85);
      addCollider(-5.4, 0.7, -0.3, 1.6, 1.0, 0.85);
      addCollider(-2.4, 0.7, -0.3, 1.6, 1.0, 0.85);
    }

    // حاويات/تفاصيل على الأطراف
    for (const side of [-1, 1]) {
      prop(0.8, 1.2, 0.8, side * 8.9, 0.62, 4.8, key === 'house' ? M.wood : M.dark);
    }

    // إضاءة داخلية تُشغّل فقط حين يكون الفصل هو النشط
    const innerLight = new THREE.PointLight(def.innerLight, 0, 19, 1.8);
    innerLight.position.set(cx, H - 0.55, cz);
    innerLight.visible = false;
    innerLight.userData.keepDynamic = true;
    this.scene.add(innerLight);

    /* ------------------------------ بوابة الطاقة ------------------------------ */
    const sealMat = new THREE.MeshBasicMaterial({
      map: this._landmarkSealTexture,
      color: 0xff3d58,
      transparent: true,
      opacity: 0.5,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      toneMapped: false
    });
    const sealField = new THREE.Mesh(new THREE.PlaneGeometry(5.5, 4.35), sealMat);
    sealField.position.set(0, 2.25, D / 2 + 0.02);
    sealField.renderOrder = 5;
    group.add(sealField);
    const sealFrame = box(6.0, 0.1, 0.12, 0, 4.46, D / 2 + 0.02, M.red, false, false);
    const sealFrameBottom = box(6.0, 0.08, 0.12, 0, 0.05, D / 2 + 0.02, M.red, false, false);
    void sealFrame; void sealFrameBottom;

    const sealBody = new CANNON.Body({
      mass: 0,
      shape: new CANNON.Box(new CANNON.Vec3(3.0, 2.3, 0.32)),
      position: new CANNON.Vec3(cx, 2.3, cz + D / 2)
    });
    this.world.addBody(sealBody);
    this.landmarkDynamic.add(sealField);

    /* ------------------------------ الختم الهولوجرامي ------------------------------ */
    const artifact = new THREE.Group();
    artifact.position.set(0, 0, -5.1);
    group.add(artifact);
    const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.45, 0.32, 12), M.dark);
    pedestal.position.y = 0.16;
    pedestal.castShadow = true;
    pedestal.receiveShadow = true;
    artifact.add(pedestal);
    const pedestalTrim = new THREE.Mesh(new THREE.TorusGeometry(1.16, 0.035, 5, 32), new THREE.MeshBasicMaterial({
      color: def.color, transparent: true, opacity: 0.65, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false
    }));
    pedestalTrim.rotation.x = -Math.PI / 2;
    pedestalTrim.position.y = 0.34;
    artifact.add(pedestalTrim);
    const coreMat = new THREE.MeshStandardMaterial({
      color: 0x102027,
      emissive: new THREE.Color(def.color),
      emissiveIntensity: 0.7,
      roughness: 0.18,
      metalness: 0.35,
      transparent: true,
      opacity: 0.92
    });
    const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.36, 0), coreMat);
    core.position.y = 1.42;
    artifact.add(core);
    const ringMat = new THREE.MeshBasicMaterial({
      color: def.color,
      transparent: true,
      opacity: 0.5,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      toneMapped: false
    });
    const ringA = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.018, 5, 30), ringMat);
    ringA.position.y = 1.42;
    ringA.rotation.x = Math.PI / 2;
    artifact.add(ringA);
    const ringB = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.012, 4, 28), ringMat.clone());
    ringB.position.y = 1.42;
    ringB.rotation.x = Math.PI / 2;
    ringB.rotation.z = 0.7;
    artifact.add(ringB);
    const coreGlow = new THREE.Sprite(new THREE.SpriteMaterial({
      map: makeGlowTexture('rgba(255,255,255,.9)', 'rgba(40,190,230,0)'),
      color: def.color,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      toneMapped: false
    }));
    coreGlow.position.y = 1.42;
    coreGlow.scale.set(2.2, 2.2, 1);
    artifact.add(coreGlow);
    this.landmarkDynamic.add(artifact);

    // علامة ضوئية بعيدة
    const bis = new THREE.Group();
    bis.position.set(0, 0, -5.1);
    const beamMat = new THREE.MeshBasicMaterial({
      color: def.color,
      transparent: true,
      opacity: 0.045,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
      toneMapped: false
    });
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.42, 14, 10, 1, true), beamMat);
    beam.position.y = 7;
    bis.add(beam);
    const haloMat = new THREE.SpriteMaterial({
      map: makeGlowTexture('rgba(255,255,255,.9)', 'rgba(30,170,220,0)'),
      color: def.color,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      toneMapped: false
    });
    const halo = new THREE.Sprite(haloMat);
    halo.position.y = 14.2;
    halo.scale.set(2.6, 2.6, 1);
    bis.add(halo);
    // رقم الفصل المضيء فوق الموقع — يُرى من بعيد ويحدد مكان الفصل
    const chapterSprite = new THREE.Sprite(new THREE.SpriteMaterial({
      map: makeTextTexture(`0${def.chapter}`, {
        w: 256,
        h: 256,
        size: 168,
        color: '#ffffff',
        glow: def.accent,
        stroke: def.accent
      }),
      transparent: true,
      depthWrite: false,
      toneMapped: false
    }));
    chapterSprite.position.y = 16.4;
    chapterSprite.scale.set(3.6, 3.6, 1);
    chapterSprite.renderOrder = 6;
    bis.add(chapterSprite);
    group.add(bis);
    this.landmarkDynamic.add(bis);

    // لوحة الختم فوق المنصة
    const sealLabel = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 0.82), new THREE.MeshBasicMaterial({
      map: makeTextTexture('ختم الفصل', { w: 512, h: 128, size: 64, color: '#e8fbff', glow: def.accent, background: 'rgba(2,8,12,.55)' }),
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      toneMapped: false
    }));
    sealLabel.position.set(0, 3.1, -5.1);
    // مواجهة مدخل الموقع (الجنوب) دائمًا حتى لا يظهر النص مقلوبًا من الخلف
    sealLabel.rotation.y = Math.PI;
    group.add(sealLabel);

    /* ------------------------------ بيانات الموقع ------------------------------ */
    const artifactWorld = new THREE.Vector3(cx, 0.6, cz - 5.1);
    const site = {
      key,
      def,
      group,
      x: cx,
      z: cz,
      chapter: def.chapter,
      name: def.name,
      chapterTitle: def.chapterTitle,
      entrance: new THREE.Vector3(cx, 0, cz + D / 2 + 2.2),
      roomCenter: new THREE.Vector3(cx, 0, cz),
      artifact: artifactWorld,
      spawnPoints: [
        new THREE.Vector3(cx - 4.4, 0, cz - 3.4),
        new THREE.Vector3(cx + 4.4, 0, cz - 3.4),
        new THREE.Vector3(cx - 4.2, 0, cz + 2.6),
        new THREE.Vector3(cx + 4.2, 0, cz + 2.6)
      ],
      sealField,
      sealMat,
      sealBody,
      innerLight,
      core,
      ringA,
      ringB,
      pedestalTrim,
      coreGlow,
      beam,
      halo,
      chapterSprite,
      coreMat,
      ringMat,
      markerMat: beamMat,
      haloMat,
      sealLabel,
      status: 'locked',
      openSeal: () => {
        if (site.sealBody) {
          this.world.removeBody(site.sealBody);
          site.sealBody = null;
        }
        sealField.visible = false;
      },
      setStatus: (status) => {
        site.status = status;
        const done = status === 'done';
        const active = status === 'active';
        const ready = status === 'seal';
        const color = done ? 0x70ffb0 : ready ? 0xffd166 : active ? def.color : 0xff3d58;
        sealMat.color.setHex(status === 'locked' ? 0xff3d58 : 0x62ffc0);
        if (status !== 'locked') site.openSeal();
        coreMat.emissive.setHex(color);
        coreMat.emissiveIntensity = ready ? 2.2 : done ? 1.2 : active ? 1.3 : 0.35;
        coreMat.color.setHex(done ? 0x123527 : ready ? 0x2b2614 : 0x102027);
        ringMat.color.setHex(color);
        ringB.material.color.setHex(color);
        beamMat.color.setHex(color);
        beamMat.opacity = status === 'locked' ? 0.025 : 0.05;
        haloMat.color.setHex(color);
        haloMat.opacity = status === 'locked' ? 0.35 : 0.8;
        chapterSprite.material.opacity = done ? 0.28 : status === 'locked' ? 0.72 : 1;
        innerLight.visible = active || ready;
        innerLight.color.setHex(done ? 0x7bffc2 : def.innerLight);
        sealLabel.material.opacity = ready ? 1 : 0.25;
        if (done) sealField.visible = false;
      }
    };
    // تفاعل الختم — يبقى معطلاً حتى يُطهّر الموقع
    site.interactable = {
      id: `chapter-${def.chapter}`,
      label: `ختم ${def.name}`,
      kind: 'chapter',
      chapterId: def.chapter,
      radius: 3.5,
      enabled: false,
      position: artifactWorld.clone(),
      site
    };
    GAME.interactables.push(site.interactable);

    this.landmarks[key] = site;

    info.buildings.push({
      x: cx,
      z: cz,
      w: W,
      d: D,
      h: H,
      mesh: null,
      isLandmark: true,
      landmarkKey: key,
      blockCenter: { x: cx, z: cz }
    });
  }
});
