/* =========================================================================
   كائنات الظلام — نماذج إجرامية، ذكاء اصطناعي A*، مطاردة، سماع، هجوم
   ========================================================================= */

function makeMonsterSkinTexture(seed) {
  const rnd = mulberry32(seed);
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#202a25';
  ctx.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 1600; i++) {
    ctx.fillStyle = rnd() < 0.5
      ? `rgba(70,90,78,${rnd() * 0.09})`
      : `rgba(10,14,12,${rnd() * 0.12})`;
    ctx.fillRect(rnd() * 128, rnd() * 128, rnd() * 2 + 0.4, rnd() * 2 + 0.4);
  }
  // عروق غائرة
  for (let i = 0; i < 16; i++) {
    ctx.strokeStyle = `rgba(95,120,105,${rnd() * 0.16})`;
    ctx.lineWidth = 0.6 + rnd() * 0.9;
    ctx.beginPath();
    let x = rnd() * 128;
    let y = rnd() * 128;
    ctx.moveTo(x, y);
    for (let k = 0; k < 4; k++) {
      x += rnd() * 20 - 10;
      y += rnd() * 20 - 10;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  // بقع داكنة/جروح
  for (let i = 0; i < 9; i++) {
    const g = ctx.createRadialGradient(rnd() * 128, rnd() * 128, 0, 0, 0, 20);
    ctx.fillStyle = `rgba(45,10,12,${rnd() * 0.3})`;
    ctx.beginPath();
    ctx.arc(rnd() * 128, rnd() * 128, rnd() * 7 + 2, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.anisotropy = 2;
  return tex;
}

let MONSTER_EYE_TEXTURE = null;

class Monster {
  constructor(system, position, variant = 'stalker') {
    this.system = system;
    this.scene = system.scene;
    this.nav = system.nav;
    this.variant = variant;
    this.isBrute = variant === 'brute';
    this.isSlasher = variant === 'slasher';
    this.isBoss = this.isSlasher;
    this.scale = this.isSlasher ? 1.12 : this.isBrute ? rand(1.16, 1.28) : rand(0.94, 1.05);
    this.maxHealth = this.isSlasher ? 320 : this.isBrute ? 155 : 68;
    this.health = this.maxHealth;
    this.speed = this.isSlasher ? 2.85 : this.isBrute ? 3.15 : rand(3.75, 4.35);
    this.damage = this.isSlasher ? 31 : this.isBrute ? 24 : 13;
    this.sightRange = this.isSlasher ? 29 : this.isBrute ? 21 : 25;
    this.attackRange = this.isSlasher ? 2.75 : 2.15;
    this.attackReach = this.isSlasher ? 3.15 : 2.6;
    this.state = 'wander';
    this.dead = false;
    this.deathT = 0;
    this.stunTimer = 0;
    this.attackCd = rand(0.4, 1.2);
    this.attackAnim = 0;
    this.attackHitDone = false;
    this.lostTimer = 0;
    this.repathTimer = 0;
    this.path = [];
    this.pathIndex = 0;
    this.wanderTarget = null;
    this.wanderWait = rand(0, 3);
    this.walkPhase = rand(0, Math.PI * 2);
    this.growlTimer = rand(3, 9);
    this.flash = 0;
    this.flinch = 0;
    this.hitMeshes = [];
    this.materials = [];
    this.killedByHeadshot = false;
    this.lastKnown = new THREE.Vector3().copy(position);

    this.group = new THREE.Group();
    this.group.name = 'monster';
    this.group.position.copy(position);
    this.group.scale.setScalar(this.scale);
    this.scene.add(this.group);

    this.build();
    this.group.rotation.y = rand(0, Math.PI * 2);
  }

  build() {
    if (this.isSlasher) {
      this.buildSlasher();
      this.optimizeRig();
      return;
    }
    const skinTex = makeMonsterSkinTexture(Math.floor(rand(1, 99999)));
    const skin = new THREE.MeshStandardMaterial({
      map: skinTex,
      color: this.isBrute ? 0xb0a59e : 0x9aa79d,
      roughness: 0.84,
      metalness: 0.04,
      envMapIntensity: 0.3
    });
    const skinDark = new THREE.MeshStandardMaterial({
      color: this.isBrute ? 0x3d2c26 : 0x26332c,
      roughness: 0.92,
      metalness: 0.02
    });
    const bone = new THREE.MeshStandardMaterial({ color: 0xbfb7a0, roughness: 0.55, metalness: 0.05 });
    const mouthMat = new THREE.MeshStandardMaterial({ color: 0x19080a, roughness: 0.95 });
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0xff3224, toneMapped: false });
    this.materials.push(skin, skinDark, bone, mouthMat, eyeMat);
    this.skinMat = skin;
    this.eyeMat = eyeMat;

    // الحوض
    this.hips = new THREE.Group();
    this.hips.position.y = 0.93;
    this.group.add(this.hips);
    const pelvis = new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 10), skin);
    pelvis.scale.set(1.15, 0.7, 0.75);
    this.hips.add(pelvis);

    // الصدر المنحني
    this.chest = new THREE.Group();
    this.chest.position.y = 0.33;
    this.hips.add(this.chest);
    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.185, 0.42, 6, 14), skin);
    torso.scale.set(1.08, 1, 0.7);
    torso.position.y = 0.06;
    this.chest.add(torso);
    this.tag(torso, false, 1);

    // أضلاع/نتوءات عظمية على الظهر
    for (let i = 0; i < 3; i++) {
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.15 + i * 0.03, 5), bone);
      spike.position.set(0, 0.18 - i * 0.13, -0.14);
      spike.rotation.x = -0.7;
      this.chest.add(spike);
      this.tag(spike, false, 0.5);
    }
    const collarBone = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.025, 0.03), bone);
    collarBone.position.set(0, 0.28, 0.09);
    this.chest.add(collarBone);

    /* --------------------------------- الرأس --------------------------------- */
    this.headGroup = new THREE.Group();
    this.headGroup.position.set(0, 0.6, 0.055);
    this.chest.add(this.headGroup);

    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.055, 0.16, 8), skin);
    neck.position.y = -0.04;
    this.headGroup.add(neck);

    const skull = new THREE.Mesh(new THREE.SphereGeometry(0.125, 18, 14), skin);
    skull.scale.set(0.8, 1.18, 1.0);
    skull.position.y = 0.08;
    this.headGroup.add(skull);
    this.tag(skull, true, 2.3);

    const jaw = new THREE.Mesh(new THREE.SphereGeometry(0.082, 14, 10), skin);
    jaw.scale.set(0.88, 0.78, 0.9);
    jaw.position.set(0, -0.015, 0.035);
    this.headGroup.add(jaw);
    this.tag(jaw, true, 1.5);

    const mouth = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), mouthMat);
    mouth.scale.set(1.2, 0.7, 0.4);
    mouth.position.set(0, -0.028, 0.112);
    this.headGroup.add(mouth);

    // أسنان
    for (let i = 0; i < 4; i++) {
      const x = (i - 1.5) * 0.023;
      const toothTop = new THREE.Mesh(new THREE.ConeGeometry(0.009, 0.04, 4), bone);
      toothTop.position.set(x, 0.015, 0.134);
      toothTop.rotation.x = Math.PI;
      this.headGroup.add(toothTop);
      const toothBottom = new THREE.Mesh(new THREE.ConeGeometry(0.008, 0.033, 4), bone);
      toothBottom.position.set(x + 0.005, -0.05, 0.13);
      this.headGroup.add(toothBottom);
    }
    // أنف غائر
    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.055, 4), skinDark);
    nose.position.set(0, 0.045, 0.126);
    nose.rotation.x = 0.35;
    this.headGroup.add(nose);

    // عيون متوهجة
    if (!MONSTER_EYE_TEXTURE) {
      MONSTER_EYE_TEXTURE = makeGlowTexture('rgba(255,70,50,1)', 'rgba(255,0,0,0)');
    }
    for (const side of [-1, 1]) {
      const socket = new THREE.Mesh(new THREE.SphereGeometry(0.027, 10, 8), mouthMat);
      socket.scale.set(1.1, 0.9, 0.6);
      socket.position.set(side * 0.043, 0.095, 0.104);
      this.headGroup.add(socket);
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.013, 8, 6), eyeMat);
      eye.scale.set(1.2, 0.9, 0.5);
      eye.position.set(side * 0.043, 0.095, 0.115);
      this.headGroup.add(eye);
      const glow = new THREE.Sprite(new THREE.SpriteMaterial({
        map: MONSTER_EYE_TEXTURE,
        color: 0xff3a24,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        toneMapped: false
      }));
      glow.position.set(side * 0.043, 0.095, 0.13);
      glow.scale.set(0.13, 0.13, 1);
      this.headGroup.add(glow);
    }

    /* --------------------------------- الذراعان --------------------------------- */
    this.arms = {};
    for (const side of [-1, 1]) {
      const name = side < 0 ? 'R' : 'L';
      const shoulder = new THREE.Group();
      shoulder.position.set(side * 0.275, 0.22, 0);
      this.chest.add(shoulder);
      const shoulderBall = new THREE.Mesh(new THREE.SphereGeometry(0.062, 8, 6), skin);
      shoulder.add(shoulderBall);
      const upper = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.34, 4, 8), skin);
      upper.position.y = -0.22;
      shoulder.add(upper);
      this.tag(upper, false, 0.55);
      const elbow = new THREE.Group();
      elbow.position.y = -0.44;
      shoulder.add(elbow);
      const forearm = new THREE.Mesh(new THREE.CapsuleGeometry(0.036, 0.33, 4, 8), skin);
      forearm.position.y = -0.19;
      elbow.add(forearm);
      this.tag(forearm, false, 0.55);
      const wristSpike = new THREE.Mesh(new THREE.ConeGeometry(0.02, 0.11, 4), bone);
      wristSpike.position.set(side * 0.02, -0.08, 0);
      wristSpike.rotation.z = side * 0.4;
      elbow.add(wristSpike);
      for (let c = 0; c < 3; c++) {
        const claw = new THREE.Mesh(new THREE.ConeGeometry(0.008, 0.11 + c * 0.02, 4), bone);
        claw.position.set(side * (c - 1) * 0.018, -0.38, 0.025);
        claw.rotation.x = -0.25;
        elbow.add(claw);
      }
      this.arms[name] = { shoulder, elbow };
    }

    /* --------------------------------- الساقان --------------------------------- */
    this.legs = {};
    for (const side of [-1, 1]) {
      const name = side < 0 ? 'R' : 'L';
      const hip = new THREE.Group();
      hip.position.set(side * 0.115, -0.02, 0);
      this.hips.add(hip);
      const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.065, 0.3, 4, 8), skin);
      thigh.position.y = -0.2;
      hip.add(thigh);
      this.tag(thigh, false, 0.5);
      const knee = new THREE.Group();
      knee.position.y = -0.43;
      hip.add(knee);
      const shin = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.31, 4, 8), skin);
      shin.position.y = -0.18;
      knee.add(shin);
      this.tag(shin, false, 0.5);
      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.07, 0.24), skinDark);
      foot.position.set(0, -0.41, 0.07);
      knee.add(foot);
      this.legs[name] = { hip, knee };
    }

    this.group.traverse((o) => {
      if (o.isMesh) {
        o.castShadow = SETTINGS.quality !== 'low';
        o.receiveShadow = true;
      }
    });
    this.optimizeRig();
  }

  optimizeRig() {
    const arms = this.arms;
    const legs = this.legs;
    mergeRigidMeshes(this.hips, new Set([this.chest, legs.R.hip, legs.L.hip]));
    mergeRigidMeshes(this.chest, new Set([this.headGroup, arms.R.shoulder, arms.L.shoulder]));
    mergeRigidMeshes(this.headGroup);
    for (const name of ['R', 'L']) {
      mergeRigidMeshes(arms[name].shoulder, new Set([arms[name].elbow]));
      mergeRigidMeshes(arms[name].elbow);
      mergeRigidMeshes(legs[name].hip, new Set([legs[name].knee]));
      mergeRigidMeshes(legs[name].knee);
    }
  }

  tag(mesh, head = false, multiplier = 1) {
    mesh.userData.monster = this;
    mesh.userData.head = head;
    mesh.userData.damageMultiplier = multiplier;
    this.hitMeshes.push(mesh);
  }

  canSee(playerPos, crouching) {
    if (this.dead || this.stunTimer > 0) return false;
    const dist = this.group.position.distanceTo(playerPos);
    if (dist > this.sightRange * (crouching ? 0.55 : 1) * (playerStats.flashlight ? 1.22 : 1)) return false;
    if (!this.nav.lineOfSight(this.group.position, playerPos)) return false;
    if (dist < 4.5) return true;
    const facing = new THREE.Vector3(Math.sin(this.group.rotation.y), 0, Math.cos(this.group.rotation.y));
    const toPlayer = new THREE.Vector3().subVectors(playerPos, this.group.position);
    toPlayer.y = 0;
    toPlayer.normalize();
    return facing.dot(toPlayer) > 0.18;
  }

  alert(position) {
    if (this.dead) return;
    this.lastKnown.copy(position);
    this.state = 'chase';
    this.lostTimer = 0;
    this.repathTimer = 0;
  }

  stun(duration) {
    if (this.dead) return;
    this.stunTimer = Math.max(this.stunTimer, duration);
    this.state = 'stunned';
    this.path = [];
  }

  hit(damage, headshot = false, hitPoint = null) {
    if (this.dead) return false;
    this.health -= damage;
    this.flash = 1;
    this.flinch = Math.max(this.flinch, this.isSlasher ? 0.1 : headshot ? 0.42 : 0.24);
    this.state = 'chase';
    if (!headshot) this.lastKnown.copy(GAME.player ? GAME.player.position : this.group.position);
    if (GAME.fx && hitPoint) GAME.fx.blood(hitPoint);
    if (this.health <= 0) {
      this.die(headshot);
      return true;
    }
    if (GAME.audio) GAME.audio.monsterHit(headshot);
    this.alert(GAME.player ? GAME.player.position : this.group.position);
    return false;
  }

  die(headshot = false) {
    if (this.dead) return;
    this.dead = true;
    this.killedByHeadshot = headshot;
    this.state = 'dead';
    this.deathT = 0;
    this.path = [];
    if (GAME.audio) GAME.audio.monsterDeath();
    if (chance(0.32)) {
      const type = chance(0.55) ? 'ammo' : chance(0.5) ? 'health' : 'armor';
      if (typeof spawnPickup === 'function') spawnPickup(type, this.group.position.clone());
    }
    this.system.onKill(this);
  }

  update(dt, time, playerPos, crouching) {
    if (this.dead) {
      this.deathT += dt;
      const fall = clamp(this.deathT / 0.75, 0, 1);
      this.group.rotation.x = fall * Math.PI * 0.5;
      if (this.deathT > 2.4) {
        this.group.position.y -= dt * 0.14;
        this.group.traverse((o) => {
          if (o.isMesh && o.material && o.material.transparent === false) {
            // تلاشي بطيء بدون تعقيد المواد
            o.material.opacity = Math.max(0, 1 - (this.deathT - 2.4) * 0.3);
            o.material.transparent = true;
          }
        });
      }
      if (this.deathT > 5.2) this.system.removeMonster(this);
      return;
    }

    if (this.flash > 0) {
      this.flash = Math.max(0, this.flash - dt * 9);
      // وميض دافئ خافت بدل الأحمر الصريح حتى يبدو الاصطدام واقعياً
      this.skinMat.emissive.setRGB(this.flash * 0.26, this.flash * 0.17, this.flash * 0.12);
      if (this.flash === 0) this.skinMat.emissive.setRGB(0, 0, 0);
    }
    if (this.flinch > 0) this.flinch = Math.max(0, this.flinch - dt);

    this.attackCd -= dt;
    if (this.attackAnim > 0) {
      this.attackAnim -= dt;
      if (!this.attackHitDone && this.attackAnim < 0.3) {
        this.attackHitDone = true;
        const dist = this.group.position.distanceTo(playerPos);
        if (dist < this.attackReach && typeof damagePlayer === 'function') {
          damagePlayer(this.damage, this.group.position);
          if (GAME.audio) GAME.audio.monsterScream(0, 0.2);
        }
      }
    }

    if (this.stunTimer > 0) {
      this.stunTimer -= dt;
      this.group.rotation.z = Math.sin(time * 22) * 0.11;
      this.group.rotation.x = Math.sin(time * 17) * 0.05;
      if (this.stunTimer <= 0) {
        this.state = 'search';
        this.group.rotation.z = 0;
        this.group.rotation.x = 0;
        this.lostTimer = 0;
      }
      this.animate(dt, time, 0);
      return;
    }
    this.group.rotation.z *= 0.9;
    this.group.rotation.x *= 0.9;

    const dist = this.group.position.distanceTo(playerPos);
    const sees = this.canSee(playerPos, crouching);

    if (sees) {
      if (this.state !== 'chase' && GAME.audio && dist < 18 && chance(0.35)) {
        const pan = this.panToPlayer(playerPos);
        GAME.audio.monsterGrowl(pan, 0.8);
      }
      this.state = 'chase';
      this.lastKnown.copy(playerPos);
      this.lostTimer = 0;
    } else if (this.state === 'chase') {
      this.lostTimer += dt;
      if (this.lostTimer > 5.5) {
        this.state = 'search';
        this.lostTimer = 0;
      }
    }

    let speed = 0;
    let target = null;
    if (this.state === 'chase') {
      target = playerPos;
      speed = this.speed * (GAME.focusActive ? 0.42 : 1);
    } else if (this.state === 'search') {
      target = this.lastKnown;
      speed = this.speed * 0.55;
      if (this.group.position.distanceTo(this.lastKnown) < 2.2) {
        this.wanderWait -= dt;
        if (this.wanderWait <= 0) {
          this.state = 'wander';
          this.wanderWait = rand(1, 3);
          this.wanderTarget = null;
        }
      }
    } else if (this.state === 'wander') {
      if (!this.wanderTarget || this.wanderTarget.distanceToSquared(this.group.position) < 1.6) {
        this.wanderWait -= dt;
        if (this.wanderWait <= 0) {
          this.wanderTarget = this.nav.randomWalkableNear(this.group.position, 5, 16);
          this.wanderWait = rand(2.5, 6);
          this.repathTimer = 0;
        }
      }
      target = this.wanderTarget;
      speed = 1.1;
    }
    if (this.flinch > 0) speed *= 0.3;

    if (target && speed > 0) {
      this.repathTimer -= dt;
      if (this.repathTimer <= 0) {
        this.path = this.nav.findPath(this.group.position, target);
        this.pathIndex = 0;
        this.repathTimer = this.state === 'chase' ? rand(0.45, 0.8) : rand(1.2, 2.2);
      }

      let direction = null;
      if (this.nav.lineOfSight(this.group.position, target) && dist < 8) {
        direction = new THREE.Vector3(target.x - this.group.position.x, 0, target.z - this.group.position.z);
      } else if (this.path.length) {
        while (this.pathIndex < this.path.length - 1) {
          const wp = this.path[this.pathIndex];
          if (Math.hypot(wp.x - this.group.position.x, wp.z - this.group.position.z) < 0.55) this.pathIndex++;
          else break;
        }
        const wp = this.path[Math.min(this.pathIndex, this.path.length - 1)];
        direction = new THREE.Vector3(wp.x - this.group.position.x, 0, wp.z - this.group.position.z);
      }

      if (direction && direction.lengthSq() > 0.0004) {
        direction.normalize();
        // تنافر بسيط بين الوحوش
        const separation = this.system.separation(this);
        direction.addScaledVector(separation, 0.65).normalize();
        this.group.position.x += direction.x * speed * dt;
        this.group.position.z += direction.z * speed * dt;
        const targetRot = Math.atan2(direction.x, direction.z);
        this.group.rotation.y = dampAngle(this.group.rotation.y, targetRot, 6, dt);
      }
    }

    // هجوم
    if (this.state === 'chase' && dist < this.attackRange && this.attackCd <= 0 && this.flinch <= 0) {
      this.attackCd = this.isSlasher ? 1.55 : this.isBrute ? 1.9 : 1.45;
      this.attackAnim = 0.55;
      this.attackHitDone = false;
      if (GAME.audio) GAME.audio.monsterScream(this.panToPlayer(playerPos), 0.35);
    }

    this.animate(dt, time, speed);

    // زئير محيطي
    this.growlTimer -= dt;
    if (this.growlTimer <= 0) {
      this.growlTimer = rand(4, 11);
      if (dist < 34 && GAME.audio) {
        GAME.audio.monsterGrowl(this.panToPlayer(playerPos), 1 - clamp(dist / 34, 0, 1));
      }
    }
  }

  panToPlayer(playerPos) {
    if (!GAME.camera) return 0;
    const offset = new THREE.Vector3().subVectors(this.group.position, playerPos);
    const right = new THREE.Vector3().setFromMatrixColumn(GAME.camera.matrixWorld, 0);
    return clamp(offset.dot(right) / 22, -1, 1);
  }

  animate(dt, time, speed) {
    if (this.isSlasher) {
      this.animateSlasher(dt, time, speed);
      return;
    }
    this.walkPhase += dt * (speed > 0.1 ? 2.1 + speed * 1.4 : 0.5);
    const s = Math.sin(this.walkPhase);
    const amp = speed > 0.1 ? clamp(speed / 4.2, 0.3, 1.2) : 0.12;

    const chase = this.state === 'chase';
    const attackProgress = this.attackAnim > 0 ? 1 - this.attackAnim / 0.55 : 0;

    for (const name of ['R', 'L']) {
      const dir = name === 'R' ? 1 : -1;
      const leg = this.legs[name];
      leg.hip.rotation.x = s * dir * 0.52 * amp;
      leg.knee.rotation.x = Math.max(0, -s * dir) * 0.9 * amp + 0.08;
      const arm = this.arms[name];
      if (this.attackAnim > 0) {
        const swipe = Math.sin(attackProgress * Math.PI);
        arm.shoulder.rotation.x = -1.4 * swipe - 0.2;
        arm.shoulder.rotation.z = dir * (0.15 + 0.5 * swipe);
        arm.elbow.rotation.x = -0.4 - swipe * 0.7;
      } else {
        arm.shoulder.rotation.x = -s * dir * 0.45 * amp - (chase ? 0.55 : 0.1);
        arm.shoulder.rotation.z = dir * (0.08 + (chase ? 0.2 : 0.02));
        arm.elbow.rotation.x = -0.25 - (chase ? 0.45 : 0.1) + Math.sin(time * 1.3 + dir) * 0.05;
      }
    }

    this.chest.rotation.x = 0.16 + (chase ? 0.24 : 0.05) - this.flinch * 0.8 + Math.sin(this.walkPhase * 2) * 0.02;
    this.chest.rotation.z = Math.sin(this.walkPhase) * 0.06 * amp;
    this.chest.rotation.y = Math.sin(this.walkPhase) * 0.07 * amp;
    this.headGroup.rotation.x = -0.2 + (chase ? -0.1 : 0) + Math.sin(time * 0.8) * 0.04;
    this.headGroup.rotation.y = Math.sin(time * 0.55) * 0.12;
    this.hips.position.y = 0.93 + Math.abs(Math.cos(this.walkPhase)) * 0.035 * amp;
    this.eyeMat.color.setHSL(0.01, 1, 0.42 + Math.sin(time * 4.2) * 0.1);
  }

  dispose() {
    this.scene.remove(this.group);
    this.group.traverse((o) => {
      if (o.isMesh && o.geometry) o.geometry.dispose();
    });
    for (const m of this.materials) m.dispose();
    this.hitMeshes.length = 0;
  }
}

