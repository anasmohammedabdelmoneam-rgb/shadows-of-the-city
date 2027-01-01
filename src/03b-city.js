/* =========================================================================
   بناء المدينة — الجزء الأول: الأساسيات، المواد، الكتل، البنايات
   ========================================================================= */

const CITY_GRID = 6;
const CITY_BLOCK = 29;
const CITY_STREET = 13;
const CITY_PERIOD = CITY_BLOCK + CITY_STREET;
const CITY_ORIGIN = -(CITY_GRID * CITY_PERIOD) / 2;
const CITY_EXTENT = 132;
const CITY_LINES = Array.from({ length: CITY_GRID + 1 }, (_, i) => CITY_ORIGIN + i * CITY_PERIOD);
/* بلوك مخصص لفيلا الظلال — يقع في الحي الجنوبي قرب بوابة الاستخراج */
const VILLA_BLOCK = { i: 3, j: 0 };

function createFacadeTextures(seed, band) {
  const rnd = mulberry32(seed);
  const W = 512;
  const H = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  const eCanvas = document.createElement('canvas');
  eCanvas.width = W;
  eCanvas.height = H;
  const ectx = eCanvas.getContext('2d');
  ectx.fillStyle = '#000';
  ectx.fillRect(0, 0, W, H);

  const rows = band === 'low' ? 6 : band === 'mid' ? 10 : 16;
  const cols = 6;
  const styles = [
    { base: '#46525e', dark: '#2b333c', slab: '#57626e', brick: false },
    { base: '#54463d', dark: '#382e28', slab: '#66564b', brick: true },
    { base: '#3d515f', dark: '#263540', slab: '#4e626f', brick: false },
    { base: '#584e43', dark: '#3a332c', slab: '#6d6256', brick: true }
  ];
  const style = styles[seed % styles.length];
  const grad = ctx.createLinearGradient(0, 0, W, H);
  grad.addColorStop(0, style.base);
  grad.addColorStop(0.55, style.dark);
  grad.addColorStop(1, style.base);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  // نسيج خرساني / طوب
  for (let i = 0; i < 9500; i++) {
    const v = randInt(0, 40);
    ctx.fillStyle = `rgba(${v},${v},${v + randInt(0, 8)},${rand(0.02, 0.11)})`;
    ctx.fillRect(rand(0, W), rand(0, H), rand(1, 5), rand(1, 4));
  }
  if (style.brick) {
    ctx.strokeStyle = 'rgba(0,0,0,.23)';
    ctx.lineWidth = 1;
    for (let y = 0; y < H; y += 13) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
      const off = (Math.floor(y / 13) % 2) * 22;
      for (let x = off; x < W; x += 44) {
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 13); ctx.stroke();
      }
    }
  }

  const marginX = 24;
  const marginTop = 20;
  const cellW = (W - marginX * 2) / cols;
  const cellH = (H - marginTop * 2) / rows;

  for (let row = 0; row < rows; row++) {
    const floorY = marginTop + row * cellH;
    // بلاطة الطابق
    ctx.fillStyle = `rgba(120,130,140,${rand(0.035, 0.09)})`;
    ctx.fillRect(0, floorY, W, 3);
    ctx.fillStyle = 'rgba(0,0,0,.28)';
    ctx.fillRect(0, floorY + 3, W, 5);
    ectx.fillStyle = 'rgba(0,0,0,0)';
    for (let col = 0; col < cols; col++) {
      const wx = marginX + col * cellW + cellW * 0.16;
      const wy = floorY + cellH * 0.2;
      const ww = cellW * 0.64;
      const wh = cellH * 0.52;
      const lit = rnd() < 0.38;
      const cold = rnd() < 0.32;
      const litColor = cold ? '#a9d9ff' : '#ffc47d';
      // إطار النافذة
      ctx.fillStyle = 'rgba(5,8,10,.9)';
      ctx.fillRect(wx - 3, wy - 3, ww + 6, wh + 6);
      const wg = ctx.createLinearGradient(wx, wy, wx, wy + wh);
      if (lit) {
        wg.addColorStop(0, litColor);
        wg.addColorStop(1, cold ? 'rgba(80,120,160,.55)' : 'rgba(160,100,40,.45)');
      } else {
        wg.addColorStop(0, 'rgba(16,26,35,.9)');
        wg.addColorStop(0.55, 'rgba(7,13,18,.96)');
        wg.addColorStop(1, 'rgba(23,34,43,.8)');
      }
      ctx.fillStyle = wg;
      ctx.fillRect(wx, wy, ww, wh);
      // الانعكاس على الزجاج
      ctx.strokeStyle = lit ? 'rgba(255,255,255,.11)' : 'rgba(120,160,190,.12)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(wx + 4, wy + wh - 4);
      ctx.lineTo(wx + ww - 8, wy + 6);
      ctx.stroke();
      if (lit) {
        ectx.fillStyle = litColor;
        ectx.globalAlpha = rand(0.45, 1);
        ectx.fillRect(wx, wy, ww, wh);
        ectx.globalAlpha = 1;
        // ستارة
        if (rnd() < 0.45) {
          ctx.fillStyle = cold ? 'rgba(15,30,45,.72)' : 'rgba(40,26,16,.78)';
          ctx.fillRect(wx + ww * (rnd() < 0.5 ? 0 : 0.56), wy, ww * 0.42, wh);
          ectx.fillStyle = 'rgba(0,0,0,.45)';
          ectx.fillRect(wx + ww * 0.55, wy, ww * 0.45, wh);
        }
      } else if (rnd() < 0.18) {
        ctx.fillStyle = 'rgba(55,80,100,.22)';
        ctx.fillRect(wx + ww * 0.2, wy + wh * 0.15, ww * 0.6, wh * 0.6);
      }
      // مكيف تحت بعض النوافذ
      if (rnd() < 0.08) {
        ctx.fillStyle = '#0b0e11';
        ctx.fillRect(wx + ww * 0.2, wy + wh + 5, ww * 0.52, 8);
        ectx.fillStyle = '#000';
        ectx.fillRect(wx + ww * 0.2, wy + wh + 5, ww * 0.52, 8);
      }
    }
    // أعمدة الواجهة
    ctx.fillStyle = 'rgba(0,0,0,.1)';
    for (let c = 0; c <= cols; c++) ctx.fillRect(marginX + c * cellW - 2, floorY, 2, cellH);
  }

  // اتساخ وأمطار
  for (let i = 0; i < 90; i++) {
    const x = rand(0, W);
    const y = rand(0, H);
    const g = ctx.createLinearGradient(x, y, x, y + rand(20, 100));
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(1, `rgba(0,0,0,${rand(0.05, 0.16)})`);
    ctx.fillStyle = g;
    ctx.fillRect(x, y, rand(1, 4), rand(20, 100));
  }

  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  const emissive = new THREE.CanvasTexture(eCanvas);
  emissive.colorSpace = THREE.SRGBColorSpace;
  emissive.anisotropy = 4;
  return { map, emissive };
}

