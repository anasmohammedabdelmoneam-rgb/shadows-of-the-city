/* =========================================================================
   التشغيل — بناء العالم، بدء المهمة، الحلقة الرئيسية، الجودة، النهاية
   ========================================================================= */

const MENU_FOCUS = new THREE.Vector3(0, 0, 102);
const MENU_LOOK = new THREE.Vector3(0, 7.1, -25);
const PLAYER_START = { x: 0, y: 1.02, z: 116 };

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const yieldFrame = () => new Promise((resolve) => requestAnimationFrame(() => setTimeout(resolve, 0)));

function heartbeatUpdate() {
  if (!GAME.audio || !GAME.monsterSystem || !GAME.player) return;
  const distance = GAME.monsterSystem.nearestDistance(GAME.player.position);
  GAME.nearestMonsterDist = distance;
  if (distance < 29 && GAME.time >= GAME.lastHeartbeat) {
    const intensity = 1 - clamp(distance / 29, 0, 1);
    GAME.audio.heartbeat(intensity);
    GAME.lastHeartbeat = GAME.time + lerp(1.6, 0.42, intensity);
  }
}

function startGame(charKey) {
  if (state.phase !== 'menu') return;
  const key = CHARACTER_DEFS[charKey] ? charKey : 'male';
  state.selectedCharacter = key;
  state.activeKey = key;
  state.phase = 'playing';
  state.startTime = performance.now();
  state.elapsed = 0;
  state.gameOver = false;
  state.won = false;
  state.pausedFrom = 'playing';

  const player = GAME.player;
  player.body.position.set(PLAYER_START.x, PLAYER_START.y, PLAYER_START.z);
  player.body.velocity.set(0, 0, 0);
  player.body.angularVelocity.set(0, 0, 0);
  player.yaw = 0;
  player.pitch = -0.05;
  player.facing = Math.PI;
  player.stamina = 100;
  player.exhausted = false;
  player.grounded = true;
  player.lastShot = -10;
  player.lastDamageAt = GAME.time;
  player.lastNoiseAt = -10;
  player.suppressPauseUnlock = false;
  player.reloadEndAt = 0;
  player.shootCooldown = 0;
  player.spread = 0;
  player.menuMode = false;
  player.keys = Object.create(null);
  player.mouse.left = false;
  player.mouse.right = false;

  playerStats.ammoMag = 30;
  playerStats.ammoReserve = 90;
  playerStats.reloading = false;
  playerStats.flashlight = true;
  playerStats.aiming = false;
  playerStats.crouching = false;
  playerStats.spread = 0;
  playerStats.timeSinceShot = 99;

  for (const charKey of ['male', 'female']) {
    const char = GAME.characters[charKey];
    if (!char) continue;
    char.setActive(false);
    char.root.position.set(PLAYER_START.x, PLAYER_START.y - 0.9, PLAYER_START.z);
    char.root.rotation.y = Math.PI;
    char.motion = null;
  }

  const active = GAME.characters[key];
  if (!active) return;
  active.setActive(true);
  active.root.position.set(PLAYER_START.x, PLAYER_START.y - 0.9, PLAYER_START.z);
  active.root.rotation.y = Math.PI;
  active.setFlashlight(true);
  GAME.activeCharacter = active;
  GAME.focusActive = false;

  player.snapCamera();
  GAME.camera.fov = 64;
  GAME.camera.updateProjectionMatrix();

  if (GAME.monsterSystem) {
    for (const m of GAME.monsterSystem.list) m.dispose();
    GAME.monsterSystem.list.length = 0;
    GAME.monsterSystem.spawnCount = 0;
    GAME.monsterSystem.populate(player.position, 3);
  }

  if (GAME.hud) {
    GAME.hud.showHUD();
    GAME.hud.refreshCharacterUI();
  }

  if (typeof resetLearningState === 'function') resetLearningState();

  if (GAME.chapters) GAME.chapters.start();

  if (GAME.audio) {
    GAME.audio.setVolume(SETTINGS.volume);
    GAME.audio.uiClick();
  }
  setTimeout(() => {
    if (state.phase === 'playing') {
      toast('تحرك بحذر. الفصول الخمسة بانتظارك — اضغط M للخريطة وL لسجل التعلم.', 'success');
      if (!document.pointerLockElement && !(GAME.player && GAME.player.isTouchDevice)) {
        toast('انقر على الشاشة لتفعيل التحكم بالكاميرا', 'amber');
      }
    }
  }, 1100);
}

