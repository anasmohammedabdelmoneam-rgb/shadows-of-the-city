/* =========================================================================
   دعم النماذج الواقعية GLB/GLTF — ReadyPlayerMe / Mixamo (اختياري)
   =========================================================================
   الاستخدام:
   1) ضع ملف النموذج في مجلد assets/characters/ (أو استخدم رابط https مباشراً).
   2) املأ المسار في CHARACTER_GLB_MODELS ثم أعد البناء: node build.mjs
   3) شغّل اللعبة عبر سيرفر محلي (موصى به) لأن file:// يمنع تحميل ملفات GLB المحلية.
   ملاحظة: اترك القيمتين فارغتين للاحتفاظ بالشخصيات الإجرائية الحالية.
   ========================================================================= */

const CHARACTER_GLB_MODELS = {
  male: '',   // مثال: 'assets/characters/jason.glb'
  female: ''  // مثال: 'assets/characters/lucia.glb'
};

Character.prototype.loadGLBModel = async function (url, options = {}) {
  const { GLTFLoader } = await import('three/addons/loaders/GLTFLoader.js');
  const loader = new GLTFLoader();
  const gltf = await loader.loadAsync(url);
  const model = gltf.scene;
  model.name = `glb-${this.key}`;
  model.updateMatrixWorld(true);

  // إخفاء الجسم الإجرائي فقط، مع إبقاء الهالة والسلاح والكشاف التكتيكي
  const keep = new Set();
  const mark = (object) => {
    if (!object) return;
    object.traverse((child) => keep.add(child));
  };
  mark(this.gun);
  mark(this.aura);
  this.root.traverse((child) => {
    if (child === this.root) return;
    if (child.isMesh && !keep.has(child)) child.visible = false;
  });

  // ضبط الطول والقدمان على الأرض
  const targetHeight = options.height || (this.key === 'female' ? 1.72 : 1.82);
  const rawBox = new THREE.Box3().setFromObject(model);
  const rawHeight = Math.max(0.01, rawBox.max.y - rawBox.min.y);
  const scale = targetHeight / rawHeight;
  model.scale.setScalar(scale);
  model.updateMatrixWorld(true);
  const scaledBox = new THREE.Box3().setFromObject(model);
  model.position.y -= scaledBox.min.y;
  if (typeof options.yawOffset === 'number') model.rotation.y = options.yawOffset;
  this.root.add(model);
  this.glbModel = model;

  model.traverse((object) => {
    if (!object.isMesh) return;
    object.castShadow = SETTINGS.quality !== 'low';
    object.receiveShadow = true;
    if (object.isSkinnedMesh) object.frustumCulled = false;
  });

  // تشغيل الحركات الموجودة في الملف (Mixamo / ReadyPlayerMe)
  if (gltf.animations && gltf.animations.length) {
    this.glbMixer = new THREE.AnimationMixer(model);
    this.glbActions = {};
    for (const clip of gltf.animations) {
      this.glbActions[clip.name.toLowerCase()] = this.glbMixer.clipAction(clip);
    }
    const findAction = (patterns) => {
      for (const pattern of patterns) {
        for (const [name, action] of Object.entries(this.glbActions)) {
          if (name.includes(pattern)) return action;
        }
      }
      return null;
    };
    this.glbClips = {
      idle: findAction(['idle', 'breath']),
      walk: findAction(['walk', 'walking']),
      run: findAction(['run', 'sprint', 'jog']),
      aim: findAction(['aim', 'pistol', 'rifle']),
      reload: findAction(['reload']),
      crouch: findAction(['crouch', 'sneak'])
    };
    if (!this.glbClips.idle) {
      this.glbClips.idle = this.glbMixer.clipAction(gltf.animations[0]);
    }
    this.glbCurrent = null;
    this.playGLBAction('idle', true);
  }

  // نقل السلاح الإجرائي إلى عظم اليد اليمنى إن عُثر عليه
  if (options.attachWeapon !== false && this.gun) {
    let hand = null;
    model.traverse((object) => {
      if (!hand && object.isBone && /right.*hand|hand.*r$/i.test(object.name)) hand = object;
    });
    if (hand) {
      hand.add(this.gun);
      const t = options.weaponTransform || {};
      this.gun.position.set(t.x ?? 0.02, t.y ?? 0.02, t.z ?? 0.04);
      this.gun.rotation.set(t.rx ?? 0, t.ry ?? 0, t.rz ?? 0);
      this.gun.scale.setScalar(t.scale ?? 0.9);
      this.gun.visible = true;
    }
  }

  return model;
};

Character.prototype.playGLBAction = function (name, immediate = false) {
  if (!this.glbMixer || !this.glbClips) return;
  const action = this.glbClips[name] || this.glbClips.idle;
  if (!action || action === this.glbCurrent) return;
  const previous = this.glbCurrent;
  action.reset();
  action.enabled = true;
  action.setEffectiveWeight(1);
  action.play();
  if (previous && !immediate) previous.crossFadeTo(action, 0.22, false);
  else if (previous) previous.stop();
  this.glbCurrent = action;
};

// تغليف التحديث الإجرائي لتشغيل حركات GLB دون تعطيل بقية الأنظمة
const __characterBaseUpdate = Character.prototype.update;
Character.prototype.update = function (dt, time) {
  __characterBaseUpdate.call(this, dt, time);
  if (!this.glbMixer) return;
  const motion = this.motion || {};
  const speed = motion.speed || 0;
  const desired = motion.reloading
    ? 'reload'
    : motion.aiming
      ? 'aim'
      : motion.crouching && this.glbClips.crouch
        ? 'crouch'
        : speed > 5.4
          ? 'run'
          : speed > 0.35
            ? 'walk'
            : 'idle';
  this.playGLBAction(desired);
  this.glbMixer.update(dt);
};
