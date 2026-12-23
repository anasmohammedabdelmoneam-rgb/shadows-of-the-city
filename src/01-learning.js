/* =========================================================================
   نظام التعلم — نواتج واضحة، تحديات تطبيقية مرتبطة بالقصة، وتتبّع إتقان
   الرياضيات هي لغة القياس والملاحة في المدينة، وبقية المواد تُطبَّق
   داخل مهام الفصول والمحطات بدل أن تكون أسئلة منفصلة عن اللعب.
   ========================================================================= */

const LEARNING_TRACKS = {
  math: {
    name: 'الرياضيات',
    outcome: 'يحسب الطالب المسافة والنسبة والاحتمال، ويستخدم الإحداثيات والزوايا لاتخاذ قرار ملاحي آمن.',
    skills: ['قراءة الإحداثيات والمسافة', 'النسب والنسب المئوية', 'الاحتمال والزوايا'],
    storyUse: 'الخريطة التكتيكية، حساب الذخيرة والتحمّل، وتخطيط زاوية التصويب الآمنة.',
    mistakeHint: 'راجع الوحدة والإشارة وخطوات الحساب قبل اختيار الناتج.'
  },
  physics: {
    name: 'الفيزياء',
    outcome: 'يربط الطالب القوة والطاقة والموجات والكهرباء بسلوك الأجهزة والمخاطر في المدينة.',
    skills: ['القوى والحركة', 'تحوّلات الطاقة', 'الكهرباء والموجات'],
    storyUse: 'الكشاف التكتيكي، الفخاخ الكهربائية، وانتقال الصوت الذي يجذب الكائنات.',
    mistakeHint: 'اسأل: ما نوع الطاقة أو القوة المؤثرة هنا، وما وحدتها؟'
  },
  chemistry: {
    name: 'الكيمياء',
    outcome: 'يميّز الطالب العناصر والمركبات والتفاعلات وطرق فصل المواد وتطبيقها على رموز المختبر.',
    skills: ['العناصر والمركبات', 'التفاعلات والتعادل', 'الفصل والتركيز'],
    storyUse: 'أرشيف المستشفى ورموز المواد التي تحدد مسار الطاقة والدواء.',
    mistakeHint: 'فرّق بين المادة النقية والخليط، وبين ناتج التفاعل والمتفاعلات.'
  },
  biology: {
    name: 'الأحياء',
    outcome: 'يفسّر الطالب بنية الخلية ووظائف الأجهزة والعلاقات البيئية باستخدام أدلة قصصية.',
    skills: ['بنية الخلية ووظيفتها', 'أجهزة الجسم والهرمونات', 'البيئة والعلاقات الحيوية'],
    storyUse: 'المستشفى والحديقة: قراءة حالة الخلية والكائن قبل التدخل.',
    mistakeHint: 'اربط كل تركيب بوظيفته بدل حفظ الاسم وحده.'
  },
  history: {
    name: 'التاريخ',
    outcome: 'يرتّب الطالب الأحداث زمنياً ويفسّر أثر الشخصيات والحضارات في تشكيل المكان.',
    skills: ['التسلسل الزمني', 'الشخصيات والأحداث', 'الأثر الحضاري'],
    storyUse: 'أرشيف المبنى الإداري والمدرسة يكشف تاريخ الأحياء والأقفال.',
    mistakeHint: 'ضع الحدث على خط زمني: قبل ماذا؟ وبعد ماذا؟'
  },
  english: {
    name: 'الإنجليزية',
    outcome: 'يفهم الطالب عبارات التوجيه والتراكيب الأساسية ويستخدمها لقراءة اللافتات والرموز.',
    skills: ['المفردات والفهم', 'القواعد الزمنية', 'التراكيب الشرطية'],
    storyUse: 'لافتات المدينة وتعليمات الأنظمة الهولوجرامية تظهر بالإنجليزية أحياناً.',
    mistakeHint: 'ابحث أولاً عن الكلمة المفتاحية ثم تحقق من زمن الفعل.'
  },
  programming: {
    name: 'البرمجة',
    outcome: 'يحلّل الطالب المشكلة إلى خطوات، ويستخدم التكرار والشروط والتحقق من الأخطاء.',
    skills: ['التحليل والخوارزميات', 'الحلقات والمتغيرات', 'معالجة الأخطاء'],
    storyUse: 'أنظمة الأرشيف والخريطة والفخاخ تعمل بخوارزميات يجب فهم مسارها.',
    mistakeHint: 'تتبّع الخطوات واحدة تلو الأخرى، وتحقق من الشرط قبل التنفيذ.'
  },
  networks: {
    name: 'الشبكات',
    outcome: 'يفهم الطالب نقل البيانات والعناوين والتوجيه وحماية الحسابات في شبكة المدينة.',
    skills: ['البروتوكولات', 'التوجيه والعناوين', 'الحماية الرقمية'],
    storyUse: 'شبكة المدينة توجه الإشارات بين المحطات، والإجابة الخاطئة ترسل إنذاراً.',
    mistakeHint: 'ميّز بين عنوان الجهاز ومسار البيانات وبروتوكول النقل.'
  },
  mixed: {
    name: 'الاختبار الشامل',
    outcome: 'يدمج الطالب الرياضيات بوصفها لغة القياس مع بقية المواد في مهام قصصية متنوعة.',
    skills: ['تكامل المواد', 'نقل التعلم لموقف جديد', 'التخطيط تحت الضغط'],
    storyUse: 'كل فصل يربط مهارة أساسية بمادة داعمة، والمحطات تدرب المادة المختارة.',
    mistakeHint: 'حدّد نوع المعلومة المطلوبة أولاً: قياس أم تفسير أم تسلسل أم مسار؟'
  }
};

