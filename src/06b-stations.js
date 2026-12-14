/* =========================================================================
   المحطات الهولوجرامية، مخازن الإمداد، الفخاخ، منارة الهروب
   ========================================================================= */

const STATION_KIND_META = {
  main: { color: 0x58e6ff, label: 'فك القفل الهولوجرامي', tag: 'HOLO-LOCK' },
  ammo: { color: 0xffc46b, label: 'فتح مخزن الإمداد', tag: 'SUPPLY LOCK' },
  trap: { color: 0xff7a5c, label: 'تعطيل منصة الفخ', tag: 'TRAP LOCK' },
  escape: { color: 0xc08cff, label: 'تفعيل منارة الطرد', tag: 'PURGE BEACON' }
};

class HoloStation {
  constructor(system, def) {
    this.system = system;
    this.kind = def.kind;
    this.id = def.id;
    this.label = def.label;
    this.index = def.index || 0;
    this.solved = false;
    this.time = rand(0, 10);
    const meta = STATION_KIND_META[this.kind];
    this.color = def.color ?? meta.color;

    this.group = new THREE.Group();
    this.group.position.set(def.x, 0.09, def.z);
    GAME.scene.add(this.group);

    const color = new THREE.Color(this.color);
    const metal = new THREE.MeshStandardMaterial({ color: 0x101820, roughness: 0.38, metalness: 0.82, envMapIntensity: 0.7 });
    const baseMat = new THREE.MeshStandardMaterial({ color: 0x0b1218, roughness: 0.5, metalness: 0.7 });
    this.coreMat = new THREE.MeshStandardMaterial({
      color: 0x112430,
      emissive: color,
      emissiveIntensity: 1.8,
      roughness: 0.16,
      metalness: 0.35,
      transparent: true,
      opacity: 0.96
    });
    this.ringMat = new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity: 0.6,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      toneMapped: false
    });
    this.beamMat = new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity: 0.06,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
      toneMapped: false
    });

    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 0.92, 0.16, 10), baseMat);
    base.position.y = 0.08;
    base.castShadow = true;
    base.receiveShadow = true;
    this.group.add(base);

    const trim = new THREE.Mesh(new THREE.TorusGeometry(0.8, 0.022, 5, 28), this.ringMat);
    trim.rotation.x = -Math.PI / 2;
    trim.position.y = 0.17;
    this.group.add(trim);

    if (this.kind === 'main') {
      const column = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.22, 0.8, 8), metal);
      column.position.y = 0.5;
      column.castShadow = true;
      this.group.add(column);
      const platform = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.4, 0.08, 10), metal);
      platform.position.y = 0.92;
      this.group.add(platform);
    } else if (this.kind === 'ammo') {
      const crate = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.5, 0.62), metal);
      crate.position.set(0, 0.34, 0);
      crate.castShadow = true;
      crate.receiveShadow = true;
      this.group.add(crate);
      const lid = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.09, 0.68), baseMat);
      lid.position.set(0, 0.63, 0);
      this.group.add(lid);
      for (let i = 0; i < 3; i++) {
        const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.44, 0.64), this.ringMat);
        stripe.position.set(-0.24 + i * 0.24, 0.34, 0);
        this.group.add(stripe);
      }
    } else if (this.kind === 'trap') {
      const consoleBody = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.95, 0.38), metal);
      consoleBody.position.y = 0.55;
      consoleBody.rotation.x = -0.12;
      consoleBody.castShadow = true;
      this.group.add(consoleBody);
      const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.26), this.ringMat);
      screen.position.set(0, 0.77, 0.21);
      screen.rotation.x = -0.28;
      this.group.add(screen);
    } else {
      const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.3, 1.4, 8), metal);
      pillar.position.y = 0.78;
      pillar.castShadow = true;
      this.group.add(pillar);
      const dish = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.62, 0.09, 12), baseMat);
      dish.position.y = 1.5;
      dish.rotation.x = 0.32;
      this.group.add(dish);
    }

    // النواة الهولوجرامية
    const coreY = this.kind === 'main' ? 1.45 : this.kind === 'ammo' ? 1.05 : 1.3;
    this.core = new THREE.Mesh(new THREE.OctahedronGeometry(0.27, 0), this.coreMat);
    this.core.position.y = coreY;
    this.group.add(this.core);

    const coreWire = new THREE.Mesh(new THREE.OctahedronGeometry(0.37, 0), new THREE.MeshBasicMaterial({
      color,
      wireframe: true,
      transparent: true,
      opacity: 0.33,
      blending: THREE.AdditiveBlending,
      toneMapped: false
    }));
    coreWire.position.y = coreY;
    this.group.add(coreWire);
    this.coreWire = coreWire;

    this.ringA = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.014, 5, 32), this.ringMat);
    this.ringA.position.y = coreY;
    this.ringA.rotation.x = Math.PI / 2;
    this.group.add(this.ringA);
    this.ringB = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.009, 4, 26), this.ringMat.clone());
    this.ringB.position.y = coreY;
    this.ringB.rotation.x = Math.PI / 2;
    this.ringB.rotation.z = 0.6;
    this.group.add(this.ringB);

    this.beam = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.62, 3.4, 12, 1, true), this.beamMat);
    this.beam.position.y = coreY + 0.6;
    this.group.add(this.beam);

    // عمود ضوئي بعيد للمحطات الرئيسية
    if (this.kind === 'main') {
      const pillarBeam = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.32, 11, 10, 1, true), this.beamMat.clone());
      pillarBeam.position.y = 6;
      pillarBeam.material.opacity = 0.035;
      this.group.add(pillarBeam);
      this.distanceBeam = pillarBeam;

      const marker = new THREE.Sprite(new THREE.SpriteMaterial({
        map: makeGlowTexture('rgba(150,240,255,.9)', 'rgba(30,170,220,0)'),
        color: this.color,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        toneMapped: false
      }));
      marker.position.y = 11.8;
      marker.scale.set(1.7, 1.7, 1);
      this.group.add(marker);
      this.marker = marker;
    }

    // لافتة
    const textTex = makeTextTexture(this.label, {
      w: 768,
      h: 192,
      size: 66,
      color: '#e9fbff',
      glow: this.kind === 'main' ? '#58e6ff' : '#ffc46b',
      background: 'rgba(2,8,12,0.55)'
    });
    const labelSprite = new THREE.Sprite(new THREE.SpriteMaterial({
      map: textTex,
      transparent: true,
      depthWrite: false,
      toneMapped: false
    }));
    labelSprite.position.y = this.kind === 'main' ? 2.45 : 2.0;
    labelSprite.scale.set(2.5, 0.62, 1);
    this.group.add(labelSprite);
    this.labelSprite = labelSprite;

    this.light = new THREE.PointLight(this.color, 26, 11, 1.9);
    this.light.position.y = coreY;
    this.group.add(this.light);

    this.coreY = coreY;
    this.baseCoreY = coreY;

    // دمج الأجزاء الثابتة (قاعدة، عمود، صندوق، شاشة) مع إبقاء النوى والحلقات المتحركة
    const stationDynamic = new Set([this.core, this.coreWire, this.ringA, this.ringB, this.beam]);
    if (this.distanceBeam) stationDynamic.add(this.distanceBeam);
    mergeRigidMeshes(this.group, stationDynamic);

    // تفاعل
    this.interactable = {
      id: `station-${this.id}`,
      label: meta.label,
      kind: this.kind,
      radius: 3.4,
      enabled: true,
      position: new THREE.Vector3(def.x, 0.09, def.z),
      station: this
    };
    GAME.interactables.push(this.interactable);
  }

  // مستوى التفاصيل حسب بعد اللاعب: المحطات البعيدة تعرض العلامة والعمود فقط
  setLod(distance) {
    const near = distance < 46;
    if (this.kind !== 'main') {
      const key = near ? 1 : 0;
      if (this._lodKey === key) return;
      this._lodKey = key;
      this.group.visible = near;
      return;
    }
    const mid = distance < 110;
    const key = near ? 2 : mid ? 1 : 0;
    if (this._lodKey === key) return;
    this._lodKey = key;
    this.group.visible = true;
    for (const child of this.group.children) {
      if (child.isLight || child === this.marker || child === this.labelSprite || child === this.distanceBeam) continue;
      child.visible = near;
    }
    // العلامة والعمود البعيد يبقيان ظاهرين من أي مسافة — اللاعب يهتدي بهما
    if (this.marker) this.marker.visible = !this.solved;
    if (this.labelSprite) this.labelSprite.visible = near;
    if (this.distanceBeam) this.distanceBeam.visible = !this.solved;
  }

  markSolved() {
    const green = new THREE.Color(0x6affc0);
    this.solved = true;
    this.interactable.enabled = false;
    this.coreMat.emissive.copy(green);
    this.coreMat.color.set(0x13372b);
    this.ringMat.color.copy(green);
    this.ringB.material.color.copy(green);
    this.beamMat.color.copy(green);
    this.beamMat.opacity = 0.02;
    if (this.distanceBeam) this.distanceBeam.visible = false;
    if (this.marker) this.marker.material.color.set(0x6affc0);
    this.light.color.copy(green);
    this.light.intensity = 8;
    if (this.labelSprite) this.labelSprite.material.opacity = 0.55;
  }

  update(dt, time) {
    this.time += dt;
    const bob = Math.sin(this.time * 1.8) * 0.06;
    this.core.rotation.y += dt * (this.solved ? 0.35 : 0.9);
    this.core.rotation.x = Math.sin(this.time * 0.7) * 0.2;
    this.core.position.y = this.baseCoreY + bob;
    this.coreWire.rotation.y -= dt * (this.solved ? 0.2 : 0.6);
    this.coreWire.rotation.z = Math.sin(this.time * 0.5) * 0.3;
    this.coreWire.position.y = this.core.position.y;
    this.ringA.rotation.z += dt * (this.solved ? 0.2 : 0.7);
    this.ringB.rotation.z -= dt * (this.solved ? 0.15 : 0.9);
    this.ringA.position.y = this.core.position.y;
    this.ringB.position.y = this.core.position.y;
    this.beam.position.y = this.core.position.y + 0.6;
    this.beam.material.opacity = (this.solved ? 0.012 : 0.05) + Math.sin(this.time * 2.1) * 0.012;
    this.ringMat.opacity = (this.solved ? 0.28 : 0.55) + Math.sin(this.time * 3.4) * 0.1;
    this.ringB.material.opacity = this.ringMat.opacity * 0.7;
    if (this.distanceBeam) {
      this.distanceBeam.material.opacity = 0.028 + Math.sin(this.time * 1.4) * 0.012;
    }
    if (this.marker) {
      this.marker.position.y = 11.8 + Math.sin(this.time * 1.1) * 0.25;
      this.marker.material.opacity = 0.75 + Math.sin(this.time * 2.2) * 0.18;
    }
    if (this.labelSprite) {
      this.labelSprite.position.y = (this.kind === 'main' ? 2.45 : 2.0) + Math.sin(this.time * 1.3) * 0.03;
    }
    if (!this.solved) {
      this.light.intensity = 22 + Math.sin(this.time * 3.7) * 7;
    }
  }
}

