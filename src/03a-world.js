/* =========================================================================
   العالم — العارض، السماء، القمر، ما بعد المعالجة، إضاءة الشوارع
   ========================================================================= */

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function maxPixelRatioForQuality(quality) {
  return quality === 'low' ? 0.6 : quality === 'high' ? 1.2 : 0.7;
}

function applyUiQuality(quality) {
  if (document.body) document.body.dataset.quality = quality;
}

function applyCalmMode() {
  if (document.body) document.body.dataset.calm = SETTINGS.calmMode ? 'true' : 'false';
}

function streetLightCountForQuality(quality) {
  return quality === 'low' ? 2 : quality === 'high' ? 8 : 5;
}

function applyShadowQuality(quality) {
  const renderer = GAME.renderer;
  if (!renderer) return;
  renderer.shadowMap.enabled = quality !== 'low';
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  renderer.shadowMap.type = quality === 'high'
    ? THREE.PCFSoftShadowMap
    : quality === 'low'
      ? THREE.BasicShadowMap
      : THREE.PCFShadowMap;
  const moon = GAME.moonLight;
  if (moon) {
    const size = quality === 'high' ? 2048 : quality === 'low' ? 512 : 1024;
    if (moon.shadow.mapSize.x !== size) {
      moon.shadow.mapSize.set(size, size);
      if (moon.shadow.map) {
        moon.shadow.map.dispose();
        moon.shadow.map = null;
      }
    }
    moon.castShadow = quality !== 'low';
  }
}

function createRenderer() {
  const canvas = $('game-canvas');
  const renderer = new THREE.WebGLRenderer({
    canvas,
    // البوابة النهائية للرسم لا تستفيد من MSAA عند استخدام المؤثرات، لذا نعطّله لتوفير الذاكرة والوقت
    antialias: false,
    powerPreference: 'high-performance',
    stencil: false
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxPixelRatioForQuality(SETTINGS.quality)));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = SETTINGS.quality !== 'low';
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  renderer.shadowMap.type = SETTINGS.quality === 'high' ? THREE.PCFSoftShadowMap : THREE.PCFShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.14;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  return renderer;
}