const CHAPTER_LEARNING = {
  1: {
    subject: 'math',
    skill: 'قراءة الإحداثيات والمسافة',
    outcome: 'يستخدم الطالب شبكة الإحداثيات لحساب المسافة إلى الهدف واختيار أقصر مسار آمن.',
    story: 'ختم المبنى الإداري يفتح فقط عندما يحوّل اللاعب إحداثيات الحي إلى مسافة صحيحة.',
    hint: 'اطرح رقم الصف الحالي من رقم صف المنصة، ثم اضرب الناتج في قيمة المربع الواحد.',
    reflection: 'كيف ساعدتك الخريطة والإحداثيات على تقليل المسافة والخطر؟',
    q: 'تقع منصة الختم عند الصف 5 في شبكة الحي، وتقف أنت عند الصف 3 في العمود نفسه. إذا كان كل مربع يساوي 20 متراً، فكم تبعد المنصة عنك؟',
    choices: ['40 متراً', '20 متراً', '60 متراً', '100 متر'],
    explain: 'الفرق = 5 − 3 = مربعان، و2 × 20 = 40 متراً. لذلك تُقرأ الإحداثيات قبل التحرك.'
  },
  2: {
    subject: 'biology',
    skill: 'الانتشار والتركيز',
    outcome: 'يشرح الطالب انتقال الجزيئات من الأعلى تركيزاً إلى الأقل ويفسره في سياق طبي.',
    story: 'نظام المستشفى يرفض فتح الختم حتى يختار اللاعب آلية وصول الدواء الصحيحة إلى الخلية.',
    hint: 'الجزيئات تتحرك تلقائياً من المنطقة المزدحمة إلى المنطقة الأخف تركيزاً.',
    reflection: 'متى يكون الانتشار كافياً، ومتى تحتاج الخلية إلى طاقة إضافية؟',
    q: 'يجب أن يصل دواءٌ مُركّز إلى خلية مجاورة عبر الغشاء دون استهلاك طاقة من الخلية. ما العملية التي تصف انتقاله من الأعلى تركيزاً إلى الأقل؟',
    choices: ['الانتشار', 'البناء الضوئي', 'الانقسام المنصف', 'التخمر'],
    explain: 'الانتشار هو حركة الجزيئات من الأعلى تركيزاً إلى الأقل عبر الغشاء، ولا يحتاج طاقة في صورته البسيطة.'
  },
  3: {
    subject: 'physics',
    skill: 'تحوّلات الطاقة',
    outcome: 'يتتبّع الطالب تحوّل الطاقة الكيميائية في البطارية إلى ضوئية وحرارية في المصباح.',
    story: 'مولّد البيت المهجور لا يعمل حتى يحدد اللاعب مسار الطاقة من البطارية إلى المصباح والجهاز اللاسلكي.',
    hint: 'اسأل: أين توجد الطاقة في البداية، وإلى ماذا تتحول عند تشغيل المصباح؟',
    reflection: 'أين تتبدد الطاقة الحرارية؟ ولماذا لا تختفي الطاقة؟',
    q: 'يعمل مصباح الطوارئ في البيت المهجور ببطارية كيميائية. ما التحوّل الأصح للطاقة عند إضاءته؟',
    choices: ['كيميائية إلى ضوئية وحرارية', 'حركية إلى كيميائية', 'ضوئية إلى نووية', 'صوتية إلى كهربائية'],
    explain: 'تخزّن البطارية طاقة كيميائية، وعند التشغيل تتحول إلى ضوء وحرارة في المصباح.'
  },
  4: {
    subject: 'programming',
    skill: 'التحليل والخوارزميات',
    outcome: 'يبني الطالب خوارزمية مرتبة للوصول إلى هدف عبر خطوات قابلة للتحقق والتكرار.',
    story: 'أرشيف المدرسة يوجه اللاعب في ممرات مغلقة، وختم الفصل يطلب خوارزمية مسار صحيحة.',
    hint: 'الخوارزمية الصحيحة تبدأ بتحديد الهدف ثم تتحقق من كل خطوة قبل تنفيذها.',
    reflection: 'ما الذي سيحدث لو نفّذت الخطوات دون التحقق من الطريق المفتوح؟',
    q: 'أي تسلسل يمثل خوارزمية صحيحة للوصول إلى ختم أرشيف المدرسة عبر ممرات مغلقة جزئياً؟',
    choices: [
      'حدّد الهدف، تحقق من الطرق المفتوحة، امشِ الخطوة التالية، كرر حتى تصل',
      'اركض مباشرة وغيّر اتجاهك عند كل جدار',
      'جرّب كل باب عشوائياً حتى يفتح أحدها',
      'احفظ الخريطة في ذهنك دون التحقق من أي خطوة'
    ],
    explain: 'الخوارزمية الجيدة خطوات مرتبة وواضحة وقابلة للتكرار، مع تحقق مستمر من الشرط التالي.'
  },
  5: {
    subject: 'math',
    skill: 'الاحتمال والتخطيط',
    outcome: 'يوظّف الطالب المسافة والزوايا والاحتمال في خطة مواجهة آمنة.',
    story: 'في فيلا 13 يتحول التعلم إلى قرار لحظي: متى تقترب، وأين تقف، وكم تستهلك من التحمّل؟',
    hint: 'اجمع بين المسافة والزاوية ونقطة الهروب قبل الاشتباك.',
    reflection: 'اشرح قراراً واحداً اتخذته باستخدام المسافة أو الزاوية أو الاحتمال، وما أثره؟',
    reflectionOnly: true
  }
};

