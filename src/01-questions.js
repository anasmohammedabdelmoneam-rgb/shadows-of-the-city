/* =========================================================================
   منطق بنوك الأسئلة المتدرجة — المرحلة المتوسطة (الصفوف 7–9)
   كل سؤال: q = النص، choices = الخيارات، answer = فهرس الإجابة الصحيحة قبل الخلط
   ========================================================================= */

/* بنك الأسئلة الموحّد أُزيل — الأسئلة تأتي من GRADE_QUESTION_BANK للصفوف 7–9 فقط. */

/* =========================================================================
   بنوك الأسئلة المتدرجة — تُسجَّل المرحلة المتوسطة من 01b (الصفوف 7–9)
   الشكل: GRADE_QUESTION_BANK[grade][subject] = [ { q, choices, answer, explain } ]
   ========================================================================= */
const GRADE_QUESTION_BANK = {};

/* اختصار لإنشاء سؤال: الإجابة الصحيحة توضع أولاً ثم تُخلط عند العرض */
const QI = (text, choices, explain) => ({ q: text, choices, answer: 0, explain });

function registerGradeQuestions(grade, entries) {
  const g = Math.round(Number(grade));
  if (!Number.isFinite(g) || !MIDDLE_GRADES.includes(g) || !entries) return;
  if (!GRADE_QUESTION_BANK[g]) GRADE_QUESTION_BANK[g] = {};
  for (const [subject, questions] of Object.entries(entries)) {
    if (!SUBJECT_META[subject] || subject === 'mixed' || !Array.isArray(questions)) continue;
    const valid = questions.filter((item) => item && Array.isArray(item.choices) && item.choices.length >= 2 && typeof item.q === 'string');
    if (valid.length) GRADE_QUESTION_BANK[g][subject] = valid;
  }
}

/* حالة الاختيار — منع التكرار ضمن الجلسة */
const usedGradeQuestions = new Set();
let mixedPool = [];
let mixedPoolGrade = 0;

function resetQuestionState() {
  usedGradeQuestions.clear();
  mixedPool = [];
  mixedPoolGrade = 0;
}

function gradeQuestions(grade, subject) {
  const bank = GRADE_QUESTION_BANK[grade];
  const pool = bank && bank[subject];
  return Array.isArray(pool) && pool.length ? pool : null;
}

function questionUsageKey(grade, subject, index) {
  return `${grade}:${subject}:${index}`;
}

function pickUnusedIndex(grade, subject) {
  const pool = gradeQuestions(grade, subject);
  if (!pool) return -1;
  const free = [];
  for (let i = 0; i < pool.length; i++) {
    if (!usedGradeQuestions.has(questionUsageKey(grade, subject, i))) free.push(i);
  }
  if (!free.length) return -1;
  const index = free[Math.floor(Math.random() * free.length)];
  usedGradeQuestions.add(questionUsageKey(grade, subject, index));
  return index;
}

function nearbyGrades(grade) {
  const current = clampGrade(grade);
  return MIDDLE_GRADES.filter((g) => g !== current);
}

function clearSubjectUsage(subject) {
  for (const key of Array.from(usedGradeQuestions)) {
    if (key.split(':')[1] === subject) usedGradeQuestions.delete(key);
  }
}

function availableSubjects(grade) {
  const bank = GRADE_QUESTION_BANK[grade];
  if (!bank) return [];
  return Object.keys(bank).filter((key) => SUBJECT_META[key] && key !== 'mixed' && bank[key] && bank[key].length);
}

function buildQuestionFrom(subjectKey, source) {
  const correctText = source.choices[source.answer];
  const shuffled = shuffle(source.choices.map((text, i) => ({ text, correct: i === source.answer })));
  const newCorrect = shuffled.findIndex((entry) => entry.correct);
  const track = typeof trackForSubject === 'function' ? trackForSubject(subjectKey) : null;
  return {
    subject: subjectKey,
    subjectName: SUBJECT_META[subjectKey].name,
    skill: source.skill || (track && track.skills && track.skills[0]) || 'مهارة عامة',
    outcome: source.outcome || (track && track.outcome) || '',
    hint: source.hint || (track && track.mistakeHint) || '',
    context: source.context || source.story || '',
    story: source.story || source.context || '',
    mistakeHint: source.mistakeHint || (track && track.mistakeHint) || '',
    applied: !!source.applied,
    question: source.q,
    choices: shuffled.map((entry) => entry.text),
    answer: newCorrect,
    correctText,
    explain: source.explain
  };
}

function legacyFallbackQuestion(subjectKey) {
  const key = SUBJECT_META[subjectKey] && subjectKey !== 'mixed' ? subjectKey : 'math';
  for (const g of MIDDLE_GRADES) {
    const pool = gradeQuestions(g, key) || gradeQuestions(g, 'math');
    if (!pool) continue;
    const actual = gradeQuestions(g, key) ? key : 'math';
    return buildQuestionFrom(actual, pool[Math.floor(Math.random() * pool.length)]);
  }
  return buildQuestionFrom('math', {
    q: 'ما ناتج 7 + 8 ؟',
    choices: ['15', '14', '16', '13'],
    answer: 0,
    explain: '7 + 8 = 15.'
  });
}

function buildMixedPool(grade) {
  mixedPool = [];
  mixedPoolGrade = grade;
  for (const g of [grade, ...nearbyGrades(grade)]) {
    const subjects = availableSubjects(g);
    if (!subjects.length) continue;
    for (const subject of subjects) {
      const pool = GRADE_QUESTION_BANK[g][subject];
      for (let i = 0; i < pool.length; i++) mixedPool.push([g, subject, i]);
    }
  }
  mixedPool = shuffle(mixedPool);
}

function nextQuestion(subjectKey, grade) {
  const gradeNum = clampGrade(grade);
  let subject = subjectKey;
  if (subject !== 'mixed' && !SUBJECT_META[subject]) subject = 'math';

  if (subject === 'mixed') {
    if (!mixedPool.length || mixedPoolGrade !== gradeNum) buildMixedPool(gradeNum);
    if (mixedPool.length) {
      const [g, key, index] = mixedPool.pop();
      const pool = GRADE_QUESTION_BANK[g] && GRADE_QUESTION_BANK[g][key];
      if (pool && pool[index]) return buildQuestionFrom(key, pool[index]);
    }
    return legacyFallbackQuestion('mixed');
  }

  for (const g of [gradeNum, ...nearbyGrades(gradeNum)]) {
    const index = pickUnusedIndex(g, subject);
    if (index >= 0) return buildQuestionFrom(subject, GRADE_QUESTION_BANK[g][subject][index]);
  }

  clearSubjectUsage(subject);
  const index = pickUnusedIndex(gradeNum, subject);
  if (index >= 0) return buildQuestionFrom(subject, GRADE_QUESTION_BANK[gradeNum][subject][index]);

  for (const g of MIDDLE_GRADES) {
    const pool = gradeQuestions(g, subject);
    if (pool) return buildQuestionFrom(subject, pool[Math.floor(Math.random() * pool.length)]);
  }

  return legacyFallbackQuestion(subject);
}

GAME.nextQuestion = nextQuestion;
GAME.questionBank = GRADE_QUESTION_BANK;
GAME.resetQuestionState = resetQuestionState;
