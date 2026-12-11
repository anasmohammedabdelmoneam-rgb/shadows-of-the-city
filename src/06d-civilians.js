/* =========================================================================
   السكان والمدنيون — نماذج خفيفة بالكامل عبر InstancedMesh
   يتجولون في المدينة، ويفرّون ويهرعون عند ظهور الوحوش أو سماع إطلاق النار
   ========================================================================= */

function makeCivilianBodyGeometry() {
  const parts = [];
  const add = (geo, x, y, z) => {
    geo.translate(x, y, z);
    parts.push(geo);
  };
  // ساقان
  add(new THREE.BoxGeometry(0.16, 0.78, 0.18), -0.11, 0.39, 0);
  add(new THREE.BoxGeometry(0.16, 0.78, 0.18), 0.11, 0.39, 0);
  // حذاءان
  add(new THREE.BoxGeometry(0.18, 0.1, 0.28), -0.11, 0.05, 0.04);
  add(new THREE.BoxGeometry(0.18, 0.1, 0.28), 0.11, 0.05, 0.04);
  // جذع بسيط
  add(new THREE.BoxGeometry(0.46, 0.62, 0.26), 0, 1.09, 0);
  // ياقة/كتفان
  add(new THREE.BoxGeometry(0.55, 0.12, 0.28), 0, 1.36, 0);
  // ذراعان
  add(new THREE.BoxGeometry(0.12, 0.58, 0.16), -0.3, 1.06, 0);
  add(new THREE.BoxGeometry(0.12, 0.58, 0.16), 0.3, 1.06, 0);
  // حقيبة ظهر لبعض السكان
  add(new THREE.BoxGeometry(0.3, 0.34, 0.14), 0, 1.08, -0.2);
  const merged = mergeGeometries(parts, false);
  for (const g of parts) g.dispose();
  return merged;
}

function makeCivilianHeadGeometry() {
  const parts = [];
  const skull = new THREE.SphereGeometry(0.125, 10, 8);
  skull.translate(0, 1.57, 0);
  parts.push(skull);
  const neck = new THREE.CylinderGeometry(0.055, 0.06, 0.1, 7);
  neck.translate(0, 1.45, 0);
  parts.push(neck);
  const nose = new THREE.BoxGeometry(0.035, 0.06, 0.05);
  nose.translate(0, 1.56, 0.12);
  parts.push(nose);
  const merged = mergeGeometries(parts, false);
  for (const g of parts) g.dispose();
  return merged;
}

function makeCivilianHairGeometry() {
  const hair = new THREE.SphereGeometry(0.135, 10, 6, 0, Math.PI * 2, 0, Math.PI * 0.58);
  hair.scale(1, 0.9, 1);
  hair.translate(0, 1.6, -0.01);
  return hair;
}

class CivilianSystem {
  constructor(scene, nav, city) {
    this.scene = scene;
    this.nav = nav;
    this.city = city;
    this.list = [];
    this.total = 28;
    this.dummy = new THREE.Object3D();
    this._threatTimer = 0;
    this._startleAt = -9;
    this._panicSprite = null;
    this._panicTarget = null;
    this._tmp = new THREE.Vector3();

    const bodyGeo = makeCivilianBodyGeometry();
    const headGeo = makeCivilianHeadGeometry();
    const hairGeo = makeCivilianHairGeometry();
    const bodyMat = new THREE.MeshStandardMaterial({ roughness: 0.82, metalness: 0.04 });
    const headMat = new THREE.MeshStandardMaterial({ roughness: 0.74, metalness: 0.02 });
    const hairMat = new THREE.MeshStandardMaterial({ roughness: 0.9, metalness: 0.02 });
    this.bodyMat = bodyMat;
    this.headMat = headMat;
    this.hairMat = hairMat;

    this.bodies = new THREE.InstancedMesh(bodyGeo, bodyMat, this.total);
    this.heads = new THREE.InstancedMesh(headGeo, headMat, this.total);
    this.hairs = new THREE.InstancedMesh(hairGeo, hairMat, this.total);
    for (const mesh of [this.bodies, this.heads, this.hairs]) {
      mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      mesh.frustumCulled = false;
      mesh.castShadow = SETTINGS.quality !== 'low';
      mesh.receiveShadow = false;
      scene.add(mesh);
    }
    // نحتاج لوناً لكل نسخة
    this.bodies.instanceColor = null;
    this.heads.instanceColor = null;
    this.hairs.instanceColor = null;

    this.spawnPopulation();
    this.buildPanicSprite();
    GAME.civilians = this;
  }

