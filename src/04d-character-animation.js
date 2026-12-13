/* =========================================================================
   حركة الشخصية — مشي، جري، تصويب، انخفاض، تعبئة، وميض، مهارة، صورة بروفايل
   ========================================================================= */

Character.prototype.update = function (dt, time) {
  const m = this.motion || {};
  const speed = m.speed || 0;
  const maxSpeed = m.maxSpeed || this.def.runSpeed;
  const moving = !!m.moving && speed > 0.2;
  const aiming = !!m.aiming;
  const crouching = !!m.crouching;
  const grounded = m.grounded !== false;
  const speedNorm = clamp(speed / Math.max(1, maxSpeed), 0, 1.35);
  const runNorm = clamp((speed - this.def.walkSpeed * 0.9) / Math.max(1, this.def.runSpeed - this.def.walkSpeed * 0.9), 0, 1);

  this.idleTime += dt;
  this.aimBlend = damp(this.aimBlend, aiming ? 1 : 0, 11, dt);
  this.crouchBlend = damp(this.crouchBlend, crouching ? 1 : 0, 10, dt);
  this.abilityBlend = damp(this.abilityBlend, m.abilityActive ? 1 : 0, 5, dt);
  this.walkPhase += dt * (moving ? 2.0 + speed * 1.15 : 0);
  this.lastSpeed = speed;

  const sin = Math.sin(this.walkPhase);
  const cos = Math.cos(this.walkPhase);
  const landing = grounded ? 0 : 1;
  const crouch = this.crouchBlend;
  const aim = this.aimBlend;
  const breath = Math.sin(this.idleTime * 1.45);

  /* ------------------------------- الحوض والساقان ------------------------------- */
  const stride = moving ? (0.24 + Math.min(1.15, speedNorm) * 0.62) * (1 - aim * 0.35) : 0;
  const bendAmp = moving ? (0.34 + Math.min(1.2, speedNorm) * 0.55) : 0;
  const hipBob = moving ? Math.abs(cos) * (0.012 + runNorm * 0.033) : 0;

  this.hips.position.y = this.hipsBaseY - crouch * 0.25 + hipBob - landing * 0.03;
  this.hips.rotation.y = moving ? sin * 0.055 * (0.4 + speedNorm) : 0;
  this.hips.rotation.z = moving ? cos * 0.015 * speedNorm : 0;

  for (const name of ['R', 'L']) {
    const leg = this.legs[name];
    const dir = name === 'R' ? 1 : -1;
    const legSin = sin * dir;
    const hipSwing = -legSin * stride;
    const kneeFlex = Math.max(0, -legSin) * bendAmp;

    leg.hip.rotation.x = hipSwing - crouch * 0.85 + aim * 0.03;
    leg.hip.rotation.z = dir * (crouch * 0.08 + 0.015);
    leg.knee.rotation.x = kneeFlex + crouch * 1.58 + Math.max(0, legSin) * 0.16;
    leg.ankle.rotation.x = -(hipSwing + kneeFlex) * (0.58 + crouch * 0.42) - crouch * 0.06;

    // دعم القدم على الأرض أثناء الثبات
    if (!moving) {
      leg.hip.rotation.x += Math.sin(this.idleTime * 1.2 + (name === 'R' ? 0 : 1.7)) * 0.008;
      leg.knee.rotation.x += Math.max(0, Math.sin(this.idleTime * 1.3 + (name === 'R' ? 1 : 0.4))) * 0.014;
    }
  }

  /* --------------------------------- الجذع --------------------------------- */
  const lean = 0.02 + speedNorm * 0.075 + crouch * 0.30 + aim * 0.03 + this.hurtFlash * 0.18;
  this.spine.rotation.x = lean * 0.42 + breath * 0.006;
  this.spine.rotation.z = moving ? -sin * 0.018 * speedNorm : 0;
  this.chest.rotation.x = lean * 0.58 + breath * 0.012 + this.recoil * 0.018;
  this.chest.rotation.z = moving ? sin * 0.035 * speedNorm : 0;
  this.chest.rotation.y = (moving ? -sin * 0.08 * (0.4 + speedNorm) : 0) + aim * 0.06;
  this.headGroup.rotation.y = -(this.chest.rotation.y * 0.7) + (aiming ? 0 : Math.sin(this.idleTime * 0.37) * 0.05);
  this.headGroup.rotation.x = -this.chest.rotation.x * 0.55 - this.recoil * 0.05;
  this.headGroup.rotation.z = aim * 0.03;

  /* --------------------------------- الذراعان --------------------------------- */
  const armSwing = moving ? sin * (0.24 + speedNorm * 0.42) : 0;
  const elbowWalk = -(0.13 + Math.min(1, speedNorm) * 0.62);
  const ability = this.abilityBlend;

  for (const name of ['R', 'L']) {
    const arm = this.arms[name];
    const dir = name === 'R' ? -1 : 1;
    arm.shoulder.rotation.x = armSwing * dir * -1 + breath * 0.012;
    arm.shoulder.rotation.z = dir * (0.055 + crouch * 0.04);
    arm.shoulder.rotation.y = 0;
    arm.elbow.rotation.x = elbowWalk + breath * 0.01;
    arm.elbow.rotation.z = 0;
    arm.wrist.rotation.x = 0.02;
    arm.wrist.rotation.z = 0;
    arm.wrist.rotation.y = 0;
  }

  // التصويب
  if (aim > 0.001) {
    const ra = this.arms.R;
    const la = this.arms.L;
    ra.shoulder.rotation.x = lerp(ra.shoulder.rotation.x, -1.4, aim);
    ra.shoulder.rotation.z = lerp(ra.shoulder.rotation.z, 0.09, aim);
    ra.shoulder.rotation.y = lerp(ra.shoulder.rotation.y, 0.03, aim);
    ra.elbow.rotation.x = lerp(ra.elbow.rotation.x, -0.07, aim);
    ra.elbow.rotation.z = lerp(ra.elbow.rotation.z, 0.01, aim);
    ra.wrist.rotation.x = lerp(ra.wrist.rotation.x, 0, aim);

    la.shoulder.rotation.x = lerp(la.shoulder.rotation.x, -1.45, aim);
    la.shoulder.rotation.z = lerp(la.shoulder.rotation.z, -0.52, aim);
    la.shoulder.rotation.y = lerp(la.shoulder.rotation.y, 0.10, aim);
    la.elbow.rotation.x = lerp(la.elbow.rotation.x, -0.10, aim);
    la.elbow.rotation.z = lerp(la.elbow.rotation.z, 0.0, aim);
    la.wrist.rotation.z = lerp(la.wrist.rotation.z, -0.25, aim);
  }

  // تعبئة الذخيرة
  const reloadWave = m.reloading ? Math.sin(clamp(m.reloadProgress ?? 0, 0, 1) * Math.PI) : 0;
  if (reloadWave > 0.001) {
    const ra = this.arms.R;
    const la = this.arms.L;
    ra.shoulder.rotation.x = lerp(ra.shoulder.rotation.x, -0.42, reloadWave);
    ra.shoulder.rotation.z = lerp(ra.shoulder.rotation.z, 0.28, reloadWave);
    ra.elbow.rotation.x = lerp(ra.elbow.rotation.x, -0.22, reloadWave);
    ra.elbow.rotation.z = lerp(ra.elbow.rotation.z, 0.18, reloadWave);
    ra.wrist.rotation.z = lerp(ra.wrist.rotation.z, 0.35, reloadWave);

    la.shoulder.rotation.x = lerp(la.shoulder.rotation.x, -0.72, reloadWave);
    la.shoulder.rotation.z = lerp(la.shoulder.rotation.z, -0.5, reloadWave);
    la.elbow.rotation.x = lerp(la.elbow.rotation.x, -1.35, reloadWave);
    la.elbow.rotation.z = lerp(la.elbow.rotation.z, -0.2, reloadWave);
    la.wrist.rotation.x = lerp(la.wrist.rotation.x, -0.4, reloadWave);
    this.chest.rotation.x += reloadWave * 0.07;
    this.headGroup.rotation.x += reloadWave * 0.13;
    this.gun.rotation.x = Math.PI / 2 + reloadWave * 0.34;
    this.gun.rotation.z = reloadWave * 0.25;
  } else {
    this.gun.rotation.x = Math.PI / 2;
    this.gun.rotation.z = 0;
  }

  // مهارة البطل
  if (ability > 0.001) {
    this.arms.R.shoulder.rotation.z += -0.4 * ability;
    this.arms.L.shoulder.rotation.z += 0.4 * ability;
    this.arms.R.shoulder.rotation.x += -0.18 * ability;
    this.arms.L.shoulder.rotation.x += -0.18 * ability;
    this.chest.rotation.x -= 0.07 * ability;
  }

  // الارتداد
  this.recoil = Math.max(0, this.recoil - dt * 7.5);
  this.weaponKick = Math.max(0, this.weaponKick - dt * 9);
  if (this.recoil > 0.001) {
    this.arms.R.shoulder.rotation.x -= this.recoil * 0.17;
    this.arms.L.shoulder.rotation.x -= this.recoil * 0.07;
    this.chest.rotation.x += this.recoil * 0.02;
    this.headGroup.rotation.x -= this.recoil * 0.03;
  }

  /* -------------------------------- الوميض/الكشاف -------------------------------- */
  if (this.muzzleTimer > 0) {
    this.muzzleTimer -= dt;
    const f = rand(0.75, 1.15);
    this.muzzleFlashObjects.forEach((o, i) => {
      o.visible = true;
      if (i === 0) {
        const s = 0.26 + f * 0.16;
        o.scale.set(s, s, 1);
        o.material.opacity = 0.85;
      } else {
        o.material.opacity = 0.5 + f * 0.35;
      }
    });
    if (this.muzzleLight) {
      this.muzzleLight.visible = true;
      this.muzzleLight.intensity = 55 * f;
    }
  } else {
    this.muzzleFlashObjects.forEach((o) => { o.visible = false; });
    if (this.muzzleLight) this.muzzleLight.visible = false;
  }

  if (this.spotlight) {
    this.spotlight.visible = this.isActive && playerStats.flashlight;
    if (this.spotlight.visible) {
      this.spotlight.intensity = 85 + Math.sin(time * 31.7) * 5 + Math.sin(time * 7.1) * 3;
    }
  }

  /* --------------------------------- الوميض الحيوي --------------------------------- */
  this.hurtFlash = Math.max(0, this.hurtFlash - dt * 3.4);
  const emissive = this.hurtFlash * 0.9;
  if (this.mats.skin.emissive) {
    this.mats.skin.emissive.setRGB(emissive * 0.55, emissive * 0.02, emissive * 0.02);
    this.mats.skin.emissiveIntensity = 1;
    this.mats.skinDark.emissive.setRGB(emissive * 0.4, 0.0, 0.0);
  }

  /* --------------------------------- الرمش --------------------------------- */
  this.blinkTimer -= dt;
  if (this.blinkTimer <= 0) {
    this.blinkTimer = rand(2.4, 6.2);
    this.blinkHold = 0.11;
  }
  if (this.blinkHold > 0) {
    this.blinkHold -= dt;
    this.blinkValue = 0.08;
  } else {
    this.blinkValue = damp(this.blinkValue, 1, 18, dt);
  }
  for (const eye of this.eyeGroups) {
    eye.scale.y = this.blinkValue;
  }

  /* --------------------------------- الهالة --------------------------------- */
  if (this.aura) {
    const showAura = this.abilityBlend > 0.02;
    this.aura.visible = showAura;
    if (showAura) {
      this.aura.rotation.y += dt * (this.key === 'female' ? 2.4 : 1.2);
      const pulse = 1 + Math.sin(time * 5.2) * 0.07;
      this.aura.scale.setScalar(pulse);
      this.abilityLight.intensity = this.abilityBlend * (52 + Math.sin(time * 6) * 12);
      const opacity = 0.35 + this.abilityBlend * 0.28;
      this.auraRing.material.opacity = opacity;
      this.auraRing2.material.opacity = opacity * 0.65;
      this.auraGlow.material.opacity = 0.22 + this.abilityBlend * 0.22;
    }
  }

  /* --------------------------------- خطوات --------------------------------- */
  if (this.isActive && moving && grounded && state.phase === 'playing') {
    this.footstepDistance += speed * dt;
    const threshold = crouching ? 2.75 : speed > 5.4 ? 1.75 : 2.35;
    if (this.footstepDistance > threshold) {
      this.footstepDistance = 0;
      if (GAME.audio) GAME.audio.footstep(speed > 5.4, 0);
    }
  } else {
    this.footstepDistance = Math.min(this.footstepDistance, 0.5);
  }
};