/* ------------------------------- السماء والقمر ------------------------------- */
function buildEnvironment(scene, renderer) {
  scene.background = new THREE.Color(0x02040a);
  scene.fog = new THREE.FogExp2(0x040a10, 0.0145);

  // بيئة انعكاسات PBR: سماء ليلية مع توهج مدينة عند الأفق
  const envCanvas = document.createElement('canvas');
  envCanvas.width = 1024;
  envCanvas.height = 512;
  const ec = envCanvas.getContext('2d');
  const skyGrad = ec.createLinearGradient(0, 0, 0, 512);
  skyGrad.addColorStop(0, '#010309');
  skyGrad.addColorStop(0.38, '#07111d');
  skyGrad.addColorStop(0.48, '#172435');
  skyGrad.addColorStop(0.52, '#251b17');
  skyGrad.addColorStop(0.6, '#071018');
  skyGrad.addColorStop(1, '#020307');
  ec.fillStyle = skyGrad;
  ec.fillRect(0, 0, 1024, 512);
  for (let i = 0; i < 40; i++) {
    const x = rand(0, 1024);
    const y = rand(300, 420);
    const g = ec.createRadialGradient(x, y, 0, x, y, rand(40, 130));
    g.addColorStop(0, `rgba(${randInt(120, 255)},${randInt(70, 160)},${randInt(30, 90)},${rand(0.02, 0.08)})`);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ec.fillStyle = g;
    ec.fillRect(0, 0, 1024, 512);
  }
  for (let i = 0; i < 700; i++) {
    const x = rand(0, 1024);
    const y = rand(0, 260);
    ec.fillStyle = `rgba(180,205,235,${rand(0.015, 0.09)})`;
    ec.fillRect(x, y, 1, 1);
  }
  const envTexture = new THREE.CanvasTexture(envCanvas);
  envTexture.mapping = THREE.EquirectangularReflectionMapping;
  envTexture.colorSpace = THREE.SRGBColorSpace;
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();
  const envRT = pmrem.fromEquirectangular(envTexture);
  scene.environment = envRT.texture;
  envTexture.dispose();
  pmrem.dispose();

  const skyUniforms = {
    uTime: { value: 0 },
    uFlash: { value: 0 }
  };
  const skyMaterial = new THREE.ShaderMaterial({
    uniforms: skyUniforms,
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    vertexShader: `
      varying vec3 vWorld;
      void main() {
        vec4 world = modelMatrix * vec4(position, 1.0);
        vWorld = world.xyz;
        gl_Position = projectionMatrix * viewMatrix * world;
      }
    `,
    fragmentShader: `
      varying vec3 vWorld;
      uniform float uTime;
      uniform float uFlash;
      float hash21(vec2 p) {
        p = fract(p * vec2(123.34, 456.21));
        p += dot(p, p + 45.32);
        return fract(p.x * p.y);
      }
      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        float a = hash21(i);
        float b = hash21(i + vec2(1.0, 0.0));
        float c = hash21(i + vec2(0.0, 1.0));
        float d = hash21(i + vec2(1.0, 1.0));
        return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
      }
      float fbm(vec2 p) {
        float v = 0.0;
        float amp = 0.5;
        for (int i = 0; i < 5; i++) {
          v += amp * noise(p);
          p *= 2.03;
          amp *= 0.5;
        }
        return v;
      }
      void main() {
        vec3 dir = normalize(vWorld);
        float h = clamp(dir.y, 0.0, 1.0);
        vec3 zenith = vec3(0.004, 0.008, 0.019);
        vec3 horizon = vec3(0.027, 0.041, 0.055);
        vec3 col = mix(horizon, zenith, pow(h, 0.52));
        float cityGlow = pow(1.0 - h, 9.0);
        col += vec3(0.11, 0.045, 0.014) * cityGlow * (0.8 + 0.2 * sin(uTime * 0.04));
        vec2 uv = vec2(atan(dir.z, dir.x) * 1.45, dir.y * 3.2);
        float n = fbm(uv * 2.1 + vec2(uTime * 0.004, 0.0));
        float cloud = smoothstep(0.46, 0.72, n) * smoothstep(0.0, 0.22, dir.y);
        col += vec3(0.016, 0.024, 0.033) * cloud;
        float moonHaze = exp(-distance(dir, normalize(vec3(-0.45, 0.5, -0.75))) * 4.5) * 0.018;
        col += vec3(0.25, 0.36, 0.55) * moonHaze;
        col += uFlash * vec3(0.34, 0.48, 0.66) * (0.25 + cloud * 1.1);
        gl_FragColor = vec4(col, 1.0);
      }
    `
  });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(560, 40, 24), skyMaterial);
  sky.frustumCulled = false;
  scene.add(sky);

  // نجوم
  const starTexture = makeGlowTexture('rgba(255,255,255,1)', 'rgba(255,255,255,0)');
  const makeStars = (count, size, opacity) => {
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const a = rand(0, Math.PI * 2);
      const y = rand(0.08, 0.95);
      const r = Math.sqrt(1 - y * y);
      positions[i * 3] = Math.cos(a) * r * 470;
      positions[i * 3 + 1] = y * 470;
      positions[i * 3 + 2] = Math.sin(a) * r * 470;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      color: 0xb9d2ee,
      size,
      map: starTexture,
      transparent: true,
      opacity,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      fog: false,
      sizeAttenuation: true
    });
    const points = new THREE.Points(geo, mat);
    points.frustumCulled = false;
    scene.add(points);
    return points;
  };
  makeStars(420, 1.7, 0.6);
  makeStars(90, 3.3, 0.5);

  // القمر
  const moonDir = new THREE.Vector3(-0.45, 0.5, -0.74).normalize();
  const moonGlow = new THREE.Sprite(new THREE.SpriteMaterial({
    map: makeGlowTexture('rgba(188,215,255,.9)', 'rgba(120,160,230,0)'),
    color: 0xbfd7ff,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    fog: false,
    opacity: 0.9
  }));
  moonGlow.position.copy(moonDir.clone().multiplyScalar(470));
  moonGlow.scale.set(150, 150, 1);
  scene.add(moonGlow);

  const moonDisc = new THREE.Sprite(new THREE.SpriteMaterial({
    map: makeGlowTexture('rgba(255,255,255,1)', 'rgba(210,225,255,.1)'),
    color: 0xf4f9ff,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    fog: false
  }));
  moonDisc.position.copy(moonDir.clone().multiplyScalar(468));
  moonDisc.scale.set(24, 24, 1);
  scene.add(moonDisc);

  const moonLight = new THREE.DirectionalLight(0x9fb9e3, 1.28);
  moonLight.position.copy(moonDir.clone().multiplyScalar(130));
  moonLight.castShadow = SETTINGS.quality !== 'low';
  moonLight.shadow.mapSize.set(SETTINGS.quality === 'high' ? 2048 : 1024, SETTINGS.quality === 'high' ? 2048 : 1024);
  moonLight.shadow.camera.near = 1;
  moonLight.shadow.camera.far = 260;
  moonLight.shadow.camera.left = -44;
  moonLight.shadow.camera.right = 44;
  moonLight.shadow.camera.top = 44;
  moonLight.shadow.camera.bottom = -44;
  moonLight.shadow.bias = -0.0006;
  moonLight.shadow.normalBias = 0.035;
  const moonTarget = new THREE.Object3D();
  scene.add(moonTarget);
  moonLight.target = moonTarget;
  scene.add(moonLight);

  const fill = new THREE.DirectionalLight(0x3a5f86, 0.34);
  fill.position.set(60, 40, 70);
  scene.add(fill);

  const hemi = new THREE.HemisphereLight(0x2b4764, 0x04050a, 0.46);
  scene.add(hemi);

  GAME.sky = sky;
  GAME.skyUniforms = skyUniforms;
  GAME.moonLight = moonLight;
  GAME.moonTarget = moonTarget;
  GAME.moonDir = moonDir;
  GAME.lightningFlash = 0;
  applyShadowQuality(SETTINGS.quality);
}

