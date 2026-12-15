/* =========================================================================
   تعدد اللغات للواجهة — 16 لغة عالمية كبرى مع اتجاه تلقائي RTL/LTR
   ملاحظة صدق: بنك الأسئلة التعليمية نفسه ما زال بالعربية حاليًا؛
   الترجمة الكاملة للأسئلة تحتاج بنكًا مترجمًا ومراجعة تربوية لكل لغة.
   ========================================================================= */
const SUPPORTED_LANGUAGES = [
  { code: 'ar', name: 'العربية', dir: 'rtl' },
  { code: 'en', name: 'English', dir: 'ltr' },
  { code: 'fr', name: 'Français', dir: 'ltr' },
  { code: 'es', name: 'Español', dir: 'ltr' },
  { code: 'de', name: 'Deutsch', dir: 'ltr' },
  { code: 'tr', name: 'Türkçe', dir: 'ltr' },
  { code: 'pt', name: 'Português', dir: 'ltr' },
  { code: 'ru', name: 'Русский', dir: 'ltr' },
  { code: 'zh', name: '中文', dir: 'ltr' },
  { code: 'ja', name: '日本語', dir: 'ltr' },
  { code: 'ko', name: '한국어', dir: 'ltr' },
  { code: 'hi', name: 'हिन्दी', dir: 'ltr' },
  { code: 'ur', name: 'اردو', dir: 'rtl' },
  { code: 'fa', name: 'فارسی', dir: 'rtl' },
  { code: 'he', name: 'עברית', dir: 'rtl' },
  { code: 'id', name: 'Bahasa Indonesia', dir: 'ltr' }
];

