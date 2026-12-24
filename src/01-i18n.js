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
  ar: {mapTitle:'خريطة المدينة', mapNorth:'الشمال', mapYou:'موقعك', mapTarget:'الهدف', mapDone:'مكتمل', mapLocked:'مغلق', mapCloseHint:'للإغلاق', mapOr:'أو',  setup:'إعداد المهمة', start:'ابدأ المهمة', hero:'اختر البطل', pName:'اسم الشخصية', age:'العمر والمرحلة الدراسية', stage:'المرحلة الدراسية', subjectTitle:'مادة الألغاز', subjectHint:'أسئلة مناسبة لعمرك في كل المواد', outcome:'ناتج التعلم', record:'سجل التعلم', calm:'وضع التهدئة', calmDesc:'وقت أطول للأسئلة وتقليل الوميض والأصوات المفاجئة', language:'اللغة', nowChapter:'الفصل الحالي', subject:'المادة', points:'النقاط', streak:'التتابع', map:'خريطة المدينة', journal:'سجل التعلم', paused:'توقف مؤقت', resume:'متابعة اللعب', changeSubject:'تغيير مادة الألغاز', restart:'إعادة بدء المهمة', sensitivity:'حساسية التصويب', volume:'مستوى الصوت', quality:'جودة الرسوميات', shake:'الاهتزاز السينمائي للكاميرا', retry:'محاولة جديدة', journalReport:'سجل التعلم والتقرير', hint:'عرض تلميح', hintDone:'تم عرض التلميح', langApplied:'تم تطبيق اللغة', resultRetry:'تغيير المادة وإعادة المحاولة', heroMale:'ولد', heroFemale:'بنت', selectedHero:'المختار', yearsOld:'سنة', middleOnly:'المرحلة المتوسطة فقط', heroDescJ:'رامٍ هادئ. مهارة «التركيز» تضاعف الضرر وتبطئ العالم.', heroDescL:'سريعة وحيّة. مهارة «الأدرينالين» تمنحها سرعة ودرعًا مؤقتًا.', health:'صحة', accuracyWord:'دقة', speed:'سرعة', copyReport:'نسخ تقرير التعلم', downloadReport:'تنزيل التقرير (.txt)', journalLocal:'يُحفظ التقرير في متصفحك فقط ولا يُرسل لأي خادم.', chapterSites:'المواقع الخمسة', close:'إغلاق', objectiveHint:'اتبع العمود الضوئي وادخل الموقع', reloadBtn:'تعبئة', reloadHint:'تعبئة الذخيرة...', switchTo:'التبديل إلى', puzzleSubjectName:'مادة الألغاز',
    subjects:{math:'الرياضيات',physics:'الفيزياء',chemistry:'الكيمياء',biology:'الأحياء',history:'التاريخ',english:'الإنجليزية',programming:'البرمجة',networks:'الشبكات',mixed:'الاختبار الشامل'} },
  en: {mapTitle:'City Map', mapNorth:'North', mapYou:'You are here', mapTarget:'Target', mapDone:'Complete', mapLocked:'Locked', mapCloseHint:'to close', mapOr:'or',  setup:'Mission Setup', start:'Start Mission', hero:'Choose Hero', pName:'Character Name', age:'Age & School Stage', stage:'School Stage', subjectTitle:'Puzzle Subject', subjectHint:'Questions suited to your age in every subject', outcome:'Learning Outcome', record:'Learning Journal', calm:'Calm Mode', calmDesc:'Longer thinking time and fewer flashes or sudden sounds', language:'Language', nowChapter:'Current Chapter', subject:'Subject', points:'Points', streak:'Streak', map:'City Map', journal:'Learning Journal', paused:'Paused', resume:'Resume Play', changeSubject:'Change Puzzle Subject', restart:'Restart Mission', sensitivity:'Aim Sensitivity', volume:'Volume', quality:'Graphics Quality', shake:'Cinematic Camera Shake', retry:'Try Again', journalReport:'Learning Journal & Report', hint:'Show Hint', hintDone:'Hint Shown', langApplied:'Language Applied', resultRetry:'Change Subject & Retry', heroMale:'boy', heroFemale:'girl', selectedHero:'Selected', yearsOld:'years old', middleOnly:'Middle school only', heroDescJ:'Calm marksman. "Focus" doubles damage and slows time.', heroDescL:'Fast and agile. "Adrenaline" grants speed and a temporary shield.', health:'Health', accuracyWord:'Accuracy', speed:'Speed', copyReport:'Copy Learning Report', downloadReport:'Download Report (.txt)', journalLocal:'The report stays in your browser only and is never sent to a server.', chapterSites:'The Five Sites', close:'Close', objectiveHint:'Follow the light column and enter the site', reloadBtn:'Reload', reloadHint:'Reloading...', switchTo:'Switch to', puzzleSubjectName:'Puzzle Subject',
    subjects:{math:'Math',physics:'Physics',chemistry:'Chemistry',biology:'Biology',history:'History',english:'English',programming:'Programming',networks:'Networks',mixed:'All Subjects'} },
  fr: { setup:'Préparer la mission', start:'Commencer la mission', hero:'Choisir le héros', pName:'Nom du personnage', age:'Âge et niveau scolaire', stage:'Niveau scolaire', subjectTitle:'Matière des énigmes', subjectHint:'Des questions adaptées à ton âge dans toutes les matières', outcome:'Objectif d’apprentissage', record:'Journal d’apprentissage', calm:'Mode calme', calmDesc:'Plus de temps pour réfléchir, moins de flashs et de sons brusques', language:'Langue', nowChapter:'Chapitre actuel', subject:'Matière', points:'Points', streak:'Série', map:'Carte de la ville', journal:'Journal d’apprentissage', paused:'Pause', resume:'Reprendre', changeSubject:'Changer de matière', restart:'Recommencer la mission', sensitivity:'Sensibilité de visée', volume:'Volume', quality:'Qualité graphique', shake:'Secousse cinématique', retry:'Réessayer', journalReport:'Journal et rapport', hint:'Afficher l’indice', hintDone:'Indice affiché', langApplied:'Langue appliquée', resultRetry:'Changer de matière et réessayer', heroMale:'garçon', heroFemale:'fille', selectedHero:'Choisi', yearsOld:'ans', middleOnly:'Collège uniquement', heroDescJ:'Tireur calme. « Concentration » double les dégâts et ralentit le temps.', heroDescL:'Rapide et vive. « Adrénaline » donne vitesse et bouclier temporaire.', health:'Santé', accuracyWord:'Précision', speed:'Vitesse', copyReport:'Copier le rapport', downloadReport:'Télécharger le rapport (.txt)', journalLocal:'Le rapport reste dans votre navigateur, jamais envoyé à un serveur.', chapterSites:'Les cinq sites', close:'Fermer', objectiveHint:'Suis la colonne de lumière et entre dans le site', reloadBtn:'Recharger', reloadHint:'Rechargement...', switchTo:'Basculer vers', puzzleSubjectName:'Matière des énigmes',
    subjects:{math:'Maths',physics:'Physique',chemistry:'Chimie',biology:'Biologie',history:'Histoire',english:'Anglais',programming:'Programmation',networks:'Réseaux',mixed:'Toutes matières'} },
  es: { setup:'Preparar la misión', start:'Iniciar misión', hero:'Elige héroe', pName:'Nombre del personaje', age:'Edad y etapa escolar', stage:'Etapa escolar', subjectTitle:'Asignatura de acertijos', subjectHint:'Preguntas adecuadas para tu edad en todas las materias', outcome:'Resultado de aprendizaje', record:'Diario de aprendizaje', calm:'Modo tranquilo', calmDesc:'Más tiempo para pensar y menos destellos o sonidos bruscos', language:'Idioma', nowChapter:'Capítulo actual', subject:'Asignatura', points:'Puntos', streak:'Racha', map:'Mapa de la ciudad', journal:'Diario de aprendizaje', paused:'Pausa', resume:'Continuar', changeSubject:'Cambiar asignatura', restart:'Reiniciar misión', sensitivity:'Sensibilidad de mira', volume:'Volumen', quality:'Calidad gráfica', shake:'Sacudida cinematográfica', retry:'Intentar de nuevo', journalReport:'Diario e informe', hint:'Mostrar pista', hintDone:'Pista mostrada', langApplied:'Idioma aplicado', resultRetry:'Cambiar asignatura y reintentar', heroMale:'niño', heroFemale:'niña', selectedHero:'Seleccionado', yearsOld:'años', middleOnly:'Solo secundaria', heroDescJ:'Tirador tranquilo. «Enfoque» duplica el daño y ralentiza el tiempo.', heroDescL:'Rápida y ágil. «Adrenalina» otorga velocidad y escudo temporal.', health:'Salud', accuracyWord:'Precisión', speed:'Velocidad', copyReport:'Copiar informe', downloadReport:'Descargar informe (.txt)', journalLocal:'El informe permanece solo en tu navegador y nunca se envía a un servidor.', chapterSites:'Los cinco sitios', close:'Cerrar', objectiveHint:'Sigue la columna de luz y entra al sitio', reloadBtn:'Recargar', reloadHint:'Recargando...', switchTo:'Cambiar a', puzzleSubjectName:'Asignatura de acertijos',
    subjects:{math:'Matemáticas',physics:'Física',chemistry:'Química',biology:'Biología',history:'Historia',english:'Inglés',programming:'Programación',networks:'Redes',mixed:'Todas las materias'} },
  de: { setup:'Mission vorbereiten', start:'Mission starten', hero:'Held wählen', pName:'Charaktername', age:'Alter und Schulstufe', stage:'Schulstufe', subjectTitle:'Rätselfach', subjectHint:'Fragen passend zu deinem Alter in allen Fächern', outcome:'Lernziel', record:'Lerntagebuch', calm:'Ruhiger Modus', calmDesc:'Mehr Denkzeit und weniger Blitze oder plötzliche Geräusche', language:'Sprache', nowChapter:'Aktuelles Kapitel', subject:'Fach', points:'Punkte', streak:'Serie', map:'Stadtkarte', journal:'Lerntagebuch', paused:'Pausiert', resume:'Weiterspielen', changeSubject:'Fach wechseln', restart:'Mission neu starten', sensitivity:'Zielempfindlichkeit', volume:'Lautstärke', quality:'Grafikqualität', shake:'Filmische Kamerabewegung', retry:'Erneut versuchen', journalReport:'Lerntagebuch & Bericht', hint:'Hinweis zeigen', hintDone:'Hinweis gezeigt', langApplied:'Sprache angewendet', resultRetry:'Fach wechseln & neu starten', heroMale:'Junge', heroFemale:'Mädchen', selectedHero:'Gewählt', yearsOld:'Jahre', middleOnly:'Nur Mittelschule', heroDescJ:'Ruhiger Schütze. „Fokus“ verdoppelt Schaden und verlangsamt die Zeit.', heroDescL:'Schnell und wendig. „Adrenalin“ gibt Tempo und einen temporären Schild.', health:'Gesundheit', accuracyWord:'Genauigkeit', speed:'Tempo', copyReport:'Bericht kopieren', downloadReport:'Bericht herunterladen (.txt)', journalLocal:'Der Bericht bleibt nur in deinem Browser und wird nie an einen Server gesendet.', chapterSites:'Die fünf Orte', close:'Schließen', objectiveHint:'Folge der Lichtsäule und betrete den Ort', reloadBtn:'Nachladen', reloadHint:'Nachladen...', switchTo:'Wechseln zu', puzzleSubjectName:'Rätselfach',
    subjects:{math:'Mathe',physics:'Physik',chemistry:'Chemie',biology:'Biologie',history:'Geschichte',english:'Englisch',programming:'Programmieren',networks:'Netzwerke',mixed:'Alle Fächer'} },
  tr: { setup:'Görevi Hazırla', start:'Göreve Başla', hero:'Kahramanı Seç', pName:'Karakter Adı', age:'Yaş ve Eğitim Seviyesi', stage:'Eğitim Seviyesi', subjectTitle:'Bulmaca Dersi', subjectHint:'Her derste yaşına uygun sorular', outcome:'Öğrenme Çıktısı', record:'Öğrenme Günlüğü', calm:'Sakin Mod', calmDesc:'Düşünmek için daha fazla zaman, daha az flaş ve ani ses', language:'Dil', nowChapter:'Geçerli Bölüm', subject:'Ders', points:'Puan', streak:'Seri', map:'Şehir Haritası', journal:'Öğrenme Günlüğü', paused:'Duraklatıldı', resume:'Oyuna Devam Et', changeSubject:'Dersi Değiştir', restart:'Görevi Yeniden Başlat', sensitivity:'Nişan Hassasiyeti', volume:'Ses', quality:'Grafik Kalitesi', shake:'Sinematik Kamera Sallantısı', retry:'Tekrar Dene', journalReport:'Günlük ve Rapor', hint:'İpucunu Göster', hintDone:'İpucu Gösterildi', langApplied:'Dil Uygulandı', resultRetry:'Dersi Değiştir ve Yeniden Dene', heroMale:'erkek', heroFemale:'kız', selectedHero:'Seçili', yearsOld:'yaşında', middleOnly:'Yalnızca ortaokul', heroDescJ:'Sakin keskin nişancı. «Odak» hasarı ikiye katlar ve zamanı yavaşlatır.', heroDescL:'Hızlı ve çevik. «Adrenalin» hız ve geçici kalkan verir.', health:'Sağlık', accuracyWord:'İsabet', speed:'Hız', copyReport:'Raporu Kopyala', downloadReport:'Raporu İndir (.txt)', journalLocal:'Rapor yalnızca tarayıcınızda kalır ve hiçbir sunucuya gönderilmez.', chapterSites:'Beş Konum', close:'Kapat', objectiveHint:'Işık sütununu takip et ve konuma gir', reloadBtn:'Yeniden Doldur', reloadHint:'Yeniden dolduruluyor...', switchTo:'Geç:', puzzleSubjectName:'Bulmaca Dersi',
    subjects:{math:'Matematik',physics:'Fizik',chemistry:'Kimya',biology:'Biyoloji',history:'Tarih',english:'İngilizce',programming:'Programlama',networks:'Ağlar',mixed:'Tüm Dersler'} },
  pt: { setup:'Preparar a Missão', start:'Iniciar Missão', hero:'Escolher Herói', pName:'Nome do Personagem', age:'Idade e Etapa Escolar', stage:'Etapa Escolar', subjectTitle:'Disciplina dos Enigmas', subjectHint:'Perguntas adequadas à sua idade em todas as disciplinas', outcome:'Resultado de Aprendizagem', record:'Diário de Aprendizagem', calm:'Modo Calmo', calmDesc:'Mais tempo para pensar e menos flashes ou sons bruscos', language:'Idioma', nowChapter:'Capítulo Atual', subject:'Disciplina', points:'Pontos', streak:'Sequência', map:'Mapa da Cidade', journal:'Diário de Aprendizagem', paused:'Pausado', resume:'Continuar', changeSubject:'Trocar Disciplina', restart:'Reiniciar Missão', sensitivity:'Sensibilidade da Mira', volume:'Volume', quality:'Qualidade Gráfica', shake:'Tremida Cinematográfica', retry:'Tentar Novamente', journalReport:'Diário e Relatório', hint:'Mostrar Dica', hintDone:'Dica Mostrada', langApplied:'Idioma Aplicado', resultRetry:'Trocar Disciplina e Reiniciar', heroMale:'menino', heroFemale:'menina', selectedHero:'Selecionado', yearsOld:'anos', middleOnly:'Apenas ensino fundamental II', heroDescJ:'Atirador calmo. «Foco» dobra o dano e desacelera o tempo.', heroDescL:'Rápida e ágil. «Adrenalina» concede velocidade e escudo temporário.', health:'Vida', accuracyWord:'Precisão', speed:'Velocidade', copyReport:'Copiar Relatório', downloadReport:'Baixar Relatório (.txt)', journalLocal:'O relatório fica apenas no seu navegador e nunca é enviado a um servidor.', chapterSites:'Os Cinco Locais', close:'Fechar', objectiveHint:'Siga a coluna de luz e entre no local', reloadBtn:'Recarregar', reloadHint:'Recarregando...', switchTo:'Trocar para', puzzleSubjectName:'Disciplina dos Enigmas',
    subjects:{math:'Matemática',physics:'Física',chemistry:'Química',biology:'Biologia',history:'História',english:'Inglês',programming:'Programação',networks:'Redes',mixed:'Todas as Disciplinas'} },
  ru: { setup:'Настройка миссии', start:'Начать миссию', hero:'Выберите героя', pName:'Имя персонажа', age:'Возраст и этап обучения', stage:'Этап обучения', subjectTitle:'Предмет загадок', subjectHint:'Вопросы по вашему возрасту во всех предметах', outcome:'Результат обучения', record:'Дневник обучения', calm:'Спокойный режим', calmDesc:'Больше времени на размышление и меньше вспышек и резких звуков', language:'Язык', nowChapter:'Текущая глава', subject:'Предмет', points:'Очки', streak:'Серия', map:'Карта города', journal:'Дневник обучения', paused:'Пауза', resume:'Продолжить', changeSubject:'Сменить предмет', restart:'Начать миссию заново', sensitivity:'Чувствительность прицеливания', volume:'Громкость', quality:'Качество графики', shake:'Кинематографическая тряска камеры', retry:'Попробовать снова', journalReport:'Дневник и отчёт', hint:'Показать подсказку', hintDone:'Подсказка показана', langApplied:'Язык применён', resultRetry:'Сменить предмет и повторить', heroMale:'мальчик', heroFemale:'девочка', selectedHero:'Выбран', yearsOld:'лет', middleOnly:'Только средняя школа', heroDescJ:'Спокойный стрелок. «Фокус» удваивает урон и замедляет время.', heroDescL:'Быстрая и ловкая. «Адреналин» даёт скорость и временный щит.', health:'Здоровье', accuracyWord:'Точность', speed:'Скорость', copyReport:'Копировать отчёт', downloadReport:'Скачать отчёт (.txt)', journalLocal:'Отчёт остаётся только в вашем браузере и никогда не отправляется на сервер.', chapterSites:'Пять объектов', close:'Закрыть', objectiveHint:'Следуйте за световым столбом и войдите на объект', reloadBtn:'Перезарядка', reloadHint:'Перезарядка...', switchTo:'Переключить на', puzzleSubjectName:'Предмет загадок',
    subjects:{math:'Математика',physics:'Физика',chemistry:'Химия',biology:'Биология',history:'История',english:'Английский',programming:'Программирование',networks:'Сети',mixed:'Все предметы'} },
  zh: { setup:'任务准备', start:'开始任务', hero:'选择英雄', pName:'角色名称', age:'年龄与学段', stage:'学段', subjectTitle:'谜题学科', subjectHint:'适合你年龄的各学科问题', outcome:'学习目标', record:'学习日志', calm:'平静模式', calmDesc:'思考时间更长，闪光和突发声音更少', language:'语言', nowChapter:'当前章节', subject:'学科', points:'分数', streak:'连击', map:'城市地图', journal:'学习日志', paused:'已暂停', resume:'继续游戏', changeSubject:'更换学科', restart:'重新开始任务', sensitivity:'瞄准灵敏度', volume:'音量', quality:'画面质量', shake:'电影镜头晃动', retry:'重试', journalReport:'学习日志与报告', hint:'显示提示', hintDone:'提示已显示', langApplied:'语言已应用', resultRetry:'更换学科并重试', heroMale:'男孩', heroFemale:'女孩', selectedHero:'已选', yearsOld:'岁', middleOnly:'仅初中', heroDescJ:'沉稳射手。「专注」使伤害翻倍并减缓时间。', heroDescL:'快速灵活。「肾上腺素」提供速度和临时护盾。', health:'生命', accuracyWord:'命中', speed:'速度', copyReport:'复制报告', downloadReport:'下载报告 (.txt)', journalLocal:'报告仅保存在您的浏览器中，绝不发送到服务器。', chapterSites:'五个地点', close:'关闭', objectiveHint:'跟随光柱进入地点', reloadBtn:'装弹', reloadHint:'装弹中...', switchTo:'切换到', puzzleSubjectName:'谜题学科',
    subjects:{math:'数学',physics:'物理',chemistry:'化学',biology:'生物',history:'历史',english:'英语',programming:'编程',networks:'网络',mixed:'全部学科'} },
  ja: { setup:'ミッション準備', start:'ミッション開始', hero:'ヒーローを選択', pName:'キャラクター名', age:'年齢と学年', stage:'学年', subjectTitle:'パズル科目', subjectHint:'全年齢に合った各科目の問題', outcome:'学習目標', record:'学習ジャーナル', calm:'穏やかモード', calmDesc:'考える時間が長く、閃光や突然の音が少ない', language:'言語', nowChapter:'現在の章', subject:'科目', points:'ポイント', streak:'連続正解', map:'街の地図', journal:'学習ジャーナル', paused:'一時停止', resume:'再開', changeSubject:'科目を変更', restart:'ミッション再開', sensitivity:'照準感度', volume:'音量', quality:'画質', shake:'シネマティックカメラ揺れ', retry:'再試行', journalReport:'ジャーナルとレポート', hint:'ヒントを表示', hintDone:'ヒント表示済み', langApplied:'言語を適用しました', resultRetry:'科目変更してリトライ', heroMale:'男の子', heroFemale:'女の子', selectedHero:'選択中', yearsOld:'歳', middleOnly:'中学校のみ', heroDescJ:'冷静な狙撃手。「集中」でダメージ2倍、時間スロー。', heroDescL:'素早く機敏。「アドレナリン」で速度と一時シールド。', health:'体力', accuracyWord:'命中率', speed:'速度', copyReport:'レポートをコピー', downloadReport:'レポートをダウンロード (.txt)', journalLocal:'レポートはブラウザ内にのみ保存され、サーバーへ送信されません。', chapterSites:'5つの場所', close:'閉じる', objectiveHint:'光の柱に従って場所に入ってください', reloadBtn:'リロード', reloadHint:'リロード中...', switchTo:'切り替え先', puzzleSubjectName:'パズル科目',
    subjects:{math:'数学',physics:'物理',chemistry:'化学',biology:'生物',history:'歴史',english:'英語',programming:'プログラミング',networks:'ネットワーク',mixed:'全科目'} },
  ko: { setup:'미션 준비', start:'미션 시작', hero:'영웅 선택', pName:'캐릭터 이름', age:'나이와 학년', stage:'학년', subjectTitle:'퍼즐 과목', subjectHint:'나이에 맞는 모든 과목 문제', outcome:'학습 목표', record:'학습 일지', calm:'차분한 모드', calmDesc:'생각할 시간은 더 길게, 섬광과 갑작스러운 소리는 더 적게', language:'언어', nowChapter:'현재 챕터', subject:'과목', points:'점수', streak:'연속 정답', map:'도시 지도', journal:'학습 일지', paused:'일시 정지', resume:'계속하기', changeSubject:'과목 변경', restart:'미션 재시작', sensitivity:'조준 감도', volume:'볼륨', quality:'그래픽 품질', shake:'영화 같은 카메라 흔들림', retry:'다시 시도', journalReport:'일지와 보고서', hint:'힌트 보기', hintDone:'힌트 표시됨', langApplied:'언어 적용됨', resultRetry:'과목 변경 후 재시도', heroMale:'남자', heroFemale:'여자', selectedHero:'선택됨', yearsOld:'세', middleOnly:'중학교만', heroDescJ:'침착한 사수. "집중"은 피해 2배와 시간 замед춤.', heroDescL:'빠르고 민첩함. "아드레날린"은 속도와 임시 방패 제공.', health:'체력', accuracyWord:'명중률', speed:'속도', copyReport:'보고서 복사', downloadReport:'보고서 다운로드 (.txt)', journalLocal:'보고서는 브라우저에만 저장되며 서버로 전송되지 않습니다.', chapterSites:'다섯 장소', close:'닫기', objectiveHint:'빛 기둥을 따라 장소로 들어가세요', reloadBtn:'재장전', reloadHint:'재장전 중...', switchTo:'교체 대상', puzzleSubjectName:'퍼즐 과목',
    subjects:{math:'수학',physics:'물리',chemistry:'화학',biology:'생물',history:'역사',english:'영어',programming:'프로그래밍',networks:'네트워크',mixed:'모든 과목'} },
  hi: { setup:'मिशन सेटअप', start:'मिशन शुरू करें', hero:'हीरो चुनें', pName:'चरित्र का नाम', age:'आयु और कक्षा स्तर', stage:'कक्षा स्तर', subjectTitle:'पहेली विषय', subjectHint:'हर विषय में आपकी उम्र के उपयुक्त प्रश्न', outcome:'सीखने का परिणाम', record:'सीखने की डायरी', calm:'शांत मोड', calmDesc:'सोचने के लिए अधिक समय और कम चमक या अचानक ध्वनियाँ', language:'भाषा', nowChapter:'वर्तमान अध्याय', subject:'विषय', points:'अंक', streak:'श्रृंखला', map:'शहर का मानचित्र', journal:'सीखने की डायरी', paused:'विराम', resume:'खेल जारी रखें', changeSubject:'विषय बदलें', restart:'मिशन फिर शुरू करें', sensitivity:'निशाना संवेदनशीलता', volume:'आवाज़', quality:'ग्राफ़िक्स गुणवत्ता', shake:'सिनेमाई कैमरा कंपन', retry:'फिर प्रयास करें', journalReport:'डायरी और रिपोर्ट', hint:'संकेत दिख करें', hintDone:'संकेत दिखाया गया', langApplied:'भाषा लागू', resultRetry:'विषय बदलकर फिर प्रयास करें', heroMale:'लड़का', heroFemale:'लड़की', selectedHero:'चुना गया', yearsOld:'वर्ष', middleOnly:'केवल माध्यमिक विद्यालय', heroDescJ:'शांत निशानेबाज़। "फोकस" क्षति दोगुनी करता है और समय धीमा करता है।', heroDescL:'तेज़ और फुर्तीली। "एड्रेनलिन" गति और अस्थायी ढाल देता है।', health:'स्वास्थ्य', accuracyWord:'सटीकता', speed:'गति', copyReport:'रिपोर्ट कॉपी करें', downloadReport:'रिपोर्ट डाउनलोड करें (.txt)', journalLocal:'रिपोर्ट केवल आपके ब्राउज़र में रहती है और कभी सर्वर पर नहीं भेजी जाती।', chapterSites:'पाँच स्थान', close:'बंद करें', objectiveHint:'प्रकाश स्तंभ का पीछा करें और स्थान में प्रवेश करें', reloadBtn:'फिर भरें', reloadHint:'फिर भরা जा रहा है...', switchTo:'बदलें:', puzzleSubjectName:'पहेली विषय',
    subjects:{math:'गणित',physics:'भौतिकी',chemistry:'रसायन',biology:'जीवविज्ञान',history:'इतिहास',english:'अंग्रेज़ी',programming:'प्रोग्रामिंग',networks:'नेटवर्क',mixed:'सभी विषय'} },
  ur: { setup:'مشن کی تیاری', start:'مشن شروع کریں', hero:'ہیرو منتخب کریں', pName:'کردار کا نام', age:'عمر اور تعلیمی مرحلہ', stage:'تعلیمی مرحلہ', subjectTitle:'پہیلی کا مضمون', subjectHint:'ہر مضمون میں آپ کی عمر کے مطابق سوالات', outcome:'سیکھنے کا نتیجہ', record:'سیکھنے کی ڈائری', calm:'پرسکون موڈ', calmDesc:'سوچنے کے لیے زیادہ وقت اور کم چمک یا اچانک آوازیں', language:'زبان', nowChapter:'موجودہ باب', subject:'مضمون', points:'نقاط', streak:'سلسلہ', map:'شہر کا نقشہ', journal:'سیکھنے کی ڈائری', paused:'روکا گیا', resume:'کھیل جاری رکھیں', changeSubject:'مضمون بدلیں', restart:'مشن دوبارہ شروع کریں', sensitivity:'نشانہ حساسیت', volume:'آواز', quality:'گرافکس معیار', shake:'سینمائی کیمرہ ہلچل', retry:'دوبارہ کوشش کریں', journalReport:'ڈائری اور رپورٹ', hint:'اشارہ دکھائیں', hintDone:'اشارہ دکھایا گیا', langApplied:'زبان لاگو', resultRetry:'مضمون بدلیں اور دوبارہ شروع کریں', heroMale:'لڑکا', heroFemale:'لڑکی', selectedHero:'منتخب', yearsOld:'سال', middleOnly:'صرف مڈل اسکول', heroDescJ:'پرسکون نشانے باز۔ «توجہ» نقصان دوگنا اور وقت سست کرتی ہے۔', heroDescL:'تیز اور پھرتیلی۔ «ایڈرینلین» رفتار اور عارضی ڈھال دیتی ہے۔', health:'صحت', accuracyWord:'درستگی', speed:'رفتار', copyReport:'رپورٹ کاپی کریں', downloadReport:'رپورٹ ڈاؤن لوڈ کریں (.txt)', journalLocal:'رپورٹ صرف آپ کے براؤزر میں رہتی ہے اور کبھی سرور پر نہیں بھیجی جاتی۔', chapterSites:'پانچ مقامات', close:'بند کریں', objectiveHint:'روشنی کے ستون کی پیروی کریں اور مقام میں داخل ہوں', reloadBtn:'دوبارہ بھرنا', reloadHint:'دوبارہ بھر رہے ہیں...', switchTo:'تبدیل کریں:', puzzleSubjectName:'پہیلی کا مضمون',
    subjects:{math:'ریاضی',physics:'طبیعیات',chemistry:'کیمیا',biology:'حیاتیات',history:'تاریخ',english:'انگریزی',programming:'پروگرامنگ',networks:'نیٹ ورک',mixed:'تمام مضامین'} },
  fa: { setup:'آماده‌سازی مأموریت', start:'شروع مأموریت', hero:'قهرمان را انتخاب کنید', pName:'نام شخصیت', age:'سن و مقطع تحصیلی', stage:'مقطع تحصیلی', subjectTitle:'موضوع معماها', subjectHint:'پرسش‌های مناسب سن شما در همه درس‌ها', outcome:'نتیجه یادگیری', record:'دفتر یادگیری', calm:'حالت آرام', calmDesc:'زمان بیشتر برای فکر و نورهای کمتر و صداهای ناگهانی کمتر', language:'زبان', nowChapter:'فصل جاری', subject:'درس', points:'امتیاز', streak:'زنجیره', map:'نقشه شهر', journal:'دفتر یادگیری', paused:'متوقف', resume:'ادامه بازی', changeSubject:'تغییر درس', restart:'شروع دوباره مأموریت', sensitivity:'حساسیت نشانه‌روی', volume:'صدا', quality:'کیفیت گرافیک', shake:'لرزش سینمایی دوربین', retry:'تلاش دوباره', journalReport:'دفتر و گزارش', hint:'نمایش راهنمایی', hintDone:'راهنمایی نمایش داده شد', langApplied:'زبان اعمال شد', resultRetry:'تغییر درس و تلاش دوباره', heroMale:'پسر', heroFemale:'دختر', selectedHero:'انتخاب‌شده', yearsOld:'ساله', middleOnly:'فقط مقطع متوسطه', heroDescJ:'تک‌تیرانداز آرام. «تمرکز» آسیب را دوبرابر و زمان را کند می‌کند.', heroDescL:'سریع و چابک. «آدرنالین» سرعت و سپر موقت می‌دهد.', health:'سلامت', accuracyWord:'دقت', speed:'سرعت', copyReport:'کپی گزارش', downloadReport:'دانلود گزارش (.txt)', journalLocal:'گزارش فقط در مرورگر شما می‌ماند و هرگز به سرور ارسال نمی‌شود.', chapterSites:'پنج مکان', close:'بستن', objectiveHint:'ستون نور را دنبال کنید و وارد مکان شوید', reloadBtn:'خشاب‌گذاری', reloadHint:'در حال خشاب‌گذاری...', switchTo:'تعویض به:', puzzleSubjectName:'موضوع معماها',
    subjects:{math:'ریاضی',physics:'فیزیک',chemistry:'شیمی',biology:'زیست‌شناسی',history:'تاریخ',english:'انگلیسی',programming:'برنامه‌نویسی',networks:'شبکه‌ها',mixed:'همه درس‌ها'} },
  he: { setup:'הכנת משימה', start:'התחל משימה', hero:'בחר גיבור', pName:'שם דמות', age:'גיל ושלב לימודי', stage:'שלב לימודי', subjectTitle:'מקצוע החידות', subjectHint:'שאלות מתאימות לגילך בכל המקצועות', outcome:'תוצאת למידה', record:'יומן למידה', calm:'מצב רגוע', calmDesc:'זמן חשיבה ארוך יותר ופחות הבזקים וצלילים פתאומיים', language:'שפה', nowChapter:'פרק נוכחי', subject:'מקצוע', points:'נקודות', streak:'רצף', map:'מפת העיר', journal:'יומן למידה', paused:'השהיה', resume:'המשך משחק', changeSubject:'החלף מקצוע', restart:'התחל משימה מחדש', sensitivity:'רגישות כוונון', volume:'עוצמת קול', quality:'איכות גרפיקה', shake:'רעידת מצלמה קולנועית', retry:'נסה שוב', journalReport:'יומן ודוח', hint:'הצג רמז', hintDone:'הרמז הוצג', langApplied:'השפה הוחלה', resultRetry:'החלף מקצוע ונסה שוב', heroMale:'ילד', heroFemale:'ילדה', selectedHero:'נבחר', yearsOld:'גיל', middleOnly:'חטיבת ביניים בלבד', heroDescJ:'צלף רגוע. "מיקוד" מכפיל נזק ומאט זמן.', heroDescL:'מהירה וזריזה. "אדרנלין" מעניק מהירות ומגן זמני.', health:'בריאות', accuracyWord:'דיוק', speed:'מהירות', copyReport:'העתק דוח', downloadReport:'הורד דוח (.txt)', journalLocal:'הדוח נשאר בדפדפן שלך בלבד ולעולם לא נשלח לשרת.', chapterSites:'חמשת האתרים', close:'סגור', objectiveHint:'עקוב אחר עמוד האור והיכנס לאתר', reloadBtn:'טעינה מחדש', reloadHint:'טוען מחדש...', switchTo:'החלף ל:', puzzleSubjectName:'מקצוע החידות',
    subjects:{math:'מתמטיקה',physics:'פיזיקה',chemistry:'כימיה',biology:'ביולוגיה',history:'היסטוריה',english:'אנגלית',programming:'תכנות',networks:'רשתות',mixed:'כל המקצועות'} },
  id: { setup:'Siapkan Misi', start:'Mulai Misi', hero:'Pilih Pahlawan', pName:'Nama Karakter', age:'Usia & Jenjang Sekolah', stage:'Jenjang Sekolah', subjectTitle:'Mata Pelajaran Teka-teki', subjectHint:'Soal sesuai usia Anda di semua mata pelajaran', outcome:'Hasil Pembelajaran', record:'Jurnal Pembelajaran', calm:'Mode Tenang', calmDesc:'Waktu berpikir lebih lama dan kilatan atau suara mendadak lebih sedikit', language:'Bahasa', nowChapter:'Bab Saat Ini', subject:'Mata Pelajaran', points:'Poin', streak:'Rangkaian', map:'Peta Kota', journal:'Jurnal Pembelajaran', paused:'Jeda', resume:'Lanjutkan', changeSubject:'Ganti Mata Pelajaran', restart:'Mulai Ulang Misi', sensitivity:'Sensitivitas Bidik', volume:'Volume', quality:'Kualitas Grafis', shake:'Guncangan Kamera Sinematik', retry:'Coba Lagi', journalReport:'Jurnal & Laporan', hint:'Tampilkan Petunjuk', hintDone:'Petunjuk Ditampilkan', langApplied:'Bahasa Diterapkan', resultRetry:'Ganti Mapel & Coba Lagi', heroMale:'laki-laki', heroFemale:'perempuan', selectedHero:'Terpilih', yearsOld:'tahun', middleOnly:'Hanya SMP', heroDescJ:'Penembak tenang. "Fokus" menggandakan kerusakan dan memperlambat waktu.', heroDescL:'Cepat dan lincah. "Adrenalin" memberi kecepatan dan perisai sementara.', health:'Kesehatan', accuracyWord:'Akurasi', speed:'Kecepatan', copyReport:'Salin Laporan', downloadReport:'Unduh Laporan (.txt)', journalLocal:'Laporan hanya tersimpan di browser Anda dan tidak pernah dikirim ke server.', chapterSites:'Lima Lokasi', close:'Tutup', objectiveHint:'Ikuti pilar cahaya dan masuki lokasi', reloadBtn:'Isi Ulang', reloadHint:'Mengisi ulang...', switchTo:'Ganti ke', puzzleSubjectName:'Mata Pelajaran Teka-teki',
    subjects:{math:'Matematika',physics:'Fisika',chemistry:'Kimia',biology:'Biologi',history:'Sejarah',english:'Inggris',programming:'Pemrograman',networks:'Jaringan',mixed:'Semua Mapel'} }
};