function endGame(win) {
  if (state.phase === 'result') return;
  state.gameOver = true;
  state.won = !!win;
  state.phase = 'result';
  if (GAME.player) GAME.player.releaseLockForUI();
  if (GAME.player) {
    GAME.player.keys = Object.create(null);
    GAME.player.mouse.left = false;
    GAME.player.mouse.right = false;
  }
  if (GAME.audio) {
    if (win) {
      GAME.audio.gateOpen();
      setTimeout(() => { if (GAME.audio) GAME.audio.correct(); }, 700);
    } else {
      GAME.audio.monsterScream(0, 0.4);
    }
  }
  if (GAME.hud) GAME.hud.showResult(!!win);
}

function restartGame() {
  try {
    sessionStorage.setItem('shadows-city-character', state.selectedCharacter);
    sessionStorage.setItem('shadows-city-subject', state.subject);
    sessionStorage.setItem('shadows-city-age', String(state.age));
    sessionStorage.setItem('shadows-city-names', JSON.stringify(state.characterNames));
  } catch (err) { /* ignore */ }
  window.location.reload();
}

function applyQuality(quality, silent = false) {
  const q = ['low', 'balanced', 'high'].includes(quality) ? quality : 'balanced';
  SETTINGS.quality = q;
  saveSettings();
  applyUiQuality(q);

  if (GAME.renderer) {
    GAME.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxPixelRatioForQuality(q)));
    GAME.renderer.setSize(window.innerWidth, window.innerHeight);
  }
  applyShadowQuality(q);
  if (GAME.lightPool) GAME.lightPool.setCount(streetLightCountForQuality(q));
  if (GAME.city) {
    for (const building of GAME.city.buildings) {
      if (building.mesh) building.mesh.castShadow = q !== 'low';
    }
    if (GAME.city.applyStaticShadowQuality) GAME.city.applyStaticShadowQuality(q);
  }
  if (GAME.characters) {
    for (const character of Object.values(GAME.characters)) {
      character.root.traverse((o) => {
        if (o.isMesh) o.castShadow = q !== 'low';
      });
    }
  }
  if (GAME.civilians) GAME.civilians.setQuality(q);
  if (GAME.hud && GAME.hud.el && GAME.hud.el.qualitySelect) {
    GAME.hud.el.qualitySelect.value = q;
  }
  if (GAME.renderer && GAME.scene && GAME.camera) setupPostProcessing();
  resizeRenderer();
  if (!silent) {
    const qLabel = typeof chromeStrings === 'function'
      ? (q === 'low' ? chromeStrings().qualityLow : q === 'high' ? chromeStrings().qualityHigh : chromeStrings().qualityBalanced)
      : (q === 'low' ? 'منخفضة' : q === 'high' ? 'عالية' : 'متوازنة');
    const msg = typeof resultStrings === 'function' ? resultStrings().qualityApplied(qLabel) : `تم تطبيق جودة «${qLabel}»`;
    toast(msg, 'success');
  }
}

function updateMenuCamera(dt) {
  const t = GAME.time;
  const driftX = Math.sin(t * 0.055) * 2.2;
  const driftZ = 131 + Math.sin(t * 0.041) * 2.4;
  GAME.camera.position.set(driftX, 8.7 + Math.sin(t * 0.13) * 0.35, driftZ);
  GAME.camera.lookAt(MENU_LOOK.x + driftX * 0.3, MENU_LOOK.y, MENU_LOOK.z);
  if (GAME.camera.fov !== 62) {
    GAME.camera.fov = 62;
    GAME.camera.updateProjectionMatrix();
  }

  if (GAME.city) GAME.city.update(dt, t);
  if (GAME.stationSystem) GAME.stationSystem.update(dt, t, MENU_FOCUS);
  if (GAME.weather) GAME.weather.update(dt, MENU_FOCUS, t);
  if (GAME.lightPool) GAME.lightPool.update(MENU_FOCUS, dt, t);
  if (GAME.moonLight) updateMoon(MENU_FOCUS);
}

