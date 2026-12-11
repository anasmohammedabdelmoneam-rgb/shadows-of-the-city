/* =========================================================================
   فيلا الظلال — منزل حديث من طابقين مستوحى من المرجع
   واجهة غربية على الشارع الرئيسي: حجر، خشب، شرفة زجاجية، حديقة ليلية
   ========================================================================= */

function makeVillaPlasterTexture(seed, base = '#d6d3ca') {
  const rnd = mulberry32(seed);
  return makeCanvasTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 4200; i++) {
      const light = rnd() < 0.5;
      const v = light ? 255 : 30;
      ctx.fillStyle = `rgba(${v},${v},${v},${rnd() * 0.035})`;
      ctx.fillRect(rnd() * w, rnd() * h, rnd() * 2 + 0.4, rnd() * 2 + 0.4);
    }
    for (let i = 0; i < 26; i++) {
      const x = rnd() * w;
      const g = ctx.createLinearGradient(x, 0, x, h);
      g.addColorStop(0, 'rgba(40,44,48,0)');
      g.addColorStop(0.7, `rgba(30,34,38,${rnd() * 0.05})`);
      g.addColorStop(1, 'rgba(20,24,28,0)');
      ctx.fillStyle = g;
      ctx.fillRect(x, 0, rnd() * 3 + 0.6, h);
    }
    ctx.strokeStyle = 'rgba(90,92,96,.16)';
    ctx.lineWidth = 1;
    for (let y = 0; y <= h; y += 64) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
  }, { wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, repeat: [2, 2] });
}

function makeVillaWoodTexture(seed) {
  const rnd = mulberry32(seed);
  return makeCanvasTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#3b2a1e';
    ctx.fillRect(0, 0, w, h);
    const plank = 32;
    for (let x = 0; x < w; x += plank) {
      const shade = Math.floor(42 + rnd() * 26);
      ctx.fillStyle = `rgb(${shade + 16},${shade + 1},${Math.max(12, shade - 14)})`;
      ctx.fillRect(x, 0, plank - 2, h);
      for (let i = 0; i < 24; i++) {
        ctx.strokeStyle = rnd() < 0.5
          ? `rgba(15,8,4,${0.08 + rnd() * 0.14})`
          : `rgba(150,110,72,${0.04 + rnd() * 0.1})`;
        ctx.lineWidth = 0.6 + rnd() * 0.8;
        const gx = x + 3 + rnd() * (plank - 8);
        ctx.beginPath();
        ctx.moveTo(gx, rnd() * h);
        ctx.bezierCurveTo(gx + rnd() * 4 - 2, h * 0.33, gx + rnd() * 4 - 2, h * 0.66, gx + rnd() * 3 - 1.5, h);
        ctx.stroke();
      }
      ctx.fillStyle = 'rgba(6,3,2,.6)';
      ctx.fillRect(x + plank - 2, 0, 2, h);
      ctx.fillStyle = 'rgba(190,145,96,.055)';
      ctx.fillRect(x + 1, 0, 1.2, h);
    }
    for (let i = 0; i < 9; i++) {
      ctx.fillStyle = `rgba(12,7,4,${rnd() * 0.11})`;
      ctx.fillRect(rnd() * w, rnd() * h, rnd() * 30 + 5, rnd() * 2 + 0.5);
    }
  }, { wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, repeat: [1.4, 1] });
}

function makeVillaStoneTexture(seed) {
  const rnd = mulberry32(seed);
  return makeCanvasTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#242422';
    ctx.fillRect(0, 0, w, h);
    let y = 0;
    while (y < h) {
      const rowH = 22 + rnd() * 16;
      let x = -rnd() * 32;
      while (x < w) {
        const stoneW = 30 + rnd() * 48;
        const g = Math.floor(92 + rnd() * 70);
        ctx.fillStyle = `rgb(${g + 8},${g + 5},${g - 1})`;
        ctx.fillRect(x + 2, y + 2, stoneW - 4, rowH - 4);
        ctx.fillStyle = `rgba(255,255,255,${rnd() * 0.055})`;
        ctx.fillRect(x + 4, y + 4, stoneW - 8, 2);
        ctx.fillStyle = `rgba(0,0,0,${rnd() * 0.13})`;
        ctx.fillRect(x + 4, y + rowH - 6, stoneW - 8, 2);
        for (let i = 0; i < 12; i++) {
          const v = rnd() < 0.5 ? 18 : 210;
          ctx.fillStyle = `rgba(${v},${v},${v},${rnd() * 0.07})`;
          ctx.fillRect(x + rnd() * stoneW, y + rnd() * rowH, rnd() * 4, rnd() * 2);
        }
        x += stoneW;
      }
      y += rowH;
    }
  }, { wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, repeat: [1.8, 1.4] });
}

