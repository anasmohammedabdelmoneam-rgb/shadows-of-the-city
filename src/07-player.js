/* =========================================================================
   تحكم اللاعب — فيزياء، كاميرا كتف، تصويب، ذخيرة، تفاعل، مهارات، تبديل
   ========================================================================= */

function damagePlayer(amount, source) {
  if (state.phase !== 'playing' || state.gameOver) return;
  const key = state.activeKey;
  const cs = charactersState[key];
  if (cs.dead) return;
  const def = CHARACTER_DEFS[key];
  let dmg = amount;
  if (key === 'female' && cs.abilityActiveUntil > GAME.time) dmg *= 0.45;
  if (cs.armor > 0) {
    const absorbed = Math.min(cs.armor, dmg * 0.68);
    cs.armor -= absorbed;
    dmg -= absorbed;
  }
  cs.health = Math.max(0, cs.health - dmg);
  if (GAME.activeCharacter) GAME.activeCharacter.hurt();
  if (GAME.hud) GAME.hud.flashDamage();
  if (GAME.audio) GAME.audio.hurt();
  if (GAME.player) {
    GAME.player.addShake(0.5 + Math.min(0.7, dmg * 0.03));
    GAME.player.lastDamageAt = GAME.time;
  }
  if (cs.health <= 0) {
    cs.dead = true;
    cs.health = 0;
    if (GAME.audio) GAME.audio.monsterScream(0, 0.35);
    const otherKey = key === 'male' ? 'female' : 'male';
    const other = charactersState[otherKey];
    if (!other.dead) {
      toast(key === 'male' ? 'سقط جيسون! أكمل كلوسيا' : 'سقطت لوسيا! أكمل جيسون', 'danger');
      if (GAME.player) GAME.player.switchCharacter(otherKey, true);
    } else {
      endGame(false);
    }
  }
}

class PlayerController {
  constructor(camera, scene, world, city, nav) {
    this.camera = camera;
    this.scene = scene;
    this.world = world;
    this.city = city;
    this.nav = nav;
    this.keys = Object.create(null);
    this.mouse = { left: false, right: false };
    // جهاز لمسي حقيقي فقط: شاشة لمسية بلا فأرة منوّعة. أجهزة هجينة فيها فأرة
    // (maxTouchPoints مع pointer:fine) تبقى تعمل بالماوس وقفل المؤشر طبيعيًا.
    this.isTouchDevice = window.matchMedia('(pointer: coarse)').matches
      && !window.matchMedia('(pointer: fine)').matches;
    this.touch = { moveId: null, lookId: null, ox: 0, oy: 0, lx: 0, ly: 0, jx: 0, jy: 0 };
    if (this.isTouchDevice && document.body) document.body.classList.add('touch');
    this.yaw = 0;
    this.pitch = -0.05;
    this.facing = Math.PI;
    this.stamina = 100;
    this.exhausted = false;
    this.grounded = true;
    this.coyote = 0;
    this.jumpRequested = false;
    this.reloadEndAt = 0;
    this.reloadDuration = 1;
    this.shootCooldown = 0;
    this.lastShot = -10;
    this.spread = 0;
    this.currentInteractable = null;
    this.interactScanTimer = 0;
    this.lastNoiseAt = -10;
    this.lastDamageAt = -10;
    this.shake = 0;
    this.menuMode = true;
    this.suppressPauseUnlock = false;
    this.lastVelocityY = 0;
    this.raycaster = new THREE.Raycaster();
    this.cameraRaycaster = new THREE.Raycaster();
    this._forward = new THREE.Vector3();
    this._right = new THREE.Vector3();
    this._dir = new THREE.Vector3();
    this._pivot = new THREE.Vector3();
    this._desired = new THREE.Vector3();
    this._lookTarget = new THREE.Vector3();
    this._muzzle = new THREE.Vector3();
    this._hitPoint = new THREE.Vector3();
    this._camPos = new THREE.Vector3();
    this._aimTarget = new THREE.Vector3();
    this._aimChest = new THREE.Vector3();
    this._aimProbe = new THREE.Vector3();

    const shape = new CANNON.Box(new CANNON.Vec3(0.33, 0.9, 0.33));
    this.body = new CANNON.Body({
      mass: 72,
      shape,
      position: new CANNON.Vec3(0, 1.02, 116),
      fixedRotation: true,
      allowSleep: false,
      material: new CANNON.Material('player')
    });
    this.body.updateMassProperties();
    this.body.linearDamping = 0;
    this.body.angularDamping = 1;
    world.addBody(this.body);

    this.bindEvents();
    GAME.cameraRig = this;

    // ضوء تعبئة خافت يسلط على البطل من الكاميرا حتى يبقى مقروءاً في العتمة
    this.charFill = new THREE.SpotLight(0x9fb9d9, 32, 16, 0.4, 0.9, 2);
    this.charFill.visible = false;
    this.charFill.castShadow = false;
    this.charFillTarget = new THREE.Object3D();
    this.charFill.target = this.charFillTarget;
    scene.add(this.charFill);
    scene.add(this.charFillTarget);

    if (!GAME.interactables.some((i) => i.isGate)) {
      GAME.interactables.push({
        id: 'gate',
        label: 'بوابة الاستخراج',
        radius: 7.5,
        enabled: true,
        isGate: true,
        position: new THREE.Vector3(0, 0.5, -126)
      });
    }
    this.gateInteractable = GAME.interactables.find((i) => i.isGate);
  }

