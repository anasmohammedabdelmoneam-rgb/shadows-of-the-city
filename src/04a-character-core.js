/* =========================================================================
   الشخصيات — materiales، الهيكل العظمي، الأطراف، اليدين
   ========================================================================= */

function createSkinTexture(baseColor, seed) {
  const rnd = mulberry32(seed);
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2600; i++) {
    const light = rnd() < 0.5;
    ctx.fillStyle = light
      ? `rgba(255,220,195,${rnd() * 0.045})`
      : `rgba(70,35,25,${rnd() * 0.045})`;
    ctx.beginPath();
    ctx.arc(rnd() * 256, rnd() * 256, rnd() * 2 + 0.3, 0, Math.PI * 2);
    ctx.fill();
  }
  for (let i = 0; i < 90; i++) {
    ctx.fillStyle = `rgba(90,50,35,${rnd() * 0.09})`;
    ctx.fillRect(rnd() * 256, rnd() * 256, rnd() * 1.4, rnd() * 1.4);
  }
  for (let i = 0; i < 24; i++) {
    ctx.strokeStyle = `rgba(115,65,50,${rnd() * 0.055})`;
    ctx.lineWidth = 0.5 + rnd();
    ctx.beginPath();
    const x = rnd() * 256, y = rnd() * 256;
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + rnd() * 12 - 6, y + rnd() * 10, x + rnd() * 20 - 10, y + rnd() * 20);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createHairySkinTexture(baseColor, seed) {
  const rnd = mulberry32(seed);
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2200; i++) {
    ctx.fillStyle = rnd() < 0.5
      ? `rgba(255,220,195,${rnd() * 0.04})`
      : `rgba(70,35,25,${rnd() * 0.05})`;
    ctx.beginPath();
    ctx.arc(rnd() * 256, rnd() * 256, rnd() * 2 + 0.3, 0, Math.PI * 2);
    ctx.fill();
  }
  // شعر خفيف على الأطراف: خطوط قصيرة داكنة
  for (let i = 0; i < 900; i++) {
    const x = rnd() * 256;
    const y = rnd() * 256;
    const len = 3 + rnd() * 7;
    const tilt = -0.5 + rnd();
    ctx.strokeStyle = `rgba(38,22,15,${0.08 + rnd() * 0.14})`;
    ctx.lineWidth = 0.6 + rnd() * 0.7;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + tilt * len * 0.5, y + len * 0.5, x + tilt * len, y + len);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.anisotropy = 4;
  return tex;
}

function createCamoTexture(seed) {
  const rnd = mulberry32(seed);
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  const palette = ['#3d4432', '#59614a', '#2a2f24', '#6f6a50', '#1d211a'];
  ctx.fillStyle = palette[0];
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 130; i++) {
    ctx.fillStyle = palette[1 + Math.floor(rnd() * (palette.length - 1))];
    const cx = rnd() * 256;
    const cy = rnd() * 256;
    const rx = 8 + rnd() * 28;
    const ry = 5 + rnd() * 18;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, rnd() * Math.PI, 0, Math.PI * 2);
    ctx.fill();
    // امتداد بقعي بسيط
    ctx.beginPath();
    ctx.ellipse(cx + rx * 0.5, cy - ry * 0.35, rx * 0.5, ry * 0.55, rnd() * Math.PI, 0, Math.PI * 2);
    ctx.fill();
  }
  for (let i = 0; i < 700; i++) {
    ctx.fillStyle = `rgba(0,0,0,${rnd() * 0.08})`;
    ctx.fillRect(rnd() * 256, rnd() * 256, 1, 1);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1.6, 1.6);
  tex.anisotropy = 4;
  return tex;
}