const APPLIED_QUESTIONS = {
  math: {
    skill: 'القسمة وحساب الكمية المتاحة',
    context: 'محطة البيانات تحسب الإمداد قبل فتح القفل.',
    hint: 'اقسم الكمية الكلية على حصة كل مخزن.',
    q: 'معك 90 طلقة احتياطية، وتحتاج إلى 30 طلقة لتجهيز كل مخزن إمداد. كم مخزناً يمكنك تجهيزه؟',
    choices: ['3 مخازن', '2 مخزنان', '4 مخازن', '9 مخازن'],
    explain: '90 ÷ 30 = 3، لذلك الرياضيات هنا قرار إدارة موارد لا عملية حسابية فقط.'
  },
  physics: {
    skill: 'الموجات والصوت',
    context: 'صرخة الكائن تنتقل عبر هواء المدينة وتصل إلى مسامعك.',
    hint: 'الصوت يحتاج وسطاً مادياً وينتقل على صورة تضاغط وتخلخل.',
    q: 'أي وصف أدق لانتقال صوت الكائن عبر الهواء الليلي؟',
    choices: ['موجة ميكانيكية طولية تحتاج وسطاً مادياً', 'موجة كهرومغناطيسية تنتقل في الفراغ', 'موجة ضوئية لا تحتاج وسطاً', 'انتقال جسيمات صلبة فقط'],
    explain: 'الصوت موجة ميكانيكية طولية، لذلك يضعف في الفراغ ويحتاج وسطاً مثل الهواء.'
  },
  chemistry: {
    skill: 'الفصل والتركيز',
    context: 'خزان المستشفى يحتوي ماءً مالحاً يلزم تنقيته لتشغيل نظام الختم.',
    hint: 'نفكر في اختلاف درجات الغليان بين المذيب والمذاب.',
    q: 'فصلتَ الماء عن الملح بالتبخر ثم تكاثف البخار في إناء نظيف. ما اسم هذه الطريقة؟',
    choices: ['التقطير', 'الترشيح فقط', 'التجميد', 'الاحتراق'],
    explain: 'التقطير يفصل المواد باختلاف درجات غليانها، فيتبخر السائل ثم يتكاثف نقياً.'
  },
  biology: {
    skill: 'بنية الخلية ووظيفتها',
    context: 'روبوت طبي صغير يبحث عن مركز تحكم الخلية لاستعادة سجل الدواء.',
    hint: 'ابحث عن التركيب الذي يحمل المادة الوراثية وينظم أنشطة الخلية.',
    q: 'أي تركيب داخل الخلية يجب أن يصل إليه الروبوت لقراءة تعليمات الخلية؟',
    choices: ['النواة', 'الغشاء الخلوي فقط', 'الجدار الخارجي', 'الفراغ العصاري'],
    explain: 'النواة تحتوي المادة الوراثية وتنظم أنشطة الخلية، لذلك هي مركز التعليمات.'
  },
  history: {
    skill: 'التسلسل الزمني',
    context: 'أرشيف الحي لا يفتح إلا بترتيب محطات تاريخه.',
    hint: 'رتّب من الأقدم إلى الأحدث قبل البحث عن التفاصيل.',
    q: 'أي تسلسل زمني صحيح لأحداث تاريخية في الأرشيف؟',
    choices: [
      'الهجرة إلى المدينة، سقوط بغداد، قيام المملكة العربية السعودية',
      'قيام المملكة العربية السعودية، الهجرة إلى المدينة، سقوط بغداد',
      'سقوط بغداد، الهجرة إلى المدينة، قيام المملكة العربية السعودية',
      'الهجرة إلى المدينة، قيام المملكة العربية السعودية، سقوط بغداد'
    ],
    explain: 'الهجرة كانت سنة 622م، وسقوط بغداد سنة 1258م، وتوحيد المملكة سنة 1932م.'
  },
  english: {
    skill: 'مفردات التوجيه',
    context: 'لافتة هولوجرامية بالإنجليزية ترشدك عند مفترق مظلم.',
    hint: 'ركّز على الفعل المخالف للاتجاه: left تعني يسار.',
    q: 'ماذا تعني عبارة “TURN LEFT AT THE NEXT STREET”؟',
    choices: ['استدر يساراً عند الشارع التالي', 'استدر يميناً عند الشارع التالي', 'توقف قبل الشارع التالي', 'ارجع إلى الشارع السابق'],
    explain: 'Turn left تعني استدر يساراً، وat the next street تعني عند الشارع التالي.'
  },
  programming: {
    skill: 'الحلقات والمتغيرات',
    context: 'طابعة رموز المدينة تنفذ سلسلة خطوات آلياً.',
    hint: 'احسب عدد القيم من بداية الحلقة إلى نهايتها شاملاً الطرفين.',
    q: 'إذا كررت الحلقة الخطوة من 1 إلى 4، فكم مرة تُنفذ؟',
    choices: ['4 مرات', 'مرة واحدة', '3 مرات', '8 مرات'],
    explain: 'الحلقة من 1 إلى 4 تنفذ أربع مرات: 1، 2، 3، 4.'
  },
  networks: {
    skill: 'التوجيه والعناوين',
    context: 'إشارة المحطة تحتاج إلى الوصول عبر مسارات المدينة إلى الختم.',
    hint: 'التوجيه يسأل: ما أفضل مسار تالي للحزمة؟',
    q: 'تقترح الشبكة عدة مسارات لإيصال حزمة البيانات إلى المحطة التالية. ما وظيفة التوجيه هنا؟',
    choices: ['اختيار المسار الأنسب للحزمة', 'حذف الحزمة عند الازدحام', 'تشفير الصوت فقط', 'زيادة حجم الشاشة'],
    explain: 'التوجيه يختار المسار المناسب بين الشبكات حتى تصل البيانات إلى وجهتها.'
  }
};