function updateMoon(playerPos) {
  if (!GAME.moonLight) return;
  GAME.moonLight.position.copy(playerPos).addScaledVector(GAME.moonDir, 115);
  GAME.moonLight.target.position.copy(playerPos);
  GAME.moonLight.target.updateMatrixWorld();
}

/* ------------------------------- بركة إضاءة الشوارع ------------------------------- */
class StreetLightPool {
  constructor(scene, candidates, count = 6) {
    this.candidates = candidates;
    this.lights = [];
    this.timer = 0;
    this.time = 0;
    this.count = count;
    for (let i = 0; i < 10; i++) {
      const light = new THREE.PointLight(0xffb46a, 0, 26, 1.7);
      light.castShadow = false;
      light.visible = false;
      scene.add(light);
      this.lights.push(light);
    }
    this.setCount(count);
  }

  setCount(count) {
    this.count = clamp(Math.round(count), 0, this.lights.length);
    for (let i = this.count; i < this.lights.length; i++) {
      this.lights[i].visible = false;
      this.lights[i].intensity = 0;
    }
    this.timer = 1;
  }

  update(playerPos, dt, time) {
    this.timer += dt;
    this.time = time;
    if (this.timer < 0.22) {
      this.applyFlicker();
      return;
    }
    this.timer = 0;
    const ranking = this.candidates
      .map((c) => ({ c, d: c.position.distanceToSquared(playerPos) }))
      .sort((a, b) => a.d - b.d);
    for (let i = 0; i < this.lights.length; i++) {
      const light = this.lights[i];
      const item = i < this.count ? ranking[i] : null;
      if (!item) { light.visible = false; continue; }
      const c = item.c;
      light.visible = true;
      light.position.set(c.position.x, c.y ?? 4.8, c.position.z);
      light.color.set(c.color || 0xffb46a);
      light.distance = c.distance || 26;
      light.decay = 2;
      light.intensity = (c.intensity || 60) * this.flickerFactor(i, time);
      light.userData.base = (c.intensity || 60);
    }
  }

  flickerFactor(i, time) {
    let f = 0.9 + 0.1 * Math.sin(time * (2.1 + i * 0.37) + i * 11.3);
    if (Math.sin(time * 0.73 + i * 7.71) > 0.985) f *= 0.35;
    return f;
  }

  applyFlicker() {
    for (let i = 0; i < this.lights.length; i++) {
      const light = this.lights[i];
      if (light.visible) light.intensity = (light.userData.base || 100) * this.flickerFactor(i, this.time);
    }
  }
}