function createBandanaTexture(seed) {
  const rnd = mulberry32(seed);
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#9e1f2b';
  ctx.fillRect(0, 0, 256, 256);
  // نقشة بيزلي كريمية
  const motif = (x, y, scale, tilt) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(tilt);
    ctx.scale(scale, scale);
    ctx.strokeStyle = 'rgba(238,216,192,0.82)';
    ctx.fillStyle = 'rgba(238,216,192,0.16)';
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.moveTo(0, 14);
    ctx.bezierCurveTo(-16, 10, -14, -10, 0, -18);
    ctx.bezierCurveTo(12, -10, 13, 5, 1, 12);
    ctx.bezierCurveTo(-5, 6, -3, -4, 2, -8);
    ctx.stroke();
    ctx.fill();
    ctx.beginPath();
    ctx.arc(1, 13, 3.2, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(238,216,192,0.72)';
    ctx.fill();
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.arc(-9 + i * 6, -22 - (i % 2) * 4, 1.3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  };
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 3; col++) {
      const x = 42 + col * 86 + (row % 2 ? 24 : 0);
      const y = 44 + row * 84;
      motif(x, y, 1.05, (rnd() - 0.5) * 0.5);
      motif(x + 43, y + 39, 0.5, (rnd() - 0.5) * 0.8);
    }
  }
  for (let i = 0; i < 260; i++) {
    ctx.fillStyle = `rgba(245,225,200,${0.06 + rnd() * 0.16})`;
    ctx.beginPath();
    ctx.arc(rnd() * 256, rnd() * 256, 0.5 + rnd() * 1.1, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1.3, 1.3);
  tex.anisotropy = 4;
  return tex;
}