function updatePlaying(dt) {
  const player = GAME.player;
  if (!player) return;
  state.elapsed += dt;

  player.preUpdate(dt);
  if (state.phase !== 'playing') return;
  GAME.physics.step(1 / 60, dt, 5);
  player.postUpdate(dt);
  if (state.phase !== 'playing') return;

  const active = GAME.activeCharacter;
  if (active) active.update(dt, GAME.time);

  if (GAME.monsterSystem) {
    GAME.monsterSystem.update(dt, GAME.time, player.position, playerStats.crouching);
  }
  if (state.phase !== 'playing') return;

  if (GAME.stationSystem) GAME.stationSystem.update(dt, GAME.time, player.position);
  if (GAME.city) GAME.city.update(dt, GAME.time);
  if (GAME.chapters) GAME.chapters.update(dt);
  if (GAME.fx) GAME.fx.update(dt);
  updatePickups(dt, player.position);

  heartbeatUpdate();
  if (GAME.hud) GAME.hud.update(dt);
}

function updateAutoQuality(dt) {
  if (!SETTINGS.autoPerformance || SETTINGS.qualityManual || state.phase !== 'menu') return;
  if (!GAME.perfAuto) GAME.perfAuto = { warm: 0, frames: 0, time: 0, done: false };
  const perf = GAME.perfAuto;
  if (perf.done) return;
  perf.warm += dt;
  if (perf.warm < 1.5) return;
  perf.frames++;
  perf.time += dt;
  if (perf.frames < 90) return;
  perf.done = true;

  const average = perf.time / perf.frames;
  if (average < 0.031 || SETTINGS.quality === 'low') return;
  const next = SETTINGS.quality === 'high' ? 'balanced' : 'low';
  applyQuality(next, true);
  if (next !== 'low') GAME.perfAuto = { warm: 0, frames: 0, time: 0, done: false };
  toast(next === 'low'
    ? (typeof resultStrings === 'function' ? resultStrings().slowDevice : 'الجهاز بطيء — تم تفعيل وضع الأداء تلقائيًا لتشغيل سلس')
    : (typeof resultStrings === 'function' ? resultStrings().autoReduced : 'تم تخفيف الجودة تلقائيًا للحفاظ على السلاسة'), 'success');
}

function updateShadowSchedule() {
  if (!GAME.renderer || !GAME.renderer.shadowMap.enabled) return;
  if (SETTINGS.quality === 'high') {
    GAME.renderer.shadowMap.needsUpdate = true;
    return;
  }
  GAME.shadowFrame = (GAME.shadowFrame || 0) + 1;
  if (GAME.shadowFrame % 2 === 0) GAME.renderer.shadowMap.needsUpdate = true;
}

function animate() {
  requestAnimationFrame(animate);
  if (!GAME.clock) return;
  const dt = Math.min(GAME.clock.getDelta(), 0.05);
  GAME.time += dt;

  if (state.phase === 'playing') {
    updatePlaying(dt);
  } else if (state.phase === 'menu') {
    updateMenuCamera(dt);
    updateAutoQuality(dt);
  } else if (state.phase === 'quiz') {
    if (GAME.quiz) GAME.quiz.tick();
    if (GAME.hud) GAME.hud.update(dt);
  } else if (state.phase === 'paused') {
    if (GAME.hud) GAME.hud.update(dt);
  }

  if (GAME.civilians) GAME.civilians.update(dt);

  updateShadowSchedule();

  updatePostProcessing(dt);
  if (GAME.composer) GAME.composer.render();
  else if (GAME.renderer && GAME.scene && GAME.camera) GAME.renderer.render(GAME.scene, GAME.camera);
}