/* -------------------- تجميع الإضاءة النقطية في بركة واحدة -------------------- */
function poolAuxiliaryPointLights() {
  if (!GAME.lightPool || !GAME.scene) return 0;
  const pool = GAME.lightPool;
  const owned = new Set(pool.lights);
  const skip = new Set();
  for (const key of ['male', 'female']) {
    const character = GAME.characters && GAME.characters[key];
    if (character) character.root.traverse((o) => skip.add(o));
  }

  const world = new THREE.Vector3();
  let moved = 0;
  GAME.scene.traverse((o) => {
    if (!o.isPointLight || owned.has(o) || skip.has(o)) return;
    if (o.userData.keepDynamic || o.userData.pooled) return;
    o.updateWorldMatrix(true, false);
    // الأضواء المطفأة لا تدخل الحساب أصلاً — نطفيها بدل إضافتها للبركة
    if (!(o.intensity > 0.01)) {
      o.visible = false;
      o.userData.pooled = true;
      moved++;
      return;
    }
    o.getWorldPosition(world);
    pool.candidates.push({
      position: world.clone(),
      color: o.color.getHex(),
      intensity: o.intensity,
      distance: o.distance || 20
    });
    o.visible = false;
    o.userData.pooled = true;
    moved++;
  });
  if (moved) {
    console.info(`[SHADOWS] light pool: ${moved} extra point lights folded into ${pool.count} dynamic lights`);
  }
  return moved;
}

/* ------------------------------- ما بعد المعالجة ------------------------------- */
function setupPostProcessing() {
  const renderer = GAME.renderer;
  const scene = GAME.scene;
  const camera = GAME.camera;
  if (GAME.composer) {
    try {
      GAME.composer.passes.forEach((p) => { if (p.dispose) p.dispose(); });
      if (GAME.composer.dispose) GAME.composer.dispose();
    } catch (e) { /* ignore */ }
    GAME.composer = null;
  }

  // الجودة المنخفضة ترسم مباشرة إلى الشاشة بلا أي مؤثرات ما بعد المعالجة
  if (SETTINGS.quality === 'low') {
    GAME.composer = null;
    GAME.bloomPass = null;
    GAME.ssaoPass = null;
    return;
  }

  const w = window.innerWidth;
  const h = window.innerHeight;
  const composer = new EffectComposer(renderer);
  composer.setPixelRatio(renderer.getPixelRatio());
  composer.setSize(w, h);

  if (SETTINGS.quality === 'high') {
    const ssao = new SSAOPass(scene, camera, w, h);
    ssao.output = SSAOPass.OUTPUT.Default;
    ssao.kernelRadius = 12;
    ssao.minDistance = 0.0015;
    ssao.maxDistance = 0.11;
    composer.addPass(ssao);
    GAME.ssaoPass = ssao;
  } else {
    composer.addPass(new RenderPass(scene, camera));
    GAME.ssaoPass = null;
  }

  const bloom = new UnrealBloomPass(new THREE.Vector2(w, h), 0.46, 0.55, 0.9);
  if (SETTINGS.quality === 'balanced') {
    // بلوم بنصف تقريباً من الدقة: نفس التوهج بتكلفة تعبئة أقل بكثير
    const bloomSetSize = bloom.setSize.bind(bloom);
    bloom.setSize = (bw, bh) => bloomSetSize(
      Math.max(1, Math.round(bw * 0.45)),
      Math.max(1, Math.round(bh * 0.45))
    );
  }
  composer.addPass(bloom);
  GAME.bloomPass = bloom;

  composer.addPass(new OutputPass());
  GAME.composer = composer;
}

function resizeRenderer() {
  if (!GAME.renderer || !GAME.camera) return;
  GAME.camera.aspect = window.innerWidth / window.innerHeight;
  GAME.camera.updateProjectionMatrix();
  GAME.renderer.setSize(window.innerWidth, window.innerHeight);
  if (GAME.composer) {
    GAME.composer.setSize(window.innerWidth, window.innerHeight);
  }
}