function makeVillaLawnTexture(seed) {
  const rnd = mulberry32(seed);
  return makeCanvasTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#0d1b11';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 7000; i++) {
      const v = 20 + rnd() * 55;
      ctx.strokeStyle = `rgba(${Math.floor(v * 0.55)},${Math.floor(v + 24)},${Math.floor(v * 0.6)},${0.08 + rnd() * 0.22})`;
      ctx.lineWidth = 0.6 + rnd() * 0.8;
      const x = rnd() * w;
      const y = rnd() * h;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + rnd() * 3 - 1.5, y - 2 - rnd() * 5);
      ctx.stroke();
    }
    for (let i = 0; i < 22; i++) {
      const cx = rnd() * w;
      const cy = rnd() * h;
      const r = 6 + rnd() * 22;
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
      g.addColorStop(0, `rgba(6,12,7,${0.14 + rnd() * 0.18})`);
      g.addColorStop(1, 'rgba(6,12,7,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }, { wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, repeat: [6, 6] });
}

function makeVillaWindowTexture(seed, tone = 'warm') {
  const rnd = mulberry32(seed);
  return makeCanvasTexture(160, 320, (ctx, w, h) => {
    const warm = tone === 'warm';
    const g = ctx.createLinearGradient(0, 0, 0, h);
    if (warm) {
      g.addColorStop(0, '#f4c987');
      g.addColorStop(0.42, '#c98e51');
      g.addColorStop(0.72, '#8f5b31');
      g.addColorStop(1, '#3d2417');
    } else {
      g.addColorStop(0, '#a8cfe0');
      g.addColorStop(0.55, '#5d8ea6');
      g.addColorStop(1, '#22333e');
    }
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    // ستائر جانبية
    ctx.fillStyle = warm ? 'rgba(58,30,16,.68)' : 'rgba(18,31,42,.68)';
    ctx.fillRect(0, 0, w * 0.18, h);
    ctx.fillRect(w * 0.82, 0, w * 0.18, h);
    // شرائح ستارة / أثاث
    for (let i = 0; i < 8; i++) {
      ctx.fillStyle = warm ? `rgba(255,224,168,${0.04 + rnd() * 0.07})` : `rgba(210,240,255,${0.04 + rnd() * 0.07})`;
      ctx.fillRect(w * (0.2 + rnd() * 0.55), h * (0.16 + rnd() * 0.64), 1 + rnd() * 4, h * (0.15 + rnd() * 0.5));
    }
    // ظل إطار داخلي
    ctx.strokeStyle = 'rgba(25,18,12,.55)';
    ctx.lineWidth = 5;
    ctx.strokeRect(4, 4, w - 8, h - 8);
    // انعكاس ليلي
    ctx.strokeStyle = 'rgba(210,235,255,.16)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(w * 0.16, h * 0.9);
    ctx.lineTo(w * 0.55, h * 0.12);
    ctx.stroke();
    // ضوء داخلي ساطع
    const glow = ctx.createRadialGradient(w * 0.62, h * 0.35, 2, w * 0.62, h * 0.35, w * 0.5);
    glow.addColorStop(0, warm ? 'rgba(255,240,205,.34)' : 'rgba(220,245,255,.3)');
    glow.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);
  });
}

