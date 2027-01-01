/* =========================================================================
   المؤثرات — شرارات، دم، خطوط طلقات، حلقات طاقة، والتقاط الإمدادات
   ========================================================================= */

class EffectsSystem {
  constructor(scene) {
    this.scene = scene;
    this.items = [];
    this.glow = makeGlowTexture('rgba(255,255,255,1)', 'rgba(255,255,255,0)');
    this.glowWarm = makeGlowTexture('rgba(255,230,190,1)', 'rgba(255,120,40,0)');
  }

  add(object, life, onUpdate) {
    this.scene.add(object);
    this.items.push({ object, life, age: 0, onUpdate });
  }

  removeItem(item) {
    this.scene.remove(item.object);
    item.object.traverse((o) => {
      if (o.geometry) o.geometry.dispose();
      if (o.material && o.material.dispose) o.material.dispose();
    });
    const idx = this.items.indexOf(item);
    if (idx >= 0) this.items.splice(idx, 1);
  }

  tracer(from, to, color = 0xffe3ae) {
    const geo = new THREE.BufferGeometry().setFromPoints([from.clone(), to.clone()]);
    const mat = new THREE.LineBasicMaterial({
      color,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      toneMapped: false
    });
    const line = new THREE.Line(geo, mat);
    line.renderOrder = 5;
    this.add(line, 0.075, (t) => {
      mat.opacity = (1 - t) * 0.9;
    });
  }

  muzzleSmoke(position) {
    // AAA: سحابة دخان فوهة من جسيمات متعددة تتمدد وتتلاشى
    const count = 7;
    const positions = new Float32Array(count * 3);
    const velocities = [];
    for (let i = 0; i < count; i++) {
      positions[i * 3] = position.x + rand(-0.05, 0.05);
      positions[i * 3 + 1] = position.y + rand(-0.03, 0.08);
      positions[i * 3 + 2] = position.z + rand(-0.05, 0.05);
      velocities.push(new THREE.Vector3(rand(-0.25, 0.45), rand(0.25, 0.65), rand(-0.25, 0.25)));
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      color: 0xb9c4cb, size: 0.16, map: this.glow, transparent: true, opacity: 0.32, depthWrite: false
    });
    const pts = new THREE.Points(geo, mat);
    pts.frustumCulled = false;
    this.add(pts, 0.85, (t, dt) => {
      const arr = geo.attributes.position.array;
      for (let i = 0; i < count; i++) {
        arr[i * 3] += velocities[i].x * dt;
        arr[i * 3 + 1] += velocities[i].y * dt;
        arr[i * 3 + 2] += velocities[i].z * dt;
      }
      geo.attributes.position.needsUpdate = true;
      mat.opacity = (1 - t) * 0.32;
      mat.size = 0.16 + t * 0.55;
    });
    // وميض فوهة سريع إضافي
    const flash = new THREE.Sprite(new THREE.SpriteMaterial({
      map: this.glowWarm, color: 0xffd9a0, transparent: true, opacity: 0.9,
      depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false
    }));
    flash.position.copy(position);
    flash.scale.set(0.4, 0.4, 1);
    this.add(flash, 0.09, (t) => {
      flash.material.opacity = (1 - t) * 0.9;
      flash.scale.setScalar(0.4 + t * 0.5);
    });
  }

  impact(point, normal = null, color = 0xffc47a) {
    const flash = new THREE.Sprite(new THREE.SpriteMaterial({
      map: this.glowWarm,
      color,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      toneMapped: false
    }));
    flash.position.copy(point);
    flash.scale.set(0.32, 0.32, 1);
    this.add(flash, 0.13, (t) => {
      flash.material.opacity = 1 - t;
      flash.scale.setScalar(0.32 + t * 0.25);
    });
    this.sparks(point, color, 16, 1.3);
  }

  sparks(point, color = 0xffc47a, count = 16, spread = 1.3) {
    const positions = new Float32Array(count * 3);
    const velocities = [];
    for (let i = 0; i < count; i++) {
      positions[i * 3] = point.x;
      positions[i * 3 + 1] = point.y;
      positions[i * 3 + 2] = point.z;
      velocities.push(new THREE.Vector3(rand(-2, 2) * spread, rand(0.6, 3.2) * spread, rand(-2, 2) * spread));
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      color,
      size: 0.055,
      map: this.glow,
      transparent: true,
      opacity: 0.95,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      toneMapped: false
    });
    const pts = new THREE.Points(geo, mat);
    pts.frustumCulled = false;
    this.add(pts, 0.38, (t, dt) => {
      const arr = geo.attributes.position.array;
      for (let i = 0; i < count; i++) {
        velocities[i].y -= 9.5 * dt;
        arr[i * 3] += velocities[i].x * dt;
        arr[i * 3 + 1] += velocities[i].y * dt;
        arr[i * 3 + 2] += velocities[i].z * dt;
      }
      geo.attributes.position.needsUpdate = true;
      mat.opacity = (1 - t) * 0.95;
    });
  }

  blood(point) {
    const count = 11;
    const positions = new Float32Array(count * 3);
    const velocities = [];
    for (let i = 0; i < count; i++) {
      positions[i * 3] = point.x;
      positions[i * 3 + 1] = point.y;
      positions[i * 3 + 2] = point.z;
      velocities.push(new THREE.Vector3(rand(-1.4, 1.4), rand(-0.2, 2.2), rand(-1.4, 1.4)));
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      color: 0x7e1017,
      size: 0.075,
      map: this.glow,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
      blending: THREE.NormalBlending
    });
    const pts = new THREE.Points(geo, mat);
    this.add(pts, 0.55, (t, dt) => {
      const arr = geo.attributes.position.array;
      for (let i = 0; i < count; i++) {
        velocities[i].y -= 10 * dt;
        arr[i * 3] += velocities[i].x * dt;
        arr[i * 3 + 1] += velocities[i].y * dt;
        arr[i * 3 + 2] += velocities[i].z * dt;
      }
      geo.attributes.position.needsUpdate = true;
      mat.opacity = (1 - t) * 0.8;
    });
  }

  ring(position, color = 0x62e9ff, radius = 2, life = 0.55) {
    const mat = new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity: 0.8,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
      toneMapped: false
    });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.025, 6, 40), mat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.copy(position);
    ring.position.y = 0.08;
    this.add(ring, life, (t) => {
      const scale = 1 + t * radius;
      ring.scale.setScalar(scale);
      mat.opacity = (1 - t) * 0.75;
    });
  }

  shockwave(position, color = 0x8f9dff, radius = 9) {
    this.ring(position, color, radius, 0.8);
    const flash = new THREE.Sprite(new THREE.SpriteMaterial({
      map: this.glow,
      color,
      transparent: true,
      opacity: 0.5,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      toneMapped: false
    }));
    flash.position.copy(position);
    flash.position.y = 1.2;
    flash.scale.set(2, 2, 1);
    this.add(flash, 0.35, (t) => {
      flash.material.opacity = (1 - t) * 0.5;
      flash.scale.setScalar(2 + t * 8);
    });
  }

  update(dt) {
    for (const item of [...this.items]) {
      item.age += dt;
      if (item.onUpdate) item.onUpdate(clamp(item.age / item.life, 0, 1), dt);
      if (item.age >= item.life) this.removeItem(item);
    }
  }
}