class Trap {
  constructor(system, def) {
    this.system = system;
    this.id = def.id;
    this.armed = true;
    this.cooldown = 0;
    this.time = rand(0, 5);
    this.position = new THREE.Vector3(def.x, 0.09, def.z);
    this.group = new THREE.Group();
    this.group.position.copy(this.position);
    GAME.scene.add(this.group);

    const plateMat = new THREE.MeshStandardMaterial({
      color: 0x1a1f22,
      roughness: 0.46,
      metalness: 0.78,
      emissive: 0x3a0d0d,
      emissiveIntensity: 1.1
    });
    const plate = new THREE.Mesh(new THREE.CylinderGeometry(2.15, 2.2, 0.06, 32), plateMat);
    plate.position.y = 0.03;
    plate.receiveShadow = true;
    this.group.add(plate);
    this.plateMat = plateMat;

    const inner = new THREE.Mesh(new THREE.TorusGeometry(1.65, 0.03, 5, 36), new THREE.MeshBasicMaterial({
      color: 0xff3e50,
      transparent: true,
      opacity: 0.8,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      toneMapped: false
    }));
    inner.rotation.x = -Math.PI / 2;
    inner.position.y = 0.08;
    this.group.add(inner);
    this.inner = inner;

    const outer = new THREE.Mesh(new THREE.TorusGeometry(2.1, 0.02, 4, 40), new THREE.MeshBasicMaterial({
      color: 0xffb45c,
      transparent: true,
      opacity: 0.5,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      toneMapped: false
    }));
    outer.rotation.x = -Math.PI / 2;
    outer.position.y = 0.075;
    this.group.add(outer);
    this.outer = outer;

    this.stripeMat = new THREE.MeshBasicMaterial({
      color: 0xffb03e,
      transparent: true,
      opacity: 0.5,
      toneMapped: false
    });
    const stripeGeo = new THREE.BoxGeometry(0.18, 0.012, 0.55);
    for (let i = 0; i < 8; i++) {
      const stripe = new THREE.Mesh(stripeGeo, this.stripeMat);
      const angle = (i / 8) * Math.PI * 2;
      stripe.position.set(Math.cos(angle) * 1.9, 0.07, Math.sin(angle) * 1.9);
      stripe.rotation.y = -angle;
      this.group.add(stripe);
    }

    // أقواس كهربائية
    this.arcGeo = new THREE.BufferGeometry();
    this.arcPositions = new Float32Array(4 * 6 * 3);
    this.arcGeo.setAttribute('position', new THREE.BufferAttribute(this.arcPositions, 3));
    this.arcs = new THREE.LineSegments(this.arcGeo, new THREE.LineBasicMaterial({
      color: 0x8fdcff,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      toneMapped: false
    }));
    this.arcs.frustumCulled = false;
    this.group.add(this.arcs);

    this.light = new THREE.PointLight(0xff4550, 24, 8, 2);
    this.light.position.y = 0.7;
    this.group.add(this.light);

    // دمج الخطوط الثابتة حول المنصة؛ الحلقات والأقواس تبقى منفصلة لأنها متحركة
    mergeRigidMeshes(this.group, new Set([this.inner, this.outer, this.arcs]));

    this.consoleStation = new HoloStation(system, {
      kind: 'trap',
      id: `trap-console-${this.id}`,
      label: 'تعطيل الفخ',
      x: def.x,
      z: def.z + (def.consoleOffset ?? 4.2)
    });
    this.consoleStation.trap = this;
  }