/* صورة بروفايل واقعية مشتقة من نموذج الشخصية نفسه */
Character.prototype.capturePortrait = function (width = 360, height = 460, yaw = 0, fullBody = false) {
  try {
    if (!GAME.portraitRenderer) {
      GAME.portraitRenderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        preserveDrawingBuffer: true,
        powerPreference: 'low-power'
      });
      GAME.portraitRenderer.setPixelRatio(1);
      GAME.portraitRenderer.outputColorSpace = THREE.SRGBColorSpace;
      GAME.portraitRenderer.toneMapping = THREE.ACESFilmicToneMapping;
      GAME.portraitRenderer.toneMappingExposure = 1.18;
      GAME.portraitRenderer.setClearColor(0x000000, 0);
    }
    const renderer = GAME.portraitRenderer;
    renderer.setSize(width, height, false);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, width / height, 0.05, 12);
    if (fullBody) {
      camera.position.set(0.08, 1.12, 3.15);
      camera.lookAt(0, 0.94, 0.02);
    } else {
      camera.position.set(0.06, 1.63, 1.6);
      camera.lookAt(0, 1.47, 0.02);
    }

    const hemi = new THREE.HemisphereLight(0x9fc4e8, 0x120a08, 0.9);
    scene.add(hemi);
    const key = new THREE.DirectionalLight(0xffdfc2, 3.1);
    key.position.set(1.4, 2.4, 2.2);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0x62d9ff, 2.6);
    rim.position.set(-1.6, 1.8, -1.6);
    scene.add(rim);
    const fill = new THREE.DirectionalLight(0x8faec7, 0.8);
    fill.position.set(-0.8, 1.2, 2.4);
    scene.add(fill);

    const clone = this.root.clone(true);
    clone.visible = true;
    clone.position.set(0, 0, 0);
    clone.rotation.set(0, yaw, 0);
    clone.scale.setScalar(this.baseScale);
    clone.traverse((o) => {
      if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; }
      if (o.isSprite) o.visible = false;
    });
    scene.add(clone);

    renderer.render(scene, camera);
    const url = renderer.domElement.toDataURL('image/png');

    scene.remove(clone);
    return url;
  } catch (err) {
    console.warn('[SHADOWS] portrait failed', err);
    return '';
  }
};