/* ------------------------------- الإمدادات ------------------------------- */

function spawnPickup(type, position) {
  if (!GAME.scene) return;
  const group = new THREE.Group();
  const baseY = 0.62;
  group.position.set(position.x, baseY, position.z);

  let color = 0x58e6ff;
  let label = '';
  if (type === 'ammo') { color = 0xffc46b; label = 'ذخيرة'; }
  else if (type === 'health') { color = 0x70ffb0; label = 'صحة'; }
  else if (type === 'armor') { color = 0x7ea8ff; label = 'درع'; }
  else if (type === 'shard') { color = 0x58e6ff; label = 'شظية'; }

  const halo = new THREE.Sprite(new THREE.SpriteMaterial({
    map: makeGlowTexture('rgba(255,255,255,.9)', 'rgba(0,0,0,0)'),
    color,
    transparent: true,
    opacity: 0.55,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    toneMapped: false
  }));
  halo.scale.set(0.9, 0.9, 1);
  group.add(halo);

  if (type === 'ammo') {
    const box = new THREE.Mesh(
      new THREE.BoxGeometry(0.34, 0.2, 0.22),
      new THREE.MeshStandardMaterial({ color: 0x3b3126, roughness: 0.6, metalness: 0.3 })
    );
    box.castShadow = true;
    group.add(box);
    for (let i = 0; i < 3; i++) {
      const bullet = new THREE.Mesh(
        new THREE.CylinderGeometry(0.02, 0.02, 0.1, 6),
        new THREE.MeshStandardMaterial({ color: 0xcaa45e, roughness: 0.3, metalness: 0.85 })
      );
      bullet.position.set(-0.08 + i * 0.08, 0.14, 0);
      group.add(bullet);
    }
  } else if (type === 'health') {
    const box = new THREE.Mesh(
      new THREE.BoxGeometry(0.27, 0.27, 0.18),
      new THREE.MeshStandardMaterial({ color: 0xdde2dd, roughness: 0.7 })
    );
    box.castShadow = true;
    group.add(box);
    const mat = new THREE.MeshBasicMaterial({ color: 0x2dff8e, toneMapped: false });
    const crossA = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.045, 0.02), mat);
    crossA.position.z = 0.1;
    const crossB = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.15, 0.02), mat);
    crossB.position.z = 0.1;
    group.add(crossA, crossB);
  } else if (type === 'armor') {
    const plate = new THREE.Mesh(
      new THREE.CylinderGeometry(0.2, 0.24, 0.06, 6),
      new THREE.MeshStandardMaterial({ color: 0x334a66, roughness: 0.4, metalness: 0.6 })
    );
    plate.rotation.x = Math.PI / 2;
    plate.castShadow = true;
    group.add(plate);
    const logo = new THREE.Mesh(new THREE.RingGeometry(0.06, 0.085, 6), new THREE.MeshBasicMaterial({ color, toneMapped: false, side: THREE.DoubleSide }));
    logo.position.z = 0.14;
    group.add(logo);
  } else {
    const gem = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.19, 0),
      new THREE.MeshStandardMaterial({ color: 0x123140, emissive: color, emissiveIntensity: 1.4, roughness: 0.2, metalness: 0.3 })
    );
    gem.castShadow = true;
    group.add(gem);
    const wire = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.24, 0),
      new THREE.MeshBasicMaterial({ color, wireframe: true, transparent: true, opacity: 0.5, toneMapped: false })
    );
    group.add(wire);
  }

  // حلقة أرضية
  const ringMat = new THREE.MeshBasicMaterial({
    color,
    transparent: true,
    opacity: 0.4,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
    toneMapped: false
  });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.008, 4, 28), ringMat);
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = -baseY + 0.08;
  group.add(ring);

  GAME.scene.add(group);
  GAME.pickups.push({
    type,
    label,
    group,
    color,
    baseY,
    phase: rand(0, Math.PI * 2),
    life: 70
  });
}