const UI_STRINGS = {
  ar: { setup:'إعداد المهمة', start:'ابدأ المهمة', hero:'اختر البطل', pName:'اسم الشخصية', age:'العمر والمرحلة الدراسية', stage:'المرحلة الدراسية', subjectTitle:'مادة الألغاز', subjectHint:'أسئلة مناسبة لعمرك في كل المواد', outcome:'ناتج التعلم', record:'سجل التعلم', calm:'وضع التهدئة', calmDesc:'وقت أطول للأسئلة وتقليل الوميض والأصوات المفاجئة', language:'اللغة', nowChapter:'الفصل الحالي', subject:'المادة', points:'النقاط', streak:'التتابع', map:'خريطة المدينة', journal:'سجل التعلم', paused:'توقف مؤقت', resume:'متابعة اللعب', changeSubject:'تغيير مادة الألغاز', restart:'إعادة بدء المهمة', sensitivity:'حساسية التصويب', volume:'مستوى الصوت', quality:'جودة الرسوميات', shake:'الاهتزاز السينمائي للكاميرا', retry:'محاولة جديدة', journalReport:'سجل التعلم والتقرير', hint:'عرض تلميح', hintDone:'تم عرض التلميح', langApplied:'تم تطبيق اللغة', resultRetry:'تغيير المادة وإعادة المحاولة',
    subjects:{math:'الرياضيات',physics:'الفيزياء',chemistry:'الكيمياء',biology:'الأحياء',history:'التاريخ',english:'الإنجليزية',programming:'البرمجة',networks:'الشبكات',mixed:'الاختبار الشامل'} },
  en: { setup:'Mission Setup', start:'Start Mission', hero:'Choose Hero', pName:'Character Name', age:'Age & School Stage', stage:'School Stage', subjectTitle:'Puzzle Subject', subjectHint:'Questions suited to your age in every subject', outcome:'Learning Outcome', record:'Learning Journal', calm:'Calm Mode', calmDesc:'Longer thinking time and fewer flashes or sudden sounds', language:'Language', nowChapter:'Current Chapter', subject:'Subject', points:'Points', streak:'Streak', map:'City Map', journal:'Learning Journal', paused:'Paused', resume:'Resume Play', changeSubject:'Change Puzzle Subject', restart:'Restart Mission', sensitivity:'Aim Sensitivity', volume:'Volume', quality:'Graphics Quality', shake:'Cinematic Camera Shake', retry:'Try Again', journalReport:'Learning Journal & Report', hint:'Show Hint', hintDone:'Hint Shown', langApplied:'Language Applied', resultRetry:'Change Subject & Retry',
    subjects:{math:'Math',physics:'Physics',chemistry:'Chemistry',biology:'Biology',history:'History',english:'English',programming:'Programming',networks:'Networks',mixed:'All Subjects'} },
  fr: { setup:'Préparer la mission', start:'Commencer la mission', hero:'Choisir le héros', pName:'Nom du personnage', age:'Âge et niveau scolaire', stage:'Niveau scolaire', subjectTitle:'Matière des énigmes', subjectHint:'Des questions adaptées à ton âge dans toutes les matières', outcome:'Objectif d’apprentissage', record:'Journal d’apprentissage', calm:'Mode calme', calmDesc:'Plus de temps pour réfléchir, moins de flashs et de sons brusques', language:'Langue', nowChapter:'Chapitre actuel', subject:'Matière', points:'Points', streak:'Série', map:'Carte de la ville', journal:'Journal d’apprentissage', paused:'Pause', resume:'Reprendre', changeSubject:'Changer de matière', restart:'Recommencer la mission', sensitivity:'Sensibilité de visée', volume:'Volume', quality:'Qualité graphique', shake:'Secousse cinématique', retry:'Réessayer', journalReport:'Journal et rapport', hint:'Afficher l’indice', hintDone:'Indice affiché', langApplied:'Langue appliquée', resultRetry:'Changer de matière et réessayer',
    subjects:{math:'Maths',physics:'Physique',chemistry:'Chimie',biology:'Biologie',history:'Histoire',english:'Anglais',programming:'Programmation',networks:'Réseaux',mixed:'Toutes matières'} },
  es: { setup:'Preparar la misión', start:'Iniciar misión', hero:'Elige héroe', pName:'Nombre del personaje', age:'Edad y etapa escolar', stage:'Etapa escolar', subjectTitle:'Asignatura de acertijos', subjectHint:'Preguntas adecuadas para tu edad en todas las materias', outcome:'Resultado de aprendizaje', record:'Diario de aprendizaje', calm:'Modo tranquilo', calmDesc:'Más tiempo para pensar y menos destellos o sonidos bruscos', language:'Idioma', nowChapter:'Capítulo actual', subject:'Asignatura', points:'Puntos', streak:'Racha', map:'Mapa de la ciudad', journal:'Diario de aprendizaje', paused:'Pausa', resume:'Continuar', changeSubject:'Cambiar asignatura', restart:'Reiniciar misión', sensitivity:'Sensibilidad de mira', volume:'Volumen', quality:'Calidad gráfica', shake:'Sacudida cinematográfica', retry:'Intentar de nuevo', journalReport:'Diario e informe', hint:'Mostrar pista', hintDone:'Pista mostrada', langApplied:'Idioma aplicado', resultRetry:'Cambiar asignatura y reintentar',
    subjects:{math:'Matemáticas',physics:'Física',chemistry:'Química',biology:'Biología',history:'Historia',english:'Inglés',programming:'Programación',networks:'Redes',mixed:'Todas las materias'} },
  de: { setup:'Mission vorbereiten', start:'Mission starten', hero:'Held wählen', pName:'Charaktername', age:'Alter und Schulstufe', stage:'Schulstufe', subjectTitle:'Rätselfach', subjectHint:'Fragen passend zu deinem Alter in allen Fächern', outcome:'Lernziel', record:'Lerntagebuch', calm:'Ruhiger Modus', calmDesc:'Mehr Denkzeit und weniger Blitze oder plötzliche Geräusche', language:'Sprache', nowChapter:'Aktuelles Kapitel', subject:'Fach', points:'Punkte', streak:'Serie', map:'Stadtkarte', journal:'Lerntagebuch', paused:'Pausiert', resume:'Weiterspielen', changeSubject:'Fach wechseln', restart:'Mission neu starten', sensitivity:'Zielempfindlichkeit', volume:'Lautstärke', quality:'Grafikqualität', shake:'Filmische Kamerabewegung', retry:'Erneut versuchen', journalReport:'Lerntagebuch & Bericht', hint:'Hinweis zeigen', hintDone:'Hinweis gezeigt', langApplied:'Sprache angewendet', resultRetry:'Fach wechseln & neu starten',
    subjects:{math:'Mathe',physics:'Physik',chemistry:'Chemie',biology:'Biologie',history:'Geschichte',english:'Englisch',programming:'Programmieren',networks:'Netzwerke',mixed:'Alle Fächer'} },
  tr: { setup:'Görevi Hazırla', start:'Göreve Başla', hero:'Kahramanı Seç', pName:'Karakter Adı', age:'Yaş ve Eğitim Seviyesi', stage:'Eğitim Seviyesi', subjectTitle:'Bulmaca Dersi', subjectHint:'Her derste yaşına uygun sorular', outcome:'Öğrenme Çıktısı', record:'Öğrenme Günlüğü', calm:'Sakin Mod', calmDesc:'Düşünmek için daha fazla zaman, daha az flaş ve ani ses', language:'Dil', nowChapter:'Geçerli Bölüm', subject:'Ders', points:'Puan', streak:'Seri', map:'Şehir Haritası', journal:'Öğrenme Günlüğü', paused:'Duraklatıldı', resume:'Oyuna Devam Et', changeSubject:'Dersi Değiştir', restart:'Görevi Yeniden Başlat', sensitivity:'Nişan Hassasiyeti', volume:'Ses', quality:'Grafik Kalitesi', shake:'Sinematik Kamera Sallantısı', retry:'Tekrar Dene', journalReport:'Günlük ve Rapor', hint:'İpucunu Göster', hintDone:'İpucu Gösterildi', langApplied:'Dil Uygulandı', resultRetry:'Dersi Değiştir ve Yeniden Dene',
    subjects:{math:'Matematik',physics:'Fizik',chemistry:'Kimya',biology:'Biyoloji',history:'Tarih',english:'İngilizce',programming:'Programlama',networks:'Ağlar',mixed:'Tüm Dersler'} },
  pt: { setup:'Preparar a Missão', start:'Iniciar Missão', hero:'Escolher Herói', pName:'Nome do Personagem', age:'Idade e Etapa Escolar', stage:'Etapa Escolar', subjectTitle:'Disciplina dos Enigmas', subjectHint:'Perguntas adequadas à sua idade em todas as disciplinas', outcome:'Resultado de Aprendizagem', record:'Diário de Aprendizagem', calm:'Modo Calmo', calmDesc:'Mais tempo para pensar e menos flashes ou sons bruscos', language:'Idioma', nowChapter:'Capítulo Atual', subject:'Disciplina', points:'Pontos', streak:'Sequência', map:'Mapa da Cidade', journal:'Diário de Aprendizagem', paused:'Pausado', resume:'Continuar', changeSubject:'Trocar Disciplina', restart:'Reiniciar Missão', sensitivity:'Sensibilidade da Mira', volume:'Volume', quality:'Qualidade Gráfica', shake:'Tremida Cinematográfica', retry:'Tentar Novamente', journalReport:'Diário e Relatório', hint:'Mostrar Dica', hintDone:'Dica Mostrada', langApplied:'Idioma Aplicado', resultRetry:'Trocar Disciplina e Reiniciar',
    subjects:{math:'Matemática',physics:'Física',chemistry:'Química',biology:'Biologia',history:'História',english:'Inglês',programming:'Programação',networks:'Redes',mixed:'Todas as Disciplinas'} },
  ru: { setup:'Настройка миссии', start:'Начать миссию', hero:'Выберите героя', pName:'Имя персонажа', age:'Возраст и этап обучения', stage:'Этап обучения', subjectTitle:'Предмет загадок', subjectHint:'Вопросы по вашему возрасту во всех предметах', outcome:'Результат обучения', record:'Дневник обучения', calm:'Спокойный режим', calmDesc:'Больше времени на размышление и меньше вспышек и резких звуков', language:'Язык', nowChapter:'Текущая глава', subject:'Предмет', points:'Очки', streak:'Серия', map:'Карта города', journal:'Дневник обучения', paused:'Пауза', resume:'Продолжить', changeSubject:'Сменить предмет', restart:'Начать миссию заново', sensitivity:'Чувствительность прицеливания', volume:'Громкость', quality:'Качество графики', shake:'Кинематографическая тряска камеры', retry:'Попробовать снова', journalReport:'Дневник и отчёт', hint:'Показать подсказку', hintDone:'Подсказка показана', langApplied:'Язык применён', resultRetry:'Сменить предмет и повторить',
    subjects:{math:'Математика',physics:'Физика',chemistry:'Химия',biology:'Биология',history:'История',english:'Английский',programming:'Программирование',networks:'Сети',mixed:'Все предметы'} },
  zh: { setup:'任务准备', start:'开始任务', hero:'选择英雄', pName:'角色名称', age:'年龄与学段', stage:'学段', subjectTitle:'谜题学科', subjectHint:'适合你年龄的各学科问题', outcome:'学习目标', record:'学习日志', calm:'平静模式', calmDesc:'思考时间更长，闪光和突发声音更少', language:'语言', nowChapter:'当前章节', subject:'学科', points:'分数', streak:'连击', map:'城市地图', journal:'学习日志', paused:'已暂停', resume:'继续游戏', changeSubject:'更换学科', restart:'重新开始任务', sensitivity:'瞄准灵敏度', volume:'音量', quality:'画面质量', shake:'电影镜头晃动', retry:'重试', journalReport:'学习日志与报告', hint:'显示提示', hintDone:'提示已显示', langApplied:'语言已应用', resultRetry:'更换学科并重试',
    subjects:{math:'数学',physics:'物理',chemistry:'化学',biology:'生物',history:'历史',english:'英语',programming:'编程',networks:'网络',mixed:'全部学科'} },
  ja: { setup:'ミッション準備', start:'ミッション開始', hero:'ヒーローを選択', pName:'キャラクター名', age:'年齢と学年', stage:'学年', subjectTitle:'パズル科目', subjectHint:'全年齢に合った各科目の問題', outcome:'学習目標', record:'学習ジャーナル', calm:'穏やかモード', calmDesc:'考える時間が長く、閃光や突然の音が少ない', language:'言語', nowChapter:'現在の章', subject:'科目', points:'ポイント', streak:'連続正解', map:'街の地図', journal:'学習ジャーナル', paused:'一時停止', resume:'再開', changeSubject:'科目を変更', restart:'ミッション再開', sensitivity:'照準感度', volume:'音量', quality:'画質', shake:'シネマティックカメラ揺れ', retry:'再試行', journalReport:'ジャーナルとレポート', hint:'ヒントを表示', hintDone:'ヒント表示済み', langApplied:'言語を適用しました', resultRetry:'科目変更してリトライ',
    subjects:{math:'数学',physics:'物理',chemistry:'化学',biology:'生物',history:'歴史',english:'英語',programming:'プログラミング',networks:'ネットワーク',mixed:'全科目'} },
  ko: { setup:'미션 준비', start:'미션 시작', hero:'영웅 선택', pName:'캐릭터 이름', age:'나이와 학년', stage:'학년', subjectTitle:'퍼즐 과목', subjectHint:'나이에 맞는 모든 과목 문제', outcome:'학습 목표', record:'학습 일지', calm:'차분한 모드', calmDesc:'생각할 시간은 더 길게, 섬광과 갑작스러운 소리는 더 적게', language:'언어', nowChapter:'현재 챕터', subject:'과목', points:'점수', streak:'연속 정답', map:'도시 지도', journal:'학습 일지', paused:'일시 정지', resume:'계속하기', changeSubject:'과목 변경', restart:'미션 재시작', sensitivity:'조준 감도', volume:'볼륨', quality:'그래픽 품질', shake:'영화 같은 카메라 흔들림', retry:'다시 시도', journalReport:'일지와 보고서', hint:'힌트 보기', hintDone:'힌트 표시됨', langApplied:'언어 적용됨', resultRetry:'과목 변경 후 재시도',
    subjects:{math:'수학',physics:'물리',chemistry:'화학',biology:'생물',history:'역사',english:'영어',programming:'프로그래밍',networks:'네트워크',mixed:'모든 과목'} },
  hi: { setup:'मिशन सेटअप', start:'मिशन शुरू करें', hero:'हीरो चुनें', pName:'चरित्र का नाम', age:'आयु और कक्षा स्तर', stage:'कक्षा स्तर', subjectTitle:'पहेली विषय', subjectHint:'हर विषय में आपकी उम्र के उपयुक्त प्रश्न', outcome:'सीखने का परिणाम', record:'सीखने की डायरी', calm:'शांत मोड', calmDesc:'सोचने के लिए अधिक समय और कम चमक या अचानक ध्वनियाँ', language:'भाषा', nowChapter:'वर्तमान अध्याय', subject:'विषय', points:'अंक', streak:'श्रृंखला', map:'शहर का मानचित्र', journal:'सीखने की डायरी', paused:'विराम', resume:'खेल जारी रखें', changeSubject:'विषय बदलें', restart:'मिशन फिर शुरू करें', sensitivity:'निशाना संवेदनशीलता', volume:'आवाज़', quality:'ग्राफ़िक्स गुणवत्ता', shake:'सिनेमाई कैमरा कंपन', retry:'फिर प्रयास करें', journalReport:'डायरी और रिपोर्ट', hint:'संकेत दिख करें', hintDone:'संकेत दिखाया गया', langApplied:'भाषा लागू', resultRetry:'विषय बदलकर फिर प्रयास करें',
    subjects:{math:'गणित',physics:'भौतिकी',chemistry:'रसायन',biology:'जीवविज्ञान',history:'इतिहास',english:'अंग्रेज़ी',programming:'प्रोग्रामिंग',networks:'नेटवर्क',mixed:'सभी विषय'} },
  ur: { setup:'مشن کی تیاری', start:'مشن شروع کریں', hero:'ہیرو منتخب کریں', pName:'کردار کا نام', age:'عمر اور تعلیمی مرحلہ', stage:'تعلیمی مرحلہ', subjectTitle:'پہیلی کا مضمون', subjectHint:'ہر مضمون میں آپ کی عمر کے مطابق سوالات', outcome:'سیکھنے کا نتیجہ', record:'سیکھنے کی ڈائری', calm:'پرسکون موڈ', calmDesc:'سوچنے کے لیے زیادہ وقت اور کم چمک یا اچانک آوازیں', language:'زبان', nowChapter:'موجودہ باب', subject:'مضمون', points:'نقاط', streak:'سلسلہ', map:'شہر کا نقشہ', journal:'سیکھنے کی ڈائری', paused:'روکا گیا', resume:'کھیل جاری رکھیں', changeSubject:'مضمون بدلیں', restart:'مشن دوبارہ شروع کریں', sensitivity:'نشانہ حساسیت', volume:'آواز', quality:'گرافکس معیار', shake:'سینمائی کیمرہ ہلچل', retry:'دوبارہ کوشش کریں', journalReport:'ڈائری اور رپورٹ', hint:'اشارہ دکھائیں', hintDone:'اشارہ دکھایا گیا', langApplied:'زبان لاگو', resultRetry:'مضمون بدلیں اور دوبارہ شروع کریں',
    subjects:{math:'ریاضی',physics:'طبیعیات',chemistry:'کیمیا',biology:'حیاتیات',history:'تاریخ',english:'انگریزی',programming:'پروگرامنگ',networks:'نیٹ ورک',mixed:'تمام مضامین'} },
  fa: { setup:'آماده‌سازی مأموریت', start:'شروع مأموریت', hero:'قهرمان را انتخاب کنید', pName:'نام شخصیت', age:'سن و مقطع تحصیلی', stage:'مقطع تحصیلی', subjectTitle:'موضوع معماها', subjectHint:'پرسش‌های مناسب سن شما در همه درس‌ها', outcome:'نتیجه یادگیری', record:'دفتر یادگیری', calm:'حالت آرام', calmDesc:'زمان بیشتر برای فکر و نورهای کمتر و صداهای ناگهانی کمتر', language:'زبان', nowChapter:'فصل جاری', subject:'درس', points:'امتیاز', streak:'زنجیره', map:'نقشه شهر', journal:'دفتر یادگیری', paused:'متوقف', resume:'ادامه بازی', changeSubject:'تغییر درس', restart:'شروع دوباره مأموریت', sensitivity:'حساسیت نشانه‌روی', volume:'صدا', quality:'کیفیت گرافیک', shake:'لرزش سینمایی دوربین', retry:'تلاش دوباره', journalReport:'دفتر و گزارش', hint:'نمایش راهنمایی', hintDone:'راهنمایی نمایش داده شد', langApplied:'زبان اعمال شد', resultRetry:'تغییر درس و تلاش دوباره',
    subjects:{math:'ریاضی',physics:'فیزیک',chemistry:'شیمی',biology:'زیست‌شناسی',history:'تاریخ',english:'انگلیسی',programming:'برنامه‌نویسی',networks:'شبکه‌ها',mixed:'همه درس‌ها'} },
  he: { setup:'הכנת משימה', start:'התחל משימה', hero:'בחר גיבור', pName:'שם דמות', age:'גיל ושלב לימודי', stage:'שלב לימודי', subjectTitle:'מקצוע החידות', subjectHint:'שאלות מתאימות לגילך בכל המקצועות', outcome:'תוצאת למידה', record:'יומן למידה', calm:'מצב רגוע', calmDesc:'זמן חשיבה ארוך יותר ופחות הבזקים וצלילים פתאומיים', language:'שפה', nowChapter:'פרק נוכחי', subject:'מקצוע', points:'נקודות', streak:'רצף', map:'מפת העיר', journal:'יומן למידה', paused:'השהיה', resume:'המשך משחק', changeSubject:'החלף מקצוע', restart:'התחל משימה מחדש', sensitivity:'רגישות כוונון', volume:'עוצמת קול', quality:'איכות גרפיקה', shake:'רעידת מצלמה קולנועית', retry:'נסה שוב', journalReport:'יומן ודוח', hint:'הצג רמז', hintDone:'הרמז הוצג', langApplied:'השפה הוחלה', resultRetry:'החלף מקצוע ונסה שוב',
    subjects:{math:'מתמטיקה',physics:'פיזיקה',chemistry:'כימיה',biology:'ביולוגיה',history:'היסטוריה',english:'אנגלית',programming:'תכנות',networks:'רשתות',mixed:'כל המקצועות'} },
  id: { setup:'Siapkan Misi', start:'Mulai Misi', hero:'Pilih Pahlawan', pName:'Nama Karakter', age:'Usia & Jenjang Sekolah', stage:'Jenjang Sekolah', subjectTitle:'Mata Pelajaran Teka-teki', subjectHint:'Soal sesuai usia Anda di semua mata pelajaran', outcome:'Hasil Pembelajaran', record:'Jurnal Pembelajaran', calm:'Mode Tenang', calmDesc:'Waktu berpikir lebih lama dan kilatan atau suara mendadak lebih sedikit', language:'Bahasa', nowChapter:'Bab Saat Ini', subject:'Mata Pelajaran', points:'Poin', streak:'Rangkaian', map:'Peta Kota', journal:'Jurnal Pembelajaran', paused:'Jeda', resume:'Lanjutkan', changeSubject:'Ganti Mata Pelajaran', restart:'Mulai Ulang Misi', sensitivity:'Sensitivitas Bidik', volume:'Volume', quality:'Kualitas Grafis', shake:'Guncangan Kamera Sinematik', retry:'Coba Lagi', journalReport:'Jurnal & Laporan', hint:'Tampilkan Petunjuk', hintDone:'Petunjuk Ditampilkan', langApplied:'Bahasa Diterapkan', resultRetry:'Ganti Mapel & Coba Lagi',
    subjects:{math:'Matematika',physics:'Fisika',chemistry:'Kimia',biology:'Biologi',history:'Sejarah',english:'Inggris',programming:'Pemrograman',networks:'Jaringan',mixed:'Semua Mapel'} }
};