  bindEvents() {
    const canvas = GAME.renderer.domElement;

    window.addEventListener('keydown', (e) => this.onKeyDown(e));
    window.addEventListener('keyup', (e) => { this.keys[e.code] = false; });

    document.addEventListener('mousemove', (e) => {
      if (state.phase !== 'playing') return;
      // الدوران بالماوس: قفل مؤشر إن وُجد، وإلا حركة فأرة عادية عند تفعيلها بالضغط
      if (document.pointerLockElement !== canvas && !this.mouse.lookDown) return;
      const sens = 0.0022 * SETTINGS.sensitivity;
      this.yaw += e.movementX * sens;
      this.pitch = clamp(this.pitch - e.movementY * sens, -1.12, 1.05);
    });

    document.addEventListener('mousedown', (e) => {
      if (e.button === 0) this.mouse.left = true;
      if (e.button === 2) this.mouse.right = true;
      if (state.phase !== 'playing') return;
      this.mouse.lookDown = true;
      if (document.pointerLockElement !== canvas) {
        this.requestLock();
        // على الأجهزة اللمسية-الفأرة قد يرفض المتصفح القفل؛ نبقي الدوران بحركة الفأرة
      }
      if (e.button === 0 && (document.pointerLockElement === canvas || this.isTouchDevice || this._pointerLockFailed)) this.shoot();
    });

    document.addEventListener('mouseup', (e) => {
      if (e.button === 0) this.mouse.left = false;
      if (e.button === 2) this.mouse.right = false;
      if (!this.mouse.left && !this.mouse.right) this.mouse.lookDown = false;
    });

    document.addEventListener('contextmenu', (e) => {
      if (state.phase === 'playing') e.preventDefault();
    });

    canvas.addEventListener('click', () => {
      if (state.phase === 'playing' && document.pointerLockElement !== canvas) this.requestLock();
    });

    document.addEventListener('pointerlockerror', () => {
      this._pointerLockFailed = true;
    });

    document.addEventListener('pointerlockchange', () => {
      const locked = document.pointerLockElement === canvas;
      document.body.classList.toggle('locked', locked);
      if (!locked && state.phase === 'playing' && !this.suppressPauseUnlock) {
        if (GAME.hud) GAME.hud.openPause();
      }
      if (locked) this.suppressPauseUnlock = false;
    });

    this.bindTouchControls(canvas);
  }

  localizeTouchButtons() {
    const labels = {
      ar: { map: 'خريطة', journal: 'سجل', pause: 'إيقاف', swap: 'تبديل', ability: 'قدرة', crouch: 'انخفاض', jump: 'قفز', aim: 'تصويب', reload: 'تعبئة', fire: 'إطلاق', interact: 'تفاعل E' },
      en: { map: 'Map', journal: 'Journal', pause: 'Pause', swap: 'Swap', ability: 'Ability', crouch: 'Crouch', jump: 'Jump', aim: 'Aim', reload: 'Reload', fire: 'Fire', interact: 'Interact E' }
    };
    const dict = labels[SETTINGS.lang] || labels.en;
    document.querySelectorAll('#touch-controls [data-touch]').forEach((btn) => {
      const key = btn.dataset.touch;
      if (dict[key]) btn.textContent = dict[key];
    });
  }