class MonsterSystem {
  constructor(scene, nav) {
    this.scene = scene;
    this.nav = nav;
    this.list = [];
    this.spawnCount = 0;
    this.totalKills = 0;
    this.GAME = null;
    GAME.monsters = this.list;
  }

  get aliveCount() {
    let n = 0;
    for (const m of this.list) if (!m.dead) n++;
    return n;
  }

  spawn(position, variant = null) {
    const cap = variant === 'slasher' ? MAX_MONSTERS + 4 : MAX_MONSTERS + 2;
    if (this.list.length >= cap) return null;
    const type = variant || (this.spawnCount > 6 && chance(0.22) ? 'brute' : 'stalker');
    const monster = new Monster(this, position, type);
    this.list.push(monster);
    this.spawnCount++;
    return monster;
  }

  spawnAtSafeDistance(playerPos, minDist = 38, maxDist = 90) {
    let pos = null;
    for (let i = 0; i < 26; i++) {
      const candidate = this.nav.randomWalkableInBounds(8);
      const dist = Math.hypot(candidate.x - playerPos.x, candidate.z - playerPos.z);
      if (dist > minDist && dist < maxDist) { pos = candidate; break; }
    }
    if (!pos) pos = this.nav.randomWalkableNear(playerPos, minDist, maxDist);
    return this.spawn(pos);
  }