function freshLearningState() {
  return {
    attempts: [],
    bySubject: {},
    bySkill: {},
    usedApplied: new Set(),
    chaptersMastered: new Set(),
    focusSubject: '',
    focusSkill: '',
    hintsUsed: 0
  };
}

const learningState = freshLearningState();

function resetLearningState() {
  const fresh = freshLearningState();
  learningState.attempts = fresh.attempts;
  learningState.bySubject = fresh.bySubject;
  learningState.bySkill = fresh.bySkill;
  learningState.usedApplied = fresh.usedApplied;
  learningState.chaptersMastered = fresh.chaptersMastered;
  learningState.focusSubject = '';
  learningState.focusSkill = '';
  learningState.hintsUsed = 0;
}

function trackForSubject(subject) {
  return LEARNING_TRACKS[subject] || LEARNING_TRACKS.mixed;
}

function skillKey(subject, skill) {
  return `${subject || 'mixed'}:${skill || 'مهارة عامة'}`;
}

function learningSkillLevel(subject, skill) {
  const rec = learningState.bySkill[skillKey(subject, skill)];
  if (!rec || (rec.correct + rec.wrong) === 0) return 0;
  if (rec.correct >= 2) return 3;
  if (rec.correct === 1 && rec.wrong === 0) return 2;
  return 1;
}