  disarm() {
    if (!this.armed) return;
    this.armed = false;
    this.plateMat.color.set(0x163028);
    this.plateMat.emissive.set(0x0c3324);
    this.inner.material.color.set(0x6affc0);
    this.outer.material.color.set(0x6affc0);
    this.arcs.visible = false;
    this.light.color.set(0x6affc0);
    this.light.intensity = 8;
    if (this.system) {
      this.system.interactableEnabled = true;
    }
  }

  trigger(playerPos) {
    if (!this.armed || this.cooldown > 0) return;
    this.cooldown = 1.7;
    if (typeof damagePlayer === 'function') damagePlayer(9, this.position);
    if (GAME.audio) GAME.audio.trapTrigger();
    if (GAME.fx) {
      GAME.fx.sparks(new THREE.Vector3(playerPos.x, 0.6, playerPos.z), 0x9fdcff, 12, 1.4);
      GAME.fx.ring(this.position, 0xff3e50, 2.2, 0.35);
    }
    if (GAME.cameraRig) GAME.cameraRig.addShake(0.5);
  }

  update(dt, time, playerPos) {
    this.time += dt;
    this.cooldown = Math.max(0, this.cooldown - dt);
    if (this.armed) {
      this.inner.rotation.z += dt * 0.8;
      this.outer.rotation.z -= dt * 0.5;
      this.arcs.visible = true;
      if (Math.random() < 0.5) {
        this.arcPositions.fill(0);
        const count = 4;
        for (let i = 0; i < count; i++) {
          const a = rand(0, Math.PI * 2);
          const r = rand(0.5, 1.9);
          const x = Math.cos(a) * r;
          const z = Math.sin(a) * r;
          const idx = i * 18;
          this.arcPositions[idx] = x;
          this.arcPositions[idx + 1] = 0.12;
          this.arcPositions[idx + 2] = z;
          this.arcPositions[idx + 3] = x + rand(-0.5, 0.5);
          this.arcPositions[idx + 4] = rand(0.4, 1.5);
          this.arcPositions[idx + 5] = z + rand(-0.5, 0.5);
          this.arcPositions[idx + 6] = this.arcPositions[idx + 3];
          this.arcPositions[idx + 7] = this.arcPositions[idx + 4];
          this.arcPositions[idx + 8] = this.arcPositions[idx + 5];
          this.arcPositions[idx + 9] = x + rand(-0.4, 0.4);
          this.arcPositions[idx + 10] = rand(0.8, 1.9);
          this.arcPositions[idx + 11] = z + rand(-0.4, 0.4);
        }
        this.arcGeo.attributes.position.needsUpdate = true;
      }
      if (this.arcs.material) this.arcs.material.opacity = 0.55 + Math.random() * 0.4;
      this.outer.material.opacity = 0.35 + Math.sin(time * 5.2) * 0.15;
      this.light.intensity = 16 + Math.sin(time * 9) * 9;
      const dx = playerPos.x - this.position.x;
      const dz = playerPos.z - this.position.z;
      if (dx * dx + dz * dz < 2.25 * 2.25) this.trigger(playerPos);
    } else {
      this.inner.material.opacity = 0.25;
      this.outer.material.opacity = 0.2;
      this.light.intensity = 4;
    }
  }
}