  bindTouchControls(canvas) {
    if (!this.isTouchDevice) return;
    const joy = $('touch-joy');
    const nub = $('touch-nub');
    const resetJoy = () => {
      this.touch.jx = 0;
      this.touch.jy = 0;
      if (nub) nub.style.transform = 'translate(0px,0px)';
      if (joy) { joy.style.left = '18px'; joy.style.top = 'auto'; joy.style.bottom = '150px'; }
    };

    canvas.addEventListener('touchstart', (e) => {
      if (state.phase !== 'playing') return;
      e.preventDefault();
      for (const tch of e.changedTouches) {
        if (tch.clientX < window.innerWidth * 0.45 && this.touch.moveId === null) {
          this.touch.moveId = tch.identifier;
          this.touch.ox = tch.clientX;
          this.touch.oy = tch.clientY;
          if (joy) {
            joy.style.left = `${tch.clientX - 56}px`;
            joy.style.top = `${tch.clientY - 56}px`;
            joy.style.bottom = 'auto';
          }
        } else if (this.touch.lookId === null) {
          this.touch.lookId = tch.identifier;
          this.touch.lx = tch.clientX;
          this.touch.ly = tch.clientY;
        }
      }
    }, { passive: false });

    canvas.addEventListener('touchmove', (e) => {
      if (state.phase !== 'playing') return;
      e.preventDefault();
      for (const tch of e.changedTouches) {
        if (tch.identifier === this.touch.moveId) {
          let dx = tch.clientX - this.touch.ox;
          let dy = tch.clientY - this.touch.oy;
          const len = Math.hypot(dx, dy);
          const max = 48;
          if (len > max) { dx = dx / len * max; dy = dy / len * max; }
          this.touch.jx = dx / max;
          this.touch.jy = dy / max;
          if (nub) nub.style.transform = `translate(${dx}px,${dy}px)`;
        } else if (tch.identifier === this.touch.lookId) {
          const sens = 0.0042 * SETTINGS.sensitivity;
          this.yaw += (tch.clientX - this.touch.lx) * sens;
          this.pitch = clamp(this.pitch - (tch.clientY - this.touch.ly) * sens, -1.12, 1.05);
          this.touch.lx = tch.clientX;
          this.touch.ly = tch.clientY;
        }
      }
    }, { passive: false });

    const endTouch = (e) => {
      for (const tch of e.changedTouches) {
        if (tch.identifier === this.touch.moveId) { this.touch.moveId = null; resetJoy(); }
        if (tch.identifier === this.touch.lookId) this.touch.lookId = null;
      }
    };
    canvas.addEventListener('touchend', endTouch);
    canvas.addEventListener('touchcancel', endTouch);

    const press = (btn, on) => {
      const action = btn.dataset.touch;
      if (on) {
        if (state.phase !== 'playing') return;
        btn.classList.add('active');
        switch (action) {
          case 'fire': this.mouse.left = true; this.shoot(); break;
          case 'aim':
            this.mouse.right = !this.mouse.right;
            btn.classList.toggle('active', this.mouse.right);
            break;
          case 'reload': this.reload(); break;
          case 'jump': this.jumpRequested = true; break;
          case 'interact': this.interact(); break;
          case 'ability': this.useAbility(); break;
          case 'swap': this.switchCharacter(); break;
          case 'crouch':
            this.keys.ControlLeft = !this.keys.ControlLeft;
            btn.classList.toggle('active', !!this.keys.ControlLeft);
            break;
          case 'map': if (GAME.hud) GAME.hud.openMap('playing'); break;
          case 'journal': if (GAME.hud) GAME.hud.openLearningJournal('playing'); break;
          case 'pause': if (GAME.hud) GAME.hud.openPause(); break;
        }
      } else {
        if (action === 'fire') this.mouse.left = false;
        if (action !== 'aim' && action !== 'crouch') btn.classList.remove('active');
      }
    };
    this.localizeTouchButtons();
    document.querySelectorAll('#touch-controls [data-touch]').forEach((btn) => {
      btn.addEventListener('touchstart', (e) => { e.preventDefault(); e.stopPropagation(); press(btn, true); }, { passive: false });
      btn.addEventListener('touchend', (e) => { e.preventDefault(); press(btn, false); }, { passive: false });
      btn.addEventListener('touchcancel', () => press(btn, false));
      btn.addEventListener('mousedown', (e) => { e.preventDefault(); press(btn, true); });
      btn.addEventListener('mouseup', () => press(btn, false));
      btn.addEventListener('mouseleave', () => press(btn, false));
    });
  }

  onKeyDown(e) {
    const code = e.code;
    if (['Tab', 'Space', 'KeyW', 'KeyA', 'KeyS', 'KeyD', 'ControlLeft', 'ShiftLeft'].includes(code)) {
      if (state.phase === 'playing' || state.phase === 'quiz') e.preventDefault();
    }
    if (state.phase === 'quiz') return;
    if (state.phase === 'result' || state.phase === 'loading') return;

    if (code === 'KeyM') {
      if (e.repeat) return;
      if (state.phase === 'playing') {
        if (GAME.hud) GAME.hud.openMap('playing');
      } else if (state.phase === 'map') {
        if (GAME.hud) GAME.hud.closeMap();
      } else if (state.phase === 'paused') {
        if (GAME.hud) GAME.hud.openMap('pause');
      }
      return;
    }

    if (code === 'KeyL') {
      if (e.repeat) return;
      if (GAME.hud && GAME.hud.learningOpen) {
        GAME.hud.closeLearningJournal();
      } else if (state.phase === 'playing') {
        if (GAME.hud) GAME.hud.openLearningJournal('playing');
      } else if (state.phase === 'paused') {
        if (GAME.hud) GAME.hud.openLearningJournal('pause');
      }
      return;
    }

    if (code === 'Escape' || code === 'KeyP') {
      if (e.repeat) return;
      if (state.phase === 'map') {
        if (GAME.hud) GAME.hud.closeMap();
      } else if (state.phase === 'playing') {
        if (GAME.hud) GAME.hud.openPause();
      } else if (state.phase === 'paused') {
        if (GAME.hud) GAME.hud.resumeGame();
      }
      return;
    }

    if (state.phase !== 'playing') return;
    this.keys[code] = true;
    if (e.repeat) return;

    switch (code) {
      case 'KeyV':
      case 'Tab':
        this.switchCharacter();
        break;
      case 'KeyQ':
        this.useAbility();
        break;
      case 'KeyF':
        this.toggleFlashlight();
        break;
      case 'KeyR':
        this.reload();
        break;
      case 'KeyT':
        if (GAME.hud) GAME.hud.openSubjectPicker();
        break;
      case 'KeyE':
        this.interact();
        break;
      case 'Space':
        this.jumpRequested = true;
        break;
      default:
        break;
    }
  }