function learningSkillLevelLabel(level) {
  return ['لم تبدأ', 'جارٍ التدرب', 'في طريقك للإتقان', 'أتقنتها'][clamp(level, 0, 3)];
}

function buildLearningQuestion(raw, subject, extras = {}) {
  const track = trackForSubject(subject);
  const sourceChoices = Array.isArray(raw.choices) ? raw.choices : [];
  const shuffled = shuffle(sourceChoices.map((text, i) => ({ text, correct: i === 0 })));
  const answer = shuffled.findIndex((entry) => entry.correct);
  return {
    subject,
    subjectName: track.name,
    skill: raw.skill || extras.skill || (track.skills && track.skills[0]) || 'مهارة عامة',
    outcome: raw.outcome || extras.outcome || track.outcome,
    hint: raw.hint || extras.hint || track.mistakeHint,
    context: raw.context || extras.context || raw.story || '',
    story: raw.story || extras.context || raw.context || '',
    mistakeHint: raw.mistakeHint || track.mistakeHint,
    applied: !!extras.applied,
    question: raw.q,
    choices: shuffled.map((entry) => entry.text),
    answer,
    correctText: sourceChoices[0] || '',
    explain: raw.explain || track.outcome
  };
}

function nextAppliedQuestion(subject) {
  const key = SUBJECT_META[subject] && subject !== 'mixed' ? subject : 'math';
  const raw = APPLIED_QUESTIONS[key];
  if (!raw || learningState.usedApplied.has(key)) return null;
  learningState.usedApplied.add(key);
  return buildLearningQuestion(raw, key, { applied: true });
}

function chapterChallengeQuestion(chapterId) {
  const def = CHAPTER_LEARNING[chapterId];
  if (!def || def.reflectionOnly) return null;
  return buildLearningQuestion(def, def.subject, { applied: true, context: def.story });
}

/* ------------------------------- مهام تفاعلية عملية -------------------------------
   كل ختم فصل مهمة يدوية فعلية داخل واجهة اللغز:
   - الترتيب: رتّب الخطوات بالضغط (1: إحداثيات/مسافة، 4: خوارزمية)
   - التمييز: اختر العنصر الصحيح بين بدائل (2: انتشار، 3: طاقة)
   تُسجَّل كمحاولة تعلم مثل الأسئلة، ويُفتح الختم عند الإنجاز. */
