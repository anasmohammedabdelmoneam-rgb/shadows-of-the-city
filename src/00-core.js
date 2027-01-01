/* =========================================================================
   ظلال المدينة — SHADOWS OF THE CITY
   بروتوكول منتصف الليل | لعبة رعب/أكشن تعليمية ثلاثية الأبعاد
   Three.js + cannon-es + WebAudio — كود مصدري كامل
   ========================================================================= */

import * as THREE from 'three';
import * as CANNON from 'cannon-es';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { FXAAShader } from 'three/addons/shaders/FXAAShader.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

/* ------------------------------- أدوات مساعدة ------------------------------- */
const $ = (id) => document.getElementById(id);
const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const damp = (current, target, lambda, dt) => THREE.MathUtils.damp(current, target, lambda, dt);
const dampAngle = (current, target, lambda, dt) => {
  let delta = ((target - current + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (delta < -Math.PI) delta += Math.PI * 2;
  return current + delta * (1 - Math.exp(-lambda * dt));
};
const rand = (min, max) => min + Math.random() * (max - min);
const randInt = (min, max) => Math.floor(rand(min, max + 1));
const choice = (arr) => arr[Math.floor(Math.random() * arr.length)];
const chance = (p) => Math.random() < p;
const formatTime = (seconds) => {
  const s = Math.max(0, Math.floor(seconds));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
};
const isNight = true;
const clamp01 = (v) => clamp(v, 0, 1);

function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function makeCanvasTexture(w, h, draw, options = {}) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  draw(ctx, w, h);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = options.srgb === false ? THREE.NoColorSpace : THREE.SRGBColorSpace;
  texture.wrapS = options.wrapS ?? THREE.ClampToEdgeWrapping;
  texture.wrapT = options.wrapT ?? THREE.ClampToEdgeWrapping;
  if (options.repeat) texture.repeat.set(options.repeat[0], options.repeat[1]);
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

function makeGlowTexture(inner = 'rgba(255,255,255,1)', outer = 'rgba(255,255,255,0)') {
  return makeCanvasTexture(128, 128, (ctx, w, h) => {
    const g = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    g.addColorStop(0, inner);
    g.addColorStop(0.22, inner);
    g.addColorStop(0.5, 'rgba(255,255,255,0.22)');
    g.addColorStop(1, outer);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  });
}

function makeSmokeTexture() {
  return makeCanvasTexture(128, 128, (ctx, w, h) => {
    const g = ctx.createRadialGradient(w / 2, h / 2, 2, w / 2, h / 2, w / 2);
    g.addColorStop(0, 'rgba(255,255,255,.75)');
    g.addColorStop(0.35, 'rgba(255,255,255,.32)');
    g.addColorStop(0.7, 'rgba(255,255,255,.08)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 18; i++) {
      ctx.fillStyle = `rgba(255,255,255,${rand(0.01, 0.06)})`;
      ctx.beginPath();
      ctx.arc(rand(18, w - 18), rand(18, h - 18), rand(6, 22), 0, Math.PI * 2);
      ctx.fill();
    }
  });
}

function makeStreakTexture() {
  return makeCanvasTexture(64, 256, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, 'rgba(255,255,255,0)');
    g.addColorStop(0.45, 'rgba(255,255,255,.55)');
    g.addColorStop(0.55, 'rgba(255,255,255,.9)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(w * 0.35, 0, w * 0.3, h);
  });
}

function makeTextTexture(text, opts = {}) {
  const w = opts.w ?? 512;
  const h = opts.h ?? 160;
  const font = opts.font ?? `900 ${opts.size ?? 74}px Cairo, Arial`;
  return makeCanvasTexture(w, h, (ctx) => {
    ctx.clearRect(0, 0, w, h);
    if (opts.background) {
      ctx.fillStyle = opts.background;
      ctx.fillRect(0, 0, w, h);
    }
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = font;
    if (opts.glow) {
      ctx.shadowColor = opts.glow;
      ctx.shadowBlur = 22;
    }
    ctx.fillStyle = opts.color ?? '#ffffff';
    ctx.fillText(text, w / 2, h / 2 + (opts.offsetY ?? 0));
    if (opts.stroke) {
      ctx.lineWidth = 2;
      ctx.strokeStyle = opts.stroke;
      ctx.strokeText(text, w / 2, h / 2 + (opts.offsetY ?? 0));
    }
  });
}

function setShadow(object, cast = true, receive = true) {
  object.traverse((o) => {
    if (o.isMesh) {
      o.castShadow = cast;
      o.receiveShadow = receive;
      if (o.material && o.material.isMeshStandardMaterial) {
        o.material.envMapIntensity = 0.55;
      }
    }
  });
}

/* ------------------------------- إعدادات وثوابت ------------------------------- */
const GAME_VERSION = '1.0.0';
const SHARDS_NEEDED = 5;
const MAX_MONSTERS = 6;
const MIDDLE_GRADES = [7, 8, 9];
const MIN_GRADE = 7;
const MAX_GRADE = 9;
const MIDDLE_AGE_MIN = 12;
const MIDDLE_AGE_MAX = 14;

const SUBJECT_META = {
  math:       { name: 'الرياضيات', en: 'MATH', icon: '∑', color: '#58e6ff' },
  physics:    { name: 'الفيزياء', en: 'PHYSICS', icon: '⚛', color: '#7ea8ff' },
  chemistry:  { name: 'الكيمياء', en: 'CHEM', icon: '⚗', color: '#b58cff' },
  biology:    { name: 'الأحياء', en: 'BIO', icon: '🧬', color: '#70ffb0' },
  history:    { name: 'التاريخ', en: 'HISTORY', icon: '⌛', color: '#ffc46b' },
  english:    { name: 'الإنجليزية', en: 'ENGLISH', icon: 'Aa', color: '#ff8fb3' },
  programming:{ name: 'البرمجة', en: 'CODE', icon: '</>', color: '#73f0d0' },
  networks:   { name: 'الشبكات', en: 'NETWORK', icon: '⌁', color: '#ff9f66' },
  mixed:      { name: 'الاختبار الشامل', en: 'ALL SUBJECTS', icon: '◈', color: '#ffd27a' }
};

const CHARACTER_DEFS = {
  male: {
    key: 'male',
    name: 'جيسون',
    en: 'JASON',
    role: 'الرامي الهادئ',
    roleI18n: { ar: 'الرامي الهادئ', en: 'The Calm Marksman' },
    maxHealth: 120,
    startArmor: 25,
    walkSpeed: 4.2,
    runSpeed: 7.3,
    crouchSpeed: 2.15,
    aimSpeed: 2.6,
    reloadTime: 1.35,
    ability: {
      name: 'وضع التركيز',
      nameI18n: { ar: 'وضع التركيز', en: 'Focus Mode' },
      desc: 'ضرر مضاعف + تباطؤ الزمن لمدة 8 ثوانٍ',
      descI18n: { ar: 'ضرر مضاعف + تباطؤ الزمن لمدة 8 ثوانٍ', en: 'Double damage + slow time for 8s' },
      short: 'تركيز',
      duration: 8,
      cooldown: 34,
      icon: '◉'
    }
  },
  female: {
    key: 'female',
    name: 'لوسيا',
    en: 'LUCIA',
    role: 'الظل السريع',
    roleI18n: { ar: 'الظل السريع', en: 'The Swift Shadow' },
    maxHealth: 100,
    startArmor: 35,
    walkSpeed: 4.5,
    runSpeed: 8.1,
    crouchSpeed: 2.35,
    aimSpeed: 2.8,
    reloadTime: 1.2,
    ability: {
      name: 'أدرينالين',
      nameI18n: { ar: 'أدرينالين', en: 'Adrenaline' },
      desc: 'سرعة +65% ودرع مؤقت لمدة 7 ثوانٍ',
      descI18n: { ar: 'سرعة +65% ودرع مؤقت لمدة 7 ثوانٍ', en: '+65% speed and temp shield for 7s' },
      short: 'أدرينالين',
      duration: 7,
      cooldown: 30,
      icon: 'ϟ'
    }
  }
};

/* ------------------------------- المراحل الدراسية ------------------------------- */
const GRADE_STAGES = [
  { grade: 1,  age: 6,  label: 'الأول ابتدائي',  short: '1 ابتدائي',  band: 'المرحلة الابتدائية' },
  { grade: 2,  age: 7,  label: 'الثاني ابتدائي', short: '2 ابتدائي',  band: 'المرحلة الابتدائية' },
  { grade: 3,  age: 8,  label: 'الثالث ابتدائي', short: '3 ابتدائي',  band: 'المرحلة الابتدائية' },
  { grade: 4,  age: 9,  label: 'الرابع ابتدائي', short: '4 ابتدائي',  band: 'المرحلة الابتدائية' },
  { grade: 5,  age: 10, label: 'الخامس ابتدائي', short: '5 ابتدائي',  band: 'المرحلة الابتدائية' },
  { grade: 6,  age: 11, label: 'السادس ابتدائي', short: '6 ابتدائي',  band: 'المرحلة الابتدائية' },
  { grade: 7,  age: 12, label: 'الأول متوسط',    short: '1 متوسط',    band: 'المرحلة المتوسطة', labelEn: 'Grade 7 · 1st Middle', shortEn: 'Gr.7' },
  { grade: 8,  age: 13, label: 'الثاني متوسط',   short: '2 متوسط',   band: 'المرحلة المتوسطة', labelEn: 'Grade 8 · 2nd Middle', shortEn: 'Gr.8' },
  { grade: 9,  age: 14, label: 'الثالث متوسط',   short: '3 متوسط',    band: 'المرحلة المتوسطة', labelEn: 'Grade 9 · 3rd Middle', shortEn: 'Gr.9' },
  { grade: 10, age: 15, label: 'الأول ثانوي',    short: '1 ثانوي',    band: 'المرحلة الثانوية' },
  { grade: 11, age: 16, label: 'الثاني ثانوي',   short: '2 ثانوي',    band: 'المرحلة الثانوية' },
  { grade: 12, age: 17, label: 'الثالث ثانوي',   short: '3 ثانوي',    band: 'المرحلة الثانوية' }
];

const STAGE_BY_AGE = new Map(GRADE_STAGES.map((stage) => [stage.age, stage]));
const STAGE_BY_GRADE = new Map(GRADE_STAGES.map((stage) => [stage.grade, stage]));
const MIDDLE_STAGES = GRADE_STAGES.filter((stage) => MIDDLE_GRADES.includes(stage.grade));
const DEFAULT_AGE = 12;

function clampGrade(grade) {
  const n = Math.round(Number(grade));
  if (!Number.isFinite(n)) return MIN_GRADE;
  return clamp(n, MIN_GRADE, MAX_GRADE);
}

function clampAge(age) {
  const n = Math.round(Number(age));
  if (!Number.isFinite(n)) return DEFAULT_AGE;
  return clamp(n, MIDDLE_AGE_MIN, MIDDLE_AGE_MAX);
}

function stageForAge(age) {
  const n = clampAge(age);
  return STAGE_BY_GRADE.get(clampGrade(n - 5)) || STAGE_BY_GRADE.get(MIN_GRADE);
}

function stageForGrade(grade) {
  return STAGE_BY_GRADE.get(clampGrade(grade)) || STAGE_BY_GRADE.get(MIN_GRADE);
}

const SETTINGS = {
  quality: 'balanced',
  sensitivity: 1,
  volume: 0.75,
  shake: true,
  autoPerformance: true,
  qualityManual: false,
  calmMode: false,
  lang: 'ar'
};

try {
  const saved = JSON.parse(localStorage.getItem('shadows-city-settings') || '{}');
  if (saved && typeof saved === 'object') {
    if (typeof saved.sensitivity === 'number') SETTINGS.sensitivity = clamp(saved.sensitivity, 0.3, 2);
    if (typeof saved.volume === 'number') SETTINGS.volume = clamp(saved.volume, 0, 1);
    if (typeof saved.shake === 'boolean') SETTINGS.shake = saved.shake;
    if (typeof saved.autoPerformance === 'boolean') SETTINGS.autoPerformance = saved.autoPerformance;
    if (typeof saved.qualityManual === 'boolean') SETTINGS.qualityManual = saved.qualityManual;
    if (typeof saved.calmMode === 'boolean') SETTINGS.calmMode = saved.calmMode;
    if (typeof saved.lang === 'string' && saved.lang.length <= 5) SETTINGS.lang = saved.lang;
    if (['low', 'balanced', 'high'].includes(saved.quality)) SETTINGS.quality = saved.quality;
  }
} catch (e) { /* تخزين محلي غير متاح */ }

function saveSettings() {
  try { localStorage.setItem('shadows-city-settings', JSON.stringify(SETTINGS)); } catch (e) { /* ignore */ }
}

const state = {
  phase: 'loading',
  selectedCharacter: 'male',
  activeKey: 'male',
  subject: 'mixed',
  age: DEFAULT_AGE,
  grade: STAGE_BY_AGE.get(DEFAULT_AGE).grade,
  characterNames: {
    male: '',
    female: ''
  },
  points: 0,
  streak: 0,
  bestStreak: 0,
  shards: 0,
  kills: 0,
  shotsFired: 0,
  shotsHit: 0,
  questionsCorrect: 0,
  questionsWrong: 0,
  startTime: 0,
  elapsed: 0,
  pausedFrom: 'playing',
  gateUnlocked: false,
  gameOver: false,
  won: false,
  chapter: 0,
  chapterStage: 'travel',
  chapterKills: 0,
  chaptersDone: 0
};

const charactersState = {
  male: { health: CHARACTER_DEFS.male.maxHealth, armor: CHARACTER_DEFS.male.startArmor, dead: false, abilityActiveUntil: 0, abilityCooldownUntil: 0 },
  female: { health: CHARACTER_DEFS.female.maxHealth, armor: CHARACTER_DEFS.female.startArmor, dead: false, abilityActiveUntil: 0, abilityCooldownUntil: 0 }
};

function characterDisplayName(key) {
  const custom = state.characterNames && state.characterNames[key];
  const cleaned = typeof custom === 'string' ? custom.trim() : '';
  if (cleaned) return cleaned;
  const def = CHARACTER_DEFS[key];
  if (!def) return '';
  // Proper names transliterated in LTR languages (custom names always respected)
  if (typeof uiLang === 'function' && uiLang() !== 'ar') {
    return key === 'male' ? 'Jason' : 'Lucia';
  }
  return def.name;
}

const playerStats = {
  ammoMag: 30,
  ammoReserve: 90,
  magSize: 30,
  reloading: false,
  reloadEnd: 0,
  flashlight: true,
  aiming: false,
  crouching: false,
  spread: 0,
  timeSinceShot: 99
};

const GAME = {
  renderer: null,
  scene: null,
  camera: null,
  composer: null,
  bloomPass: null,
  gradePass: null,
  fxaaPass: null,
  postTime: 0,
  ssaoPass: null,
  clock: null,
  physics: null,
  city: null,
  nav: null,
  characters: {},
  activeCharacter: null,
  monsters: [],
  pickups: [],
  interactables: [],
  stations: [],
  traps: [],
  effects: [],
  audio: null,
  input: null,
  cameraRig: null,
  quiz: null,
  navMeshDebug: null,
  worldTargets: [],
  cameraColliders: [],
  lightning: 0,
  time: 0,
  lastHeartbeat: 0,
  nearestMonsterDist: 999,
  menuCameraAngle: 0,
  portraitRenderer: null,
  templates: {}
};

window.__GAME_READY__ = false;
window.GAME = GAME;
window.GAME_STATE = state;

// مراجع للتشخيص والتوسيع من وحدة التحكم أو أدوات الاختبار
GAME.settings = SETTINGS;
GAME.playerStats = playerStats;
GAME.charactersState = charactersState;
GAME.MAX_MONSTERS = MAX_MONSTERS;
GAME.MIDDLE_GRADES = MIDDLE_GRADES;
GAME.schoolStages = MIDDLE_STAGES;
GAME.middleGrades = MIDDLE_GRADES;
GAME.stageForAge = stageForAge;
GAME.stageForGrade = stageForGrade;
GAME.clampAge = clampAge;
GAME.clampGrade = clampGrade;
GAME.characterDisplayName = characterDisplayName;

/* ------------------------------- معالجة الأخطاء ------------------------------- */
function fatalError(message) {
  console.error('[SHADOWS] fatal:', message);
  const box = $('fatal-error');
  const msg = $('fatal-message');
  if (box && msg) {
    msg.textContent = String(message || 'خطأ غير معروف');
    box.classList.remove('hidden');
  }
  const loading = $('loading-screen');
  if (loading) loading.classList.add('hidden');
}

window.addEventListener('error', (event) => {
  if (!window.__GAME_READY__) return;
  console.error('[SHADOWS] error:', event.message);
});
window.addEventListener('unhandledrejection', (event) => {
  console.error('[SHADOWS] rejection:', event.reason);
});

/* ------------------------------- تحميل الواجهة ------------------------------- */
function setLoading(text, progress) {
  const t = $('loading-text');
  const bar = $('loading-bar');
  if (t && text) t.textContent = text;
  if (bar && typeof progress === 'number') bar.style.width = `${clamp(progress, 0, 100)}%`;
}

function hideLoading() {
  const loading = $('loading-screen');
  if (!loading) return;
  loading.classList.add('fade-out');
  setTimeout(() => loading.classList.add('hidden'), 750);
}

/* ------------------------------- توست / إشعارات ------------------------------- */
function toast(message, type = '') {
  const stack = $('toast-stack');
  if (!stack || state.phase === 'loading') return;
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  el.textContent = message;
  stack.appendChild(el);
  while (stack.children.length > 4) stack.removeChild(stack.firstChild);
  setTimeout(() => {
    el.style.transition = 'opacity .35s ease, transform .35s ease';
    el.style.opacity = '0';
    el.style.transform = 'translateY(-6px)';
    setTimeout(() => el.remove(), 360);
  }, 3200);
}

const subjectLabel = (key) => (typeof localizedSubjectName === 'function'
  ? localizedSubjectName(key)
  : (SUBJECT_META[key] || SUBJECT_META.mixed).name);

function persistSettingsAndApply() {
  saveSettings();
}