  requestLock() {
    if (this.isTouchDevice) return;
    const canvas = GAME.renderer.domElement;
    if (document.pointerLockElement === canvas) return;
    if (canvas.requestPointerLock) {
      try {
        const p = canvas.requestPointerLock();
        if (p && p.catch) p.catch(() => {});
      } catch (err) { /* المتصفح قد يرفض بدون تفاعل */ }
    }
  }

  releaseLockForUI() {
    this.suppressPauseUnlock = true;
    if (document.pointerLockElement) {
      try { document.exitPointerLock(); } catch (err) { /* ignore */ }
    }
    document.body.classList.remove('locked');
  }

  addShake(amount) {
    this.shake = Math.min(1.8, this.shake + amount);
  }

  get position() {
    return this.body.position;
  }

  getAimKey() {
    return state.activeKey;
  }

  /** تحديث ما قبل خطوة الفيزياء: قراءة المدخلات وضبط سرعة الجسم */
  preUpdate(dt) {
    if (state.phase !== 'playing') return;
    const now = GAME.time;
    const def = CHARACTER_DEFS[state.activeKey];
    const cs = charactersState[state.activeKey];
    this.shootCooldown = Math.max(0, this.shootCooldown - dt);
    this.spread = Math.max(0, this.spread - dt * 2.6);

    if (playerStats.reloading) {
      if (now >= this.reloadEndAt) this.finishReload();
    }

    const crouch = !!(this.keys.ControlLeft || this.keys.ControlRight || this.keys.ControlRight);
    const aiming = this.mouse.right && !playerStats.reloading && !cs.dead;
    playerStats.crouching = crouch;
    playerStats.aiming = aiming;

    let ix = 0;
    let iz = 0;
    if (this.keys.KeyW) iz += 1;
    if (this.keys.KeyS) iz -= 1;
    if (this.keys.KeyD) ix += 1;
    if (this.keys.KeyA) ix -= 1;
    if (this.touch && this.touch.moveId !== null) {
      ix += this.touch.jx;
      iz += -this.touch.jy;
      const inputLen = Math.hypot(ix, iz);
      if (inputLen > 1) { ix /= inputLen; iz /= inputLen; }
    }

    const forward = this._forward.set(Math.sin(this.yaw), 0, -Math.cos(this.yaw));
    const right = this._right.set(Math.cos(this.yaw), 0, Math.sin(this.yaw));
    const wish = new THREE.Vector3()
      .addScaledVector(forward, iz)
      .addScaledVector(right, ix);
    const hasInput = wish.lengthSq() > 0.001;
    if (hasInput) wish.normalize();

    const wantSprint = !!(this.keys.ShiftLeft || this.keys.ShiftRight)
      || (this.touch && Math.hypot(this.touch.jx, this.touch.jy) > 0.92 && this.touch.jy < -0.45);
    const canSprint = wantSprint && hasInput && !crouch && !aiming && !this.exhausted;
    if (canSprint) {
      this.stamina = Math.max(0, this.stamina - dt * 21);
      if (this.stamina <= 0) this.exhausted = true;
    } else {
      this.stamina = Math.min(100, this.stamina + dt * (hasInput ? 11 : 17));
      if (this.stamina > 28) this.exhausted = false;
    }

    let targetSpeed = def.walkSpeed;
    if (canSprint) targetSpeed = def.runSpeed;
    if (crouch) targetSpeed = def.crouchSpeed;
    if (aiming) targetSpeed = Math.min(targetSpeed, def.aimSpeed);
    if (state.activeKey === 'female' && cs.abilityActiveUntil > now) targetSpeed *= 1.65;

    const speedMultiplier = targetSpeed / def.walkSpeed;
    const targetX = hasInput ? wish.x * targetSpeed : 0;
    const targetZ = hasInput ? wish.z * targetSpeed : 0;
    const accel = this.grounded ? (hasInput ? 13 : 16) : 3.2;
    this.body.velocity.x = damp(this.body.velocity.x, targetX, accel, dt);
    this.body.velocity.z = damp(this.body.velocity.z, targetZ, accel, dt);

    // القفز
    this.grounded = this.body.position.y <= 0.955 && Math.abs(this.body.velocity.y) < 1.5;
    if (this.grounded) this.coyote = 0.12;
    else this.coyote = Math.max(0, this.coyote - dt);
    if (this.jumpRequested && (this.grounded || this.coyote > 0) && !crouch) {
      this.body.velocity.y = 6.7;
      this.grounded = false;
      this.coyote = 0;
      this.addShake(0.12);
      if (GAME.audio) GAME.audio.footstep(false, 0);
    }
    this.jumpRequested = false;

    // اتجاه الشخصية
    let targetFacing = this.facing;
    if (hasInput) {
      if (aiming || this.mouse.left) {
        const view = this._dir.set(Math.sin(this.yaw), 0, -Math.cos(this.yaw));
        targetFacing = Math.atan2(view.x, view.z);
      } else {
        targetFacing = Math.atan2(wish.x, wish.z);
      }
    } else if (aiming) {
      targetFacing = Math.atan2(Math.sin(this.yaw), -Math.cos(this.yaw));
    }
    this.facing = dampAngle(this.facing, targetFacing, aiming ? 16 : 10, dt);

    // التقاط التفاعل القريب
    this.interactScanTimer -= dt;
    if (this.interactScanTimer <= 0) {
      this.interactScanTimer = 0.12;
      this.updateInteractable();
    }

    // ضوضاء الجري تجذب الكائنات القريبة جداً
    const hspeed = Math.hypot(this.body.velocity.x, this.body.velocity.z);
    if (hspeed > 5.4 && now - this.lastNoiseAt > 1.2 && GAME.monsterSystem) {
      this.lastNoiseAt = now;
      GAME.monsterSystem.alertAt(new THREE.Vector3(this.body.position.x, 0, this.body.position.z), 8, false);
    }

    // حالة القدرة
    GAME.focusActive = state.activeKey === 'male' && cs.abilityActiveUntil > now;
    if (this.gateInteractable) {
      this.gateInteractable.label = state.gateUnlocked
        ? 'اعبر بوابة الاستخراج'
        : 'بوابة الاستخراج — مقفلة حتى سقوط الجلاد';
    }
    void speedMultiplier;
  }

