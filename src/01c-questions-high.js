/* =========================================================================
   أسئلة المرحلة الثانوية — الصفوف 10 إلى 12
   يعاد توزيع بنك الأسئلة المتقدم على الصفوف، مع أسئلة ختامية للثالث ثانوي
   ========================================================================= */

const SENIOR_GRADE_SPLIT = {
  10: [0, 1, 2],
  11: [3, 4, 5],
  12: [6, 7]
};

const SENIOR_CAPSTONES = {
  math: QI('ما قيمة النهاية lim (س→٠) جا(س)/س ؟', ['١', '٠', '∞', 'غير موجودة'], 'النهاية الشهيرة جا(س)/س عندما تقترب س من الصفر تساوي ١.'),
  physics: QI('ماذا ينص مبدأ حفظ الطاقة في نظام معزول ؟', ['الطاقة الكلية تبقى ثابتة', 'الطاقة تزداد دائماً', 'الطاقة تختفي', 'الطاقة تتحول إلى كتلة فقط'], 'في النظام المعزول تتحول الطاقة بين أشكالها لكن مجموعها يبقى ثابتاً.'),
  chemistry: QI('ما وظيفة العامل الحفاز ؟', ['يسرع التفاعل دون أن يُستهلك', 'يبطئ التفاعل دائماً', 'يتحول إلى ناتج', 'يمنع التفاعل'], 'العامل الحفاز يقلل طاقة التنشيط ويسرع التفاعل دون أن يُستهلك.'),
  biology: QI('في ماذا تُستخدم تقنية CRISPR ؟', ['تعديل الجينات بدقة', 'تصنيع البلاستيك', 'قياس الضغط', 'تحلية الماء'], 'CRISPR أداة لتعديل تسلسل DNA بدقة.'),
  history: QI('ما الحدث الذي يُعد نهاية الحرب الباردة ؟', ['تفكك الاتحاد السوفييتي سنة ١٩٩١', 'بناء جدار برلين', 'بدء الحرب العالمية الأولى', 'معاهدة فرساي'], 'بتفكك الاتحاد السوفييتي سنة ١٩٩١ انتهت الحرب الباردة.'),
  english: QI('Choose the correct form: If I had studied, I ___ passed.', ['would have', 'will have', 'have', 'had'], 'الشرط الثالث: If + had + p.p.، would have + p.p.'),
  programming: QI('ما التعقيد الزمني للبحث الثنائي ؟', ['O(log n)', 'O(n)', 'O(n²)', 'O(1)'], 'البحث الثنائي ينصف نطاق البحث في كل خطوة، لذا تعقيده لوغاريتمي.'),
  networks: QI('ما وظيفة جدار الحماية (firewall) ؟', ['تصفية حركة الشبكة ومنع الوصول غير المصرح', 'زيادة سرعة المعالج', 'تشفير كلمات المرور فقط', 'توسيع مساحة التخزين'], 'جدار الحماية يفحص حركة الشبكة ويسمح أو يمنع الاتصالات حسب القواعد.')
};

for (const [gradeText, indexes] of Object.entries(SENIOR_GRADE_SPLIT)) {
  const grade = Number(gradeText);
  const entries = {};
  for (const subject of Object.keys(SUBJECT_META)) {
    if (subject === 'mixed') continue;
    const base = QUESTION_BANK[subject] || [];
    const grouped = indexes.map((index) => base[index]).filter(Boolean);
    if (grade === 12 && SENIOR_CAPSTONES[subject]) grouped.push(SENIOR_CAPSTONES[subject]);
    if (grouped.length) entries[subject] = grouped;
  }
  registerGradeQuestions(grade, entries);
}

/* واجهة تشخيصية للاختبارات الآلية */
if (typeof GAME === 'object' && GAME) {
  GAME.gradeQuestionBank = GRADE_QUESTION_BANK;
  GAME.nextQuestion = nextQuestion;
  GAME.resetQuestionState = resetQuestionState;
}