function updatePickups(dt, playerPos) {
  for (const pickup of [...GAME.pickups]) {
    pickup.phase += dt * 2.1;
    pickup.life -= dt;
    const g = pickup.group;
    g.position.y = pickup.baseY + Math.sin(pickup.phase) * 0.1;
    g.rotation.y += dt * 1.9;
    if (pickup.life <= 0) {
      GAME.scene.remove(g);
      const i = GAME.pickups.indexOf(pickup);
      if (i >= 0) GAME.pickups.splice(i, 1);
      continue;
    }
    const dx = g.position.x - playerPos.x;
    const dz = g.position.z - playerPos.z;
    if (dx * dx + dz * dz < 2.3 * 2.3) {
      let collected = true;
      if (pickup.type === 'ammo') {
        playerStats.ammoReserve += 18;
        toast('ذخيرة إضافية +18', 'amber');
      } else if (pickup.type === 'health') {
        const cs = charactersState[state.activeKey];
        if (cs.health >= CHARACTER_DEFS[state.activeKey].maxHealth) collected = false;
        else {
          cs.health = Math.min(CHARACTER_DEFS[state.activeKey].maxHealth, cs.health + 32);
          toast('صحة +32', 'success');
          if (GAME.hud) GAME.hud.flashHeal();
        }
      } else if (pickup.type === 'armor') {
        const cs = charactersState[state.activeKey];
        cs.armor = Math.min(100, cs.armor + 24);
        toast('درع +24', 'success');
        if (GAME.hud) GAME.hud.flashHeal();
      } else if (pickup.type === 'shard') {
        state.shards++;
        toast('شظية بيانات +1', 'success');
      }
      if (!collected) continue;
      if (GAME.audio) GAME.audio.pickup();
      if (GAME.fx) GAME.fx.ring(g.position, pickup.color, 1.2, 0.4);
      GAME.scene.remove(g);
      const i = GAME.pickups.indexOf(pickup);
      if (i >= 0) GAME.pickups.splice(i, 1);
    }
  }
}
