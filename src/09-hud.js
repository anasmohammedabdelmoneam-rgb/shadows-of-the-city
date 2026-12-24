/* =========================================================================
   الواجهة — القائمة، HUD، الخريطة المصغرة، الإيقاف، اختيار المادة، النتائج
   ========================================================================= */

class HUDSystem {
  constructor() {
    this.el = {
      start: $('start-screen'),
      startBtn: $('start-btn'),
      startSubjectGrid: $('start-subject-grid'),
      startSubjectButtons: $$('#start-subject-grid .subject-chip'),
      charCards: $$('#start-screen .char-card'),
      charNameMale: $('char-name-male'),
      charNameFemale: $('char-name-female'),
      charPicked: $('char-picked'),
      photos: { male: $('photo-male'), female: $('photo-female') },
      startName: $('start-name'),
      startAge: $('start-age'),
      startGrade: $('start-grade'),
      startStageAge: $('start-stage-age'),
      startLearningSubject: $('start-learning-subject'),
      startLearningOutcome: $('start-learning-outcome'),
      startLearningSkills: $('start-learning-skills'),
      startLearningStory: $('start-learning-story'),
      startLearningBtn: $('start-learning-btn'),
      startCalmToggle: $('start-calm-toggle'),
      menuClock: $('menu-clock'),

      hud: $('hud'),
      avatar: $('hud-avatar'),
      level: $('hud-level'),
      charName: $('hud-char-name'),
      charRole: $('hud-char-role'),
      charTag: $('hud-char-tag'),
      healthFill: $('health-fill'),
      healthText: $('health-text'),
      armorFill: $('armor-fill'),
      armorText: $('armor-text'),
      staminaFill: $('stamina-fill'),
      staminaText: $('stamina-text'),
      objective: $('objective-text'),
      objectiveCount: $('objective-count'),
      objectiveDist: $('objective-dist'),
      hudStage: $('hud-stage'),
      shardTrack: $('shard-track'),
      shardSegments: $$('#shard-track span'),
      minimap: $('minimap'),
      minimapShell: $('minimap-shell'),
      mapCoords: $('map-coords'),
      mapOverlay: $('map-overlay'),
      mapCanvas: $('worldmap'),
      mapSites: $('map-sites'),
      mapProgress: $('map-progress'),
      mapSubtitle: $('map-subtitle'),
      mapClose: $('map-close'),
      pauseMapBtn: $('pause-map-btn'),
      pauseLearningBtn: $('pause-learning-btn'),
      hudSubject: $('hud-subject'),
      hudPoints: $('hud-points'),
      hudStreak: $('hud-streak'),
      subjectPill: $('subject-pill-name'),

      switchCard: $('switch-card'),
      switchPortrait: $('switch-portrait'),
      switchName: $('switch-name'),
      switchHealth: $('switch-health-fill'),
      abilityCard: $('ability-card'),
      abilityEmblem: $('ability-emblem'),
      abilityOwner: $('ability-owner'),
      abilityName: $('ability-name'),
      abilityDesc: $('ability-desc'),
      abilityRing: $('ability-ring'),
      abilityRingLabel: $('ability-ring') ? $('ability-ring').querySelector('span') : null,

      weaponCard: document.querySelector('.weapon-card'),
      ammoMag: $('ammo-mag'),
      ammoReserve: $('ammo-reserve'),
      reloadTrack: $('reload-track') ? $('reload-track').querySelector('i') : null,
      reloadHint: $('reload-hint'),

      crosshair: $('crosshair'),
      hitmarker: $('hitmarker'),
      damageNumbers: $('damage-numbers'),
      chapterBanner: $('chapter-banner'),
      chapterKicker: $('chapter-kicker'),
      chapterTitle: $('chapter-title'),
      chapterDetail: $('chapter-detail'),
      bossBar: $('boss-bar'),
      bossFill: $('boss-fill'),
      bossHp: $('boss-hp'),
      interaction: $('interaction-prompt'),
      interactionLabel: $('interaction-label'),
      help: $('hud-help'),
      muteBtn: $('mute-btn'),
      damageFlash: $('damage-flash'),
      lowHealth: $('low-health'),
      healFlash: $('heal-flash'),
      switchFlash: $('switch-flash'),

      pause: $('pause-overlay'),
      pauseClock: $('pause-clock'),
      resumeBtn: $('resume-btn'),
      pauseSubjectBtn: $('pause-subject-btn'),
      restartBtn: $('restart-btn'),

      subject: $('subject-overlay'),
      subjectGrid: $('modal-subject-grid'),
      subjectClose: $('subject-close'),
      subjectConfirm: $('subject-confirm'),

      learning: $('learning-overlay'),
      learningBody: $('learning-body'),
      learningClose: $('learning-close'),
      learningCopyBtn: $('learning-copy-btn'),
      learningDownloadBtn: $('learning-download-btn'),

      result: $('result-overlay'),
      resultPanel: document.querySelector('.result-panel'),
      resultKicker: $('result-kicker'),
      resultTitle: $('result-title'),
      resultDesc: $('result-desc'),
      resultStats: $('result-stats'),
      resultLearning: $('result-learning'),
      resultQuote: $('result-quote'),
      retryBtn: $('retry-btn'),
      resultLearningBtn: $('result-learning-btn'),
      resultSubjectBtn: $('result-subject-btn'),

      sensRange: $('sens-range'),
      volRange: $('vol-range'),
      qualitySelect: $('quality-select'),
      shakeToggle: $('shake-toggle'),
      calmToggle: $('calm-toggle')
    };

    this.minimapCtx = this.el.minimap ? this.el.minimap.getContext('2d') : null;
    this.mapCtx = this.el.mapCanvas ? this.el.mapCanvas.getContext('2d') : null;
    this.mapOpen = false;
    this.mapReturn = 'playing';
    this.portraits = {};
    this.menuCharacter = 'male';
    this.pendingSubject = 'mixed';
    this.subjectOpen = false;
    this.subjectReturn = 'play';
    this.learningOpen = false;
    this.learningReturn = 'play';
    this.started = false;
    this._hitTimer = 0;
    this._switchTimer = 0;
    this._damageTimer = 0;
    this._healTimer = 0;
    this._lockHintAt = -99;
    this._minimapAt = 0;
    this._helpTimer = 0;
    this._lastCoords = '';
    this._lastClock = '';
    this._mapPos = new THREE.Vector3();
    this._mapTmp = new THREE.Vector3();
    this._dmgVec = new THREE.Vector3();
    this._bossEngaged = false;
    this._chapterTimer = 0;
    this._uiCarry = 0;
    this._ringKey = '';
    this._spreadPx = -1;
    this._aiming = null;

    this.buildModalSubjects();
    this.restoreSelections();
    this.bindEvents();
    this.bindSettings();
    this.syncSettingsControls();
    this.syncLearningPreview();
    this.syncCalmMode();
    this.updateClock();
    setInterval(() => this.updateClock(), 20000);
    this.refreshCharacterUI();
  }