const HANDS_ON_TASKS = {
  1: {
    type: 'order', subject: 'math', skill: 'قراءة الإحداثيات والمسافة',
    title: 'رتّب حساب المسافة إلى ختم المبنى الإداري',
    prompt: 'اضغط الخطوات بالترتيب الصحيح: من الصف 3 إلى الصف 5، وكل مربع يساوي 20 مترًا.',
    hint: 'ابدأ بطرح الصفين، ثم اضرب الفرق في قيمة المربع.',
    explain: 'الفرق = 5 − 3 = مربعان، و2 × 20 = 40 مترًا — هكذا تُقرأ الإحداثيات قبل التحرك.',
    items: [
      { id: 'read', text: 'اقرأ الصف الحالي (3) وصف المنصة (5) من الخريطة' },
      { id: 'diff', text: 'احسب الفرق: 5 − 3 = 2' },
      { id: 'mul', text: 'اضرب في قيمة المربع: 2 × 20 = 40 مترًا' },
      { id: 'move', text: 'اتجه إلى المنصة على بعد 40 مترًا' }
    ],
    order: ['read', 'diff', 'mul', 'move'],
    wrongHint: 'أعد الترتيب: اقرأ الصفين أولًا، ثم الفرق، ثم الضرب، ثم الحركة.'
  },
  2: {
    type: 'pick', subject: 'biology', skill: 'الانتشار والتركيز',
    title: 'اختر آلية وصول الدواء إلى الخلية',
    prompt: 'دواء مركّز يجب أن يصل عبر الغشاء إلى الخلية المجاورة دون استهلاك طاقة. أي وسيلة تختار؟',
    hint: 'الجزيئات تنتقل من الأعلى تركيزًا إلى الأقل دون طاقة.',
    explain: 'الانتشار هو حركة الجزيئات من الأعلى تركيزًا إلى الأقل عبر الغشاء دون طاقة.',
    options: [
      { id: 'diffusion', text: 'الانتشار: من الأعلى تركيزًا إلى الأقل' },
      { id: 'light', text: 'البناء الضوئي' },
      { id: 'meiosis', text: 'الانقسام المنصف' },
      { id: 'ferment', text: 'التخمر' }
    ],
    correct: 'diffusion',
    wrongHint: 'البناء الضوئي لصنع الغذاء، والانقسام لتكاثر الخلايا — المطلوب هنا حركة جزيئات عبر الغشاء.'
  },
  3: {
    type: 'order', subject: 'physics', skill: 'تحوّلات الطاقة',
    title: 'رتّب مسار الطاقة لتشغيل مصباح البيت المهجور',
    prompt: 'اضغط تحوّلات الطاقة بالترتيب الصحيح من البطارية حتى يضيء المصباح.',
    hint: 'ابدأ من الطاقة المخزنة في البطارية وانتهِ بالضوء والحرارة.',
    explain: 'تخزّن البطارية طاقة كيميائية تتحول إلى ضوء وحرارة في المصباح.',
    items: [
      { id: 'chem', text: 'طاقة كيميائية مخزّنة في البطارية' },
      { id: 'elec', text: 'تيار كهربائي في الدائرة' },
      { id: 'light', text: 'ضوء المصباح' },
      { id: 'heat', text: 'حرارة خفيفة متبددة حول المصباح' }
    ],
    order: ['chem', 'elec', 'light', 'heat'],
    wrongHint: 'الترتيب: كيميائية ← كهربائية ← ضوئية، والحرارة ناتج مصاحب لا بداية المسار.'
  },
  4: {
    type: 'order', subject: 'programming', skill: 'التحليل والخوارزميات',
    title: 'رتّب خوارزمية الوصول إلى ختم أرشيف المدرسة',
    prompt: 'الممرات مغلقة جزئيًا. اضغط خطوات الخوارزمية بالترتيب الآمن.',
    hint: 'الخوارزمية الجيدة تتحقق من الشرط قبل كل خطوة.',
    explain: 'خطوات مرتبة وقابلة للتحقق والتكرار: حدّد الهدف، تحقق، تقدّم خطوة، كرر حتى تصل.',
    items: [
      { id: 'goal', text: 'حدّد هدفك: ختم أرشيف المدرسة' },
      { id: 'check', text: 'تحقق من الطرق المفتوحة في كل ممر' },
      { id: 'step', text: 'امشِ خطوة واحدة في الطريق الصحيح' },
      { id: 'repeat', text: 'كرر التحقق والتقدم حتى تصل' }
    ],
    order: ['goal', 'check', 'step', 'repeat'],
    wrongHint: 'لا تبدأ بالركض: حدّد الهدف، تحقق من الطريق، تقدّم خطوة، ثم كرر.'
  }
};

