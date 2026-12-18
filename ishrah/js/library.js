/* اشرح لي: My Library (owner's design, 17 Nov 2026): books, sheets, summaries, slides, question banks, references and other files,
   viewed inside the app only (PDF pages drawn on the screen, no download link); student requests (book, PDF, printed copy, explanation, other)
   with their status; students can share a useful file, which the content team reviews before it is published. */
(function () {
  'use strict';
  var A = IS.A, esc = IS.esc, ic = IS.ic, N = IS.N, $ = IS.$;
  var KINDS = IS.FKINDS = [['book', 'open', 'الكتب', 'Books'], ['sheet', 'layers', 'الشيتات', 'Sheets'], ['summary', 'file', 'الملخصات', 'Summaries'], ['slides', 'studio', 'العروض التقديمية', 'Slides (PPT)'],
    ['qbank', 'qb', 'بنوك الأسئلة', 'QBanks'], ['reference', 'link', 'المراجع', 'References'], ['other', 'folder', 'أخرى', 'Others'],
    ['exam', 'receipt', 'Exams', 'Exams'], ['mcq', 'checkc', 'MCQs', 'MCQs']];
  var TABS = ['exam', 'sheet', 'summary', 'mcq', 'qbank', 'reference', 'other'];
  var RKINDS = IS.RKINDS = [['book', 'layers', 'طلب كتاب', 'Request Book'], ['pdf', 'file', 'طلب ملف PDF', 'Request PDF'], ['printed', 'receipt', 'طلب نسخة مطبوعة', 'Printed Book'], ['explain', 'video', 'طلب شرح/محاضرة', 'Request Explanation'], ['research', 'pen', 'طلب كتابة بحث', 'Research Writing'], ['other', 'grid', 'طلبات أخرى', 'Other Requests']];
  /* research writing (owner, 18 Nov 2026: «كتابة بحث»): the kind of research, its stage and the deadline go with the request */
  var RTYPES = [['مشروع تخرج (بكالوريوس)', 'Graduation project'], ['رسالة ماجستير', 'Master’s thesis'], ['أطروحة دكتوراه', 'Doctoral thesis'], ['مقالة علمية أصلية', 'Original research article'], ['مراجعة منهجية / تحليل تجميعي', 'Systematic review / meta-analysis'], ['تقرير حالة (Case report)', 'Case report'], ['بحث تدريب أو تخصص (Board / Fellowship)', 'Residency or board research']];
  /* the parts of the work the student needs (owner, 18 Nov 2026: "options for which analysis, proposal, all and the others") */
  /* what the student orders, the way a research is written (owner, 18 Nov 2026: "be smart … the research has chapters: literature review,
     methodology and others"; approvals are not something to order). Chapters, then separate services. */
  var RCHAP = [['all', 'البحث كاملًا: كل الفصول', 'Full research · all chapters'], ['title', '', 'Topic and Title Selection'],
    ['intro', '', 'Chapter 1: Introduction and Objectives'], ['litrev', '', 'Chapter 2: Literature Review'],
    ['method', '', 'Chapter 3: Methodology'], ['results', '', 'Chapter 4: Results and Analysis'],
    ['discuss', '', 'Chapter 5: Discussion'], ['conclude', '', 'Conclusion and Recommendations'],
    ['abstract', '', 'Abstract'], ['refs', '', 'References and Citations']];
  var RSERV = [['proposal', 'المقترح البحثي', 'Research proposal'], ['tool', 'تصميم الاستبيان', 'Questionnaire / data tool'], ['sample', 'حساب حجم العينة', 'Sample size'],
    ['analysis', 'التحليل الإحصائي فقط', 'Statistical analysis only'], ['entry', 'إدخال البيانات', 'Data entry'], ['edit', 'التدقيق اللغوي', 'Editing & proofreading'],
    ['plag', 'فحص الاقتباس وتقليله', 'Plagiarism check'], ['format', 'التنسيق حسب دليل الجامعة', 'University formatting'], ['slides', 'عرض المناقشة أو الملصق', 'Defence slides or poster'],
    ['publish', 'التجهيز للنشر في مجلة', 'Journal preparation'], ['other', 'أخرى', 'Other']];
  var RANAL = [['desc', 'إحصاء وصفي', 'Descriptive statistics'], ['chi', 'مربع كاي / فيشر', 'Chi-square / Fisher'], ['ttest', 'اختبار t', 't-test'], ['anova', 'تحليل التباين', 'ANOVA'],
    ['nonpar', 'اختبارات لا معلمية', 'Non-parametric tests'], ['corr', 'الارتباط', 'Correlation'], ['linreg', 'الانحدار الخطي', 'Linear regression'], ['logreg', 'الانحدار اللوجستي', 'Logistic regression'],
    ['surv', 'تحليل البقاء', 'Survival analysis'], ['diag', 'دقة الاختبار التشخيصي / ROC', 'Diagnostic accuracy / ROC'], ['meta', 'التحليل التجميعي', 'Meta-analysis'], ['unsure', 'لست متأكدًا: انصحوني', 'Not sure · advise me']];
  var RSOFT = [['SPSS', 'SPSS'], ['R', 'R'], ['Stata', 'Stata'], ['Excel', 'Excel'], ['GraphPad', 'GraphPad Prism'], ['any', 'لا يهم', 'Any program']];
  function chks(name, list) { return '<div class="rchk">' + list.map(function (x) {
    var academicTitle = name === 'rchap' && x[0] !== 'all';
    return '<label class="opt"><input type="checkbox" name="' + name + '" value="' + esc(x[0]) + '"><span' +
      (academicTitle ? ' lang="en" dir="ltr"' : '') + '>' + esc(academicTitle ? x[2] : A(x[1], x[2])) + '</span></label>';
  }).join('') + '</div>'; }
  function en(ar, e) { return '<b>' + esc(A(ar, e)) + '</b>'; }
  function opt2(ar, e) { return esc(A(ar, e)); }
  function lbls(list, v) { v = [].concat(v || []); return list.filter(function (x) { return v.indexOf(x[0]) >= 0; }).map(function (x) { return x[2] || x[1]; }).join('، '); }
  var RSTAGES = [['لم أبدأ بعد', 'Not started'], ['اخترت الموضوع', 'Topic chosen'], ['جمعت البيانات', 'Data collected'], ['أكتب الفصول', 'Writing the chapters'], ['أحتاج مراجعة نهائية', 'Needs a final review']];
  function kind(k) { return KINDS.filter(function (x) { return x[0] === k; })[0] || KINDS.find(function (x) { return x[0] === 'other'; }); }
  function rkind(k) { return RKINDS.filter(function (x) { return x[0] === k; })[0] || RKINDS[RKINDS.length - 1]; }
  IS.rstatus = function (s) { var m = { pending: ['جديد', 'New', 'warn'], progress: ['قيد التنفيذ', 'In progress', 'warn'], done: ['مكتمل', 'Done', 'ok'], rejected: ['مرفوض', 'Rejected', 'bad'] }[s] || [s, s, ''];
    return IS.chip(ic(s === 'done' ? 'checkc' : s === 'rejected' ? 'x' : 'clock') + esc(A(m[0], m[1])), 'st ' + m[2]); };
  var T = { k: 'all', q: '', sub: '', sp: '' };
  /* specialities in the library (owner, 18 Nov 2026: "update the library so it includes the other specialities") */
  function fspec(f) { return IS.studyScope(f).spec; }
  function spName(id) { var x = IS.SPECS.filter(function (s) { return s.id === id; })[0]; return x ? x.en : ''; }
  function specBar() { return '<section class="specbar">' + [{ id: '', en: 'All specialities', ar: 'كل التخصصات', icon: 'grid' }].concat(IS.SPECS).map(function (x) {
    return '<a class="spb2' + (x.id === T.sp ? ' on' : '') + '" href="#library/@' + (x.id || 'all') + '">' + ic(x.icon) + '<span><b lang="en">' + esc(x.id ? x.en : A(x.ar, x.en)) + '</b>' + '</span></a>'; }).join('') + '</section>'; }
  function fileSubjects(file) {
    return Array.isArray(file.subjects) ? file.subjects : file.subject ? [file.subject] : [];
  }
  IS.librarySubjectNames = function (file) {
    var ids = (file._parts || [file]).flatMap(fileSubjects);
    return Array.from(new Set(ids)).map(function (id) { return (IS.subj(id) || {}).en; }).filter(Boolean);
  };
  function libraryKindField(file) {
    return '<label class="fl"><span>' + esc(A('النوع', 'Type')) + '</span><select name="kind">' +
      TABS.concat(file.kind === 'book' || file.kind === 'slides' ? [file.kind] : []).map(function (id) {
        var k = kind(id);
        return '<option value="' + esc(k[0]) + '"' + (file.kind === k[0] ? ' selected' : '') + '>' + esc(A(k[2], k[3])) + '</option>';
      }).join('') + '</select></label>';
  }
  IS.libraryKindField = libraryKindField;
  function librarySubjectField(file, scoped) {
    var saved = fileSubjects(file), scope = file.id ? IS.studyScope(file) : null;
    var subjects = IS.SUBJ.filter(function (subject) {
      return scope ? subject.spec === scope.spec && subject.cat === scope.cat : !scoped || IS.inStudySpace(subject);
    });
    var caption = A('اختر مادة أو أكثر', 'Choose one or more subjects');
    if (!subjects.length) return '<p class="mut">' + esc(A('لا توجد مواد مدرجة لهذا القسم.', 'This section has no listed subjects.')) + '</p>';
    var title = esc(A('المواد', 'Subjects'));
    var groups = new Map();
    subjects.forEach(function (subject) {
      var key = subject.spec + '/' + subject.cat;
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(subject);
    });
    return '<fieldset class="library-subject-field"><legend>' + title + '</legend><details class="library-subjects" data-library-subjects>' +
      '<summary><span data-subject-summary data-placeholder="' + esc(caption) + '">' + esc(IS.librarySubjectNames(file).join(' · ') || caption) + '</span>' + ic('down') + '</summary>' +
      '<div class="library-subject-options">' + Array.from(groups.entries()).map(function (entry) {
        var list = entry[1], section = IS.cat(list[0].cat);
        var heading = groups.size > 1 ? '<b>' + esc(spName(list[0].spec) + (section ? ' · ' + section.en : '')) + '</b>' : '';
        return '<div>' + heading + list.map(function (subject) {
          return '<label class="opt"><input type="checkbox" name="subjects" value="' + esc(subject.id) + '" data-subject-space="' + esc(entry[0]) +
            '"' + (saved.includes(subject.id) ? ' checked' : '') + '><span lang="en" dir="ltr">' + esc(subject.en) + '</span></label>';
        }).join('') + '</div>';
      }).join('') + '</div></details>' + (!scoped && !file.id ? '<small>' +
        esc(A('اختر مواد من القسم نفسه.', 'Choose subjects from the same study section.')) + '</small>' : '') + '</fieldset>';
  }
  IS.librarySubjectField = librarySubjectField;
  IS.librarySubjectMetadata = function (value, file) {
    var ids = Array.from(new Set([].concat(value || []))), section = IS.mySection();
    var first = IS.subj(ids[0]);
    var scope = file ? IS.studyScope(file) : first || { spec: IS.SPEC || 'medicine', cat: section ? section.id : '' };
    if (ids.some(function (id) {
      var subject = IS.subj(id);
      return !subject || subject.spec !== scope.spec || subject.cat !== scope.cat;
    })) throw new Error(A('اختر مواد من القسم نفسه.', 'Choose subjects from the same study section.'));
    return { subject: ids[0] || null, subjects: ids, spec: scope.spec, cat: scope.cat };
  };
  document.addEventListener('change', function (event) {
    if (!event.target.matches('input[data-subject-space]')) return;
    var picker = event.target.closest('[data-library-subjects]');
    var selected = IS.$$('input:checked', picker), space = selected.length && selected[0].dataset.subjectSpace;
    IS.$$('input:not(:checked)', picker).forEach(function (input) { input.disabled = !!space && input.dataset.subjectSpace !== space; });
    var summary = picker.querySelector('[data-subject-summary]');
    summary.textContent = selected.map(function (input) { return (IS.subj(input.value) || {}).en; }).filter(Boolean).join(' · ') || summary.dataset.placeholder;
  });

  IS.libraryKind = kind;
  function inKind(file, tab) { return tab === 'all' || file.kind === tab || (tab === 'reference' && file.kind === 'book'); }
  function publishedTime(file) { return file.published_at || file.created_at || ''; }
  function starsCount(file) { return Number(file.rating_count == null ? file.n_reviews : file.rating_count) || 0; }
  function starsAverage(file) { return Number(file.average_rating == null ? file.rating : file.average_rating) || 0; }
  IS.ratingSort = function (first, second, order) {
    var a = IS.grade(first._parts ? IS.seriesScore(first.series_id) : first);
    var b = IS.grade(second._parts ? IS.seriesScore(second.series_id) : second);
    var byCount = b.n - a.n, byAverage = b.score - a.score;
    return order === 'best' ? byAverage || byCount : byCount || byAverage;
  };
  function ratingContents(file) { return IS.gradeInner(file); }
  function ratingLabel(file) {
    var series = file.feedback_kind === 'series', grade = IS.grade(file);
    var label = series ? A('قيّم السلسلة', 'Rate this series') : file.feedback_kind === 'file' ? A('قيّم الملف', 'Rate this file') : A('قيّم بالنجوم', 'Rate with stars');
    return grade.n ? label + ' · ' + grade.score.toFixed(1) + ' / 5 (' + N(grade.n) + ')' : label;
  }
  function ratingData(file) {
    return { rating_count: starsCount(file), rating_points: Number(file.rating_points) || Math.round(starsAverage(file) * starsCount(file)),
      average_rating: starsAverage(file) };
  }
  IS.libraryRatingRow = function (button) {
    var data = button.dataset;
    return { like_count: Number(data.likes) || 0, dislike_count: Number(data.dislikes) || 0, rating_count: Number(data.count) || 0,
      rating_points: Number(data.points) || 0, rated_like_count: Number(data.ratedLike) || 0, rated_dislike_count: Number(data.ratedDislike) || 0 };
  };
  IS.libraryRating = function (file, interactive, feedbackKind) {
    file = Object.assign({ feedback_kind: feedbackKind || 'file' }, file);
    var rating = ratingData(file);
    var attributes = ' class="library-rating" data-library-file="' + esc(file.id) + '" data-library-kind="' + file.feedback_kind + '" aria-label="' + esc(ratingLabel(file)) + '"';
    /* a small «Rate» pill beside the stars shows where to rate (owner, 29 Nov 2026); «Your rating» once rated */
    attributes += ' data-rl="' + esc(file.my_stars ? IS.A('✓ قيّمت', '✓ Rated') : IS.A('قيّم', 'Rate')) + '"';
    return interactive ? '<button type="button"' + attributes + ' data-act="rate-library-file" aria-expanded="false" data-owner="' + esc(file.owner_id || (file.feedback_kind === 'event' ? file.lecturer_id : file.feedback_kind === 'file' ? '' : file.user_id) || '') +
      '" data-likes="' + (Number(file.like_count) || 0) + '" data-dislikes="' + (Number(file.dislike_count) || 0) + '" data-rated-like="' + (Number(file.rated_like_count) || 0) + '" data-rated-dislike="' + (Number(file.rated_dislike_count) || 0) + '" data-own-stars="' + (file.my_stars == null ? '' : Number(file.my_stars)) + '" data-count="' + rating.rating_count + '" data-points="' + rating.rating_points + '">' +
      ratingContents(file) + '</button>' : '<span' + attributes + ' role="img">' + ratingContents(file) + '</span>';
  };
  function updateRating(id, file, feedbackKind) {
    feedbackKind = feedbackKind || 'file';
    if (feedbackKind === 'series') IS.keepSeriesScore(id, file);
    IS.$$('[data-library-file]').filter(function (el) { return el.dataset.libraryFile === id && el.dataset.libraryKind === feedbackKind; }).forEach(function (el) {
      file = Object.assign(IS.libraryRatingRow(el), { feedback_kind: feedbackKind }, file);
      el.innerHTML = ratingContents(file);
      el.setAttribute('aria-label', ratingLabel(file)); if (file.my_stars) el.dataset.rl = IS.A('✓ قيّمت', '✓ Rated');
      el.dataset.count = starsCount(file);
      el.dataset.points = Number(file.rating_points) || 0;
      el.dataset.likes = Number(file.like_count) || 0;
      el.dataset.dislikes = Number(file.dislike_count) || 0;
      el.dataset.ratedLike = Number(file.rated_like_count) || 0;
      el.dataset.ratedDislike = Number(file.rated_dislike_count) || 0;
      if (file.my_stars != null) el.dataset.ownStars = file.my_stars;
    });
    if (IS.regradeBars) IS.regradeBars(feedbackKind + '/' + id, file);
    var home = IS.$('.section-feed'), library = IS.$('#lres');
    if (home) home.dispatchEvent(new CustomEvent('feed-feedback', { detail: { key: feedbackKind + '/' + id, values: file } }));
    if (library && feedbackKind === 'file') library.dispatchEvent(new CustomEvent('library-feedback', { detail: { id: id, values: file } }));
  }
  IS.updateLibraryRating = updateRating;
  function syncStars(panel, value) {
    IS.$$('[data-act=save-library-stars]', panel).forEach(function (button) {
      var stars = Number(button.dataset.stars);
      button.classList.toggle('on', stars <= value);
      button.setAttribute('aria-pressed', stars === value);
    });
  }
  function closeRating(button) {
    button.ratingPanel.hidden = true;
    button.setAttribute('aria-expanded', 'false');
  }
  /* the stars open as a small pop-up beside the rating, like the reactions picker (owner, 21 Nov 2026: "it should not open below") */
  function placeRating(button, panel) {
    var r = button.getBoundingClientRect(), w = panel.offsetWidth || 260, h = panel.offsetHeight || 60;
    var left = Math.min(Math.max(8, r.left + r.width / 2 - w / 2), innerWidth - w - 8), top = r.top - h - 10;
    if (top < 70) top = r.bottom + 10;
    panel.style.left = left + 'px'; panel.style.top = top + 'px';
  }
  function shutAll(except) { IS.$$('.library-rate-panel.pop').forEach(function (p) { if (p !== except && !p.hidden && p.ratingButton) closeRating(p.ratingButton); }); }
  document.addEventListener('click', function (e) { if (!e.target.closest('.library-rate-panel.pop, [data-act=rate-library-file]')) shutAll(); }, true);
  window.addEventListener('scroll', function () { shutAll(); }, { passive: true });
  window.addEventListener('hashchange', function () { IS.$$('.library-rate-panel.pop').forEach(function (p) { p.hidden = true; if (p.parentNode) p.parentNode.removeChild(p); if (p.ratingButton) p.ratingButton.ratingPanel = null; }); });
  IS.ACT['rate-library-file'] = function (button) {
    var panel = button.ratingPanel, d = button.dataset, series = d.libraryKind === 'series';
    if (panel && !panel.hidden) return closeRating(button);
    if (!panel) {
      var myId = IS.ME && IS.ME.id, own = myId && myId === d.owner;
      panel = button.ratingPanel = document.createElement('section');
      panel.className = 'library-rate-panel pop';
      panel.id = 'rate-file-' + d.libraryFile;
      panel.setAttribute('aria-label', series ? A('تقييم السلسلة', 'Series rating') : A('تقييم الملف', 'File rating'));
      button.setAttribute('aria-controls', panel.id);
      panel.innerHTML = (own ? '<p class="mut">' + esc(A('هذا منشورك؛ يقيّمه الآخرون.', 'Your own post: others rate it.')) + '</p>' : '') +
        (myId && !own ? '<div class="library-rate-stars" role="group" aria-label="' + esc(A('اختر عدد النجوم', 'Choose your stars')) + '">' +
          [1, 2, 3, 4, 5].map(function (star) {
            return '<button type="button" data-act="save-library-stars" data-stars="' + star + '" aria-pressed="false" aria-label="' +
              esc(A(star + ' من 5', star + ' out of 5')) + '">' + ic('star') + '</button>';
          }).join('') + '</div>' : own ? '' :
          '<button type="button" class="btn ghost sm" data-act="login">' + esc(A('سجّل الدخول للتقييم', 'Sign in to rate')) + '</button>') +
        /* no «How is the rating calculated?» link under the stars (owner, 20 Nov 2026) */
        '<span class="mut" data-rating-result role="status"></span>';
      document.body.appendChild(panel);
      panel.ratingButton = button;
      panel.addEventListener('keydown', function (event) {
        if (event.key !== 'Escape') return;
        closeRating(button);
        button.focus();
      });
      if (myId && !own) {
        if (d.ownStars !== '') {
          panel.myStars = Number(d.ownStars);
          syncStars(panel, panel.myStars);
        } else {
          var starsQuery = { eq: { [(d.libraryKind || 'file') + '_id']: d.libraryFile, user_id: myId }, select: 'stars', limit: 1 };
          panel.ownRating = (series ? IS.fetchSeriesScores([d.libraryFile]) : DB.q('feed_feedback', starsQuery)).then(function (rows) {
            var stars = Number(rows[0] && (series ? rows[0].my_stars : rows[0].stars)) || 0;
            if (panel.isConnected && !panel.touched) {
              panel.myStars = stars;
              button.dataset.ownStars = stars;
              syncStars(panel, stars);
            }
            return stars;
          }).catch(function () {});
        }
      }
    }
    shutAll(panel);
    panel.hidden = false;
    placeRating(button, panel);
    button.setAttribute('aria-expanded', 'true');
  };
  IS.ACT['save-library-stars'] = async function (button) {
    var panel = button.closest('.library-rate-panel'), opener = panel.ratingButton;
    var account = IS.ME && IS.ME.id;
    if (panel.saving || !account) return;
    var value = Number(button.dataset.stars), previous = panel.myStars;
    var id = opener.dataset.libraryFile, feedbackKind = opener.dataset.libraryKind;
    var status = panel.querySelector('[data-rating-result]');
    var controls = IS.$$('[data-act=save-library-stars]', panel);
    panel.saving = panel.touched = true;
    controls.forEach(function (control) { control.disabled = true; });
    syncStars(panel, value);
    status.textContent = A('جارٍ حفظ التقييم…', 'Saving rating…');
    try {
      var saved = await IS.feedVote(feedbackKind, id, value, 'rate');
      if (!saved) throw new Error('rating_unavailable');
      if ((IS.ME || {}).id !== account) return;
      panel.myStars = value;
      updateRating(id, saved, feedbackKind);
      IS.$$('[data-act=rate-library-file]').filter(function (el) { return el.dataset.libraryFile === id && el.dataset.libraryKind === feedbackKind; }).forEach(function (el) {
        el.dataset.ownStars = value;
      });
      status.textContent = '';
      setTimeout(function () { if (opener.ratingPanel && !opener.ratingPanel.hidden) closeRating(opener); }, 350);
      if (IS.toast) IS.toast(A('حُفظ تقييمك ', 'Rating saved ') + '★'.repeat(value));
    } catch (error) {
      if ((IS.ME || {}).id !== account) return;
      panel.myStars = previous == null ? await panel.ownRating : previous;
      syncStars(panel, panel.myStars || 0);
      status.textContent = A('تعذّر الحفظ. اختر التقييم مرة أخرى.', 'Could not save. Choose a star to retry.');
    } finally {
      panel.saving = false;
      controls.forEach(function (control) { control.disabled = false; });
    }
  };
  IS.sectionLibraryFiles = async function (spec, cat) {
    if (IS.loadBuys) await IS.loadBuys();
    var scope = { status: 'published', spec: spec, cat: cat };
    var groups = await Promise.all([
      DB.q('files', { eq: scope, order: ['published_at', false], limit: 40 }),
      DB.q('files', { eq: scope, neq: { rating_count: 0 }, order: ['average_rating', false], limit: 40 }),
      DB.q('files', { eq: scope, neq: { rating_count: 0 }, order: ['rating_count', false], limit: 40 })
    ]);
    var files = Array.from(new Map(groups.flat().filter(IS.inStudySpace).map(function (file) { return [file.id, file]; })).values());
    return IS.seriesCollapse ? IS.seriesCollapse(files) : files;
  };
  IS.libraryCover = function (file) {
    var genre = kind(file.kind);
    var shortTitle = String(file.title || '').slice(0, 54);
    var cover = file.cover || '', publicCover = /^(https:\/\/|img\/|data:image\/)/.test(cover);
    var src = publicCover ? IS.U(cover) : esc(cover && DB.cachedLibraryCover ? DB.cachedLibraryCover(cover) : '');
    return '<span class="library-cover k-' + esc(genre[0]) + '"><span class="library-cover-placeholder" aria-hidden="true">' + ic(genre[1]) +
      '<b dir="auto">' + esc(shortTitle) + '</b></span>' + (cover ? '<img loading="lazy" alt=""' +
        (src ? ' src="' + src + '"' : '') + (!publicCover ? ' data-library-cover="' + esc(cover) + '"' : '') + '>' : '') + '</span>';
  };
  IS.hydrateLibraryCovers = async function (root) {
    var photos = IS.$$('img[data-library-cover]', root).filter(function (photo) {
      var src = photo.getAttribute('src');
      return !src || (DB.live && src !== DB.cachedLibraryCover(photo.dataset.libraryCover));
    });
    if (!photos.length) return;
    var paths = Array.from(new Set(photos.map(function (photo) { return photo.dataset.libraryCover; })));
    var urls = new Map();
    if (DB.live) {
      urls = await DB.libraryCoverUrls(paths);
    } else {
      await Promise.all(paths.map(async function (path) { urls.set(path, await DB.fileUrl('library', path)); }));
    }
    photos.forEach(function (photo) { var url = urls.get(photo.dataset.libraryCover); if (url && photo.isConnected) photo.src = url; });
  };

  /* the Clinical library in parts (owner, 17 Dec 2026: «the clinical part must be divided into medicine, pediatric, obstetric and surgery
     and series resources»; 19 Dec 2026: «still looks disorganized … it is just Series, not Series and groups … the group names in English
     only … as admin I should be able to organise where to put and move the books»). One row of English part tabs; «All» shows each part
     under its own heading with the Master Review book of that subject first (the separate shelf above the library is gone here); a
     series (a group of sheets or books) is shown under «Series»; files of other clinical subjects under «Other». The part and the order
     of every book are set by an admin in «Arrange library» and kept in settings.lib_layout ({key: {p: part, o: place}}; key = file id,
     's:' + series id, or 'mr:' + Master Review book id). DEF_LAYOUT holds the owner's own choices for files whose subject says nothing. */
  var PARTS = [['medicine', 's_heart', 'Medicine'], ['pediatrics', 's_baby', 'Pediatrics'], ['obgyn', 's_obgyn', 'Obstetrics & Gynaecology'],
    ['surgery', 's_scalpel', 'Surgery'], ['series', 'layers', 'Series'], ['other', 'grid', 'Other']];
  var DEF_LAYOUT = { '1055747b-867a-433c-8be1-28140e126cc4': { p: 'medicine' } };   /* Medicine cases, Dr. Maiada (owner, 19 Dec 2026) */
  function clinicalLibrary() { var s = IS.mySection && IS.mySection(); return !!(s && s.id === 'clinical'); }
  function layout() { var m = {}; try { m = JSON.parse(IS.SET.lib_layout || '{}') || {}; } catch (e) {} return Object.assign({}, DEF_LAYOUT, m); }
  function canArrange() { return !!(IS.ME && IS.can && IS.can('settings', 'edit')); }
  function keyOf(f) { return f._mr ? 'mr:' + f._mr.id : f._parts ? 's:' + f.series_id : f.id; }
  function partOf(f, lay) {
    var x = (lay || layout())[keyOf(f)];
    if (x && x.p && PARTS.some(function (p) { return p[0] === x.p; })) return x.p;
    if (f._mr) return f._mr.id === 'obstetrics' ? 'obgyn' : f._mr.id;
    if (f.series_id || f._parts) return 'series';
    var subs = fileSubjects(f), four = PARTS.slice(0, 4).map(function (p) { return p[0]; });
    for (var i = 0; i < subs.length; i++) if (four.indexOf(subs[i]) >= 0) return subs[i];   /* the uploader's first subject wins */
    return 'other';
  }
  /* «where to put it» while uploading (owner, 19 Dec 2026: «I should be able to choose where to put the book while uploading»): English
     pills of the library parts. A subject part puts that subject first (so the file goes there for everyone); for the team the choice is
     also written into settings.lib_layout, which can also place a file under Other or a series in a subject panel. */
  IS.libShelfField = function (series) {
    if (!clinicalLibrary()) return '';
    return '<fieldset class="sellf lshelf"><legend>' + esc(A('مكانه في المكتبة', 'Place in the library')) + '</legend><div class="lshelf-o">' +
      PARTS.filter(function (p) { return series || p[0] !== 'series'; }).map(function (p) {
        return '<label><input type="radio" name="shelf" value="' + p[0] + '"' + (series && p[0] === 'series' ? ' checked' : '') + '><span lang="en" dir="ltr">' + ic(p[1]) + esc(p[2]) + '</span></label>';
      }).join('') + '</div><small>' + esc(series ? A('تظهر المجموعة ككتاب واحد في المكان الذي تختاره.', 'The group shows as one book in the place you choose.') :
        A('اختياري. إن لم تختر، يوضع حسب المادة.', 'Optional. If you leave it, it goes by its subject.')) + '</small></fieldset>';
  };
  IS.applyShelf = function (shelf, meta) {
    if (!shelf || ['medicine', 'pediatrics', 'obgyn', 'surgery'].indexOf(shelf) < 0 || !IS.subj(shelf) || !meta) return meta;
    var sub = IS.subj(shelf); if (meta.spec && (sub.spec !== meta.spec || sub.cat !== meta.cat)) return meta;
    meta.subjects = [shelf].concat((meta.subjects || []).filter(function (x) { return x !== shelf; })); meta.subject = shelf;
    return meta;
  };
  IS.placeShelf = async function (key, shelf) {
    if (!shelf || !key || !canArrange() || !PARTS.some(function (p) { return p[0] === shelf; })) return;
    var lay = {}; try { lay = JSON.parse(IS.SET.lib_layout || '{}') || {}; } catch (e) {}
    lay[key] = Object.assign({}, lay[key] || {}, { p: shelf });
    try { await DB.upsert('settings', { id: 'lib_layout', value: JSON.stringify(lay) }); IS.SET.lib_layout = JSON.stringify(lay); } catch (e) {}
  };
  /* the Master Review books as library items (their cards come from js/books.js) */
  function mrItems(words, subs) {
    if (!IS.BOOKS || !IS.bookCard || IS.SPEC !== 'medicine' || T.k !== 'all') return [];
    return IS.BOOKS.filter(function (b) {
      var part = b.id === 'obstetrics' ? 'obgyn' : b.id;
      if (subs && subs.length && subs.indexOf(part) < 0) return false;
      if (words && words.length) { var hay = IS.norm([b.en, b.ar, b.subject, 'master review'].join(' ')); if (!words.every(function (x) { return hay.indexOf(x) >= 0; })) return false; }
      return true;
    }).map(function (b) { return { id: 'mr:' + b.id, title: b.en, _mr: b }; });
  }
  function ordered(rows, lay) {
    return rows.slice().sort(function (a, b) {
      var oa = (lay[keyOf(a)] || {}).o, ob = (lay[keyOf(b)] || {}).o;
      if (oa != null || ob != null) return (oa == null ? 1e9 : oa) - (ob == null ? 1e9 : ob);
      if (!!a._mr !== !!b._mr) return a._mr ? -1 : 1;
      if (a._mr) return 0;
      return (T.sort === 'new' ? 0 : IS.ratingSort(a, b, T.sort)) || publishedTime(b).localeCompare(publishedTime(a));
    });
  }
  function itemCard(f) {
    var c = f._mr ? IS.bookCard(f._mr) : f._parts ? IS.seriesCard(f) : fileCard(f);
    if (!T.org) return c;
    var k = keyOf(f), lay = T.lay || layout(), p = partOf(f, lay);
    return '<div class="lit"><div class="lorg" data-lkey="' + esc(k) + '" lang="en" dir="ltr"><select data-lsetpart aria-label="Group">' +
      PARTS.map(function (x) { return '<option value="' + x[0] + '"' + (x[0] === p ? ' selected' : '') + '>' + esc(x[2]) + '</option>'; }).join('') +
      '</select><button type="button" class="lmv" data-lmove="-1" title="Move earlier" aria-label="Move earlier">&#8593;</button>' +
      '<button type="button" class="lmv" data-lmove="1" title="Move later" aria-label="Move later">&#8595;</button></div>' + c + '</div>';
  }
  /* the shelf view (owner, 19 Dec 2026, his picture «the way I expect my library design»): one wide «Series» panel (the Master Review
     books on one shelf, each other series as a cover with its number of parts), then a panel per subject (Medicine, Surgery, Pediatrics,
     Obstetrics & Gynaecology; Other only when it has books) with a navy title band, «Show all» and the covers standing on a wooden shelf.
     «Show all» lists that part with the full cards; admins switch on «Arrange library» to move books between parts and reorder them. */
  function partBar() {
    if (T.part) {
      return '<div class="lshbar"><button type="button" class="btn ghost sm" data-lpart="">' + ic('grid') + esc(A('كل المكتبة', 'Whole library')) + '</button>' + arrBtn() + '</div>';
    }
    return canArrange() ? '<div class="lshbar">' + (T.org ? '<b>' + esc(A('ترتيب المكتبة', 'Arrange library')) + '</b>' : '') + arrBtn() + '</div>' : '';
  }
  function arrBtn() {
    return canArrange() ? '<button type="button" class="lpart larr' + (T.org ? ' on' : '') + '" data-lorg><i>' + ic(T.org ? 'check' : 'edit') + '</i><b>' +
      esc(T.org ? A('تم', 'Done') : A('ترتيب المكتبة', 'Arrange library')) + '</b></button>' : '';
  }
  function bookLink(f) {
    if (f._mr) return '<a class="lbk" href="#book/' + esc(f._mr.id) + '" title="' + esc(f._mr.en) + '"><span class="lbk-c"><img src="' + IS.U('img/books/' + f._mr.id + '.webp') +
      '" alt="' + esc(f._mr.en) + '" loading="lazy" decoding="async"></span></a>';
    if (f._parts) {
      var first = f._parts[0];
      return '<a class="lbk" href="#series/' + esc(f.series_id) + '" title="' + esc(f.series_title || first.title) + '"><span class="lbk-c">' + IS.libraryCover(IS.seriesFace(first)) +
        '<span class="lbk-n">' + ic('layers') + N(f._parts.length) + '</span></span></a>';
    }
    return '<a class="lbk" href="#file/' + esc(f.id) + '" title="' + esc(f.title) + '"><span class="lbk-c">' + IS.libraryCover(f) + '</span></a>';
  }
  function shelf(rows) { return '<div class="lsh-row">' + rows.map(bookLink).join('') + '</div><div class="lsh-board" aria-hidden="true"></div>'; }
  /* every series stands in the Series panel as ONE book (owner, 19 Dec 2026: «the series book appears as one book; when pressed it shows all
     the series in a shelf, same for Master Review and Case Files»); Master Review uses the owner's series cover img/books/master-review.webp.
     Tapping a series book opens its shelf under the row (T.ser = 'mr' or 's:' + series id); tapping it again closes it. */
  function serBook(k, cover, title, count, unit) {
    return '<div class="lsh-grp lsh-one' + (T.ser === k ? ' on' : '') + '"><h3 lang="en" dir="auto">' + esc(title) + '</h3><div class="lsh-row">' +
      '<button type="button" class="lbk lbk-ser" data-lser="' + esc(k) + '" aria-expanded="' + (T.ser === k) + '" title="' + esc(title) + '"><span class="lbk-c">' + cover +
      '<span class="lbk-n">' + ic('layers') + N(count) + '</span></span></button></div><div class="lsh-board" aria-hidden="true"></div>' +
      '<span class="lsh-n">' + ic(unit === 'b' ? 'open' : 'layers') + N(count) + ' ' + esc(unit === 'b' ? A('كتب', 'books') : A('أجزاء', 'parts')) + '</span></div>';
  }
  function shelfView(items, lay, searching) {
    var mr = items.filter(function (f) { return f._mr; }), series = ordered(items.filter(function (f) { return !f._mr && partOf(f, lay) === 'series'; }), lay);
    var h = '', open = '';
    if (T.ser && !(T.ser === 'mr' ? mr.length : series.some(function (f) { return f._parts && 's:' + f.series_id === T.ser; }))) T.ser = '';
    if (mr.length || series.length) {
      var books = (mr.length ? [serBook('mr', '<img src="' + IS.U('img/books/master-review.webp') + '" alt="Master Review Series" loading="lazy" decoding="async">', 'Master Review', mr.length, 'b')] : [])
        .concat(series.map(function (f) {
          if (!f._parts) return '<div class="lsh-grp lsh-one"><h3 lang="en" dir="auto">' + esc(f.title) + '</h3>' + shelf([f]) + '</div>';
          return serBook('s:' + f.series_id, IS.libraryCover(IS.seriesFace(f._parts[0])), f.series_title || f._parts[0].title, f._parts.length, 'p');
        }));
      if (T.ser === 'mr') open = '<div class="lsh-open"><header><h3 lang="en">' + ic('open') + 'Master Review Series</h3><button type="button" class="lsh-x" data-lser="mr" aria-label="' + esc(A('إغلاق', 'Close')) + '">&times;</button></header>' + shelf(mr) + '</div>';
      else if (T.ser) {
        var sf = series.find(function (f) { return f._parts && 's:' + f.series_id === T.ser; });
        open = '<div class="lsh-open"><header><h3 lang="en" dir="auto">' + ic('layers') + esc(sf.series_title || sf._parts[0].title) + '</h3><a class="lsh-all" href="#series/' + esc(sf.series_id) + '">' +
          esc(A('صفحة السلسلة', 'Series page')) + ic('chev', 'fl') + '</a><button type="button" class="lsh-x" data-lser="' + esc(T.ser) + '" aria-label="' + esc(A('إغلاق', 'Close')) + '">&times;</button></header>' +
          shelf(sf._parts) + '</div>';
      }
      h += '<section class="lsh lsh-series"><header class="lsh-h"><span>' + ic('layers') + '</span><h2 lang="en">Series</h2></header><div class="lsh-body">' + books.join('') + '</div>' + open + '</section>';
    }
    var panels = PARTS.filter(function (p) { return p[0] !== 'series'; }).map(function (p) {
      var rows = ordered(items.filter(function (f) { return partOf(f, lay) === p[0] && !(f._mr && p[0] === 'series'); }), lay);
      if (!rows.length && (searching || p[0] === 'other')) return '';
      return '<section class="lsh lsh-sub lp-' + p[0] + '"><header class="lsh-h"><span>' + ic(p[1]) + '</span><h2 lang="en">' + esc(p[2]) + '</h2>' +
        (rows.length ? '<button type="button" class="lsh-all" data-lpart="' + p[0] + '">' + esc(A('عرض الكل', 'Show all')) + ' <small>' + N(rows.length) + '</small>' + ic('chev', 'fl') + '</button>' : '') +
        '</header><div class="lsh-body">' + (rows.length ? shelf(rows.slice(0, 8)) : '<p class="lsh-empty">' + esc(A('لا توجد كتب هنا بعد', 'No books here yet')) + '</p><div class="lsh-board" aria-hidden="true"></div>') +
        '</div><i class="lsh-art" aria-hidden="true">' + ic(p[1]) + '</i></section>';
    }).join('');
    return h + (panels ? '<div class="lsh-grid">' + panels + '</div>' : '');
  }
  IS.page('library', async function (tab) {
    if (tab && tab.charAt(0) === '@') { T.sp = tab === '@all' ? '' : tab.slice(1); tab = T.k; } if (IS.SPEC) T.sp = IS.SPEC;
    var scope = IS.SPEC + '/' + ((IS.mySection() || {}).id || '');
    if (T.scope !== scope) { T.scope = scope; T.k = 'all'; T.sort = 'new'; T.part = ''; IS.LCOLL = null; }
    T.k = tab || T.k || 'all';
    if (IS.loadBuys) await IS.loadBuys();
    var fs = (await DB.q('files', { eq: { status: 'published' }, order: ['published_at', false] })).filter(function (f) { return f.kind !== 'master_review' && (!T.sp || fspec(f) === T.sp) && IS.inStudySpace(f); }), me = IS.ME;
    var reqs = me ? await DB.q('requests', { eq: { user_id: me.id }, order: ['created_at', false] }) : [];
    var h = IS.banner(IS.T('مكتبتي', 'My Library'), esc(A('كل كتبك وملفاتك الدراسية في مكان واحد', 'All your books and study files in one place')), 'open', '', 'libban') + (IS.SPEC ? '' : specBar());
    h += '<section class="ltabs"><a href="#library/requests" class="lt req' + (T.k === 'requests' ? ' on' : '') + '">' + ic('receipt') + '<b>' + esc(A('الطلبات', 'Requests')) + '</b>' + (reqs.filter(function (r) { return r.status === 'pending' || r.status === 'progress'; }).length ? '<i>' + N(reqs.filter(function (r) { return r.status === 'pending' || r.status === 'progress'; }).length) + '</i>' : '') + '</a>' +
      '<a href="#library/all" class="lt' + (T.k === 'all' ? ' on' : '') + '">' + ic('grid') + '<b>' + esc(A('الكل', 'All Files')) + '</b><small>' + N(fs.length) + '</small></a>' +
      TABS.map(function (id) { var k = kind(id); return '<a href="#library/' + k[0] + '" class="lt' + (T.k === k[0] ? ' on' : '') + '">' + ic(k[1]) + '<b>' + esc(A(k[2], k[3])) + '</b><small>' + N(fs.filter(function (f) { return inKind(f, k[0]); }).length) + '</small></a>'; }).join('') + '</section>';
    if (T.k === 'requests') return h + requestsView(reqs, fs);
    if (T.k === 'uploads') {
      if (!me) return h + IS.empty('lock', A('سجّل الدخول لعرض ملفاتك', 'Sign in to view your uploads'));
      var uploads = await DB.q('files', { eq: { owner_id: me.id }, order: ['created_at', false] });
      return h + '<section class="box"><h2>' + ic('upload') + IS.T('ملفاتي المرفوعة', 'My uploads') + '</h2>' +
        (uploads.length ? '<div class="table">' + uploads.map(function (file) {
          return '<div class="tr"><a class="grow" href="#file/' + esc(file.id) + '"><b dir="auto">' + esc(file.title) + '</b></a>' +
            IS.status(file.status) + editFileButton(file) + '</div>';
        }).join('') + '</div>' : '<p class="mut">' + esc(A('لا توجد ملفات مرفوعة بعد.', 'You have no uploads yet.')) + '</p>') + '</section>';
    }
    var list = fs.filter(function (f) { return inKind(f, T.k); });
    function renderFiles(rows, coll) {
      if (IS.seriesCollapse) rows = IS.seriesCollapse(rows);
      rows.sort(function (a, b) { return (T.sort === 'new' ? 0 : IS.ratingSort(a, b, T.sort)) || publishedTime(b).localeCompare(publishedTime(a)); });
      return (coll ? '<p class="count">' + ic('folder') + esc(coll.n) + ' <button class="link" data-act="lcoll" data-i="-1">' + esc(A('عرض الكل', 'Show all')) + '</button></p>' : '') +
        (rows.length ? '<div class="grid g4 files">' + rows.map(function (f) { return f._parts ? IS.seriesCard(f) : fileCard(f); }).join('') + '</div>' :
          IS.empty(kind(T.k)[1], A('لا توجد ملفات هنا بعد', 'No files here yet'), A('لم تجد ما تبحث عنه؟ اطلبه من المكتبة.', 'Can’t find it? Request it from the library.'), '<a class="btn pri" href="#library/requests">' + ic('plus') + esc(A('اطلبه الآن', 'Request it')) + '</a>'));
    }
    var subjects = IS.SUBJ.filter(IS.inStudySpace), subjectListings = new Map();
    fs.forEach(function (file) {
      fileSubjects(file).forEach(function (id) {
        if (!subjectListings.has(id)) subjectListings.set(id, new Set());
        subjectListings.get(id).add(file.series_id || file.id);
      });
    });
    h += '<div class="tool library-tools"><label class="field">' + ic('search') + '<input id="lq" type="search" placeholder="' + esc(A('ابحث في مكتبتي…', 'Search the library…')) + '"></label>' +
      (subjects.length ? '<details class="fg"><summary>' + ic('filter') + esc(A('المواد', 'Subjects')) + ic('down') + '</summary><div>' + subjects.map(function (s) { return '<label class="opt"><input type="checkbox" data-lf="sub" value="' + s.id + '"><span>' + esc(s.en) + '</span><em>' + N((subjectListings.get(s.id) || new Set()).size) + '</em></label>'; }).join('') + '</div></details>' : '') +
      '<select class="sel" id="library-sort" aria-label="' + esc(A('ترتيب الملفات', 'Sort library files')) + '">' +
      [['new', 'الأحدث', 'Newest'], ['best', 'الأعلى تقييمًا', 'Best rated'], ['most-rated', 'الأكثر تقييمًا', 'Most rated']].map(function (item) {
        return '<option value="' + item[0] + '"' + (T.sort === item[0] ? ' selected' : '') + '>' + esc(A(item[1], item[2])) + '</option>';
      }).join('') + '</select>' +
      '<button class="btn pri" data-act="share-file">' + ic('upload') + esc(A('شارك ملفًا', 'Share a file')) + '</button>' +
      (me ? '<a class="btn ghost" href="#library/uploads">' + ic('upload') + esc(A('ملفاتي المرفوعة', 'My uploads')) +
        '</a><a class="btn ghost" href="#sales">' + ic('cart') + esc(A('مبيعاتي', 'My sales')) + '</a>' : '') + '</div>' + (clinicalLibrary() ? '<div id="lpartbar"></div>' : '') + '<div id="lres">' + renderFiles(list.slice()) + '</div>' +
      (me ? '<div class="library-extra">' + collBox() + '</div>' : '');
    IS.after = function () {
      var sel = {}, fill = function () {
        var w = IS.norm(($('#lq') || {}).value || '').split(' ').filter(Boolean), subs = Object.keys(sel).filter(function (k) { return sel[k]; }), coll = IS.LCOLL;
        var r = list.filter(function (f) { if (subs.length && !fileSubjects(f).some(function (id) { return subs.includes(id); })) return false; if (coll && (coll.items || []).indexOf(f.id) < 0) return false;
          if (w.length) { var hay = IS.norm([f.title, f.about, f.author, f.series_title].concat(IS.librarySubjectNames(f), f.tags || [], kind(f.kind).slice(2), +f.price > 0 ? ['paid', 'مدفوع'] : ['free', 'مجاني']).join(' ')); if (!w.every(function (x) { return hay.indexOf(x) >= 0; })) return false; } return true; });
        var clin = clinicalLibrary();
        if (clin && !coll) {
          var lay = T.lay = layout(), items = mrItems(w, subs).concat(IS.seriesCollapse(r.slice()));
          var pb = $('#lpartbar'); if (pb) pb.innerHTML = partBar();
          var html = !T.part && !T.org ? shelfView(items, lay, !!(w.length || subs.length)) : PARTS.filter(function (p) { return !T.part || T.part === p[0]; }).map(function (p) {
            var rows = ordered(items.filter(function (f) { return partOf(f, lay) === p[0]; }), lay); if (!rows.length) return '';
            return '<section class="lpsec lp-' + p[0] + '"><header><span>' + ic(p[1]) + '</span><h2 lang="en">' + esc(p[2]) + '</h2><small>' + N(rows.length) + '</small></header>' +
              '<div class="grid g4 files' + (T.org ? ' lorgon' : '') + '">' + rows.map(itemCard).join('') + '</div></section>';
          }).join('');
          $('#lres').innerHTML = html || renderFiles([], null);
          if (IS.loadBookFeedback) IS.loadBookFeedback($('#lres')).catch(function () {});
        } else $('#lres').innerHTML = renderFiles(r, coll);
        IS.hydrateLibraryCovers($('#lres')).catch(function () {});
        if (IS.hydrateFeedReactions) IS.hydrateFeedReactions($('#lres'));
      };
      $('#lres').addEventListener('library-feedback', function (event) {
        var file = fs.find(function (row) { return row.id === event.detail.id; });
        if (file) Object.assign(file, event.detail.values);
      });
      if (IS.LTAG) { $('#lq').value = IS.LTAG; IS.LTAG = ''; }
      IS.libFill = fill; fill(); $('#lq').oninput = fill;
      var main0 = $('#lres') && $('#lres').parentNode;
      async function saveLayout(lay) {
        try { await DB.upsert('settings', { id: 'lib_layout', value: JSON.stringify(lay) }); IS.SET.lib_layout = JSON.stringify(lay); }
        catch (err) { IS.toast(A('لم يُحفظ الترتيب', 'The order was not saved'), true); }
        fill();
      }
      function partList(lay, part) {
        var all = mrItems([], []).concat(IS.seriesCollapse(list.slice()));
        return ordered(all.filter(function (f) { return partOf(f, lay) === part; }), lay).map(keyOf);
      }
      if (main0 && clinicalLibrary()) {
        main0.addEventListener('click', function (e) {
          var sr = e.target.closest('[data-lser]');
          if (sr) { e.preventDefault(); var sk = sr.getAttribute('data-lser'); T.ser = T.ser === sk ? '' : sk; fill(); if (T.ser) { var op = $('.lsh-open'); if (op) op.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); } return; }
          var o = e.target.closest('[data-lorg]');
          if (o) { e.preventDefault(); T.org = !T.org; fill(); return; }
          var mv = e.target.closest('[data-lmove]');
          if (mv) {
            e.preventDefault(); var key = mv.closest('[data-lkey]').getAttribute('data-lkey'), lay = Object.assign({}, IS.SET.lib_layout ? JSON.parse(IS.SET.lib_layout) : {}), cur = layout();
            var item = mrItems([], []).concat(IS.seriesCollapse(list.slice())).find(function (f) { return keyOf(f) === key; }); if (!item) return;
            var part = partOf(item, cur);
            var keys = partList(cur, part), i = keys.indexOf(key), j = i + (+mv.getAttribute('data-lmove'));
            if (i < 0 || j < 0 || j >= keys.length) return;
            keys.splice(j, 0, keys.splice(i, 1)[0]);
            keys.forEach(function (k, n) { lay[k] = Object.assign({}, cur[k] || {}, lay[k] || {}, { p: part, o: n }); });
            saveLayout(lay); return;
          }
          var b = e.target.closest('[data-lpart]'); if (!b) return; e.preventDefault(); T.part = b.getAttribute('data-lpart'); fill();
          var bar = $('#lpartbar'); if (bar) bar.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
        main0.addEventListener('change', function (e) {
          var sel = e.target.closest('[data-lsetpart]'); if (!sel) return;
          var key = sel.closest('[data-lkey]').getAttribute('data-lkey'), lay = Object.assign({}, IS.SET.lib_layout ? JSON.parse(IS.SET.lib_layout) : {});
          var cur = layout(), keys = partList(cur, sel.value).filter(function (k) { return k !== key; }).concat(key);
          keys.forEach(function (k, n) { lay[k] = Object.assign({}, cur[k] || {}, lay[k] || {}, { p: sel.value, o: n }); });
          saveLayout(lay);
        });
      }
      $('#library-sort').onchange = function () { T.sort = this.value; fill(); };
      IS.$$('[data-lf]').forEach(function (i) { i.onchange = function () { sel[i.value] = i.checked; fill(); }; });
    };
    return h;
  });
  function fileCard(f) {
    var k = kind(f.kind);
    var open = !IS.fileOpenable || IS.fileOpenable(f);
    /* one book = the same card as a series (owner, 20 Nov 2026: "the single book has no comment area nor reactions") */
    var actions = !open ? IS.buyBtn(f, true, false) : IS.ME ? '<a class="btn ghost sm" href="#file/' + esc(f.id) + '/read">' + ic('open') + esc(A('افتح الكتاب', 'Open the book')) + '</a>' + IS.dlBtn('file', f.id, '', true) :
      '<a class="btn ghost sm" href="#file/' + esc(f.id) + '">' + ic('open') + esc(A('عرض الكتاب', 'View the book')) + '</a>';
    return '<article class="fcard bcard">' + (IS.manageBtn ? IS.manageBtn('file', f.id).replace('<span class="cm-tools">', '<span class="cm-tools">' + (IS.ownBtns ? IS.ownBtns('file', f) : '')) : '') + '<a class="fimg" href="#file/' + esc(f.id) + '" aria-label="' + esc(f.title) + '">' + IS.libraryCover(f) + '</a>' +
      '<div class="fb"><span class="ftype">' + ic(k[1]) + esc(A(k[2], k[3])) + ' · ' + esc(spName(fspec(f))) + '</span><b><a href="#file/' + esc(f.id) + '">' + esc(f.title) +
      '</a></b>' + (f.author ? '<small dir="auto">' + esc(f.author) + '</small>' : '') + (IS.tagChips ? IS.tagChips(f, 3) : '') +
      '<div class="row library-feed-actions">' + actions + '</div>' +
      '<div class="fcard-tools">' + IS.favBtn('f:' + f.id, true) + (IS.ME ? '<button class="fav sm" data-act="addcoll" data-id="' + esc(f.id) + '" aria-label="' + esc(A('أضف إلى مجموعة', 'Add to collection')) + '">' + ic('folder') + '</button>' : '') + '</div></div>' +
      (f.status === 'published' && IS.feedVoteBar ? IS.feedVoteBar('file', Object.assign({}, f, { _price: Number(f.price) || 0 }), true) : '') + '</article>';
  }
  /* collections (folders) of the student, kept on the account's device list */
  function colls() { return IS.LS.get('coll-' + (IS.ME ? IS.ME.id : 'x'), []); }
  function setColls(c) { IS.LS.set('coll-' + IS.ME.id, c); }
  function collBox() {
    var c = colls();
    return '<section class="box"><h2>' + ic('folder') + IS.T('مجموعاتي', 'My collections') + '</h2>' + (c.length ? '<ul class="colls">' + c.map(function (x, i) { return '<li><button data-act="lcoll" data-i="' + i + '">' + ic('folder') + '<span>' + esc(x.n) + '</span><em>(' + N((x.items || []).length) + ')</em></button><button class="ib sm" data-act="delcoll" data-i="' + i + '" aria-label="delete">' + ic('x') + '</button></li>'; }).join('') + '</ul>' :
      '<p class="mut">' + esc(A('اجمع ملفات امتحان معيّن في مجموعة: «مراجعة النهائي»، «USMLE Step 2 CK»…', 'Group the files of an exam: “Final review”, “USMLE Step 2 CK”…')) + '</p>') + '<button class="link" data-act="newcoll">' + ic('plus') + esc(A('إنشاء مجموعة جديدة', 'New collection')) + '</button></section>';
  }
  IS.ACT.newcoll = async function () { var n = await IS.ask(A('مجموعة جديدة', 'New collection'), A('اسم المجموعة', 'Name')); if (!n) return; var c = colls(); c.push({ n: n.slice(0, 40), items: [] }); setColls(c); IS.refresh(); };
  IS.ACT.delcoll = async function (b) { var c = colls(), i = +b.getAttribute('data-i'); if (!(await IS.confirm(A('حذف المجموعة «' + c[i].n + '»؟', 'Delete “' + c[i].n + '”?')))) return; c.splice(i, 1); setColls(c); IS.LCOLL = null; IS.refresh(); };
  IS.ACT.lcoll = function (b) { var i = +b.getAttribute('data-i'); IS.LCOLL = i < 0 ? null : colls()[i]; if (IS.libFill) IS.libFill(); };
  IS.ACT.addcoll = function (b) {
    var id = b.getAttribute('data-id'), c = colls();
    IS.sheet(esc(A('أضف إلى مجموعة', 'Add to a collection')), '<div class="list">' + c.map(function (x, i) { var on = (x.items || []).indexOf(id) >= 0; return '<button class="li" data-act="togcoll" data-i="' + i + '" data-id="' + id + '">' + ic(on ? 'checkc' : 'folder') + '<span><b>' + esc(x.n) + '</b></span></button>'; }).join('') + '</div><button class="btn ghost wide" data-act="newcoll2" data-id="' + id + '">' + ic('plus') + esc(A('مجموعة جديدة', 'New collection')) + '</button>', { nofocus: 1 });
  };
  IS.ACT.togcoll = function (b) { var c = colls(), x = c[+b.getAttribute('data-i')], id = b.getAttribute('data-id'), it = x.items || (x.items = []), k = it.indexOf(id); if (k >= 0) it.splice(k, 1); else it.push(id); setColls(c); IS.closeSheet(); IS.toast(k >= 0 ? A('أزيل', 'Removed') : A('أضيف إلى «' + x.n + '»', 'Added to “' + x.n + '”')); IS.refresh(); };
  IS.ACT.newcoll2 = async function (b) { var n = await IS.ask(A('مجموعة جديدة', 'New collection'), A('اسم المجموعة', 'Name')); if (!n) return; var c = colls(); c.push({ n: n.slice(0, 40), items: [b.getAttribute('data-id')] }); setColls(c); IS.toast(A('أضيف', 'Added')); IS.refresh(); };

  /* ---------- requests ---------- */
  function requestsView(reqs, fs) {
    var me = IS.ME, c = { all: reqs.length, prog: reqs.filter(function (r) { return r.status === 'pending' || r.status === 'progress'; }).length, done: reqs.filter(function (r) { return r.status === 'done'; }).length, rej: reqs.filter(function (r) { return r.status === 'rejected'; }).length };
    var h = '<header class="sh big"><h2>' + ic('receipt') + IS.T('طلبات المكتبة', 'Library requests') + '</h2><p class="mut">' + esc(A('اطلب ما تحتاجه من كتب أو ملفات أو شروحات وسنعمل على توفيره لك', 'Request the books, files or explanations you need and we will work on providing them')) + '</p></header>';
    h += '<section class="rkinds">' + RKINDS.map(function (k) { return '<button class="rk k-' + k[0] + '" data-act="rkind" data-k="' + k[0] + '">' + ic(k[1]) + '<b>' + esc(A(k[2], k[3])) + '</b>' + '</button>'; }).join('') + '</section>';
    /* figures as one row of tiles, then the form and the list side by side at the same height (owner, 18 Nov 2026: "remove all the empty spaces") */
    h += '<section class="rstats">' + [['receipt', c.all, A('إجمالي الطلبات', 'Total requests')], ['clock', c.prog, A('قيد التنفيذ', 'In progress')], ['checkc', c.done, A('مكتملة', 'Done')], ['x', c.rej, A('مرفوضة', 'Rejected')]].map(function (x) {
      return '<span>' + ic(x[0]) + '<b>' + N(x[1]) + '</b><small>' + esc(x[2]) + '</small></span>'; }).join('') + '</section>';
    h += '<div class="rgrid"><section class="box newreq"><h2 class="bandh">' + ic('plus') + IS.T('إنشاء طلب جديد', 'New request') + '</h2>' + (me ? '<form class="form" data-form="request"><label class="fl"><span>' + en('نوع الطلب', 'Request type') + ' *</span><select name="kind" id="rkSel">' + RKINDS.map(function (k) { return '<option value="' + k[0] + '">' + opt2(k[2], k[3]) + '</option>'; }).join('') + '</select></label>' +
      '<label class="fl"><span>' + en('التخصص', 'Speciality') + '</span><select name="spec">' + IS.SPECS.map(function (x) { return '<option value="' + x.id + '"' + (x.id === (T.sp || 'medicine') ? ' selected' : '') + '>' + esc(x.en) + '</option>'; }).join('') + '</select></label>' +
      '<div class="rsx" id="rsx" hidden><label class="fl"><span>' + en('نوع البحث', 'Kind of research') + '</span><select name="rtype">' + RTYPES.map(function (x) { return '<option value="' + esc(x[1]) + '">' + opt2(x[0], x[1]) + '</option>'; }).join('') + '</select></label>' +
      '<label class="fl"><span>' + en('المرحلة الحالية', 'Current stage') + '</span><select name="rstage">' + RSTAGES.map(function (x) { return '<option value="' + esc(x[1]) + '">' + opt2(x[0], x[1]) + '</option>'; }).join('') + '</select></label>' +
      '<label class="fl"><span>' + en('موعد التسليم', 'Deadline') + '</span><input name="rdue" type="date"></label>' +
      '<fieldset class="rfs"><legend>' + en('فصول البحث المطلوبة', 'Chapters you need') + '</legend>' + chks('rchap', RCHAP) + '</fieldset>' +
      '<fieldset class="rfs"><legend>' + en('خدمات أخرى (اختياري)', 'Other services (optional)') + '</legend>' + chks('rserv', RSERV) + '<input name="rserv_o" class="pko" hidden placeholder="' + esc(A('اكتب ما تحتاجه', 'Type what you need')) + '"></fieldset>' +
      '<fieldset class="rfs" id="ranal" hidden><legend>' + en('أي تحليل إحصائي؟', 'Which statistical analysis?') + '</legend>' + chks('ranal', RANAL) +
      '<p class="rsub">' + en('البرنامج المفضّل', 'Preferred program') + '</p>' + chks('rsoft', RSOFT) + '</fieldset></div>' +
      '<label class="fl"><span id="rtl">' + esc(A('عنوان الكتاب أو الموضوع', 'Title of the book or topic')) + ' *</span><input name="title" required maxlength="160" placeholder="' + esc(A('مثال: Oxford Obstetrics (4th ed.)', 'e.g. Oxford Obstetrics (4th ed.)')) + '"></label>' +
      '<label class="fl"><span>' + en('تفاصيل إضافية (اختياري)', 'More details (optional)') + '</span><textarea name="details" rows="3" maxlength="1000" placeholder="' + esc(A('حدد الطبعة، اللغة، أو أي ملاحظات أخرى…', 'Edition, language or any other notes…')) + '"></textarea></label>' +
      '<button class="btn pri wide">' + ic('send') + esc(A('إرسال الطلب', 'Send request')) + '</button></form>' : '<div class="rgate">' + ic('lock') + '<b>' + esc(A('سجّل الدخول لإرسال طلب', 'Sign in to send a request')) + '</b><span>' + esc(A('اطلب كتابًا أو ملفًا أو شرحًا وتابع حالته هنا.', 'Ask for a book, file or explanation and follow it here.')) + '</span><button class="btn pri wide" data-act="login">' + esc(A('دخول', 'Sign in')) + '</button></div>') + '</section>';
    h += '<section class="box"><header class="sh"><h2>' + ic('clock') + IS.T('أحدث الطلبات', 'Latest requests') + '</h2></header>' + (reqs.length ? '<div class="rtable"><div class="rh"><span>' + esc(A('الطلب', 'Request')) + '</span><span>' + esc(A('النوع', 'Type')) + '</span><span>' + esc(A('الحالة', 'Status')) + '</span><span>' + esc(A('التاريخ', 'Date')) + '</span></div>' +
      reqs.map(function (r) { var k = rkind(r.kind); return '<button class="rr" data-act="viewreq" data-id="' + r.id + '"><b>' + esc(A(k[2], k[3])) + ': ' + esc(r.title) + '</b><span class="chip">' + ic(k[1]) + esc(A(k[2].replace('طلب ', ''), k[3].replace('Request ', ''))) + (r.spec ? ' · ' + esc(spName(r.spec)) : '') + '</span>' + IS.rstatus(r.status) + '<span class="mut">' + esc(IS.date(r.created_at)) + '</span>' + ic('chev', 'fl') + '</button>'; }).join('') + '</div>' :
      IS.empty('receipt', A('لم ترسل أي طلب بعد', 'You have not sent a request yet'), A('اختر نوع الطلب من الأزرار أعلاه أو املأ النموذج.', 'Pick a request type above or fill in the form.'))) + '</section>';
    h += '</div>';
    h += '<section class="box upl wide">' + ic('upload') + '<b>' + esc(A('هل لديك كتاب أو ملف مفيد؟', 'Have a useful book or file?')) + '</b><span>' + esc(A('شاركه مع زملائك في المكتبة', 'Share it with your classmates in the library')) + '</span><button class="btn pri sm" data-act="share-file">' + ic('upload') + esc(A('رفع ملف للمكتبة', 'Upload to the library')) + '</button></section>';
    return h;
  }
  IS.ACT.rkind = function (b) { var s = $('#rkSel'); if (s) { s.value = b.getAttribute('data-k'); rsxShow(); var t = s.form.title; if (b.getAttribute('data-t') && !t.value) t.placeholder = b.getAttribute('data-t'); t.focus(); s.form.scrollIntoView({ behavior: 'smooth', block: 'center' }); } else if (!IS.ME) IS.ACT.login(); };
  function rsxShow() { var s = $('#rkSel'), x = $('#rsx'), t = $('#rtl'); if (!s || !x) return; var r = s.value === 'research'; x.hidden = !r;
    if (t) t.textContent = (r ? A('عنوان البحث أو فكرته', 'Research title or idea') : A('عنوان الكتاب أو الموضوع', 'Title of the book or topic')) + ' *';
    var ti = s.form.title; if (ti) ti.placeholder = r ? A('مثال: معدل فقر الدم لدى الحوامل في مستشفى ود مدني', 'e.g. Anaemia in pregnant women at Wad Medani Hospital') : A('مثال: Oxford Obstetrics (4th ed.)', 'e.g. Oxford Obstetrics (4th ed.)'); }
  document.addEventListener('change', function (e) { var t = e.target; if (!t) return; if (t.id === 'rkSel') rsxShow();
    if (t.name === 'rchap' || t.name === 'rserv') { var f = t.form;
      if (t.name === 'rchap') { if (t.value === 'all') IS.$$('[name=rchap]', f).forEach(function (x) { x.checked = t.checked; }); else if (!t.checked) { var a = f.querySelector('[name=rchap][value=all]'); if (a) a.checked = false; } }
      var on = function (n, v) { var x = f.querySelector('[name=' + n + '][value=' + v + ']'); return x && x.checked; }, box = $('#ranal'); if (box) box.hidden = !(on('rchap', 'results') || on('rserv', 'analysis'));
      var oi = f.querySelector('[name=rserv_o]'); if (oi) { oi.hidden = !on('rserv', 'other'); if (!oi.hidden && t.value === 'other') oi.focus(); } } });
  IS.SUB.request = async function (d) {
    if (d.kind === 'research') { var sv = [].concat(d.rserv || []), ch = [].concat(d.rchap || []); if (!sv.length && !ch.length) { IS.toast(A('اختر الفصول أو الخدمات التي تحتاجها.', 'Choose the chapters or services you need.')); return; }
      var an = sv.indexOf('analysis') >= 0 || ch.indexOf('results') >= 0;
      d.details = [A('نوع البحث: ', 'Kind: ') + d.rtype, A('المرحلة: ', 'Stage: ') + d.rstage, d.rdue ? A('موعد التسليم: ', 'Deadline: ') + d.rdue : '',
        ch.length ? A('الفصول: ', 'Chapters: ') + (ch.indexOf('all') >= 0 ? lbls(RCHAP, ['all']) : lbls(RCHAP, ch)) : '',
        sv.length ? A('خدمات: ', 'Services: ') + lbls(RSERV, sv) + (sv.indexOf('other') >= 0 && d.rserv_o ? ' (' + d.rserv_o + ')' : '') : '',
        an && d.ranal ? A('التحليل: ', 'Analysis: ') + lbls(RANAL, d.ranal) : '', an && d.rsoft ? A('البرنامج: ', 'Program: ') + lbls(RSOFT, d.rsoft) : '', d.details || ''].filter(Boolean).join('\n'); }
    await DB.ins('requests', { user_id: IS.ME.id, name: IS.ME.name, phone: IS.ME.phone || '', kind: d.kind, spec: d.spec || IS.SPEC || 'medicine', title: d.title, details: d.details || '', status: 'pending', reply: '' }); IS.toast(A('أُرسل طلبك. سيصلك إشعار عند تنفيذه.', 'Request sent. You will be notified.')); IS.refresh(); };
  IS.ACT.viewreq = async function (b) { var r = await DB.one('requests', b.getAttribute('data-id')), k = rkind(r.kind);
    IS.sheet(esc(r.title), '<ul class="kv"><li><span>' + esc(A('النوع', 'Type')) + '</span><b>' + esc(A(k[2], k[3])) + '</b></li><li><span>' + esc(A('الحالة', 'Status')) + '</span>' + IS.rstatus(r.status) + '</li><li><span>' + esc(A('التاريخ', 'Date')) + '</span><b>' + esc(IS.date(r.created_at)) + '</b></li></ul>' + (r.details ? '<p class="pre">' + esc(r.details) + '</p>' : '') +
      (r.reply ? '<div class="note ok">' + ic('chat') + '<span>' + esc(r.reply) + '</span></div>' : '') + (r.file_id ? '<a class="btn pri wide" href="#file/' + r.file_id + '">' + ic('open') + esc(A('افتح الملف', 'Open the file')) + '</a>' : ''), { nofocus: 1 }); };

  /* ---------- sharing a file (student or lecturer); published after review ---------- */
  IS.ACT['share-file'] = function () {
    if (!IS.ME) return IS.ACT.login();
    if (IS.resetSeries) IS.resetSeries();
    IS.sheet(esc(A('رفع ملف للمكتبة', 'Upload a file to the library')), '<div class="upmode" role="tablist"><button type="button" class="on" data-act="upmode" data-m="one">' + ic('file') + esc(A('ملف واحد', 'One file')) + '</button>' +
      '<button type="button" data-act="upmode" data-m="many">' + ic('layers') + esc(A('مجموعة ملفات (شيتات أو سلسلة)', 'A group of files (sheets or a series)')) + '</button></div>' +
      '<div data-up="many" hidden>' + (IS.seriesForm ? IS.seriesForm() : '') + '</div>' +
      '<div data-up="one"><form class="form" data-form="sharefile">' + fileFields({}, true) + '<p class="note">' + ic('shield') + '<span>' + esc(A('يراجع فريق المحتوى الملف قبل نشره. ارفع فقط ما تملك حق مشاركته.', 'The content team reviews the file before publishing. Upload only what you have the right to share.')) + '</span></p><button class="btn pri wide">' + ic('upload') + esc(A('رفع', 'Upload')) + '</button></form></div>');
  };
  IS.ACT.upmode = function (b) { var d = b.closest('.dlg'); IS.$$('[data-act=upmode]', d).forEach(function (x) { x.classList.toggle('on', x === b); });
    IS.$$('[data-up]', d).forEach(function (x) { x.hidden = x.dataset.up !== b.dataset.m; }); };
  var OFFICE_TYPES = {
    ppt: 'application/vnd.ms-powerpoint', pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    doc: 'application/msword', docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    xls: 'application/vnd.ms-excel', xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    odp: 'application/vnd.oasis.opendocument.presentation', odt: 'application/vnd.oasis.opendocument.text',
    ods: 'application/vnd.oasis.opendocument.spreadsheet'
  };
  var DOCUMENT_TYPES = Object.assign({
    pdf: 'application/pdf', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif', webp: 'image/webp',
    txt: 'text/plain', md: 'text/plain', csv: 'text/plain'
  }, OFFICE_TYPES);
  IS.libraryFileAccept = Object.keys(DOCUMENT_TYPES).map(function (key) { return '.' + key; }).join(',');
  IS.libraryNeedsReadingCopy = function (file) { return Object.hasOwn(OFFICE_TYPES, extension(file)); };
  function extension(file) { return file ? file.name.split('.').pop().toLowerCase() : ''; }
  function typedFile(file, type) { return file.type === type ? file : new File([file], file.name, { type: type }); }

  function fileFields(f, scoped) {
    return '<label class="fl"><span>' + esc(A('العنوان', 'Title')) + ' *</span><input name="title" required maxlength="160" value="' + esc(f.title || '') +
      '"></label>' + (f.id ? '' : libraryKindField(f)) + librarySubjectField(f, scoped) + (f.id ? '' : IS.libShelfField(false)) +
      '<label class="fl"><span>' + esc(A('المؤلف أو المصدر', 'Author or source')) + '</span><input name="author" maxlength="120" value="' + esc(f.author || '') +
      '"></label><label class="fl"><span>' + esc(A('وصف قصير', 'Short description')) + '</span><textarea name="about" rows="2" maxlength="600">' + esc(f.about || '') + '</textarea></label>' +
      '<label class="fl file"><span>' + esc(A('الملف', 'File') + ' (' + IS.libraryLimitText() + ')') + (f.id ? '' : ' *') +
      '</span><input type="file" name="file" data-library-upload accept="' + IS.libraryFileAccept +
      '"' + (f.id ? '' : ' required') + '><small>' + esc(A('PDF أو صورة أو نص أو ملف Office.', 'PDF, image, text or Office file.')) + '</small></label>' +
      '<label class="fl file" data-reading-upload hidden><span>' + esc(A('نسخة PDF للقراءة داخل التطبيق', 'PDF reading copy')) +
      ' *</span><input type="file" name="reading" accept="application/pdf,.pdf" disabled><small>' +
      esc(A('تُستخدم هذه النسخة لفتح المستند أو العرض داخل التطبيق وتنزيله للقراءة دون إنترنت.', 'This copy opens inside the app and can be saved for offline reading.')) + '</small></label>' +
      '<label class="fl file"><span>' + esc(A('صورة الغلاف (اختياري)', 'Cover picture (optional)')) +
      '</span><input type="file" name="cover" accept="image/jpeg,image/png,image/webp,image/gif"><small>' +
      esc(A('يُستخدم غلاف الملف أو أول صفحة من PDF إذا لم ترفع صورة.', 'If you leave this blank, the app uses the image or first PDF page when available.')) + '</small></label>' +
      (IS.sellFields ? IS.sellFields(f, !!f.series_id, !!f.id) : '');
  }
  document.addEventListener('change', function (event) {
    var upload = event.target;
    if (!upload.matches('[data-library-upload]')) return;
    var reading = upload.form.elements.reading;
    var office = Object.hasOwn(OFFICE_TYPES, extension(upload.files[0]));
    reading.closest('[data-reading-upload]').hidden = reading.disabled = !office;
    reading.required = office;
  });
  IS.fileFields = fileFields;
  IS.saveFile = async function (data, form, extra) {
    var original = form.elements.file.files[0], cover = form.elements.cover.files[0];
    var row = Object.assign({ title: data.title, kind: data.kind, author: data.author || '', about: data.about || '' },
      IS.applyShelf(data.shelf, IS.librarySubjectMetadata(data.subjects)), IS.readSell ? IS.readSell(data) : {}, extra);
    await IS.attachLibraryFiles(row, original, form.elements.reading.files[0], cover);
    if (!DB.live && row.status === 'published') row.published_at = new Date().toISOString();
    return row;
  };
  /* the 50 MB limit is for regular users; team members who may add library files upload up to 2 GB (owner, 17 Dec 2026; DB.bigUpload) */
  IS.libraryBig = function () { return !!(DB.live && IS.can && IS.can('library', 'add')); };
  IS.libraryMaxBytes = function () { return IS.libraryBig() ? 2048 * 1048576 : 50 * 1048576; };
  IS.libraryLimitText = function () { return IS.libraryBig() ? A('حتى 2 غيغابايت', 'up to 2 GB') : A('حتى 50 ميغابايت', 'up to 50 MB'); };
  IS.validateLibraryFiles = function (original, reading, cover) {
    var suffix = extension(original), type = DOCUMENT_TYPES[suffix];
    if (original && !Object.hasOwn(DOCUMENT_TYPES, suffix)) throw new Error(A('اختر ملفًا مدعومًا.', 'Choose a supported file.'));
    if (IS.libraryNeedsReadingCopy(original) && extension(reading) !== 'pdf') {
      throw new Error(A('أرفق نسخة PDF للقراءة.', 'Add the PDF reading copy.'));
    }
    if ([original, reading].some(function (file) { return file && (!file.size || file.size > IS.libraryMaxBytes()); })) {
      throw new Error(IS.libraryBig() ? A('اختر ملفات بحجم لا يتجاوز 2 غيغابايت لكل ملف.', 'Choose files up to 2 GB each.') : A('اختر ملفات بحجم لا يتجاوز 50 ميغابايت لكل ملف.', 'Choose files up to 50 MB each.'));
    }
    if (cover && (!/^image\/(jpeg|png|webp|gif)$/.test(cover.type) || !cover.size || cover.size > 50 * 1048576)) {
      throw new Error(A('اختر صورة غلاف مدعومة بحجم 50 ميغابايت أو أقل.', 'Choose a JPEG, PNG, WebP or GIF cover up to 50 MB.'));
    }
    return type;
  };
  IS.attachLibraryFiles = async function (row, original, reading, cover) {
    var type = IS.validateLibraryFiles(original, reading, cover), metadata;
    if (original) {
      if (reading) {
        metadata = await pdfMetadata(reading, !cover).catch(function () { return null; });
        if (!metadata) throw new Error(A('تعذّر فتح نسخة PDF. اختر نسخة صالحة.', 'The reading copy could not be opened. Choose a valid PDF.'));
      }
      var file = typedFile(original, type);
      /* a PDF is read for its pages and cover WHILE it uploads, not before (owner, 19 Dec 2026: uploads felt slow) */
      var metaP = !reading && type === 'application/pdf' ? pdfMetadata(original, !cover).catch(function () { return null; }) : null;
      row.path = await DB.upload('library', /^image\//.test(type) ? await IS.shrink(file, 2000, 0.85) : file);
      if (metaP) metadata = await metaP;
      row.mime = type;
      row.size = original.size;
      row.pages = metadata ? metadata.pages : 0;
      row.reading_path = reading ? await DB.upload('library', typedFile(reading, 'application/pdf')) : null;
      if (!cover) cover = metadata && metadata.cover || (/^image\//.test(type) ? file : null);
    }
    if (cover) row.cover = await DB.upload('library', await IS.shrink(cover, 600, 0.82));
  };
  IS.SUB.sharefile = async function (data, form) {
    var row = await IS.saveFile(data, form, { owner_id: IS.ME.id, owner_name: IS.ME.name, status: IS.can('library', 'approve') ? 'published' : 'pending' });
    var made = await DB.ins('files', row);
    await IS.placeShelf((made && made.id) || row.id, data.shelf);
    IS.closeSheet();
    IS.toast(row.status === 'published' ? A('نُشر الملف', 'File published') : A('شكرًا! سيُنشر بعد المراجعة.', 'Thank you! It will be published after review.'));
    IS.refresh();
  };

  var PDFJS = 'pdfjs/pdf.min.js'   /* the app's own copy (22 Nov 2026: the outside copy failed on some networks and stopped downloads) */, pdfLoading;
  function pdfLib() {
    if (window.pdfjsLib) return Promise.resolve(window.pdfjsLib);
    if (!pdfLoading) pdfLoading = new Promise(function (resolve, reject) {
      var script = document.createElement('script');
      script.src = PDFJS;
      script.onload = function () {
        window.pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS.replace('pdf.min.js', 'pdf.worker.min.js');
        resolve(window.pdfjsLib);
      };
      script.onerror = function (error) { pdfLoading = null; script.remove(); reject(error); };
      document.head.appendChild(script);
    });
    return pdfLoading;
  }
  IS.loadPdfLibrary = pdfLib;
  IS.pdfMeta = function (file, needsCover) { return pdfMetadata(file, needsCover); };
  async function pdfMetadata(file, needsCover) {
    var lib = await pdfLib();
    var source = typeof file === 'string' ? { url: file, disableAutoFetch: true, disableStream: true } : { data: await file.arrayBuffer() };
    var assets = new URL('pdfjs/', document.baseURI).href;
    var task = lib.getDocument(Object.assign(source, { isEvalSupported: false,
      cMapUrl: assets + 'cmaps/', cMapPacked: true, standardFontDataUrl: assets + 'standard_fonts/' }));
    var doc;
    try { doc = await task.promise; } catch (error) { await task.destroy(); throw error; }
    try {
      if (!needsCover) return { pages: doc.numPages };
      var cover = await (async function () {
        var page = await doc.getPage(1), base = page.getViewport({ scale: 1 });
        var viewport = page.getViewport({ scale: Math.min(600 / base.width, 760 / base.height) });
        var canvas = document.createElement('canvas');
        canvas.width = viewport.width; canvas.height = viewport.height;
        await page.render({ canvasContext: canvas.getContext('2d'), viewport: viewport }).promise;
        var bytes = await new Promise(function (resolve) { canvas.toBlob(resolve, 'image/jpeg', 0.82); });
        return bytes ? new File([bytes], 'cover.jpg', { type: 'image/jpeg' }) : null;
      })().catch(function () { return null; });
      return { pages: doc.numPages, cover: cover };
    } finally { await doc.destroy(); }
  }
  IS.libraryDocument = function (file) {
    var path = file.reading_path || file.path || '';
    var mime = file.reading_path || /\.pdf(?:$|[?#])/i.test(path) ? 'application/pdf' : file.mime || 'application/pdf';
    return { path: path, mime: mime };
  };
  IS.renderLibraryDocument = async function (target, media, url, blob, meta) {
    if (/^image\//.test(media)) {
      target.innerHTML = '<img src="' + esc(url) + '" alt="" draggable="false">';
      return;
    }
    if (media === 'text/plain' || media === 'text/csv') {
      var textFile = blob || await fetch(url).then(function (response) {
        if (!response.ok) throw new Error('file unavailable');
        return response.blob();
      });
      target.innerHTML = '<pre class="library-text" dir="auto"></pre>';
      target.firstChild.textContent = await textFile.text();
      return;
    }
    if (media !== 'application/pdf') throw new Error('unsupported');
    /* PDFs open in the full-screen reader (js/reader.js): sharp pages, copy, highlight, zoom, search, full screen */
    if (IS.openReader) {
      meta = meta || {};
      var open = function () { IS.openReader({ id: meta.id, title: meta.title, url: url, blob: blob }); };
      /* a light book card (owner, 19 Nov 2026: the dark box under «اقرأ داخل التطبيق» looked bad): cover, title, where the reader stopped,
         the reader's tools and one big button */
      var last = 0, marks = 0;
      try { last = +JSON.parse(localStorage.getItem('ish-rpg:' + meta.id) || '0') || 0; marks = (JSON.parse(localStorage.getItem('ish-hl:' + meta.id) || '[]') || []).length; } catch (e) {}
      target.classList.add('viewer-card');
      target.innerHTML = '<div class="rdr-open">' + (meta.cover ? '<div class="rdr-cover">' + meta.cover + '</div>' : '<div class="rdr-cover rdr-nocover">' + ic('open') + '</div>') +
        '<div class="rdr-info"><b dir="auto">' + esc(meta.title || A('الكتاب', 'The book')) + '</b>' +
        (last > 1 ? '<span class="rdr-last">' + ic('bookmark') + esc(A('توقفت عند الصفحة ', 'You stopped at page ')) + '<bdi>' + last + '</bdi></span>' : '') +
        '<ul class="rdr-feats">' + [['search', A('بحث في الكتاب', 'Search the book')], ['pen', A('تظليل ونسخ', 'Highlight and copy')], ['open', A('ملء الشاشة وتكبير', 'Full screen and zoom')]].map(function (f) {
          return '<li>' + ic(f[0]) + '<span>' + esc(f[1]) + '</span></li>'; }).join('') + '</ul>' +
        '<button type="button" class="btn pri rdr-go">' + ic('open') + esc(last > 1 ? A('تابع القراءة', 'Continue reading') : A('افتح الكتاب', 'Open the book')) + '</button>' +
        (marks ? '<small class="mut">' + esc(A('تظليلاتك: ', 'Your highlights: ')) + '<bdi>' + marks + '</bdi></small>' : '') + '</div></div>';
      target.querySelector('.rdr-go').onclick = open; if (IS.hydrateLibraryCovers) IS.hydrateLibraryCovers(target).catch(function () {});
      if (meta.auto !== false) open();
      return;
    }
    var lib = await pdfLib();
    var opts = blob ? { data: await blob.arrayBuffer() } : { url: url };
    var doc = await lib.getDocument(Object.assign(opts, { isEvalSupported: false })).promise;
    var width = Math.min(target.clientWidth - 8, 980), shown = 0;
    target.innerHTML = '<p class="mut center">' + N(doc.numPages) + ' ' + esc(A('صفحة', 'pages')) + '</p>';
    async function more() {
      var end = Math.min(doc.numPages, shown + 6);
      for (var i = shown + 1; i <= end; i++) {
        if (!target.isConnected) { await doc.destroy(); return; }
        var page = await doc.getPage(i), base = page.getViewport({ scale: 1 });
        var scale = width / base.width * Math.min(window.devicePixelRatio || 1, 2), viewport = page.getViewport({ scale: scale });
        var canvas = document.createElement('canvas');
        canvas.width = viewport.width; canvas.height = viewport.height; canvas.style.width = width + 'px';
        target.appendChild(canvas);
        await page.render({ canvasContext: canvas.getContext('2d'), viewport: viewport }).promise;
      }
      shown = end;
      if (shown === doc.numPages) { await doc.destroy(); return; }
      var button = document.createElement('button');
      button.type = 'button'; button.className = 'btn ghost wide morepg';
      button.textContent = A('عرض الصفحات التالية', 'Show the next pages') + ' (' + shown + ' / ' + doc.numPages + ')';
      button.onclick = function () { button.remove(); more().catch(function () { target.appendChild(button); }); };
      target.appendChild(button);
    }
    await more();
  };

  /* «Open the book»: PDFs go straight to the full-screen reader; pictures and text files open in a sheet */
  IS.warmLibraryReader = function (file) {
    if (!IS.ME || !IS.fileOpenable(file) || IS.libraryDocument(file).mime !== 'application/pdf' || (navigator.connection || {}).saveData) return;
    IS.loadPdfLibrary().catch(function () {});
  };
  IS.ACT.readbook = async function (b) {
    var file = IS.FILEOPEN && IS.FILEOPEN.id === b.dataset.id ? IS.FILEOPEN : await DB.one('files', b.dataset.id);
    if (!file) return;
    if (!IS.fileOpenable(file)) { b.dataset.id = file.id; return IS.ACT.buyfile(b); }
    return IS.openLibraryBook(file, b);
  };
  IS.openLibraryBook = async function (file, button, options) {
    options = options || {};
    var title = options.title || file.title, media = IS.libraryDocument(file);
    var getUrl = function () { return DB.fileUrl('library', media.path); };
    if (media.mime === 'application/pdf' && IS.openReader) {
      var local = IS.bookBlob ? await IS.bookBlob(file, media.path) : null;
      if (local) return IS.openReader({ id: file.id, title: title, blob: local, next: options.next });
      if (!navigator.onLine) return IS.toast(A('هذا الملف يحتاج إنترنت أول مرة. بعد فتحه مرة واحدة يبقى محفوظًا في جهازك.', 'This file needs internet the first time. Once opened, it stays saved on your device.'), true);
      return IS.openReader({ id: file.id, title: title, getUrl: getUrl, next: options.next, size: +file.size || 0,
        onWhole: function (blob) { if (IS.bookKeep) IS.bookKeep(file, media.path, media.mime, blob); },
        onFirst: function () { if (IS.bookKeep) IS.bookKeep(file, media.path, media.mime); } });
    }
    var html = button && button.innerHTML;
    if (button) { button.disabled = true; button.innerHTML = '<span class="spin"></span>' + esc(A('جارٍ الفتح…', 'Opening…')); }
    try {
      var url = await getUrl(); if (!url) throw new Error('missing file');
      var box = IS.sheet(esc(title || ''), '<div class="viewer" id="sheetview"></div>', { wide: 1 });
      await IS.renderLibraryDocument(box.querySelector('#sheetview'), media.mime, url, null, { id: file.id, title: title });
    } catch (e) { IS.toast(navigator.onLine ? A('تعذّر فتح الملف. أعد المحاولة.', 'The file could not be opened. Try again.') : A('لا يوجد إنترنت: افتح نسخته المنزّلة من «تنزيلاتي».', 'No internet: open its downloaded copy from My downloads.')); }
    finally { if (button) { button.disabled = false; button.innerHTML = html; } }
  };
  function canRemoveComment(comment) {
    return IS.ME && (IS.ME.id === comment.user_id || IS.can('library', 'approve') || IS.can('community', 'delete'));
  }
  async function libraryComment(id, message, remove) {
    if (!IS.ME) return IS.ACT.login();
    if (DB.live) {
      var result = await DB.sb.rpc('ish_library_comment', { file: id, message: message || null, remove: remove || null });
      if (result.error) throw result.error;
    } else {
      var file = await DB.one('files', id);
      if (!file || file.status !== 'published') return;
      if (remove) {
        var comment = await DB.one('library_comments', remove);
        if (!comment || comment.file_id !== id || !canRemoveComment(comment)) return;
        await DB.del('library_comments', remove);
      } else {
        await DB.ins('library_comments', { file_id: id, user_id: IS.ME.id, author_name: IS.ME.name, body: message });
      }
      var comments = await DB.q('library_comments', { eq: { file_id: id } });
      await DB.upd('files', id, { comment_count: comments.length });
    }
  }
  IS.commentOnLibraryFile = libraryComment;
  IS.SUB['library-comment'] = async function (data, form) {
    if (!data.body) return;
    var shown = IS.instantComment ? IS.instantComment(form, data.body) : null;
    try { await libraryComment(data.file, data.body); if (shown) shown.done(); IS.quietRefresh ? IS.quietRefresh() : IS.refresh(); }
    catch (e) { if (shown) shown.fail(); else throw e; }
  };
  IS.ACT['remove-library-comment'] = async function (button) {
    if (!await IS.confirm(A('احذف هذا التعليق؟', 'Delete this comment?'))) return;
    await libraryComment(button.dataset.file, null, button.dataset.id);
    IS.refresh();
  };
  function fileComments(file, comments) {
    var signedIn = !!IS.ME;
    return '<section class="box post-comments"><h2 tabindex="-1" data-post-comments>' + IS.T('التعليقات', 'Comments') + '</h2>' +
      (signedIn ? IS.cmtBox('library-comment', '<input type="hidden" name="file" value="' + esc(file.id) + '">') :
        '<p class="mut">' + esc(A('سجّل الدخول للمشاركة في التعليقات.', 'Sign in to join the conversation.')) + '</p>') +
      '<div class="cthreads">' + IS.thread(comments, 'file', function (comment) {
        return { name: comment.author_name, photo: comment.author_photo, when: IS.ago(comment.created_at), body: comment.body, report: IS.ME && comment.user_id !== IS.ME.id ? ['file_comment', comment.id] : null,
          del: canRemoveComment(comment) ? '<button type="button" class="cact bad" data-act="remove-library-comment" data-id="' + esc(comment.id) + '" data-file="' + esc(file.id) + '">' + esc(A('حذف', 'Delete')) + '</button>' : '' };
      }, { reply: signedIn }) + '</div></section>';
  }

  function editFileButton(file) {
    return IS.ME && file.owner_id === IS.ME.id && ['pending', 'published', 'rejected', 'removed'].includes(file.status) ?
      '<button type="button" class="btn ghost sm iconly" data-act="edit-library-upload" data-id="' + esc(file.id) + '" aria-label="' + esc(A('تعديل الملف', 'Edit upload')) +
      '" title="' + esc(A('تعديل الملف', 'Edit upload')) + '">' + ic('pen') + '</button>' : '';
  }
  IS.editLibraryFileButton = editFileButton;
  async function fileRevision(id, series) {
    var rows = await DB.q('library_file_revisions', { eq: { file_id: id } });
    return rows.find(function (row) { return Boolean(row.for_series) === !!series; });
  }
  async function saveUploadRevision(file, proposed, old, series) {
    var done = false;
    if (DB.live) done = await IS.saveRevisionNow('ish_submit_library_revision', file.id, proposed);
    else {
      if (old) await DB.del('library_file_revisions', old.id);
      await DB.ins('library_file_revisions', { file_id: file.id, owner_id: file.owner_id, for_series: !!series, changes: proposed, status: 'pending' });
    }
    if (DB.forget) DB.forget();
    if (!DB.live) done = IS.applyOwnRevision ? await IS.applyOwnRevision(file.id, series).catch(function () { return false; }) : false;
    IS.closeSheet();
    IS.toast(done ? A('حُفظ التعديل ونُشر', 'Edit saved and published') : A('أُرسل التعديل للمراجعة', 'Edit sent for review'));
    IS.refresh();
  }
  IS.ACT['edit-library-upload'] = async function (button) {
    var file = await DB.one('files', button.dataset.id);
    if (!file || !editFileButton(file)) return;
    var revision = await fileRevision(file.id);
    var changes = revision && revision.status !== 'approved' ? revision.changes : {};
    var formFile = Object.assign({}, file, changes);
    IS.sheet(esc(A('تعديل الملف', 'Edit upload')), '<form class="form" data-form="revise-library-file">' +
      '<input type="hidden" name="id" value="' + esc(file.id) + '">' +
      '<p class="note">' + esc(A('ترسل التعديلات إلى فريق المحتوى. تبقى النسخة المنشورة متاحة حتى اعتماد التعديل.',
        'Your changes go to the content team. The published version stays available until the edit is approved.')) + '</p>' +
      '<div class="row">' + IS.priceTag(file) + '</div>' + fileFields(formFile, true) +
      '<button class="btn pri">' + ic('send') + esc(A('إرسال التعديل للمراجعة', 'Send edit for review')) + '</button></form>');
  };
  IS.SUB['revise-library-file'] = async function (data, form) {
    var file = await DB.one('files', data.id);
    if (!file || !editFileButton(file)) return;
    var old = await fileRevision(file.id);
    var previous = old && old.status !== 'approved' ? old.changes : {};
    var sale = IS.readSell(Object.assign({}, data, { sale: +file.price ? 'paid' : 'free', price: file.price }));
    delete sale.price;
    var proposed = Object.assign({}, previous, sale, { title: data.title, author: data.author || '', about: data.about || '' });
    var metadata = IS.librarySubjectMetadata(data.subjects, file);
    var knownSubjects = fileSubjects(file).filter(IS.subj);
    if (JSON.stringify(metadata.subjects) !== JSON.stringify(knownSubjects)) proposed.subjects = metadata.subjects;
    else delete proposed.subjects;
    await IS.attachLibraryFiles(proposed, form.elements.file.files[0], form.elements.reading.files[0], form.elements.cover.files[0]);
    if (form.elements.file.files[0] && !proposed.cover) proposed.cover = null;
    await saveUploadRevision(file, proposed, old);
  };
  IS.ACT['edit-library-series'] = async function (button) {
    var file = await DB.one('files', button.dataset.id);
    if (!file || !file.series_id || !editFileButton(file)) return;
    var revision = await fileRevision(file.id, true);
    var fields = Object.assign({}, file, revision && revision.status !== 'approved' ? revision.changes : {});
    IS.sheet(esc(A('تعديل السلسلة', 'Edit series')), '<form class="form" data-form="revise-library-series">' +
      '<input type="hidden" name="id" value="' + esc(file.id) + '">' +
      (revision && revision.status !== 'approved' ? '<p class="mut">' + IS.status(revision.status) +
        (revision.review_note ? ' ' + esc(revision.review_note) : '') + '</p>' : '') +
      '<label class="fl"><span>' + esc(A('اسم السلسلة', 'Series name')) + '</span><input name="series_title" required maxlength="160" dir="auto" value="' +
        esc(fields.series_title || fields.title) + '"></label>' + librarySubjectField(fields, true) +
      '<label class="fl"><span>' + esc(A('المؤلف أو المصدر', 'Author or source')) + '</span><input name="author" maxlength="120" value="' + esc(fields.author || '') + '"></label>' +
      '<label class="fl"><span>' + esc(A('وصف قصير', 'Short description')) + '</span><textarea name="about" rows="2" maxlength="600">' +
        esc(fields.about || '') + '</textarea></label><p class="note">' + esc(A('تُطبّق هذه التعديلات على أجزاء السلسلة بعد المراجعة.',
          'These changes apply to the series after review.')) + '</p><button class="btn pri">' + ic('send') +
        esc(A('إرسال التعديل للمراجعة', 'Send edit for review')) + '</button></form>');
  };
  IS.SUB['revise-library-series'] = async function (data) {
    var file = await DB.one('files', data.id);
    if (!file || !file.series_id || !editFileButton(file)) return;
    if (!data.series_title) throw new Error(A('أدخل اسم السلسلة.', 'Enter a series name.'));
    var subjects = IS.librarySubjectMetadata(data.subjects, file).subjects;
    var proposed = { title: data.series_title, series_title: data.series_title, subjects: subjects, author: data.author || '', about: data.about || '' };
    await saveUploadRevision(file, proposed, await fileRevision(file.id, true), true);
  };
  IS.page('file', async function (arg) {
    var parts = String(arg || '').split('/'), id = parts[0];
    var master = IS.masterBook && IS.masterBook(id);
    if (master) {
      IS.go('books/' + master.id + (parts[1] === 'comments' ? '/comments' : ''));
      return null;
    }
    var file = await DB.one('files', id);
    if (IS.loadBuys) await IS.loadBuys();
    if (!file || (file.status !== 'published' && !(IS.ME && (file.owner_id === IS.ME.id || IS.can('library'))))) return null;
    if (!IS.can('library') && !IS.inStudySpace(file)) return IS.outsideStudySpace(file);
    var uploader = editFileButton(file);
    var revision = uploader ? await fileRevision(file.id) : null;
    var published = file.status === 'published', genre = kind(file.kind);
    var browseKind = file.kind === 'book' ? kind('reference') : genre;
    var data = published ? await Promise.all([
      DB.q('library_comments', { eq: { file_id: id }, order: ['created_at', false], limit: 60 }).then(function (rows) { return IS.withThreads('file', rows, { file_id: id }); }),
      IS.ME ? DB.q('feed_feedback', { eq: { file_id: id, user_id: IS.ME.id }, limit: 1 }) : []
    ]) : [[], []];
    var own = data[1][0] || {};
    file.my_reaction = own.reaction || null;
    file.my_stars = Number(own.stars) || 0;
    var h = '<nav class="crumb"><a href="#library">' + esc(A('مكتبتي', 'My Library')) + '</a>' +
      (genre[0] === 'slides' ? '' : ic('chev', 'fl') + '<a href="#library/' + esc(browseKind[0]) + '">' + esc(A(browseKind[2], browseKind[3])) + '</a>') + '</nav><article class="box library-detail">' +
      IS.libraryCover(file) + '<div><h1 tabindex="-1"><bdi>' + esc(file.title) + '</bdi></h1><p class="mut">' +
      [A(genre[2], genre[3]), spName(fspec(file))].concat(IS.librarySubjectNames(file), file.author).filter(Boolean).map(esc).join(' · ') + '</p>' +
      '<div class="row fprice">' + IS.priceTag(file) + IS.tagChips(file) + '</div>' +
      (file.about ? '<p class="pre" dir="auto">' + esc(file.about) + '</p>' : '') +
      (file.reading_path ? '<p class="mut">' + esc(A('متاح للقراءة بصيغة PDF.', 'Available to read as a PDF.')) + '</p>' : '') +
      (published ? IS.feedVoteBar('file', file) : IS.status(file.status)) +
      (revision && revision.status === 'pending' ? '<p class="mut">' + esc(A('التعديل قيد المراجعة', 'Edit awaiting review')) + '</p>' :
        revision && revision.status === 'rejected' ? '<p class="note bad">' + esc(A('لم يُعتمد التعديل', 'Edit declined')) +
          (revision.review_note ? ' · ' + esc(revision.review_note) : '') + '</p>' : '') +
      (file.series_id ? '<a class="schip" href="#series/' + esc(file.series_id) + '">' + ic('layers') + esc(A('الجزء ', 'Part ') + (file.series_no || 1) + A(' من سلسلة: ', ' of the series: ')) + '<b dir="auto">' + esc(file.series_title || '') + '</b>' + ic('chev', 'fl') + '</a>' : '') +
      '<div class="row file-actions">' + (function () {
        var last = 0; try { last = +JSON.parse(localStorage.getItem('ish-rpg:' + id) || '0') || 0; } catch (e) {}
        if (published && !IS.fileOpenable(file)) return IS.buyBtn(file, false, !!file.series_id);
        return IS.ME ? '<button type="button" class="btn pri file-open" data-act="readbook" data-id="' + esc(id) + '">' + ic('open') +
          esc(last > 1 ? A('تابع القراءة · ص ', 'Continue reading · p. ') + last : A('افتح الكتاب', 'Open the book')) + '</button>' :
          '<button type="button" class="btn pri file-open" data-act="login">' + ic('lock') + esc(A('سجّل الدخول لفتح الكتاب', 'Sign in to open the book')) + '</button>';
      })() + uploader + IS.favBtn('f:' + id) + (IS.ME && published && IS.fileOpenable(file) ? IS.dlBtn('file', id) : '') +
      (IS.ME ? '<button class="fav" data-act="addcoll" data-id="' + esc(id) + '" aria-label="' + esc(A('أضف إلى مجموعة', 'Add to collection')) + '">' +
        ic('folder') + '</button>' : '') + '</div></div></article>';
    IS.FILEOPEN = file;
    if (published) h += fileComments(file, data[0].reverse());
    IS.after = function (main) {
      IS.hydrateLibraryCovers(main).catch(function () {});
      IS.warmLibraryReader(file);
      if (parts[1] === 'comments') IS.focusPostComments(main);
      else if (parts[1] === 'rating') {
        var rating = main.querySelector('[data-act=rate-library-file]');
        if (rating) IS.ACT['rate-library-file'](rating);
      }
      if (parts[1] === 'read' && IS.ME) { var b = main.querySelector('[data-act=readbook]'); if (b) IS.ACT.readbook(b); }
    };
    return h;
  });
})();