  /** تحديث ما بعد خطوة الفيزياء: مزامنة النموذج والكاميرا */
  postUpdate(dt) {
    if (state.phase !== 'playing') return;
    const char = GAME.activeCharacter;
    if (!char) return;
    const cs = charactersState[state.activeKey];
    const def = CHARACTER_DEFS[state.activeKey];
    const body = this.body;

    // اكتشاف الهبوط
    if (!this.grounded && body.position.y < 0.96 && body.velocity.y < -4) {
      this.addShake(0.25);
    }
    this.grounded = body.position.y <= 0.955 && Math.abs(body.velocity.y) < 1.5;

    const speed = Math.hypot(body.velocity.x, body.velocity.z);
    char.root.position.set(body.position.x, body.position.y - 0.9, body.position.z);
    char.root.rotation.y = this.facing;
    const otherChar = GAME.characters[state.activeKey === 'male' ? 'female' : 'male'];
    if (otherChar && !otherChar.isActive && !charactersState[otherChar.key].dead) {
      otherChar.root.position.set(body.position.x, body.position.y - 0.9, body.position.z);
      otherChar.root.rotation.y = this.facing;
    }

    char.motion = {
      speed,
      maxSpeed: def.runSpeed,
      moving: speed > 0.35,
      aiming: playerStats.aiming,
      crouching: playerStats.crouching,
      grounded: this.grounded,
      reloading: playerStats.reloading,
      reloadProgress: playerStats.reloading
        ? clamp(1 - (this.reloadEndAt - GAME.time) / Math.max(0.1, this.reloadDuration), 0, 1)
        : 0,
      abilityActive: cs.abilityActiveUntil > GAME.time
    };

    this.updateCamera(dt);
    if (GAME.hud) GAME.hud.updateCrosshair(this.spread, playerStats.aiming);
    if (GAME.weather) GAME.weather.update(dt, char.root.position, GAME.time);
    if (GAME.moonLight) updateMoon(char.root.position);
    if (GAME.lightPool) GAME.lightPool.update(char.root.position, dt, GAME.time);

    // شفاء تلقائي بطيء جداً خارج القتال
    if (GAME.time - this.lastDamageAt > 16 && cs.health > 0 && cs.health < def.maxHealth) {
      cs.health = Math.min(def.maxHealth, cs.health + dt * 1.2);
    }

    if (state.gateUnlocked && !state.won && body.position.z < -131.5) {
      endGame(true);
    }
  }

