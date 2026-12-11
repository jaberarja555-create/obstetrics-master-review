/* International exams: ONE list for the whole platform (owner, 11 Dec 2026: «make the section such as USMLE, MRCP, MRCOG, MRCS; in future we
   will add more; inside each one QBank, posts, books, videos, experiences»). The International pages (js/intl.js) and the QBank app
   (qbank/) both read this file, so a new exam = one new entry here, no new pages.
   - parts: the exam's own divisions (USMLE steps, MRCP parts …). Step 2 CS is not listed: it was discontinued in 2021.
   - open: parts whose QBank works now (USMLE Step 1 first). Other parts show «قريبًا».
   - theme: the exam's own colours (owner's table): p = main, p2 = deep, acc = accent, tint = light background, flag = 'us' | 'uk'.
   - qb: what the QBank of a part is built on (systems and disciplines, from the official content outline of that exam). */
(function (w) {
  var USMLE_SYS = [
    ['gen', 'General principles of foundational science'],
    ['dev', 'Human development'],
    ['imm', 'Immune system'],
    ['blood', 'Blood & lymphoreticular system'],
    ['beh', 'Behavioral health'],
    ['nerv', 'Nervous system & special senses'],
    ['msk', 'Musculoskeletal system'],
    ['skin', 'Skin & subcutaneous tissue'],
    ['cvs', 'Cardiovascular system'],
    ['resp', 'Respiratory system'],
    ['renal', 'Renal & urinary system'],
    ['gi', 'Gastrointestinal system'],
    ['repro', 'Reproductive system'],
    ['endo', 'Endocrine system'],
    ['multi', 'Multisystem processes & disorders'],
    ['bio', 'Biostatistics & epidemiology'],
    ['soc', 'Social sciences: ethics & communication']
  ];
  var USMLE_DISC = [
    ['anat', 'Anatomy & embryology'], ['bchem', 'Biochemistry & nutrition'], ['beh', 'Behavioral sciences'], ['gen', 'Genetics'],
    ['histo', 'Histology & cell biology'], ['imm', 'Immunology'], ['micro', 'Microbiology'], ['path', 'Pathology'],
    ['pharm', 'Pharmacology'], ['phys', 'Physiology'], ['bio', 'Biostatistics & epidemiology']
  ];
  w.INTL = {
    exams: [
      { id: 'usmle', name: 'USMLE', full: 'United States Medical Licensing Examination', ar: 'امتحان الترخيص الطبي الأمريكي', flag: 'us',
        theme: { p: '#0b2a5b', p2: '#061a3a', acc: '#c8102e', tint: '#eaf0f9', soft: '#f6f8fc' }, img: 'img/sub_usmle.webp', hero: 'img/choice_usmle_wide.webp',
        parts: [
          { id: 'step1', name: 'Step 1', ar: 'الخطوة الأولى', note: 'Foundational sciences', noteAr: 'العلوم الأساسية',
            qb: { sys: USMLE_SYS, disc: USMLE_DISC, block: 20, blockMin: 30, maxQ: 40, secPerQ: 90 } },
          { id: 'step2ck', name: 'Step 2 CK', ar: 'الخطوة الثانية', note: 'Clinical knowledge', noteAr: 'المعرفة السريرية' },
          { id: 'step3', name: 'Step 3', ar: 'الخطوة الثالثة', note: 'Independent practice', noteAr: 'الممارسة المستقلة' }
        ], open: ['step1'] },
      { id: 'mrcp', name: 'MRCP', full: 'Membership of the Royal Colleges of Physicians', ar: 'عضوية الكليات الملكية للأطباء', flag: 'uk',
        theme: { p: '#1d3f9e', p2: '#12286b', acc: '#c9a227', tint: '#ecf0fb', soft: '#f7f8fd' }, img: 'img/sub_mrcp.webp',
        parts: [
          { id: 'part1', name: 'Part 1', ar: 'الجزء الأول', note: 'Written · best of five', noteAr: 'كتابي · أفضل خيار من خمسة' },
          { id: 'part2', name: 'Part 2 Written', ar: 'الجزء الثاني الكتابي', note: 'Clinical scenarios', noteAr: 'حالات سريرية' },
          { id: 'paces', name: 'PACES', ar: 'PACES', note: 'Clinical examination', noteAr: 'الامتحان السريري' }
        ], open: [] },
      { id: 'mrcog', name: 'MRCOG', full: 'Membership of the Royal College of Obstetricians and Gynaecologists', ar: 'عضوية الكلية الملكية لأطباء النساء والتوليد', flag: 'uk',
        theme: { p: '#7a1f3d', p2: '#4e1126', acc: '#e48aa5', tint: '#faedf1', soft: '#fdf7f9' }, img: 'img/sub_mrcog.webp',
        parts: [
          { id: 'part1', name: 'Part 1', ar: 'الجزء الأول', note: 'Basic sciences', noteAr: 'العلوم الأساسية' },
          { id: 'part2', name: 'Part 2', ar: 'الجزء الثاني', note: 'Clinical knowledge', noteAr: 'المعرفة السريرية' },
          { id: 'part3', name: 'Part 3', ar: 'الجزء الثالث', note: 'Clinical assessment', noteAr: 'التقييم السريري' }
        ], open: [] },
      { id: 'mrcs', name: 'MRCS', full: 'Membership of the Royal College of Surgeons', ar: 'عضوية الكلية الملكية للجراحين', flag: 'uk',
        theme: { p: '#0e6f73', p2: '#0b2a4a', acc: '#2fb5b0', tint: '#e6f5f4', soft: '#f5fbfb' }, img: 'img/sub_mrcs.webp',
        parts: [
          { id: 'parta', name: 'Part A', ar: 'الجزء أ', note: 'Applied basic sciences', noteAr: 'العلوم الأساسية التطبيقية' },
          { id: 'partb', name: 'Part B', ar: 'الجزء ب', note: 'OSCE', noteAr: 'الامتحان السريري OSCE' }
        ], open: [] }
    ],
    /* the five sections of every exam (owner's text) */
    sections: [
      { id: 'qbank', name: 'QBank', ar: 'بنك الأسئلة', d: 'Custom tests, mock exams, explanations and performance', dAr: 'اختبارات مخصصة، امتحانات تجريبية، شروح وأداء', ic: 'target' },
      { id: 'posts', name: 'Posts', ar: 'المنشورات', d: 'Discussions, questions, announcements and updates', dAr: 'نقاشات، أسئلة، إعلانات وتحديثات', ic: 'chat' },
      { id: 'books', name: 'Books', ar: 'الكتب', d: 'Authorized books, notes and study materials', dAr: 'كتب معتمدة، ملخصات ومواد دراسية', ic: 'book' },
      { id: 'videos', name: 'Videos', ar: 'الفيديو', d: 'Recorded lectures and clinical tutorials', dAr: 'محاضرات مسجلة وشروح سريرية', ic: 'play' },
      { id: 'experiences', name: 'Experiences', ar: 'التجارب', d: 'Exam journeys, preparation strategies and career guidance', dAr: 'رحلات الامتحان، خطط المذاكرة والتوجيه المهني', ic: 'award' }
    ]
  };
  w.INTL.exam = function (id) { for (var i = 0; i < w.INTL.exams.length; i++) if (w.INTL.exams[i].id === id) return w.INTL.exams[i]; return null; };
  w.INTL.part = function (x, pid) { var e = typeof x === 'string' ? w.INTL.exam(x) : x; if (!e) return null; for (var i = 0; i < e.parts.length; i++) if (e.parts[i].id === pid) return e.parts[i]; return null; };
  w.INTL.isOpen = function (x, pid) { var e = typeof x === 'string' ? w.INTL.exam(x) : x; return !!(e && e.open.indexOf(pid) >= 0); };
  /* progress of a part's QBank, read straight from the QBank app's storage (same site) */
  w.INTL.progress = function (eid, pid) {
    try {
      var a = JSON.parse(localStorage.getItem('qb.' + eid + '.' + pid + '.ans') || '{}'), n = 0, ok = 0;
      for (var k in a) { if (a[k] && a[k].c != null) { n++; if (a[k].ok) ok++; } }
      var tot = +(localStorage.getItem('qb.' + eid + '.' + pid + '.total') || 0);
      return { used: n, correct: ok, total: tot, pct: n ? Math.round(ok * 100 / n) : 0 };
    } catch (e) { return { used: 0, correct: 0, total: 0, pct: 0 }; }
  };
  /* flags drawn as small pictures (no outside image): US and UK */
  w.INTL.flag = function (f, cls) {
    cls = cls || 'iflag';
    if (f === 'uk') return '<svg class="' + cls + '" viewBox="0 0 60 30" aria-hidden="true"><clipPath id="ukc"><path d="M0 0v30h60V0z"/></clipPath><clipPath id="ukt"><path d="M30 15h30v15zv15H0zH0V0zV0h30z"/></clipPath>' +
      '<g clip-path="url(#ukc)"><path d="M0 0v30h60V0z" fill="#012169"/><path d="M0 0l60 30m0-30L0 30" stroke="#fff" stroke-width="6"/>' +
      '<path d="M0 0l60 30m0-30L0 30" clip-path="url(#ukt)" stroke="#C8102E" stroke-width="4"/><path d="M30 0v30M0 15h60" stroke="#fff" stroke-width="10"/>' +
      '<path d="M30 0v30M0 15h60" stroke="#C8102E" stroke-width="6"/></g></svg>';
    var s = '';
    for (var i = 0; i < 13; i++) if (i % 2 === 0) s += '<rect y="' + (i * 30 / 13).toFixed(2) + '" width="57" height="' + (30 / 13).toFixed(2) + '" fill="#B22234"/>';
    var st = '';
    for (var r = 0; r < 5; r++) for (var c = 0; c < 6; c++) st += '<circle cx="' + (2.2 + c * 4.1) + '" cy="' + (1.9 + r * 3.1) + '" r=".7" fill="#fff"/>';
    return '<svg class="' + cls + '" viewBox="0 0 57 30" aria-hidden="true"><rect width="57" height="30" fill="#fff"/>' + s + '<rect width="24" height="16.2" fill="#3C3B6E"/>' + st + '</svg>';
  };
})(window);
