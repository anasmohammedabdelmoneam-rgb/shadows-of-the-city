/* =========================================================================
   بنك الأسئلة التعليمي — جميع المواد + الوضع الشامل
   كل سؤال: q = النص، choices = الخيارات، answer = فهرس الإجابة الصحيحة قبل الخلط
   ========================================================================= */

const QUESTION_BANK = {
  math: [
    { q: 'ما هي مشتقة الدالة f(x) = 3x² + 2x ؟', choices: ['6x + 2', '3x + 2', '6x', '2x + 3'], answer: 0, explain: 'قاعدة القوة: مشتقة 3x² هي 6x، ومشتقة 2x هي 2، إذن المشتقة 6x + 2.' },
    { q: 'ما حلول المعادلة x² − 5x + 6 = 0 ؟', choices: ['x = 2 أو x = 3', 'x = −2 أو x = −3', 'x = 1 أو x = 6', 'x = −1 أو x = −6'], answer: 0, explain: 'نحلل إلى (x − 2)(x − 3) = 0، فتكون الحلول x = 2 أو x = 3.' },
    { q: 'ما قيمة sin(90°) ؟', choices: ['1', '0', '−1', '1/2'], answer: 0, explain: 'عند الزاوية 90 درجة تقع النقطة على محور الجيب الموجب، لذا sin(90°) = 1.' },
    { q: 'ما ناتج log₂(8) ؟', choices: ['3', '2', '4', '8'], answer: 0, explain: 'لأن 2³ = 8، فإن لوغاريتم 8 للأساس 2 يساوي 3.' },
    { q: 'مساحة دائرة نصف قطرها 5 وحدات تساوي...', choices: ['25π', '10π', '5π', '50π'], answer: 0, explain: 'مساحة الدائرة = π × نصف القطر²، أي π × 5² = 25π.' },
    { q: 'ما احتمال الحصول على عدد زوجي عند رمي حجر نرد منتظم مرة واحدة؟', choices: ['1/2', '1/3', '1/6', '2/3'], answer: 0, explain: 'الأعداد الزوجية هي 2 و4 و6، أي 3 نتائج من أصل 6، والاحتمال 3/6 = 1/2.' },
    { q: 'ما مجموع الأعداد الطبيعية من 1 إلى 10؟', choices: ['55', '45', '50', '60'], answer: 0, explain: 'مجموع الأعداد من 1 إلى n يساوي n(n+1)/2، أي 10 × 11 / 2 = 55.' },
    { q: 'تكامل ∫ 2x dx يساوي...', choices: ['x² + C', '2x + C', 'x²/2 + C', '2 + C'], answer: 0, explain: 'بتطبيق قاعدة القوة للتكامل نحصل على x² + C، لأن مشتقة x² هي 2x.' }
  ],
  physics: [
    { q: 'ينص قانون نيوتن الثاني على أن القوة تساوي...', choices: ['الكتلة × التسارع', 'الكتلة × السرعة', 'الشغل ÷ الزمن', 'الوزن × الارتفاع'], answer: 0, explain: 'القانون الثاني: القوة المحصلة = الكتلة × التسارع (F = ma).' },
    { q: 'ما السرعة التقريبية للضوء في الفراغ؟', choices: ['3 × 10⁸ m/s', '3 × 10⁶ m/s', '3 × 10⁵ m/s', '3 × 10¹⁰ m/s'], answer: 0, explain: 'تبلغ سرعة الضوء في الفراغ نحو 299,792,458 م/ث، أي ما يقارب 3 × 10⁸ m/s.' },
    { q: 'ما وحدة قياس المقاومة الكهربائية؟', choices: ['الأوم', 'الفولت', 'الأمبير', 'الواط'], answer: 0, explain: 'الأوم (Ω) وحدة المقاومة، أما الفولت فللجهد والأمبير للتيار والواط للقدرة.' },
    { q: 'جسم كتلته 2 kg وسرعته 3 m/s، ما طاقة حركته؟', choices: ['9 J', '6 J', '18 J', '3 J'], answer: 0, explain: 'طاقة الحركة = ½mv² = ½ × 2 × 3² = 9 جول.' },
    { q: 'تبلغ قيمة تسارع السقوط الحر على سطح الأرض تقريباً...', choices: ['9.8 m/s²', '3.8 m/s²', '19.6 m/s²', '1.6 m/s²'], answer: 0, explain: 'تسارع الجاذبية الأرضية قرب السطح نحو 9.8 متر لكل ثانية مربعة.' },
    { q: 'الزخم الخطي لجسم يساوي...', choices: ['الكتلة × السرعة', 'نصف الكتلة × مربع السرعة', 'الكتلة × التسارع', 'القوة × الزمن فقط'], answer: 0, explain: 'الزخم p = m × v، وهو كمية متجهة تقاس بوحدة kg·m/s.' },
    { q: 'ما وحدة قياس التردد؟', choices: ['الهرتز', 'الجول', 'النيوتن', 'التسلا'], answer: 0, explain: 'الهرتز (Hz) هو عدد الدورات أو الاهتزازات في الثانية.' },
    { q: 'انحراف الضوء عند انتقاله بين وسطين مختلفين يُعرف باسم...', choices: ['الانكسار', 'الانعكاس', 'الحيود', 'الاستقطاب'], answer: 0, explain: 'الانكسار هو تغيّر اتجاه الموجة نتيجة تغيّر سرعتها عند عبور السطح الفاصل بين وسطين.' }
  ],
  chemistry: [
    { q: 'المحلول الحمضي يكون رقمه الهيدروجيني...', choices: ['أقل من 7', 'أكبر من 7', 'يساوي 7 دائماً', 'يساوي 14'], answer: 0, explain: 'المحاليل الحمضية لها pH أقل من 7، والمتعادلة تساوي 7، والقاعدية أكبر من 7.' },
    { q: 'ما الصيغة الكيميائية للماء؟', choices: ['H₂O', 'CO₂', 'O₂', 'H₂O₂'], answer: 0, explain: 'يتكون جزيء الماء من ذرتي هيدروجين وذرة أكسجين واحدة: H₂O.' },
    { q: 'كم مولاً في 36 غراماً من الماء (الكتلة المولية 18 g/mol)؟', choices: ['2 مول', '1 مول', '3 مول', '0.5 مول'], answer: 0, explain: 'عدد المولات = الكتلة ÷ الكتلة المولية = 36 ÷ 18 = 2 مول.' },
    { q: 'ما الغاز الناتج عادةً عن تفاعل حمض مع فلز نشط؟', choices: ['الهيدروجين', 'الأكسجين', 'النيتروجين', 'ثاني أكسيد الكربون'], answer: 0, explain: 'تتفاعل الأحماض مع كثير من الفلزات لإنتاج ملح وغاز الهيدروجين، مثل Zn + HCl → ZnCl₂ + H₂.' },
    { q: 'ما الرمز الكيميائي للذهب؟', choices: ['Au', 'Ag', 'Fe', 'Go'], answer: 0, explain: 'الرمز Au مشتق من الكلمة اللاتينية Aurum، التي تعني الذهب.' },
    { q: 'الرابطة في مركب كلوريد الصوديوم NaCl هي رابطة...', choices: ['أيونية', 'تساهمية', 'فلزية', 'هيدروجينية'], answer: 0, explain: 'ينتقل الإلكترون من الصوديوم إلى الكلور فتتكون أيونات Na⁺ وCl⁻ تتجاذب كهربائياً.' },
    { q: 'ينص قانون بويل على أن ضغط الغاز يتناسب عكسياً مع حجمه عند ثبات...', choices: ['درجة الحرارة', 'الكتلة المولية', 'عدد المولات فقط', 'اللون'], answer: 0, explain: 'قانون بويل: P₁V₁ = P₂V₂ عند ثبات درجة الحرارة وكمية الغاز.' },
    { q: 'أي مركب يُعد مثالاً على مركب عضوي؟', choices: ['الميثان CH₄', 'كلوريد الصوديوم NaCl', 'ثاني أكسيد الكربون CO₂', 'حمض الكبريتيك H₂SO₄'], answer: 0, explain: 'المركبات العضوية تحتوي عادةً على سلاسل أو حلقات من ذرات الكربون المرتبطة بالهيدروجين، والميثان أبسط مثال.' }
  ],
  biology: [
    { q: 'أي عضية مسؤولة أساساً عن إنتاج الطاقة ATP في الخلية؟', choices: ['الميتوكوندريا', 'النواة', 'الرايبوسوم', 'الليسوسوم'], answer: 0, explain: 'تُسمى الميتوكوندريا «مصنع الطاقة» لأنها تنتج معظم ATP عبر التنفس الخلوي.' },
    { q: 'ما الجزيء الذي يحمل المعلومات الوراثية في معظم الكائنات الحية؟', choices: ['DNA', 'ATP', 'الغلوكوز', 'الكولسترول'], answer: 0, explain: 'الحمض النووي DNA يحمل الشيفرة الوراثية التي تُمرَّر من الآباء إلى الأبناء.' },
    { q: 'ما العملية التي تحول فيها النباتات الطاقة الضوئية إلى طاقة كيميائية؟', choices: ['البناء الضوئي', 'التنفس الخلوي', 'الانقسام المنصف', 'الأسموزية'], answer: 0, explain: 'البناء الضوئي يستخدم الضوء والماء وثاني أكسيد الكربون لإنتاج الغلوكوز والأكسجين.' },
    { q: 'ما وظيفة خلايا الدم البيضاء؟', choices: ['الدفاع ضد مسببات المرض', 'نقل الأكسجين', 'تخزين الدهون', 'إنتاج الإنسولين'], answer: 0, explain: 'خلايا الدم البيضاء جزء من الجهاز المناعي؛ تهاجم البكتيريا والفيروسات والخلايا المصابة.' },
    { q: 'ما الهرمون الذي ينظم مستوى السكر في الدم؟', choices: ['الإنسولين', 'الأدرينالين', 'التستوستيرون', 'الثيروكسين'], answer: 0, explain: 'يفرز البنكرياس الإنسولين لخفض سكر الدم، بينما يرفعه هرمون الغلوكاغون.' },
    { q: 'ما الوحدة الوظيفية الأساسية للجهاز العصبي؟', choices: ['الخلية العصبية (العصبون)', 'الخلية العضلية', 'كريات الدم الحمراء', 'الصفيحات الدموية'], answer: 0, explain: 'العصبون هو الخلية المتخصصة في استقبال ونقل السيالات العصبية.' },
    { q: 'كم عدد الكروموسومات في الخلية البشرية الطبيعية؟', choices: ['46', '23', '44', '52'], answer: 0, explain: 'تحتوي الخلايا البشرية الجسدية على 46 كروموسوماً، أي 23 زوجاً.' },
    { q: 'ما النسيج الذي يربط العضلات بالعظام؟', choices: ['الأوتار', 'الأربطة', 'الغضاريف', 'الأوعية الدموية'], answer: 0, explain: 'الأوتار (Tendons) تربط العضلات بالعظام، أما الأربطة فتربط العظام ببعضها.' }
  ],
  history: [
    { q: 'في أي عام انتهت الحرب العالمية الثانية؟', choices: ['1945', '1918', '1939', '1950'], answer: 0, explain: 'استسلمت ألمانيا في مايو 1945 واليابان في سبتمبر 1945، لينتهي الصراع رسمياً.' },
    { q: 'في أي حضارة بُنيت أهرامات الجيزة؟', choices: ['مصر القديمة', 'بلاد الرافدين', 'الحضارة الرومانية', 'بلاد فارس'], answer: 0, explain: 'بُنيت أهرامات الجيزة في مصر القديمة قبل آلاف السنين، وأشهرها هرم خوفو.' },
    { q: 'في أي عام بدأت الثورة الفرنسية؟', choices: ['1789', '1492', '1815', '1917'], answer: 0, explain: 'بدأت الثورة الفرنسية عام 1789 باقتحام سجن الباستيل، وغيّرت وجه أوروبا.' },
    { q: 'من قاد المسلمين في معركة حطين عام 1187؟', choices: ['صلاح الدين الأيوبي', 'خالد بن الوليد', 'محمد الفاتح', 'طارق بن زياد'], answer: 0, explain: 'انتصر صلاح الدين الأيوبي في حطين، مما مهد لاستعادة القدس.' },
    { q: 'ما طرفا الحرب الباردة الرئيسيان؟', choices: ['الولايات المتحدة والاتحاد السوفيتي', 'بريطانيا وفرنسا', 'ألمانيا واليابان', 'الصين والهند'], answer: 0, explain: 'كان الصراع السياسي والعسكري غير المباشر بين المعسكرين الأمريكي والسوفيتي بعد الحرب العالمية الثانية.' },
    { q: 'في أي عام فتح العثمانيون القسطنطينية؟', choices: ['1453', '1492', '1517', '1683'], answer: 0, explain: 'فتحها السلطان محمد الفاتح عام 1453، وبذلك انتهت الإمبراطورية البيزنطية.' },
    { q: 'في أي فترة وقعت الحرب العالمية الأولى؟', choices: ['1914–1918', '1939–1945', '1905–1910', '1920–1925'], answer: 0, explain: 'بدأت الحرب عام 1914 وانتهت بهدنة 11 نوفمبر 1918.' },
    { q: 'في أي دولة بدأت الثورة الصناعية في القرن الثامن عشر؟', choices: ['بريطانيا', 'ألمانيا', 'الولايات المتحدة', 'فرنسا'], answer: 0, explain: 'انطلقت الثورة الصناعية من بريطانيا بفضل الفحم والحديد والآلات البخارية.' }
  ],
  english: [
    { q: 'Choose the synonym of “brave”.', choices: ['courageous', 'afraid', 'weak', 'silent'], answer: 0, explain: '“Brave” means courageous — شجاع. أما afraid فتعني خائف.' },
    { q: 'What is the past tense of “go”?', choices: ['went', 'goed', 'gone', 'going'], answer: 0, explain: '“Go” is irregular: go → went → gone. الماضي البسيط هو went.' },
    { q: 'She ___ to school every day.', choices: ['goes', 'go', 'going', 'gone'], answer: 0, explain: 'With he/she/it in the present simple, add -s: she goes.' },
    { q: 'Choose the correctly spelled word.', choices: ['necessary', 'neccessary', 'necesary', 'necessery'], answer: 0, explain: 'The correct spelling is “necessary” — ضروري.' },
    { q: 'What is the opposite of “ancient”?', choices: ['modern', 'old', 'historic', 'ruined'], answer: 0, explain: '“Ancient” means very old; its opposite is “modern” (حديث).' },
    { q: 'If I ___ rich, I would travel the world.', choices: ['were', 'am', 'will be', 'be'], answer: 0, explain: 'The second conditional uses: If + past simple, would + base verb. With “I”, use “were”.' },
    { q: 'Identify the noun in the sentence: “The quick fox jumps.”', choices: ['fox', 'quick', 'jumps', 'the'], answer: 0, explain: '“Fox” is the noun (اسم). “Quick” is an adjective and “jumps” is a verb.' },
    { q: 'They have lived here ___ 2010.', choices: ['since', 'for', 'from', 'during'], answer: 0, explain: 'Use “since” with a point in time (2010) and “for” with a duration (five years).' }
  ],
  programming: [
    { q: 'أي نوع بيانات يُستخدم لتخزين عدد صحيح؟', choices: ['int', 'string', 'boolean', 'char'], answer: 0, explain: 'int اختصار integer ويُستخدم للأعداد الصحيحة، بينما string للنصوص وboolean للقيم المنطقية.' },
    { q: 'ما ناتج التعبير 3 + 4 × 2 في معظم لغات البرمجة؟', choices: ['11', '14', '10', '24'], answer: 0, explain: 'الضرب له أولوية أعلى من الجمع، لذا 4 × 2 = 8 ثم 3 + 8 = 11.' },
    { q: 'أي بنية تحكم تُستخدم لتكرار كود لعدد معلوم من المرات؟', choices: ['حلقة for', 'جملة if', 'دالة return', 'كائن class'], answer: 0, explain: 'for مناسبة عندما يكون عدد التكرارات معروفاً، أما while فمناسبة عند الاعتماد على شرط.' },
    { q: 'ما التعقيد الزمني لخوارزمية البحث الثنائي؟', choices: ['O(log n)', 'O(n)', 'O(n²)', 'O(1)'], answer: 0, explain: 'يقسّم البحث الثنائي نطاق البحث إلى النصف في كل خطوة، لذا تعقيده لوغاريتمي.' },
    { q: 'ماذا يقارن العامل === في JavaScript؟', choices: ['القيمة والنوع معاً', 'القيمة فقط', 'العنوان في الذاكرة', 'النوع فقط'], answer: 0, explain: 'المقارنة الصارمة === تتحقق من تساوي القيمة والنوع معاً، بينما == قد تجري تحويلات نوع.' },
    { q: 'ما الذي تحتاجه كل دالة عودية لتتوقف عن استدعاء نفسها؟', choices: ['حالة أساسية', 'مصفوفة', 'مؤشر', 'واجهة رسومية'], answer: 0, explain: 'الحالة الأساسية (base case) توقف الاستدعاء الذاتي وتمنع حلقة لا نهائية.' },
    { q: 'أي لغة تُستخدم عادةً للاستعلام عن قواعد البيانات العلائقية؟', choices: ['SQL', 'HTML', 'CSS', 'JSON'], answer: 0, explain: 'SQL هي لغة الاستعلامات البنيوية المستخدمة مع قواعد البيانات العلائقية.' },
    { q: 'أي مبدأ في البرمجة الكائنية يخفي التفاصيل الداخلية للكائن؟', choices: ['التغليف (Encapsulation)', 'الوراثة (Inheritance)', 'تعدد الأشكال (Polymorphism)', 'النسخ (Cloning)'], answer: 0, explain: 'التغليف يجعل البيانات الداخلية خاصة ويسمح بالوصول إليها عبر واجهة محددة.' }
  ],
  networks: [
    { q: 'كم عدد طبقات نموذج OSI؟', choices: ['7', '4', '5', '8'], answer: 0, explain: 'يتكون نموذج OSI من سبع طبقات، من الفيزيائية إلى التطبيقات.' },
    { q: 'ما وظيفة نظام DNS؟', choices: ['تحويل أسماء النطاقات إلى عناوين IP', 'تشفير كلمات المرور', 'ضغط الملفات', 'تصميم صفحات الويب'], answer: 0, explain: 'DNS يشبه دفتر هاتف الإنترنت؛ يترجم الأسماء مثل example.com إلى عناوين IP.' },
    { q: 'أي بروتوكول يضمن وصول البيانات وترتيبها؟', choices: ['TCP', 'UDP', 'DNS', 'DHCP'], answer: 0, explain: 'TCP موثوق ومتصل ويعيد إرسال الحزم المفقودة، بينما UDP أسرع لكنه غير مضمون.' },
    { q: 'أي عنوان IP يُعد عنواناً خاصاً (Private)؟', choices: ['192.168.1.1', '8.8.8.8', '1.1.1.1', '203.0.113.5'], answer: 0, explain: 'النطاق 192.168.0.0/16 مخصص للشبكات الخاصة، ولا يُوجَّه على الإنترنت العام.' },
    { q: 'ماذا يعني رمز الحالة HTTP 404؟', choices: ['المورد غير موجود', 'تم النقل نهائياً', 'خطأ في المصادقة', 'تم إنشاء المورد'], answer: 0, explain: '404 Not Found يعني أن الخادم لم يجد المورد المطلوب على المسار المحدد.' },
    { q: 'ما وظيفة الراوتر في الشبكة؟', choices: ['توجيه الحزم بين الشبكات', 'تخزين صفحات الويب', 'توليد الكهرباء', 'كتابة الأكواد'], answer: 0, explain: 'يوجّه الراوتر حزم البيانات بين شبكات مختلفة بالاعتماد على عناوين IP وجداول التوجيه.' },
    { q: 'ما البروتوكول الذي يضيف التشفير إلى HTTP؟', choices: ['HTTPS عبر TLS', 'FTP', 'SMTP', 'ICMP'], answer: 0, explain: 'HTTPS هو HTTP مع تشفير TLS، ويحمي البيانات من التنصت والتلاعب.' },
    { q: 'ما المنفذ الافتراضي لبروتوكول HTTP؟', choices: ['80', '443', '21', '25'], answer: 0, explain: 'HTTP يستخدم المنفذ 80 افتراضياً، بينما HTTPS يستخدم 443 وFTP يستخدم 21.' }
  ]
};

