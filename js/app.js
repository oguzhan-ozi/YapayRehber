/**
 * AIRehber — Core W3Schools-Style Shell, Yapılacaklar Roadmap, Search & Quiz Engine
 */
(function () {
  "use strict";

  var STORAGE_KEY = "airehber_progress_v1";
  var THEME_KEY = "airehber_theme_v1";

  var topics = [];
  var checklistTopics = [];
  var flatLessons = [];
  var searchIndex = [];
  var activeExampleMap = {};
  var searchFocusIdx = -1;
  var currentSearchResults = [];
  var pendingSectionScroll = null;

  var progressState = {
    version: 1,
    completedTopics: {},
    completedLessons: {},
    quizAnswers: {},
    quizScores: {},
    lastVisited: null
  };

  /* ========================================================================
     1. Utilities & Safe Formatting
     ======================================================================== */
  function escapeHtml(str) {
    if (str === null || str === undefined) return "";
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function stripHtml(str) {
    if (!str) return "";
    return String(str).replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
  }

  /**
   * Allows safe inline tags used by lesson content (<code>, <strong>, <em>, <b>, <i>, <br>, <mark>)
   * while stripping any executable tags/attributes.
   */
  function sanitizeInlineHtml(input) {
    if (input === null || input === undefined) return "";
    var raw = String(input);
    // Preserve allowed inline tags via placeholders, escape everything else, restore allowed tags
    var tokens = [];
    var protectedText = raw.replace(/<\/?(code|strong|em|b|i|br|mark|sup|sub)\b[^>]*>/gi, function (match, tag) {
      var lower = tag.toLowerCase();
      var cleanTag = match.charAt(1) === "/" ? "</" + lower + ">" : (lower === "br" ? "<br />" : "<" + lower + ">");
      var placeholder = "__W3TAG_" + tokens.length + "__";
      tokens.push(cleanTag);
      return placeholder;
    });

    var escaped = escapeHtml(protectedText);
    for (var i = 0; i < tokens.length; i++) {
      escaped = escaped.replace("__W3TAG_" + i + "__", tokens[i]);
    }
    return escaped;
  }

  /**
   * Lightweight, single-pass regex tokenizer for code blocks so replacements never collide.
   */
  function highlightCode(code, language) {
    var raw = String(code || "");
    var lang = String(language || "text").toLowerCase();

    if (lang === "json" || lang === "mcp") {
      var jsonEsc = escapeHtml(raw);
      return jsonEsc.replace(
        /(&quot;(?:\\.|[^&])*?&quot;)(\s*:)?|\b(true|false|null)\b|(-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)/g,
        function (m, strTok, colon, kwTok, numTok) {
          if (strTok) {
            if (colon) {
              return '<span class="tok-key">' + strTok + "</span>" + colon;
            }
            return '<span class="tok-str">' + strTok + "</span>";
          }
          if (kwTok) return '<span class="tok-kw">' + kwTok + "</span>";
          if (numTok) return '<span class="tok-num">' + numTok + "</span>";
          return m;
        }
      );
    }

    if (lang === "prompt" || lang === "text" || lang === "markdown") {
      var promptEsc = escapeHtml(raw);
      return promptEsc
        .replace(
          /^(\s*(?:#+\s+.*|(?:SYSTEM|USER|ASSISTANT|ROLE|GÖREV|TASK|BAĞLAM|CONTEXT|FORMAT|KISITLAR|CONSTRAINTS|ÖRNEK|EXAMPLE|FEW-SHOT|THOUGHT|ACTION|OBSERVATION|OUTPUT|ÇIKTI)\s*:|\[[A-ZÇĞİÖŞÜ0-9_\-\s]+\]))/gm,
          '<span class="tok-prompt-tag">$1</span>'
        )
        .replace(/(&quot;[^&\n]*?&quot;)/g, '<span class="tok-str">$1</span>');
    }

    // Python / JavaScript / Generic code single-pass highlighter
    var codeEsc = escapeHtml(raw);
    return codeEsc.replace(
      /(\/\/[^\n]*|#[^\n]*)|(&quot;(?:\\.|[^&\n])*?&quot;|&#39;(?:\\.|[^&\n])*?&#39;)|\b(async|await|function|const|let|var|return|if|else|for|while|import|from|export|class|def|try|except|catch|finally|new|true|false|null|None|True|False|in|and|or|not|with|as|yield|raise|throw)\b|\b(\d+(?:\.\d+)?)\b/g,
      function (m, commentTok, strTok, kwTok, numTok) {
        if (commentTok) return '<span class="tok-comment">' + commentTok + "</span>";
        if (strTok) return '<span class="tok-str">' + strTok + "</span>";
        if (kwTok) return '<span class="tok-kw">' + kwTok + "</span>";
        if (numTok) return '<span class="tok-num">' + numTok + "</span>";
        return m;
      }
    );
  }

  function showToast(message) {
    var container = document.getElementById("toastContainer");
    if (!container) return;
    var el = document.createElement("div");
    el.className = "w3-toast";
    el.textContent = message;
    container.appendChild(el);
    setTimeout(function () {
      if (el.parentNode) el.parentNode.removeChild(el);
    }, 2800);
  }

  function lessonKey(topicId, lessonId) {
    return topicId + "::" + lessonId;
  }

  function quizQuestionKey(topicId, lessonId, qIdx) {
    return topicId + "::" + lessonId + "::q" + qIdx;
  }

  /* ========================================================================
     2. Theme Management (Dark Default + Crisp W3Schools Light Mode)
     ======================================================================== */
  function getSavedTheme() {
    try {
      var saved = localStorage.getItem(THEME_KEY);
      if (saved === "light" || saved === "dark") return saved;
    } catch (e) {
      /* ignore */
    }
    return "dark";
  }

  function applyTheme(theme) {
    var isDark = theme !== "light";
    var normalized = isDark ? "dark" : "light";

    document.documentElement.setAttribute("data-theme", normalized);
    document.documentElement.classList.toggle("theme-dark", isDark);
    document.documentElement.classList.toggle("theme-light", !isDark);
    if (document.body) {
      document.body.classList.toggle("theme-dark", isDark);
      document.body.classList.toggle("theme-light", !isDark);
    }

    try {
      localStorage.setItem(THEME_KEY, normalized);
    } catch (e) {
      /* ignore */
    }

    var iconWrap = document.getElementById("themeIconWrap");
    var labelText = document.getElementById("themeLabelText");
    if (iconWrap) {
      iconWrap.innerHTML = isDark
        ? '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line></svg>'
        : '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>';
    }
    if (labelText) {
      labelText.textContent = isDark ? "Açık Tema" : "Koyu Tema";
    }

    try {
      window.dispatchEvent(new CustomEvent("airehber:themechange", { detail: { theme: normalized } }));
    } catch (e) {
      /* ignore */
    }
  }

  /* ========================================================================
     3. Topic Normalization, Sorting & Progress State Persistence
     ======================================================================== */
  function normalizeAndSortTopics() {
    var rawList = Array.isArray(window.AIREHBER_TOPICS) ? window.AIREHBER_TOPICS : [];

    // Sort window.AIREHBER_TOPICS in place by topic.order (1..9)
    rawList.sort(function (a, b) {
      var oa = Number(a && a.order) || 999;
      var ob = Number(b && b.order) || 999;
      return oa - ob;
    });

    topics = rawList.map(function (t, idx) {
      var topicId = String(t.id || "topic-" + (idx + 1));
      var lessonsArr = Array.isArray(t.lessons) ? t.lessons : [];
      var normalizedLessons = lessonsArr.map(function (l, lIdx) {
        return {
          id: String((l && l.id) || "lesson-" + (lIdx + 1)),
          title: String((l && l.title) || "Ders " + (lIdx + 1)).replace(/^\s*\d+\s*[\.\)\-:]\s+/, "") || "Ders " + (lIdx + 1),
          summary: String((l && l.summary) || ""),
          sections: Array.isArray(l && l.sections) ? l.sections : [],
          quiz: Array.isArray(l && l.quiz) ? l.quiz : []
        };
      });

      return {
        id: topicId,
        order: Number(t.order) || idx + 1,
        checklistOrder: Number(t.checklistOrder || t.order) || idx + 1,
        title: String(t.title || topicId),
        checklistTitle: String(t.checklistTitle || t.title || topicId),
        defaultCompleted: Boolean(t.defaultCompleted),
        badge: String(t.badge || "Modül"),
        description: String(
          t.description ||
            (normalizedLessons[0] && normalizedLessons[0].summary) ||
            t.checklistTitle ||
            ""
        ),
        lessons: normalizedLessons
      };
    });

    // Sort checklist topics by topic.checklistOrder || topic.order
    checklistTopics = topics.slice().sort(function (a, b) {
      return (a.checklistOrder || a.order) - (b.checklistOrder || b.order);
    });

    // Build flat ordered lessons list for seamless Prev/Next navigation
    flatLessons = [];
    topics.forEach(function (topic) {
      topic.lessons.forEach(function (lesson, lessonIndex) {
        flatLessons.push({
          topic: topic,
          lesson: lesson,
          lessonIndex: lessonIndex
        });
      });
    });
  }

  function loadProgressState() {
    var parsed = null;
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw) parsed = JSON.parse(raw);
    } catch (e) {
      parsed = null;
    }

    progressState = {
      version: 1,
      completedTopics: (parsed && typeof parsed.completedTopics === "object" && parsed.completedTopics) || {},
      completedLessons: (parsed && typeof parsed.completedLessons === "object" && parsed.completedLessons) || {},
      quizAnswers: (parsed && typeof parsed.quizAnswers === "object" && parsed.quizAnswers) || {},
      quizScores: (parsed && typeof parsed.quizScores === "object" && parsed.quizScores) || {},
      lastVisited: (parsed && parsed.lastVisited) || null
    };

    // Seed topic checklist completion on first visit from topic.defaultCompleted
    var mutated = !parsed;
    topics.forEach(function (t) {
      if (!Object.prototype.hasOwnProperty.call(progressState.completedTopics, t.id)) {
        progressState.completedTopics[t.id] = Boolean(t.defaultCompleted);
        mutated = true;
      }
    });

    if (mutated) {
      saveProgressState();
    }
  }

  function saveProgressState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progressState));
    } catch (e) {
      /* ignore quota errors */
    }
  }

  function resetAllProgress() {
    progressState = {
      version: 1,
      completedTopics: {},
      completedLessons: {},
      quizAnswers: {},
      quizScores: {},
      lastVisited: null
    };
    topics.forEach(function (t) {
      progressState.completedTopics[t.id] = Boolean(t.defaultCompleted);
    });
    saveProgressState();
    updateGlobalCountersAndBars();
    renderCurrentRoute(false);
    showToast("Yapılacaklar ve ders ilerlemesi varsayılan başlangıç durumuna sıfırlandı.");
  }

  function getStats() {
    var totalTopics = topics.length;
    var doneTopics = 0;
    topics.forEach(function (t) {
      if (progressState.completedTopics[t.id]) doneTopics++;
    });

    var totalLessons = flatLessons.length;
    var doneLessons = 0;
    flatLessons.forEach(function (item) {
      if (progressState.completedLessons[lessonKey(item.topic.id, item.lesson.id)]) {
        doneLessons++;
      }
    });

    var totalQuestions = 0;
    var correctQuestions = 0;
    flatLessons.forEach(function (item) {
      var quiz = item.lesson.quiz || [];
      quiz.forEach(function (q, qIdx) {
        totalQuestions++;
        var qKey = quizQuestionKey(item.topic.id, item.lesson.id, qIdx);
        if (Object.prototype.hasOwnProperty.call(progressState.quizAnswers, qKey)) {
          if (progressState.quizAnswers[qKey] === q.correctIndex) {
            correctQuestions++;
          }
        }
      });
    });

    return {
      totalTopics: totalTopics,
      doneTopics: doneTopics,
      totalLessons: totalLessons,
      doneLessons: doneLessons,
      totalQuestions: totalQuestions,
      correctQuestions: correctQuestions
    };
  }

  function getTopicCompletedLessonsCount(topic) {
    var count = 0;
    topic.lessons.forEach(function (l) {
      if (progressState.completedLessons[lessonKey(topic.id, l.id)]) count++;
    });
    return count;
  }

  /* ========================================================================
     4. Header & Horizontal Topic Bar Rendering
     ======================================================================== */
  function parseHashRoute() {
    var hash = window.location.hash || "";
    var clean = hash.replace(/^#\/?/, "");
    if (!clean || clean === "roadmap" || clean === "yapilacaklar") {
      return { view: "roadmap" };
    }

    var qSplit = clean.split("?");
    var pathPart = qSplit[0];
    var queryPart = qSplit[1] || "";
    var segs = pathPart.split("/").filter(Boolean);

    if (segs[0] === "topic" && segs[1]) {
      var topicId = decodeURIComponent(segs[1]);
      var lessonId = segs[2] ? decodeURIComponent(segs[2]) : null;
      var topic = findTopicById(topicId);
      if (topic) {
        var lesson = (lessonId && findLessonInTopic(topic, lessonId)) || topic.lessons[0] || null;
        var secMatch = queryPart.match(/(?:^|&)sec=(\d+)/);
        return {
          view: "lesson",
          topic: topic,
          lesson: lesson,
          sectionIndex: secMatch ? Number(secMatch[1]) : null
        };
      }
    }

    return { view: "roadmap" };
  }

  function findTopicById(id) {
    for (var i = 0; i < topics.length; i++) {
      if (topics[i].id === id) return topics[i];
    }
    return null;
  }

  function findLessonInTopic(topic, lessonId) {
    for (var i = 0; i < topic.lessons.length; i++) {
      if (topic.lessons[i].id === lessonId) return topic.lessons[i];
    }
    return null;
  }

  function navigateToLesson(topicId, lessonId, sectionIdx) {
    var topic = findTopicById(topicId);
    if (!topic) return;
    var targetLessonId = lessonId || (topic.lessons[0] && topic.lessons[0].id) || "";
    pendingSectionScroll = typeof sectionIdx === "number" ? sectionIdx : null;
    var targetHash = "#topic/" + encodeURIComponent(topic.id) + "/" + encodeURIComponent(targetLessonId);
    if (window.location.hash === targetHash) {
      renderCurrentRoute(true);
    } else {
      window.location.hash = targetHash;
    }
  }

  function navigateToRoadmap(scrollToCard) {
    if (window.location.hash === "" || window.location.hash === "#/" || window.location.hash === "#roadmap") {
      renderCurrentRoute(false);
      if (scrollToCard) {
        var card = document.getElementById("yapilacaklarCard");
        if (card) card.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    } else {
      window.location.hash = "#/";
    }
  }

  function updateGlobalCountersAndBars() {
    var stats = getStats();
    var route = parseHashRoute();

    var roadmapLabel = document.getElementById("roadmapBtnLabel");
    if (roadmapLabel) {
      roadmapLabel.textContent = "Yapılacaklar (" + stats.doneTopics + "/" + (stats.totalTopics || 9) + ")";
    }

    var roadmapBtn = document.getElementById("roadmapNavBtn");
    if (roadmapBtn) {
      roadmapBtn.classList.toggle("is-active", route.view === "roadmap");
    }

    var headerLessonCount = document.getElementById("headerLessonCount");
    if (headerLessonCount) {
      headerLessonCount.textContent = stats.doneLessons + "/" + stats.totalLessons + " Ders";
    }

    renderTopicNavbar(route);
  }

  function renderTopicNavbar(route) {
    var navEl = document.getElementById("topicNavbarList");
    if (!navEl) return;

    var html = [];
    var isHome = route.view === "roadmap";
    html.push(
      '<a href="#/" class="w3-topicbar-link' +
        (isHome ? " is-active" : "") +
        '" title="Yapılacaklar & Öğrenme Yol Haritası">' +
        '<span>🏠 Yol Haritası</span>' +
        "</a>"
    );

    topics.forEach(function (topic) {
      var isActive = route.view === "lesson" && route.topic && route.topic.id === topic.id;
      var isTopicChecked = Boolean(progressState.completedTopics[topic.id]);
      var firstLessonId = (topic.lessons[0] && topic.lessons[0].id) || "";
      var href = "#topic/" + encodeURIComponent(topic.id) + "/" + encodeURIComponent(firstLessonId);

      html.push(
        '<a href="' +
          href +
          '" class="w3-topicbar-link' +
          (isActive ? " is-active" : "") +
          '" data-topic-nav="' +
          escapeHtml(topic.id) +
          '">' +
          "<span>" +
          escapeHtml(topic.title) +
          "</span>" +
          (isTopicChecked ? '<span class="w3-topicbar-check" title="Yapılacaklar\'da tamamlandı">✓</span>' : "") +
          "</a>"
      );
    });

    navEl.innerHTML = html.join("");
  }

  /* ========================================================================
     5. Left Sidebar Rendering
     ======================================================================== */
  function renderSidebar(route) {
    var sidebarInner = document.getElementById("sidebarContent");
    if (!sidebarInner) return;

    var stats = getStats();

    if (route.view === "roadmap" || !route.topic) {
      var pct = stats.totalLessons > 0 ? Math.round((stats.doneLessons / stats.totalLessons) * 100) : 0;
      var out = [];
      out.push('<div class="w3-sidebar-heading"><span>AI Müfredatı</span></div>');
      out.push(
        '<div class="w3-sidebar-sub">' +
          stats.totalTopics +
          " Konu • " +
          stats.totalLessons +
          " Ders (%" +
          pct +
          ")</div>"
      );
      out.push(
        '<div class="w3-sidebar-progress-wrap"><div class="w3-sidebar-progress-bar"><div class="w3-sidebar-progress-fill" style="width:' +
          pct +
          '%"></div></div></div>'
      );

      out.push(
        '<a href="#/" class="w3-sidebar-link is-active">' +
          '<span class="w3-sidebar-link-text">📋 Yapılacaklar & Yol Haritası</span>' +
          '<span class="w3-sidebar-count-pill">' +
          stats.doneTopics +
          "/" +
          stats.totalTopics +
          "</span>" +
          "</a>"
      );

      out.push('<div class="w3-sidebar-group-label">Eğitim Serisi (1 → 9)</div>');

      topics.forEach(function (t) {
        var doneCount = getTopicCompletedLessonsCount(t);
        var totalCount = t.lessons.length;
        var firstId = (t.lessons[0] && t.lessons[0].id) || "";
        var href = "#topic/" + encodeURIComponent(t.id) + "/" + encodeURIComponent(firstId);
        var allDone = totalCount > 0 && doneCount === totalCount;

        out.push(
          '<a href="' +
            href +
            '" class="w3-sidebar-link">' +
            '<span class="w3-sidebar-link-text">' +
            escapeHtml(t.order + ". " + t.title) +
            "</span>" +
            (allDone
              ? '<span class="w3-sidebar-check" title="Tüm dersler tamamlandı">✓</span>'
              : '<span class="w3-sidebar-count-pill">' + doneCount + "/" + totalCount + "</span>") +
            "</a>"
        );
      });

      sidebarInner.innerHTML = out.join("");
      return;
    }

    // Active Topic Lesson Sidebar (Classic W3Schools Left Chapter Menu)
    var activeTopic = route.topic;
    var activeLesson = route.lesson;
    var doneInTopic = getTopicCompletedLessonsCount(activeTopic);
    var totalInTopic = activeTopic.lessons.length;
    var topicPct = totalInTopic > 0 ? Math.round((doneInTopic / totalInTopic) * 100) : 0;

    var sHtml = [];
    sHtml.push(
      '<div class="w3-sidebar-heading"><span>' +
        escapeHtml(activeTopic.title) +
        '</span></div>'
    );
    sHtml.push(
      '<div class="w3-sidebar-sub">' +
        doneInTopic +
        " / " +
        totalInTopic +
        " Ders Tamamlandı</div>"
    );
    sHtml.push(
      '<div class="w3-sidebar-progress-wrap"><div class="w3-sidebar-progress-bar"><div class="w3-sidebar-progress-fill" style="width:' +
        topicPct +
        '%"></div></div></div>'
    );

    activeTopic.lessons.forEach(function (lesson, idx) {
      var isCurrent = activeLesson && activeLesson.id === lesson.id;
      var isCompleted = Boolean(progressState.completedLessons[lessonKey(activeTopic.id, lesson.id)]);
      var href =
        "#topic/" +
        encodeURIComponent(activeTopic.id) +
        "/" +
        encodeURIComponent(lesson.id);

      sHtml.push(
        '<a href="' +
          href +
          '" class="w3-sidebar-link' +
          (isCurrent ? " is-active" : "") +
          '">' +
          '<span class="w3-sidebar-link-text">' +
          escapeHtml(idx + 1 + ". " + lesson.title) +
          "</span>" +
          (isCompleted ? '<span class="w3-sidebar-check" title="Ders tamamlandı">✓</span>' : "") +
          "</a>"
      );
    });

    sHtml.push('<hr class="w3-sidebar-divider" />');
    sHtml.push('<div class="w3-sidebar-group-label">Diğer Konular</div>');
    sHtml.push(
      '<a href="#/" class="w3-sidebar-link">' +
        '<span class="w3-sidebar-link-text">📋 Yapılacaklar Listesi</span>' +
        '<span class="w3-sidebar-count-pill">' +
        stats.doneTopics +
        "/" +
        stats.totalTopics +
        "</span>" +
        "</a>"
    );

    topics.forEach(function (t) {
      if (t.id === activeTopic.id) return;
      var firstId = (t.lessons[0] && t.lessons[0].id) || "";
      sHtml.push(
        '<a href="#topic/' +
          encodeURIComponent(t.id) +
          "/" +
          encodeURIComponent(firstId) +
          '" class="w3-sidebar-link">' +
          '<span class="w3-sidebar-link-text">' +
          escapeHtml(t.order + ". " + t.title) +
          "</span>" +
          (progressState.completedTopics[t.id]
            ? '<span class="w3-sidebar-check" title="Yapılacaklar\'da işaretli">✓</span>'
            : "") +
          "</a>"
      );
    });

    sidebarInner.innerHTML = sHtml.join("");
  }

  /* ========================================================================
     6. Home View: Yapılacaklar & Öğrenme Yol Haritası Dashboard
     ======================================================================== */
  function findFirstExampleInTopic(topic) {
    for (var i = 0; i < topic.lessons.length; i++) {
      var secs = topic.lessons[i].sections || [];
      for (var j = 0; j < secs.length; j++) {
        if (secs[j] && secs[j].example) {
          return secs[j].example;
        }
      }
    }
    return null;
  }

  function renderRoadmapDashboard() {
    var viewport = document.getElementById("contentViewport");
    if (!viewport) return;

    activeExampleMap = {};
    var stats = getStats();

    // Determine primary CTA destination
    var ctaHref = "#/";
    var ctaText = "1. Dersten Başla: Prompt Engineering ❯";
    if (progressState.lastVisited && progressState.lastVisited.topicId) {
      var lastT = findTopicById(progressState.lastVisited.topicId);
      var lastL = lastT && findLessonInTopic(lastT, progressState.lastVisited.lessonId);
      if (lastT && lastL) {
        ctaHref = "#topic/" + encodeURIComponent(lastT.id) + "/" + encodeURIComponent(lastL.id);
        ctaText = "Kaldığın Yerden Devam Et: " + lastT.title + " ❯";
      }
    } else {
      // Find first uncompleted topic according to checklist or order, or fallback to topic 1
      var firstTopic = topics[0];
      if (firstTopic && firstTopic.lessons[0]) {
        ctaHref =
          "#topic/" +
          encodeURIComponent(firstTopic.id) +
          "/" +
          encodeURIComponent(firstTopic.lessons[0].id);
      }
    }

    var html = [];

    // 1. W3Schools Hero Banner
    html.push('<section class="w3-hero-banner" aria-label="Hoş Geldiniz">');
    html.push('<div class="w3-hero-copy">');
    html.push('<div class="w3-hero-eyebrow"><span>W3Schools Tarzı Türkçe AI Mühendisliği Rehberi</span></div>');
    html.push('<h1 class="w3-hero-title">Yapay Zeka Mühendisliğini Adım Adım, Deneyerek Öğrenin</h1>');
    html.push(
      '<p class="w3-hero-desc">' +
        "Prompt ve Context mimarisinden ileri seviye RAG, Agentic AI, MCP protokolü, Harness Engineering ve LLM Evaluation konularına kadar tüm müfredat interaktif <strong>Kendin Dene »</strong> simülatörleriyle hazır." +
        "</p>"
    );
    html.push('<div class="w3-hero-actions">');
    html.push('<a href="' + ctaHref + '" class="w3-btn w3-btn-green">' + escapeHtml(ctaText) + "</a>");
    if (topics[2] && topics[2].lessons[0]) {
      // Quick jump to first unchecked topic (RAG)
      html.push(
        '<a href="#topic/' +
          encodeURIComponent(topics[2].id) +
          "/" +
          encodeURIComponent(topics[2].lessons[0].id) +
          '" class="w3-btn w3-btn-secondary">Sıradaki Hedef: ' +
          escapeHtml(topics[2].title) +
          " »</a>"
      );
    }
    html.push("</div>");
    html.push("</div>");

    html.push('<div class="w3-hero-stats">');
    html.push(
      '<div class="w3-stat-card">' +
        '<div class="w3-stat-value is-purple">' +
        stats.doneTopics +
        "/" +
        (stats.totalTopics || 9) +
        "</div>" +
        '<div class="w3-stat-label">Yapılacaklar</div>' +
        "</div>"
    );
    html.push(
      '<div class="w3-stat-card">' +
        '<div class="w3-stat-value">' +
        stats.doneLessons +
        "/" +
        stats.totalLessons +
        "</div>" +
        '<div class="w3-stat-label">Ders Tamamlandı</div>' +
        "</div>"
    );
    html.push(
      '<div class="w3-stat-card">' +
        '<div class="w3-stat-value">' +
        stats.correctQuestions +
        "/" +
        stats.totalQuestions +
        "</div>" +
        '<div class="w3-stat-label">Doğru Test</div>' +
        "</div>"
    );
    html.push("</div>");
    html.push("</section>");

    // 2. Authentic "Yapılacaklar" Checklist Card + Study Guide Panel
    html.push('<section class="w3-roadmap-showcase" aria-label="Yapılacaklar Öğrenme Listesi">');

    // Exact Reference "Yapılacaklar" Dark Card
    html.push('<div class="yapilacaklar-card" id="yapilacaklarCard">');
    html.push('<div class="yapilacaklar-header">');
    html.push('<h2 class="yapilacaklar-title">Yapılacaklar</h2>');
    html.push('<div class="yapilacaklar-controls">');
    html.push(
      '<span class="yapilacaklar-counter">' +
        stats.doneTopics +
        " / " +
        (stats.totalTopics || 9) +
        "</span>"
    );
    html.push(
      '<button type="button" id="resetProgressBtn" class="yapilacaklar-reset-btn" title="İlerlemeyi varsayılan başlangıç durumuna sıfırla">Sıfırla</button>'
    );
    html.push("</div>");
    html.push("</div>");

    html.push('<ul class="yapilacaklar-list">');
    checklistTopics.forEach(function (topic) {
      var isDone = Boolean(progressState.completedTopics[topic.id]);
      var doneLessonsInTopic = getTopicCompletedLessonsCount(topic);
      var totalLessonsInTopic = topic.lessons.length;

      html.push(
        '<li class="yapilacaklar-item' +
          (isDone ? " is-completed" : "") +
          '" data-checklist-topic="' +
          escapeHtml(topic.id) +
          '">'
      );
      html.push(
        '<button type="button" class="yapilacaklar-checkbox' +
          (isDone ? " is-checked" : "") +
          '" data-toggle-topic="' +
          escapeHtml(topic.id) +
          '" role="checkbox" aria-checked="' +
          (isDone ? "true" : "false") +
          '" aria-label="' +
          escapeHtml(topic.checklistTitle) +
          ' tamamlandı durumunu değiştir">' +
          '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>' +
          "</button>"
      );
      html.push(
        '<button type="button" class="yapilacaklar-text-btn" data-goto-topic="' +
          escapeHtml(topic.id) +
          '">' +
          '<span class="yapilacaklar-text-label">' +
          escapeHtml(topic.checklistTitle) +
          "</span>" +
          '<span class="yapilacaklar-go-pill">' +
          doneLessonsInTopic +
          "/" +
          totalLessonsInTopic +
          " • Aç ❯</span>" +
          "</button>"
      );
      html.push("</li>");
    });
    html.push("</ul>");

    html.push(
      '<div class="yapilacaklar-hint">' +
        "<span>Mor kutucuğa tıklayarak işaretleyin, başlığa tıklayarak derse gidin.</span>" +
        "</div>"
    );
    html.push("</div>");

    // Companion Architecture & Study Flow Panel
    html.push('<div class="w3-guide-panel">');
    html.push("<h2>Önerilen AI Mühendisliği Öğrenme Rotası</h2>");
    html.push(
      "<p>Listenizdeki 9 temel başlık, modern üretim seviyesi (production-grade) yapay zeka sistemlerinin tam mimari katmanlarını oluşturur:</p>"
    );
    html.push('<div class="w3-pipeline-steps">');
    html.push(
      '<div class="w3-pipeline-step">' +
        '<span class="w3-pipeline-num">1</span>' +
        '<div class="w3-pipeline-step-body"><strong>Temel İletişim & Bağlam Mimarisi (Modül 1–2)</strong><span>Prompt Engineering ve Context Engineering ile modelin dikkat bütçesini, bellek katmanlarını ve yapılandırılmış JSON şemalarını yönetin.</span></div>' +
        "</div>"
    );
    html.push(
      '<div class="w3-pipeline-step">' +
        '<span class="w3-pipeline-num">2</span>' +
        '<div class="w3-pipeline-step-body"><strong>Bilgi Erişimi & İleri Retrieval (Modül 3–5)</strong><span>Klasik RAG\'dan BM25 + Vector Hybrid RRF aramasına, Cross-Encoder Reranking\'e ve kendi sorgusunu yönlendiren Agentic RAG mimarisine geçin.</span></div>' +
        "</div>"
    );
    html.push(
      '<div class="w3-pipeline-step">' +
        '<span class="w3-pipeline-num">3</span>' +
        '<div class="w3-pipeline-step-body"><strong>Otonom Ajanlar, MCP & Harness (Modül 6–8)</strong><span>Agent karar döngüsü ile MCP (Model Context Protocol) JSON-RPC araç katmanının farkını kavrayın; sandbox, retry ve guardrail iskeletini kurun.</span></div>' +
        "</div>"
    );
    html.push(
      '<div class="w3-pipeline-step">' +
        '<span class="w3-pipeline-num">4</span>' +
        '<div class="w3-pipeline-step-body"><strong>Ölçülebilir Kalite & Regresyon (Modül 9)</strong><span>LLM-as-a-Judge, RAGAS metrikleri ve CI/CD Golden Dataset değerlendirmesiyle sisteminizi "vibe check" yerine mühendislik verisiyle doğrulayın.</span></div>' +
        "</div>"
    );
    html.push("</div>");
    html.push("</div>");

    html.push("</section>");

    // 3. W3Schools Curriculum Topic Cards Grid (Sorted 1 -> 9 by topic.order)
    html.push('<section aria-label="Tüm Eğitim Modülleri">');
    html.push('<div class="w3-section-header">');
    html.push("<h2>Eğitim Modülleri (1 → 9 Pedagojik Sıra)</h2>");
    html.push("<span>Her modül 5 detaylı ders, mimari diyagramlar, Kendin Dene simülatörü ve test içerir</span>");
    html.push("</div>");

    html.push('<div class="w3-topics-grid">');
    topics.forEach(function (topic, tIdx) {
      var doneCount = getTopicCompletedLessonsCount(topic);
      var totalCount = topic.lessons.length;
      var pct = totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 0;
      var firstLessonId = (topic.lessons[0] && topic.lessons[0].id) || "";
      var href = "#topic/" + encodeURIComponent(topic.id) + "/" + encodeURIComponent(firstLessonId);
      var isChecked = Boolean(progressState.completedTopics[topic.id]);
      var sampleEx = findFirstExampleInTopic(topic);
      var exKey = null;
      if (sampleEx) {
        exKey = "dash_ex_" + tIdx;
        activeExampleMap[exKey] = sampleEx;
      }

      html.push('<article class="w3-topic-card">');
      html.push("<div>");
      html.push('<div class="w3-topic-card-top">');
      html.push(
        '<span class="w3-topic-order-badge">MODÜL 0' +
          escapeHtml(topic.order) +
          (isChecked ? " • ✓ TAMAM" : "") +
          "</span>"
      );
      html.push('<span class="w3-topic-tag">' + escapeHtml(topic.badge) + "</span>");
      html.push("</div>");
      html.push("<h3>" + escapeHtml(topic.title) + "</h3>");
      html.push("<p>" + escapeHtml(stripHtml(topic.description)) + "</p>");
      html.push("</div>");

      html.push('<div class="w3-topic-card-footer">');
      html.push(
        '<div class="w3-topic-card-progress">' +
          "<span>Ders İlerlemesi</span>" +
          "<span>" +
          doneCount +
          " / " +
          totalCount +
          " Ders</span>" +
          "</div>"
      );
      html.push(
        '<div class="w3-sidebar-progress-bar"><div class="w3-sidebar-progress-fill" style="width:' +
          pct +
          '%"></div></div>'
      );
      html.push('<div class="w3-topic-card-actions">');
      html.push(
        '<a href="' + href + '" class="w3-btn w3-btn-green" style="flex:1">Eğitime Başla »</a>'
      );
      if (exKey) {
        html.push(
          '<button type="button" class="w3-btn w3-btn-secondary" data-try-example="' +
            exKey +
            '" title="Bu konunun interaktif simülatörünü aç">Dene »</button>'
        );
      }
      html.push("</div>");
      html.push("</div>");
      html.push("</article>");
    });
    html.push("</div>");
    html.push("</section>");

    viewport.innerHTML = html.join("");
  }

  /* ========================================================================
     7. Lesson Tutorial View Rendering (Sections, Callouts, Tables, Examples, Quiz)
     ======================================================================== */
  function getAdjacentNavLinks(topic, lesson) {
    var currentFlatIdx = -1;
    for (var i = 0; i < flatLessons.length; i++) {
      if (flatLessons[i].topic.id === topic.id && flatLessons[i].lesson.id === lesson.id) {
        currentFlatIdx = i;
        break;
      }
    }

    var prevHref = "#/";
    var prevLabel = "❮ Yol Haritası";
    var prevTitle = "Yapılacaklar & Öğrenme Yol Haritası";

    if (currentFlatIdx > 0) {
      var prevItem = flatLessons[currentFlatIdx - 1];
      prevHref =
        "#topic/" +
        encodeURIComponent(prevItem.topic.id) +
        "/" +
        encodeURIComponent(prevItem.lesson.id);
      prevLabel = "❮ Önceki";
      prevTitle = prevItem.topic.title + ": " + prevItem.lesson.title;
    }

    var nextHref = "#/";
    var nextLabel = "Yol Haritası ❯";
    var nextTitle = "Tüm Eğitimleri Tamamladınız — Yol Haritasına Dön";

    if (currentFlatIdx !== -1 && currentFlatIdx < flatLessons.length - 1) {
      var nextItem = flatLessons[currentFlatIdx + 1];
      nextHref =
        "#topic/" +
        encodeURIComponent(nextItem.topic.id) +
        "/" +
        encodeURIComponent(nextItem.lesson.id);
      nextLabel = "Sonraki ❯";
      nextTitle = nextItem.topic.title + ": " + nextItem.lesson.title;
    }

    return {
      prevHref: prevHref,
      prevLabel: prevLabel,
      prevTitle: prevTitle,
      nextHref: nextHref,
      nextLabel: nextLabel,
      nextTitle: nextTitle
    };
  }

  function renderNavButtonsHtml(nav) {
    return (
      '<div class="w3-nav-buttons">' +
      '<a href="' +
      nav.prevHref +
      '" class="w3-btn w3-btn-green" title="' +
      escapeHtml(nav.prevTitle) +
      '">' +
      escapeHtml(nav.prevLabel) +
      "</a>" +
      '<a href="' +
      nav.nextHref +
      '" class="w3-btn w3-btn-green" title="' +
      escapeHtml(nav.nextTitle) +
      '">' +
      escapeHtml(nav.nextLabel) +
      "</a>" +
      "</div>"
    );
  }

  function renderCalloutHtml(callout) {
    if (!callout || typeof callout !== "object") return "";
    var rawType = String(callout.type || "note").toLowerCase();
    var variant = "note";
    var defaultTitle = "Önemli Not";
    var icon = "💡";

    if (rawType === "tip") {
      variant = "tip";
      defaultTitle = "W3 İpucu";
      icon = "⚡";
    } else if (rawType === "warning" || rawType === "danger" || rawType === "caution") {
      variant = "warning";
      defaultTitle = "Dikkat / Uyarı";
      icon = "⚠️";
    } else {
      variant = "note";
      defaultTitle = "Mimari Not";
      icon = "📌";
    }

    var title = callout.title || defaultTitle;
    var body = callout.text || callout.content || callout.body || "";

    return (
      '<div class="w3-callout w3-callout-' +
      variant +
      '">' +
      '<div class="w3-callout-header"><span>' +
      icon +
      "</span><span>" +
      escapeHtml(title) +
      "</span></div>" +
      '<div class="w3-callout-body">' +
      sanitizeInlineHtml(body) +
      "</div>" +
      "</div>"
    );
  }

  function renderTableHtml(table) {
    if (!table || typeof table !== "object") return "";
    var headers = Array.isArray(table.headers) ? table.headers : [];
    var rows = Array.isArray(table.rows) ? table.rows : [];
    if (!headers.length && !rows.length) return "";

    var out = ['<div class="w3-table-wrap"><table class="w3-table">'];
    if (headers.length) {
      out.push("<thead><tr>");
      headers.forEach(function (h) {
        out.push("<th>" + sanitizeInlineHtml(h) + "</th>");
      });
      out.push("</tr></thead>");
    }
    if (rows.length) {
      out.push("<tbody>");
      rows.forEach(function (row) {
        if (!Array.isArray(row)) return;
        out.push("<tr>");
        row.forEach(function (cell) {
          out.push("<td>" + sanitizeInlineHtml(cell) + "</td>");
        });
        out.push("</tr>");
      });
      out.push("</tbody>");
    }
    out.push("</table></div>");
    return out.join("");
  }

  function renderDiagramHtml(diagram) {
    if (!diagram) return "";
    var title = "Mimari & Akış Diyagramı";
    var content = "";
    if (typeof diagram === "string") {
      content = diagram;
    } else if (Array.isArray(diagram)) {
      content = diagram.join("\n");
    } else if (typeof diagram === "object") {
      title = diagram.title || title;
      content = diagram.content || diagram.code || diagram.text || "";
    }
    if (!content) return "";

    return (
      '<div class="w3-diagram-card">' +
      '<div class="w3-diagram-header"><span>◈ ' +
      escapeHtml(title) +
      "</span><span>FLOW</span></div>" +
      '<pre class="w3-diagram-pre">' +
      escapeHtml(content) +
      "</pre>" +
      "</div>"
    );
  }

  function renderExampleHtml(example, exId) {
    if (!example || typeof example !== "object") return "";
    activeExampleMap[exId] = example;

    var title = example.title || "Örnek";
    var lang = example.language || (example.tryIt && example.tryIt.mode) || "prompt";
    var code = example.code !== undefined ? String(example.code) : "";
    var explanation = example.explanation || "";

    var out = [];
    out.push('<div class="w3-example">');
    out.push('<div class="w3-example-header">');
    out.push('<h3 class="w3-example-title">' + escapeHtml(title) + "</h3>");
    out.push('<div class="w3-example-tools">');
    out.push('<span class="w3-lang-badge">' + escapeHtml(lang) + "</span>");
    out.push(
      '<button type="button" class="w3-copy-btn" data-copy-example="' +
        escapeHtml(exId) +
        '">Kopyala</button>'
    );
    out.push("</div>");
    out.push("</div>");

    out.push('<div class="w3-code"><pre>' + highlightCode(code, lang) + "</pre></div>");

    if (explanation) {
      out.push(
        '<p class="w3-example-explanation">' + sanitizeInlineHtml(explanation) + "</p>"
      );
    }

    out.push('<div class="w3-example-actions">');
    out.push(
      '<button type="button" class="w3-btn w3-btn-green" data-try-example="' +
        escapeHtml(exId) +
        '">Kendin Dene »</button>'
    );
    out.push("</div>");
    out.push("</div>");
    return out.join("");
  }

  function renderQuizSectionHtml(topic, lesson) {
    var quiz = Array.isArray(lesson.quiz) ? lesson.quiz : [];
    if (!quiz.length) return "";

    var answeredCount = 0;
    var correctCount = 0;
    quiz.forEach(function (q, qIdx) {
      var qKey = quizQuestionKey(topic.id, lesson.id, qIdx);
      if (Object.prototype.hasOwnProperty.call(progressState.quizAnswers, qKey)) {
        answeredCount++;
        if (progressState.quizAnswers[qKey] === q.correctIndex) correctCount++;
      }
    });

    var letters = ["A", "B", "C", "D", "E", "F"];
    var out = [];
    out.push('<section class="w3-quiz-section" id="lessonQuizSection" aria-label="Kendini Test Et">');
    out.push('<div class="w3-quiz-top">');
    out.push(
      '<div class="w3-quiz-heading-wrap">' +
        "<h2>Kendini Test Et (Egzersiz)</h2>" +
        "<p>Bu derste öğrendiklerinizi anında test edin. Bir seçeneğe tıklayarak cevabınızı kontrol edebilirsiniz.</p>" +
        "</div>"
    );
    out.push('<div class="w3-quiz-score-pill">');
    out.push(
      '<span class="w3-quiz-score-badge">Skor: ' +
        correctCount +
        " / " +
        quiz.length +
        "</span>"
    );
    if (answeredCount > 0) {
      out.push(
        '<button type="button" class="w3-quiz-reset-btn" data-reset-lesson-quiz="1">Testi Sıfırla</button>'
      );
    }
    out.push("</div>");
    out.push("</div>");

    out.push('<div class="w3-quiz-list">');
    quiz.forEach(function (q, qIdx) {
      if (!q || typeof q !== "object") return;
      var qKey = quizQuestionKey(topic.id, lesson.id, qIdx);
      var hasAnswered = Object.prototype.hasOwnProperty.call(progressState.quizAnswers, qKey);
      var selectedIdx = hasAnswered ? progressState.quizAnswers[qKey] : -1;
      var isCorrectAnswer = hasAnswered && selectedIdx === q.correctIndex;
      var options = Array.isArray(q.options) ? q.options : [];

      out.push('<div class="w3-quiz-card" data-quiz-card="' + qIdx + '">');
      out.push('<div class="w3-quiz-q-num">Soru ' + (qIdx + 1) + " / " + quiz.length + "</div>");
      out.push('<h3 class="w3-quiz-question">' + sanitizeInlineHtml(q.question || "") + "</h3>");

      out.push('<div class="w3-quiz-options">');
      options.forEach(function (optText, optIdx) {
        var optClasses = ["w3-quiz-option"];
        if (hasAnswered) {
          if (optIdx === q.correctIndex) {
            optClasses.push("is-correct");
          } else if (optIdx === selectedIdx && selectedIdx !== q.correctIndex) {
            optClasses.push("is-wrong");
          }
        }

        out.push(
          '<button type="button" class="' +
            optClasses.join(" ") +
            '" data-quiz-q="' +
            qIdx +
            '" data-quiz-opt="' +
            optIdx +
            '">' +
            '<span class="w3-quiz-letter">' +
            (letters[optIdx] || optIdx + 1) +
            "</span>" +
            "<span>" +
            sanitizeInlineHtml(optText) +
            "</span>" +
            "</button>"
        );
      });
      out.push("</div>");

      if (hasAnswered) {
        out.push(
          '<div class="w3-quiz-feedback ' +
            (isCorrectAnswer ? "is-correct" : "is-wrong") +
            '">' +
            "<strong>" +
            (isCorrectAnswer ? "✓ Doğru Cevap! " : "✕ Yanlış Cevap. ") +
            "</strong>" +
            sanitizeInlineHtml(q.explanation || "") +
            "</div>"
        );
      }
      out.push("</div>");
    });
    out.push("</div>");
    out.push("</section>");

    return out.join("");
  }

  function renderLessonView(topic, lesson) {
    var viewport = document.getElementById("contentViewport");
    if (!viewport) return;

    if (!lesson) {
      viewport.innerHTML =
        '<div class="w3-callout w3-callout-warning"><div class="w3-callout-header">Ders Bulunamadı</div><div class="w3-callout-body">Bu modül için henüz ders eklenmemiş. <a href="#/">Yol haritasına dön</a>.</div></div>';
      return;
    }

    // Save last visited lesson
    progressState.lastVisited = { topicId: topic.id, lessonId: lesson.id };
    saveProgressState();

    activeExampleMap = {};
    var lessonIdx = topic.lessons.indexOf(lesson);
    var nav = getAdjacentNavLinks(topic, lesson);
    var isTopicChecked = Boolean(progressState.completedTopics[topic.id]);
    var isLessonDone = Boolean(progressState.completedLessons[lessonKey(topic.id, lesson.id)]);

    var html = [];

    // Breadcrumb & Topic Checklist Status Toggle
    html.push('<div class="w3-breadcrumb-bar">');
    html.push(
      '<nav class="w3-breadcrumbs" aria-label="Konum">' +
        '<a href="#/">Yapılacaklar</a>' +
        "<span>❯</span>" +
        "<span>" +
        escapeHtml(topic.title) +
        "</span>" +
        "<span>❯</span>" +
        "<span>Ders " +
        (lessonIdx + 1) +
        " / " +
        topic.lessons.length +
        "</span>" +
        "</nav>"
    );
    html.push(
      '<button type="button" class="w3-topic-check-toggle' +
        (isTopicChecked ? " is-checked" : "") +
        '" data-toggle-topic="' +
        escapeHtml(topic.id) +
        '" title="Yapılacaklar listesindeki konu durumunu değiştir">' +
        "<span>" +
        (isTopicChecked ? "☑ Yapılacaklar'da Tamamlandı" : "☐ Yapılacaklar'da İşaretle") +
        "</span>" +
        "</button>"
    );
    html.push("</div>");

    // Lesson Title & Top "❮ Önceki" / "Sonraki ❯" Buttons
    html.push('<h1 class="w3-lesson-title">' + escapeHtml(lesson.title) + "</h1>");
    html.push(renderNavButtonsHtml(nav));

    // Lesson Summary Box
    if (lesson.summary) {
      html.push(
        '<div class="w3-summary-box"><p>' + sanitizeInlineHtml(lesson.summary) + "</p></div>"
      );
    }

    // Lesson Sections
    var sections = Array.isArray(lesson.sections) ? lesson.sections : [];
    sections.forEach(function (sec, sIdx) {
      if (!sec || typeof sec !== "object") return;
      if (sIdx > 0) {
        html.push('<hr class="w3-hr" />');
      }
      html.push('<section class="w3-lesson-section" id="lesson-sec-' + sIdx + '">');

      if (sec.heading) {
        html.push('<h2 class="w3-section-heading">' + escapeHtml(sec.heading) + "</h2>");
      }

      // Paragraphs (array or string)
      if (Array.isArray(sec.paragraphs)) {
        sec.paragraphs.forEach(function (p) {
          if (p) html.push('<p class="w3-lesson-p">' + sanitizeInlineHtml(p) + "</p>");
        });
      } else if (typeof sec.paragraphs === "string" && sec.paragraphs) {
        html.push('<p class="w3-lesson-p">' + sanitizeInlineHtml(sec.paragraphs) + "</p>");
      }

      // Bullets
      if (Array.isArray(sec.bullets) && sec.bullets.length > 0) {
        html.push('<ul class="w3-bullets">');
        sec.bullets.forEach(function (b) {
          if (b) html.push("<li>" + sanitizeInlineHtml(b) + "</li>");
        });
        html.push("</ul>");
      }

      // Diagram
      if (sec.diagram) {
        html.push(renderDiagramHtml(sec.diagram));
      }

      // Table
      if (sec.table) {
        html.push(renderTableHtml(sec.table));
      }

      // Callout
      if (sec.callout) {
        html.push(renderCalloutHtml(sec.callout));
      }

      // Example (single or array)
      if (sec.example) {
        html.push(renderExampleHtml(sec.example, "sec_ex_" + sIdx));
      }
      if (Array.isArray(sec.examples)) {
        sec.examples.forEach(function (exItem, exSubIdx) {
          html.push(renderExampleHtml(exItem, "sec_ex_" + sIdx + "_" + exSubIdx));
        });
      }

      html.push("</section>");
    });

    // Interactive Quiz Component ("Kendini Test Et (Egzersiz)")
    html.push(renderQuizSectionHtml(topic, lesson));

    // Lesson Completion Card ("✓ Dersi Tamamla")
    html.push('<div class="w3-complete-card">');
    html.push(
      '<div class="w3-complete-info">' +
        "<strong>" +
        (isLessonDone ? "Bu dersi tamamladınız!" : "Bu dersi bitirdiniz mi?") +
        "</strong>" +
        "<span>Sol menüdeki ders ilerlemenizi kaydetmek için işaretleyin.</span>" +
        "</div>"
    );
    html.push(
      '<button type="button" id="toggleLessonCompleteBtn" class="w3-complete-btn' +
        (isLessonDone ? " is-completed" : "") +
        '" data-complete-topic="' +
        escapeHtml(topic.id) +
        '" data-complete-lesson="' +
        escapeHtml(lesson.id) +
        '">' +
        (isLessonDone ? "✓ Ders Tamamlandı" : "✓ Dersi Tamamla") +
        "</button>"
    );
    html.push("</div>");

    // Bottom "❮ Önceki" / "Sonraki ❯" Buttons
    html.push(renderNavButtonsHtml(nav));

    viewport.innerHTML = html.join("");
  }

  /* ========================================================================
     8. Route Render Orchestrator
     ======================================================================== */
  function renderCurrentRoute(scrollToTop) {
    var route = parseHashRoute();
    closeMobileSidebar();
    updateGlobalCountersAndBars();
    renderSidebar(route);

    if (route.view === "lesson" && route.topic) {
      renderLessonView(route.topic, route.lesson);
      document.title =
        (route.lesson ? route.lesson.title + " — " : "") +
        route.topic.title +
        " | AIRehber";

      var targetSec = pendingSectionScroll !== null ? pendingSectionScroll : route.sectionIndex;
      pendingSectionScroll = null;

      if (typeof targetSec === "number") {
        var secEl = document.getElementById("lesson-sec-" + targetSec);
        if (secEl) {
          setTimeout(function () {
            secEl.scrollIntoView({ behavior: "smooth", block: "start" });
          }, 40);
          return;
        }
      }
    } else {
      renderRoadmapDashboard();
      document.title = "AIRehber — W3Schools Tarzı Yapay Zeka Mühendisliği Rehberi";
    }

    if (scrollToTop !== false) {
      window.scrollTo({ top: 0, behavior: "auto" });
    }
  }

  /* ========================================================================
     9. Search Indexing & Instant Filter Dropdown (Ctrl+K / /)
     ======================================================================== */
  function buildSearchIndex() {
    searchIndex = [];
    topics.forEach(function (topic) {
      topic.lessons.forEach(function (lesson) {
        // Index lesson overview
        searchIndex.push({
          topicId: topic.id,
          topicTitle: topic.title,
          checklistTitle: topic.checklistTitle,
          lessonId: lesson.id,
          lessonTitle: lesson.title,
          sectionIndex: null,
          heading: lesson.title,
          text: stripHtml(lesson.summary),
          searchBlob: (
            topic.title +
            " " +
            topic.checklistTitle +
            " " +
            lesson.title +
            " " +
            stripHtml(lesson.summary)
          ).toLowerCase()
        });

        // Index each section
        (lesson.sections || []).forEach(function (sec, sIdx) {
          if (!sec) return;
          var parts = [];
          if (sec.heading) parts.push(sec.heading);
          if (Array.isArray(sec.paragraphs)) {
            parts.push(stripHtml(sec.paragraphs.join(" ")));
          } else if (typeof sec.paragraphs === "string") {
            parts.push(stripHtml(sec.paragraphs));
          }
          if (Array.isArray(sec.bullets)) {
            parts.push(stripHtml(sec.bullets.join(" ")));
          }
          if (sec.callout && sec.callout.text) {
            parts.push(stripHtml(sec.callout.text));
          }
          if (sec.example && sec.example.title) {
            parts.push(sec.example.title);
          }

          var combined = parts.join(" ").trim();
          if (!combined) return;

          searchIndex.push({
            topicId: topic.id,
            topicTitle: topic.title,
            checklistTitle: topic.checklistTitle,
            lessonId: lesson.id,
            lessonTitle: lesson.title,
            sectionIndex: sIdx,
            heading: sec.heading || lesson.title,
            text: combined,
            searchBlob: (topic.title + " " + lesson.title + " " + combined).toLowerCase()
          });
        });
      });
    });
  }

  function highlightQueryMatch(text, query) {
    var clean = stripHtml(text);
    if (!query) return escapeHtml(clean);
    var lower = clean.toLowerCase();
    var qLower = query.toLowerCase();
    var idx = lower.indexOf(qLower);
    if (idx === -1) {
      return escapeHtml(clean.slice(0, 130));
    }

    var start = Math.max(0, idx - 36);
    var end = Math.min(clean.length, idx + query.length + 74);
    var prefix = (start > 0 ? "..." : "") + escapeHtml(clean.slice(start, idx));
    var match =
      '<mark class="w3-search-mark">' +
      escapeHtml(clean.slice(idx, idx + query.length)) +
      "</mark>";
    var suffix = escapeHtml(clean.slice(idx + query.length, end)) + (end < clean.length ? "..." : "");
    return prefix + match + suffix;
  }

  function runSearch(rawQuery) {
    var dropdown = document.getElementById("searchResultsDropdown");
    if (!dropdown) return;

    var q = String(rawQuery || "").trim();
    if (!q) {
      dropdown.hidden = true;
      dropdown.innerHTML = "";
      currentSearchResults = [];
      searchFocusIdx = -1;
      return;
    }

    var qLower = q.toLowerCase();
    var terms = qLower.split(/\s+/).filter(Boolean);
    var scored = [];

    searchIndex.forEach(function (entry) {
      var allMatch = true;
      for (var i = 0; i < terms.length; i++) {
        if (entry.searchBlob.indexOf(terms[i]) === -1) {
          allMatch = false;
          break;
        }
      }
      if (!allMatch) return;

      var score = 10;
      if (entry.topicTitle.toLowerCase().indexOf(qLower) !== -1) score += 35;
      if (entry.lessonTitle.toLowerCase().indexOf(qLower) !== -1) score += 50;
      if (entry.heading && entry.heading.toLowerCase().indexOf(qLower) !== -1) score += 40;
      if (entry.sectionIndex === null) score += 15;

      scored.push({ score: score, entry: entry });
    });

    scored.sort(function (a, b) {
      return b.score - a.score;
    });

    // Deduplicate excessive hits from same lesson (keep top 2 per lesson)
    var perLessonCount = {};
    var results = [];
    for (var k = 0; k < scored.length && results.length < 10; k++) {
      var item = scored[k].entry;
      var lKey = lessonKey(item.topicId, item.lessonId);
      perLessonCount[lKey] = (perLessonCount[lKey] || 0) + 1;
      if (perLessonCount[lKey] <= 2) {
        results.push(item);
      }
    }

    currentSearchResults = results;
    searchFocusIdx = results.length > 0 ? 0 : -1;
    renderSearchDropdown(q);
  }

  function renderSearchDropdown(query) {
    var dropdown = document.getElementById("searchResultsDropdown");
    if (!dropdown) return;

    if (!currentSearchResults.length) {
      dropdown.innerHTML =
        '<div class="w3-search-empty">"' +
        escapeHtml(query) +
        '" için eşleşen ders veya kavram bulunamadı.</div>';
      dropdown.hidden = false;
      return;
    }

    var html = [];
    currentSearchResults.forEach(function (res, idx) {
      var titleDisplay =
        res.sectionIndex !== null && res.heading !== res.lessonTitle
          ? res.lessonTitle + " — " + res.heading
          : res.lessonTitle;

      html.push(
        '<button type="button" role="option" class="w3-search-item' +
          (idx === searchFocusIdx ? " is-focused" : "") +
          '" data-search-idx="' +
          idx +
          '">' +
          '<div class="w3-search-item-meta">' +
          escapeHtml(res.topicTitle) +
          "</div>" +
          '<div class="w3-search-item-title">' +
          highlightQueryMatch(titleDisplay, query) +
          "</div>" +
          '<div class="w3-search-item-snippet">' +
          highlightQueryMatch(res.text, query) +
          "</div>" +
          "</button>"
      );
    });

    dropdown.innerHTML = html.join("");
    dropdown.hidden = false;
  }

  function selectSearchResult(idx) {
    var item = currentSearchResults[idx];
    if (!item) return;
    closeSearchDropdown();
    var input = document.getElementById("globalSearchInput");
    if (input) input.blur();
    navigateToLesson(item.topicId, item.lessonId, item.sectionIndex);
  }

  function closeSearchDropdown() {
    var dropdown = document.getElementById("searchResultsDropdown");
    if (dropdown) {
      dropdown.hidden = true;
    }
    searchFocusIdx = -1;
  }

  /* ========================================================================
     10. Interactive Actions, Mobile Drawer & Playground Bridge
     ======================================================================== */
  function openMobileSidebar() {
    var sidebar = document.getElementById("leftSidebar");
    var backdrop = document.getElementById("sidebarBackdrop");
    var btn = document.getElementById("mobileMenuBtn");
    if (sidebar) sidebar.classList.add("is-open");
    if (backdrop) backdrop.hidden = false;
    if (btn) btn.setAttribute("aria-expanded", "true");
  }

  function closeMobileSidebar() {
    var sidebar = document.getElementById("leftSidebar");
    var backdrop = document.getElementById("sidebarBackdrop");
    var btn = document.getElementById("mobileMenuBtn");
    if (sidebar) sidebar.classList.remove("is-open");
    if (backdrop) backdrop.hidden = true;
    if (btn) btn.setAttribute("aria-expanded", "false");
  }

  function toggleTopicChecklist(topicId) {
    var topic = findTopicById(topicId);
    if (!topic) return;
    var nextVal = !progressState.completedTopics[topic.id];
    progressState.completedTopics[topic.id] = nextVal;
    saveProgressState();
    updateGlobalCountersAndBars();

    var route = parseHashRoute();
    renderSidebar(route);
    if (route.view === "roadmap") {
      renderRoadmapDashboard();
    } else if (route.view === "lesson" && route.topic && route.topic.id === topic.id) {
      // Update inline toggle button in lesson header without resetting scroll
      var toggleBtns = document.querySelectorAll('[data-toggle-topic="' + topic.id + '"]');
      for (var i = 0; i < toggleBtns.length; i++) {
        toggleBtns[i].classList.toggle("is-checked", nextVal);
        toggleBtns[i].innerHTML =
          "<span>" +
          (nextVal ? "☑ Yapılacaklar'da Tamamlandı" : "☐ Yapılacaklar'da İşaretle") +
          "</span>";
      }
    }

    showToast(
      nextVal
        ? '✓ "' + topic.title + '" Yapılacaklar listesinde tamamlandı işaretlendi.'
        : '"' + topic.title + '" tamamlandı işareti kaldırıldı.'
    );
  }

  function toggleLessonCompletion(topicId, lessonId) {
    var topic = findTopicById(topicId);
    if (!topic) return;
    var lKey = lessonKey(topicId, lessonId);
    var nextVal = !progressState.completedLessons[lKey];
    if (nextVal) {
      progressState.completedLessons[lKey] = true;
    } else {
      delete progressState.completedLessons[lKey];
    }

    // Check if all lessons in topic are now completed
    var doneCount = getTopicCompletedLessonsCount(topic);
    var autoCompletedTopic = false;
    if (nextVal && topic.lessons.length > 0 && doneCount === topic.lessons.length) {
      if (!progressState.completedTopics[topic.id]) {
        progressState.completedTopics[topic.id] = true;
        autoCompletedTopic = true;
      }
    }

    saveProgressState();
    updateGlobalCountersAndBars();
    var route = parseHashRoute();
    renderSidebar(route);

    var btn = document.getElementById("toggleLessonCompleteBtn");
    if (btn) {
      btn.classList.toggle("is-completed", nextVal);
      btn.textContent = nextVal ? "✓ Ders Tamamlandı" : "✓ Dersi Tamamla";
      var infoStrong = btn.parentNode && btn.parentNode.querySelector(".w3-complete-info strong");
      if (infoStrong) {
        infoStrong.textContent = nextVal ? "Bu dersi tamamladınız!" : "Bu dersi bitirdiniz mi?";
      }
    }

    if (autoCompletedTopic) {
      var topicBtn = document.querySelector('.w3-topic-check-toggle[data-toggle-topic="' + topic.id + '"]');
      if (topicBtn) {
        topicBtn.classList.add("is-checked");
        topicBtn.innerHTML = "<span>☑ Yapılacaklar'da Tamamlandı</span>";
      }
      showToast('🎉 Tebrikler! "' + topic.title + '" modülündeki tüm dersleri tamamladınız!');
    } else {
      showToast(nextVal ? "✓ Ders tamamlandı olarak kaydedildi." : "Ders tamamlandı işareti kaldırıldı.");
    }
  }

  function handleQuizOptionClick(qIdx, optIdx) {
    var route = parseHashRoute();
    if (route.view !== "lesson" || !route.topic || !route.lesson) return;
    var quiz = route.lesson.quiz || [];
    if (!quiz[qIdx]) return;

    var topic = route.topic;
    var lesson = route.lesson;
    var qKey = quizQuestionKey(topic.id, lesson.id, qIdx);
    progressState.quizAnswers[qKey] = optIdx;

    // Recompute lesson quiz score summary
    var correct = 0;
    quiz.forEach(function (q, i) {
      var k = quizQuestionKey(topic.id, lesson.id, i);
      if (progressState.quizAnswers[k] === q.correctIndex) correct++;
    });
    progressState.quizScores[lessonKey(topic.id, lesson.id)] = {
      correct: correct,
      total: quiz.length
    };

    saveProgressState();

    // Re-render quiz section cleanly in place without losing scroll position
    var quizEl = document.getElementById("lessonQuizSection");
    if (quizEl) {
      quizEl.outerHTML = renderQuizSectionHtml(topic, lesson);
    }
  }

  function resetCurrentLessonQuiz() {
    var route = parseHashRoute();
    if (route.view !== "lesson" || !route.topic || !route.lesson) return;
    var topic = route.topic;
    var lesson = route.lesson;
    var quiz = lesson.quiz || [];

    quiz.forEach(function (_, i) {
      delete progressState.quizAnswers[quizQuestionKey(topic.id, lesson.id, i)];
    });
    delete progressState.quizScores[lessonKey(topic.id, lesson.id)];
    saveProgressState();

    var quizEl = document.getElementById("lessonQuizSection");
    if (quizEl) {
      quizEl.outerHTML = renderQuizSectionHtml(topic, lesson);
    }
    showToast("Bu dersin egzersiz cevapları sıfırlandı.");
  }

  function launchPlaygroundForExample(exId) {
    var example = activeExampleMap[exId];
    if (!example) return;

    var tryItConfig = example.tryIt || {
      mode: "prompt",
      title: example.title || "Kendin Dene",
      starterCode: example.code || ""
    };

    if (window.AIPlayground && typeof window.AIPlayground.open === "function") {
      window.AIPlayground.open(tryItConfig, example);
    } else if (typeof window.openPlayground === "function") {
      window.openPlayground(tryItConfig, example);
    } else {
      showToast("İnteraktif Kendin Dene simülatörü şu anda hazır değil.");
    }
  }

  function copyExampleCode(exId, btnEl) {
    var example = activeExampleMap[exId];
    if (!example) return;
    var text = String(example.code || "");

    function onCopied() {
      if (btnEl) {
        btnEl.classList.add("is-copied");
        btnEl.textContent = "✓ Kopyalandı";
        setTimeout(function () {
          btnEl.classList.remove("is-copied");
          btnEl.textContent = "Kopyala";
        }, 1800);
      }
    }

    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      navigator.clipboard.writeText(text).then(onCopied).catch(function () {
        fallbackCopyText(text, onCopied);
      });
    } else {
      fallbackCopyText(text, onCopied);
    }
  }

  function fallbackCopyText(text, cb) {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
      if (cb) cb();
    } catch (e) {
      /* ignore */
    }
    document.body.removeChild(ta);
  }

  /* ========================================================================
     11. Event Listeners & Boot
     ======================================================================== */
  function bindEvents() {
    window.addEventListener("hashchange", function () {
      renderCurrentRoute(true);
    });

    // Theme toggle
    var themeBtn = document.getElementById("themeToggleBtn");
    if (themeBtn) {
      themeBtn.addEventListener("click", function () {
        var current = document.documentElement.getAttribute("data-theme") || "dark";
        applyTheme(current === "dark" ? "light" : "dark");
      });
    }

    // Header "Yapılacaklar (X/9)" pill
    var roadmapBtn = document.getElementById("roadmapNavBtn");
    if (roadmapBtn) {
      roadmapBtn.addEventListener("click", function () {
        navigateToRoadmap(true);
      });
    }

    // Mobile drawer toggle & backdrop
    var mobileBtn = document.getElementById("mobileMenuBtn");
    if (mobileBtn) {
      mobileBtn.addEventListener("click", function () {
        var sidebar = document.getElementById("leftSidebar");
        if (sidebar && sidebar.classList.contains("is-open")) {
          closeMobileSidebar();
        } else {
          openMobileSidebar();
        }
      });
    }

    var backdrop = document.getElementById("sidebarBackdrop");
    if (backdrop) {
      backdrop.addEventListener("click", closeMobileSidebar);
    }

    // Search input & keyboard shortcuts
    var searchInput = document.getElementById("globalSearchInput");
    if (searchInput) {
      searchInput.addEventListener("input", function () {
        runSearch(searchInput.value);
      });

      searchInput.addEventListener("focus", function () {
        if (searchInput.value.trim()) {
          runSearch(searchInput.value);
        }
      });

      searchInput.addEventListener("keydown", function (e) {
        if (e.key === "Escape") {
          closeSearchDropdown();
          searchInput.blur();
          return;
        }
        if (!currentSearchResults.length) return;

        if (e.key === "ArrowDown") {
          e.preventDefault();
          searchFocusIdx = (searchFocusIdx + 1) % currentSearchResults.length;
          renderSearchDropdown(searchInput.value.trim());
        } else if (e.key === "ArrowUp") {
          e.preventDefault();
          searchFocusIdx =
            (searchFocusIdx - 1 + currentSearchResults.length) % currentSearchResults.length;
          renderSearchDropdown(searchInput.value.trim());
        } else if (e.key === "Enter" && searchFocusIdx >= 0) {
          e.preventDefault();
          selectSearchResult(searchFocusIdx);
        }
      });
    }

    // Global Ctrl+K / "/" search shortcut
    document.addEventListener("keydown", function (e) {
      var target = e.target;
      var isEditable =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable);

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (searchInput) {
          searchInput.focus();
          searchInput.select();
        }
        return;
      }

      if (!isEditable && e.key === "/" && !e.ctrlKey && !e.metaKey && !e.altKey) {
        // Don't hijack if AIPlayground modal is open
        var pgModal = document.getElementById("ai-playground-modal");
        if (pgModal && (pgModal.classList.contains("aipg-open") || pgModal.classList.contains("is-open"))) {
          return;
        }
        e.preventDefault();
        if (searchInput) {
          searchInput.focus();
        }
      }
    });

    // Delegated clicks across main content and search dropdown
    document.addEventListener("click", function (e) {
      var searchContainer = document.getElementById("searchContainer");
      if (searchContainer && !searchContainer.contains(e.target)) {
        closeSearchDropdown();
      }

      var searchItem = e.target.closest("[data-search-idx]");
      if (searchItem) {
        selectSearchResult(Number(searchItem.getAttribute("data-search-idx")));
        return;
      }

      var toggleTopicBtn = e.target.closest("[data-toggle-topic]");
      if (toggleTopicBtn) {
        e.preventDefault();
        e.stopPropagation();
        toggleTopicChecklist(toggleTopicBtn.getAttribute("data-toggle-topic"));
        return;
      }

      var gotoTopicBtn = e.target.closest("[data-goto-topic]");
      if (gotoTopicBtn) {
        var tId = gotoTopicBtn.getAttribute("data-goto-topic");
        navigateToLesson(tId);
        return;
      }

      if (e.target.closest("#resetProgressBtn")) {
        resetAllProgress();
        return;
      }

      var tryBtn = e.target.closest("[data-try-example]");
      if (tryBtn) {
        launchPlaygroundForExample(tryBtn.getAttribute("data-try-example"));
        return;
      }

      var copyBtn = e.target.closest("[data-copy-example]");
      if (copyBtn) {
        copyExampleCode(copyBtn.getAttribute("data-copy-example"), copyBtn);
        return;
      }

      var completeBtn = e.target.closest("#toggleLessonCompleteBtn");
      if (completeBtn) {
        toggleLessonCompletion(
          completeBtn.getAttribute("data-complete-topic"),
          completeBtn.getAttribute("data-complete-lesson")
        );
        return;
      }

      var quizOptBtn = e.target.closest("[data-quiz-q]");
      if (quizOptBtn) {
        handleQuizOptionClick(
          Number(quizOptBtn.getAttribute("data-quiz-q")),
          Number(quizOptBtn.getAttribute("data-quiz-opt"))
        );
        return;
      }

      if (e.target.closest("[data-reset-lesson-quiz]")) {
        resetCurrentLessonQuiz();
      }
    });
  }

  function init() {
    applyTheme(getSavedTheme());
    normalizeAndSortTopics();
    loadProgressState();
    buildSearchIndex();
    bindEvents();
    renderCurrentRoute(false);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