function createFabricTexture(base, seed, type = 'weave') {
  const rnd = mulberry32(seed);
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 256, 256);
  if (type === 'denim') {
    for (let i = 0; i < 256; i += 2) {
      ctx.strokeStyle = `rgba(${rnd() < 0.5 ? '255,255,255' : '0,0,0'},${0.012 + rnd() * 0.025})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + 64, 256);
      ctx.stroke();
    }
    for (let i = 0; i < 5000; i++) {
      ctx.fillStyle = rnd() < 0.5 ? `rgba(160,180,195,${rnd() * 0.04})` : `rgba(0,0,0,${rnd() * 0.05})`;
      ctx.fillRect(rnd() * 256, rnd() * 256, 1, 1);
    }
  } else {
    for (let y = 0; y < 256; y += 2) {
      for (let x = 0; x < 256; x += 2) {
        if (rnd() < 0.36) {
          ctx.fillStyle = rnd() < 0.5 ? `rgba(255,255,255,${rnd() * 0.035})` : `rgba(0,0,0,${rnd() * 0.045})`;
          ctx.fillRect(x, y, 1, 1);
        }
      }
    }
    if (type === 'leather') {
      for (let i = 0; i < 60; i++) {
        ctx.strokeStyle = `rgba(255,255,255,${rnd() * 0.025})`;
        ctx.beginPath();
        ctx.moveTo(rnd() * 256, rnd() * 256);
        ctx.lineTo(rnd() * 256, rnd() * 256);
        ctx.stroke();
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.anisotropy = 4;
  return tex;
}

function makeCapsule(radius, length, material, segments = 10) {
  return new THREE.Mesh(new THREE.CapsuleGeometry(radius, length, 4, segments), material);
}

function makeLathe(profile, material, segments = 12) {
  const points = profile.map(([r, y]) => new THREE.Vector2(r, y));
  return new THREE.Mesh(new THREE.LatheGeometry(points, segments), material);
}

class Character {
  constructor(key, scene) {
    this.key = key;
    this.def = CHARACTER_DEFS[key];
    this.scene = scene;
    this.root = new THREE.Group();
    this.root.name = `character-${key}`;
    this.root.rotation.order = 'YXZ';
    this.root.visible = false;
    this.baseScale = key === 'female' ? 0.965 : 1;
    this.root.scale.setScalar(this.baseScale);

    this.walkPhase = rand(0, Math.PI * 2);
    this.idleTime = rand(0, 20);
    this.aimBlend = 0;
    this.crouchBlend = 0;
    this.abilityBlend = 0;
    this.hurtFlash = 0;
    this.muzzleTimer = 0;
    this.blinkTimer = rand(1.5, 5);
    this.blinkValue = 1;
    this.recoil = 0;
    this.recoilSide = 0;
    this.weaponKick = 0;
    this.footstepDistance = 0;
    this.lastFootstep = 0;
    this.isActive = false;
    this.reloadT = 0;
    this.skinMaterials = [];
    this.fabricMaterials = [];
    this.eyeGroups = [];
    this.parts = {};
    this.muzzleFlashObjects = [];

    this.buildMaterials();
    this.buildRig();
    this.buildBody();
    this.buildHead();
    this.buildClothes();
    this.buildWeapon();
    this.buildAura();
    mergeCharacterRig(this);
    this.finalize();
    scene.add(this.root);
  }

  buildMaterials() {
    const isFemale = this.key === 'female';
    const skinPalette = isFemale ? '#b98166' : '#a97355';
    const skinTex = createSkinTexture(skinPalette, isFemale ? 7107 : 4113);
    this.mats = {};
    this.mats.skin = new THREE.MeshPhysicalMaterial({
      map: skinTex,
      color: 0xffffff,
      roughness: 0.54,
      metalness: 0.02,
      clearcoat: 0.14,
      clearcoatRoughness: 0.38,
      sheen: 0.18,
      sheenColor: new THREE.Color(isFemale ? 0xdba894 : 0xd0a080),
      sheenRoughness: 0.72,
      envMapIntensity: 0.5
    });
    this.skinMaterials.push(this.mats.skin);
    this.mats.skinDark = this.mats.skin.clone();
    this.mats.skinDark.color.set(isFemale ? 0x9b6d57 : 0x8f634b);
    this.skinMaterials.push(this.mats.skinDark);

    this.mats.hair = new THREE.MeshPhysicalMaterial({
      color: isFemale ? 0x5a3a25 : 0x24160f,
      roughness: 0.46,
      metalness: 0.12,
      clearcoat: 0.34,
      clearcoatRoughness: 0.34,
      sheen: 0.45,
      sheenColor: isFemale ? 0x9a6d45 : 0x5d3a24,
      sheenRoughness: 0.48,
      side: THREE.DoubleSide
    });
    this.mats.hairHighlight = new THREE.MeshPhysicalMaterial({
      color: isFemale ? 0x7c5232 : 0x38241a,
      roughness: 0.48,
      metalness: 0.08,
      clearcoat: 0.2,
      side: THREE.DoubleSide
    });
    this.mats.hairTie = new THREE.MeshStandardMaterial({ color: 0x181210, roughness: 0.62, metalness: 0.12 });
    this.mats.eyeWhite = new THREE.MeshPhysicalMaterial({
      color: 0xd9ded8,
      roughness: 0.2,
      clearcoat: 0.6,
      clearcoatRoughness: 0.1
    });
    this.mats.iris = new THREE.MeshPhysicalMaterial({
      color: isFemale ? 0x4a2c1c : 0x59502f,
      roughness: 0.24,
      clearcoat: 0.7,
      clearcoatRoughness: 0.1
    });
    this.mats.pupil = new THREE.MeshBasicMaterial({ color: 0x010101 });
    this.mats.lip = new THREE.MeshPhysicalMaterial({
      color: isFemale ? 0x8c2f3c : 0x6e4438,
      roughness: 0.42,
      clearcoat: 0.32,
      clearcoatRoughness: 0.24,
      sheen: 0.25,
      sheenColor: new THREE.Color(isFemale ? 0xd07f80 : 0xb57d72)
    });
    this.mats.stubble = new THREE.MeshStandardMaterial({
      color: 0x2b1b12,
      roughness: 0.9,
      transparent: true,
      opacity: 0.24,
      depthWrite: false
    });
    this.mats.brow = new THREE.MeshStandardMaterial({ color: isFemale ? 0x2a1810 : 0x2d1b11, roughness: 0.8 });

    // لمعان/ظلال مكياج للبطلة
    this.mats.shadow = new THREE.MeshBasicMaterial({
      color: 0x4b2732,
      transparent: true,
      opacity: 0.26,
      depthWrite: false,
      toneMapped: false
    });
    this.mats.eyeliner = new THREE.MeshBasicMaterial({ color: 0x12090c, toneMapped: false });
    this.mats.blush = new THREE.MeshBasicMaterial({
      color: 0xa2565c,
      transparent: true,
      opacity: 0.16,
      depthWrite: false,
      toneMapped: false
    });

    this.mats.skinLimb = isFemale
      ? this.mats.skin
      : new THREE.MeshPhysicalMaterial({
          map: createHairySkinTexture(skinPalette, 4119),
          color: 0xffffff,
          roughness: 0.62,
          metalness: 0.02,
          clearcoat: 0.06,
          clearcoatRoughness: 0.5,
          sheen: 0.16,
          sheenColor: new THREE.Color(0xc99474),
          sheenRoughness: 0.7,
          envMapIntensity: 0.45
        });

    const tankBase = isFemale ? '#ded7c8' : '#3d4a3e';
    const tankTex = createFabricTexture(tankBase, isFemale ? 141 : 142, 'weave');
    this.mats.tank = new THREE.MeshPhysicalMaterial({
      map: tankTex,
      color: 0xffffff,
      roughness: 0.88,
      metalness: 0,
      sheen: 0.32,
      sheenColor: new THREE.Color(isFemale ? 0xf3ede0 : 0x83907f),
      sheenRoughness: 0.86
    });
    const jacketBase = '#22241f';
    const jacketTex = createFabricTexture(jacketBase, 553, 'leather');
    this.mats.jacket = new THREE.MeshPhysicalMaterial({
      map: jacketTex,
      color: 0xffffff,
      roughness: 0.62,
      metalness: 0.08,
      clearcoat: 0.12,
      clearcoatRoughness: 0.5,
      sheen: 0.24,
      sheenColor: new THREE.Color(0x414437),
      sheenRoughness: 0.72
    });

    // قماش الكارجو الأسود للوسيا
    const cargoTex = createFabricTexture('#14181d', 621, 'denim');
    this.mats.cargoBlack = new THREE.MeshPhysicalMaterial({
      map: cargoTex,
      color: 0xffffff,
      roughness: 0.94,
      metalness: 0,
      sheen: 0.16,
      sheenColor: new THREE.Color(0x3a424d),
      sheenRoughness: 0.9
    });

    // كارجو مموه لجيسون
    this.mats.camo = new THREE.MeshPhysicalMaterial({
      map: createCamoTexture(731),
      color: 0xffffff,
      roughness: 0.95,
      metalness: 0,
      sheen: 0.1,
      sheenColor: new THREE.Color(0x8b8a6c),
      sheenRoughness: 0.92
    });
    this.mats.camoDark = new THREE.MeshStandardMaterial({ color: 0x2b3024, roughness: 0.92, metalness: 0.02 });

    this.mats.jeans = new THREE.MeshPhysicalMaterial({
      map: createFabricTexture('#1a2029', 490, 'denim'),
      color: 0xffffff,
      roughness: 0.86,
      metalness: 0.02,
      sheen: 0.22,
      sheenColor: new THREE.Color(0x343d4d),
      sheenRoughness: 0.8
    });
    this.mats.leather = new THREE.MeshStandardMaterial({ color: 0x161412, roughness: 0.55, metalness: 0.2 });
    this.mats.boot = new THREE.MeshPhysicalMaterial({ color: 0x15110d, roughness: 0.5, metalness: 0.12, clearcoat: 0.25 });
    this.mats.bootBrown = new THREE.MeshPhysicalMaterial({
      color: 0x4a2d1b,
      roughness: 0.62,
      metalness: 0.08,
      clearcoat: 0.2,
      clearcoatRoughness: 0.5
    });
    this.mats.bootSole = new THREE.MeshStandardMaterial({ color: 0x211a16, roughness: 0.88, metalness: 0.04 });

    // جوارب بيضاء بخطوط حمراء/زرقاء وأحذية زرقاء
    this.mats.sock = new THREE.MeshPhysicalMaterial({
      color: 0xe8e4d8,
      roughness: 0.92,
      metalness: 0,
      sheen: 0.3,
      sheenColor: new THREE.Color(0xffffff),
      sheenRoughness: 0.9
    });
    this.mats.sockRed = new THREE.MeshStandardMaterial({ color: 0xb42b32, roughness: 0.86 });
    this.mats.sockBlue = new THREE.MeshStandardMaterial({ color: 0x2a4f8c, roughness: 0.86 });
    this.mats.shoeBlue = new THREE.MeshPhysicalMaterial({
      color: 0x24446e,
      roughness: 0.72,
      metalness: 0.02,
      clearcoat: 0.15,
      clearcoatRoughness: 0.6
    });
    this.mats.shoeSole = new THREE.MeshStandardMaterial({ color: 0xdedad0, roughness: 0.82 });

    // قبعة حمراء/بيضاء ممزقة
    this.mats.capRed = new THREE.MeshStandardMaterial({ color: 0xa8242c, roughness: 0.88, metalness: 0.02 });
    this.mats.capWhite = new THREE.MeshStandardMaterial({ color: 0xe6ddcb, roughness: 0.9, metalness: 0.01 });
    this.mats.capDark = new THREE.MeshStandardMaterial({ color: 0x2a1618, roughness: 0.94 });

    // بندانة حمراء بنقشة بيزلي
    this.mats.bandana = new THREE.MeshStandardMaterial({
      map: createBandanaTexture(913),
      color: 0xffffff,
      roughness: 0.9,
      metalness: 0,
      side: THREE.DoubleSide
    });

    // نظارة شمسية على الرأس
    this.mats.sunglassFrame = new THREE.MeshPhysicalMaterial({
      color: 0x08080a,
      roughness: 0.28,
      metalness: 0.42,
      clearcoat: 0.6,
      clearcoatRoughness: 0.2
    });
    this.mats.sunglassLens = new THREE.MeshPhysicalMaterial({
      color: 0x1c1218,
      roughness: 0.06,
      metalness: 0.55,
      clearcoat: 1,
      clearcoatRoughness: 0.05,
      transparent: true,
      opacity: 0.92
    });

    this.mats.metal = new THREE.MeshStandardMaterial({ color: 0x707a80, roughness: 0.26, metalness: 0.95, envMapIntensity: 1.2 });
    this.mats.silver = new THREE.MeshStandardMaterial({ color: 0xd9dde0, roughness: 0.34, metalness: 0.55, envMapIntensity: 1.35 });
    this.mats.darkMetal = new THREE.MeshStandardMaterial({ color: 0x101317, roughness: 0.35, metalness: 0.85, envMapIntensity: 0.9 });
    this.mats.gold = new THREE.MeshStandardMaterial({ color: 0xc99b4c, roughness: 0.25, metalness: 0.95, envMapIntensity: 1.3 });
    this.mats.clothDark = new THREE.MeshStandardMaterial({ color: 0x0b0d0f, roughness: 0.92 });
    this.mats.rifleTan = new THREE.MeshStandardMaterial({ color: 0x776648, roughness: 0.72, metalness: 0.08 });

    const gunTex = createFabricTexture('#171b1e', 872, 'leather');
    this.mats.gun = new THREE.MeshStandardMaterial({ map: gunTex, color: 0xffffff, roughness: 0.32, metalness: 0.8, envMapIntensity: 1 });
    this.mats.gunPolymer = new THREE.MeshStandardMaterial({ color: 0x111417, roughness: 0.68, metalness: 0.12 });
    this.mats.gunLight = new THREE.MeshBasicMaterial({ color: 0xe7f5ff, toneMapped: false });
  }

  buildRig() {
    const hips = new THREE.Group();
    hips.position.y = 0.95;
    this.root.add(hips);
    this.hips = hips;
    this.hipsBaseY = 0.95;

    this.spine = new THREE.Group();
    this.spine.position.y = 0.04;
    hips.add(this.spine);

    this.chest = new THREE.Group();
    this.chest.position.y = 0.27;
    this.spine.add(this.chest);

    this.headGroup = new THREE.Group();
    this.headGroup.position.y = 0.34;
    this.chest.add(this.headGroup);

    this.legs = {};
    for (const side of [-1, 1]) {
      const name = side < 0 ? 'R' : 'L';
      const hip = new THREE.Group();
      hip.position.set(side * 0.105, -0.03, 0);
      hips.add(hip);
      const knee = new THREE.Group();
      knee.position.y = -0.43;
      hip.add(knee);
      const ankle = new THREE.Group();
      ankle.position.y = -0.4;
      knee.add(ankle);
      this.legs[name] = { hip, knee, ankle };
    }

    this.arms = {};
    for (const side of [-1, 1]) {
      const name = side < 0 ? 'R' : 'L';
      const shoulder = new THREE.Group();
      const shoulderX = this.key === 'female' ? 0.166 : 0.190;
      shoulder.position.set(side * shoulderX, 0.24, 0);
      this.chest.add(shoulder);
      const elbow = new THREE.Group();
      elbow.position.y = -0.31;
      shoulder.add(elbow);
      const wrist = new THREE.Group();
      wrist.position.y = -0.285;
      elbow.add(wrist);
      this.arms[name] = { shoulder, elbow, wrist };
    }
  }

  buildBody() {
    const isFemale = this.key === 'female';
    const limbSkin = isFemale ? this.mats.skin : this.mats.skinLimb;
    const legCloth = isFemale ? this.mats.cargoBlack : this.mats.camo;

    // الحوض — أضيق وأكثر طبيعية من الكرة المنتفخة
    const pelvis = new THREE.Mesh(new THREE.SphereGeometry(0.153, 16, 12), legCloth);
    pelvis.scale.set(isFemale ? 1.12 : 1.04, 0.72, 0.84);
    pelvis.position.y = 0.012;
    this.hips.add(pelvis);
    this.parts.pelvis = pelvis;

    // جذع أساسي يمنع الفراغات تحت القميص
    const core = makeLathe(isFemale ? [
      [0.128, -0.10], [0.138, -0.03], [0.143, 0.06],
      [0.141, 0.13], [0.124, 0.19], [0.090, 0.22]
    ] : [
      [0.140, -0.10], [0.150, -0.03], [0.156, 0.06],
      [0.154, 0.13], [0.138, 0.19], [0.096, 0.22]
    ], this.mats.skin, 14);
    core.scale.z = 0.68;
    core.position.y = 0.02;
    this.chest.add(core);

    const abdomen = makeLathe(isFemale ? [
      [0.120, -0.08], [0.128, -0.02], [0.132, 0.06], [0.129, 0.12], [0.118, 0.17]
    ] : [
      [0.134, -0.08], [0.142, -0.02], [0.148, 0.06], [0.144, 0.12], [0.130, 0.17]
    ], this.mats.skin, 14);
    abdomen.scale.z = 0.70;
    abdomen.position.y = 0.01;
    this.spine.add(abdomen);

    for (const side of [-1, 1]) {
      const name = side < 0 ? 'R' : 'L';
      const leg = this.legs[name];

      /* فخذ ناعم متدرج بأطراف مستديرة تمنع الخطوط المفصلية */
      const thighProfile = isFemale
        ? [[0.0, -0.438], [0.020, -0.434], [0.040, -0.429], [0.058, -0.425],
           [0.064, -0.39], [0.071, -0.34], [0.076, -0.22], [0.081, -0.10],
           [0.079, -0.02], [0.072, 0.025], [0.054, 0.040], [0.028, 0.048], [0.0, 0.052]]
        : [[0.0, -0.438], [0.023, -0.433], [0.045, -0.428], [0.064, -0.425],
           [0.070, -0.39], [0.075, -0.33], [0.087, -0.20], [0.093, -0.08],
           [0.088, -0.01], [0.079, 0.025], [0.060, 0.042], [0.031, 0.052], [0.0, 0.056]];
      const thigh = makeLathe(thighProfile, isFemale ? this.mats.cargoBlack : limbSkin, 14);
      thigh.scale.z = 0.94;
      leg.hip.add(thigh);

      const shinProfile = isFemale
        ? [[0.0, -0.408], [0.018, -0.404], [0.032, -0.396], [0.038, -0.36],
           [0.043, -0.30], [0.050, -0.22], [0.058, -0.13], [0.061, -0.07],
           [0.058, -0.01], [0.052, 0.028], [0.040, 0.044], [0.020, 0.053], [0.0, 0.057]]
        : [[0.0, -0.408], [0.021, -0.403], [0.036, -0.395], [0.041, -0.36],
           [0.044, -0.31], [0.054, -0.21], [0.066, -0.13], [0.068, -0.06],
           [0.062, 0.0], [0.056, 0.025], [0.044, 0.043], [0.023, 0.053], [0.0, 0.057]];
      const shin = makeLathe(shinProfile, isFemale ? this.mats.skin : limbSkin, 14);
      shin.scale.z = 0.92;
      leg.knee.add(shin);

      if (isFemale) {
        /* ---------------------- حذاء قتالي بني لِلوسيا ---------------------- */
        const boot = new THREE.Group();
        const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.060, 0.071, 0.30, 12), this.mats.bootBrown);
        shaft.position.set(0, 0.16, -0.004);
        const body = new THREE.Mesh(new THREE.BoxGeometry(0.118, 0.115, 0.24), this.mats.bootBrown);
        body.position.set(0, -0.025, 0.035);
        const toe = new THREE.Mesh(new THREE.SphereGeometry(0.059, 12, 8), this.mats.bootBrown);
        toe.scale.set(1.0, 0.56, 0.9);
        toe.position.set(0, -0.050, 0.135);
        const sole = new THREE.Mesh(new THREE.BoxGeometry(0.132, 0.032, 0.275), this.mats.bootSole);
        sole.position.set(0, -0.075, 0.045);
        boot.add(shaft, body, toe, sole);
        for (let i = 0; i < 4; i++) {
          const lace = new THREE.Mesh(new THREE.BoxGeometry(0.082, 0.009, 0.012), this.mats.leather);
          lace.position.set(0, 0.016 - i * 0.026, 0.135 - i * 0.012);
          lace.rotation.x = -0.36;
          boot.add(lace);
        }
        const strap = new THREE.Mesh(new THREE.CylinderGeometry(0.064, 0.068, 0.026, 12), this.mats.leather);
        strap.position.set(0, 0.27, -0.004);
        boot.add(strap);
        const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.026, 0.01), this.mats.gold);
        buckle.position.set(-0.062, 0.27, 0.016);
        boot.add(buckle);
        leg.ankle.add(boot);
      } else {
        /* ---------------- جوارب بيضاء وأحذية زرقاء لجيسون ---------------- */
        const foot = new THREE.Group();
        const sock = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.060, 0.20, 10), this.mats.sock);
        sock.position.set(0, 0.055, 0);
        const sockTop = new THREE.Mesh(new THREE.CylinderGeometry(0.061, 0.062, 0.022, 10), this.mats.sockRed);
        sockTop.position.set(0, 0.155, 0);
        const sockMid = new THREE.Mesh(new THREE.CylinderGeometry(0.060, 0.061, 0.018, 10), this.mats.sockBlue);
        sockMid.position.set(0, 0.128, 0);
        const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.118, 0.095, 0.255), this.mats.shoeBlue);
        shoe.position.set(0, -0.040, 0.045);
        const shoeToe = new THREE.Mesh(new THREE.SphereGeometry(0.058, 12, 8), this.mats.shoeBlue);
        shoeToe.scale.set(1.0, 0.58, 0.9);
        shoeToe.position.set(0, -0.057, 0.142);
        const sole = new THREE.Mesh(new THREE.BoxGeometry(0.126, 0.028, 0.272), this.mats.shoeSole);
        sole.position.set(0, -0.080, 0.048);
        foot.add(sock, sockTop, sockMid, shoe, shoeToe, sole);
        // فتحة مطاطية على شكل V
        for (const side of [-1, 1]) {
          const elastic = new THREE.Mesh(new THREE.BoxGeometry(0.013, 0.05, 0.007), this.mats.clothDark);
          elastic.position.set(side * 0.020, -0.012, 0.095);
          elastic.rotation.z = side * 0.42;
          foot.add(elastic);
        }
        leg.ankle.add(foot);
      }

      const arm = this.arms[name];

      // كتف مستدير يدمج الذراع مع الجذع بدل المفصل المقطوع
      const deltoid = new THREE.Mesh(
        new THREE.SphereGeometry(isFemale ? 0.048 : 0.058, 14, 10),
        limbSkin
      );
      deltoid.scale.set(1.02, 0.92, 0.98);
      deltoid.position.set(side * -0.007, 0.004, 0);
      arm.shoulder.add(deltoid);

      const upperProfile = isFemale
        ? [[0.0, -0.318], [0.020, -0.314], [0.028, -0.308], [0.033, -0.305],
           [0.035, -0.27], [0.037, -0.23], [0.040, -0.16], [0.043, -0.08],
           [0.047, -0.02], [0.050, 0.005], [0.043, 0.018], [0.024, 0.028], [0.0, 0.032]]
        : [[0.0, -0.318], [0.022, -0.314], [0.032, -0.307], [0.037, -0.305],
           [0.039, -0.27], [0.043, -0.22], [0.048, -0.16], [0.052, -0.08],
           [0.057, -0.02], [0.060, 0.005], [0.050, 0.018], [0.028, 0.028], [0.0, 0.032]];
      const upper = makeLathe(upperProfile, limbSkin, 12);
      upper.scale.z = 0.95;
      arm.shoulder.add(upper);

      const forearmProfile = isFemale
        ? [[0.0, -0.294], [0.017, -0.290], [0.022, -0.284], [0.025, -0.278],
           [0.028, -0.21], [0.032, -0.13], [0.036, -0.05], [0.038, 0.005],
           [0.030, 0.018], [0.016, 0.024], [0.0, 0.027]]
        : [[0.0, -0.294], [0.019, -0.290], [0.025, -0.284], [0.028, -0.278],
           [0.032, -0.21], [0.037, -0.13], [0.042, -0.05], [0.045, 0.005],
           [0.036, 0.019], [0.019, 0.025], [0.0, 0.028]];
      const forearm = makeLathe(forearmProfile, limbSkin, 12);
      forearm.scale.z = 0.92;
      arm.elbow.add(forearm);

      // اليد والأصابع
      const palm = new THREE.Mesh(new THREE.SphereGeometry(isFemale ? 0.040 : 0.044, 10, 8), this.mats.skin);
      palm.scale.set(0.92, 1.15, 0.55);
      palm.position.set(0, -0.042, 0.01);
      arm.wrist.add(palm);
      const fingerBase = side < 0 ? 0.55 : 0.28;
      for (let f = 0; f < 4; f++) {
        const finger = makeCapsule(isFemale ? 0.007 : 0.008, isFemale ? 0.036 : 0.04, this.mats.skin, 6);
        finger.position.set((f - 1.5) * (isFemale ? 0.015 : 0.017), -0.100, 0.017);
        finger.rotation.x = fingerBase;
        arm.wrist.add(finger);
      }
      const thumb = makeCapsule(0.009, 0.028, this.mats.skin, 6);
      thumb.position.set(side * -0.043, -0.052, 0.022);
      thumb.rotation.z = side * 0.8;
      thumb.rotation.x = 0.4;
      arm.wrist.add(thumb);
      // ساعة معصم صغيرة
      if (name === 'L' && this.key === 'male') {
        const watch = new THREE.Mesh(new THREE.CylinderGeometry(0.033, 0.033, 0.024, 10), this.mats.darkMetal);
        watch.position.y = -0.012;
        watch.rotation.x = Math.PI / 2;
        arm.wrist.add(watch);
        const face = new THREE.Mesh(new THREE.CircleGeometry(0.021, 12), new THREE.MeshBasicMaterial({ color: 0x74d8c7, transparent: true, opacity: 0.26, toneMapped: false }));
        face.position.set(0, -0.012, 0.014);
        arm.wrist.add(face);
      }
    }

    // رقبة قصيرة طبيعية
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(this.key === 'male' ? 0.053 : 0.049, this.key === 'male' ? 0.066 : 0.061, 0.125, 12), this.mats.skin);
    neck.position.y = -0.055;
    this.headGroup.add(neck);
    if (this.key === 'male') {
      const adam = new THREE.Mesh(new THREE.SphereGeometry(0.010, 8, 6), this.mats.skin);
      adam.scale.set(0.85, 1.25, 0.7);
      adam.position.set(0, -0.045, 0.049);
      this.headGroup.add(adam);
    }
  }

  finalize() {
    this.root.traverse((o) => {
      if (o.isMesh) {
        o.castShadow = SETTINGS.quality !== 'low';
        o.receiveShadow = true;
        if (o.material && o.material.isMeshStandardMaterial) {
          if (o.material.envMapIntensity === undefined) o.material.envMapIntensity = 0.5;
        }
      }
    });
    this.root.updateMatrixWorld(true);
  }

  setActive(active) {
    this.isActive = active;
    this.root.visible = active;
    if (this.spotlight) this.spotlight.visible = active && playerStats.flashlight;
    if (this.muzzleLight) this.muzzleLight.visible = false;
  }

  setFlashlight(on) {
    if (this.spotlight) this.spotlight.visible = this.isActive && on;
  }

  getMuzzleWorldPosition(target = new THREE.Vector3()) {
    if (this.muzzlePoint) this.muzzlePoint.getWorldPosition(target);
    else this.root.getWorldPosition(target);
    return target;
  }

  flashMuzzle() {
    this.muzzleTimer = 0.065;
    this.recoil = Math.min(1.4, this.recoil + 0.8);
    this.weaponKick = Math.min(1, this.weaponKick + 0.9);
    this.muzzleFlashObjects.forEach((o) => { o.visible = true; });
    if (this.muzzleLight) this.muzzleLight.visible = true;
  }

  kickRecoil(strength = 1) {
    this.recoil = Math.min(1.5, this.recoil + strength);
    this.weaponKick = Math.min(1, this.weaponKick + strength);
  }

  hurt() {
    this.hurtFlash = 1;
  }
}