// أسفلت PBR حقيقي الطابع: حقل ارتفاع واحد (ضجيج متعدد الطبقات قابل للبلاط) يُشتق منه
// الألبيدو (بيتومين داكن محايد + حبيبات ركام مكشوفة)، الخشونة العالية الدقيقة الحبيبات،
// خريطة النورمال (Sobel من الارتفاع)، والمعدنية صفر دائمًا كما في الأسفلت الحقيقي.
function makeGroundPbrSet(seed = 11, size = 512, repeat = 44) {
  const rnd = mulberry32(seed * 97 + 13);
  const grids = new Map();
  function noise(period, x, y) {
    let grid = grids.get(period);
    if (!grid) {
      grid = new Float32Array(period * period);
      for (let i = 0; i < grid.length; i++) grid[i] = rnd();
      grids.set(period, grid);
    }
    const gx = (x / size) * period;
    const gy = (y / size) * period;
    const x0 = Math.floor(gx);
    const y0 = Math.floor(gy);
    const fx = gx - x0;
    const fy = gy - y0;
    const sx = fx * fx * (3 - 2 * fx);
    const sy = fy * fy * (3 - 2 * fy);
    const w = period;
    const v00 = grid[(y0 % w) * w + (x0 % w)];
    const v10 = grid[(y0 % w) * w + ((x0 + 1) % w)];
    const v01 = grid[((y0 + 1) % w) * w + (x0 % w)];
    const v11 = grid[((y0 + 1) % w) * w + ((x0 + 1) % w)];
    return (v00 * (1 - sx) + v10 * sx) * (1 - sy) + (v01 * (1 - sx) + v11 * sx) * sy;
  }

  const alb = document.createElement('canvas'); alb.width = alb.height = size;
  const rgh = document.createElement('canvas'); rgh.width = rgh.height = size;
  const nrm = document.createElement('canvas'); nrm.width = nrm.height = size;
  const actx = alb.getContext('2d');
  const rctx = rgh.getContext('2d');
  const nctx = nrm.getContext('2d');
  const aImg = actx.createImageData(size, size);
  const rImg = rctx.createImageData(size, size);
  const nImg = nctx.createImageData(size, size);
  const height = new Float32Array(size * size);
  const clamp01 = (v) => Math.max(0, Math.min(1, v));

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = y * size + x;
      const n4 = noise(4, x, y);
      const n16 = noise(16, x, y);
      const n64 = noise(64, x, y);
      const n256 = noise(256, x, y);
      const h = n4 * 0.15 + n16 * 0.2 + n64 * 0.32 + n256 * 0.5 + rnd() * 0.16;
      height[idx] = h;

      // الألبيدو: بيتومين محايد داكن، ركام مكشوف أفتح في بقع دقيقة، كوارتز نادر لامع
      const roll = rnd();
      let r, g, b, rough;
      if (roll < 0.16) {
        const v = 118 + rnd() * 72;
        if (rnd() < 0.18) { r = v * 1.06; g = v * 0.98; b = v * 0.84; }
        else { r = v * 0.94; g = v * 0.98; b = v * 1.04; }
        rough = 230 + rnd() * 24;
      } else if (roll < 0.175) {
        const v = 178 + rnd() * 40;
        r = g = b = v;
        rough = 205 + rnd() * 25;
      } else {
        const v = 44 + rnd() * 20 + n256 * 14;
        r = v * 0.96; g = v; b = v * 1.06;
        rough = 198 + rnd() * 40 - n4 * 10;
        if (rnd() < 0.02) { r *= 0.5; g *= 0.5; b *= 0.5; }
      }
      const tone = 0.86 + n4 * 0.22 + n16 * 0.08;
      const shade = 0.78 + clamp01(h) * 0.42;
      const o = idx * 4;
      aImg.data[o] = clamp01((r / 255) * tone * shade) * 255;
      aImg.data[o + 1] = clamp01((g / 255) * tone * shade) * 255;
      aImg.data[o + 2] = clamp01((b / 255) * tone * shade) * 255;
      aImg.data[o + 3] = 255;
      const rv = Math.max(0, Math.min(255, Math.round(rough)));
      rImg.data[o] = rImg.data[o + 1] = rImg.data[o + 2] = rv;
      rImg.data[o + 3] = 255;
    }
  }

  // النورمال من الارتفاع بـ Sobel مع لفّ الحواف (بلاط سلس)
  const strength = 2.4;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const xm = (x - 1 + size) % size;
      const xp = (x + 1) % size;
      const ym = (y - 1 + size) % size;
      const yp = (y + 1) % size;
      const dx = (height[y * size + xp] - height[y * size + xm]) * strength;
      const dy = (height[yp * size + x] - height[ym * size + x]) * strength;
      const inv = 1 / Math.sqrt(dx * dx + dy * dy + 1);
      const o = (y * size + x) * 4;
      nImg.data[o] = (-dx * inv * 0.5 + 0.5) * 255;
      nImg.data[o + 1] = (dy * inv * 0.5 + 0.5) * 255;
      nImg.data[o + 2] = (inv * 0.5 + 0.5) * 255;
      nImg.data[o + 3] = 255;
    }
  }
  actx.putImageData(aImg, 0, 0);
  rctx.putImageData(rImg, 0, 0);
  nctx.putImageData(nImg, 0, 0);

  // شقوق شعرية داكنة رفيعة فوق الألبيدو فقط
  for (let i = 0; i < 10; i++) {
    actx.strokeStyle = 'rgba(8,9,10,.4)';
    actx.lineWidth = 1;
    actx.beginPath();
    let cx = rnd() * size;
    let cy = rnd() * size;
    actx.moveTo(cx, cy);
    for (let j = 0; j < 5; j++) {
      cx += (rnd() - 0.5) * 70;
      cy += (rnd() - 0.5) * 70;
      actx.lineTo(cx, cy);
    }
    actx.stroke();
  }

  const mk = (cv, srgb) => {
    const t = new THREE.CanvasTexture(cv);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repeat, repeat);
    t.anisotropy = 8;
    if (srgb) t.colorSpace = THREE.SRGBColorSpace;
    return t;
  };
  const metal = document.createElement('canvas');
  metal.width = metal.height = size;
  const mctx = metal.getContext('2d');
  mctx.fillStyle = '#000000';
  mctx.fillRect(0, 0, size, size);
  return {
    map: mk(alb, true),
    roughnessMap: mk(rgh, false),
    metalnessMap: mk(metal, false),
    normalMap: mk(nrm, false)
  };
}