  /* ------------------------------- إعداد القائمة ------------------------------- */
  buildModalSubjects() {
    const grid = this.el.subjectGrid;
    if (!grid) return;
    grid.innerHTML = '';
    for (const [key, meta] of Object.entries(SUBJECT_META)) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `subject-chip${key === 'mixed' ? ' all-subject' : ''}`;
      btn.dataset.subject = key;
      const icon = document.createElement('i');
      icon.textContent = meta.icon;
      const name = document.createElement('b');
      name.textContent = typeof localizedSubjectName === 'function' ? localizedSubjectName(key) : meta.name;
      const en = document.createElement('small');
      en.textContent = meta.en;
      btn.appendChild(icon);
      btn.appendChild(name);
      btn.appendChild(en);
      grid.appendChild(btn);
    }
  }

  restoreSelections() {
    try {
      const savedChar = sessionStorage.getItem('shadows-city-character');
      if (savedChar === 'male' || savedChar === 'female') this.menuCharacter = savedChar;
      const savedSubject = sessionStorage.getItem('shadows-city-subject');
      if (savedSubject && SUBJECT_META[savedSubject]) this.pendingSubject = savedSubject;

      const savedAge = Number(sessionStorage.getItem('shadows-city-age'));
      if (Number.isFinite(savedAge) && savedAge >= MIDDLE_AGE_MIN && savedAge <= MIDDLE_AGE_MAX) {
        const stage = stageForAge(savedAge);
        state.age = stage.age;
        state.grade = stage.grade;
      }

      const savedNames = JSON.parse(sessionStorage.getItem('shadows-city-names') || 'null');
      if (savedNames && typeof savedNames === 'object') {
        for (const key of ['male', 'female']) {
          if (typeof savedNames[key] === 'string') {
            state.characterNames[key] = savedNames[key].replace(/[\r\n\t]/g, ' ').slice(0, 18);
          }
        }
      }
    } catch (err) { /* التخزين قد يكون محظوراً */ }

    state.selectedCharacter = this.menuCharacter;
    state.subject = this.pendingSubject;
    this.markCharacter(this.menuCharacter);
    this.markSubject(this.el.startSubjectGrid, this.pendingSubject);
    this.markSubject(this.el.subjectGrid, this.pendingSubject);
    this.buildAgeOptions();
    this.syncStageUI();
    this.syncLearningPreview();
    this.syncNameInput();
    this.syncNameCards();
  }

  buildAgeOptions() {
    if (!this.el.startAge) return;
    this.el.startAge.innerHTML = '';
    for (const stage of MIDDLE_STAGES) {
      const option = document.createElement('option');
      option.value = String(stage.age);
      const label = typeof localizedStageLabel === 'function' ? localizedStageLabel(stage.grade) : stage.label;
      const yearsWord = typeof t === 'function' ? t('yearsOld') : 'سنة';
      option.textContent = `${stage.age} ${yearsWord} · ${label}`;
      this.el.startAge.appendChild(option);
    }
    this.el.startAge.value = String(state.age);
  }

  syncStageUI() {
    const stage = stageForGrade(state.grade);
    const stageLabel = typeof localizedStageLabel === 'function' ? localizedStageLabel(state.grade) : stage.label;
    if (this.el.startGrade) this.el.startGrade.textContent = stageLabel;
    if (this.el.startStageAge) {
      const yearsWord = typeof t === 'function' ? t('yearsOld') : 'سنة';
      const isAr = (typeof uiLang === 'function' ? uiLang() : 'ar') === 'ar';
      this.el.startStageAge.textContent = isAr
        ? `عمر ${stage.age} سنة · ${stage.band}`
        : `Age ${stage.age} · ${typeof t === 'function' ? t('middleOnly') : 'Middle school'}`;
    }
    if (this.el.startAge && this.el.startAge.value !== String(stage.age)) {
      this.el.startAge.value = String(stage.age);
    }
    if (this.el.hudStage) this.el.hudStage.textContent = typeof localizedStageLabel === 'function' ? localizedStageLabel(state.grade) : stage.label;
  }

  syncLearningPreview() {
    const track = typeof localizedTrack === 'function' ? localizedTrack(state.subject) : (typeof trackForSubject === 'function' ? trackForSubject(state.subject) : null);
    if (!track) return;
    if (this.el.startLearningSubject) this.el.startLearningSubject.textContent = typeof localizedSubjectName === 'function' ? localizedSubjectName(state.subject) : track.name;
    if (this.el.startLearningOutcome) this.el.startLearningOutcome.textContent = track.outcome;
    if (this.el.startLearningStory) {
      const prefix = (typeof uiLang === 'function' && uiLang() === 'ar') ? 'داخل اللعبة: ' : 'In game: ';
      this.el.startLearningStory.textContent = `${prefix}${track.storyUse}`;
    }
    if (this.el.startLearningSkills) {
      this.el.startLearningSkills.innerHTML = '';
      for (const skill of track.skills || []) {
        const chip = document.createElement('span');
        chip.textContent = skill;
        this.el.startLearningSkills.appendChild(chip);
      }
    }
  }

  syncCalmMode() {
    if (typeof applyCalmMode === 'function') applyCalmMode();
    if (this.el.startCalmToggle) this.el.startCalmToggle.checked = !!SETTINGS.calmMode;
    if (this.el.calmToggle) this.el.calmToggle.checked = !!SETTINGS.calmMode;
  }

  setCalmMode(enabled, silent = false) {
    SETTINGS.calmMode = !!enabled;
    saveSettings();
    this.syncCalmMode();
    if (!silent) toast(SETTINGS.calmMode ? 'وضع التهدئة مفعّل — وقت أطول ووميض أقل' : 'وضع التهدئة متوقف', 'success');
  }

  syncNameCards() {
    if (this.el.charNameMale) this.el.charNameMale.textContent = characterDisplayName('male');
    if (this.el.charNameFemale) this.el.charNameFemale.textContent = characterDisplayName('female');
    this.syncPickedHint();
  }

  syncNameInput() {
    if (!this.el.startName) return;
    const defaultName = CHARACTER_DEFS[this.menuCharacter] ? CHARACTER_DEFS[this.menuCharacter].name : '';
    const name = (state.characterNames[this.menuCharacter] || '').trim();
    this.el.startName.value = name;
    this.el.startName.placeholder = defaultName;
    this.el.startName.setAttribute('aria-label', `اسم شخصية ${defaultName}`);
  }

  setCharacterName(key, value, persist = true) {
    if (!CHARACTER_DEFS[key]) return;
    const clean = String(value || '').replace(/[\r\n\t]/g, ' ').replace(/\s{2,}/g, ' ').slice(0, 18);
    state.characterNames[key] = clean;
    this.syncNameCards();
    if (persist) this.persistIdentity();
  }

  setAge(age, persist = true) {
    const stage = stageForAge(age);
    state.age = stage.age;
    state.grade = stage.grade;
    this.syncStageUI();
    this.syncLearningPreview();
    if (typeof resetQuestionState === 'function') resetQuestionState();
    if (persist) this.persistIdentity();
    this.refreshCharacterUI();
  }

  persistIdentity() {
    try {
      sessionStorage.setItem('shadows-city-age', String(state.age));
      sessionStorage.setItem('shadows-city-names', JSON.stringify(state.characterNames));
    } catch (err) { /* التخزين قد يكون محظوراً */ }
  }

  finalizeIdentity() {
    for (const key of ['male', 'female']) {
      state.characterNames[key] = String(state.characterNames[key] || '').trim().slice(0, 18);
    }
    this.syncNameCards();
    this.syncNameInput();
    this.setAge(state.age, true);
    this.persistIdentity();
  }

  markCharacter(key) {
    for (const card of this.el.charCards) {
      card.classList.toggle('selected', card.dataset.char === key);
    }
    this.syncPickedHint(key);
  }

  syncPickedHint(key = this.menuCharacter) {
    if (!this.el.charPicked) return;
    const label = typeof localizedHeroGender === 'function'
      ? localizedHeroGender(key)
      : (key === 'male' ? 'ولد' : 'بنت');
    const prefix = typeof t === 'function' ? t('selectedHero') : 'المختار';
    this.el.charPicked.textContent = `${prefix}: ${characterDisplayName(key)} — ${label}`;
  }

  markSubject(root, key) {
    if (!root) return;
    for (const chip of root.querySelectorAll('[data-subject]')) {
      chip.classList.toggle('selected', chip.dataset.subject === key);
    }
  }

  setStartCharacter(key, persist = true) {
    if (!CHARACTER_DEFS[key]) return;
    this.menuCharacter = key;
    state.selectedCharacter = key;
    this.markCharacter(key);
    this.syncNameInput();
    if (persist) {
      try { sessionStorage.setItem('shadows-city-character', key); } catch (err) { /* ignore */ }
    }
  }

  setSubject(key, persist = true) {
    if (!SUBJECT_META[key]) return;
    state.subject = key;
    this.pendingSubject = key;
    this.markSubject(this.el.startSubjectGrid, key);
    this.markSubject(this.el.subjectGrid, key);
    this.syncLearningPreview();
    if (persist) {
      try { sessionStorage.setItem('shadows-city-subject', key); } catch (err) { /* ignore */ }
    }
    this.refreshCharacterUI();
  }

  /* ------------------------------- الأحداث ------------------------------- */
  bindEvents() {
    for (const card of this.el.charCards) {
      card.addEventListener('click', () => {
        this.setStartCharacter(card.dataset.char);
        if (GAME.audio) GAME.audio.uiClick();
      });
    }

    if (this.el.startName) {
      this.el.startName.addEventListener('input', () => {
        this.setCharacterName(this.menuCharacter, this.el.startName.value, true);
      });
      this.el.startName.addEventListener('change', () => {
        this.setCharacterName(this.menuCharacter, this.el.startName.value, true);
        this.syncNameInput();
      });
      this.el.startName.addEventListener('keydown', (e) => {
        if (e.code === 'Enter' || e.code === 'NumpadEnter') {
          e.preventDefault();
          this.el.startName.blur();
        }
      });
    }

    if (this.el.startAge) {
      this.el.startAge.addEventListener('change', () => {
        this.setAge(this.el.startAge.value, true);
        if (GAME.audio) GAME.audio.uiClick();
      });
    }

    if (this.el.startSubjectGrid) {
      this.el.startSubjectGrid.addEventListener('click', (e) => {
        const chip = e.target.closest('[data-subject]');
        if (!chip) return;
        this.setSubject(chip.dataset.subject);
        if (GAME.audio) GAME.audio.uiClick();
      });
    }

    if (this.el.subjectGrid) {
      this.el.subjectGrid.addEventListener('click', (e) => {
        const chip = e.target.closest('[data-subject]');
        if (!chip) return;
        this.pendingSubject = chip.dataset.subject;
        this.markSubject(this.el.subjectGrid, this.pendingSubject);
        if (GAME.audio) GAME.audio.uiClick();
      });
    }

    if (this.el.startBtn) {
      this.el.startBtn.addEventListener('click', () => this.beginMission());
    }

    if (this.el.startLearningBtn) {
      this.el.startLearningBtn.addEventListener('click', () => this.openLearningJournal('menu'));
    }
    if (this.el.startCalmToggle) {
      this.el.startCalmToggle.addEventListener('change', () => this.setCalmMode(this.el.startCalmToggle.checked));
    }

    if (this.el.muteBtn) {
      this.el.muteBtn.addEventListener('click', () => {
        if (!GAME.audio) return;
        GAME.audio.init();
        const muted = GAME.audio.toggleMute();
        this.el.muteBtn.classList.toggle('muted', muted);
        this.el.muteBtn.textContent = muted ? '⊗' : '◉';
        this.el.muteBtn.title = muted ? 'إعادة الصوت' : 'كتم الصوت';
      });
    }

    if (this.el.resumeBtn) this.el.resumeBtn.addEventListener('click', () => this.resumeGame());
    if (this.el.pauseMapBtn) this.el.pauseMapBtn.addEventListener('click', () => this.openMap('pause'));
    if (this.el.pauseLearningBtn) this.el.pauseLearningBtn.addEventListener('click', () => this.openLearningJournal('pause'));
    if (this.el.pauseSubjectBtn) this.el.pauseSubjectBtn.addEventListener('click', () => this.openSubjectPicker());
    if (this.el.restartBtn) this.el.restartBtn.addEventListener('click', () => {
      if (GAME.audio) GAME.audio.uiClick();
      if (GAME.restartGame) GAME.restartGame();
    });

    if (this.el.subjectClose) this.el.subjectClose.addEventListener('click', () => this.closeSubjectPicker(false));
    if (this.el.subjectConfirm) this.el.subjectConfirm.addEventListener('click', () => this.confirmSubject());
    if (this.el.learningClose) this.el.learningClose.addEventListener('click', () => this.closeLearningJournal());
    if (this.el.learningCopyBtn) this.el.learningCopyBtn.addEventListener('click', () => this.copyLearningReport());
    if (this.el.learningDownloadBtn) this.el.learningDownloadBtn.addEventListener('click', () => this.downloadLearningReport());
    if (this.el.resultLearningBtn) this.el.resultLearningBtn.addEventListener('click', () => this.openLearningJournal('result'));
    if (this.el.learning) {
      this.el.learning.addEventListener('mousedown', (e) => {
        if (e.target === this.el.learning) this.closeLearningJournal();
      });
    }

    if (this.el.mapClose) this.el.mapClose.addEventListener('click', () => this.closeMap());
    if (this.el.mapOverlay) {
      this.el.mapOverlay.addEventListener('mousedown', (e) => {
        if (e.target === this.el.mapOverlay) this.closeMap();
      });
    }
    if (this.el.minimapShell) {
      this.el.minimapShell.addEventListener('click', () => {
        if (state.phase === 'playing') this.openMap('playing');
      });
      this.el.minimapShell.addEventListener('keydown', (e) => {
        if (e.code !== 'Enter' && e.code !== 'Space') return;
        e.preventDefault();
        if (state.phase === 'playing') this.openMap('playing');
      });
    }

    if (this.el.subject) {
      this.el.subject.addEventListener('mousedown', (e) => {
        if (e.target === this.el.subject) this.closeSubjectPicker(false);
      });
    }

    if (this.el.retryBtn) this.el.retryBtn.addEventListener('click', () => {
      if (GAME.audio) GAME.audio.uiClick();
      if (GAME.restartGame) GAME.restartGame();
    });
    if (this.el.resultSubjectBtn) {
      this.el.resultSubjectBtn.addEventListener('click', () => this.openSubjectPicker(true));
    }

    // التقاط Escape قبل معالج اللاعب لكي لا يُغلق اختيار المادة ويستأنف اللعب فجأة
    window.addEventListener('keydown', (e) => {
      if (e.code === 'Escape' && this.learningOpen) {
        e.preventDefault();
        e.stopPropagation();
        this.closeLearningJournal();
        return;
      }
      if (e.code === 'Escape' && this.subjectOpen) {
        e.preventDefault();
        e.stopPropagation();
        this.closeSubjectPicker(false);
      }
    }, true);

    window.addEventListener('resize', () => {
      if (this._bossEngaged) this.positionBossBar();
    });
  }

  bindSettings() {
    if (this.el.sensRange) {
      this.el.sensRange.addEventListener('input', () => {
        SETTINGS.sensitivity = clamp(parseFloat(this.el.sensRange.value) || 1, 0.3, 2);
        saveSettings();
      });
    }
    if (this.el.volRange) {
      this.el.volRange.addEventListener('input', () => {
        SETTINGS.volume = clamp(parseFloat(this.el.volRange.value) || 0, 0, 1);
        saveSettings();
        if (GAME.audio) GAME.audio.setVolume(SETTINGS.volume);
      });
    }
    if (this.el.qualitySelect) {
      this.el.qualitySelect.addEventListener('change', () => {
        const quality = this.el.qualitySelect.value;
        SETTINGS.qualityManual = true;
        if (GAME.applyQuality) GAME.applyQuality(quality);
        else {
          SETTINGS.quality = quality;
          saveSettings();
        }
      });
    }
    if (this.el.shakeToggle) {
      this.el.shakeToggle.addEventListener('change', () => {
        SETTINGS.shake = !!this.el.shakeToggle.checked;
        saveSettings();
      });
    }
    if (this.el.calmToggle) {
      this.el.calmToggle.addEventListener('change', () => this.setCalmMode(this.el.calmToggle.checked));
    }
    document.querySelectorAll('.lang-select').forEach((sel) => {
      sel.addEventListener('change', () => {
        if (typeof applyLanguage === 'function') applyLanguage(sel.value);
      });
    });
  }

  syncSettingsControls() {
    if (this.el.sensRange) this.el.sensRange.value = String(SETTINGS.sensitivity);
    if (this.el.volRange) this.el.volRange.value = String(SETTINGS.volume);
    if (this.el.qualitySelect) this.el.qualitySelect.value = SETTINGS.quality;
    if (this.el.shakeToggle) this.el.shakeToggle.checked = SETTINGS.shake;
    if (this.el.calmToggle) this.el.calmToggle.checked = !!SETTINGS.calmMode;
    if (this.el.startCalmToggle) this.el.startCalmToggle.checked = !!SETTINGS.calmMode;
    if (this.el.muteBtn && GAME.audio) {
      this.el.muteBtn.classList.toggle('muted', GAME.audio.muted);
      this.el.muteBtn.textContent = GAME.audio.muted ? '⊗' : '◉';
    }
  }

  updateClock() {
    if (!this.el.menuClock) return;
    const now = new Date();
    const text = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    if (text !== this._lastClock) {
      this._lastClock = text;
      this.el.menuClock.textContent = text;
    }
  }

  /* ------------------------------- بدء المهمة ------------------------------- */
  showStartScreen() {
    if (this.el.start) this.el.start.classList.remove('hidden');
    if (this.el.hud) this.el.hud.classList.add('hidden');
    this.setStartCharacter(this.menuCharacter, false);
    this.setSubject(this.pendingSubject, false);
    this.syncStageUI();
    this.syncLearningPreview();
    this.syncCalmMode();
    this.syncNameCards();
    this.syncNameInput();
  }

  beginMission() {
    if (this.started) return;
    this.started = true;
    if (this.el.startBtn) this.el.startBtn.disabled = true;
    try {
      if (GAME.audio) {
        GAME.audio.init();
        GAME.audio.resume();
        GAME.audio.setVolume(SETTINGS.volume);
      }
      this.setSubject(this.pendingSubject, true);
      this.setStartCharacter(this.menuCharacter, true);
      this.finalizeIdentity();
      if (this.el.start) this.el.start.classList.add('hidden');
      this.showHUD();
      if (!GAME.startGame) throw new Error('نظام اللعبة لم يكتمل تحميله بعد');
      GAME.startGame(this.menuCharacter);
      if (GAME.player) GAME.player.requestLock();
    } catch (err) {
      this.started = false;
      if (this.el.startBtn) this.el.startBtn.disabled = false;
      fatalError(err && err.message ? err.message : err);
    }
  }

  showHUD() {
    if (this.el.hud) this.el.hud.classList.remove('hidden');
    if (this.el.start) this.el.start.classList.add('hidden');
    if (this.el.crosshair) this.el.crosshair.style.display = '';
    if (this.el.interaction) this.el.interaction.classList.add('hidden');
    if (this.el.reloadHint) this.el.reloadHint.classList.add('hidden');
    if (this.el.help) this.el.help.classList.remove('hide');
    document.body.classList.remove('cinema');
    this._helpTimer = 0;
    this.refreshCharacterUI();
  }

  hideHUD() {
    if (this.el.hud) this.el.hud.classList.add('hidden');
  }

  /* ------------------------------- الصور ------------------------------- */
  generatePortraits() {
    for (const key of ['male', 'female']) {
      const character = GAME.characters ? GAME.characters[key] : null;
      if (!character) continue;
      try {
        const url = character.capturePortrait(360, 460);
        if (url) this.portraits[key] = url;
      } catch (err) {
        console.warn('[SHADOWS] portrait generation failed', key, err);
      }
    }
    this.applyPortraits();
  }

  applyPortraits() {
    for (const key of ['male', 'female']) {
      const url = this.portraits[key];
      const photo = this.el.photos[key];
      if (photo) {
        photo.style.backgroundImage = url ? `url("${url}")` : 'linear-gradient(155deg,#102331,#04080d 70%)';
      }
    }
    this.refreshCharacterUI();
  }

  /* ------------------------------- تحديث الواجهة ------------------------------- */
  refreshCharacterUI() {
    const key = state.activeKey;
    const def = CHARACTER_DEFS[key];
    const cs = charactersState[key];
    const otherKey = key === 'male' ? 'female' : 'male';
    const otherDef = CHARACTER_DEFS[otherKey];
    const otherState = charactersState[otherKey];

    if (this.el.charName) this.el.charName.textContent = characterDisplayName(key);
    if (this.el.charRole) this.el.charRole.textContent = def.roleI18n && def.roleI18n[uiLang()] ? def.roleI18n[uiLang()] : def.role;
    if (this.el.charTag) this.el.charTag.textContent = def.en;

    if (this.el.avatar) {
      const url = this.portraits[key];
      this.el.avatar.style.backgroundImage = url ? `url("${url}")` : 'linear-gradient(160deg,#112b3a,#04080d)';
    }
    if (this.el.level) {
      const level = 1 + Math.min(99, Math.floor(state.points / 600));
      this.el.level.textContent = String(level).padStart(2, '0');
    }

    if (this.el.healthFill) this.el.healthFill.style.width = `${clamp(cs.health / def.maxHealth, 0, 1) * 100}%`;
    if (this.el.healthText) this.el.healthText.textContent = String(Math.ceil(cs.health));
    if (this.el.armorFill) this.el.armorFill.style.width = `${clamp(cs.armor / 100, 0, 1) * 100}%`;
    if (this.el.armorText) this.el.armorText.textContent = String(Math.round(cs.armor));

    if (this.el.switchName) this.el.switchName.textContent = characterDisplayName(otherKey);
    if (this.el.switchPortrait) {
      const url = this.portraits[otherKey];
      this.el.switchPortrait.style.backgroundImage = url ? `url("${url}")` : 'linear-gradient(155deg,#2a1620,#04080d 70%)';
    }
    if (this.el.switchHealth) {
      const frac = otherState.dead ? 0 : clamp(otherState.health / otherDef.maxHealth, 0, 1);
      this.el.switchHealth.style.width = `${frac * 100}%`;
    }
    if (this.el.switchCard) {
      this.el.switchCard.style.opacity = otherState.dead ? '0.45' : '';
    }

    if (this.el.abilityOwner) this.el.abilityOwner.textContent = characterDisplayName(key);
    if (this.el.abilityName) this.el.abilityName.textContent = def.ability.nameI18n && def.ability.nameI18n[uiLang()] ? def.ability.nameI18n[uiLang()] : def.ability.name;
    if (this.el.abilityDesc) this.el.abilityDesc.textContent = def.ability.descI18n && def.ability.descI18n[uiLang()] ? def.ability.descI18n[uiLang()] : def.ability.desc;
    if (this.el.abilityEmblem) this.el.abilityEmblem.textContent = def.ability.icon;

    if (this.el.hudSubject) this.el.hudSubject.textContent = subjectLabel(state.subject);
    if (this.el.subjectPill) this.el.subjectPill.textContent = subjectLabel(state.subject);
    if (this.el.hudPoints) this.el.hudPoints.textContent = String(state.points);
    if (this.el.hudStreak) this.el.hudStreak.textContent = `×${state.streak}`;

    this.updateVitals();
    this.updateAmmo();
    this.updateObjective();
    this.updateAbility();
  }

  /* --------------------------- كتابة DOM بلا تكرار --------------------------- */
  setText(node, value) {
    if (!node) return;
    if (node._hudText === value) return;
    node._hudText = value;
    node.textContent = value;
  }

  setWidth(node, fraction) {
    if (!node) return;
    const pct = Math.round(clamp(fraction, 0, 1) * 200) / 2;
    if (node._hudPct === pct) return;
    node._hudPct = pct;
    node.style.width = `${pct}%`;
  }

  setToggle(node, key, className, on) {
    if (!node) return;
    if (!node._hudToggles) node._hudToggles = Object.create(null);
    if (node._hudToggles[key] === on) return;
    node._hudToggles[key] = on;
    node.classList.toggle(className, on);
  }

  updateVitals() {
    const key = state.activeKey;
    const def = CHARACTER_DEFS[key];
    const cs = charactersState[key];
    const healthFrac = clamp(cs.health / def.maxHealth, 0, 1);
    const armorFrac = clamp(cs.armor / 100, 0, 1);
    const stamina = GAME.player ? GAME.player.stamina : 100;

    this.setWidth(this.el.healthFill, healthFrac);
    this.setText(this.el.healthText, String(Math.ceil(cs.health)));
    this.setWidth(this.el.armorFill, armorFrac);
    this.setText(this.el.armorText, String(Math.round(cs.armor)));
    this.setWidth(this.el.staminaFill, clamp(stamina / 100, 0, 1));
    this.setText(this.el.staminaText, String(Math.round(stamina)));

    if (this.el.lowHealth) {
      this.setToggle(this.el.lowHealth, 'low', 'active', healthFrac > 0 && healthFrac < 0.3);
    }
  }

  updateAmmo() {
    this.setText(this.el.ammoMag, String(playerStats.ammoMag));
    this.setText(this.el.ammoReserve, String(playerStats.ammoReserve));
    if (this.el.weaponCard) {
      this.setToggle(this.el.weaponCard, 'empty', 'empty', playerStats.ammoMag <= 0);
      this.setToggle(this.el.weaponCard, 'reloading', 'reloading', playerStats.reloading);
    }
    if (this.el.reloadTrack) {
      let progress = 0;
      if (playerStats.reloading && GAME.player) {
        const remaining = GAME.player.reloadEndAt - GAME.time;
        progress = 1 - clamp(remaining / Math.max(0.1, GAME.player.reloadDuration), 0, 1);
      }
      this.setWidth(this.el.reloadTrack, progress);
    }
    if (this.el.reloadHint) {
      this.setToggle(this.el.reloadHint, 'hidden', 'hidden', !playerStats.reloading);
    }
  }

  updateObjective() {
    if (!this.el.objective) return;
    const playerPos = GAME.player ? GAME.player.position : { x: 0, z: 116 };
    this._mapPos.set(playerPos.x, 0, playerPos.z);

    const chapterSystem = GAME.chapters;
    const inChapters = chapterSystem && state.chapter > 0;
    const chapterNo = inChapters ? clamp(state.chapter, 1, CHAPTER_COUNT) : 0;
    const obj = typeof objectiveStrings === 'function' ? objectiveStrings() : null;
    if (this.el.hudStage) {
      const chWord = obj ? obj.chapterWord : 'الفصل';
      const stageShort = typeof localizedStageLabel === 'function' ? localizedStageLabel(state.grade, true) : stageForGrade(state.grade).short;
      this.setText(this.el.hudStage, inChapters
        ? `${chWord} ${chapterNo}/5 • ${stageShort}`
        : (typeof localizedStageLabel === 'function' ? localizedStageLabel(state.grade) : stageForGrade(state.grade).label));
    }

    let text = obj ? obj.searchSignal : 'ابحث عن الإشارة الهولوجرامية القريبة';
    let distText = obj ? obj.lightHint : 'تلميح: أعمدة الضوء تظهر من بعيد';
    let countText = `${clamp(state.shards, 0, SHARDS_NEEDED)} / ${SHARDS_NEEDED}`;
    let filled = clamp(state.shards, 0, SHARDS_NEEDED);

    if (inChapters) {
      const objective = chapterSystem.getObjective();
      text = objective.title;
      distText = objective.detail;
      countText = objective.count || `${clamp(state.chaptersDone, 0, CHAPTER_COUNT)} / ${CHAPTER_COUNT}`;
      filled = clamp(state.chaptersDone, 0, CHAPTER_COUNT);
    } else if (state.gateUnlocked) {
      text = obj ? obj.gateOpen : 'بوابة الاستخراج مفتوحة — اتجه جنوباً واعبر';
      const gd = Math.max(0, Math.round(Math.hypot(-playerPos.x, -129 - playerPos.z)));
      distText = obj ? obj.gateDist(gd) : `المسافة إلى البوابة: ${gd} م`;
    } else if (GAME.stationSystem) {
      const nearest = GAME.stationSystem.nearestMain(this._mapPos);
      if (nearest) {
        const target = nearest.group.position;
        text = obj ? obj.breach(nearest.label) : `اخترق ${nearest.label} — إجابة صحيحة = شظية إضافية`;
        const dist = Math.round(Math.hypot(target.x - playerPos.x, target.z - playerPos.z));
        distText = obj ? obj.signalDist(dist) : `الإشارة على بعد ${dist} م • اتبع العمود الضوئي`;
      }
    }

    if (this.el.shardSegments) {
      this.el.shardSegments.forEach((seg, i) => this.setToggle(seg, 'filled', 'filled', i < filled));
    }
    this.setText(this.el.objectiveCount, countText);
    this.setText(this.el.objective, text);
    this.setText(this.el.objectiveDist, distText);
    this.setText(this.el.hudPoints, String(state.points));
    this.setText(this.el.hudStreak, `×${state.streak}`);
    this.setText(this.el.hudSubject, subjectLabel(state.subject));
  }

  updateAbility() {
    const key = state.activeKey;
    const cs = charactersState[key];
    const def = CHARACTER_DEFS[key];
    const now = GAME.time;
    const active = cs.abilityActiveUntil > now;
    const remaining = Math.max(0, cs.abilityCooldownUntil - now);
    const cooldownMax = Math.max(1, def.ability.cooldown);
    const readyFrac = active ? 1 : (remaining <= 0 ? 1 : clamp(1 - remaining / cooldownMax, 0, 1));

    if (this.el.abilityCard) this.setToggle(this.el.abilityCard, 'active', 'active', active);
    if (this.el.abilityRing) {
      const deg = Math.round(readyFrac * 360);
      const ringKey = `${active ? 'a' : 'c'}${deg}`;
      if (ringKey !== this._ringKey) {
        this._ringKey = ringKey;
        const color = active ? 'var(--amber)' : 'var(--cyan)';
        this.el.abilityRing.style.background = `conic-gradient(${color} ${deg}deg, rgba(88,230,255,.12) ${deg}deg)`;
      }
    }
    this.setText(this.el.abilityRingLabel, active ? 'ON' : (remaining > 0 ? String(Math.ceil(remaining)) : 'Q'));
  }

  updateInteraction() {
    if (!this.el.interaction) return;
    const item = GAME.player ? GAME.player.currentInteractable : null;
    const show = state.phase === 'playing' && !!item;
    this.setToggle(this.el.interaction, 'hidden', 'hidden', !show);
    if (show && this.el.interactionLabel) {
      const label = item.isGate ? item.label : `فك القفل: ${item.label}`;
      this.setText(this.el.interactionLabel, label);
    }
  }

  updatePauseClock() {
    if (!this.el.pauseClock) return;
    this.setText(this.el.pauseClock, formatTime(state.elapsed));
  }

  update(dt) {
    if (state.phase === 'paused') this.updatePauseClock();
    if (state.phase !== 'playing' && state.phase !== 'paused' && state.phase !== 'quiz') return;

    // تحديث الواجهة على ~13 هرتز بدل كل إطار: يقلل إعادة رسم DOM فوق المشهد
    this._uiCarry += dt;
    if (this._uiCarry < 0.075) return;
    const step = this._uiCarry;
    this._uiCarry = 0;

    this.updateVitals();
    this.updateAmmo();
    this.updateObjective();
    this.updateAbility();
    this.updateInteraction();
    this.updateBossBar();

    if (this._helpTimer >= 0) {
      this._helpTimer += step;
      if (this._helpTimer > 22 && this.el.help) this.el.help.classList.add('hide');
    }

    if (state.phase === 'playing' && GAME.time >= this._minimapAt) {
      this._minimapAt = GAME.time + 0.18;
      this.drawMinimap();
    }
  }

  /* ------------------------------- الخريطة ------------------------------- */
  drawMinimap() {
    const ctx = this.minimapCtx;
    const canvas = this.el.minimap;
    if (!ctx || !canvas) return;
    const playerPos = GAME.player ? GAME.player.position : { x: 0, z: 116 };
    const size = canvas.width;
    const c = size / 2;
    const radius = c - 4;
    const range = 58;
    const scale = size / (range * 2);

    ctx.clearRect(0, 0, size, size);
    ctx.save();
    ctx.beginPath();
    ctx.arc(c, c, radius, 0, Math.PI * 2);
    ctx.clip();

    const bg = ctx.createRadialGradient(c, c, 10, c, c, radius);
    bg.addColorStop(0, '#0a151d');
    bg.addColorStop(1, '#03090e');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, size, size);

    ctx.save();
    ctx.translate(c - playerPos.x * scale, c - playerPos.z * scale);

    // الطرق
    const lineWidth = 13 * scale;
    ctx.strokeStyle = '#0e1c26';
    ctx.lineWidth = lineWidth;
    ctx.beginPath();
    for (const line of CITY_LINES) {
      ctx.moveTo(line * scale, -150 * scale);
      ctx.lineTo(line * scale, 150 * scale);
      ctx.moveTo(-150 * scale, line * scale);
      ctx.lineTo(150 * scale, line * scale);
    }
    ctx.stroke();

    // الأرصفة/البلوكات
    const block = CITY_BLOCK * scale;
    for (const info of GAME.city.blockInfo) {
      if (Math.abs(info.x - playerPos.x) > range + 30 || Math.abs(info.z - playerPos.z) > range + 30) continue;
      ctx.fillStyle = info.type === 'villa' ? '#12261a' : info.type === 'plaza' ? '#0b161c' : '#0c1720';
      ctx.fillRect(info.x * scale - block / 2, info.z * scale - block / 2, block, block);
      ctx.strokeStyle = info.type === 'villa' ? 'rgba(255,180,105,.22)' : 'rgba(90,150,180,.10)';
      ctx.lineWidth = 1;
      ctx.strokeRect(info.x * scale - block / 2, info.z * scale - block / 2, block, block);
    }

    // المباني
    ctx.fillStyle = '#162a35';
    for (const b of GAME.city.buildings) {
      if (Math.abs(b.x - playerPos.x) > range + 20 || Math.abs(b.z - playerPos.z) > range + 20) continue;
      if (b.isLandmark) ctx.fillStyle = '#1d3a45';
      else ctx.fillStyle = '#162a35';
      ctx.fillRect(b.x * scale - (b.w * scale) / 2, b.z * scale - (b.d * scale) / 2, b.w * scale, b.d * scale);
    }

    // فيلا الظلال
    const villa = GAME.city.villa;
    if (villa && Math.abs(villa.x - playerPos.x) < range + 20 && Math.abs(villa.z - playerPos.z) < range + 20) {
      const hc = villa.houseCenter || villa;
      const vx = hc.x * scale;
      const vz = hc.z * scale;
      ctx.fillStyle = villa.bossSpawned ? '#3a2a21' : '#2c4c34';
      ctx.fillRect(vx - 4.2 * scale, vz - 6.8 * scale, 8.4 * scale, 13.6 * scale);
      ctx.strokeStyle = 'rgba(255,190,120,.55)';
      ctx.lineWidth = 1.2;
      ctx.strokeRect(vx - 4.2 * scale, vz - 6.8 * scale, 8.4 * scale, 13.6 * scale);
      ctx.fillStyle = '#ffc078';
      ctx.beginPath();
      ctx.arc(vx, vz, 2.4, 0, Math.PI * 2);
      ctx.fill();
    }

    // مواقع الفصول الخمسة
    if (GAME.city && GAME.city.landmarks) {
      const siteList = Object.values(GAME.city.landmarks);
      const currentSite = state.chapter >= 1 && state.chapter <= 4
        ? siteList.find((s) => s.chapter === state.chapter)
        : null;
      for (const site of siteList) {
        const dx = site.x - playerPos.x;
        const dz = site.z - playerPos.z;
        if (Math.abs(dx) > range + 14 || Math.abs(dz) > range + 14) continue;
        const x = site.x * scale;
        const y = site.z * scale;
        const locked = site.status === 'locked';
        const done = site.status === 'done';
        const ready = site.status === 'seal';
        const color = done ? '#70ffb0' : ready ? '#ffd166' : locked ? '#ff5364' : site.def.accent;
        ctx.save();
        ctx.translate(x, y);
        ctx.fillStyle = 'rgba(5,14,20,.92)';
        ctx.strokeStyle = color;
        ctx.lineWidth = 1.6;
        ctx.fillRect(-5, -5, 10, 10);
        ctx.strokeRect(-5, -5, 10, 10);
        ctx.fillStyle = color;
        ctx.font = '700 7px Rajdhani, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(String(site.chapter), 0, 0.5);
        if (site === currentSite || ready) {
          const pulse = 0.5 + Math.sin(GAME.time * 4.2) * 0.5;
          ctx.globalAlpha = 0.3 + pulse * 0.4;
          ctx.strokeStyle = ready ? '#ffd166' : '#ffffff';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(0, 0, 9 + pulse * 5, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();
      }
    }

    // المحطات
    if (GAME.stationSystem) {
      for (const station of GAME.stationSystem.stations) {
        const sx = station.group.position.x;
        const sz = station.group.position.z;
        if (Math.abs(sx - playerPos.x) > range + 6 || Math.abs(sz - playerPos.z) > range + 6) continue;
        const x = sx * scale;
        const y = sz * scale;
        let color = '#58e6ff';
        if (station.solved) color = '#4d7a68';
        else if (station.kind === 'ammo') color = '#ffc46b';
        else if (station.kind === 'trap') color = '#ff7a5c';
        else if (station.kind === 'escape') color = '#c08cff';
        else if (station.kind === 'main') color = '#58e6ff';
        const pulse = 0.72 + Math.sin(GAME.time * 4 + sx) * 0.28;
        ctx.globalAlpha = station.solved ? 0.55 : pulse;
        ctx.fillStyle = color;
        ctx.strokeStyle = 'rgba(4,10,14,.85)';
        ctx.lineWidth = 1.5;
        if (station.kind === 'main') {
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(Math.PI / 4);
          ctx.fillRect(-3.4, -3.4, 6.8, 6.8);
          ctx.strokeRect(-3.4, -3.4, 6.8, 6.8);
          ctx.restore();
        } else if (station.kind === 'ammo') {
          ctx.fillRect(x - 3.2, y - 3.2, 6.4, 6.4);
          ctx.strokeRect(x - 3.2, y - 3.2, 6.4, 6.4);
        } else if (station.kind === 'trap') {
          ctx.beginPath();
          ctx.moveTo(x, y - 4.4);
          ctx.lineTo(x + 4.2, y + 3.4);
          ctx.lineTo(x - 4.2, y + 3.4);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        } else {
          ctx.beginPath();
          ctx.arc(x, y, 3.6, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
      }
    }

    // البوابة
    if (GAME.city && GAME.city.gate) {
      const gx = 0;
      const gz = -129;
      if (Math.abs(gx - playerPos.x) < range + 8 && Math.abs(gz - playerPos.z) < range + 8) {
        ctx.strokeStyle = GAME.city.gate.unlocked ? '#70ffb0' : '#ff5364';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo((gx - 8) * scale, gz * scale);
        ctx.lineTo((gx + 8) * scale, gz * scale);
        ctx.stroke();
      }
    }

    // الكائنات
    if (GAME.monsterSystem) {
      for (const monster of GAME.monsterSystem.list) {
        if (monster.dead) continue;
        const dx = monster.group.position.x - playerPos.x;
        const dz = monster.group.position.z - playerPos.z;
        if (Math.hypot(dx, dz) > range + 4) continue;
        const x = monster.group.position.x * scale;
        const y = monster.group.position.z * scale;
        const pulse = 0.55 + Math.sin(GAME.time * 7 + dx) * 0.45;
        ctx.fillStyle = `rgba(255,64,82,${pulse})`;
        ctx.beginPath();
        ctx.arc(x, y, monster.isBrute ? 3.5 : 2.5, 0, Math.PI * 2);
        ctx.fill();
        if (!monster.isBrute) {
          ctx.fillStyle = 'rgba(255,120,120,.25)';
          ctx.beginPath();
          ctx.arc(x, y, 6.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    // اللاعب
    const facing = GAME.player ? GAME.player.facing : Math.PI;
    ctx.save();
    ctx.translate(playerPos.x * scale, playerPos.z * scale);
    ctx.rotate(Math.PI - facing);
    ctx.fillStyle = '#e9fbff';
    ctx.strokeStyle = 'rgba(4,20,28,.9)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, -7);
    ctx.lineTo(4.3, 4.5);
    ctx.lineTo(0, 2.4);
    ctx.lineTo(-4.3, 4.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // مخروط الرؤية
    const yaw = GAME.player ? GAME.player.yaw : 0;
    ctx.save();
    ctx.translate(playerPos.x * scale, playerPos.z * scale);
    ctx.rotate(yaw);
    const wedge = ctx.createLinearGradient(0, 0, 0, -range * scale * 0.7);
    wedge.addColorStop(0, 'rgba(88,230,255,.13)');
    wedge.addColorStop(1, 'rgba(88,230,255,0)');
    ctx.fillStyle = wedge;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, range * scale * 0.7, -Math.PI / 2 - 0.36, -Math.PI / 2 + 0.36);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    ctx.restore();
    ctx.restore();

    // حلقة داخلية
    ctx.strokeStyle = 'rgba(88,230,255,.18)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(c, c, radius - 6, 0, Math.PI * 2);
    ctx.stroke();

    if (this.el.mapCoords) {
      const coords = `${Math.round(playerPos.x)} : ${Math.round(playerPos.z)}`;
      if (coords !== this._lastCoords) {
        this._lastCoords = coords;
        this.el.mapCoords.textContent = coords;
      }
    }
  }

  /* --------------------------- سجل التعلم والتقرير --------------------------- */
  escapeLearningHtml(value) {
    return String(value ?? '').replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  }

  learningChapterName(chapter) {
    const names = { 1: 'المبنى الإداري', 2: 'المستشفى', 3: 'البيت المهجور', 4: 'المدرسة', 5: 'فيلا 13' };
    const site = GAME.chapters && GAME.chapters.byChapter ? GAME.chapters.byChapter[chapter] : null;
    return (site && site.name) || names[chapter] || `الفصل ${chapter}`;
  }

  renderLearningJournal() {
    const body = this.el.learningBody;
    if (!body) return;
    const summary = typeof learningSummary === 'function'
      ? learningSummary()
      : { total: 0, correct: 0, wrong: 0, accuracy: 0, hintsUsed: 0, mastered: [], inProgress: [], practiced: [], chaptersMastered: [] };
    const track = trackForSubject(state.subject);
    const stage = stageForGrade(state.grade);
    const hero = this.escapeLearningHtml(characterDisplayName(state.activeKey));
    const chaptersDone = clamp(state.chaptersDone || 0, 0, 5);
    const skillRows = (track.skills || []).map((skill) => {
      const rec = typeof learningState !== 'undefined' ? learningState.bySkill[skillKey(state.subject, skill)] : null;
      const level = typeof learningSkillLevel === 'function' ? learningSkillLevel(state.subject, skill) : 0;
      const pct = Math.round((level / 3) * 100);
      const detail = rec ? `${rec.correct} صح • ${rec.wrong} خطأ` : 'لم تبدأ بعد';
      return `<div class="skill-row"><span>${this.escapeLearningHtml(skill)}</span><span class="skill-bar"><i style="width:${pct}%"></i></span><small>${this.escapeLearningHtml(learningSkillLevelLabel(level))} — ${this.escapeLearningHtml(detail)}</small></div>`;
    }).join('');
    const practicedRows = summary.practiced.length
      ? summary.practiced.map((item) => `<div class="skill-row"><span>${this.escapeLearningHtml(item.name)}</span><span class="skill-bar"><i style="width:${item.accuracy}%"></i></span><small>${item.correct}/${item.attempts} صح (${item.accuracy}%)</small></div>`).join('')
      : '<p>لم تحل أسئلة بعد في هذه الجلسة. حلّ محطة بيانات أو فعّل ختم فصل لبدء السجل.</p>';
    const chapterRows = [1, 2, 3, 4, 5].map((chapter) => {
      const def = CHAPTER_LEARNING[chapter] || {};
      const done = chapter <= chaptersDone || summary.chaptersMastered.includes(chapter);
      const current = state.chapter === chapter && !done;
      const locked = chapter > chaptersDone + 1 && !done;
      const status = done ? 'مكتمل' : current ? 'الفصل الحالي' : locked ? 'مغلق' : 'التالي';
      const cls = done ? 'done' : locked ? 'locked' : '';
      const action = def.reflectionOnly ? 'تأمل ختامي بعد الزعيم' : (def.skill || 'مهارة تطبيقية');
      return `<div class="chapter-row ${cls}"><span class="chapter-num">0${chapter}</span><div><b>${this.escapeLearningHtml(this.learningChapterName(chapter))}</b><br><span>${this.escapeLearningHtml(action)}</span></div><em>${this.escapeLearningHtml(status)}</em></div>`;
    }).join('');
    const reflectionChapter = chaptersDone >= 5 ? 5 : clamp(chaptersDone + 1, 1, 5);
    const reflection = CHAPTER_LEARNING[reflectionChapter];
    const reflectionText = reflection ? reflection.reflection : 'ما المهارة التي تعلمتها اليوم؟';
    body.innerHTML = `
      <section class="learning-section">
        <h4>${hero} — ${this.escapeLearningHtml(stage.label)} • ${this.escapeLearningHtml(track.name)}</h4>
        <div class="learning-kpis">
          <div><b>${chaptersDone}/5</b><span>فصول مكتملة</span></div>
          <div><b>${summary.accuracy}%</b><span>دقة التعلم</span></div>
          <div><b>${summary.correct}/${summary.total}</b><span>إجابات صحيحة</span></div>
          <div><b>${summary.hintsUsed}</b><span>تلميحات مستخدمة</span></div>
        </div>
      </section>
      <section class="learning-section">
        <h4>ناتج التعلم للمادة المختارة</h4>
        <p>${this.escapeLearningHtml(track.outcome)}</p>
        ${skillRows}
        <p><small>داخل اللعبة: ${this.escapeLearningHtml(track.storyUse)}</small></p>
      </section>
      <section class="learning-section">
        <h4>المواد التي مارستها فعلياً</h4>
        ${practicedRows}
      </section>
      <section class="learning-section">
        <h4>مهام الفصول التطبيقية</h4>
        ${chapterRows}
      </section>
      <section class="learning-section">
        <h4>تأمل ونقل التعلم</h4>
        <p>${this.escapeLearningHtml(reflectionText)}</p>
        <p><small>الخطوة التالية المقترحة: ${this.escapeLearningHtml(typeof nextLearningSuggestion === 'function' ? nextLearningSuggestion() : 'تابع الفصول بالترتيب.')}</small></p>
      </section>`;
  }

  openLearningJournal(from = 'playing') {
    if (this.learningOpen || this.subjectOpen || this.mapOpen || !this.el.learning) return;
    if (from === 'menu') {
      if (state.phase !== 'menu') return;
      this.learningReturn = 'menu';
    } else if (from === 'result') {
      if (state.phase !== 'result') return;
      this.learningReturn = 'result';
      if (this.el.result) this.el.result.classList.add('hidden');
    } else if (from === 'pause') {
      if (state.phase !== 'paused') return;
      this.learningReturn = 'pause';
      if (this.el.pause) this.el.pause.classList.add('hidden');
    } else {
      if (state.phase !== 'playing') return;
      this.learningReturn = 'playing';
      state.pausedFrom = 'playing';
      state.phase = 'paused';
      this.clearInput();
      if (GAME.player) GAME.player.releaseLockForUI();
      if (this.el.pause) this.el.pause.classList.add('hidden');
    }
    this.learningOpen = true;
    this.renderLearningJournal();
    this.el.learning.classList.remove('hidden');
    if (GAME.audio) GAME.audio.uiClick();
  }

  closeLearningJournal() {
    if (!this.learningOpen) return;
    this.learningOpen = false;
    if (this.el.learning) this.el.learning.classList.add('hidden');
    if (this.learningReturn === 'playing') {
      state.phase = 'playing';
      this.clearInput();
      if (GAME.player) {
        GAME.player.suppressPauseUnlock = false;
        GAME.player.requestLock();
      }
    } else if (this.learningReturn === 'pause') {
      state.phase = 'paused';
      if (this.el.pause) this.el.pause.classList.remove('hidden');
      this.updatePauseClock();
    } else if (this.learningReturn === 'result') {
      state.phase = 'result';
      if (this.el.result) this.el.result.classList.remove('hidden');
    }
    this.learningReturn = 'play';
    this.syncLearningPreview();
    if (GAME.audio) GAME.audio.uiClick();
  }

  async copyLearningReport() {
    const text = typeof buildLearningReportText === 'function' ? buildLearningReportText() : '';
    try {
      if (!navigator.clipboard || !navigator.clipboard.writeText) throw new Error('clipboard unavailable');
      await navigator.clipboard.writeText(text);
      toast('تم نسخ تقرير التعلم', 'success');
      return;
    } catch (err) {
      const area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      try {
        document.execCommand('copy');
        toast('تم نسخ تقرير التعلم', 'success');
      } catch (copyErr) {
        toast('تعذر النسخ — استخدم زر التنزيل', 'danger');
      }
      area.remove();
    }
  }

  downloadLearningReport() {
    const text = typeof buildLearningReportText === 'function' ? buildLearningReportText() : '';
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'shadows-city-learning-report.txt';
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 800);
    toast('تم تنزيل تقرير التعلم', 'success');
  }

  renderResultLearning() {
    const box = this.el.resultLearning;
    if (!box) return;
    const summary = typeof learningSummary === 'function'
      ? learningSummary()
      : { total: 0, correct: 0, wrong: 0, accuracy: 0, hintsUsed: 0, mastered: [], inProgress: [], practiced: [] };
    const masteredText = summary.mastered.length
      ? summary.mastered.map((item) => `${trackForSubject(item.subject).name}: ${item.skill}`).join('، ')
      : 'لم تُتقن مهارة بعد — واصل التدرب أو استخدم التلميحات.';
    const practicedText = summary.practiced.length
      ? summary.practiced.map((item) => `${item.name} ${item.accuracy}%`).join(' • ')
      : 'لا توجد محاولات بعد.';
    const suggestion = typeof nextLearningSuggestion === 'function' ? nextLearningSuggestion() : '';
    box.innerHTML = `
      <h3>تقرير التعلم المختصر</h3>
      <p>دقة التعلم ${summary.accuracy}% (${summary.correct} صحيحة من ${summary.total}) • تلميحات: ${summary.hintsUsed}</p>
      <p><b>المواد الممارسة:</b> ${this.escapeLearningHtml(practicedText)}</p>
      <p><b>مهارات وصلت للإتقان:</b> ${this.escapeLearningHtml(masteredText)}</p>
      <p class="learning-next">${this.escapeLearningHtml(suggestion)}</p>`;
  }

  /* --------------------------- خريطة المدينة الكاملة --------------------------- */
  openMap(from = 'playing') {
    if (this.mapOpen || this.learningOpen || this.subjectOpen || !this.el.mapOverlay) return;
    if (from === 'pause') {
      if (state.phase !== 'paused') return;
      this.mapReturn = 'pause';
    } else {
      if (state.phase !== 'playing') return;
      this.mapReturn = 'playing';
    }
    this.mapOpen = true;
    state.phase = 'map';
    this.clearInput();
    if (GAME.player) GAME.player.releaseLockForUI();
    if (this.el.pause) this.el.pause.classList.add('hidden');
    this.el.mapOverlay.classList.remove('hidden');
    this.renderMap();
    if (GAME.audio) GAME.audio.uiClick();
  }

  closeMap() {
    if (!this.mapOpen) return;
    this.mapOpen = false;
    if (this.el.mapOverlay) this.el.mapOverlay.classList.add('hidden');
    if (this.mapReturn === 'pause') {
      state.phase = 'paused';
      if (this.el.pause) this.el.pause.classList.remove('hidden');
      this.updatePauseClock();
    } else {
      state.phase = 'playing';
      this.clearInput();
      if (GAME.player) {
        GAME.player.suppressPauseUnlock = false;
        GAME.player.requestLock();
      }
    }
    this.mapReturn = 'playing';
    if (GAME.audio) GAME.audio.uiClick();
  }

  renderMap() {
    this.drawWorldMap();
    this.refreshMapPanel();
  }

  mapStatusMeta(status) {
    const label = typeof mapStatusLabel === 'function' ? mapStatusLabel(status) : status;
    if (status === 'done') return { label, cls: 'done' };
    if (status === 'seal') return { label, cls: 'ready' };
    if (status === 'active') return { label, cls: 'active' };
    return { label, cls: 'locked' };
  }

  refreshMapPanel() {
    if (!this.el.mapSites) return;
    const player = GAME.player ? GAME.player.position : { x: 0, z: 116 };
    const sites = Object.values((GAME.city && GAME.city.landmarks) || {});
    const rows = sites.map((site) => ({
      chapter: site.chapter,
      name: typeof localizedSiteName === 'function' ? localizedSiteName(site.chapter) : site.name,
      district: typeof localizedDistrict === 'function' ? localizedDistrict(site.chapter) : site.def.district,
      x: site.x,
      z: site.z,
      status: site.status,
      color: site.def.accent
    }));
    const villa = GAME.city && GAME.city.villa;
    if (villa) {
      const center = villa.houseCenter || villa;
      const done = !!state.won;
      const active = state.chapter === 5 && !done;
      rows.push({
        chapter: 5,
        name: villa.name || 'فيلا 13',
        district: 'الحي الجنوبي',
        x: center.x,
        z: center.z,
        status: done ? 'done' : active ? 'active' : 'locked',
        color: '#ffb45c'
      });
    }
    rows.sort((a, b) => a.chapter - b.chapter);

    const list = this.el.mapSites;
    list.innerHTML = '';
    let doneCount = 0;
    for (const row of rows) {
      if (row.status === 'done') doneCount++;
      const meta = this.mapStatusMeta(row.status);
      const color = row.status === 'done' ? '#70ffb0'
        : row.status === 'seal' ? '#ffd166'
          : row.status === 'active' ? row.color : '#ff5364';
      const distance = Math.round(Math.hypot(row.x - player.x, row.z - player.z));
      const item = document.createElement('div');
      item.className = `map-site ${meta.cls}${row.chapter === state.chapter ? ' current' : ''}`;
      item.style.setProperty('--site-color', color);
      const rowName = row.chapter === 5 && row.name === 'فيلا 13'
        ? (typeof localizedSiteName === 'function' ? localizedSiteName(5) : row.name)
        : row.name;
      const rowDistrict = typeof localizedDistrict === 'function' && row.chapter <= 5
        ? (localizedDistrict(row.chapter) || row.district)
        : row.district;
      const mUnit = (typeof MAP_STATUS_I18N !== 'undefined' && MAP_STATUS_I18N[uiLang()]) ? MAP_STATUS_I18N[uiLang()].meters : 'م';
      item.innerHTML = `<span class="site-num">${String(row.chapter).padStart(2, '0')}</span>`
        + `<span class="site-copy"><b>${rowName}</b><small>${rowDistrict} · ${distance} ${mUnit}</small></span>`
        + `<em class="site-state">${meta.label}</em>`;
      list.appendChild(item);
    }

    if (this.el.mapProgress) this.el.mapProgress.textContent = `${doneCount} / 5`;
    if (this.el.mapSubtitle) {
      const m = (typeof MAP_STATUS_I18N !== 'undefined' && MAP_STATUS_I18N[uiLang()]) ? MAP_STATUS_I18N[uiLang()] : MAP_STATUS_I18N.en;
      let subtitle = m.hint;
      if (state.won) {
        subtitle = m.won;
      } else if (state.chapter === 5) {
        subtitle = m.boss;
      } else {
        const site = sites.find((s) => s.chapter === state.chapter);
        if (site) {
          subtitle = uiLang() === 'ar'
            ? site.chapterTitle
            : `${typeof objectiveStrings === 'function' ? objectiveStrings().chapterWord : 'Chapter'} ${site.chapter} — ${typeof localizedSiteName === 'function' ? localizedSiteName(site.chapter) : site.name}`;
        }
      }
      this.el.mapSubtitle.textContent = subtitle;
    }
  }

  drawWorldMap() {
    const ctx = this.mapCtx;
    const canvas = this.el.mapCanvas;
    if (!ctx || !canvas) return;
    const size = canvas.width;
    const pad = 42;
    const extent = (typeof CITY_EXTENT === 'number' ? CITY_EXTENT : 132) + 6;
    const scale = (size - pad * 2) / (extent * 2);
    const toX = (x) => pad + (x + extent) * scale;
    const toY = (z) => pad + (z + extent) * scale;
    const player = GAME.player ? GAME.player.position : { x: 0, z: 116 };

    ctx.clearRect(0, 0, size, size);

    const bg = ctx.createRadialGradient(size * 0.5, size * 0.46, 40, size * 0.5, size * 0.5, size * 0.7);
    bg.addColorStop(0, '#071722');
    bg.addColorStop(0.62, '#041019');
    bg.addColorStop(1, '#02070b');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, size, size);

    // شبكة الطرق
    ctx.strokeStyle = '#0a1a24';
    ctx.lineWidth = 13 * scale;
    ctx.beginPath();
    for (const line of CITY_LINES) {
      const l = toX(line);
      ctx.moveTo(l, pad);
      ctx.lineTo(l, size - pad);
      const h = toY(line);
      ctx.moveTo(pad, h);
      ctx.lineTo(size - pad, h);
    }
    ctx.stroke();

    // حدود المدينة
    ctx.strokeStyle = 'rgba(88,230,255,.16)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(toX(-CITY_EXTENT), toY(-CITY_EXTENT), CITY_EXTENT * 2 * scale, CITY_EXTENT * 2 * scale);

    // البلوكات
    const block = CITY_BLOCK * scale;
    for (const info of GAME.city.blockInfo) {
      ctx.fillStyle = info.type === 'villa' ? '#10271a' : info.type === 'plaza' ? '#081720' : '#0a1721';
      ctx.fillRect(toX(info.x) - block / 2, toY(info.z) - block / 2, block, block);
      ctx.strokeStyle = info.type === 'villa' ? 'rgba(255,180,105,.26)' : 'rgba(90,150,180,.1)';
      ctx.lineWidth = 1;
      ctx.strokeRect(toX(info.x) - block / 2, toY(info.z) - block / 2, block, block);
    }

    // المباني
    for (const b of GAME.city.buildings) {
      const x = toX(b.x - b.w / 2);
      const y = toY(b.z - b.d / 2);
      const w = b.w * scale;
      const h = b.d * scale;
      ctx.fillStyle = b.isVilla ? '#2b2619' : b.isLandmark ? '#173b47' : '#142a36';
      ctx.fillRect(x, y, w, h);
      ctx.strokeStyle = b.isVilla ? 'rgba(255,190,120,.4)' : b.isLandmark ? 'rgba(88,230,255,.2)' : 'rgba(120,185,215,.07)';
      ctx.lineWidth = 1;
      ctx.strokeRect(x, y, w, h);
    }

    // فيلا الظلال
    const villa = GAME.city.villa;
    if (villa) {
      const center = villa.houseCenter || villa;
      const vx = toX(center.x);
      const vy = toY(center.z);
      ctx.fillStyle = state.won ? 'rgba(112,255,176,.2)' : state.chapter === 5 ? 'rgba(255,180,105,.18)' : 'rgba(255,83,100,.12)';
      ctx.strokeStyle = state.won ? 'rgba(112,255,176,.7)' : state.chapter === 5 ? 'rgba(255,180,105,.75)' : 'rgba(255,83,100,.45)';
      ctx.lineWidth = 1.4;
      ctx.fillRect(vx - 8 * scale, vy - 6 * scale, 16 * scale, 12 * scale);
      ctx.strokeRect(vx - 8 * scale, vy - 6 * scale, 16 * scale, 12 * scale);
    }

    // محطات الألغاز
    if (GAME.stationSystem) {
      for (const station of GAME.stationSystem.stations) {
        const sx = station.group.position.x;
        const sz = station.group.position.z;
        let color = '#58e6ff';
        if (station.solved) color = '#4d7a68';
        else if (station.kind === 'ammo') color = '#ffc46b';
        else if (station.kind === 'trap') color = '#ff7a5c';
        else if (station.kind === 'escape') color = '#c08cff';
        ctx.save();
        ctx.globalAlpha = station.solved ? 0.35 : 0.62;
        ctx.fillStyle = color;
        ctx.strokeStyle = 'rgba(3,9,13,.9)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        const x = toX(sx);
        const y = toY(sz);
        ctx.moveTo(x, y - 4);
        ctx.lineTo(x + 4, y);
        ctx.lineTo(x, y + 4);
        ctx.lineTo(x - 4, y);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
    }

    // بوابة الاستخراج
    const gateZ = -129;
    const gateOpen = !!(state.gateUnlocked || state.won);
    ctx.strokeStyle = gateOpen ? '#70ffb0' : '#ff5364';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(toX(-8), toY(gateZ));
    ctx.lineTo(toX(8), toY(gateZ));
    ctx.stroke();
    ctx.fillStyle = gateOpen ? 'rgba(112,255,176,.85)' : 'rgba(255,83,100,.8)';
    ctx.font = '600 12px Rajdhani, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    ctx.fillText('EXTRACTION', toX(0), toY(gateZ) - 7);

    // مخروط رؤية اللاعب تحت علامات الفصول
    const px = toX(player.x);
    const py = toY(player.z);
    const yaw = GAME.player ? GAME.player.yaw : 0;
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(yaw);
    const wedge = ctx.createLinearGradient(0, 0, 0, -80);
    wedge.addColorStop(0, 'rgba(88,230,255,.24)');
    wedge.addColorStop(1, 'rgba(88,230,255,0)');
    ctx.fillStyle = wedge;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, 80, -Math.PI / 2 - 0.38, -Math.PI / 2 + 0.38);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // علامات الفصول
    const sites = Object.values((GAME.city && GAME.city.landmarks) || {});
    const drawMarker = (worldX, worldZ, number, name, color, done, current) => {
      const x = toX(worldX);
      const y = toY(worldZ);
      if (current) {
        ctx.strokeStyle = color;
        ctx.globalAlpha = 0.5;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(x, y, 20, 0, Math.PI * 2);
        ctx.stroke();
        ctx.globalAlpha = 1;
      }
      ctx.fillStyle = 'rgba(2,8,12,.92)';
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.fillRect(x - 13, y - 13, 26, 26);
      ctx.strokeRect(x - 13, y - 13, 26, 26);
      ctx.fillStyle = done ? '#9dffc8' : color;
      ctx.font = '700 12px Rajdhani, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(number, x, y + 1);
      ctx.font = '700 13px Cairo, sans-serif';
      const labelWidth = ctx.measureText(name).width;
      ctx.fillStyle = 'rgba(2,8,12,.84)';
      ctx.fillRect(x - labelWidth / 2 - 5, y + 17, labelWidth + 10, 20);
      ctx.fillStyle = done ? 'rgba(157,255,200,.9)' : 'rgba(226,246,255,.92)';
      ctx.textBaseline = 'middle';
      ctx.fillText(name, x, y + 27);
    };

    for (const site of sites) {
      const done = site.status === 'done';
      const color = site.status === 'done' ? '#70ffb0'
        : site.status === 'seal' ? '#ffd166'
          : site.status === 'active' ? (site.def.accent || '#58e6ff') : '#ff5364';
      const label = typeof localizedSiteName === 'function' ? localizedSiteName(site.chapter) : site.name;
      drawMarker(site.x, site.z, String(site.chapter).padStart(2, '0'), label, color, done, site.chapter === state.chapter);
    }
    if (villa) {
      const center = villa.houseCenter || villa;
      const done = !!state.won;
      const color = done ? '#70ffb0' : state.chapter === 5 ? '#ffb45c' : '#ff5364';
      drawMarker(center.x, center.z, '05', typeof localizedSiteName === 'function' ? localizedSiteName(5) : (villa.name || 'فيلا 13'), color, done, state.chapter === 5 || done);
    }

    // سهم اللاعب فوق العلامات
    const facing = GAME.player ? GAME.player.facing : Math.PI;
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(Math.PI - facing);
    ctx.shadowColor = 'rgba(88,230,255,.9)';
    ctx.shadowBlur = 12;
    ctx.fillStyle = '#e9fbff';
    ctx.strokeStyle = 'rgba(4,20,28,.95)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(0, -11);
    ctx.lineTo(6.5, 7);
    ctx.lineTo(0, 3.5);
    ctx.lineTo(-6.5, 7);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // مقياس المسافة
    const bar = 50 * scale;
    const bx = pad + 8;
    const by = size - pad - 12;
    ctx.strokeStyle = 'rgba(88,230,255,.6)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(bx, by);
    ctx.lineTo(bx + bar, by);
    ctx.moveTo(bx, by - 4);
    ctx.lineTo(bx, by + 4);
    ctx.moveTo(bx + bar, by - 4);
    ctx.lineTo(bx + bar, by + 4);
    ctx.stroke();
    ctx.fillStyle = 'rgba(180,225,245,.75)';
    ctx.font = '600 12px Rajdhani, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'bottom';
    ctx.fillText('50 م', bx, by - 7);

    // إطار الخريطة
    ctx.strokeStyle = 'rgba(88,230,255,.12)';
    ctx.lineWidth = 1;
    ctx.strokeRect(pad, pad, size - pad * 2, size - pad * 2);
  }

  /* ------------------------------- الإيقاف ------------------------------- */
  clearInput() {
    if (!GAME.player) return;
    GAME.player.keys = Object.create(null);
    GAME.player.mouse.left = false;
    GAME.player.mouse.right = false;
    GAME.player.jumpRequested = false;
  }

  openPause() {
    if (this.subjectOpen || this.learningOpen) return;
    if (state.phase !== 'playing') return;
    state.pausedFrom = 'playing';
    state.phase = 'paused';
    this.clearInput();
    if (GAME.player) GAME.player.releaseLockForUI();
    if (this.el.pause) this.el.pause.classList.remove('hidden');
    this.updatePauseClock();
    if (GAME.audio) GAME.audio.uiBack();
  }

  resumeGame() {
    if (this.subjectOpen || this.learningOpen) return;
    if (state.phase !== 'paused') return;
    if (this.el.pause) this.el.pause.classList.add('hidden');
    state.phase = 'playing';
    this.clearInput();
    if (GAME.player) {
      GAME.player.suppressPauseUnlock = false;
      GAME.player.requestLock();
    }
    if (GAME.audio) GAME.audio.uiClick();
  }

  /* ------------------------------- اختيار المادة ------------------------------- */
  openSubjectPicker(fromResult = false) {
    if (this.subjectOpen || this.learningOpen) return;
    if (fromResult) {
      if (state.phase !== 'result') return;
      this.subjectReturn = 'result';
      if (this.el.result) this.el.result.classList.add('hidden');
    } else if (state.phase === 'paused') {
      this.subjectReturn = 'pause';
      if (this.el.pause) this.el.pause.classList.add('hidden');
    } else if (state.phase === 'playing') {
      this.subjectReturn = 'play';
      state.phase = 'paused';
      this.clearInput();
      if (GAME.player) GAME.player.releaseLockForUI();
      if (this.el.pause) this.el.pause.classList.add('hidden');
    } else {
      return;
    }

    this.subjectOpen = true;
    this.pendingSubject = state.subject;
    this.markSubject(this.el.subjectGrid, this.pendingSubject);
    if (this.el.subject) this.el.subject.classList.remove('hidden');
    if (GAME.audio) GAME.audio.uiClick();
  }

  closeSubjectPicker(apply = false) {
    if (!this.subjectOpen) return;
    if (apply) this.setSubject(this.pendingSubject, true);
    this.subjectOpen = false;
    if (this.el.subject) this.el.subject.classList.add('hidden');

    if (this.subjectReturn === 'result') {
      if (this.el.result) this.el.result.classList.remove('hidden');
    } else if (this.subjectReturn === 'pause') {
      state.phase = 'paused';
      if (this.el.pause) this.el.pause.classList.remove('hidden');
    } else {
      state.phase = 'playing';
      this.clearInput();
      if (GAME.player) {
        GAME.player.suppressPauseUnlock = false;
        GAME.player.requestLock();
      }
    }
    this.subjectReturn = 'play';
    this.updatePauseClock();
  }

  confirmSubject() {
    const target = this.subjectReturn;
    if (target === 'result') {
      this.setSubject(this.pendingSubject, true);
      this.subjectOpen = false;
      if (this.el.subject) this.el.subject.classList.add('hidden');
      if (GAME.restartGame) GAME.restartGame();
      return;
    }
    this.closeSubjectPicker(true);
    toast(`مادة الألغاز: ${subjectLabel(state.subject)}`, 'success');
    if (GAME.audio) GAME.audio.correct();
  }

  /* ------------------------------- الفصول ------------------------------- */
  showChapterBanner(kicker, title, detail) {
    const el = this.el.chapterBanner;
    if (!el) return;
    if (this.el.chapterKicker) this.el.chapterKicker.textContent = kicker || '';
    if (this.el.chapterTitle) this.el.chapterTitle.textContent = title || '';
    if (this.el.chapterDetail) this.el.chapterDetail.textContent = detail || '';
    el.classList.remove('show');
    // إجبار إعادة تشغيل الانتقال
    void el.offsetWidth;
    el.classList.add('show');
    clearTimeout(this._chapterTimer);
    this._chapterTimer = setTimeout(() => {
      el.classList.remove('show');
    }, 4600);
  }

  /* ------------------------------- النتائج ------------------------------- */
  showResult(win) {
    state.phase = 'result';
    this.mapOpen = false;
    this.learningOpen = false;
    if (this.el.learning) this.el.learning.classList.add('hidden');
    if (this.el.mapOverlay) this.el.mapOverlay.classList.add('hidden');
    if (this.el.quiz) this.el.quiz.classList.add('hidden');
    if (this.el.pause) this.el.pause.classList.add('hidden');
    if (this.el.subject) this.el.subject.classList.add('hidden');
    if (this.el.interaction) this.el.interaction.classList.add('hidden');
    if (this.el.reloadHint) this.el.reloadHint.classList.add('hidden');
    if (this.el.crosshair) this.el.crosshair.style.display = 'none';
    if (this.el.help) this.el.help.classList.add('hide');
    this.clearInput();
    if (GAME.player) GAME.player.releaseLockForUI();

    const accuracy = state.shotsFired > 0 ? Math.round((state.shotsHit / state.shotsFired) * 100) : 0;
    const rs = typeof resultStrings === 'function' ? resultStrings() : null;
    const stageLabel = typeof localizedStageLabel === 'function' ? localizedStageLabel(state.grade) : stageForGrade(state.grade).label;
    const stats = rs ? [
      [rs.chapters, `${clamp(state.chaptersDone, 0, CHAPTER_COUNT)}/${CHAPTER_COUNT}`],
      [rs.points, String(state.points)],
      [rs.time, formatTime(state.elapsed)],
      [rs.hero, characterDisplayName(state.activeKey)],
      [rs.stage, stageLabel],
      [rs.creatures, String(state.kills)],
      [rs.aimAccuracy, `${accuracy}%`],
      [rs.bonusShards, `${Math.min(state.shards, SHARDS_NEEDED)}/${SHARDS_NEEDED}`],
      [rs.bestStreak, `×${state.bestStreak}`]
    ] : [
      ['الفصول', `${clamp(state.chaptersDone, 0, CHAPTER_COUNT)}/${CHAPTER_COUNT}`],
      ['النقاط', String(state.points)],
      ['الوقت', formatTime(state.elapsed)],
      ['البطل', characterDisplayName(state.activeKey)],
      ['المرحلة', stageForGrade(state.grade).label],
      ['الكائنات', String(state.kills)],
      ['دقة التصويب', `${accuracy}%`],
      ['الشظايا الإضافية', `${Math.min(state.shards, SHARDS_NEEDED)}/${SHARDS_NEEDED}`],
      ['أفضل تتابع', `×${state.bestStreak}`]
    ];

    if (this.el.resultPanel) this.el.resultPanel.classList.toggle('win', !!win);
    if (this.el.resultKicker) this.el.resultKicker.textContent = win ? 'NIGHT PROTOCOL // COMPLETE' : `SIGNAL LOST ${rs ? rs.failTag : '// فشل'}`;
    if (this.el.resultTitle) this.el.resultTitle.textContent = win ? (rs ? rs.winTitle : 'سقط الجلاد… انتهى الليل') : (rs ? rs.loseTitle : 'لقد ابتلعك الظلام');
    if (this.el.resultDesc) {
      this.el.resultDesc.textContent = win ? (rs ? rs.winDesc : '') : (rs ? rs.loseDesc : '');
    }
    if (this.el.resultQuote) {
      this.el.resultQuote.textContent = win ? (rs ? rs.winQuote : '') : (rs ? rs.loseQuote : '');
    }
    if (this.el.resultStats) {
      this.el.resultStats.innerHTML = '';
      for (const [label, value] of stats) {
        const box = document.createElement('div');
        const b = document.createElement('b');
        b.textContent = value;
        const small = document.createElement('small');
        small.textContent = label;
        box.appendChild(b);
        box.appendChild(small);
        this.el.resultStats.appendChild(box);
      }
    }
    this.renderResultLearning();
    if (this.el.resultSubjectBtn) this.el.resultSubjectBtn.textContent = typeof t === 'function' ? t('resultRetry') : 'تغيير المادة وإعادة المحاولة';
    if (this.el.result) this.el.result.classList.remove('hidden');
    document.body.classList.remove('locked');
    this.updatePauseClock();
  }

  /* ------------------------------- تأثيرات HUD ------------------------------- */
  showLockHint() {
    if (GAME.time - this._lockHintAt < 3) return;
    this._lockHintAt = GAME.time;
    toast(typeof resultStrings === 'function' ? resultStrings().lockHint : 'انقر على الشاشة لاستعادة التحكم بالكاميرا', 'amber');
  }

  flashDamage() {
    const el = this.el.damageFlash;
    if (!el) return;
    clearTimeout(this._damageTimer);
    el.style.transition = 'none';
    el.style.opacity = '0.95';
    this._damageTimer = setTimeout(() => {
      el.style.transition = 'opacity .48s ease';
      el.style.opacity = '0';
    }, 45);
  }

  flashHeal() {
    const el = this.el.healFlash;
    if (!el) return;
    clearTimeout(this._healTimer);
    el.style.transition = 'none';
    el.style.opacity = '0.9';
    this._healTimer = setTimeout(() => {
      el.style.transition = 'opacity .65s ease';
      el.style.opacity = '0';
    }, 50);
  }

  positionBossBar() {
    const bar = this.el.bossBar;
    if (!bar) return;
    // نضع الشريط أسفل البطاقات العلوية الظاهرة فعلياً حتى لا يتداخل معها بأي مقاس شاشة
    let top = window.innerWidth <= 640 ? 78 : window.innerWidth <= 900 ? 96 : 128;
    let bottom = 0;
    for (const selector of ['.objective-card', '.player-card']) {
      const el = document.querySelector(selector);
      if (!el) continue;
      const style = getComputedStyle(el);
      if (style.display === 'none' || style.visibility === 'hidden') continue;
      bottom = Math.max(bottom, el.getBoundingClientRect().bottom);
    }
    if (bottom > 0) top = Math.max(bottom + 8, top);
    bar.style.top = `${Math.round(top)}px`;
    document.documentElement.style.setProperty('--boss-toast-top', `${Math.round(top + bar.offsetHeight + 8)}px`);
  }

  updateBossBar() {
    const bar = this.el.bossBar;
    if (!bar) return;
    const boss = GAME.monsterSystem && GAME.monsterSystem.list.find((m) => m.isSlasher && !m.dead);
    const player = GAME.player;
    const dist = player && boss ? boss.group.position.distanceTo(player.position) : 999;
    const engaged = !!boss && (boss.state === 'chase' || boss.state === 'search' || dist < 42);
    this.setToggle(bar, 'hidden', 'hidden', !engaged);
    if (engaged !== this._bossEngaged) {
      this._bossEngaged = engaged;
      document.body.classList.toggle('boss-active', engaged);
      if (engaged) this.positionBossBar();
    }
    if (!engaged) return;
    const ratio = clamp(boss.health / boss.maxHealth, 0, 1);
    this.setWidth(this.el.bossFill, ratio);
    if (this.el.bossHp) this.setText(this.el.bossHp, String(Math.max(0, Math.ceil(boss.health))));
  }

  showDamageNumber(worldPos, amount, options = {}) {
    const container = this.el.damageNumbers;
    const camera = GAME.camera;
    if (!container || !camera || !worldPos) return;
    const projected = this._dmgVec.copy(worldPos).project(camera);
    if (projected.z < -1 || projected.z > 1) return;
    const x = (projected.x * 0.5 + 0.5) * window.innerWidth;
    const y = (-projected.y * 0.5 + 0.5) * window.innerHeight;
    if (x < -40 || y < -40 || x > window.innerWidth + 40 || y > window.innerHeight + 40) return;

    while (container.childElementCount > 18) container.removeChild(container.firstChild);

    const el = document.createElement('span');
    el.className = `dmg-num${options.headshot ? ' head' : ''}${options.kill ? ' kill' : ''}`;
    const value = Math.max(1, Math.round(amount));
    el.textContent = options.kill ? `${value} ✕` : options.headshot ? `${value}!` : String(value);
    el.style.left = `${x.toFixed(1)}px`;
    el.style.top = `${y.toFixed(1)}px`;
    el.style.setProperty('--dx', `${(rand(-16, 16)).toFixed(0)}px`);
    container.appendChild(el);
    setTimeout(() => el.remove(), 900);
  }

  showHitmarker(kill = false) {
    const el = this.el.hitmarker;
    if (!el) return;
    clearTimeout(this._hitTimer);
    el.classList.remove('show', 'kill');
    void el.offsetWidth;
    el.classList.add('show');
    if (kill) el.classList.add('kill');
    this._hitTimer = setTimeout(() => el.classList.remove('show', 'kill'), 260);
  }

  updateCrosshair(spread = 0, aiming = false) {
    if (this.el.hud && aiming !== this._aiming) {
      this._aiming = aiming;
      this.el.hud.classList.toggle('aiming', !!aiming);
    }
    if (this.el.crosshair) {
      const px = clamp(9 + spread * 155 - (aiming ? 4 : 0), 4, 22);
      const rounded = Math.round(px * 2) / 2;
      if (rounded !== this._spreadPx) {
        this._spreadPx = rounded;
        this.el.crosshair.style.setProperty('--spread', `${rounded}px`);
      }
    }
  }

  showSwitchFlash(key) {
    const el = this.el.switchFlash;
    if (!el) return;
    clearTimeout(this._switchTimer);
    el.classList.remove('play', 'female');
    if (key === 'female') el.classList.add('female');
    void el.offsetWidth;
    el.classList.add('play');
    this._switchTimer = setTimeout(() => el.classList.remove('play', 'female'), 780);
  }
}
