/* =========================================================================
   نظام الألغاز الهولوجرامية — سؤال، مؤقت، مكافآت، إنذار الكائنات
   ========================================================================= */

class QuizSystem {
  constructor() {
    this.overlay = $('quiz-overlay');
    this.questionEl = $('quiz-question');
    this.answersEl = $('quiz-answers');
    this.subjectEl = $('quiz-subject');
    this.gradeEl = $('quiz-grade');
    this.stationKindEl = $('quiz-station-kind');
    this.stationLabelEl = $('quiz-station-label');
    this.timerText = $('quiz-timer-text');
    this.timerRing = $('quiz-timer-ring');
    this.timerBox = document.querySelector('.quiz-timer');
    this.feedback = $('quiz-feedback');
    this.feedbackTitle = $('feedback-title');
    this.feedbackBody = $('feedback-body');
    this.comboEl = $('quiz-combo');
    this.outcomeEl = $('quiz-outcome');
    this.contextEl = $('quiz-context');
    this.hintBtn = $('quiz-hint-btn');
    this.hintEl = $('quiz-hint');
    this.warningTextEl = $('quiz-warning-text');
    this.taskEl = $('quiz-task');
    this.taskTitleEl = $('quiz-task-title');
    this.taskProgressEl = $('quiz-task-progress');
    this.taskPromptEl = $('quiz-task-prompt');
    this.taskItemsEl = $('quiz-task-items');
    this.taskChainEl = $('quiz-task-chain');
    this.task = null;
    this.taskPlaced = [];
    this.taskAttempts = 0;
    this.station = null;
    this.question = null;
    this.answerButtons = [];
    this.answered = false;
    this.duration = 24;
    this.deadline = 0;
    this.closeTimer = 0;
    this.startedAt = 0;
    this.context = null;
    this.mode = 'station';
    this.hintUsed = false;

    this.kindNames = {
      main: 'قفل بيانات هولوجرامي',
      ammo: 'قفل مخزن إمداد',
      trap: 'منصة تعطيل فخ',
      escape: 'قفل منارة الطرد',
      chapter: 'ختم فصل — تطبيق تعليمي'
    };

    if (this.hintBtn) this.hintBtn.addEventListener('click', () => this.revealHint());

    window.addEventListener('keydown', (e) => {
      if (state.phase !== 'quiz' || this.answered) return;
      if (e.code >= 'Digit1' && e.code <= 'Digit4') {
        e.preventDefault();
        const idx = Number(e.code.slice(-1)) - 1;
        this.answer(idx);
      }
    });
  }

  buildAdaptiveQuestion() {
    if (state.subject === 'mixed' && typeof learningState !== 'undefined' && learningState.focusSubject && chance(0.65)) {
      return nextQuestion(learningState.focusSubject, state.grade);
    }
    return nextQuestion(state.subject, state.grade);
  }

  buildQuestion(station, options = {}) {
    if (options.chapterId || (station && station.kind === 'chapter')) {
      const chapterId = options.chapterId || station.chapterId;
      const built = chapterChallengeQuestion(chapterId);
      if (built) return built;
    }
    if (station && station.kind === 'main') {
      let preferred = state.subject;
      if (preferred === 'mixed') {
        const sequence = ['math', 'physics', 'chemistry', 'biology', 'programming'];
        preferred = sequence[(Math.max(1, station.index || 1) - 1) % sequence.length];
      }
      const applied = nextAppliedQuestion(preferred);
      if (applied) return applied;
    }
    return this.buildAdaptiveQuestion();
  }

  openChapterSeal(chapterId, site) {
    const def = CHAPTER_LEARNING[chapterId];
    if (!def || def.reflectionOnly || state.phase !== 'playing') return false;
    const pseudo = {
      kind: 'chapter',
      chapterId,
      label: site ? site.name : 'الفصل',
      group: site ? site.artifact : null
    };
    const task = typeof chapterHandsOnTask === 'function' ? chapterHandsOnTask(chapterId) : null;
    this.open(pseudo, {
      mode: 'chapter',
      chapterId,
      subject: def.subject,
      question: task ? null : chapterChallengeQuestion(chapterId),
      task,
      outcome: def.outcome,
      skill: def.skill,
      context: def.story,
      hint: task ? task.hint : def.hint,
      onSuccess: () => {
        if (GAME.chapters) GAME.chapters.completeSeal(chapterId);
      }
    });
    return state.phase === 'quiz';
  }