/* =========================================================================
   بنوك الأسئلة المتدرجة — تُسجَّل المراحل من الملفات 01a / 01b / 01c
   الشكل: GRADE_QUESTION_BANK[grade][subject] = [ { q, choices, answer, explain } ]
   ========================================================================= */
const GRADE_QUESTION_BANK = {};

/* اختصار لإنشاء سؤال: الإجابة الصحيحة توضع أولاً ثم تُخلط عند العرض */
const QI = (text, choices, explain) => ({ q: text, choices, answer: 0, explain });

function registerGradeQuestions(grade, entries) {
  const g = Math.round(Number(grade));
  if (!Number.isFinite(g) || g < 1 || g > 12 || !entries) return;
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
  const result = [];
  for (let distance = 1; distance <= 11; distance++) {
    if (grade - distance >= 1) result.push(grade - distance);
    if (grade + distance <= 12) result.push(grade + distance);
  }
  return result;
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
  return {
    subject: subjectKey,
    subjectName: SUBJECT_META[subjectKey].name,
    question: source.q,
    choices: shuffled.map((entry) => entry.text),
    answer: newCorrect,
    correctText,
    explain: source.explain
  };
}

function legacyFallbackQuestion(subjectKey) {
  const key = SUBJECT_META[subjectKey] && subjectKey !== 'mixed' ? subjectKey : 'math';
  const pool = QUESTION_BANK[key] || QUESTION_BANK.math;
  return buildQuestionFrom(key, pool[Math.floor(Math.random() * pool.length)]);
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
    break;
  }
  mixedPool = shuffle(mixedPool);
}

function nextQuestion(subjectKey, grade) {
  const gradeNum = Math.min(12, Math.max(1, Math.round(Number(grade) || 7)));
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

  for (let g = 1; g <= 12; g++) {
    const pool = gradeQuestions(g, subject);
    if (pool) return buildQuestionFrom(subject, pool[Math.floor(Math.random() * pool.length)]);
  }

  return legacyFallbackQuestion(subject);
}
