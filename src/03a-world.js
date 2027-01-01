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
  if (typeof GAME !== 'undefined' && GAME.particles) GAME.particles.setEnabled(!SETTINGS.calmMode);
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
  // سطوع متوازن بين القديمة والحالية: تعريض أقل حتى لا تنفجر الإنارة الدافئة بيضاء
  renderer.toneMappingExposure = 0.82;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  return renderer;
}

/* ------------------------------- السماء والقمر ------------------------------- */
function buildEnvironment(scene, renderer) {
  scene.background = new THREE.Color(0x02040a);
  // AAA: ضباب سينمائي أخف من النسخة الأساسية حتى تبقى المباني مقروءة
  scene.fog = new THREE.FogExp2(0x0b1620, 0.0072);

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

  const moonLight = new THREE.DirectionalLight(0x9fb9e3, 1.12);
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

  const fill = new THREE.DirectionalLight(0x3a5f86, 0.15);
  fill.position.set(60, 40, 70);
  scene.add(fill);

  const hemi = new THREE.HemisphereLight(0x3d5f88, 0x0a0d14, 0.4);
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
// تمرير سينمائي أخير (بعد OutputPass، أي على ألوان الشاشة): تدرّج لوني بارد/دافئ،
// منحنى تباين خفيف، فينيت حول الحواف، حبيبات فيلم، وانحراف لوني نابض عند الإصابة.
const CinematicGradeShader = {
  uniforms: {
    tDiffuse: { value: null },
    uTime: { value: 0 },
    uRes: { value: new THREE.Vector2(1, 1) },
    uGrain: { value: 0.03 },
    uVignette: { value: 0.3 },
    uAberration: { value: 0.004 },
    uHurt: { value: 0 }
  },
  vertexShader: /* glsl */`
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */`
    uniform sampler2D tDiffuse;
    uniform float uTime, uGrain, uVignette, uAberration, uHurt;
    uniform vec2 uRes;
    varying vec2 vUv;
    float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123); }
    void main() {
      vec2 uv = vUv;
      vec2 centered = uv - 0.5;
      float dist = length(centered);
      float ca = uAberration * (0.35 + dist * 1.8) + uHurt * 0.006 * dist;
      vec2 off = centered * ca;
      vec3 col;
      col.r = texture2D(tDiffuse, uv + off).r;
      col.g = texture2D(tDiffuse, uv).g;
      col.b = texture2D(tDiffuse, uv - off).b;
      float luma = dot(col, vec3(0.299, 0.587, 0.114));
      // تدرّج مقسوم: ظلال مزرقّة باردة وإضاءات دافئة خفيفة
      col *= mix(vec3(0.94, 1.03, 1.10), vec3(1.05, 1.0, 0.93), smoothstep(0.05, 0.85, luma));
      // منحنى S خفيف للتباين السينمائي
      vec3 soft = col * col * (3.0 - 2.0 * col);
      col = mix(col, soft, 0.16);
      // نبضة إصابة: صبغة حمراء عند الحواف تتلاشى مع hurtFlash
      col = mix(col, col * vec3(1.25, 0.72, 0.68), uHurt * smoothstep(0.25, 0.75, dist) * 0.7);
      // فينيت
      float vig = smoothstep(1.05, 0.35, dist * 1.35);
      col *= mix(1.0 - uVignette, 1.0, vig);
      // حبيبات فيلم أقوى في الظلال
      if (uGrain > 0.0001) {
        float g = hash(uv * uRes * 0.5 + fract(uTime) * 371.0) - 0.5;
        col += g * uGrain * (0.35 + 0.65 * (1.0 - luma));
      }
      gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
    }
  `
};

// يُستدعى كل إطار قبل رسم الكومبوزر: وقت الحبيبات ونبضة الإصابة ووضع التهدئة
function updatePostProcessing(dt) {
  const grade = GAME.gradePass;
  if (!grade) return;
  GAME.postTime = (GAME.postTime || 0) + (dt || 0);
  const u = grade.uniforms;
  u.uTime.value = GAME.postTime;
  const hurt = GAME.player && GAME.player.hurtFlash ? Math.max(0, GAME.player.hurtFlash) : 0;
  u.uHurt.value = SETTINGS.calmMode ? hurt * 0.35 : hurt;
  u.uGrain.value = SETTINGS.calmMode ? 0 : (grade.grainBase ?? 0.03);
}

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
    GAME.gradePass = null;
    GAME.fxaaPass = null;
    GAME.ssaoPass = null;
    return;
  }

  const w = window.innerWidth;
  const h = window.innerHeight;
  const composer = new EffectComposer(renderer);
  composer.setPixelRatio(renderer.getPixelRatio());
  composer.setSize(w, h);

  // SSAO حُذف متعمدًا: على أجهزة/تعريفات كثيرة يُنتج شاشة سوداء كاملة،
  // بينما يبقى Bloom والظلال الناعمة كافيين للجودة العالية دون مخاطرة.
  composer.addPass(new RenderPass(scene, camera));
  GAME.ssaoPass = null;

  // بلوم متوازن: توهج خفيف حول المصابيح فقط دون بياض منفجر
  const bloomStrength = SETTINGS.quality === 'high' ? 0.28 : 0.22;
  const bloom = new UnrealBloomPass(new THREE.Vector2(w, h), bloomStrength, 0.35, 0.92);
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

  // تنعيم الحواف FXAA بعد التحويل لفضاء الشاشة (رخيص وآمن على كل التعريفات)
  const pr = renderer.getPixelRatio();
  const fxaa = new ShaderPass(FXAAShader);
  fxaa.uniforms.resolution.value.set(1 / (w * pr), 1 / (h * pr));
  composer.addPass(fxaa);
  GAME.fxaaPass = fxaa;

  // التمرير السينمائي الأخير: تدرّج لوني + فينيت + حبيبات + انحراف لوني
  const grade = new ShaderPass(CinematicGradeShader);
  const isHigh = SETTINGS.quality === 'high';
  grade.uniforms.uRes.value.set(w * pr, h * pr);
  grade.uniforms.uVignette.value = isHigh ? 0.3 : 0.26;
  grade.uniforms.uAberration.value = isHigh ? 0.004 : 0.0025;
  grade.grainBase = isHigh ? 0.032 : 0.02;
  grade.uniforms.uGrain.value = SETTINGS.calmMode ? 0 : grade.grainBase;
  composer.addPass(grade);
  GAME.gradePass = grade;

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
  // ShaderPass لا يحدّث دقة FXAA تلقائيًا — نضبطها ودقة الحبيبات يدويًا
  const pr = GAME.renderer.getPixelRatio();
  if (GAME.fxaaPass) {
    GAME.fxaaPass.uniforms.resolution.value.set(
      1 / (window.innerWidth * pr), 1 / (window.innerHeight * pr));
  }
  if (GAME.gradePass) {
    GAME.gradePass.uniforms.uRes.value.set(window.innerWidth * pr, window.innerHeight * pr);
  }
}

/* ------------------------------- الطقس: مطر، برق، بخار ------------------------------- */
/* ------------------------------- نظام الجسيمات AAA -------------------------------
   مطر حجمي + ضباب أرضي متحرك + غبار عائم مضيء — محدّث كل إطار حول اللاعب. */
class ParticleSystem {
  constructor(scene) {
    this.scene = scene;
    this.enabled = !SETTINGS.calmMode;
    this.buildRain();
    this.buildGroundFog();
    this.buildDust();
  }

  buildRain() {
    const count = SETTINGS.quality === 'low' ? 1600 : SETTINGS.quality === 'high' ? 5200 : 3400;
    this.rainCount = count;
    this.rainVel = new Float32Array(count);
    this.rainPos = new Float32Array(count * 3);
    this.rainSpeeds = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      this.rainPos[i * 3] = rand(-36, 36);
      this.rainPos[i * 3 + 1] = rand(0, 34);
      this.rainPos[i * 3 + 2] = rand(-36, 36);
      this.rainSpeeds[i] = rand(17, 27);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(this.rainPos, 3));
    const mat = new THREE.PointsMaterial({
      color: 0xa9c6dc, size: 0.09, map: makeGlowTexture('rgba(200,230,255,1)', 'rgba(120,180,230,0)'),
      transparent: true, opacity: 0.32, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true
    });
    this.rainPts = new THREE.Points(geo, mat);
    this.rainPts.frustumCulled = false;
    this.rainPts.renderOrder = 4;
    this.scene.add(this.rainPts);
  }

  buildGroundFog() {
    const count = SETTINGS.quality === 'low' ? 40 : SETTINGS.quality === 'high' ? 130 : 85;
    this.fogCount = count;
    this.fogSprites = [];
    const tex = makeSmokeTexture();
    for (let i = 0; i < count; i++) {
      const mat = new THREE.SpriteMaterial({
        map: tex, color: 0x51687c, transparent: true, opacity: 0,
        depthWrite: false, rotation: rand(0, Math.PI * 2)
      });
      const s = new THREE.Sprite(mat);
      s.position.set(rand(-30, 30), rand(0.25, 1.1), rand(-30, 30));
      const sc = rand(3.5, 9);
      s.scale.set(sc, sc * 0.38, 1);
      s.userData = { ox: s.position.x, oz: s.position.z, ph: rand(0, Math.PI * 2), sp: rand(0.25, 0.7), baseO: rand(0.012, 0.038) };
      this.scene.add(s);
      this.fogSprites.push(s);
    }
  }

  buildDust() {
    const count = SETTINGS.quality === 'low' ? 220 : SETTINGS.quality === 'high' ? 700 : 420;
    this.dustCount = count;
    this.dustPos = new Float32Array(count * 3);
    this.dustPhase = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      this.dustPos[i * 3] = rand(-26, 26);
      this.dustPos[i * 3 + 1] = rand(0.3, 7);
      this.dustPos[i * 3 + 2] = rand(-26, 26);
      this.dustPhase[i] = rand(0, Math.PI * 2);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(this.dustPos, 3));
    const mat = new THREE.PointsMaterial({
      color: 0xffd9a0, size: 0.07, map: makeGlowTexture('rgba(255,225,180,1)', 'rgba(255,180,90,0)'),
      transparent: true, opacity: 0.17, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true
    });
    this.dustPts = new THREE.Points(geo, mat);
    this.dustPts.frustumCulled = false;
    this.dustPts.renderOrder = 4;
    this.scene.add(this.dustPts);
  }

  setEnabled(on) {
    this.enabled = !!on;
    if (this.rainPts) this.rainPts.visible = on;
    if (this.dustPts) this.dustPts.visible = on;
    for (const s of this.fogSprites || []) s.visible = on;
  }

  update(dt, playerPos, time) {
    if (!this.enabled || this.rainPts.visible === false && this.dustPts.visible === false) {
      // still allow enabling check below when toggled on externally
      if (!this.enabled) return;
    }
    // المطر حول اللاعب
    if (this.rainPts && this.rainPts.visible) {
      const p = this.rainPos;
      for (let i = 0; i < this.rainCount; i++) {
        let y = p[i * 3 + 1] - this.rainSpeeds[i] * dt;
        let x = p[i * 3] + 1.9 * dt;
        if (y < 0) { y = rand(22, 34); x = rand(-36, 36); p[i * 3 + 2] = rand(-36, 36); }
        if (x > 37) x -= 74;
        p[i * 3] = x; p[i * 3 + 1] = y;
      }
      this.rainPts.position.set(playerPos.x, 0, playerPos.z);
      this.rainPts.geometry.attributes.position.needsUpdate = true;
    }
    // ضباب أرضي منزلق
    for (const s of this.fogSprites || []) {
      if (!s.visible) continue;
      const u = s.userData;
      const drift = time * u.sp + u.ph;
      s.position.set(playerPos.x + Math.sin(drift) * 22 + Math.cos(u.ph) * 8, 0.45 + Math.sin(time * 0.4 + u.ph) * 0.22, playerPos.z + Math.cos(drift * 0.8) * 22 + Math.sin(u.ph) * 8);
      s.material.opacity = u.baseO * (0.65 + 0.35 * Math.sin(time * 0.5 + u.ph * 2));
      s.material.rotation += dt * 0.02;
    }
    // غبار عائم مضيء
    if (this.dustPts && this.dustPts.visible) {
      const p = this.dustPos;
      for (let i = 0; i < this.dustCount; i++) {
        p[i * 3] += Math.sin(time * 0.6 + this.dustPhase[i]) * dt * 0.7;
        p[i * 3 + 1] += Math.cos(time * 0.4 + this.dustPhase[i] * 1.7) * dt * 0.25;
        p[i * 3 + 2] += Math.cos(time * 0.5 + this.dustPhase[i]) * dt * 0.7;
        if (p[i * 3 + 1] < 0.25) p[i * 3 + 1] = 0.4;
        if (p[i * 3 + 1] > 7.5) p[i * 3 + 1] = 7;
      }
      this.dustPts.position.set(playerPos.x, 0, playerPos.z);
      this.dustPts.geometry.attributes.position.needsUpdate = true;
    }
  }
}

class WeatherSystem {
  constructor(scene) {
    this.scene = scene;
    this.count = SETTINGS.quality === 'low' ? 700 : SETTINGS.quality === 'high' ? 2000 : 1200;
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
    if (GAME.moonLight) GAME.moonLight.intensity = 1.35 + this.flash * (SETTINGS.calmMode ? 0.4 : 2.4);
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

    // نظام الجسيمات AAA: مطر حجمي + ضباب أرضي + غبار مضيء حول اللاعب
    if (GAME.particles) {
      GAME.particles.setEnabled(!SETTINGS.calmMode);
      GAME.particles.update(dt, playerPos, time);
    }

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