  buildTaskQuestionText(task) {
    return task.type === 'order'
      ? 'اضغط البطاقات بالترتيب الصحيح لإنجاز المهمة.'
      : task.prompt;
  }

  renderTask(task) {
    if (!this.taskEl) return;
    this.task = task;
    this.taskPlaced = [];
    this.taskAttempts = 0;
    this.taskEl.classList.remove('hidden');
    this.taskTitleEl.textContent = task.title;
    this.taskPromptEl.textContent = task.prompt;
    this.renderTaskChain();
    this.taskItemsEl.innerHTML = '';
    if (task.type === 'order') {
      this.taskProgressEl.textContent = `الخطوة القادمة: ${this.taskPlaced.length + 1} / ${task.order.length}`;
      for (const item of task.items) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'task-chip';
        btn.textContent = item.text;
        btn.dataset.id = item.id;
        btn.addEventListener('click', () => this.pickTaskItem(btn, item));
        this.taskItemsEl.appendChild(btn);
      }
    } else {
      this.taskProgressEl.textContent = 'اختيار واحد';
      for (const opt of task.options) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'task-chip';
        btn.textContent = opt.text;
        btn.dataset.id = opt.id;
        btn.addEventListener('click', () => this.pickTaskOption(btn, opt));
        this.taskItemsEl.appendChild(btn);
      }
    }
    if (GAME.audio) GAME.audio.uiClick();
  }

  renderTaskChain() {
    if (!this.taskChainEl || !this.task) return;
    this.taskChainEl.innerHTML = '';
    if (this.task.type !== 'order') return;
    this.task.order.forEach((id, i) => {
      if (i > 0) {
        const arrow = document.createElement('span');
        arrow.className = 'chain-arrow';
        arrow.textContent = '←';
        this.taskChainEl.appendChild(arrow);
      }
      const step = document.createElement('span');
      step.className = 'chain-step';
      const placedItem = this.task.items.find((it) => it.id === this.taskPlaced[i]);
      step.textContent = placedItem ? placedItem.text.split(' ')[0] + '…' : `${i + 1}. …`;
      this.taskChainEl.appendChild(step);
    });
  }

  pickTaskItem(btn, item) {
    if (this.answered || !this.task || this.task.type !== 'order') return;
    this.taskAttempts++;
    const expected = this.task.order[this.taskPlaced.length];
    if (item.id === expected) {
      this.taskPlaced.push(item.id);
      btn.classList.add('placed');
      btn.disabled = true;
      if (GAME.audio) GAME.audio.pickup();
      this.taskProgressEl.textContent = `الخطوة القادمة: ${this.taskPlaced.length + 1} / ${this.task.order.length}`;
      this.renderTaskChain();
      if (this.taskPlaced.length === this.task.order.length) {
        this.finishTask(true);
      }
    } else {
      btn.classList.add('wrong');
      if (GAME.audio) GAME.audio.wrong();
      setTimeout(() => btn.classList.remove('wrong'), 420);
      if (this.taskAttempts >= 2 && this.taskPlaced.length >= 1) this.revealHint();
    }
  }

  pickTaskOption(btn, opt) {
    if (this.answered || !this.task || this.task.type !== 'pick') return;
    this.taskAttempts++;
    const success = opt.id === this.task.correct;
    btn.classList.add(success ? 'correct' : 'wrong');
    if (!success) {
      if (GAME.audio) GAME.audio.wrong();
      setTimeout(() => btn.classList.remove('wrong'), 500);
      return;
    }
    [...this.taskItemsEl.children].forEach((el) => { el.disabled = true; });
    if (GAME.audio) GAME.audio.pickup();
    this.finishTask(true);
  }

  finishTask(success) {
    if (this.answered || !this.task) return;
    this.answered = true;
    const task = this.task;
    const timeUsed = Math.max(0, (performance.now() - this.startedAt) / 1000);
    const learnRecord = typeof recordLearningAttempt === 'function'
      ? recordLearningAttempt({
          subject: task.subject,
          skill: task.skill,
          correct: success,
          hintUsed: this.hintUsed,
          source: 'hands-on',
          label: this.station ? this.station.label : '',
          timeUsed,
          chapterId: task.chapterId
        })
      : null;
    const skillLine = learnRecord
      ? `\nالمهارة: ${learnRecord.skill} (${learnRecord.levelLabel})${learnRecord.masteredNow ? ' — أحسنت، وصلت إلى مستوى الإتقان' : ''}`
      : '';
    state.streak++;
    state.bestStreak = Math.max(state.bestStreak, state.streak);
    state.questionsCorrect++;
    if (GAME.audio) GAME.audio.correct();
    this.feedback.className = 'quiz-feedback success';
    this.feedbackTitle.textContent = `أنجزت المهمة العملية — فُتح ختم ${this.station.label}`;
    this.feedbackBody.textContent = `${task.explain}${skillLine}`;
    if (this.context && typeof this.context.onSuccess === 'function') this.context.onSuccess();
    if (GAME.hud) GAME.hud.flashHeal();
    this.comboEl.textContent = `التتابع: ×${state.streak}`;
    if (GAME.hud) GAME.hud.refreshCharacterUI();
    clearTimeout(this.closeTimer);
    this.closeTimer = setTimeout(() => this.close(), 2600);
  }

  revealHint() {
    if (this.answered || (!this.question && !this.task) || this.hintUsed) return;
    this.hintUsed = true;
    const hint = (this.task && this.task.hint) || (this.question && (this.question.hint || this.question.mistakeHint)) || trackForSubject(this.question.subject).mistakeHint;
    if (this.hintEl) {
      this.hintEl.textContent = `تلميح: ${hint}`;
      this.hintEl.classList.remove('hidden');
    }
    if (this.hintBtn) {
      this.hintBtn.disabled = true;
      this.hintBtn.textContent = typeof t === 'function' ? t('hintDone') : 'تم عرض التلميح';
    }
    if (GAME.audio) GAME.audio.uiClick();
  }

  open(station, options = {}) {
    if (state.phase !== 'playing' || !station || station.solved) return;
    this.station = station;
    this.context = options || {};
    this.mode = this.context.mode || (station.kind === 'chapter' ? 'chapter' : 'station');
    this.task = this.context.task || null;
    this.question = this.context.question || (this.task ? {
      subject: this.task.subject,
      subjectName: this.task.subjectName,
      skill: this.task.skill,
      outcome: this.task.outcome,
      hint: this.task.hint,
      context: this.task.context,
      story: this.task.context,
      mistakeHint: this.task.mistakeHint,
      applied: true,
      question: this.buildTaskQuestionText(this.task),
      choices: [],
      answer: -1,
      correctText: '',
      explain: this.task.explain
    } : this.buildQuestion(station, this.context));
    this.answered = false;
    this.hintUsed = false;
    this.startedAt = performance.now();
    const timeBonus = state.grade >= 10 ? 0 : state.grade >= 7 ? 2 : 4;
    let duration = (state.subject === 'mixed' ? 28 : 24) + timeBonus;
    if (this.question && this.question.applied) duration += 8;
    if (this.mode === 'chapter') duration = 75 + timeBonus;
    if (SETTINGS.calmMode) duration = Math.round(duration * 1.5);
    this.duration = clamp(duration, 10, 110);
    this.deadline = this.startedAt + this.duration * 1000;
    state.phase = 'quiz';

    if (GAME.player) GAME.player.releaseLockForUI();
    if (GAME.audio) GAME.audio.uiClick();

    const subj = SUBJECT_META[this.question.subject] || SUBJECT_META.mixed;
    this.subjectEl.textContent = this.question.subjectName;
    this.subjectEl.style.color = subj.color;
    this.subjectEl.style.borderColor = `${subj.color}55`;
    if (this.gradeEl) this.gradeEl.textContent = stageForGrade(state.grade).label;
    this.stationKindEl.textContent = this.kindNames[station.kind] || 'قفل هولوجرامي';
    this.stationLabelEl.textContent = station.label;
    if (this.outcomeEl) {
      const outcome = this.question.outcome || (this.context && this.context.outcome) || trackForSubject(this.question.subject).outcome;
      this.outcomeEl.textContent = `مهارة اليوم: ${this.question.skill || (this.context && this.context.skill) || ''} — ${outcome}`;
    }
    if (this.contextEl) {
      const contextText = this.question.context || this.question.story || (this.context && this.context.context) || '';
      this.contextEl.textContent = contextText;
      this.contextEl.classList.toggle('hidden', !contextText);
    }
    if (this.hintEl) {
      this.hintEl.textContent = '';
      this.hintEl.classList.add('hidden');
    }
    if (this.hintBtn) {
      this.hintBtn.disabled = false;
      this.hintBtn.textContent = typeof t === 'function' ? t('hint') : 'عرض تلميح';
    }
    if (this.warningTextEl) {
      this.warningTextEl.textContent = this.mode === 'chapter'
        ? 'تحدٍّ تطبيقي للختم: راجع الشرح بعد الإجابة ويمكنك المحاولة مجدداً بلا إنذار وحشي.'
        : SETTINGS.calmMode
          ? 'وضع التهدئة مفعّل: وقت أطول للتفكير، ولا إنذار يجذب الكائنات عند الخطأ.'
          : 'الإجابة الخاطئة تُطلق إنذاراً صوتياً يجذب الكائنات القريبة. الاختبار الشامل يمنح مكافآت مضاعفة.';
    }
    this.questionEl.textContent = this.question.question;
    this.comboEl.textContent = `التتابع: ×${state.streak}`;
    this.feedback.className = 'quiz-feedback hidden';
    this.feedbackTitle.textContent = '';
    this.feedbackBody.textContent = '';
    this.answersEl.innerHTML = '';
    this.answerButtons = [];
    if (this.task) {
      this.renderTask(this.task);
    } else if (this.taskEl) {
      this.taskEl.classList.add('hidden');
      this.task = null;
    }

    for (let i = 0; i < this.question.choices.length; i++) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'answer-btn';
      const key = document.createElement('span');
      key.className = 'ans-key';
      key.textContent = String(i + 1);
      const txt = document.createElement('span');
      txt.className = 'ans-text';
      txt.textContent = this.question.choices[i];
      btn.appendChild(key);
      btn.appendChild(txt);
      btn.addEventListener('click', () => this.answer(i));
      this.answersEl.appendChild(btn);
      this.answerButtons.push(btn);
    }

    this.timerBox.classList.remove('danger');
    this.timerText.textContent = String(Math.ceil(this.duration));
    this.timerRing.style.strokeDashoffset = '0';
    this.overlay.classList.remove('hidden');
  }

  tick() {
    if (state.phase !== 'quiz' || this.answered || this.task) return;
    const now = performance.now();
    const remMs = this.deadline - now;
    const remaining = Math.max(0, remMs / 1000);
    this.timerText.textContent = String(Math.ceil(remaining));
    const frac = clamp(remaining / this.duration, 0, 1);
    this.timerRing.style.strokeDashoffset = String(113.1 * (1 - frac));
    this.timerBox.classList.toggle('danger', remaining <= 7);
    if (remMs <= 0) this.answer(-1, true);
  }

  answer(index, timeout = false) {
    if (this.answered || state.phase !== 'quiz') return;
    this.answered = true;
    const correctIndex = this.question.answer;
    const success = index === correctIndex;

    this.answerButtons.forEach((btn, i) => {
      btn.disabled = true;
      if (i === correctIndex) btn.classList.add('correct');
      else if (i === index) btn.classList.add('wrong');
      else btn.classList.add('dim');
    });

    const forgiving = this.mode === 'chapter' || !!SETTINGS.calmMode;
    const timeUsed = Math.max(0, (performance.now() - this.startedAt) / 1000);
    const learnRecord = typeof recordLearningAttempt === 'function'
      ? recordLearningAttempt({
          subject: this.question.subject,
          skill: this.question.skill,
          correct: success,
          hintUsed: this.hintUsed,
          source: this.mode,
          label: this.station ? this.station.label : '',
          timeUsed,
          chapterId: this.context && this.context.chapterId
        })
      : null;
    const skillLine = learnRecord
      ? `\nالمهارة: ${learnRecord.skill} (${learnRecord.levelLabel})${learnRecord.masteredNow ? ' — أحسنت، وصلت إلى مستوى الإتقان' : ''}`
      : '';
    const mistakeLine = this.question.mistakeHint || trackForSubject(this.question.subject).mistakeHint;

    let gained = 0;
    if (success) {
      const streakBonus = Math.min(120, state.streak * 15);
      gained = this.mode === 'chapter' ? 0 : (state.subject === 'mixed' ? 165 : 115) + streakBonus;
      state.points += gained;
      state.streak++;
      state.bestStreak = Math.max(state.bestStreak, state.streak);
      state.questionsCorrect++;
      if (GAME.audio) GAME.audio.correct();
      this.feedback.className = 'quiz-feedback success';
      this.feedbackTitle.textContent = this.mode === 'chapter'
        ? `تم تطبيق المهارة — فُتح ختم ${this.station.label}`
        : `تم فك القفل — +${gained} نقطة${streakBonus ? ` (تتابع +${streakBonus})` : ''}`;
      this.feedbackBody.textContent = `${this.question.explain}${skillLine}`;
      if (this.context && typeof this.context.onSuccess === 'function') {
        this.context.onSuccess();
      } else if (GAME.stationSystem && this.station) {
        GAME.stationSystem.solve(this.station);
      }
      if (GAME.hud) GAME.hud.flashHeal();
    } else {
      state.streak = 0;
      state.questionsWrong++;
      if (GAME.audio) {
        GAME.audio.wrong();
        if (!forgiving) GAME.audio.alarm();
      }
      this.feedback.className = 'quiz-feedback wrong';
      this.feedbackTitle.textContent = forgiving
        ? (timeout ? 'انتهى الوقت — راجع الشرح وحاول مجدداً' : 'ليست الإجابة بعد — راجع الشرح وحاول مجدداً')
        : (timeout ? 'انتهى وقت فك التشفير — إنذار مرسل' : 'إجابة خاطئة — إنذار مرسل إلى الظلام');
      this.feedbackBody.textContent = `الإجابة الصحيحة: ${this.question.correctText}. ${this.question.explain}\nتنبيه تعليمي: ${mistakeLine}${skillLine}`;
      if (!forgiving) {
        if (GAME.stationSystem && this.station) GAME.stationSystem.fail(this.station);
        if (GAME.monsterSystem && GAME.player) {
          const p = GAME.player.position;
          GAME.monsterSystem.alertAt(new THREE.Vector3(p.x, 0, p.z), 58, true);
        }
        if (GAME.hud) GAME.hud.flashDamage();
      }
    }

    this.comboEl.textContent = `التتابع: ×${state.streak}`;
    if (GAME.hud) GAME.hud.refreshCharacterUI();

    const delay = success ? 2100 : 3100;
    clearTimeout(this.closeTimer);
    this.closeTimer = setTimeout(() => this.close(), delay);
  }

  close() {
    if (state.phase !== 'quiz') return;
    this.overlay.classList.add('hidden');
    state.phase = 'playing';
    this.station = null;
    this.question = null;
    this.context = null;
    this.mode = 'station';
    this.hintUsed = false;
    this.task = null;
    this.taskPlaced = [];
    if (this.taskEl) this.taskEl.classList.add('hidden');
    if (GAME.player) {
      GAME.player.suppressPauseUnlock = false;
      if (document.pointerLockElement) {
        /* التصويب ما زال مقفلاً */
      } else if (GAME.hud) {
        GAME.hud.showLockHint();
      }
    }
    if (GAME.hud) GAME.hud.refreshCharacterUI();
  }
}
