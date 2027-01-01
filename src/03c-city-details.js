/* =========================================================================
   تفاصيل المدينة — لافتات نيون، انعكاسات مبللة، علامات الطرق، أعمدة الإنارة
   ========================================================================= */

Object.assign(CityBuilder.prototype, {
  decorateBuildings() {
    const neonData = [
      { text: 'مقهى الليل', color: '#4fe9ff' },
      { text: 'NO VACANCY', color: '#ff4f8f' },
      { text: 'صيدلية', color: '#7cffb2' },
      { text: 'HOTEL', color: '#ffc45e' },
      { text: 'ليون', color: '#ff6e5c' },
      { text: 'OPEN 24H', color: '#ff4f8f' },
      { text: 'طريق مسدود', color: '#ffb14e' },
      { text: 'NIGHT BAR', color: '#67d8ff' },
      { text: 'مفقودون', color: '#ff5e78' },
      { text: 'EXIT 03', color: '#7cffb2' }
    ];
    let neonIndex = 0;
    for (const b of this.buildings) {
      if (b.isLandmark) continue;
      if (this.r() > 0.46) continue;
      const dx = b.x - b.blockCenter.x;
      const dz = b.z - b.blockCenter.z;
      const useX = Math.abs(dx) > Math.abs(dz);
      const side = useX ? (dx >= 0 ? 1 : -1) : (dz >= 0 ? 1 : -1);
      const data = neonData[neonIndex++ % neonData.length];
      const signY = Math.min(b.h - 1.5, this.r(3.7, 8.6));
      const signW = clamp(data.text.length * 0.33 + 1.6, 3, 5.6);
      const signH = 1.15;
      const signOffset = 0.11;
      const sign = new THREE.Mesh(
        new THREE.PlaneGeometry(signW, signH),
        new THREE.MeshBasicMaterial({
          map: makeTextTexture(data.text, {
            w: 640,
            h: 160,
            size: 82,
            color: '#ffffff',
            glow: data.color,
            stroke: data.color
          }),
          color: new THREE.Color(data.color),
          transparent: true,
          opacity: 0.92,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          // AAA: أحادية الوجه باتجاه الشارع حتى لا تنعكس الكتابة أبدًا
          side: THREE.FrontSide,
          toneMapped: false
        })
      );
      const along = this.r(-0.28, 0.28) * (useX ? b.d : b.w);
      if (useX) {
        sign.position.set(b.x + side * (b.w / 2 + signOffset), signY, b.z + along);
        sign.rotation.y = side > 0 ? Math.PI / 2 : -Math.PI / 2;
      } else {
        sign.position.set(b.x + along, signY, b.z + side * (b.d / 2 + signOffset));
        sign.rotation.y = side > 0 ? 0 : Math.PI;
      }
      sign.renderOrder = 4;
      this.scene.add(sign);
      sign.userData.baseOpacity = 0.92;
      sign.userData.flickerSeed = this.r(0, 10);
      this.signMaterials.push(sign.material);

      this.lampCandidates.push({
        position: sign.position.clone().add(new THREE.Vector3(useX ? side * 1.7 : 0, 0.2, useX ? 0 : side * 1.7)),
        color: data.color,
        intensity: 32,
        distance: 12
      });

      // انعكاس مبتلّ على الأرض
      if (this.r() < 0.7) this.addNeonReflection(sign.position, data.color, useX, side);
    }

    // ملصقات/كتابات حائط مرعبة
    const posterTexts = ['لا تنظر خلفك', 'الخروج غير متاح', '18:03', 'هنا', 'لا تصدّق الضوء'];
    for (let i = 0; i < 5 && this.buildings.length > 0; i++) {
      const b = choice(this.buildings);
      if (!b || b.isLandmark || b.h < 7) continue;
      const dx = b.x - b.blockCenter.x;
      const dz = b.z - b.blockCenter.z;
      const useX = Math.abs(dx) > Math.abs(dz);
      const side = useX ? (dx >= 0 ? 1 : -1) : (dz >= 0 ? 1 : -1);
      const text = posterTexts[i % posterTexts.length];
      const tex = makeTextTexture(text, {
        w: 320,
        h: 380,
        size: 52,
        color: 'rgba(205,215,210,.55)',
        glow: 'rgba(120,145,135,.2)',
        background: 'rgba(5,9,10,.55)'
      });
      const poster = new THREE.Mesh(
        new THREE.PlaneGeometry(1.15, 1.45),
        new THREE.MeshStandardMaterial({ map: tex, transparent: true, opacity: 0.8, roughness: 0.8, metalness: 0.05, depthWrite: false })
      );
      const along = this.r(-0.3, 0.3) * (useX ? b.d : b.w);
      if (useX) {
        poster.position.set(b.x + side * (b.w / 2 + 0.07), 2.15, b.z + along);
        poster.rotation.y = side > 0 ? Math.PI / 2 : -Math.PI / 2;
      } else {
        poster.position.set(b.x + along, 2.15, b.z + side * (b.d / 2 + 0.07));
        poster.rotation.y = side > 0 ? 0 : Math.PI;
      }
      this.scene.add(poster);
    }

    // جعل واجهات بعض المباني أكثر حياة بلمبات نيون صغيرة على الشرفات
    for (let i = 0; i < 10; i++) {
      const b = choice(this.buildings);
      if (!b || b.isLandmark) continue;
      const color = chance(0.5) ? 0xff6a88 : 0x5cddff;
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.07, 6, 6), new THREE.MeshBasicMaterial({ color, toneMapped: false }));
      bulb.position.set(b.x + this.r(-b.w / 2, b.w / 2), this.r(b.h * 0.4, b.h - 1), b.z + b.d / 2 + 0.1);
      this.scene.add(bulb);
      this.beacons.push(bulb);
    }
  },

  addNeonReflection(signPos, color, useX, side) {
    if (!this.neonReflectionTexture) {
      this.neonReflectionTexture = makeCanvasTexture(128, 512, (ctx, w, h) => {
        ctx.clearRect(0, 0, w, h);
        const grad = ctx.createLinearGradient(0, 0, 0, h);
        grad.addColorStop(0, 'rgba(255,255,255,0)');
        grad.addColorStop(0.22, 'rgba(255,255,255,.22)');
        grad.addColorStop(0.5, 'rgba(255,255,255,.9)');
        grad.addColorStop(0.8, 'rgba(255,255,255,.16)');
        grad.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = grad;
        ctx.fillRect(w * 0.18, 0, w * 0.64, h);
        for (let i = 0; i < 30; i++) {
          ctx.fillStyle = `rgba(255,255,255,${rand(0.03, 0.18)})`;
          ctx.fillRect(rand(w * 0.13, w * 0.9), rand(0, h), rand(1, 4), rand(10, 70));
        }
      });
    }
    const mat = new THREE.MeshBasicMaterial({
      map: this.neonReflectionTexture,
      color: new THREE.Color(color),
      transparent: true,
      opacity: rand(0.11, 0.24),
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      toneMapped: false,
      side: THREE.DoubleSide
    });
    const plane = new THREE.Mesh(new THREE.PlaneGeometry(rand(1.4, 3.2), rand(7, 14)), mat);
    plane.rotation.x = -Math.PI / 2;
    let rx = signPos.x;
    let rz = signPos.z;
    if (useX) {
      const nearestLine = CITY_LINES.reduce((best, line) => Math.abs(line - signPos.x) < Math.abs(best - signPos.x) ? line : best, CITY_LINES[0]);
      rx = nearestLine + side * 2.2;
    } else {
      const nearestLine = CITY_LINES.reduce((best, line) => Math.abs(line - signPos.z) < Math.abs(best - signPos.z) ? line : best, CITY_LINES[0]);
      rz = nearestLine + side * 2.2;
    }
    plane.position.set(rx, 0.021, rz);
    plane.rotation.z = rand(0, Math.PI * 2);
    plane.renderOrder = 2;
    this.scene.add(plane);
  },

  createStreetFurniture() {
    // علامات المسارات المتقطعة
    const dashTransforms = [];
    for (const line of CITY_LINES) {
      for (let along = -126; along <= 126; along += 7) {
        let nearIntersection = false;
        for (const other of CITY_LINES) {
          if (Math.abs(along - other) < 8) { nearIntersection = true; break; }
        }
        if (nearIntersection) continue;
        dashTransforms.push({ x: line, z: along, rot: 0 });
        dashTransforms.push({ x: along, z: line, rot: Math.PI / 2 });
      }
    }
    const dashGeo = new THREE.BoxGeometry(0.12, 0.015, 2.6);
    const dashMat = new THREE.MeshStandardMaterial({
      color: 0x8f7b45,
      emissive: 0x33280d,
      emissiveIntensity: 0.9,
      roughness: 0.5,
      metalness: 0.2
    });
    const dashes = new THREE.InstancedMesh(dashGeo, dashMat, dashTransforms.length);
    const dummy = new THREE.Object3D();
    dashTransforms.forEach((t, i) => {
      dummy.position.set(t.x, 0.014, t.z);
      dummy.rotation.set(0, t.rot, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      dashes.setMatrixAt(i, dummy.matrix);
    });
    dashes.instanceMatrix.needsUpdate = true;
    dashes.receiveShadow = true;
    this.scene.add(dashes);

    // خطوط عبور المشاة قرب مركز المدينة
    const crossTransforms = [];
    const central = [new THREE.Vector3(0, 0, 0), new THREE.Vector3(42, 0, 0), new THREE.Vector3(0, 0, -42), new THREE.Vector3(-42, 0, 42)];
    for (const inter of central) {
      for (let sideIndex = 0; sideIndex < 4; sideIndex++) {
        const horizontal = sideIndex < 2;
        const sign = sideIndex % 2 === 0 ? 1 : -1;
        for (let k = -3; k <= 3; k++) {
          if (horizontal) {
            crossTransforms.push({
              x: inter.x + k * 0.86,
              z: inter.z + sign * 8.1,
              w: 0.42,
              d: 2.45,
              rot: 0
            });
          } else {
            crossTransforms.push({
              x: inter.x + sign * 8.1,
              z: inter.z + k * 0.86,
              w: 2.45,
              d: 0.42,
              rot: 0
            });
          }
        }
      }
    }
    const crossMat = new THREE.MeshStandardMaterial({
      color: 0xb3b8b4,
      roughness: 0.62,
      metalness: 0.08,
      transparent: true,
      opacity: 0.55
    });
    for (const t of crossTransforms) {
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(t.w, 0.012, t.d), crossMat);
      stripe.position.set(t.x, 0.016, t.z);
      stripe.receiveShadow = true;
      this.scene.add(stripe);
    }

    // غطاء فتحات الصرف
    const manholeMat = new THREE.MeshStandardMaterial({ color: 0x171b1c, roughness: 0.52, metalness: 0.8, envMapIntensity: 0.6 });
    for (let i = 0; i < 12; i++) {
      const line = choice(CITY_LINES);
      const x = line + rand(-3.6, 3.6);
      const z = rand(-115, 115);
      const m = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.025, 16), manholeMat);
      m.position.set(x, 0.02, z);
      m.receiveShadow = true;
      this.scene.add(m);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.035, 4, 20), manholeMat);
      ring.rotation.x = -Math.PI / 2;
      ring.position.set(x, 0.04, z);
      this.scene.add(ring);
    }

    // كابلات معلقة
    const cableMat = new THREE.LineBasicMaterial({ color: 0x030507, transparent: true, opacity: 0.85 });
    for (let i = 0; i < 9; i++) {
      const vertical = chance(0.5);
      const line = choice(CITY_LINES.slice(1, -1));
      const along = rand(-100, 100);
      const p1 = vertical ? new THREE.Vector3(line - 7.4, rand(6, 9), along) : new THREE.Vector3(along, rand(6, 9), line - 7.4);
      const p2 = vertical ? new THREE.Vector3(line + 7.4, p1.y, along) : new THREE.Vector3(along, p1.y, line + 7.4);
      const mid = p1.clone().add(p2).multiplyScalar(0.5);
      mid.y -= rand(0.4, 1.4);
      const curve = new THREE.QuadraticBezierCurve3(p1, mid, p2);
      const points = curve.getPoints(16);
      const geo = new THREE.BufferGeometry().setFromPoints(points);
      this.scene.add(new THREE.Line(geo, cableMat));
    }

    // بلاعات مياه/رشاشات حريق صغيرة
    const hydrantMat = new THREE.MeshStandardMaterial({ color: 0x7c161c, roughness: 0.55, metalness: 0.35 });
    for (let i = 0; i < 7; i++) {
      const vertical = chance(0.5);
      const line = choice(CITY_LINES);
      const x = vertical ? line + (chance(0.5) ? 7.8 : -7.8) : rand(-100, 100);
      const z = vertical ? rand(-100, 100) : line + (chance(0.5) ? 7.8 : -7.8);
      const g = new THREE.Group();
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.62, 7), hydrantMat);
      body.position.y = 0.32;
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 6), hydrantMat);
      cap.position.y = 0.66;
      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.52, 6), hydrantMat);
      arm.rotation.z = Math.PI / 2;
      arm.position.y = 0.42;
      g.add(body, cap, arm);
      g.position.set(x, 0.03, z);
      g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
      this.scene.add(g);
    }
  },

  createLamps() {
    const lamps = [];
    const blockCenters = [];
    for (let b = 0; b < CITY_GRID; b++) blockCenters.push(CITY_ORIGIN + b * CITY_PERIOD + CITY_PERIOD / 2);

    for (let li = 1; li <= 5; li++) {
      const line = CITY_LINES[li];
      for (const along of blockCenters) {
        for (const side of [-1, 1]) {
          // أعمدة على امتداد الشوارع الرأسية
          lamps.push({
            x: line + side * (CITY_STREET / 2 + 1.0),
            z: along,
            dirX: -side,
            dirZ: 0,
            rot: side > 0 ? Math.PI : 0
          });
          // وأخرى على الشوارع الأفقية
          lamps.push({
            x: along,
            z: line + side * (CITY_STREET / 2 + 1.0),
            dirX: 0,
            dirZ: -side,
            rot: -side > 0 ? Math.PI / 2 : -Math.PI / 2
          });
        }
      }
    }

    const poleGeo = new THREE.CylinderGeometry(0.055, 0.085, 5.6, 6);
    const poleMat = new THREE.MeshStandardMaterial({ color: 0x0b0f12, roughness: 0.55, metalness: 0.75, envMapIntensity: 0.5 });
    const armGeo = new THREE.BoxGeometry(0.9, 0.06, 0.06);
    const headGeo = new THREE.BoxGeometry(0.38, 0.13, 0.2);
    const bulbGeo = new THREE.SphereGeometry(0.1, 7, 6);
    const bulbMat = new THREE.MeshBasicMaterial({ color: 0xffc17b, toneMapped: false });
    const dummy = new THREE.Object3D();

    const poles = new THREE.InstancedMesh(poleGeo, poleMat, lamps.length);
    const arms = new THREE.InstancedMesh(armGeo, poleMat, lamps.length);
    const heads = new THREE.InstancedMesh(headGeo, poleMat, lamps.length);
    const bulbs = new THREE.InstancedMesh(bulbGeo, bulbMat, lamps.length);
    const haloPositions = new Float32Array(lamps.length * 3);

    lamps.forEach((lamp, i) => {
      dummy.position.set(lamp.x, 2.8, lamp.z);
      dummy.rotation.set(0, lamp.rot, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      poles.setMatrixAt(i, dummy.matrix);

      dummy.position.set(lamp.x + lamp.dirX * 0.42, 5.5, lamp.z + lamp.dirZ * 0.42);
      dummy.rotation.set(0, lamp.dirX !== 0 ? (lamp.dirX > 0 ? 0 : Math.PI) : (lamp.dirZ > 0 ? Math.PI / 2 : -Math.PI / 2), 0);
      dummy.updateMatrix();
      arms.setMatrixAt(i, dummy.matrix);

      dummy.position.set(lamp.x + lamp.dirX * 0.8, 5.42, lamp.z + lamp.dirZ * 0.8);
      dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix();
      heads.setMatrixAt(i, dummy.matrix);

      dummy.position.set(lamp.x + lamp.dirX * 0.8, 5.33, lamp.z + lamp.dirZ * 0.8);
      dummy.updateMatrix();
      bulbs.setMatrixAt(i, dummy.matrix);

      const hx = lamp.x + lamp.dirX * 0.8;
      const hz = lamp.z + lamp.dirZ * 0.8;
      haloPositions[i * 3] = hx;
      haloPositions[i * 3 + 1] = 5.33;
      haloPositions[i * 3 + 2] = hz;

      this.lampCandidates.push({
        position: new THREE.Vector3(hx, 5.2, hz),
        color: 0xffb46a,
        intensity: 42,
        distance: 26
      });
    });

    [poles, arms, heads].forEach((im) => {
      im.instanceMatrix.needsUpdate = true;
      im.castShadow = false;
      im.receiveShadow = true;
      im.frustumCulled = true;
      this.scene.add(im);
    });
    bulbs.instanceMatrix.needsUpdate = true;
    this.scene.add(bulbs);

    const haloGeo = new THREE.BufferGeometry();
    haloGeo.setAttribute('position', new THREE.BufferAttribute(haloPositions, 3));
    const halo = new THREE.Points(haloGeo, new THREE.PointsMaterial({
      color: 0xffc58a,
      size: 1.35,
      map: makeGlowTexture('rgba(255,220,170,1)', 'rgba(255,150,60,0)'),
      transparent: true,
      opacity: 0.16,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: true
    }));
    halo.frustumCulled = false;
    this.scene.add(halo);

    // برك الضوء الاصطناعية على الأرض
    const poolGeo = new THREE.PlaneGeometry(8.5, 8.5);
    const poolMat = new THREE.MeshBasicMaterial({
      map: makeGlowTexture('rgba(255,205,140,.3)', 'rgba(255,145,50,0)'),
      color: 0xffb36a,
      transparent: true,
      opacity: 0.09,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      toneMapped: false
    });
    const pools = new THREE.InstancedMesh(poolGeo, poolMat, lamps.length);
    lamps.forEach((lamp, i) => {
      dummy.position.set(lamp.x + lamp.dirX * 2.2, 0.026, lamp.z + lamp.dirZ * 2.2);
      dummy.rotation.set(-Math.PI / 2, 0, rand(0, Math.PI * 2));
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      pools.setMatrixAt(i, dummy.matrix);
    });
    pools.instanceMatrix.needsUpdate = true;
    pools.renderOrder = 2;
    this.scene.add(pools);

    this.lampCount = lamps.length;
  }
});