async function boot() {
  try {
    applyUiQuality(SETTINGS.quality);
    applyCalmMode();
    if (typeof applyLanguage === 'function') applyLanguage(SETTINGS.lang || 'ar', true);
    setLoading('تجهيز واجهة المستخدم والخطوط العربية...', 4);
    await Promise.race([document.fonts.ready, wait(2600)]);
    await yieldFrame();

    setLoading('تهيئة محرك العرض والإضاءة الليلية...', 10);
    GAME.renderer = createRenderer();
    GAME.scene = new THREE.Scene();
    GAME.scene.name = 'MidnightCity';
    GAME.camera = new THREE.PerspectiveCamera(62, window.innerWidth / window.innerHeight, 0.08, 1000);
    GAME.camera.position.set(0, 8.7, 131);
    GAME.camera.lookAt(MENU_LOOK);
    buildEnvironment(GAME.scene, GAME.renderer);
    setupPostProcessing();
    GAME.clock = new THREE.Clock();
    await yieldFrame();

    setLoading('توليد الشوارع والأبراج والمطر...', 20);
    const world = new CANNON.World({ gravity: new CANNON.Vec3(0, -26, 0) });
    world.broadphase = new CANNON.SAPBroadphase(world);
    world.allowSleep = true;
    world.solver.iterations = 12;
    world.solver.tolerance = 0.002;
    world.defaultContactMaterial.friction = 0.0;
    world.defaultContactMaterial.restitution = 0;
    GAME.physics = world;
    GAME.city = new CityBuilder(GAME.scene, world).build();
    await yieldFrame();

    setLoading('بناء شبكة التنقل وذكاء الكائنات...', 38);
    GAME.nav = new NavGrid(GAME.city.colliders, { cell: 2, margin: 0.55 });
    GAME.civilians = new CivilianSystem(GAME.scene, GAME.nav, GAME.city);
    GAME.lightPool = new StreetLightPool(
      GAME.scene,
      GAME.city.lampCandidates,
      streetLightCountForQuality(SETTINGS.quality)
    );
    GAME.weather = new WeatherSystem(GAME.scene);
    GAME.particles = new ParticleSystem(GAME.scene);
    await yieldFrame();

    setLoading('تركيب المحطات الهولوجرامية والألغاز...', 50);
    GAME.fx = new EffectsSystem(GAME.scene);
    GAME.stationSystem = new StationSystem(GAME.scene);
    GAME.chapters = new ChapterSystem();
    await yieldFrame();

    setLoading('تجميع البطلين وتجهيز الأسلحة والمهارات...', 63);
    GAME.characters.male = new Character('male', GAME.scene);
    GAME.characters.female = new Character('female', GAME.scene);
    const glbLoads = [];
    for (const charKey of ['male', 'female']) {
      const modelUrl = CHARACTER_GLB_MODELS[charKey];
      if (!modelUrl) continue;
      glbLoads.push(
        GAME.characters[charKey].loadGLBModel(modelUrl).catch((err) => {
          console.warn(`[SHADOWS] تعذر تحميل نموذج ${charKey}:`, err);
        })
      );
    }
    if (glbLoads.length) await Promise.all(glbLoads);
    GAME.activeCharacter = GAME.characters.male;
    GAME.player = new PlayerController(GAME.camera, GAME.scene, world, GAME.city, GAME.nav);
    GAME.player.setMenuMode(true);
    poolAuxiliaryPointLights();
    await yieldFrame();

    setLoading('تحميل الذكاء الاصطناعي والمؤثرات الصوتية...', 76);
    GAME.monsterSystem = new MonsterSystem(GAME.scene, GAME.nav);
    GAME.audio = new AudioEngine();
    GAME.quiz = new QuizSystem();
    await yieldFrame();

    setLoading('ربط الواجهة والخريطة التكتيكية...', 88);
    GAME.applyQuality = (quality) => applyQuality(quality);
    GAME.startGame = (characterKey) => startGame(characterKey);
    GAME.endGame = (win) => endGame(win);
    GAME.restartGame = () => restartGame();
    GAME.hud = new HUDSystem();
    await yieldFrame();

    setLoading('توليد صور البطلين وفتح المدينة...', 96);
    state.phase = 'menu';
    GAME.hud.showStartScreen();
    hideLoading();
    window.__GAME_READY__ = true;

    setTimeout(() => {
      if (GAME.hud) GAME.hud.generatePortraits();
    }, 350);

    requestAnimationFrame(() => {
      GAME.clock.start();
      animate();
    });
  } catch (err) {
    console.error('[SHADOWS] boot failed:', err);
    fatalError(err && err.message ? err.message : String(err));
    window.__GAME_READY__ = true;
  }
}

window.addEventListener('resize', () => resizeRenderer());
window.addEventListener('orientationchange', () => setTimeout(() => resizeRenderer(), 120));

window.addEventListener('keydown', (e) => {
  if (e.code === 'Escape' && state.phase === 'result') {
    const subject = $('subject-overlay');
    if (subject && !subject.classList.contains('hidden')) return;
  }
});

boot();