function languageInfo(code) {
  return SUPPORTED_LANGUAGES.find((l) => l.code === code) || SUPPORTED_LANGUAGES[0];
}

function t(key) {
  const d = UI_STRINGS[SETTINGS.lang] || UI_STRINGS.en;
  return d[key] || UI_STRINGS.en[key] || UI_STRINGS.ar[key] || key;
}

function localizedSubjectName(key) {
  const d = UI_STRINGS[SETTINGS.lang] || UI_STRINGS.en;
  return (d.subjects && d.subjects[key]) || UI_STRINGS.en.subjects[key] || (SUBJECT_META[key] && SUBJECT_META[key].name) || key;
}

function populateLanguageSelects() {
  document.querySelectorAll('.lang-select').forEach((sel) => {
    if (!sel.options.length) {
      for (const lang of SUPPORTED_LANGUAGES) {
        const opt = document.createElement('option');
        opt.value = lang.code;
        opt.textContent = lang.name;
        sel.appendChild(opt);
      }
    }
    sel.value = SETTINGS.lang || 'ar';
  });
}

function applyLanguage(lang, silent = false) {
  const info = languageInfo(lang);
  SETTINGS.lang = info.code;
  saveSettings();
  document.documentElement.lang = info.code;
  document.documentElement.dir = info.dir;
  if (document.body) {
    document.body.dataset.lang = info.code;
    document.body.dataset.dir = info.dir;
  }
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    el.textContent = t(el.dataset.i18n);
  });
  // Subject chips on the start screen (their <b> holds the subject name)
  document.querySelectorAll('#start-screen [data-subject]').forEach((chip) => {
    const b = chip.querySelector('b');
    if (b) b.textContent = localizedSubjectName(chip.dataset.subject);
  });
  populateLanguageSelects();
  if (GAME.hud) {
    if (typeof GAME.hud.buildModalSubjects === 'function') GAME.hud.buildModalSubjects();
    if (typeof GAME.hud.markSubject === 'function') {
      GAME.hud.markSubject(GAME.hud.el.startSubjectGrid, state.subject);
      GAME.hud.markSubject(GAME.hud.el.subjectGrid, state.subject);
    }
    if (typeof GAME.hud.syncLearningPreview === 'function') GAME.hud.syncLearningPreview();
    if (typeof GAME.hud.refreshCharacterUI === 'function') GAME.hud.refreshCharacterUI();
  }
  if (!silent) toast(`${t('langApplied')}: ${info.name}`, 'success');
}

GAME.applyLanguage = applyLanguage;
GAME.t = t;
GAME.languages = SUPPORTED_LANGUAGES;