function chapterHandsOnTask(chapterId) {
  const def = HANDS_ON_TASKS[chapterId];
  const learn = CHAPTER_LEARNING[chapterId];
  if (!def || !learn) return null;
  const task = JSON.parse(JSON.stringify(def));
  if (task.type === 'order') {
    task.items = shuffle(task.items);
  } else if (task.type === 'pick') {
    task.options = shuffle(task.options);
  }
  task.subject = def.subject;
  task.subjectName = trackForSubject(def.subject).name;
  task.skill = def.skill;
  task.outcome = learn.outcome;
  task.context = learn.story;
  task.mistakeHint = def.wrongHint || learn.hint;
  task.chapterId = chapterId;
  return task;
}

GAME.handsOnTasks = HANDS_ON_TASKS;
GAME.chapterHandsOnTask = chapterHandsOnTask;

function recordLearningAttempt(entry) {
  const subject = entry.subject && SUBJECT_META[entry.subject] && entry.subject !== 'mixed' ? entry.subject : 'mixed';
  const skill = entry.skill || (trackForSubject(subject).skills || ['مهارة عامة'])[0];
  const key = skillKey(subject, skill);
  if (!learningState.bySubject[subject]) learningState.bySubject[subject] = { correct: 0, wrong: 0, hints: 0 };
  if (!learningState.bySkill[key]) learningState.bySkill[key] = { subject, skill, correct: 0, wrong: 0, hints: 0 };
  const before = learningSkillLevel(subject, skill);
  const bySub = learningState.bySubject[subject];
  const bySkill = learningState.bySkill[key];
  if (entry.correct) {
    bySub.correct++;
    bySkill.correct++;
  } else {
    bySub.wrong++;
    bySkill.wrong++;
  }
  if (entry.hintUsed) {
    bySub.hints++;
    bySkill.hints++;
    learningState.hintsUsed++;
  }
  learningState.attempts.push({
    subject,
    skill,
    correct: !!entry.correct,
    hintUsed: !!entry.hintUsed,
    source: entry.source || '',
    label: entry.label || '',
    timeUsed: Math.max(0, Math.round(entry.timeUsed || 0))
  });
  if (learningState.attempts.length > 90) learningState.attempts.shift();

  if (!entry.correct) {
    learningState.focusSubject = subject;
    learningState.focusSkill = skill;
  } else if (bySkill.correct >= 2 && learningState.focusSubject === subject) {
    learningState.focusSubject = '';
    learningState.focusSkill = '';
  }
  if (entry.chapterId && entry.correct) learningState.chaptersMastered.add(Number(entry.chapterId));

  const level = learningSkillLevel(subject, skill);
  return { subject, skill, level, levelLabel: learningSkillLevelLabel(level), masteredNow: !!entry.correct && level >= 2 && before < 2 };
}

function learningSummary() {
  const totalCorrect = Object.values(learningState.bySubject).reduce((sum, rec) => sum + rec.correct, 0);
  const totalWrong = Object.values(learningState.bySubject).reduce((sum, rec) => sum + rec.wrong, 0);
  const total = totalCorrect + totalWrong;
  const mastered = [];
  const inProgress = [];
  for (const rec of Object.values(learningState.bySkill)) {
    const level = learningSkillLevel(rec.subject, rec.skill);
    if (level >= 2) mastered.push({ ...rec, level });
    else if (rec.correct + rec.wrong > 0) inProgress.push({ ...rec, level });
  }
  const practiced = Object.entries(learningState.bySubject)
    .filter(([, rec]) => rec.correct + rec.wrong > 0)
    .map(([subject, rec]) => {
      const attempts = rec.correct + rec.wrong;
      return { subject, name: trackForSubject(subject).name, ...rec, attempts, accuracy: attempts ? Math.round((rec.correct / attempts) * 100) : 0 };
    })
    .sort((a, b) => b.attempts - a.attempts);
  return {
    total,
    correct: totalCorrect,
    wrong: totalWrong,
    accuracy: total ? Math.round((totalCorrect / total) * 100) : 0,
    hintsUsed: learningState.hintsUsed,
    mastered,
    inProgress,
    practiced,
    chaptersMastered: Array.from(learningState.chaptersMastered).sort()
  };
}

