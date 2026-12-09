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
    this.station = null;
    this.question = null;
    this.answerButtons = [];
    this.answered = false;
    this.duration = 24;
    this.deadline = 0;
    this.closeTimer = 0;
    this.startedAt = 0;

    this.kindNames = {
      main: 'قفل بيانات هولوجرامي',
      ammo: 'قفل مخزن إمداد',
      trap: 'منصة تعطيل فخ',
      escape: 'قفل منارة الطرد'
    };

    window.addEventListener('keydown', (e) => {
      if (state.phase !== 'quiz' || this.answered) return;
      if (e.code >= 'Digit1' && e.code <= 'Digit4') {
        e.preventDefault();
        const idx = Number(e.code.slice(-1)) - 1;
        this.answer(idx);
      }
    });
  }

  open(station) {
    if (state.phase !== 'playing' || !station || station.solved) return;
    this.station = station;
    this.question = nextQuestion(state.subject, state.grade);
    this.answered = false;
    this.startedAt = performance.now();
    const timeBonus = state.grade >= 10 ? 0 : state.grade >= 7 ? 2 : 4;
    this.duration = (state.subject === 'mixed' ? 28 : 24) + timeBonus;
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
    this.questionEl.textContent = this.question.question;
    this.comboEl.textContent = `التتابع: ×${state.streak}`;
    this.feedback.className = 'quiz-feedback hidden';
    this.feedbackTitle.textContent = '';
    this.feedbackBody.textContent = '';
    this.answersEl.innerHTML = '';
    this.answerButtons = [];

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
    if (state.phase !== 'quiz' || this.answered) return;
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

    let gained = 0;
    if (success) {
      const base = state.subject === 'mixed' ? 165 : 115;
      const streakBonus = Math.min(120, state.streak * 15);
      gained = base + streakBonus;
      state.points += gained;
      state.streak++;
      state.bestStreak = Math.max(state.bestStreak, state.streak);
      state.questionsCorrect++;
      if (GAME.audio) GAME.audio.correct();
      this.feedback.className = 'quiz-feedback success';
      this.feedbackTitle.textContent = `تم فك القفل — +${gained} نقطة${streakBonus ? ` (تتابع +${streakBonus})` : ''}`;
      this.feedbackBody.textContent = this.question.explain;
      if (GAME.stationSystem && this.station) {
        GAME.stationSystem.solve(this.station);
      }
      if (GAME.hud) GAME.hud.flashHeal();
    } else {
      state.streak = 0;
      state.questionsWrong++;
      if (GAME.audio) {
        GAME.audio.wrong();
        GAME.audio.alarm();
      }
      this.feedback.className = 'quiz-feedback wrong';
      this.feedbackTitle.textContent = timeout
        ? 'انتهى وقت فك التشفير — إنذار مرسل'
        : 'إجابة خاطئة — إنذار مرسل إلى الظلام';
      this.feedbackBody.textContent = `الإجابة الصحيحة: ${this.question.correctText}. ${this.question.explain}`;
      if (GAME.stationSystem && this.station) GAME.stationSystem.fail(this.station);
      if (GAME.monsterSystem && GAME.player) {
        const p = GAME.player.position;
        GAME.monsterSystem.alertAt(new THREE.Vector3(p.x, 0, p.z), 58, true);
      }
      if (GAME.hud) GAME.hud.flashDamage();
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