class StationSystem {
  constructor(scene) {
    this.scene = scene;
    this.stations = [];
    this.traps = [];
    this.interactableEnabled = true;
    this.escapeUsed = false;
    GAME.stations = this.stations;
    GAME.traps = this.traps;

    const mainDefs = [
      { id: 'main-1', kind: 'main', label: 'محطة البيانات 01', index: 1, x: 8.8, z: 96 },
      { id: 'main-2', kind: 'main', label: 'محطة البيانات 02', index: 2, x: -92.8, z: 14 },
      { id: 'main-3', kind: 'main', label: 'محطة البيانات 03', index: 3, x: 50.8, z: -50.8 },
      { id: 'main-4', kind: 'main', label: 'محطة البيانات 04', index: 4, x: -33.2, z: -75.2 },
      { id: 'main-5', kind: 'main', label: 'محطة البيانات 05', index: 5, x: 75.2, z: 50.8 }
    ];
    for (const def of mainDefs) this.stations.push(new HoloStation(this, def));

    const ammoDefs = [
      { id: 'ammo-1', kind: 'ammo', label: 'مخزن الإمداد A', x: -33.2, z: 75.2 },
      { id: 'ammo-2', kind: 'ammo', label: 'مخزن الإمداد B', x: 75.2, z: -75.2 },
      { id: 'ammo-3', kind: 'ammo', label: 'مخزن الإمداد C', x: -8.8, z: 8.8 }
    ];
    for (const def of ammoDefs) this.stations.push(new HoloStation(this, def));

    this.traps.push(new Trap(this, { id: 'trap-1', x: 8.8, z: 33.6, consoleOffset: -4.4 }));
    this.traps.push(new Trap(this, { id: 'trap-2', x: -50.8, z: -14.4, consoleOffset: 4.4 }));
    for (const trap of this.traps) this.stations.push(trap.consoleStation);

    this.escapeStation = new HoloStation(this, {
      id: 'escape-1',
      kind: 'escape',
      label: 'منارة الطرد',
      x: 8.8,
      z: -8.8
    });
    this.stations.push(this.escapeStation);
  }