  populate(playerPos, count = 4) {
    for (let i = 0; i < count; i++) this.spawnAtSafeDistance(playerPos, 32, 105);
  }

  alertAt(position, radius = 42, spawnIfNeeded = true) {
    let any = false;
    for (const m of this.list) {
      if (m.dead) continue;
      const dist = m.group.position.distanceTo(position);
      if (dist <= radius) {
        m.alert(position);
        any = true;
      }
    }
    if (!any && spawnIfNeeded && this.aliveCount < MAX_MONSTERS - 1) {
      const spawnPos = this.nav.randomWalkableNear(position, 15, 25);
      this.spawn(spawnPos);
      const last = this.list[this.list.length - 1];
      if (last) last.alert(position);
    } else if (spawnIfNeeded && this.aliveCount < MAX_MONSTERS - 2 && chance(0.15)) {
      this.spawnAtSafeDistance(position, 18, 38);
    }
    return any;
  }

  stunAll(position, radius, duration) {
    for (const m of this.list) {
      if (m.dead) continue;
      if (m.group.position.distanceTo(position) <= radius) m.stun(duration);
    }
  }

  separation(monster) {
    const result = new THREE.Vector3();
    for (const other of this.list) {
      if (other === monster || other.dead) continue;
      const dx = monster.group.position.x - other.group.position.x;
      const dz = monster.group.position.z - other.group.position.z;
      const d2 = dx * dx + dz * dz;
      if (d2 > 0.001 && d2 < 4.4) {
        const inv = 1 / Math.sqrt(d2);
        result.x += dx * inv * (1 - d2 / 4.4);
        result.z += dz * inv * (1 - d2 / 4.4);
      }
    }
    return result;
  }