/* ------------------------------- الطقس: مطر، برق، بخار ------------------------------- */
class WeatherSystem {
  constructor(scene) {
    this.scene = scene;
    this.count = SETTINGS.quality === 'low' ? 420 : SETTINGS.quality === 'high' ? 1200 : 700;
    this.drops = [];
    this.flash = 0;
    this.timer = rand(12, 28);
    this.time = 0;

    const positions = new Float32Array(this.count * 6);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.LineBasicMaterial({
      color: 0x8ba9bd,
      transparent: true,
      opacity: 0.26,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    this.rain = new THREE.LineSegments(geo, mat);
    this.rain.frustumCulled = false;
    this.rain.renderOrder = 3;
    scene.add(this.rain);
    this.positions = positions;

    for (let i = 0; i < this.count; i++) {
      this.drops.push({
        x: rand(-32, 32),
        y: rand(2, 32),
        z: rand(-32, 32),
        speed: rand(16, 28),
        len: rand(0.4, 1.1)
      });
    }

    // وميض البرق
    this.lightningEl = document.createElement('div');
    Object.assign(this.lightningEl.style, {
      position: 'fixed', inset: '0', pointerEvents: 'none', zIndex: '6',
      background: 'rgba(190,220,255,.55)', opacity: '0', mixBlendMode: 'screen'
    });
    document.body.appendChild(this.lightningEl);

    // بخار من فتحات الصرف
    this.steam = [];
    const steamTexture = makeSmokeTexture();
    const ventPositions = [
      new THREE.Vector3(-4.5, 0.1, -23),
      new THREE.Vector3(38, 0.1, 34),
      new THREE.Vector3(-82, 0.1, 9),
      new THREE.Vector3(8, 0.1, 53)
    ];
    ventPositions.forEach((pos, i) => {
      const sprite = new THREE.Sprite(new THREE.SpriteMaterial({
        map: steamTexture,
        color: 0x98a8b3,
        transparent: true,
        opacity: 0,
        depthWrite: false
      }));
      sprite.position.copy(pos);
      sprite.scale.set(2.5, 3.2, 1);
      scene.add(sprite);
      this.steam.push({ sprite, base: pos.clone(), phase: i * 1.7, rise: 0 });
    });
  }

  triggerLightning() {
    this.flash = SETTINGS.calmMode ? 0.16 : 1;
    this.timer = SETTINGS.calmMode ? rand(34, 60) : rand(20, 42);
    if (GAME.audio && !SETTINGS.calmMode) GAME.audio.thunder();
  }

  update(dt, playerPos, time) {
    this.time = time;
    this.flash *= Math.exp(-5.2 * dt);
    if (SETTINGS.calmMode) this.flash = Math.min(this.flash, 0.16);
    if (this.flash < 0.003) this.flash = 0;
    if (GAME.skyUniforms) GAME.skyUniforms.uFlash.value = this.flash * 0.9;
    if (GAME.moonLight) GAME.moonLight.intensity = 1.15 + this.flash * (SETTINGS.calmMode ? 0.5 : 3.2);
    if (GAME.skyUniforms) GAME.skyUniforms.uTime.value = time;
    this.lightningEl.style.opacity = String(this.flash * (SETTINGS.calmMode ? 0.08 : 0.6));

    this.timer -= dt;
    if (this.timer <= 0) this.triggerLightning();

    this.rain.position.set(playerPos.x, 0, playerPos.z);
    const p = this.positions;
    for (let i = 0; i < this.count; i++) {
      const d = this.drops[i];
      d.y -= d.speed * dt;
      d.x += 1.9 * dt;
      if (d.y < -0.5) {
        d.y = rand(18, 33);
        d.x = rand(-32, 32);
        d.z = rand(-32, 32);
      }
      if (d.x > 34) d.x -= 66;
      const idx = i * 6;
      p[idx] = d.x; p[idx + 1] = d.y; p[idx + 2] = d.z;
      p[idx + 3] = d.x + 0.06; p[idx + 4] = d.y - d.len; p[idx + 5] = d.z;
    }
    this.rain.geometry.attributes.position.needsUpdate = true;

    for (const s of this.steam) {
      s.phase += dt * 0.55;
      const cycle = (s.phase % 3.4) / 3.4;
      s.rise = cycle * 4.2;
      s.sprite.position.set(
        s.base.x + Math.sin(time * 0.7 + s.phase) * 0.28,
        s.base.y + s.rise,
        s.base.z + Math.cos(time * 0.5 + s.phase) * 0.2
      );
      const fade = Math.sin(cycle * Math.PI);
      s.sprite.material.opacity = fade * 0.16;
      const scale = 1.8 + cycle * 3.2;
      s.sprite.scale.set(scale, scale * 1.25, 1);
    }
  }
}