  solve(station) {
    if (!station || station.solved) return false;
    station.markSolved();
    const cs = charactersState[state.activeKey];
    if (GAME.audio) GAME.audio.unlock();
    if (GAME.fx) GAME.fx.ring(station.group.position, station.color, 3, 0.7);

    if (station.kind === 'main') {
      state.shards++;
      cs.armor = Math.min(100, cs.armor + 16);
      playerStats.ammoReserve += 12;
      toast(`شظية بيانات إضافية ${state.shards}/${SHARDS_NEEDED} — درع +16 وذخيرة +12`, 'success');
      if (GAME.fx) GAME.fx.shockwave(station.group.position, 0x58e6ff, 4);
    } else if (station.kind === 'ammo') {
      playerStats.ammoReserve += 36;
      cs.armor = Math.min(100, cs.armor + 20);
      spawnPickup('ammo', new THREE.Vector3(station.group.position.x + 0.8, 0, station.group.position.z + 0.8));
      toast('مخزن الإمداد مفتوح — ذخيرة +36 ودرع +20', 'amber');
    } else if (station.kind === 'trap') {
      if (station.trap) station.trap.disarm();
      toast('تم تعطيل الفخ الكهربائي بنجاح', 'success');
      if (GAME.audio) GAME.audio.trapDisarm();
    } else if (station.kind === 'escape') {
      if (GAME.monsterSystem) GAME.monsterSystem.stunAll(station.group.position, 48, 9);
      if (GAME.fx) GAME.fx.shockwave(GAME.player.position, 0xc08cff, 12);
      if (GAME.audio) GAME.audio.ability();
      GAME.focusPulseUntil = GAME.time + 1.2;
      toast('منارة الطرد فعّالة — تجميد الكائنات القريبة 9 ثوانٍ', 'success');
    }
    return true;
  }

  fail(station) {
    if (!station) return;
    if (station.kind === 'trap' && station.trap) {
      station.trap.trigger(GAME.player.position);
    }
    if (GAME.fx) GAME.fx.ring(station.group.position, 0xff3e50, 2.6, 0.45);
  }

  nearestMain(position) {
    let best = null;
    let bestD = Infinity;
    for (const s of this.stations) {
      if (s.kind !== 'main' || s.solved) continue;
      const d = s.group.position.distanceToSquared(position);
      if (d < bestD) { bestD = d; best = s; }
    }
    return best;
  }

  update(dt, time, playerPos) {
    const focus = playerPos || (GAME.camera ? GAME.camera.position : null);
    for (const s of this.stations) {
      s.update(dt, time);
      if (focus) {
        const dx = s.group.position.x - focus.x;
        const dz = s.group.position.z - focus.z;
        s.setLod(Math.sqrt(dx * dx + dz * dz));
      }
    }
    for (const t of this.traps) {
      t.update(dt, time, playerPos);
      if (focus) {
        const dx = t.position.x - focus.x;
        const dz = t.position.z - focus.z;
        t.group.visible = dx * dx + dz * dz < 46 * 46;
      }
    }
  }
}