Object.assign(CityBuilder.prototype, {
  createVillaMaterials() {
    if (this.villaMaterials) return this.villaMaterials;
    const plasterMap = makeVillaPlasterTexture(1301);
    const plasterCoolMap = makeVillaPlasterTexture(1302, '#c3c5c2');
    const woodMap = makeVillaWoodTexture(2321);
    const stoneMap = makeVillaStoneTexture(3411);
    const lawnMap = makeVillaLawnTexture(4517);
    const warmWindow = makeVillaWindowTexture(5511, 'warm');
    const coolWindow = makeVillaWindowTexture(5512, 'cool');

    this.villaMaterials = {
      plaster: new THREE.MeshStandardMaterial({ map: plasterMap, color: 0xffffff, roughness: 0.82, metalness: 0.04, envMapIntensity: 0.45 }),
      plasterCool: new THREE.MeshStandardMaterial({ map: plasterCoolMap, color: 0xffffff, roughness: 0.86, metalness: 0.03, envMapIntensity: 0.4 }),
      wood: new THREE.MeshStandardMaterial({ map: woodMap, color: 0xffffff, roughness: 0.72, metalness: 0.03, envMapIntensity: 0.35 }),
      stone: new THREE.MeshStandardMaterial({ map: stoneMap, color: 0xffffff, roughness: 0.92, metalness: 0.02, envMapIntensity: 0.28 }),
      lawn: new THREE.MeshStandardMaterial({ map: lawnMap, color: 0x8da58c, roughness: 1, metalness: 0, envMapIntensity: 0.15 }),
      gravel: new THREE.MeshStandardMaterial({ color: 0x1c241c, roughness: 1, metalness: 0 }),
      paver: new THREE.MeshStandardMaterial({ color: 0x626861, roughness: 0.94, metalness: 0.03 }),
      path: new THREE.MeshStandardMaterial({ color: 0x585c55, roughness: 0.9, metalness: 0.03 }),
      roof: new THREE.MeshStandardMaterial({ color: 0x17191a, roughness: 0.78, metalness: 0.22 }),
      darkTrim: new THREE.MeshStandardMaterial({ color: 0x141617, roughness: 0.58, metalness: 0.42 }),
      metal: new THREE.MeshStandardMaterial({ color: 0x24282a, roughness: 0.38, metalness: 0.8, envMapIntensity: 0.8 }),
      glass: new THREE.MeshPhysicalMaterial({
        color: 0x8fb9b8,
        roughness: 0.06,
        metalness: 0.12,
        transparent: true,
        opacity: 0.26,
        side: THREE.DoubleSide,
        depthWrite: false,
        envMapIntensity: 1.3
      }),
      warmWindow: new THREE.MeshBasicMaterial({ map: warmWindow, toneMapped: false }),
      coolWindow: new THREE.MeshBasicMaterial({ map: coolWindow, toneMapped: false }),
      warmGlow: new THREE.MeshBasicMaterial({ color: 0xffbb73, toneMapped: false }),
      coolGlow: new THREE.MeshBasicMaterial({ color: 0x9bd8ff, toneMapped: false }),
      leaf: new THREE.MeshStandardMaterial({ color: 0x24452b, roughness: 0.94, metalness: 0.02, side: THREE.DoubleSide }),
      leafDark: new THREE.MeshStandardMaterial({ color: 0x16301c, roughness: 0.96, metalness: 0.01, side: THREE.DoubleSide }),
      hedge: new THREE.MeshStandardMaterial({ color: 0x1a3521, roughness: 0.98, metalness: 0 }),
      trunk: new THREE.MeshStandardMaterial({ color: 0x3b2c20, roughness: 0.92, metalness: 0.04 }),
      pot: new THREE.MeshStandardMaterial({ color: 0x3b3630, roughness: 0.82, metalness: 0.05 }),
      soil: new THREE.MeshStandardMaterial({ color: 0x1a130d, roughness: 1, metalness: 0 })
    };
    return this.villaMaterials;
  },

  createVilla(cx, cz, info) {
    const M = this.createVillaMaterials();
    const group = new THREE.Group();
    group.name = 'villa-13';
    group.position.set(cx, 0.08, cz);
    group.rotation.y = -Math.PI / 2;
    this.scene.add(group);
    this.villaGroup = group;

    const box = (w, h, d, x, y, z, mat, cast = true, receive = true) => {
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      mesh.position.set(x, y, z);
      mesh.castShadow = cast && SETTINGS.quality !== 'low';
      mesh.receiveShadow = receive;
      group.add(mesh);
      return mesh;
    };
    const cylinder = (rt, rb, h, seg, x, y, z, mat, cast = true) => {
      const mesh = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat);
      mesh.position.set(x, y, z);
      mesh.castShadow = cast && SETTINGS.quality !== 'low';
      mesh.receiveShadow = true;
      group.add(mesh);
      return mesh;
    };
    const plane = (w, h, x, y, z, mat, ry = 0) => {
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
      mesh.position.set(x, y, z);
      mesh.rotation.y = ry;
      group.add(mesh);
      return mesh;
    };
    const addLocalCollider = (x, y, z, w, h, d) => {
      group.updateMatrixWorld(true);
      const p = group.localToWorld(new THREE.Vector3(x, y, z));
      this.addStaticBox(p.x, p.y, p.z, d, h, w);
    };
    const addVillaLamp = (x, y, z, color = 0xffb36a, intensity = 26, distance = 9) => {
      group.updateMatrixWorld(true);
      const p = group.localToWorld(new THREE.Vector3(x, y, z));
      this.lampCandidates.push({
        position: p,
        color,
        intensity,
        distance
      });
    };

    /* ------------------------------- الأرض والحديقة ------------------------------- */
    const lawn = new THREE.Mesh(new THREE.PlaneGeometry(26, 27), M.lawn);
    lawn.rotation.x = -Math.PI / 2;
    lawn.position.set(0, 0.012, -0.5);
    lawn.receiveShadow = true;
    group.add(lawn);

    box(3.7, 0.035, 11.4, -3.5, 0.02, 7.4, M.gravel, false, true);

    // ممر الحصى/البلاط أمام الباب
    plane(2.0, 2.3, -2.9, 0.032, 3.7, M.path).rotation.x = -Math.PI / 2;
    box(3.0, 0.12, 1.6, -2.7, 0.06, 2.9, M.path, false, true);
    box(2.6, 0.12, 1.0, -2.7, 0.18, 2.4, M.path, false, true);

    // بلاط عشبي للسيارة (Grass pavers)
    const paverGeo = new THREE.BoxGeometry(0.62, 0.055, 0.62);
    const paverCols = 4;
    const paverRows = 13;
    const pavers = new THREE.InstancedMesh(paverGeo, M.paver, paverCols * paverRows);
    const dummy = new THREE.Object3D();
    let pi = 0;
    for (let row = 0; row < paverRows; row++) {
      for (let col = 0; col < paverCols; col++) {
        dummy.position.set(-5.08 + col * 0.78, 0.035, 2.55 + row * 0.8);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        pavers.setMatrixAt(pi++, dummy.matrix);
      }
    }
    pavers.instanceMatrix.needsUpdate = true;
    pavers.receiveShadow = true;
    pavers.castShadow = false;
    group.add(pavers);

    // حواف الممر
    box(0.12, 0.1, 11.2, -5.35, 0.05, 7.3, M.stone, false, true);
    box(0.12, 0.1, 11.2, -1.65, 0.05, 7.3, M.stone, false, true);

    /* --------------------------------- الهيكل --------------------------------- */
    box(13.8, 0.32, 8.5, 0, 0.16, -2.0, M.stone, false, true);
    box(13.2, 3.0, 8.0, 0, 1.8, -2.0, M.plaster, true, true);
    box(7.8, 2.9, 7.4, -2.65, 4.75, -2.3, M.plasterCool, true, true);
    box(5.2, 3.2, 7.8, 3.8, 4.9, -2.0, M.plasterCool, true, true);

    // إفريز داكن يفصل الطابقين
    box(13.34, 0.14, 8.12, 0, 3.31, -2.0, M.darkTrim, false, true);

    // أسقف مسطحة ومدادات
    box(8.7, 0.28, 8.3, -2.65, 6.34, -2.4, M.roof, true, true);
    box(5.9, 0.32, 8.6, 3.8, 6.66, -2.0, M.roof, true, true);
    box(13.10, 0.26, 8.0, 0, 6.18, -2.4, M.roof, true, true);
    box(4.9, 0.24, 2.9, -3.1, 3.36, 3.15, M.roof, true, true);

    // حافة معدنية رفيعة تحت الأسقف
    box(12.9, 0.045, 0.08, 0, 6.02, 1.72, M.warmGlow, false, false);
    box(8.4, 0.04, 0.06, -2.65, 6.11, 1.58, M.warmGlow, false, false);

    // مروحة خشبية فوق النافذة الكبيرة
    for (let i = 0; i < 7; i++) {
      box(0.15, 0.1, 1.9, 1.25 + i * 0.78, 3.18, 2.95, M.wood, false, true);
    }

    /* -------------------------------- الواجهة -------------------------------- */
    // كسوة خشبية لبرج الطابق العلوي
    box(5.2, 3.16, 0.14, 3.8, 4.9, 1.86, M.wood, false, true);
    box(0.14, 3.16, 7.8, 6.42, 4.9, -2.0, M.wood, false, true);
    // شرائح خشبية بارزة على جانبي نافذة البرج
    for (const sx of [1.5, 1.68, 1.86, 5.74, 5.92, 6.10]) {
      box(0.065, 2.9, 0.12, sx, 4.9, 1.97, M.wood, false, true);
    }

    // نوافذ وأبواب
    const addWindow = (x, y, z, w, h, options = {}) => {
      const warm = options.cool ? M.coolWindow : M.warmWindow;
      const frame = options.frameMat || M.darkTrim;
      const border = options.border ?? 0.07;
      const mullions = options.mullions ?? 2;
      const facing = options.ry || 0;
      const planeMesh = plane(w, h, x, y, z, warm, facing);
      planeMesh.renderOrder = 1;
      const fx = facing === 0 ? x : x;
      const fz = facing === 0 ? z + 0.026 : z;
      const bx = facing === 0 ? x : x + 0.026;
      const depth = 0.06;
      const horiz = (ww, yy, zz, xx) => {
        const b = new THREE.Mesh(new THREE.BoxGeometry(ww, border, depth), frame);
        b.position.set(xx, yy, zz);
        b.rotation.y = facing;
        b.castShadow = false;
        group.add(b);
      };
      const vert = (hh, xx, yy, zz) => {
        const b = new THREE.Mesh(new THREE.BoxGeometry(border, hh, depth), frame);
        b.position.set(xx, yy, zz);
        b.rotation.y = facing;
        b.castShadow = false;
        group.add(b);
      };
      if (facing === 0) {
        horiz(w + border * 2, y + h / 2 + border / 2, fz, x);
        horiz(w + border * 2, y - h / 2 - border / 2, fz, x);
        vert(h + border * 2, x - w / 2 - border / 2, y, fz);
        vert(h + border * 2, x + w / 2 + border / 2, y, fz);
        for (let i = 1; i <= mullions; i++) {
          vert(h, x - w / 2 + (w / (mullions + 1)) * i, y, fz + 0.005);
        }
        horiz(w + 0.22, y - h / 2 - 0.1, fz + 0.04, x);
      } else {
        horiz(w + border * 2, y + h / 2 + border / 2, z, bx);
        horiz(w + border * 2, y - h / 2 - border / 2, z, bx);
        vert(h + border * 2, bx, y, z - w / 2 - border / 2);
        vert(h + border * 2, bx, y, z + w / 2 + border / 2);
        for (let i = 1; i <= mullions; i++) {
          vert(h, bx + 0.005, y, z - w / 2 + (w / (mullions + 1)) * i);
        }
      }
      return planeMesh;
    };

    // أبواب الشرفة العلوية (واجهة زجاجية دافئة)
    addWindow(-2.75, 4.72, 1.42, 6.75, 2.35, { mullions: 3 });
    // النافذة الكبيرة في البرج الخشبي
    addWindow(3.8, 4.88, 1.96, 3.65, 2.3, { mullions: 2 });
    // نافذة جانبية للبرج — تظهر من الشارع
    addWindow(6.505, 4.8, -1.1, 1.5, 2.1, { ry: Math.PI / 2, mullions: 1, cool: true });

    // واجهة الطابق الأرضي: النافذة الكبيرة
    addWindow(3.6, 1.75, 2.03, 4.35, 2.35, { mullions: 3 });
    // نافذة صغيرة وسط الحجر
    addWindow(-5.35, 1.75, 2.03, 0.72, 1.35, { mullions: 0, cool: true });
    // نافذة جانبية للطابق الأرضي
    addWindow(6.49, 1.8, 0.2, 1.65, 1.55, { ry: Math.PI / 2, mullions: 1 });

    // كسوة حجرية حول الباب
    box(3.0, 3.0, 0.1, -4.9, 1.8, 2.04, M.stone, false, true);
    box(2.0, 3.0, 0.1, -1.0, 1.8, 2.04, M.stone, false, true);
    box(1.4, 0.55, 0.1, -2.7, 2.88, 2.04, M.stone, false, true);

    // الباب الخشبي
    const door = box(1.22, 2.34, 0.1, -2.7, 1.47, 2.09, M.wood, false, true);
    box(0.16, 1.95, 0.04, -2.4, 1.5, 2.16, M.warmGlow, false, false);
    box(0.06, 0.5, 0.06, -2.2, 1.4, 2.19, M.metal, false, false);
    box(1.42, 0.08, 0.12, -2.7, 2.69, 2.13, M.darkTrim, false, false);
    box(0.1, 2.5, 0.12, -3.36, 1.47, 2.08, M.darkTrim, false, false);
    box(0.1, 2.5, 0.12, -2.04, 1.47, 2.08, M.darkTrim, false, false);

    // لوحة رقم الفيلا المضيئة
    const plaqueTex = makeTextTexture('13', {
      w: 160, h: 160, size: 108, color: '#ffe0b0', glow: '#ff9d4d', stroke: 'rgba(255,140,70,.6)'
    });
    const plaque = new THREE.Mesh(
      new THREE.PlaneGeometry(0.34, 0.34),
      new THREE.MeshBasicMaterial({ map: plaqueTex, transparent: true, toneMapped: false, depthWrite: false })
    );
    plaque.position.set(-1.86, 1.86, 2.16);
    group.add(plaque);

    /* ------------------------------- الشرفة ------------------------------- */
    // أرضية خشبية بارزة
    box(7.6, 0.22, 2.9, -2.65, 3.4, 2.75, M.wood, true, true);
    box(7.55, 0.03, 2.85, -2.65, 3.52, 2.75, M.wood, false, true);
    // درابزين زجاجي
    const railZ = 4.18;
    for (let i = 0; i < 3; i++) {
      box(2.35, 0.92, 0.035, -5.15 + i * 2.42, 3.94, railZ, M.glass, false, false);
    }
    box(7.5, 0.06, 0.08, -2.65, 4.42, railZ, M.metal, false, false);
    box(7.5, 0.04, 0.06, -2.65, 3.5, railZ, M.metal, false, false);
    for (const px of [-6.35, -3.7, -1.05, 0.95]) {
      box(0.06, 1.0, 0.06, px, 3.94, railZ, M.metal, false, false);
    }
    // جوانب الدرابزين
    box(0.035, 0.92, 2.75, -6.33, 3.94, 2.8, M.glass, false, false);
    box(0.035, 0.92, 2.75, 1.03, 3.94, 2.8, M.glass, false, false);
    box(0.06, 0.06, 2.8, -6.33, 4.42, 2.8, M.metal, false, false);
    box(0.06, 0.06, 2.8, 1.03, 4.42, 2.8, M.metal, false, false);

    // نباتات الشرفة
    const addPottedPlant = (x, z, scale = 1) => {
      cylinder(0.19 * scale, 0.15 * scale, 0.32 * scale, 9, x, 3.71 + 0.16 * scale, z, M.pot, false);
      const bush = new THREE.Mesh(new THREE.SphereGeometry(0.3 * scale, 10, 8), M.hedge);
      bush.scale.set(1, 0.85, 1);
      bush.position.set(x, 4.15 + 0.14 * scale, z);
      bush.castShadow = SETTINGS.quality !== 'low';
      group.add(bush);
      for (let i = 0; i < 3; i++) {
        const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.12 * scale, 7, 5), M.leaf);
        leaf.scale.set(1.4, 0.5, 0.7);
        leaf.position.set(x + (i - 1) * 0.17 * scale, 4.1 + 0.09 * scale, z + 0.12 * scale);
        leaf.rotation.z = (i - 1) * 0.4;
        group.add(leaf);
      }
    };
    addPottedPlant(-5.5, 3.3, 1.0);
    addPottedPlant(0.2, 3.35, 0.9);

    /* -------------------------- المدخل والمنحدرات -------------------------- */
    // مظلة المدخل وأعمدة رفيعة
    for (const px of [-5.15, -1.15]) {
      cylinder(0.07, 0.08, 3.18, 8, px, 1.59, 4.25, M.darkTrim, true);
    }
    // إضاءة soffit
    for (const lx of [-4.7, -2.7, -0.7]) {
      const d = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.035, 10), M.warmGlow);
      d.position.set(lx, 3.25, 3.4);
      group.add(d);
    }
    for (const lx of [-5.1, -2.65, -0.2]) {
      const d = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.03, 10), M.warmGlow);
      d.position.set(lx, 6.18, 3.1);
      group.add(d);
    }

    // مصابيح جدارية
    const addSconce = (x, y, z, ry = 0) => {
      const g = new THREE.Group();
      g.position.set(x, y, z);
      g.rotation.y = ry;
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.34, 0.09), M.darkTrim);
      body.castShadow = false;
      const glow = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.21, 0.022), M.warmGlow);
      glow.position.set(0, 0, 0.058);
      g.add(body, glow);
      group.add(g);
    };
    addSconce(-6.05, 2.55, 2.12);
    addSconce(0.35, 2.55, 2.12);
    addSconce(-6.49, 2.65, -4.2, Math.PI / 2);

    // ممرات مرصوفة أمام النافذة الكبيرة
    box(5.0, 0.3, 1.35, 3.62, 0.15, 3.25, M.stone, false, true);
    box(4.8, 0.06, 1.15, 3.62, 0.32, 3.25, M.soil, false, true);

    /* ------------------------------ السور والبوابة ------------------------------ */
    const fenceMat = M.plasterCool;
    const addFence = (w, d, x, z) => {
      box(w, 0.62, d, x, 0.31, z, fenceMat, false, true);
      box(w + 0.08, 0.07, d + 0.08, x, 0.655, z, M.stone, false, true);
      addLocalCollider(x, 0.32, z, w, 0.64, d);
    };
    // فتحة بوابة عريضة (5م) تضمن ممراً واضحاً لشبكة تنقل الكائنات
    addFence(3.9, 0.26, -8.15, 13.15);
    addFence(7.5, 0.26, 2.55, 13.15);
    addFence(0.26, 10.0, -10.0, 8.15);
    addFence(0.26, 10.0, 10.0, 8.15);

    const pillarPositions = [
      [-10.0, 13.15], [-6.2, 13.15], [-1.2, 13.15], [6.4, 13.15], [10.0, 13.15],
      [-10.0, 5.0], [10.0, 5.0]
    ];
    for (const [px, pz] of pillarPositions) {
      box(0.42, 1.15, 0.42, px, 0.575, pz, M.stone, true, true);
      box(0.52, 0.1, 0.52, px, 1.18, pz, M.darkTrim, false, true);
      const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.13, 0.22), M.warmGlow);
      lamp.position.set(px, 1.24, pz);
      group.add(lamp);
      addLocalCollider(px, 0.58, pz, 0.42, 1.15, 0.42);
    }

    // بوابة منزلقة مفتوحة
    const gate = new THREE.Group();
    gate.position.set(-1.2, 0.12, 13.28);
    const gateW = 4.9;
    box(0.06, 0.08, 0.06, 0, 0, 0, M.metal, false, false);
    const gateFrameTop = new THREE.Mesh(new THREE.BoxGeometry(gateW, 0.07, 0.07), M.metal);
    gateFrameTop.position.set(gateW / 2, 1.28, 0);
    const gateFrameBottom = new THREE.Mesh(new THREE.BoxGeometry(gateW, 0.06, 0.06), M.metal);
    gateFrameBottom.position.set(gateW / 2, 0.12, 0);
    gate.add(gateFrameTop, gateFrameBottom);
    for (let i = 0; i < 15; i++) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.035, 1.15, 0.035), M.metal);
      bar.position.set(0.22 + i * 0.31, 0.69, 0);
      gate.add(bar);
    }
    gate.traverse((o) => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = true; } });
    group.add(gate);

    // مصابيح الأرضية على الممر
    const addBollard = (x, z) => {
      cylinder(0.055, 0.07, 0.42, 8, x, 0.21, z, M.darkTrim, false);
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.08, 8), M.warmGlow);
      cap.position.set(x, 0.46, z);
      group.add(cap);
    };
    addBollard(-5.75, 5.1);
    addBollard(-5.75, 9.4);
    addBollard(-1.25, 6.6);
    addBollard(-1.25, 10.6);

    /* ------------------------------- النباتات ------------------------------- */
    const leafShape = new THREE.Shape();
    leafShape.moveTo(0, 0);
    leafShape.quadraticCurveTo(0.075, 0.2, 0.012, 0.52);
    leafShape.quadraticCurveTo(-0.075, 0.2, 0, 0);
    const leafGeo = new THREE.ShapeGeometry(leafShape, 5);

    const addBroadPlant = (x, z, scale = 1) => {
      const plant = new THREE.Group();
      plant.position.set(x, 0.08, z);
      plant.scale.setScalar(scale);
      for (let i = 0; i < 7; i++) {
        const holder = new THREE.Group();
        holder.rotation.y = (i / 7) * Math.PI * 2 + rand(-0.22, 0.22);
        const leaf = new THREE.Mesh(leafGeo, i % 3 === 0 ? M.leafDark : M.leaf);
        leaf.rotation.x = 0.72 + rand(0, 0.36);
        leaf.scale.set(0.8 + rand(0, 0.4), 0.75 + rand(0, 0.5), 1);
        leaf.position.y = 0.05;
        holder.add(leaf);
        plant.add(holder);
      }
      plant.traverse((o) => { if (o.isMesh) { o.castShadow = SETTINGS.quality !== 'low'; o.receiveShadow = true; } });
      group.add(plant);
    };

    for (let i = 0; i < 7; i++) {
      addBroadPlant(1.65 + i * 0.64, 3.35 + rand(-0.14, 0.14), 0.8 + rand(0, 0.35));
    }
    addBroadPlant(-8.7, 11.2, 1.25);
    addBroadPlant(8.8, 11.6, 1.05);
    addBroadPlant(9.1, 4.4, 0.95);

    // شجيرات قصيرة على طول السور
    const addHedge = (x, z, sx = 1) => {
      const h = new THREE.Mesh(new THREE.SphereGeometry(0.58, 9, 7), M.hedge);
      h.scale.set(1.35 * sx, 0.72, 0.86);
      h.position.set(x, 0.48, z);
      h.castShadow = SETTINGS.quality !== 'low';
      h.receiveShadow = true;
      group.add(h);
      const h2 = new THREE.Mesh(new THREE.SphereGeometry(0.4, 8, 6), M.leafDark);
      h2.scale.set(1.15, 0.8, 1.0);
      h2.position.set(x + 0.42 * sx, 0.42, z + 0.2);
      group.add(h2);
    };
    for (let i = 0; i < 4; i++) addHedge(2.3 + i * 1.7, 12.3, 0.9);
    addHedge(-8.2, 8.7, 1.1);
    addHedge(-8.2, 5.3, 0.9);
    addHedge(8.5, 7.4, 1.0);

    // نخلة أمامية
    const addPalm = (x, z, scale = 1) => {
      const palm = new THREE.Group();
      palm.position.set(x, 0.05, z);
      palm.scale.setScalar(scale);
      for (let i = 0; i < 4; i++) {
        const seg = new THREE.Mesh(new THREE.CylinderGeometry(0.12 - i * 0.014, 0.16 - i * 0.014, 0.85, 7), M.trunk);
        seg.position.set(Math.sin(i * 0.22) * 0.12, 0.4 + i * 0.78, Math.cos(i * 0.22) * 0.08);
        seg.rotation.z = Math.sin(i * 0.22) * 0.08;
        seg.castShadow = SETTINGS.quality !== 'low';
        palm.add(seg);
      }
      const crown = new THREE.Group();
      crown.position.set(0.2, 3.35, 0.15);
      const frondShape = new THREE.Shape();
      frondShape.moveTo(0, 0);
      frondShape.quadraticCurveTo(0.11, 0.42, 0.035, 1.35);
      frondShape.quadraticCurveTo(-0.09, 0.5, 0, 0);
      const frondGeo = new THREE.ShapeGeometry(frondShape, 6);
      for (let i = 0; i < 9; i++) {
        const holder = new THREE.Group();
        holder.rotation.y = (i / 9) * Math.PI * 2;
        const f = new THREE.Mesh(frondGeo, i % 2 ? M.leaf : M.leafDark);
        f.rotation.x = 1.02 + (i % 3) * 0.16;
        f.rotation.z = (i % 2 ? 1 : -1) * 0.12;
        f.position.y = 0.02;
        holder.add(f);
        crown.add(holder);
      }
      palm.add(crown);
      palm.traverse((o) => { if (o.isMesh) { o.castShadow = SETTINGS.quality !== 'low'; o.receiveShadow = true; } });
      group.add(palm);
    };
    addPalm(-8.35, 9.85, 1.0);
    addPalm(8.6, 9.3, 0.78);

    // صخور صغيرة
    for (let i = 0; i < 7; i++) {
      const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.12 + rand(0, 0.16), 0), M.stone);
      rock.position.set(rand(-9, 9), 0.1, rand(4.2, 12.4));
      rock.rotation.set(rand(0, 3), rand(0, 3), rand(0, 3));
      rock.scale.y = 0.55;
      rock.castShadow = false;
      rock.receiveShadow = true;
      group.add(rock);
    }

    /* ------------------------------- الإضاءة ------------------------------- */
    addVillaLamp(-2.7, 3.2, 3.5, 0xffb36a, 45, 10);
    addVillaLamp(-3.3, 2.6, 2.6, 0xffb36a, 28, 8);
    addVillaLamp(-2.65, 5.4, 2.6, 0xffc07a, 30, 9);
    addVillaLamp(3.8, 5.2, 2.6, 0xffc07a, 30, 9);
    addVillaLamp(-8.2, 1.3, 11.4, 0xffb36a, 20, 8);
    addVillaLamp(-1.55, 1.2, 13.4, 0xffb36a, 22, 8);

    // ضوء ثابت خفيف عند المدخل ليبقى المنزل مرئياً من بعيد
    group.updateMatrixWorld(true);
    const porch = group.localToWorld(new THREE.Vector3(-2.7, 2.45, 3.6));
    this.villaPorchLight = new THREE.PointLight(0xffb066, 42, 15, 2);
    this.villaPorchLight.position.copy(porch);
    this.villaPorchLight.castShadow = false;
    this.scene.add(this.villaPorchLight);

    /* ------------------------------ الاصطدامات ------------------------------ */
    // جسم المنزل الرئيسي (المحاور مبدلة بسبب دوران المجموعة)
    addLocalCollider(0, 3.25, -2.0, 13.4, 6.5, 8.2);
    // حوض النباتات تحت النافذة
    addLocalCollider(3.62, 0.18, 3.25, 5.0, 0.36, 1.35);
    // أعمدة المدخل
    addLocalCollider(-5.15, 1.6, 4.25, 0.16, 3.2, 0.16);
    addLocalCollider(-1.15, 1.6, 4.25, 0.16, 3.2, 0.16);

    group.updateMatrixWorld(true);
    const triggerPoint = group.localToWorld(new THREE.Vector3(-3.4, 0, 12.4));
    triggerPoint.y = 0;
    const bossPoint = group.localToWorld(new THREE.Vector3(4.2, 0, 6.2));
    bossPoint.y = 0;
    const frontPoint = group.localToWorld(new THREE.Vector3(-3.4, 0, 2.8));
    frontPoint.y = 0;
    const houseCenter = group.localToWorld(new THREE.Vector3(0, 0, -2.0));
    houseCenter.y = 0;
    const gatePoint = group.localToWorld(new THREE.Vector3(-1.2, 0, 13.28));
    gatePoint.y = 0;

    info.buildings.push({
      x: cx, z: cz, w: 13.4, d: 8.2, h: 6.8, mesh: null, isVilla: true
    });

    this.villa = {
      x: cx,
      z: cz,
      group,
      trigger: triggerPoint,
      bossSpawn: bossPoint,
      front: frontPoint,
      houseCenter,
      gate: gatePoint,
      name: 'فيلا 13',
      bossSpawned: false
    };
  }
});