function nextLearningSuggestion() {
  const summary = learningSummary();
  if (learningState.focusSubject) {
    const track = trackForSubject(learningState.focusSubject);
    return `ركّز تالياً على ${track.name}: ${learningState.focusSkill || track.skills[0]}`;
  }
  if (summary.practiced.length) {
    const weak = summary.practiced.slice().sort((a, b) => a.accuracy - b.accuracy)[0];
    if (weak.accuracy < 100) return `أعد تدريب ${weak.name}؛ نتيجتك الحالية ${weak.accuracy}% وتحتاج إجابة صحيحة إضافية لرفع الثقة.`;
  }
  const currentChapter = clamp(state.chapter || 1, 1, 5);
  const def = CHAPTER_LEARNING[currentChapter];
  if (def) return `مهارة الفصل الحالي: ${def.skill}`;
  return 'جرّب محطة بيانات جديدة أو غيّر المادة من زر T.';
}

function buildLearningReportText() {
  const summary = learningSummary();
  const hero = characterDisplayName ? characterDisplayName(state.activeKey) : CHARACTER_DEFS[state.activeKey].name;
  const stage = stageForGrade(state.grade);
  const lines = [
    'تقرير تعلم — ظلال المدينة: بروتوكول منتصف الليل',
    '='.repeat(48),
    `البطل: ${hero}`,
    `المرحلة الدراسية: ${stage.label} (${stage.band})`,
    `المادة المختارة: ${subjectLabel(state.subject)}`,
    `الفصول المكتملة: ${clamp(state.chaptersDone || 0, 0, 5)}/5`,
    `إجابات صحيحة: ${summary.correct} | خاطئة: ${summary.wrong} | دقة التعلم: ${summary.accuracy}%`,
    `تلميحات مستخدمة: ${summary.hintsUsed}`,
    '',
    'المواد الممارسة:'
  ];
  if (summary.practiced.length) {
    for (const item of summary.practiced) lines.push(`- ${item.name}: ${item.correct}/${item.attempts} صح (${item.accuracy}%)`);
  } else {
    lines.push('- لم تُحل أسئلة بعد في هذه الجلسة.');
  }
  lines.push('', 'المهارات المتقنة أو الجارية:');
  if (summary.mastered.length) {
    for (const item of summary.mastered) lines.push(`- أتقنت: ${trackForSubject(item.subject).name} — ${item.skill}`);
  }
  if (summary.inProgress.length) {
    for (const item of summary.inProgress) lines.push(`- جارٍ التدرب: ${trackForSubject(item.subject).name} — ${item.skill} (${item.correct} صح، ${item.wrong} خطأ)`);
  }
  if (!summary.mastered.length && !summary.inProgress.length) lines.push('- لم تبدأ مهارة بعد؛ حل محطة بيانات أو فعّل ختم فصل.');
  lines.push('', `الاقتراح التالي: ${nextLearningSuggestion()}`);
  const doneChapter = clamp(state.chaptersDone || 0, 0, 5);
  const reflectionChapter = doneChapter >= 5 ? 5 : clamp(doneChapter + 1, 1, 5);
  const reflection = CHAPTER_LEARNING[reflectionChapter];
  if (reflection) lines.push('', `سؤال تأمل: ${reflection.reflection}`);
  lines.push('', 'ملاحظة للمعلم/المحكم: هذا التقرير يلخص جلسة واحدة فقط ولا يغني عن ملاحظة المعلم أو اختبار قبلي/بعدي.');
  return lines.join('\n');
}

GAME.learningState = learningState;
GAME.learningTracks = LEARNING_TRACKS;
GAME.chapterLearning = CHAPTER_LEARNING;
GAME.resetLearningState = resetLearningState;
GAME.recordLearningAttempt = recordLearningAttempt;
GAME.learningSummary = learningSummary;
GAME.buildLearningReportText = buildLearningReportText;