  nearestDistance(position) {
    let nearest = 999;
    for (const m of this.list) {
      if (m.dead) continue;
      const d = m.group.position.distanceTo(position);
      if (d < nearest) nearest = d;
    }
    return nearest;
  }

  onKill(monster) {
    this.totalKills++;
    state.kills++;
    if (GAME.chapters) GAME.chapters.notifyKill(monster);
    const points = monster.isSlasher ? 350 : monster.isBrute ? 120 : 55;
    state.points += points;
    if (GAME.hud) GAME.hud.showHitmarker(true);
    if (GAME.fx) GAME.fx.ring(monster.group.position, monster.isSlasher ? 0xffa04a : 0xff2f48, monster.isSlasher ? 3.2 : 1.6, 0.5);
    if (monster.isSlasher) {
      toast('سقط جلاد فيلا 13! +' + points + ' نقطة', 'success');
      if (typeof spawnPickup === 'function') {
        spawnPickup('health', monster.group.position.clone().add(new THREE.Vector3(0.8, 0, 0.6)));
        spawnPickup('ammo', monster.group.position.clone().add(new THREE.Vector3(-0.8, 0, 0.6)));
      }
    } else {
      toast(monster.killedByHeadshot ? 'إصابة رأس! +' + points + ' نقطة' : 'تم القضاء على الكائن +' + points + ' نقطة', 'success');
    }
    if (GAME.audio) GAME.audio.pickup();
  }

  removeMonster(monster) {
    const idx = this.list.indexOf(monster);
    if (idx >= 0) this.list.splice(idx, 1);
    monster.dispose();
  }

  update(dt, time, playerPos, crouching) {
    const maxVisibleSq = 70 * 70;
    for (const m of [...this.list]) {
      m.group.visible = m.group.position.distanceToSquared(playerPos) < maxVisibleSq;
      m.update(dt, time, playerPos, crouching);
    }
  }
}