  buildPanicSprite() {
    const tex = makeTextTexture('!', { w: 96, h: 128, size: 102, color: '#ffe1e5', glow: '#ff354e', stroke: '#ff354e' });
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({
      map: tex,
      transparent: true,
      depthWrite: false,
      toneMapped: false
    }));
    sprite.scale.set(0.62, 0.82, 1);
    sprite.visible = false;
    sprite.renderOrder = 8;
    this.scene.add(sprite);
    this._panicSprite = sprite;
  }

  spawnPopulation() {
    const anchors = [
      [0, 109], [6, 103], [-7, 99], [11, 111], [-13, 108], [3, 87],
      [-12, 82], [15, 91], [-21, 113], [20, 101], [-3, 118], [26, 112]
    ];
    for (const site of Object.values(this.city.landmarks || {})) {
      anchors.push([site.x - 4.5, site.z + 11.5]);
      anchors.push([site.x + 5, site.z + 12.5]);
    }
    const villa = this.city.villa;
    if (villa && villa.gate) {
      anchors.push([villa.gate.x - 3, villa.gate.z + 5]);
      anchors.push([villa.gate.x - 6, villa.gate.z - 5]);
    }
    while (anchors.length < this.total) {
      anchors.push([rand(-110, 110), rand(-110, 110)]);
    }

    const clothes = [
      0x495a70, 0x6b4a3d, 0x3d5646, 0x6f6049, 0x50445f, 0x2f4658,
      0x5a3b42, 0x3a3f45, 0x77584b, 0x445c62, 0x5c5140, 0x2c3b4d,
      0x6a5a52, 0x384f43, 0x55455e, 0x4d5b55
    ];
    const skins = [0xe8bd98, 0xd6a67c, 0xb98358, 0x96603f, 0x74452e, 0xf0c9a7];
    const hairs = [0x17110d, 0x25180f, 0x3a2918, 0x0d0c0b, 0x4a3320, 0x2a2a2a];

    const used = [];
    for (let i = 0; i < this.total; i++) {
      const [ax, az] = anchors[i];
      let point = this.nav.nearestWalkableWorld(ax, az);
      if (!point) point = this.nav.randomWalkableInBounds(10);
      let guard = 0;
      while (guard++ < 12 && used.some((u) => Math.hypot(u.x - point.x, u.z - point.z) < 2.2)) {
        point = this.nav.randomWalkableNear(point, 3, 12);
      }
      used.push(point.clone());
      const scale = rand(0.88, 1.06);
      const civ = {
        index: i,
        x: point.x,
        z: point.z,
        yaw: rand(0, Math.PI * 2),
        scale,
        walkPhase: rand(0, Math.PI * 2),
        state: 'wander',
        wait: rand(0, 5),
        targetX: point.x,
        targetZ: point.z,
        speed: rand(1.1, 1.7),
        runSpeed: rand(3.2, 4.2),
        panicUntil: 0,
        retarget: 0,
        threatX: 0,
        threatZ: 0,
        wanderRadius: rand(9, 22),
        bob: rand(0, 1)
      };
      this.pickWanderTarget(civ);
      this.list.push(civ);
      this.bodies.setColorAt(i, new THREE.Color(choice(clothes)));
      this.heads.setColorAt(i, new THREE.Color(choice(skins)));
      this.hairs.setColorAt(i, new THREE.Color(choice(hairs)));
    }
    if (this.bodies.instanceColor) this.bodies.instanceColor.needsUpdate = true;
    if (this.heads.instanceColor) this.heads.instanceColor.needsUpdate = true;
    if (this.hairs.instanceColor) this.hairs.instanceColor.needsUpdate = true;
    this.writeMatrices();
  }

  writeMatrices() {
    for (let i = 0; i < this.list.length; i++) {
      const civ = this.list[i];
      const bob = civ.state === 'flee'
        ? Math.abs(Math.sin(civ.walkPhase * 2.6)) * 0.05
        : Math.abs(Math.sin(civ.walkPhase * 1.6)) * 0.018;
      this.dummy.position.set(civ.x, bob, civ.z);
      this.dummy.rotation.set(0, civ.yaw, civ.state === 'flee' ? Math.sin(civ.walkPhase * 3.2) * 0.06 : 0);
      this.dummy.scale.set(civ.scale, civ.scale, civ.scale);
      this.dummy.updateMatrix();
      this.bodies.setMatrixAt(i, this.dummy.matrix);
      this.heads.setMatrixAt(i, this.dummy.matrix);
      this.hairs.setMatrixAt(i, this.dummy.matrix);
    }
    this.bodies.instanceMatrix.needsUpdate = true;
    this.heads.instanceMatrix.needsUpdate = true;
    this.hairs.instanceMatrix.needsUpdate = true;
  }

  pickWanderTarget(civ) {
    for (let i = 0; i < 18; i++) {
      const angle = rand(0, Math.PI * 2);
      const dist = rand(4, civ.wanderRadius);
      const tx = civ.x + Math.cos(angle) * dist;
      const tz = civ.z + Math.sin(angle) * dist;
      if (Math.abs(tx) > 128 || Math.abs(tz) > 132) continue;
      if (!this.nav.isWalkableWorld(tx, tz)) continue;
      civ.targetX = tx;
      civ.targetZ = tz;
      civ.retarget = rand(3.5, 7);
      return;
    }
    const p = this.nav.randomWalkableNear(new THREE.Vector3(civ.x, 0, civ.z), 4, civ.wanderRadius);
    civ.targetX = p.x;
    civ.targetZ = p.z;
    civ.retarget = rand(3.5, 7);
  }

  pickFleeTarget(civ) {
    const awayX = civ.x - civ.threatX;
    const awayZ = civ.z - civ.threatZ;
    const baseAngle = Math.atan2(awayZ, awayX);
    for (let i = 0; i < 20; i++) {
      const angle = baseAngle + rand(-0.85, 0.85);
      const dist = rand(9, 24);
      const tx = civ.x + Math.cos(angle) * dist;
      const tz = civ.z + Math.sin(angle) * dist;
      if (Math.abs(tx) > 128 || Math.abs(tz) > 132) continue;
      if (!this.nav.isWalkableWorld(tx, tz)) continue;
      civ.targetX = tx;
      civ.targetZ = tz;
      civ.retarget = rand(1.6, 2.8);
      return;
    }
    const p = this.nav.randomWalkableNear(new THREE.Vector3(civ.x, 0, civ.z), 5, 16);
    civ.targetX = p.x;
    civ.targetZ = p.z;
    civ.retarget = 2.2;
  }

  panic(civ, threatX, threatZ, duration = 6) {
    civ.state = 'flee';
    civ.wait = 0;
    civ.threatX = threatX;
    civ.threatZ = threatZ;
    civ.panicUntil = Math.max(civ.panicUntil, GAME.time + duration);
    this.pickFleeTarget(civ);
  }

  panicAt(position, radius = 48, duration = 8) {
    if (!position) return;
    for (const civ of this.list) {
      if (Math.hypot(civ.x - position.x, civ.z - position.z) <= radius) {
        this.panic(civ, position.x, position.z, duration);
      }
    }
  }

  startle(position, radius = 34) {
    if (!position) return;
    if (GAME.time - this._startleAt < 0.25) return;
    this._startleAt = GAME.time;
    for (const civ of this.list) {
      const dist = Math.hypot(civ.x - position.x, civ.z - position.z);
      if (dist <= radius) this.panic(civ, position.x, position.z, rand(4.5, 7.5));
    }
  }

  refreshThreats() {
    if (!GAME.monsterSystem) return;
    const monsters = GAME.monsterSystem.list;
    for (const civ of this.list) {
      let nearest = null;
      let nearestD = 24;
      for (const m of monsters) {
        if (m.dead) continue;
        const d = Math.hypot(m.group.position.x - civ.x, m.group.position.z - civ.z);
        if (d < nearestD) {
          nearestD = d;
          nearest = m;
        }
      }
      if (nearest) {
        this.panic(civ, nearest.group.position.x, nearest.group.position.z, 5);
        civ.panicUntil = Math.max(civ.panicUntil, GAME.time + 4.5);
      } else if (state.chapterStage === 'clear' || state.chapterStage === 'boss') {
        const site = GAME.chapters && GAME.chapters.currentSite();
        const center = site ? site.roomCenter : null;
        if (center && Math.hypot(civ.x - center.x, civ.z - center.z) < 28) {
          this.panic(civ, center.x, center.z, 4);
        }
      }
    }
  }

  update(dt) {
    if (state.phase !== 'playing' && state.phase !== 'menu') return;
    if (state.phase === 'menu') {
      this.writeMatrices();
      return;
    }
    this._threatTimer -= dt;
    if (this._threatTimer <= 0) {
      this._threatTimer = 0.28;
      this.refreshThreats();
    }

    for (const civ of this.list) {
      const fleeing = civ.state === 'flee' && GAME.time < civ.panicUntil;
      if (civ.state === 'flee' && !fleeing) {
        civ.state = 'wander';
        civ.wait = rand(0.6, 2.6);
        civ.retarget = 0;
      }

      civ.retarget -= dt;
      if (civ.retarget <= 0) {
        if (civ.state === 'flee') this.pickFleeTarget(civ);
        else this.pickWanderTarget(civ);
      }

      let moving = false;
      if (civ.wait > 0) {
        civ.wait -= dt;
        civ.walkPhase += dt * 0.75;
      } else {
        const dx = civ.targetX - civ.x;
        const dz = civ.targetZ - civ.z;
        const dist = Math.hypot(dx, dz);
        if (dist < 0.5) {
          if (civ.state === 'flee') {
            this.pickFleeTarget(civ);
          } else {
            civ.wait = rand(2.4, 6.5);
            civ.retarget = 0;
          }
        } else {
          const speed = (civ.state === 'flee' ? civ.runSpeed : civ.speed) * (0.92 + Math.sin(civ.bob * 8.2) * 0.08);
          const step = Math.min(dist, speed * dt);
          const nx = civ.x + (dx / dist) * step;
          const nz = civ.z + (dz / dist) * step;
          if (this.nav.isWalkableWorld(nx, nz)) {
            civ.x = nx;
            civ.z = nz;
            const targetYaw = Math.atan2(dx, dz);
            civ.yaw = dampAngle(civ.yaw, targetYaw, civ.state === 'flee' ? 9 : 6, dt);
            civ.walkPhase += dt * (civ.state === 'flee' ? 17 : 8.4);
            moving = true;
          } else {
            civ.retarget = 0;
            if (civ.state === 'flee') this.pickFleeTarget(civ);
            else this.pickWanderTarget(civ);
          }
        }
      }
      if (!moving && civ.wait <= 0 && civ.state !== 'flee') {
        civ.walkPhase += dt * 0.6;
      }
      // اهتزاز خفيف عند الفزع
      if (civ.state === 'flee') {
        civ.yaw += Math.sin(GAME.time * 8 + civ.bob) * 0.012;
      }
    }

    this.writeMatrices();
    this.updatePanicSprite();
  }

  updatePanicSprite() {
    if (!this._panicSprite) return;
    const player = GAME.player;
    let best = null;
    let bestD = 40;
    if (player) {
      for (const civ of this.list) {
        if (civ.state !== 'flee' || GAME.time >= civ.panicUntil) continue;
        const d = Math.hypot(civ.x - player.position.x, civ.z - player.position.z);
        if (d < bestD) {
          bestD = d;
          best = civ;
        }
      }
    }
    if (!best) {
      this._panicSprite.visible = false;
      this._panicTarget = null;
      return;
    }
    this._panicTarget = best;
    this._panicSprite.visible = true;
    this._panicSprite.position.set(best.x, 2.12 * best.scale, best.z);
    this._panicSprite.material.opacity = 0.75 + Math.sin(GAME.time * 9) * 0.25;
    this._panicSprite.scale.setScalar(0.58 + Math.sin(GAME.time * 7) * 0.06);
    this._panicSprite.scale.y = 0.88;
  }

  setQuality(quality) {
    const cast = quality !== 'low';
    for (const mesh of [this.bodies, this.heads, this.hairs]) {
      if (mesh) mesh.castShadow = cast;
    }
  }
}