function languageInfo(code) {
  return SUPPORTED_LANGUAGES.find((l) => l.code === code) || SUPPORTED_LANGUAGES[0];
}

function t(key) {
  const d = UI_STRINGS[SETTINGS.lang] || UI_STRINGS.en;
  if (d[key]) return d[key];
  if (UI_STRINGS.en[key]) return UI_STRINGS.en[key];
  if (typeof RESULT_I18N !== 'undefined') {
    const rs = (typeof uiLang === 'function' ? RESULT_I18N[uiLang()] : null) || RESULT_I18N.en;
    if (rs && rs[key]) return rs[key];
  }
  if (typeof START_I18N !== 'undefined' && START_I18N && START_I18N[uiLang()] && START_I18N[uiLang()][key]) return START_I18N[uiLang()][key];
  if (typeof START_I18N !== 'undefined' && START_I18N && START_I18N.en[key]) return START_I18N.en[key];
  if (typeof EXTRA_FALLBACK !== 'undefined' && EXTRA_FALLBACK[key]) {
    const lang = (typeof uiLang === 'function' ? uiLang() : 'en');
    return EXTRA_FALLBACK[key][lang] || EXTRA_FALLBACK[key].en || EXTRA_FALLBACK[key].ar || key;
  }
  return UI_STRINGS.ar[key] || key;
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
  // Quality option labels + touch buttons follow the active language
  try {
    const ch = typeof chromeStrings === 'function' ? chromeStrings() : null;
    document.querySelectorAll('#quality-select option').forEach((opt) => {
      const k = opt.dataset.qopt;
      if (!ch || !k) return;
      if (k === 'low') opt.textContent = `${ch.qualityLow} — Max Performance`;
      else if (k === 'balanced') opt.textContent = `${ch.qualityBalanced} — Bloom`;
      else if (k === 'high') opt.textContent = `${ch.qualityHigh} — Full Bloom`;
    });
    if (GAME.player && typeof GAME.player.localizeTouchButtons === 'function') GAME.player.localizeTouchButtons();
  } catch (e) { /* ignore */ }
  // Dynamic surfaces rebuilt in the active language (best effort, no crashes)
  try { if (GAME.hud && typeof GAME.hud.refreshCharacterUI === 'function') GAME.hud.refreshCharacterUI(); } catch (e) { /* ignore */ }
  try { if (GAME.hud && typeof GAME.hud.syncStageUI === 'function') GAME.hud.syncStageUI(); } catch (e) { /* ignore */ }
  try { if (GAME.hud && typeof GAME.hud.syncNameCards === 'function') GAME.hud.syncNameCards(); } catch (e) { /* ignore */ }
  try {
    const rlb = document.querySelector('[data-i18n="resultRetry"]');
    if (rlb) rlb.textContent = t('resultRetry');
  } catch (e) { /* ignore */ }
  // Subject chips on the start screen (their <b> holds the subject name)
  document.querySelectorAll('#start-screen [data-subject]').forEach((chip) => {
    const b = chip.querySelector('b');
    if (b) b.textContent = localizedSubjectName(chip.dataset.subject);
    const small = chip.querySelector('small');
    if (small && chip.dataset.subject === 'mixed') {
      small.textContent = info.code === 'ar' ? 'ALL SUBJECTS — مكافآت مضاعفة' : 'ALL SUBJECTS — DOUBLE REWARDS';
    }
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


const CHAPTER_META_I18N = {
  1: { en: { name: 'Municipal Office', district: 'Northern District' }, ar: { name: 'المبنى الإداري', district: 'الحي الشمالي' } },
  2: { en: { name: 'Hospital', district: 'Western District' }, ar: { name: 'المستشفى', district: 'الحي الغربي' } },
  3: { en: { name: 'Abandoned House', district: 'Southwestern District' }, ar: { name: 'البيت المهجور', district: 'الحي الجنوبي الغربي' } },
  4: { en: { name: 'School', district: 'Southeastern District' }, ar: { name: 'المدرسة', district: 'الحي الجنوبي الشرقي' } },
  5: { en: { name: 'Villa 13', district: 'Southern District' }, ar: { name: 'فيلا 13', district: 'الحي الجنوبي' } },
  office: { en: { name: 'Municipal Office' }, ar: { name: 'المبنى الإداري' } },
  hospital: { en: { name: 'Hospital' }, ar: { name: 'المستشفى' } },
  house: { en: { name: 'Abandoned House' }, ar: { name: 'البيت المهجور' } },
  school: { en: { name: 'School' }, ar: { name: 'المدرسة' } },
  villa: { en: { name: 'Villa 13' }, ar: { name: 'فيلا 13' } }
};

function uiLang() {
  return UI_STRINGS[SETTINGS.lang] ? SETTINGS.lang : 'en';
}

function localizedSiteName(keyOrChapter) {
  const meta = CHAPTER_META_I18N[keyOrChapter];
  if (!meta) return String(keyOrChapter || '');
  return (meta[uiLang()] && meta[uiLang()].name) || meta.en.name;
}

function localizedDistrict(chapter) {
  const meta = CHAPTER_META_I18N[chapter];
  if (!meta) return '';
  return (meta[uiLang()] && meta[uiLang()].district) || meta.en.district || '';
}

const MAP_STATUS_I18N = {
  ar: { done: 'مكتمل', ready: 'الختم جاهز', active: 'متاح الآن', locked: 'مغلق', hint: 'الفصول الخمسة — اتبع الأرقام المضيئة', won: 'اكتملت الفصول الخمسة — المدينة آمنة', boss: 'الفصل الخامس — فيلا 13 والزعيم', meters: 'م', youAreHere: 'أنت هنا' },
  en: { done: 'Complete', ready: 'Seal Ready', active: 'Available Now', locked: 'Locked', hint: 'The five chapters — follow the glowing numbers', won: 'All five chapters complete — the city is safe', boss: 'Chapter Five — Villa 13 & The Slasher', meters: 'm', youAreHere: 'You are here' }
};

function mapStatusLabel(status) {
  const d = MAP_STATUS_I18N[uiLang()] || MAP_STATUS_I18N.en;
  return d[status] || status;
}

const OBJECTIVE_I18N = {
  ar: {
    searchSignal: 'ابحث عن الإشارة الهولوجرامية القريبة', lightHint: 'تلميح: أعمدة الضوء تظهر من بعيد',
    gateOpen: 'بوابة الاستخراج مفتوحة — اتجه جنوباً واعبر', gateDist: (d) => `المسافة إلى البوابة: ${d} م`,
    breach: (label) => `اخترق ${label} — إجابة صحيحة = شظية إضافية`,
    signalDist: (d) => `الإشارة على بعد ${d} م • اتبع العمود الضوئي`,
    chapterWord: 'الفصل', clearRemaining: (n, site) => `بقي ${n} من كائنات الظلام داخل ${site}`,
    siteCleared: 'الموقع مُطهّر — فعّل الختم', sealTitle: (n, site) => `الفصل ${n}: فعّل ختم ${site}`,
    sealDetail: (skill, site) => `اقترب من المنصة الهولوجرامية داخل ${site} واضغط E${skill ? ' — مهارة الختم: ' + skill : ''}`,
    bossTitle: 'الفصل الخامس: أسقط الجلاد', bossChase: 'الجلاد يطاردك داخل فيلا 13 — لا تدعه يمسك بك',
    bossDone: 'الجلاد يسقط… انتهى الليل', enterVilla: 'الفصل الخامس: ادخل فيلا 13',
    villaDist: (d) => `الموقع: الحي الجنوبي — بوابة الفيلا على بعد ${d} م`,
    doneTitle: 'اكتملت الفصول الخمسة — المدينة حرة', doneDetail: 'سقط الجلاد وانتهى الليل',
    searchSite: 'ابحث عن موقع الفصل', travelDetail: (site, district, d) => `الموقع: ${district} — ${site} على بعد ${d} م، اتبع العمود الضوئي وادخل`,
    clearTitle: (n, site) => `الفصل ${n}: طهّر ${site}`
  },
  en: {
    searchSignal: 'Find the nearest hologram signal', lightHint: 'Hint: light columns are visible from afar',
    gateOpen: 'Extraction gate open — head south and cross through', gateDist: (d) => `Distance to gate: ${d} m`,
    breach: (label) => `Breach ${label} — correct answer = bonus shard`,
    signalDist: (d) => `Signal ${d} m away • follow the light column`,
    chapterWord: 'Chapter', clearRemaining: (n, site) => `${n} shadow creatures remain inside ${site}`,
    siteCleared: 'Site cleared — activate the seal', sealTitle: (n, site) => `Chapter ${n}: activate the ${site} seal`,
    sealDetail: (skill, site) => `Approach the hologram platform inside ${site} and press E${skill ? ' — seal skill: ' + skill : ''}`,
    bossTitle: 'Chapter Five: bring down the Slasher', bossChase: 'The Slasher is hunting you inside Villa 13 — do not let him reach you',
    bossDone: 'The Slasher falls… the night is over', enterVilla: 'Chapter Five: enter Villa 13',
    villaDist: (d) => `Southern District — villa gate ${d} m away`,
    doneTitle: 'All five chapters complete — the city is free', doneDetail: 'The Slasher has fallen. The night is over.',
    searchSite: 'Find the chapter site', travelDetail: (site, district, d) => `${district} — ${site} is ${d} m away. Follow the light column and enter.`,
    clearTitle: (n, site) => `Chapter ${n}: clear ${site}`
  }
};

function objectiveStrings() {
  return OBJECTIVE_I18N[uiLang()] || OBJECTIVE_I18N.en;
}

function localizedStageLabel(grade, short = false) {
  try {
    const st = stageForGrade(grade);
    if (uiLang() === 'ar') return short ? st.short : st.label;
    if (short) return st.shortEn || st.short;
    return st.labelEn || st.label;
  } catch (e) { return String(grade); }
}

const RESULT_I18N = {
  ar: { chapters: 'الفصول', points: 'النقاط', time: 'الوقت', hero: 'البطل', stage: 'المرحلة', creatures: 'الكائنات', aimAccuracy: 'دقة التصويب', bonusShards: 'الشظايا الإضافية', bestStreak: 'أفضل تتابع', winTitle: 'سقط الجلاد… انتهى الليل', loseTitle: 'لقد ابتلعك الظلام', winDesc: 'أكملت الفصول الخمسة: المبنى، المستشفى، البيت المهجور، المدرسة، ثم فيلا 13. سقط الجلاد، وعادت المدينة إلى سكانها.', loseDesc: 'نفدت ذخيرتك، أو خانتك خطوةٌ واحدة قبل إتمام الفصول. المدينة لا ترحم من يخطئ… لكنها تمنحك فرصة أخرى.', winQuote: '«كان الظلام يُطارد المدينة… حتى وقف له رجلٌ واحد.»', loseQuote: '«في مدينةٍ لا تنام، الأسئلة هي الباب الوحيد للنجاة.»', failTag: 'فشل', settingsNote: 'تُطبق الجودة ووضع التهدئة فورًا. التهدئة تطيل وقت الأسئلة، وتقلل الوميض والأصوات المفاجئة، وتمنع إنذار الوحوش عند الخطأ.', pauseTip: 'نصيحة: أكمل الفصول الخمسة بالترتيب. الشظايا مكافآت اختيارية، وبوابة الاستخراج لا تُفتح إلا بسقوط الجلاد.', lockHint: 'انقر على الشاشة لاستعادة التحكم بالكاميرا', qualityApplied: (q) => `تم تطبيق جودة «${q}»`, slowDevice: 'الجهاز بطيء — تم تفعيل وضع الأداء تلقائيًا لتشغيل سلس', autoReduced: 'تم تخفيف الجودة تلقائيًا للحفاظ على السلاسة', subjectApplied: (s) => `مادة الألغاز: ${s}`, copied: 'تم نسخ تقرير التعلم', copyFailed: 'تعذر النسخ — استخدم زر التنزيل', downloaded: 'تم تنزيل تقرير التعلم', calmOn: 'وضع التهدئة مفعّل — وقت أطول ووميض أقل', calmOff: 'وضع التهدئة متوقف' },
  en: { chapters: 'Chapters', points: 'Points', time: 'Time', hero: 'Hero', stage: 'Stage', creatures: 'Creatures', aimAccuracy: 'Aim Accuracy', bonusShards: 'Bonus Shards', bestStreak: 'Best Streak', winTitle: 'The Slasher has fallen… the night is over', loseTitle: 'The darkness swallowed you', winDesc: 'You completed all five chapters: Office, Hospital, Abandoned House, School, then Villa 13. The Slasher fell and the city returned to its people.', loseDesc: 'Your ammo ran out, or one step betrayed you before the chapters were complete. The city shows no mercy… but it gives you another chance.', winQuote: '"Darkness haunted the city… until one person stood against it."', loseQuote: '"In a city that never sleeps, questions are the only door to survival."', failTag: '// FAILED', settingsNote: 'Quality and Calm Mode apply instantly. Calm Mode lengthens question time, reduces flashes and sudden sounds, and prevents monster alerts on wrong answers.', pauseTip: 'Tip: complete the five chapters in order. Shards are optional bonuses, and the extraction gate opens only when the Slasher falls.', lockHint: 'Click the screen to restore camera control', qualityApplied: (q) => `Applied quality "${q}"`, slowDevice: 'Slow device — performance mode enabled automatically for smooth play', autoReduced: 'Quality reduced automatically to keep things smooth', subjectApplied: (s) => `Puzzle subject: ${s}`, copied: 'Learning report copied', copyFailed: 'Copy failed — use the download button', downloaded: 'Learning report downloaded', calmOn: 'Calm Mode on — more time, fewer flashes', calmOff: 'Calm Mode off' }
};

function resultStrings() {
  return RESULT_I18N[uiLang()] || RESULT_I18N.en;
}

const CHROME_I18N = {
  ar: { move: 'حركة', run: 'جري', crouchK: 'انخفاض', aim: 'تصويب', fire: 'إطلاق', reload: 'تعبئة', flashlight: 'كشاف', map: 'خريطة', skillK: 'مهارة', swap: 'تبديل', subjectK: 'المادة', pauseK: 'إيقاف', interact: 'تفاعل / تطبيق مهارة', jump: 'قفز', touchMap: 'خريطة', touchJournal: 'سجل', touchPause: 'إيقاف', touchSwap: 'تبديل', touchAbility: 'قدرة', touchCrouch: 'انخفاض', touchJump: 'قفز', touchAim: 'تصويب', touchReload: 'تعبئة', touchFire: 'إطلاق', touchInteract: 'تفاعل E', qualityLow: 'منخفضة', qualityBalanced: 'متوازنة', qualityHigh: 'عالية', bossName: 'الجلاد' },
  en: { move: 'Move', run: 'Run', crouchK: 'Crouch', aim: 'Aim', fire: 'Fire', reload: 'Reload', flashlight: 'Flashlight', map: 'Map', skillK: 'Skill', swap: 'Swap', subjectK: 'Subject', pauseK: 'Pause', interact: 'Interact / Apply Skill', jump: 'Jump', touchMap: 'Map', touchJournal: 'Journal', touchPause: 'Pause', touchSwap: 'Swap', touchAbility: 'Ability', touchCrouch: 'Crouch', touchJump: 'Jump', touchAim: 'Aim', touchReload: 'Reload', touchFire: 'Fire', touchInteract: 'Interact E', qualityLow: 'Low', qualityBalanced: 'Balanced', qualityHigh: 'High', bossName: 'The Slasher' }
};

function chromeStrings() {
  return CHROME_I18N[uiLang()] || CHROME_I18N.en;
}

const EXTRA_UI_KEYS = ['settingsNote', 'pauseTip'];
const EXTRA_FALLBACK = {
  settingsNote: { ar: 'تُطبق الجودة ووضع التهدئة فورًا. التهدئة تطيل وقت الأسئلة، وتقلل الوميض والأصوات المفاجئة، وتمنع إنذار الوحوش عند الخطأ.', en: 'Quality and Calm Mode apply instantly. Calm Mode lengthens question time, reduces flashes and sudden sounds, and prevents monster alerts on wrong answers.' },
  pauseTip: { ar: 'نصيحة: أكمل الفصول الخمسة بالترتيب. الشظايا مكافآت اختيارية، وبوابة الاستخراج لا تُفتح إلا بسقوط الجلاد.', en: 'Tip: complete the five chapters in order. Shards are optional bonuses, and the extraction gate opens only when the Slasher falls.' }
};

const MAP_I18N = {
  ar: { title: 'خريطة المدينة', north: 'الشمال', you: 'موقعك', target: 'الهدف', done: 'مكتمل', locked: 'مغلق', closeHint: 'للإغلاق', orWord: 'أو' },
  en: { title: 'City Map', north: 'North', you: 'You are here', target: 'Target', done: 'Complete', locked: 'Locked', closeHint: 'to close', orWord: 'or' }
};

function mapStrings() {
  return MAP_I18N[uiLang()] || MAP_I18N.en;
}

const START_I18N = {
  ar: { networkCity: 'المدينة متصلة', midnight: 'منتصف الليل', heroTitle1: 'ظلالُ', heroTitle2: 'المدينة', heroDesc: 'مدينةٌ غارقة في المطر والظلام. شابٌّ وفتاة، سلاحٌ واحد، وأسرارٌ يحرصها نظامٌ تعليمي هولوجرامي. الرياضيات لغة قياس المدينة، وكل ختم فصلٍ يتطلب تطبيق مهارة قصصية حقيقية — لا مجرد سؤال جانبي. اخترق الأقفال، افتح الطرق، وابقَ حياً. كل إجابةٍ خاطئة لها صوت... وكل صوتٍ يجلب شيئاً في الظلام.', tagOpen: 'عالم مفتوح', tagGoals: 'أهداف تعليمية واضحة', tagMastery: 'تتبّع إتقان', tagApplied: 'ألغاز تطبيقية', tagSwap: 'تبديل فوري', statStations: 'محطات مطلوبة', statSubjects: 'مواد دراسية', statEscape: 'طرق للهروب', headphones: 'سماعات رأس يُنصح بها · تجربة ليلية غامرة', ageNote: 'أجواء ليلية متوترة مناسبة للمرحلة المتوسطة (12–14 سنة)؛ فعّل التهدئة عند الحاجة.' },
  en: { networkCity: 'City Connected', midnight: 'Midnight', heroTitle1: 'SHADOWS', heroTitle2: 'OF THE CITY', heroDesc: 'A city drowning in rain and darkness. A boy and a girl, one weapon, and secrets guarded by a holographic learning system. Math is the language of measurement in this city, and every chapter seal requires applying a real story skill — not just a side question. Break the locks, open the roads, and stay alive. Every wrong answer makes a sound… and every sound draws something in the dark.', tagOpen: 'Open World', tagGoals: 'Clear Learning Goals', tagMastery: 'Mastery Tracking', tagApplied: 'Applied Puzzles', tagSwap: 'Instant Swap', statStations: 'Required Stations', statSubjects: 'School Subjects', statEscape: 'Escape Routes', headphones: 'Headphones recommended · immersive night experience', ageNote: 'Tense night atmosphere suited to middle school (ages 12–14); enable Calm Mode if needed.' }
};

function startStrings() {
  return START_I18N[uiLang()] || START_I18N.en;
}

const TRACK_I18N = {
  en: {
    math: { outcome: 'Calculates distance, ratio and probability, and uses coordinates and angles for safe navigation decisions.', storyUse: 'Tactical map, ammo and stamina planning, and safe aiming angles.', skills: ['Reading coordinates & distance', 'Ratios & percentages', 'Probability & angles'] },
    physics: { outcome: 'Connects force, energy, waves and electricity to devices and hazards in the city.', storyUse: 'Tactical flashlight, electric traps, and sound that attracts creatures.', skills: ['Forces & motion', 'Energy transfers', 'Electricity & waves'] },
    chemistry: { outcome: 'Distinguishes elements, compounds, reactions, and separation methods applied to lab symbols.', storyUse: 'Hospital archive and material codes that control power and medicine paths.', skills: ['Elements & compounds', 'Reactions & neutralization', 'Separation & concentration'] },
    biology: { outcome: 'Explains cell structure, body systems and ecological relationships using story evidence.', storyUse: 'Hospital and garden: reading cell and creature states before acting.', skills: ['Cell structure & function', 'Body systems & hormones', 'Environment & life relationships'] },
    history: { outcome: 'Orders events chronologically and explains the impact of figures and civilizations on places.', storyUse: 'Office and school archives reveal district histories and locks.', skills: ['Timeline', 'Figures & events', 'Civilizational impact'] },
    english: { outcome: 'Understands guidance phrases and core grammar to read signs and codes.', storyUse: 'City signs and hologram instructions sometimes appear in English.', skills: ['Vocabulary & comprehension', 'Tense grammar', 'Conditionals'] },
    programming: { outcome: 'Breaks problems into steps and uses loops, conditions and error handling.', storyUse: 'Archive, map and trap systems run on algorithms you must trace.', skills: ['Analysis & algorithms', 'Loops & variables', 'Error handling'] },
    networks: { outcome: 'Understands data transfer, addressing, routing and account protection in the city network.', storyUse: 'The city network routes signals between stations; wrong answers send alarms.', skills: ['Protocols', 'Routing & addressing', 'Digital safety'] },
    mixed: { outcome: 'Integrates math as the language of measurement with other subjects in varied story tasks.', storyUse: 'Each chapter links a core skill to a supporting subject; stations train the chosen subject.', skills: ['Subject integration', 'Transfer to new situations', 'Planning under pressure'] }
  }
};

function localizedTrack(subject) {
  const base = trackForSubject(subject);
  const lang = uiLang();
  if (lang === 'ar') return base;
  const over = TRACK_I18N[lang] && TRACK_I18N[lang][subject];
  if (!over) return base;
  return { ...base, outcome: over.outcome, storyUse: over.storyUse, skills: over.skills };
}

function localizedHeroGender(key) {
  return key === 'male' ? t('heroMale') : t('heroFemale');
}

function localizedGradeLabel(grade) {
  // Grade names stay school-system specific; subjects/outcomes are localized above.
  try { return stageForGrade(grade).label; } catch (e) { return String(grade); }
}

GAME.applyLanguage = applyLanguage;
GAME.t = t;
GAME.languages = SUPPORTED_LANGUAGES;