  updateCamera(dt) {
    const char = GAME.activeCharacter;
    if (!char) return;
    const crouch = playerStats.crouching;
    const aim = playerStats.aiming;
    const view = this._dir.set(
      Math.sin(this.yaw) * Math.cos(this.pitch),
      Math.sin(this.pitch),
      -Math.cos(this.yaw) * Math.cos(this.pitch)
    ).normalize();
    const right = this._right.set(Math.cos(this.yaw), 0, Math.sin(this.yaw));

    const pivot = this._pivot.set(this.body.position.x, this.body.position.y + (crouch ? 0.35 : 0.62), this.body.position.z);
    pivot.addScaledVector(right, aim ? 0.68 : 0.52);
    pivot.y += aim ? -0.04 : 0.02;

    let distance = aim ? 2.35 : crouch ? 2.9 : 4.15;
    const desired = this._desired.copy(pivot).addScaledVector(view, -distance);
    if (aim) {
      desired.x += right.x * 0.18;
      desired.z += right.z * 0.18;
    }

    // اصطدام الكاميرا بالمباني
    const toCam = new THREE.Vector3().subVectors(desired, pivot);
    const camDist = toCam.length();
    if (camDist > 0.01) {
      toCam.normalize();
      this.cameraRaycaster.set(pivot, toCam);
      this.cameraRaycaster.far = camDist + 0.5;
      const hits = this.cameraRaycaster.intersectObjects(GAME.city.cameraColliders, false);
      if (hits.length > 0) {
        const h = hits[0];
        const allowed = Math.max(0.9, h.distance - 0.38);
        desired.copy(pivot).addScaledVector(toCam, allowed);
      }
    }
    desired.y = Math.max(desired.y, 0.35);

    const smooth = aim ? 18 : 12;
    this.camera.position.x = damp(this.camera.position.x, desired.x, smooth, dt);
    this.camera.position.y = damp(this.camera.position.y, desired.y, smooth, dt);
    this.camera.position.z = damp(this.camera.position.z, desired.z, smooth, dt);

    // اهتزاز الكاميرا
    this.shake = Math.max(0, this.shake - dt * 3.2);
    if (SETTINGS.shake && this.shake > 0.001) {
      const s = this.shake * 0.034;
      this.camera.position.x += rand(-s, s);
      this.camera.position.y += rand(-s, s) * 0.7;
      this.camera.position.z += rand(-s, s);
    }

    const bob = Math.sin(char.walkPhase * 2) * (char.lastSpeed > 0.5 ? 0.012 : 0);
    this.camera.position.y += bob;

    const lookTarget = this._lookTarget.copy(pivot).addScaledVector(view, 12);
    lookTarget.y += 0.04;
    this.camera.lookAt(lookTarget);
    if (SETTINGS.shake && this.shake > 0.001) {
      const s = this.shake * 0.018;
      this.camera.rotation.x += rand(-s, s);
      this.camera.rotation.y += rand(-s, s);
    }

    const targetFov = aim ? 50 : (char.lastSpeed > 5.5 ? 69 : 64);
    const fov = damp(this.camera.fov, targetFov, 8, dt);
    if (Math.abs(fov - this.camera.fov) > 0.01) {
      this.camera.fov = fov;
      this.camera.updateProjectionMatrix();
    }

    // تثبيت ضوء تعبئة البطل بين الكاميرا وظهر الشخصية
    this.charFill.visible = true;
    this.charFill.position.set(this.camera.position.x, this.camera.position.y + 0.75, this.camera.position.z);
    this.charFillTarget.position.set(char.root.position.x, char.root.position.y + 1.15, char.root.position.z);
    this.charFillTarget.updateMatrixWorld();
  }

  snapCamera() {
    this.updateCamera(1);
  }

  updateInteractable() {
    let best = null;
    let bestDist = Infinity;
    const px = this.body.position.x;
    const pz = this.body.position.z;
    for (const item of GAME.interactables) {
      if (!item.enabled) continue;
      const dx = item.position.x - px;
      const dz = item.position.z - pz;
      const d = Math.hypot(dx, dz);
      if (d <= item.radius && d < bestDist) {
        bestDist = d;
        best = item;
      }
    }
    this.currentInteractable = best;
  }

  interact() {
    const item = this.currentInteractable;
    if (!item) return;
    if (item.isGate) {
      if (state.gateUnlocked) toast('البوابة مفتوحة — اعبر جنوباً للهروب', 'success');
      else toast('بوابة الاستخراج مقفلة حتى يسقط الجلاد في فيلا 13', 'danger');
      return;
    }
    if (GAME.quiz && item.station) {
      GAME.quiz.open(item.station);
      return;
    }
    if (item.kind === 'chapter' && GAME.chapters) {
      if (typeof GAME.chapters.trySeal === 'function') GAME.chapters.trySeal(item.chapterId);
      else GAME.chapters.completeSeal(item.chapterId);
    }
  }

  toggleFlashlight() {
    playerStats.flashlight = !playerStats.flashlight;
    if (GAME.activeCharacter) GAME.activeCharacter.setFlashlight(playerStats.flashlight);
    if (GAME.audio) GAME.audio.uiClick();
    toast(playerStats.flashlight ? 'الكشاف التكتيكي: مفعل' : 'الكشاف التكتيكي: مطفأ');
  }

  reload() {
    if (playerStats.reloading) return;
    if (playerStats.ammoMag >= playerStats.magSize) {
      toast('المخزن ممتلئ');
      return;
    }
    if (playerStats.ammoReserve <= 0) {
      toast('لا توجد ذخيرة احتياطية', 'danger');
      if (GAME.audio) GAME.audio.dryFire();
      return;
    }
    const def = CHARACTER_DEFS[state.activeKey];
    playerStats.reloading = true;
    this.reloadDuration = def.reloadTime;
    this.reloadEndAt = GAME.time + def.reloadTime;
    if (GAME.audio) GAME.audio.reloadStart();
  }

