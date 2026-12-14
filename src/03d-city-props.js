/* =========================================================================
   السيارات، المهملات، بوابة الاستخراج، الحدود، أفق المدينة البعيد
   ========================================================================= */

Object.assign(CityBuilder.prototype, {
  createCars() {
    const carColors = [0x3a1114, 0x0a1622, 0x1b1d21, 0x242a2f, 0x102b33, 0x2b2118, 0x101013, 0x26151d];
    const wheelGeo = new THREE.CylinderGeometry(0.33, 0.33, 0.23, 12);
    const wheelMat = new THREE.MeshStandardMaterial({ color: 0x050607, roughness: 0.82, metalness: 0.2 });
    const rimMat = new THREE.MeshStandardMaterial({ color: 0x343a3d, roughness: 0.3, metalness: 0.9 });
    const glassMat = new THREE.MeshPhysicalMaterial({ color: 0x071016, roughness: 0.08, metalness: 0.6, clearcoat: 1, envMapIntensity: 1.4 });
    const headMat = new THREE.MeshBasicMaterial({ color: 0xffe5b0, toneMapped: false });
    const tailMat = new THREE.MeshBasicMaterial({ color: 0xff2734, toneMapped: false });
    // مواد طلاء مشتركة بين السيارات — تسمح بدمج كل سيارة في رسم واحد لكل لون
    const paintMats = carColors.map((color) => new THREE.MeshPhysicalMaterial({
      color,
      roughness: 0.28,
      metalness: 0.72,
      clearcoat: 1,
      clearcoatRoughness: 0.12,
      envMapIntensity: 1.0
    }));

    const placed = [];
    let attempts = 0;
    while (placed.length < 13 && attempts < 100) {
      attempts++;
      const vertical = chance(0.5);
      const line = choice(CITY_LINES);
      const along = rand(-112, 112);
      let nearIntersection = false;
      for (const l of CITY_LINES) if (Math.abs(along - l) < 8) nearIntersection = true;
      if (nearIntersection) continue;
      const side = chance(0.5) ? 1 : -1;
      const x = vertical ? line + side * 4.5 : along;
      const z = vertical ? along : line + side * 4.5;
      if (Math.abs(x) > 126 || Math.abs(z) > 126) continue;
      if (Math.hypot(x, z - 9) < 12) continue;
      if (placed.some((p) => Math.hypot(p.x - x, p.z - z) < 8)) continue;
      placed.push({ x, z });
      const rot = vertical ? (chance(0.5) ? 0 : Math.PI) : (chance(0.5) ? Math.PI / 2 : -Math.PI / 2);
      const car = this.makeCar(x, z, rot, choice(paintMats), {
        wheelGeo, wheelMat, rimMat, glassMat, headMat, tailMat,
        hazard: chance(0.24)
      });
      this.scene.add(car.group);
      this.cars = this.cars || [];
      this.cars.push(car);
    }
  },

  makeCar(x, z, rot, paint, shared) {
    const group = new THREE.Group();
    group.position.set(x, 0, z);
    group.rotation.y = rot;
    const body = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.52, 4.35), paint);
    body.position.y = 0.62;
    body.castShadow = true;
    body.receiveShadow = true;
    group.add(body);

    const hood = new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.22, 1.25), paint);
    hood.position.set(0, 0.94, 1.35);
    hood.rotation.x = -0.045;
    hood.castShadow = true;
    group.add(hood);

    const trunk = new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.2, 1.05), paint);
    trunk.position.set(0, 0.92, -1.55);
    group.add(trunk);

    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.56, 2.1), shared.glassMat);
    cabin.position.set(0, 1.12, -0.15);
    cabin.castShadow = true;
    group.add(cabin);

    const roof = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.09, 2.14), paint);
    roof.position.set(0, 1.42, -0.15);
    roof.castShadow = true;
    group.add(roof);

    // أعمدة المقصورة
    for (const cx of [-0.78, 0.78]) {
      for (const cz of [-1.1, 0.9]) {
        const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.52, 0.06), paint);
        pillar.position.set(cx, 1.13, cz);
        group.add(pillar);
      }
    }

    for (const sx of [-0.84, 0.84]) {
      for (const sz of [-1.35, 1.32]) {
        const wheel = new THREE.Mesh(shared.wheelGeo, shared.wheelMat);
        wheel.rotation.z = Math.PI / 2;
        wheel.position.set(sx, 0.34, sz);
        wheel.castShadow = true;
        group.add(wheel);
        const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.24, 10), shared.rimMat);
        rim.rotation.z = Math.PI / 2;
        rim.position.set(sx, 0.34, sz);
        group.add(rim);
      }
    }

    for (const sx of [-0.6, 0.6]) {
      const head = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.11, 0.04), shared.headMat);
      head.position.set(sx, 0.7, 2.19);
      group.add(head);
      const tail = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.1, 0.04), shared.tailMat);
      tail.position.set(sx, 0.7, -2.19);
      group.add(tail);
    }
    const plate = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.13), new THREE.MeshBasicMaterial({ color: 0x8c9278, toneMapped: true }));
    plate.position.set(0, 0.47, 2.2);
    group.add(plate);

    let hazardMesh = null;
    if (shared.hazard) {
      hazardMesh = new THREE.Mesh(new THREE.SphereGeometry(0.06, 6, 6), new THREE.MeshBasicMaterial({ color: 0xff861f, toneMapped: false }));
      hazardMesh.position.set(0.72, 0.72, 2.21);
      group.add(hazardMesh);
      this.carHazards.push({ mesh: hazardMesh, seed: this.r(0, 10) });
    }

    group.traverse((o) => {
      if (o.isMesh) {
        o.castShadow = SETTINGS.quality !== 'low';
        o.receiveShadow = true;
        this.raycastMeshes.push(o);
      }
    });

    // فيزياء السيارة
    const bodyShape = new CANNON.Box(new CANNON.Vec3(0.96, 0.72, 2.2));
    const carBody = new CANNON.Body({ mass: 0, shape: bodyShape, position: new CANNON.Vec3(x, 0.74, z) });
    carBody.quaternion.setFromEuler(0, rot, 0);
    this.world.addBody(carBody);
    const horizontal = Math.abs(Math.sin(rot)) > 0.5;
    this.colliders.push({
      x, z,
      w: horizontal ? 4.5 : 2.0,
      d: horizontal ? 2.0 : 4.5,
      h: 1.5,
      body: carBody
    });

    return { group, hazardMesh, paint, x, z };
  },

  createProps() {
    const dumpsterMat = new THREE.MeshStandardMaterial({ color: 0x15251f, roughness: 0.75, metalness: 0.4 });
    const dumpsterLid = new THREE.MeshStandardMaterial({ color: 0x0c1411, roughness: 0.6, metalness: 0.5 });
    const trashMat = new THREE.MeshStandardMaterial({ color: 0x0a0c0d, roughness: 0.96, metalness: 0.02 });
    const woodMat = new THREE.MeshStandardMaterial({ color: 0x241912, roughness: 0.92, metalness: 0.02 });

    const makeDumpster = (x, z, rot) => {
      const g = new THREE.Group();
      const bin = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.35, 1.3), dumpsterMat);
      bin.position.y = 0.78;
      const lid = new THREE.Mesh(new THREE.BoxGeometry(2.44, 0.12, 1.36), dumpsterLid);
      lid.position.set(0, 1.49, -0.08);
      lid.rotation.x = -0.12;
      g.add(bin, lid);
      g.position.set(x, 0.03, z);
      g.rotation.y = rot;
      g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
      this.scene.add(g);
    };

    // حاويات في الأزقة
    for (const alley of this.alleyPoints) {
      if (!chance(0.75)) continue;
      makeDumpster(alley.x + rand(-0.5, 0.5), alley.z + rand(-3, 3), rand(0, Math.PI * 2));
      this.addStaticBox(alley.x, 0.8, alley.z, 1.4, 1.6, 2.4);
    }
    for (const plaza of this.plazaCenters) {
      if (chance(0.8)) makeDumpster(plaza.x + rand(-8, 8), plaza.z + rand(-8, 8), rand(0, Math.PI * 2));
    }

    // أكياس قمامة مبعثرة
    for (let i = 0; i < 34; i++) {
      const vertical = chance(0.5);
      const line = choice(CITY_LINES);
      const along = rand(-114, 114);
      const side = chance(0.5) ? 1 : -1;
      const x = vertical ? line + side * rand(6.6, 8.6) : along;
      const z = vertical ? along : line + side * rand(6.6, 8.6);
      const bag = new THREE.Mesh(new THREE.SphereGeometry(rand(0.22, 0.48), 7, 5), trashMat);
      bag.scale.set(1, rand(0.55, 0.8), rand(0.8, 1.2));
      bag.position.set(x, 0.22, z);
      bag.rotation.y = rand(0, Math.PI);
      bag.castShadow = true;
      this.scene.add(bag);
    }

    // صناديق خشبية
    for (let i = 0; i < 16; i++) {
      const vertical = chance(0.5);
      const line = choice(CITY_LINES);
      const along = rand(-112, 112);
      const side = chance(0.5) ? 1 : -1;
      const x = vertical ? line + side * rand(7.2, 9.0) : along;
      const z = vertical ? along : line + side * rand(7.2, 9.0);
      const size = rand(0.55, 1.05);
      const box = new THREE.Mesh(new THREE.BoxGeometry(size, size, size), woodMat);
      box.position.set(x, size / 2, z);
      box.rotation.y = rand(0, Math.PI);
      box.castShadow = true;
      box.receiveShadow = true;
      this.scene.add(box);
    }

    // حواجز إطفاء/شرطة قرب بوابة الاستخراج
    const barrierMat = new THREE.MeshStandardMaterial({ color: 0x6e7378, roughness: 0.52, metalness: 0.65 });
    const orangeMat = new THREE.MeshBasicMaterial({ color: 0xff731c, toneMapped: false });
    for (let i = 0; i < 4; i++) {
      const g = new THREE.Group();
      const bar = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.14, 0.1), barrierMat);
      bar.position.y = 0.9;
      const strip = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.05, 0.11), orangeMat);
      strip.position.y = 0.9;
      const legL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.9, 0.55), barrierMat);
      legL.position.set(-1.15, 0.45, 0);
      const legR = legL.clone();
      legR.position.x = 1.15;
      g.add(bar, strip, legL, legR);
      g.position.set(-7.5 + i * 5, 0.03, -120);
      g.rotation.y = rand(-0.18, 0.18);
      g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
      this.scene.add(g);
    }

    // أضواء تحذيرية على الأرض أمام البوابة
    const lineMat = new THREE.MeshBasicMaterial({ color: 0x5e0d16, transparent: true, opacity: 0.5, toneMapped: false });
    for (let i = -2; i <= 2; i++) {
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.012, 8), lineMat);
      stripe.position.set(i * 1.2, 0.023, -118);
      this.scene.add(stripe);
    }
  },

  createGate() {
    const group = new THREE.Group();
    group.position.set(0, 0, -129);
    const metal = new THREE.MeshStandardMaterial({ color: 0x0a0e12, roughness: 0.42, metalness: 0.85, envMapIntensity: 0.6 });
    const trimLocked = new THREE.MeshBasicMaterial({ color: 0xff2f48, toneMapped: false });
    const trimGreen = new THREE.MeshBasicMaterial({ color: 0x5cffb0, toneMapped: false });

    for (const side of [-1, 1]) {
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(1.35, 9.2, 2.1), metal);
      pillar.position.set(side * 5.6, 4.6, 0);
      pillar.castShadow = true;
      pillar.receiveShadow = true;
      group.add(pillar);
      const strip = new THREE.Mesh(new THREE.BoxGeometry(0.07, 7.4, 0.2), trimLocked);
      strip.position.set(side * 4.92, 4.6, 1.08);
      strip.userData.gateTrim = true;
      group.add(strip);
      const cap = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.3, 2.2), metal);
      cap.position.set(side * 5.6, 9.3, 0);
      group.add(cap);
    }
    const top = new THREE.Mesh(new THREE.BoxGeometry(12.6, 1.1, 2.1), metal);
    top.position.set(0, 9.55, 0);
    top.castShadow = true;
    group.add(top);

    const gateSign = new THREE.Mesh(
      new THREE.PlaneGeometry(7.6, 1.2),
      new THREE.MeshBasicMaterial({
        map: makeTextTexture('بوابة الاستخراج', { w: 800, h: 150, size: 86, color: '#ffffff', glow: '#67ffca', stroke: '#67ffca' }),
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
        toneMapped: false
      })
    );
    gateSign.position.set(0, 7.6, 1.1);
    group.add(gateSign);

    const uniforms = {
      uTime: { value: 0 },
      uOpen: { value: 0 },
      uColor: { value: new THREE.Color(0xff354e) }
    };
    const fieldMat = new THREE.ShaderMaterial({
      uniforms,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        varying vec2 vUv;
        uniform float uTime;
        uniform float uOpen;
        uniform vec3 uColor;
        float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        void main() {
          float edge = smoothstep(0.0, 0.07, vUv.x) * smoothstep(0.0, 0.07, 1.0 - vUv.x);
          float scan = smoothstep(0.4, 0.6, sin((vUv.y * 28.0 - uTime * 2.8) * 3.14159) * 0.5 + 0.5);
          float gridX = step(0.94, fract(vUv.x * 24.0 + uTime * 0.03));
          float gridY = step(0.955, fract(vUv.y * 34.0 - uTime * 0.08));
          float particles = step(0.985, hash(floor(vUv * vec2(80.0, 120.0)) + floor(uTime * 7.0))) * 0.5;
          float alpha = (0.08 + scan * 0.22 + gridX * 0.1 + gridY * 0.08 + particles) * edge;
          alpha *= (1.0 - uOpen) * (0.55 + 0.45 * smoothstep(0.0, 0.5, uOpen));
          gl_FragColor = vec4(uColor * (1.2 + scan * 1.3), alpha);
        }
      `
    });
    const field = new THREE.Mesh(new THREE.PlaneGeometry(10.2, 7.9), fieldMat);
    field.position.set(0, 4.5, 0);
    field.renderOrder = 3;
    group.add(field);

    const beaconTex = makeGlowTexture('rgba(255,120,140,1)', 'rgba(255,30,60,0)');
    const beacon = new THREE.Sprite(new THREE.SpriteMaterial({
      map: beaconTex,
      color: 0xff3c58,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      fog: false
    }));
    beacon.position.set(0, 12.2, 0);
    beacon.scale.set(9, 9, 1);
    group.add(beacon);

    const beam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.1, 1.2, 22, 10, 1, true),
      new THREE.MeshBasicMaterial({
        color: 0xff344f,
        transparent: true,
        opacity: 0.12,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
        toneMapped: false
      })
    );
    beam.position.set(0, 17, 0);
    group.add(beam);

    const gateLight = new THREE.PointLight(0xff2f48, 180, 28, 1.7);
    gateLight.position.set(0, 4.8, 1.6);
    gateLight.userData.keepDynamic = true;
    group.add(gateLight);

    const barrierBody = new CANNON.Body({
      mass: 0,
      shape: new CANNON.Box(new CANNON.Vec3(6.2, 4.2, 0.5)),
      position: new CANNON.Vec3(0, 4.2, -129)
    });
    this.world.addBody(barrierBody);

    this.scene.add(group);
    group.traverse((o) => { if (o.isMesh && o !== field) { o.castShadow = true; o.receiveShadow = true; this.raycastMeshes.push(o); } });
    this.gate = {
      group,
      field,
      fieldMat,
      uniforms,
      beacon,
      beam,
      gateLight,
      trimLocked,
      trimGreen,
      barrierBody,
      unlocked: false,
      openProgress: 0,
      position: new THREE.Vector3(0, 0, -129)
    };
  },

  unlockGate() {
    if (!this.gate || this.gate.unlocked) return;
    const gate = this.gate;
    gate.unlocked = true;
    this.world.removeBody(gate.barrierBody);
    gate.uniforms.uColor.value.set(0x66ffbd);
    gate.beacon.material.color.set(0x7bffd2);
    gate.beam.material.color.set(0x62ffc0);
    gate.gateLight.color.set(0x62ffc0);
    gate.gateLight.intensity = 260;
    gate.group.traverse((o) => {
      if (o.userData.gateTrim) o.material = gate.trimGreen;
    });
    this.lampCandidates.push({
      position: new THREE.Vector3(0, 6, -126),
      color: 0x6bffc5,
      intensity: 220,
      distance: 26
    });
  },

  createBoundaries() {
    const wallMat = new THREE.MeshStandardMaterial({ color: 0x05080b, roughness: 0.92, metalness: 0.25 });
    const gates = [
      { x: 0, z: 140, w: 280, h: 7, d: 2 },
      { x: 0, z: -140, w: 280, h: 7, d: 2 },
      { x: 140, z: 0, w: 2, h: 7, d: 280 },
      { x: -140, z: 0, w: 2, h: 7, d: 280 }
    ];
    for (const g of gates) {
      const wall = new THREE.Mesh(new THREE.BoxGeometry(g.w, g.h, g.d), wallMat);
      wall.position.set(g.x, g.h / 2, g.z);
      wall.receiveShadow = true;
      wall.castShadow = true;
      this.scene.add(wall);
      const body = new CANNON.Body({
        mass: 0,
        shape: new CANNON.Box(new CANNON.Vec3(g.w / 2, g.h / 2, g.d / 2)),
        position: new CANNON.Vec3(g.x, g.h / 2, g.z)
      });
      this.world.addBody(body);
      this.boundaryBodies.push(body);
    }
    // أسلاك شائكة بسيطة أعلى الجدار الشمالي
    const wireMat = new THREE.LineBasicMaterial({ color: 0x1b2227 });
    for (let i = 0; i < 3; i++) {
      const pts = [];
      for (let x = -138; x <= 138; x += 4) {
        pts.push(new THREE.Vector3(x, 7.1 + Math.sin(x * 0.8 + i) * 0.09, -140));
      }
      const geo = new THREE.BufferGeometry().setFromPoints(pts);
      this.scene.add(new THREE.Line(geo, wireMat));
    }
  },

  createDistantSkyline() {
    const rnd = mulberry32(0x8899AB);
    const mat = new THREE.MeshBasicMaterial({ color: 0x04070b });
    const beaconMat = new THREE.MeshBasicMaterial({ color: 0xff2735, toneMapped: false });
    const group = new THREE.Group();
    for (let i = 0; i < 24; i++) {
      const angle = (i / 24) * Math.PI * 2 + rnd() * 0.16;
      const radius = 168 + rnd() * 100;
      const w = 12 + rnd() * 24;
      const d = 12 + rnd() * 24;
      const h = 18 + rnd() * 70;
      const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      b.position.set(Math.cos(angle) * radius, h / 2 - 2, Math.sin(angle) * radius);
      b.rotation.y = rnd() * Math.PI;
      group.add(b);
      if (rnd() < 0.5) {
        const dot = new THREE.Mesh(new THREE.SphereGeometry(0.18, 5, 5), beaconMat);
        dot.position.set(b.position.x, h + 0.1, b.position.z);
        group.add(dot);
      }
    }
    this.scene.add(group);
  },

  update(dt, time) {
    this.time = time;
    for (const signMat of this.signMaterials) {
      if (signMat.userData.flickerSeed === undefined) signMat.userData.flickerSeed = rand(0, 10);
      const seed = signMat.userData.flickerSeed;
      let opacity = 0.82 + 0.12 * Math.sin(time * 2 + seed);
      if (Math.sin(time * 0.41 + seed * 4.2) > 0.992) opacity *= 0.24;
      signMat.opacity = opacity;
    }
    for (let i = 0; i < this.beacons.length; i++) {
      const b = this.beacons[i];
      if (!b.material) continue;
      const phase = Math.sin(time * 2.4 + i * 3.7);
      if (b.material.color && b.material.color.r > 0.6 && b.material.color.g < 0.4) {
        b.visible = phase > -0.35;
      } else {
        b.visible = phase > -0.9;
      }
    }
    for (const hazard of this.carHazards) {
      hazard.mesh.visible = Math.sin(time * 5.4 + hazard.seed) > 0;
    }
    if (this.gate) {
      this.gate.uniforms.uTime.value = time;
      if (this.gate.unlocked) {
        this.gate.openProgress = Math.min(1, this.gate.openProgress + dt * 0.8);
        this.gate.uniforms.uOpen.value = this.gate.openProgress;
        this.gate.beacon.material.opacity = 0.5 + 0.3 * Math.sin(time * 3);
        this.gate.gateLight.intensity = 220 + Math.sin(time * 2.5) * 40;
      } else {
        this.gate.beacon.material.opacity = 0.7 + 0.3 * Math.sin(time * 2.1);
      }
    }
  }
});