function makeSidewalkTexture() {
  return makeCanvasTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#3d4349';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 4000; i++) {
      const v = randInt(48, 108);
      ctx.fillStyle = `rgba(${v},${v},${v},${rand(0.05, 0.2)})`;
      ctx.fillRect(rand(0, w), rand(0, h), rand(1, 3), rand(1, 3));
    }
    ctx.strokeStyle = 'rgba(0,0,0,.36)';
    ctx.lineWidth = 2;
    for (let x = 0; x <= w; x += 64) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
    }
    for (let y = 0; y <= h; y += 64) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
    }
    for (let i = 0; i < 14; i++) {
      const x = rand(0, w), y = rand(0, h);
      ctx.strokeStyle = 'rgba(0,0,0,.25)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + rand(-30, 30), y + rand(4, 30));
      ctx.stroke();
    }
  }, { wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, repeat: [7, 7] });
}

function makeConcreteTexture() {
  return makeCanvasTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#434a51';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 5000; i++) {
      const v = randInt(52, 118);
      ctx.fillStyle = `rgba(${v},${v},${v + 3},${rand(0.08, 0.22)})`;
      ctx.fillRect(rand(0, w), rand(0, h), rand(1, 4), rand(1, 4));
    }
    for (let i = 0; i < 12; i++) {
      ctx.strokeStyle = `rgba(70,80,85,${rand(0.03, 0.09)})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(rand(0, w), 0);
      ctx.lineTo(rand(0, w), h);
      ctx.stroke();
    }
  }, { wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, repeat: [2, 4] });
}

class CityBuilder {
  constructor(scene, world) {
    this.scene = scene;
    this.world = world;
    this.rng = mulberry32(0x51F0A11);
    this.buildings = [];
    this.colliders = [];
    this.raycastMeshes = [];
    this.cameraColliders = [];
    this.lampCandidates = [];
    this.alleyPoints = [];
    this.plazaCenters = [];
    this.signMaterials = [];
    this.beacons = [];
    this.carHazards = [];
    this.puddles = [];
    this.boundaryBodies = [];
    this.gate = null;
    this.time = 0;
    this.blockInfo = [];
    this.landmarks = {};
    this.landmarkDynamic = new Set();
  }

  r(min = 0, max = 1) { return min + this.rng() * (max - min); }
  ri(min, max) { return Math.floor(this.r(min, max + 1)); }

  build() {
    this.createMaterials();
    this.createGround();
    this.createReferenceStreet();
    this.createBlocks();
    this.decorateBuildings();
    this.createStreetFurniture();
    this.createLamps();
    this.createCars();
    this.createProps();
    this.createGate();
    this.createBoundaries();
    this.createDistantSkyline();
    this.optimizeStaticScene();
    return this;
  }

  createMaterials() {
    this.materials = {};
    // أسفلت: مجموعة PBR خاصة به (تكرار 44 على طريق 310م ← حبيبات بمقياسaggregate حقيقي تقريبًا)
    this.materials.asphaltPbr = makeGroundPbrSet(11, 512, 44);
    this.materials.asphalt = new THREE.MeshPhysicalMaterial({
      color: 0xb9bfc6,
      map: this.materials.asphaltPbr.map,
      roughnessMap: this.materials.asphaltPbr.roughnessMap,
      metalnessMap: this.materials.asphaltPbr.metalnessMap,
      normalMap: this.materials.asphaltPbr.normalMap,
      normalScale: new THREE.Vector2(0.65, 0.65),
      metalness: 0,
      roughness: 1,
      clearcoat: 0.38,
      clearcoatRoughness: 0.3,
      envMapIntensity: 0.5
    });

    // أرصفة: مجموعتها الخاصة بتكرار يوافق بلاطاتها
    this.materials.walkPbr = makeGroundPbrSet(23, 512, 7);
    this.materials.sidewalkMap = makeSidewalkTexture();
    this.materials.sidewalk = new THREE.MeshStandardMaterial({
      color: 0xb4babe,
      map: this.materials.sidewalkMap,
      roughnessMap: this.materials.walkPbr.roughnessMap,
      metalnessMap: this.materials.walkPbr.metalnessMap,
      normalMap: this.materials.walkPbr.normalMap,
      normalScale: new THREE.Vector2(0.4, 0.4),
      metalness: 0,
      roughness: 1,
      envMapIntensity: 0.3
    });

    // خرسانة: مجموعة ثالثة أنعم بتكرار أوسع
    this.materials.concretePbr = makeGroundPbrSet(37, 512, 3);
    this.materials.concreteMap = makeConcreteTexture();
    this.materials.base = new THREE.MeshStandardMaterial({
      color: 0x9aa1a7,
      map: this.materials.concreteMap,
      roughnessMap: this.materials.concretePbr.roughnessMap,
      metalnessMap: this.materials.concretePbr.metalnessMap,
      normalMap: this.materials.concretePbr.normalMap,
      normalScale: new THREE.Vector2(0.3, 0.3),
      roughness: 1,
      metalness: 0.02,
      envMapIntensity: 0.3
    });
    this.materials.roof = new THREE.MeshStandardMaterial({ color: 0x0a0d11, roughness: 0.94, metalness: 0.18 });
    this.materials.darkMetal = new THREE.MeshStandardMaterial({ color: 0x11171c, roughness: 0.55, metalness: 0.7, envMapIntensity: 0.5 });
    this.materials.rust = new THREE.MeshStandardMaterial({ color: 0x2d1b13, roughness: 0.88, metalness: 0.25 });
    this.materials.glass = new THREE.MeshPhysicalMaterial({ color: 0x071219, roughness: 0.08, metalness: 0.7, clearcoat: 1, envMapIntensity: 0.85 });

    this.facadeBands = { low: [], mid: [], tall: [] };
    const bands = [
      ['low', 2, 6], ['mid', 4, 10], ['tall', 7, 15]
    ];
    bands.forEach(([band, count, seedBase]) => {
      for (let i = 0; i < count; i++) {
        const { map, emissive } = createFacadeTextures(seedBase * 97 + i * 13 + (band === 'tall' ? 4 : band === 'mid' ? 2 : 0), band);
        const mat = new THREE.MeshStandardMaterial({
          color: 0xffffff,
          map,
          emissiveMap: emissive,
          emissive: 0xffffff,
          emissiveIntensity: 1.35,
          roughness: 0.85,
          metalness: 0.05,
          envMapIntensity: 0.3
        });
        this.facadeBands[band].push(mat);
      }
    });

    // الماء عازل كهربائي ناعم: معدنية صفر وخشونة منتظمة منخفضة = مرآة حقيقية للإنارة
    this.materials.puddle = new THREE.MeshPhysicalMaterial({
      color: 0x0d1620,
      metalness: 0,
      roughness: 0.06,
      clearcoat: 1,
      clearcoatRoughness: 0.04,
      transparent: true,
      opacity: 0.85,
      envMapIntensity: 1.1,
      depthWrite: false
    });
  }

  addStaticBox(x, y, z, w, h, d, mesh = null) {
    const body = new CANNON.Body({
      mass: 0,
      shape: new CANNON.Box(new CANNON.Vec3(w / 2, h / 2, d / 2)),
      position: new CANNON.Vec3(x, y, z)
    });
    this.world.addBody(body);
    this.colliders.push({ x, z, w, d, h, body });
    return body;
  }

  createGround() {
    const outer = new THREE.Mesh(
      new THREE.PlaneGeometry(620, 620),
      new THREE.MeshStandardMaterial({ color: 0x020407, roughness: 1, metalness: 0 })
    );
    outer.rotation.x = -Math.PI / 2;
    outer.position.y = -0.3;
    outer.receiveShadow = true;
    this.scene.add(outer);

    const road = new THREE.Mesh(new THREE.PlaneGeometry(310, 310), this.materials.asphalt);
    road.rotation.x = -Math.PI / 2;
    road.position.y = 0;
    road.receiveShadow = true;
    this.scene.add(road);
    this.roadMesh = road;
    this.raycastMeshes.push(road);

    // أرضية الفيزياء
    const groundBody = new CANNON.Body({ mass: 0, shape: new CANNON.Plane() });
    groundBody.quaternion.setFromEuler(-Math.PI / 2, 0, 0);
    this.world.addBody(groundBody);
    this.groundBody = groundBody;

    // خطوط رطبة عريضة تعكس الأضواء (AAA: برك أكثر وأكبر كما في الصورة المرجعية)
    const puddleGeo = new THREE.CircleGeometry(1, 22);
    for (let i = 0; i < 85; i++) {
      const onVertical = chance(0.5);
      const line = choice(CITY_LINES);
      const along = rand(-118, 118);
      const offset = rand(-5.5, 5.5);
      let x = onVertical ? line + offset : along;
      let z = onVertical ? along : line + offset;
      if (Math.abs(x) > 145 || Math.abs(z) > 145) continue;
      if (Math.abs(x) < 4 && Math.abs(z - 10) < 8) continue;
      const puddle = new THREE.Mesh(puddleGeo, this.materials.puddle);
      puddle.rotation.x = -Math.PI / 2;
      puddle.rotation.z = rand(0, Math.PI * 2);
      puddle.position.set(x, 0.012 + i * 0.00002, z);
      puddle.scale.set(rand(1.8, 5.2), rand(1.0, 2.8), 1);
      puddle.receiveShadow = true;
      puddle.renderOrder = 1;
      this.scene.add(puddle);
      this.puddles.push(puddle);
    }
  }

  // AAA: مقطع شارع البداية مطابق لمرجع الصورة المولّدة — برج داكن مركزي،
  // برج مضيء يمينًا، نقطة مهمة سماوية، مع بقاء بقية المدينة كما هي.
  createReferenceStreet() {
    const startZ = 116;
    const brightMat = this.facadeBands.tall[0].clone();
    brightMat.emissiveIntensity = 1.35;
    brightMat.roughnessMap = this.materials.asphaltPbr.roughnessMap;
    brightMat.metalnessMap = this.materials.asphaltPbr.metalnessMap;
    brightMat.normalMap = this.materials.asphaltPbr.normalMap;
    brightMat.normalScale = new THREE.Vector2(0.3, 0.3);
    this.facadeBands.tall.unshift(brightMat);
    const centerTower = this.addBuilding(-2, startZ - 78, 17, 14, 42, { buildings: [] });
    if (centerTower && centerTower.mesh) centerTower.mesh.material = brightMat;
    const rightTower = this.addBuilding(26, startZ - 92, 15, 14, 48, { buildings: [] });
    if (rightTower && rightTower.mesh) rightTower.mesh.material = brightMat;
    const leftTower = this.addBuilding(-30, startZ - 104, 13, 12, 30, { buildings: [] });
    this.referenceBuildings = [centerTower, rightTower, leftTower];

    // برك انعكاس إضافية على مقطع البداية
    const trail = [
      [0, 104, 5.5, 2.6], [-4, 94, 4.2, 2.0], [5, 84, 4.8, 2.2],
      [-3, 74, 3.6, 1.8], [4, 64, 4.4, 2.0], [0, 54, 3.2, 1.6]
    ];
    for (const [x, z, sx, sz] of trail) {
      const p = new THREE.Mesh(new THREE.CircleGeometry(1, 26), this.materials.puddle);
      p.rotation.x = -Math.PI / 2;
      p.rotation.z = rand(0, Math.PI * 2);
      p.position.set(x, 0.02, z);
      p.scale.set(sx, sz, 1);
      p.receiveShadow = true;
      p.renderOrder = 2;
      this.scene.add(p);
      this.puddles.push(p);
    }
  }

  createBlocks() {
    for (let i = 0; i < CITY_GRID; i++) {
      for (let j = 0; j < CITY_GRID; j++) {
        const cx = CITY_ORIGIN + i * CITY_PERIOD + CITY_STREET / 2 + CITY_BLOCK / 2;
        const cz = CITY_ORIGIN + j * CITY_PERIOD + CITY_STREET / 2 + CITY_BLOCK / 2;
        this.createBlock(cx, cz, i, j);
      }
    }
  }

  createBlock(cx, cz, i, j) {
    const sidewalk = new THREE.Mesh(new THREE.BoxGeometry(CITY_BLOCK, 0.08, CITY_BLOCK), this.materials.sidewalk);
    sidewalk.position.set(cx, 0.04, cz);
    sidewalk.receiveShadow = true;
    this.scene.add(sidewalk);

    const info = { x: cx, z: cz, i, j, buildings: [], type: 'built' };
    this.blockInfo.push(info);

    if (i === VILLA_BLOCK.i && j === VILLA_BLOCK.j) {
      info.type = 'villa';
      this.createVilla(cx, cz, info);
      return;
    }

    // أربعة معالم مخصّصة لفصول المهمة (مبنى، مستشفى، بيت مهجور، مدرسة)
    const landmarkKey = typeof LANDMARK_BLOCKS !== 'undefined' ? LANDMARK_BLOCKS[`${i},${j}`] : null;
    if (landmarkKey) {
      info.type = 'landmark';
      info.landmarkKey = landmarkKey;
      this.createLandmarkSite(cx, cz, info, landmarkKey);
      return;
    }

    if (this.r() < 0.12) {
      info.type = 'plaza';
      this.plazaCenters.push(new THREE.Vector3(cx, 0, cz));
      this.createPlaza(cx, cz, info);
      return;
    }

    const inner = CITY_BLOCK - 5.1;
    const axis = this.r() < 0.5 ? 'x' : 'z';
    const count = this.r() < 0.36 ? 1 : this.r() < 0.78 ? 2 : 3;
    const gap = count === 1 ? 0 : this.r(2.8, 3.8);
    const usable = inner - gap * (count - 1);
    let weights = [];
    for (let k = 0; k < count; k++) weights.push(this.r(0.75, 1.3));
    const sum = weights.reduce((a, b) => a + b, 0);
    weights = weights.map((w) => w / sum);

    let cursor = -inner / 2;
    const pieces = [];
    for (let k = 0; k < count; k++) {
      const sizeAlong = Math.max(4.2, usable * weights[k]);
      const otherSize = Math.max(6.5, count === 1 ? inner * this.r(0.64, 0.95) : inner * this.r(0.76, 1));
      const alongCenter = cursor + sizeAlong / 2;
      cursor += sizeAlong + gap;
      let w, d, bx, bz;
      if (axis === 'x') {
        w = sizeAlong;
        d = otherSize;
        bx = cx + alongCenter;
        bz = cz + this.r(-(inner - d) / 2, (inner - d) / 2);
      } else {
        d = sizeAlong;
        w = otherSize;
        bx = cx + this.r(-(inner - w) / 2, (inner - w) / 2);
        bz = cz + alongCenter;
      }
      pieces.push({ x: bx, z: bz, w, d });
      if (k > 0) {
        const prev = pieces[k - 1];
        this.alleyPoints.push({
          x: axis === 'x' ? (prev.x + bx) / 2 : cx,
          z: axis === 'x' ? cz : (prev.z + bz) / 2,
          angle: axis === 'x' ? Math.PI / 2 : 0,
          width: gap
        });
      }
    }

    for (const piece of pieces) {
      const heightRoll = this.r();
      let h;
      if (heightRoll < 0.28) h = this.r(7, 14);
      else if (heightRoll < 0.74) h = this.r(15, 28);
      else h = this.r(31, 54);
      // أبراج أعلى في مركز المدينة
      const distanceFromCenter = Math.hypot(cx, cz);
      if (distanceFromCenter < 45 && this.r() < 0.3) h *= this.r(1.05, 1.32);
      const building = this.addBuilding(piece.x, piece.z, piece.w, piece.d, h, info);
      info.buildings.push(building);
    }
  }

  addBuilding(x, z, w, d, h, blockInfo) {
    const band = h < 15 ? 'low' : h < 30 ? 'mid' : 'tall';
    const mat = choice(this.facadeBands[band]);
    const geo = new THREE.BoxGeometry(w, h, d);
    // مادة واحدة لكل واجهة: يسمح بدمج كل المباني في رسم واحد لكل نوع واجهة
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, h / 2 + 0.08, z);
    mesh.castShadow = SETTINGS.quality !== 'low';
    mesh.receiveShadow = true;
    this.scene.add(mesh);
    this.raycastMeshes.push(mesh);
    this.cameraColliders.push(mesh);

    const baseH = Math.min(3.1, h * 0.28);
    const base = new THREE.Mesh(new THREE.BoxGeometry(w + 0.2, baseH, d + 0.2), this.materials.base);
    base.position.set(x, baseH / 2 + 0.08, z);
    base.castShadow = false;
    base.receiveShadow = true;
    this.scene.add(base);
    this.cameraColliders.push(base);

    // إفريز السطح
    const cornice = new THREE.Mesh(new THREE.BoxGeometry(w + 0.5, 0.55, d + 0.5), this.materials.base);
    cornice.position.set(x, h + 0.2, z);
    cornice.castShadow = true;
    cornice.receiveShadow = true;
    this.scene.add(cornice);

    // تفاصيل السطح
    const roofGroup = new THREE.Group();
    const acCount = this.ri(1, 3);
    for (let k = 0; k < acCount; k++) {
      const aw = this.r(0.8, 1.8);
      const ah = this.r(0.5, 1.1);
      const ad = this.r(0.8, 1.7);
      const ac = new THREE.Mesh(new THREE.BoxGeometry(aw, ah, ad), this.materials.darkMetal);
      ac.position.set(x + this.r(-w * 0.32, w * 0.32), h + 0.5 + ah / 2, z + this.r(-d * 0.32, d * 0.32));
      ac.castShadow = true;
      ac.receiveShadow = true;
      roofGroup.add(ac);
    }
    if (h > 24 && this.r() < 0.45) {
      const tank = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 2.2, 10), this.materials.rust);
      tank.position.set(x + this.r(-w * 0.25, w * 0.25), h + 1.6, z + this.r(-d * 0.25, d * 0.25));
      tank.castShadow = true;
      roofGroup.add(tank);
    }
    if (h > 34 && this.r() < 0.62) {
      const antenna = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.08, this.r(4, 9), 5), this.materials.darkMetal);
      antenna.position.set(x, h + antenna.geometry.parameters.height / 2 + 0.5, z);
      roofGroup.add(antenna);
      const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 8), new THREE.MeshBasicMaterial({ color: 0xff2d3a, toneMapped: false }));
      beacon.position.set(x, h + antenna.geometry.parameters.height + 0.55, z);
      roofGroup.add(beacon);
      this.beacons.push(beacon);
    }
    this.scene.add(roofGroup);

    // شرفة/سلّم حريق على بعض المباني
    if (h > 12 && this.r() < 0.35) {
      const side = this.r() < 0.5 ? -1 : 1;
      const floors = Math.min(4, Math.floor(h / 7));
      for (let f = 1; f <= floors; f++) {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.12, 0.85), this.materials.darkMetal);
        rail.position.set(x + side * (w / 2 + 0.45), 3.2 + f * 4.1, z);
        rail.castShadow = true;
        this.scene.add(rail);
        const bar = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.06, 0.06), this.materials.darkMetal);
        bar.position.set(x + side * (w / 2 + 0.45), 4.15 + f * 4.1, z + 0.38);
        this.scene.add(bar);
      }
    }

    // فتحة/مدخل مضيء عرضي
    if (this.r() < 0.55) {
      const signSide = this.r() < 0.5 ? -1 : 1;
      const entrance = new THREE.Mesh(
        new THREE.PlaneGeometry(1.5, 2.5),
        new THREE.MeshBasicMaterial({ color: this.r() < 0.6 ? 0xffc17c : 0x8fe5ff, transparent: true, opacity: 0.5, toneMapped: false })
      );
      entrance.position.set(x + signSide * (w / 2 + 0.12), 1.45, z + this.r(-d * 0.2, d * 0.2));
      entrance.rotation.y = signSide > 0 ? Math.PI / 2 : -Math.PI / 2;
      this.scene.add(entrance);
      this.lampCandidates.push({
        position: new THREE.Vector3(x + signSide * (w / 2 + 1.6), 2.6, entrance.position.z),
        color: 0xffb565,
        intensity: 35,
        distance: 10
      });
    }

    this.addStaticBox(x, h / 2 + 0.08, z, w + 0.2, h, d + 0.2);
    const building = { x, z, w, d, h, mesh, blockCenter: { x: blockInfo.x, z: blockInfo.z }, band };
    this.buildings.push(building);
    return building;
  }

  createPlaza(cx, cz, info) {
    // أرضية بلاط
    const floor = new THREE.Mesh(new THREE.BoxGeometry(CITY_BLOCK - 4, 0.06, CITY_BLOCK - 4), this.materials.sidewalk);
    floor.position.set(cx, 0.1, cz);
    floor.receiveShadow = true;
    this.scene.add(floor);
    // كشك/حاوية
    const kioskW = this.r(3.4, 5.2);
    const kioskD = this.r(2.8, 4.2);
    const kiosk = new THREE.Mesh(new THREE.BoxGeometry(kioskW, 2.7, kioskD), this.materials.base);
    kiosk.position.set(cx + this.r(-6, 6), 1.45, cz + this.r(-6, 6));
    kiosk.castShadow = true;
    kiosk.receiveShadow = true;
    this.scene.add(kiosk);
    this.cameraColliders.push(kiosk);
    this.raycastMeshes.push(kiosk);
    this.addStaticBox(kiosk.position.x, 1.35, kiosk.position.z, kioskW, 2.7, kioskD);
    info.buildings.push({ x: kiosk.position.x, z: kiosk.position.z, w: kioskW, d: kioskD, h: 2.7 });
  }
}