  finishReload() {
    const need = playerStats.magSize - playerStats.ammoMag;
    const take = Math.min(need, playerStats.ammoReserve);
    playerStats.ammoMag += take;
    playerStats.ammoReserve -= take;
    playerStats.reloading = false;
    if (GAME.audio) GAME.audio.reloadDone();
  }

  cancelReload() {
    playerStats.reloading = false;
  }

  shoot() {
    if (state.phase !== 'playing') return;
    if (playerStats.reloading) return;
    if (GAME.time - this.lastShot < 0.12) return;
    if (playerStats.ammoMag <= 0) {
      if (GAME.audio) GAME.audio.dryFire();
      toast('المخزن فارغ — اضغط R للتعبئة', 'danger');
      this.lastShot = GAME.time;
      return;
    }
    const char = GAME.activeCharacter;
    if (!char) return;
    this.lastShot = GAME.time;
    playerStats.ammoMag--;
    state.shotsFired++;
    if (GAME.audio) GAME.audio.gunshot();
    if (GAME.civilians) GAME.civilians.startle(this.body.position, 40);
    char.flashMuzzle();
    this.addShake(0.28);
    this.spread = Math.min(0.055, this.spread + 0.012);
    playerStats.spread = this.spread;
    this.pitch = clamp(this.pitch + rand(0.006, 0.013), -1.12, 1.05);

    const cam = this.camera;
    const origin = cam.position.clone();
    const dir = cam.getWorldDirection(new THREE.Vector3());
    const moveSpread = playerStats.aiming ? 0.0008 : this.grounded ? (Math.hypot(this.body.velocity.x, this.body.velocity.z) > 5 ? 0.008 : 0.0032) : 0.007;
    const totalSpread = moveSpread + this.spread * 0.5 + (playerStats.crouching ? -0.0012 : 0);
    dir.x += rand(-totalSpread, totalSpread);
    dir.y += rand(-totalSpread, totalSpread);
    dir.z += rand(-totalSpread, totalSpread);
    dir.normalize();

    this.raycaster.set(origin, dir);
    this.raycaster.far = 130;

    const monsterTargets = [];
    if (GAME.monsterSystem) {
      for (const m of GAME.monsterSystem.list) {
        if (!m.dead) monsterTargets.push(...m.hitMeshes);
      }
    }
    const cityTargets = this.city.raycastMeshes;
    const allTargets = monsterTargets.concat(cityTargets);
    const hits = this.raycaster.intersectObjects(allTargets, false);

    const muzzleWorld = char.getMuzzleWorldPosition(this._muzzle).clone();
    let endPoint = origin.clone().addScaledVector(dir, 80);
    let hitMonster = null;
    let hitData = null;

    for (const hit of hits) {
      const mesh = hit.object;
      const monster = mesh.userData.monster;
      if (monster) {
        if (monster.dead) continue;
        hitMonster = monster;
        hitData = hit;
        endPoint = hit.point.clone();
        break;
      }
      if (cityTargets.includes(mesh)) {
        endPoint = hit.point.clone();
        if (GAME.fx) {
          GAME.fx.impact(hit.point, hit.face ? hit.face.normal : null);
          GAME.fx.muzzleSmoke(hit.point);
        }
        break;
      }
    }

    // مساعدة تصويب خفيفة: إن مرّت الطلقة بجانب الهدف بدقة، نلتقط أقرب كائن
    // داخل مخروط ضيق مع التحقق من عدم وجود جدار يحجبه.
    if (!hitMonster) {
      const assist = this.findAimAssistTarget(origin, dir, cityTargets);
      if (assist) {
        hitMonster = assist.monster;
        hitData = assist.hit;
        endPoint = assist.point.clone();
      }
    }

    if (hitMonster && hitData) {
      const headshot = !!hitData.object.userData.head;
      const multiplier = hitData.object.userData.damageMultiplier ?? 1;
      const base = 34;
      const focus = GAME.focusActive ? 2 : 1;
      const damage = base * multiplier * (headshot ? 2.3 : 1) * focus;
      const killed = hitMonster.hit(damage, headshot, hitData.point);
      state.shotsHit++;
      if (GAME.hud) {
        GAME.hud.showHitmarker(killed);
        GAME.hud.showDamageNumber(hitData.point, damage, { headshot, kill: killed });
      }
      if (GAME.audio) GAME.audio.impact();
      if (GAME.fx) {
        if (SETTINGS.calmMode) GAME.fx.sparks(hitData.point.clone(), 0x9fdcff, 9, 1.2);
        else GAME.fx.blood(hitData.point);
      }
      if (killed && GAME.audio) GAME.audio.pickup();
      this.addShake(headshot ? 0.32 : 0.16);
    } else if (GAME.audio) {
      GAME.audio.ricochet();
    }

    if (GAME.fx) {
      GAME.fx.tracer(muzzleWorld, endPoint, 0xffe0a8);
      GAME.fx.muzzleSmoke(muzzleWorld);
    }

    if (GAME.monsterSystem) {
      GAME.monsterSystem.alertAt(new THREE.Vector3(this.body.position.x, 0, this.body.position.z), 28, false);
    }
    playerStats.timeSinceShot = 0;
  }

  findAimAssistTarget(origin, dir, cityTargets) {
    if (!GAME.monsterSystem) return null;
    let best = null;
    let bestDot = 0.992;
    const chest = this._aimChest;
    const probe = this._aimProbe;
    for (const m of GAME.monsterSystem.list) {
      if (m.dead || !m.chest) continue;
      m.chest.getWorldPosition(chest);
      probe.copy(chest).sub(origin);
      const dist = probe.length();
      if (dist < 0.5 || dist > 55) continue;
      probe.multiplyScalar(1 / dist);
      const dot = probe.dot(dir);
      if (dot < bestDot) continue;

      // لا نمرر الطلقة عبر جدار أو سيارة
      this.raycaster.set(origin, probe);
      this.raycaster.far = dist;
      const blockers = this.raycaster.intersectObjects(cityTargets, false);
      if (blockers.length && blockers[0].distance < dist - 0.35) continue;

      best = m;
      bestDot = dot;
    }
    if (!best) return null;

    best.chest.getWorldPosition(chest);
    probe.copy(chest).sub(origin);
    const dist = probe.length();
    probe.multiplyScalar(1 / dist);
    this.raycaster.set(origin, probe);
    this.raycaster.far = dist + 1.5;
    const hits = this.raycaster.intersectObjects(best.hitMeshes, false);
    if (hits.length) return { monster: best, hit: hits[0], point: hits[0].point };

    // احتياط أخير: إصابة جذع مؤكدة عند تطابق التصويب
    const synthetic = {
      point: chest.clone(),
      object: { userData: { monster: best, head: false, damageMultiplier: 1 } }
    };
    return { monster: best, hit: synthetic, point: synthetic.point };
  }

  startReloadIfEmpty() {
    if (playerStats.ammoMag <= 0 && !playerStats.reloading) this.reload();
  }

  switchCharacter(forceKey = null, fromDeath = false) {
    if (state.phase !== 'playing' && !fromDeath) return;
    const nextKey = forceKey || (state.activeKey === 'male' ? 'female' : 'male');
    if (nextKey === state.activeKey) return;
    const nextState = charactersState[nextKey];
    if (nextState.dead) {
      if (!fromDeath) {
        const unavailable = nextKey === 'male' ? 'لم يعد قادراً على القتال' : 'لم تعد قادرة على القتال';
        toast(`${characterDisplayName(nextKey)} ${unavailable}`, 'danger');
      }
      return;
    }
    const prev = GAME.activeCharacter;
    if (prev) prev.setActive(false);
    state.activeKey = nextKey;
    const next = GAME.characters[nextKey];
    if (!next) return;
    next.setActive(true);
    next.root.position.set(this.body.position.x, this.body.position.y - 0.9, this.body.position.z);
    next.root.rotation.y = this.facing;
    next.setFlashlight(playerStats.flashlight);
    GAME.activeCharacter = next;
    this.facing = next.root.rotation.y;
    if (GAME.hud) {
      GAME.hud.showSwitchFlash(nextKey);
      GAME.hud.refreshCharacterUI();
    }
    if (GAME.audio) GAME.audio.switchCharacter();
    if (!fromDeath) {
      toast(`تم التبديل إلى ${characterDisplayName(nextKey)} — ${CHARACTER_DEFS[nextKey].role}`, nextKey === 'male' ? 'success' : 'amber');
    }
    this.cancelReload();
    this.spread = 0;
  }

  useAbility() {
    if (state.phase !== 'playing') return;
    const key = state.activeKey;
    const cs = charactersState[key];
    const def = CHARACTER_DEFS[key];
    const now = GAME.time;
    if (cs.abilityActiveUntil > now) {
      toast('المهارة نشطة بالفعل');
      return;
    }
    if (cs.abilityCooldownUntil > now) {
      toast(`المهارة غير جاهزة — ${Math.ceil(cs.abilityCooldownUntil - now)} ث`, 'danger');
      return;
    }
    cs.abilityActiveUntil = now + def.ability.duration;
    cs.abilityCooldownUntil = now + def.ability.cooldown;
    if (GAME.audio) GAME.audio.ability();
    if (GAME.fx) GAME.fx.shockwave(this._pivot.set(this.body.position.x, 0, this.body.position.z), key === 'male' ? 0x62e9ff : 0xff4f90, 8);
    this.addShake(0.45);
    toast(
      key === 'male'
        ? `وضع التركيز: ضرر مضاعف والزمن يتباطأ ${def.ability.duration} ثوانٍ`
        : `أدرينالين: سرعة +65% ومقاومة ضرر ${def.ability.duration} ثوانٍ`,
      'success'
    );
    if (GAME.hud) GAME.hud.refreshCharacterUI();
  }

  teleport(x, y, z) {
    this.body.position.set(x, y, z);
    this.body.velocity.set(0, 0, 0);
    this.body.angularVelocity.set(0, 0, 0);
    if (GAME.activeCharacter) {
      GAME.activeCharacter.root.position.set(x, y - 0.9, z);
    }
  }

  setMenuMode(enabled) {
    this.menuMode = enabled;
  }
}
