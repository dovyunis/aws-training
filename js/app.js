(function () {
  "use strict";

  const TRACKS = window.TRACKS;
  const TRACK_ORDER = ["basic", "advanced"];
  const PASS_RATIO = 2 / 3; // quiz score needed to auto-complete a lesson
  const $main = document.getElementById("main");

  // ---------- Lesson index ----------
  const LESSONS = {}; // id -> { lesson, track, index }
  TRACK_ORDER.forEach((tid) => {
    TRACKS[tid].lessons.forEach((l, i) => (LESSONS[l.id] = { lesson: l, track: TRACKS[tid], index: i }));
  });

  // ---------- Storage (never trust it to exist) ----------
  const STORE_KEY = "cloudpath:progress:v1";
  const store = {
    load() {
      try { return JSON.parse(localStorage.getItem(STORE_KEY)) || { done: {}, quiz: {} }; }
      catch (e) { return { done: {}, quiz: {} }; }
    },
    save(s) { try { localStorage.setItem(STORE_KEY, JSON.stringify(s)); } catch (e) {} },
  };
  let state = store.load();
  state.done = state.done || {};
  state.quiz = state.quiz || {};

  const isDone = (id) => !!state.done[id];
  function setDone(id, v) {
    if (v) state.done[id] = Date.now(); else delete state.done[id];
    store.save(state);
  }
  function trackProgress(tid) {
    const ls = TRACKS[tid].lessons;
    const done = ls.filter((l) => isDone(l.id)).length;
    return { done, total: ls.length, pct: Math.round((done / ls.length) * 100) };
  }

  // ---------- Helpers ----------
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const stripTags = (html) => { const d = document.createElement("div"); d.innerHTML = html; return d.textContent.replace(/\s+/g, " ").trim(); };
  const totalMinutes = (t) => t.lessons.reduce((a, l) => a + l.minutes, 0);
  const fmtHours = (m) => (m >= 60 ? `${Math.floor(m / 60)}h ${m % 60 ? (m % 60) + "m" : ""}`.trim() : `${m}m`);

  function progressRow(p, label) {
    return `<div class="progress-row"><div class="progress" role="progressbar" aria-valuenow="${p.pct}" aria-valuemin="0" aria-valuemax="100" aria-label="${esc(label || "Progress")}"><i style="width:${p.pct}%"></i></div><span>${p.done}/${p.total} done</span></div>`;
  }

  function toast(msg) {
    let t = document.querySelector(".toast");
    if (!t) { t = document.createElement("div"); t.className = "toast"; t.setAttribute("role", "status"); document.body.appendChild(t); }
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(t._h);
    t._h = setTimeout(() => t.classList.remove("show"), 2200);
  }

  // ---------- Video (lazy facade -> iframe on click) ----------
  // In the shareable (artifact) build, other sites can't be embedded, so videos open on YouTube.
  const LINK_VIDEOS = !!window.CLOUDPATH_LINK_VIDEOS;
  function videoBlock(v, opts = {}) {
    const url = `https://www.youtube.com/watch?v=${encodeURIComponent(v.id)}`;
    if (LINK_VIDEOS) {
      return `
      <a class="video video-link" href="${url}" target="_blank" rel="noopener" aria-label="Watch on YouTube: ${esc(v.title)}">
        <span class="video-link-top"><span class="yt-chip">YouTube</span><span class="video-link-ext">Opens in a new tab ↗</span></span>
        <span class="play"><svg viewBox="0 0 24 24" width="26" height="26"><path fill="#1a1205" d="M8 5v14l11-7z"/></svg></span>
        <span class="video-link-meta"><strong>${esc(v.title)}</strong><span>${esc(v.channel)}</span></span>
      </a>`;
    }
    return `
      <div class="video" data-vid="${esc(v.id)}">
        <button class="video-facade" type="button" aria-label="Play video: ${esc(v.title)}" style="background-image:url('https://i.ytimg.com/vi/${esc(v.id)}/hqdefault.jpg')">
          <span class="play"><svg viewBox="0 0 24 24" width="26" height="26"><path fill="#1a1205" d="M8 5v14l11-7z"/></svg></span>
        </button>
      </div>
      ${opts.caption === false ? "" : `<div class="video-caption"><span>${esc(v.title)} · <strong>${esc(v.channel)}</strong></span><a href="https://www.youtube.com/watch?v=${esc(v.id)}" target="_blank" rel="noopener">Open on YouTube ↗</a></div>`}`;
  }
  function activateVideo(container) {
    const id = container.dataset.vid;
    const origin = location.protocol.startsWith("http") ? `&origin=${encodeURIComponent(location.origin)}` : "";
    container.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1&rel=0&modestbranding=1${origin}" title="YouTube video" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>`;
  }
  document.addEventListener("click", (e) => {
    const f = e.target.closest(".video-facade");
    if (f) activateVideo(f.parentElement);
  });

  // ---------- Views ----------
  function viewHome() {
    const totalLessons = TRACK_ORDER.reduce((a, t) => a + TRACKS[t].lessons.length, 0);
    const totalVideos = TRACK_ORDER.reduce((a, t) => a + TRACKS[t].lessons.reduce((b, l) => b + l.videos.length, 0) + 1, 0);
    const totalQs = TRACK_ORDER.reduce((a, t) => a + TRACKS[t].lessons.reduce((b, l) => b + l.quiz.length, 0), 0);
    const hours = Math.round(TRACK_ORDER.reduce((a, t) => a + totalMinutes(TRACKS[t]), 0) / 60);

    // resume: first not-done lesson in order
    let resume = null;
    for (const t of TRACK_ORDER) { resume = TRACKS[t].lessons.find((l) => !isDone(l.id)); if (resume) break; }
    const anyDone = Object.keys(state.done).length > 0;

    const card = (t, level) => {
      const p = trackProgress(t.id);
      return `
      <a class="card track-card" href="#${t.id}">
        <span class="level">${level}</span>
        <h3>${esc(t.title)}: ${esc(t.subtitle)}</h3>
        <p>${esc(t.description)}</p>
        <div class="meta"><span>📘 ${t.lessons.length} lessons</span><span>⏱ ~${fmtHours(totalMinutes(t))}</span><span>🎯 ${esc(t.cert)}</span></div>
        ${progressRow(p, t.title + " progress")}
        <span class="cta">${p.done ? (p.done === p.total ? "Review track →" : "Continue →") : "Start track →"}</span>
      </a>`;
    };

    $main.innerHTML = `
      <section class="hero">
        <div class="hero-inner">
          <div>
            <span class="eyebrow">Free · self-paced</span>
            <h1>Learn AWS from <span>zero</span> to <span>architect</span>.</h1>
            <p class="lead">Two structured tracks with written lessons, hand-picked videos and quizzes. Start with the cloud basics, then design production-grade architectures.</p>
            <div class="hero-actions">
              ${resume && anyDone
                ? `<a class="btn btn-primary" href="#${resume.id}">Resume: ${esc(resume.title)} →</a>`
                : `<a class="btn btn-primary" href="#b1">Start learning →</a>`}
              <a class="btn btn-ghost" href="#advanced">I know the basics</a>
            </div>
          </div>
          <div class="hero-stats">
            <div class="stat"><b>${totalLessons}</b><span>lessons</span></div>
            <div class="stat"><b>${totalVideos}</b><span>videos</span></div>
            <div class="stat"><b>${totalQs}</b><span>quiz questions</span></div>
            <div class="stat"><b>~${hours}h</b><span>of reading &amp; video</span></div>
          </div>
        </div>
      </section>
      <section class="section" style="padding-top:0">
        <div class="track-grid">
          ${card(TRACKS.basic, "Level 1 · Beginner")}
          ${card(TRACKS.advanced, "Level 2 · Advanced")}
        </div>
      </section>
      <section class="section" style="padding-top:8px">
        <h2 class="section-title">How it works</h2>
        <p class="section-sub">Every lesson follows the same rhythm so you always know what's next.</p>
        <div class="features">
          <div class="card feature"><div class="ico">▶</div><h4>Watch</h4><p>A focused video introduces the topic visually.</p></div>
          <div class="card feature"><div class="ico">✎</div><h4>Read</h4><p>Concise notes, tables, diagrams and CLI examples you can copy.</p></div>
          <div class="card feature"><div class="ico">?</div><h4>Quiz</h4><p>Exam-style questions with explanations. Pass to complete the lesson.</p></div>
          <div class="card feature"><div class="ico">✓</div><h4>Track</h4><p>Progress is saved in your browser — pick up where you left off.</p></div>
        </div>
      </section>`;
  }

  function viewTrack(tid) {
    const t = TRACKS[tid];
    if (!t) return viewNotFound();
    const p = trackProgress(tid);
    const items = t.lessons.map((l, i) => {
      const q = state.quiz[l.id];
      return `
      <li class="lesson-item ${isDone(l.id) ? "done" : ""}">
        <a class="card" href="#${l.id}">
          <span class="lesson-num">${isDone(l.id) ? "✓" : i + 1}</span>
          <div><h3>${esc(l.title)}</h3><p>${esc(l.summary)}</p></div>
          <div class="right"><span>⏱ ${l.minutes} min</span>${q ? `<span class="score-badge">Quiz ${q.score}/${q.total}</span>` : ""}</div>
        </a>
      </li>`;
    }).join("");

    $main.innerHTML = `
      <div class="page-head"><div class="page-head-inner">
        <div class="crumbs"><a href="#home">Home</a> / ${esc(t.title)}</div>
        <h1>${esc(t.title)} track — ${esc(t.subtitle)}</h1>
        <p>${esc(t.description)}</p>
        <p class="muted" style="margin-top:8px">Aligned with: <strong>${esc(t.cert)}</strong> · ${t.lessons.length} lessons · ~${fmtHours(totalMinutes(t))}</p>
        ${progressRow(p, t.title + " progress")}
      </div></div>
      <div class="section" style="padding-top:28px">
        <div class="track-layout">
          <ol class="lesson-list">${items}</ol>
          <aside class="card side-card">
            <h3>Full-length course</h3>
            <p>Prefer one long video? This complete course covers the whole exam blueprint.</p>
            ${videoBlock(t.fullCourse)}
            <div style="margin-top:16px;display:flex;gap:8px;flex-wrap:wrap">
              <a class="btn btn-primary" href="#${(t.lessons.find((l) => !isDone(l.id)) || t.lessons[0]).id}">${p.done ? "Continue" : "Start"} lesson →</a>
              ${tid === "basic" ? `<a class="btn btn-ghost" href="#advanced">Advanced track</a>` : `<a class="btn btn-ghost" href="#basic">Basic track</a>`}
            </div>
          </aside>
        </div>
      </div>`;
  }

  function viewLesson(id) {
    const entry = LESSONS[id];
    if (!entry) return viewNotFound();
    const { lesson: l, track: t, index } = entry;
    const prev = t.lessons[index - 1];
    const next = t.lessons[index + 1] || (t.id === "basic" ? TRACKS.advanced.lessons[0] : null);
    const p = trackProgress(t.id);

    const nav = t.lessons.map((x, i) => `
      <li class="${isDone(x.id) ? "done" : ""}"><a href="#${x.id}" class="${x.id === id ? "current" : ""}" ${x.id === id ? 'aria-current="page"' : ""}>
        <span class="dot">${isDone(x.id) ? "✓" : ""}</span><span>${i + 1}. ${esc(x.title)}</span></a></li>`).join("");

    const tabs = l.videos.length > 1
      ? `<div class="video-tabs" role="tablist">${l.videos.map((v, i) => `<button class="video-tab" role="tab" type="button" data-idx="${i}" aria-selected="${i === 0}">Video ${i + 1}</button>`).join("")}</div>`
      : "";

    const quizHtml = l.quiz.map((q, qi) => `
      <fieldset class="q" data-q="${qi}">
        <legend>${qi + 1}. ${esc(q.q)}</legend>
        ${q.options.map((o, oi) => `<label class="opt"><input type="radio" name="q${qi}" value="${oi}" /> <span>${esc(o)}</span></label>`).join("")}
        <p class="explain" hidden></p>
      </fieldset>`).join("");

    const prevScore = state.quiz[id];

    $main.innerHTML = `
      <div class="lesson-layout">
        <aside class="card lesson-nav" aria-label="Lessons in this track">
          <h4>${esc(t.title)} track</h4>
          <ol>${nav}</ol>
          ${progressRow(p, t.title + " progress")}
        </aside>
        <article class="lesson-main">
          <header class="lesson-header">
            <div class="crumbs"><a href="#home">Home</a> / <a href="#${t.id}">${esc(t.title)}</a> / Lesson ${index + 1}</div>
            <h1>${esc(l.title)}</h1>
            <div class="meta">
              <span class="pill">${esc(t.title)}</span>
              <span>⏱ ${l.minutes} min</span>
              <span>▶ ${l.videos.length} video${l.videos.length > 1 ? "s" : ""}</span>
              <span>? ${l.quiz.length} questions</span>
              ${isDone(id) ? `<span class="pill" style="color:var(--good);background:var(--good-soft);border-color:transparent">✓ Completed</span>` : ""}
            </div>
          </header>

          <section class="card lesson-video" aria-label="Lesson video">
            ${tabs}
            <div id="videoSlot">${videoBlock(l.videos[0])}</div>
          </section>

          <div class="prose">${l.content}</div>

          <section class="card quiz" aria-labelledby="quizTitle">
            <h2 id="quizTitle">Check your understanding</h2>
            <p>Answer all ${l.quiz.length} questions. Score ${Math.ceil(l.quiz.length * PASS_RATIO)} or more to complete the lesson.${prevScore ? ` Your last score: <strong>${prevScore.score}/${prevScore.total}</strong>.` : ""}</p>
            <div id="quizResult"></div>
            <form id="quizForm">${quizHtml}
              <div class="quiz-actions">
                <button class="btn btn-primary" type="submit">Submit answers</button>
                <button class="btn btn-ghost" type="button" id="quizRetry" hidden>Try again</button>
              </div>
            </form>
          </section>

          <footer class="lesson-footer">
            <button class="btn ${isDone(id) ? "btn-good" : "btn-ghost"}" id="toggleDone" type="button">${isDone(id) ? "✓ Completed — mark as not done" : "Mark lesson as complete"}</button>
            <div class="pager">
              ${prev ? `<a class="btn btn-ghost" href="#${prev.id}">← ${esc(prev.title)}</a>` : ""}
              ${next ? `<a class="btn btn-primary" href="#${next.id}">${next.id === "a1" ? "Advanced track" : "Next"}: ${esc(next.title)} →</a>` : `<a class="btn btn-primary" href="#home">Finish 🎉</a>`}
            </div>
          </footer>
        </article>
      </div>`;

    // Video tabs
    $main.querySelectorAll(".video-tab").forEach((b) => b.addEventListener("click", () => {
      $main.querySelectorAll(".video-tab").forEach((x) => x.setAttribute("aria-selected", "false"));
      b.setAttribute("aria-selected", "true");
      document.getElementById("videoSlot").innerHTML = videoBlock(l.videos[+b.dataset.idx]);
    }));

    // Copy buttons on code blocks
    $main.querySelectorAll(".prose pre:not(.diagram)").forEach((pre) => {
      const btn = document.createElement("button");
      btn.className = "copy-btn"; btn.type = "button"; btn.textContent = "Copy";
      btn.addEventListener("click", async () => {
        try { await navigator.clipboard.writeText(pre.querySelector("code").innerText); btn.textContent = "Copied"; }
        catch (e) { btn.textContent = "Select & copy"; }
        setTimeout(() => (btn.textContent = "Copy"), 1500);
      });
      pre.appendChild(btn);
    });

    // Complete toggle
    document.getElementById("toggleDone").addEventListener("click", () => {
      setDone(id, !isDone(id));
      toast(isDone(id) ? "Lesson marked complete" : "Lesson marked not done");
      const y = window.scrollY; viewLesson(id); window.scrollTo(0, y);
    });

    // Quiz
    const form = document.getElementById("quizForm");
    const retry = document.getElementById("quizRetry");
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const answers = l.quiz.map((_, qi) => { const c = form.querySelector(`input[name="q${qi}"]:checked`); return c ? +c.value : null; });
      if (answers.some((a) => a === null)) { toast("Please answer every question"); return; }
      let score = 0;
      l.quiz.forEach((q, qi) => {
        const fs = form.querySelector(`[data-q="${qi}"]`);
        const ok = answers[qi] === q.answer;
        if (ok) score++;
        fs.querySelectorAll(".opt").forEach((opt, oi) => {
          opt.classList.toggle("correct", oi === q.answer);
          opt.classList.toggle("wrong", oi === answers[qi] && !ok);
          opt.querySelector("input").disabled = true;
        });
        const ex = fs.querySelector(".explain");
        ex.hidden = false;
        ex.innerHTML = `${ok ? "✅ Correct." : "❌ Not quite."} ${esc(q.explain)}`;
      });
      const total = l.quiz.length;
      const pass = score / total >= PASS_RATIO;
      state.quiz[id] = { score, total, at: Date.now() };
      store.save(state);
      const wasDone = isDone(id);
      if (pass && !wasDone) setDone(id, true);
      document.getElementById("quizResult").innerHTML =
        `<div class="quiz-result ${pass ? "pass" : "fail"}">${pass ? "🎉" : "📚"} You scored ${score}/${total}. ${pass ? (wasDone ? "Nice work!" : "Lesson completed!") : "Review the notes above and try again."}</div>`;
      form.querySelector('button[type="submit"]').hidden = true;
      retry.hidden = false;
      if (pass && !wasDone) {
        // refresh nav/progress state without losing quiz feedback
        const btn = document.getElementById("toggleDone");
        btn.className = "btn btn-good"; btn.textContent = "✓ Completed — mark as not done";
        refreshLessonNav(t, id);
      }
    });
    retry.addEventListener("click", () => { const y = window.scrollY; viewLesson(id); window.scrollTo(0, y); });
  }

  function refreshLessonNav(t, id) {
    $main.querySelectorAll(".lesson-nav li").forEach((li, i) => {
      const lid = t.lessons[i].id;
      li.classList.toggle("done", isDone(lid));
      li.querySelector(".dot").textContent = isDone(lid) ? "✓" : "";
    });
    const row = $main.querySelector(".lesson-nav .progress-row");
    if (row) row.outerHTML = progressRow(trackProgress(t.id), t.title + " progress");
  }

  // ---------- Search ----------
  const SEARCH_INDEX = Object.values(LESSONS).map(({ lesson, track, index }) => ({
    id: lesson.id, track, index, title: lesson.title, summary: lesson.summary,
    text: stripTags(lesson.content),
  }));

  function search(q) {
    const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
    if (!terms.length) return [];
    return SEARCH_INDEX.map((e) => {
      const title = e.title.toLowerCase(), sum = e.summary.toLowerCase(), text = e.text.toLowerCase();
      let score = 0;
      for (const term of terms) {
        const inAny = title.includes(term) || sum.includes(term) || text.includes(term);
        if (!inAny) return null; // AND semantics
        if (title.includes(term)) score += 10;
        if (sum.includes(term)) score += 4;
        score += Math.min(text.split(term).length - 1, 10);
      }
      return { e, score };
    }).filter(Boolean).sort((a, b) => b.score - a.score);
  }

  function snippet(text, terms) {
    const lower = text.toLowerCase();
    let pos = -1;
    for (const t of terms) { pos = lower.indexOf(t); if (pos >= 0) break; }
    const start = Math.max(0, pos - 70);
    let s = (start > 0 ? "…" : "") + text.slice(start, start + 220) + (start + 220 < text.length ? "…" : "");
    s = esc(s);
    const reEsc = (x) => x.replace(/[.*+?^$|()[\]{}\\]/g, "\\$&");
    terms.forEach((t) => { s = s.replace(new RegExp("(" + reEsc(esc(t)) + ")", "gi"), "<mark>$1</mark>"); });
    return s;
  }

  function viewSearch(q) {
    const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
    const res = search(q);
    $main.innerHTML = `
      <div class="page-head"><div class="page-head-inner">
        <div class="crumbs"><a href="#home">Home</a> / Search</div>
        <h1>${q ? `Results for “${esc(q)}”` : "Search"}</h1>
        <p>${q ? `${res.length} lesson${res.length === 1 ? "" : "s"} found` : "Type in the search box above — try “NAT gateway”, “Spot”, or “KMS”."}</p>
      </div></div>
      <div class="section" style="padding-top:28px">
        ${res.length ? `<ul class="results">${res.map(({ e }) => `
          <li><a class="card" href="#${e.id}">
            <span class="pill">${esc(e.track.title)} · Lesson ${e.index + 1}</span>
            <h3>${esc(e.title)}</h3>
            <p>${snippet(e.text, terms)}</p>
          </a></li>`).join("")}</ul>`
        : q ? `<div class="empty">No lessons match. Try a broader term.</div>` : ""}
      </div>`;
  }

  function viewNotFound() {
    $main.innerHTML = `<div class="section empty"><h1>Page not found</h1><p><a href="#home">Back to home</a></p></div>`;
  }

  // ---------- Router ----------
  // Views are plain hash names: #home, #basic, #advanced, #b1…#a9, #search
  function route() {
    const h = location.hash.replace(/^#/, "");
    let activeTrack = null, sub = null;
    const isSearch = h === "search";

    if (!h || h === "home") viewHome();
    else if (TRACKS[h]) { viewTrack(h); activeTrack = h; sub = `${TRACKS[h].title} track`; }
    else if (LESSONS[h]) { viewLesson(h); activeTrack = LESSONS[h].track.id; sub = LESSONS[h].lesson.title; }
    else if (isSearch) { viewSearch(input.value.trim()); sub = "Search"; }
    else viewNotFound();

    document.querySelectorAll("[data-nav]").forEach((a) => a.classList.toggle("active", a.dataset.nav === activeTrack));
    if (!isSearch) { window.scrollTo(0, 0); input.value = ""; }
    document.title = sub ? `${sub} · CloudPath AWS Training` : "CloudPath AWS Training";
  }
  window.addEventListener("hashchange", route);

  // ---------- Search box ----------
  const input = document.getElementById("searchInput");
  let debounce;
  input.addEventListener("input", () => {
    clearTimeout(debounce);
    debounce = setTimeout(() => {
      if (location.hash === "#search") viewSearch(input.value.trim());
      else location.hash = "search";
    }, 150);
  });
  document.querySelector(".skip").addEventListener("click", (e) => { e.preventDefault(); $main.focus(); });
  document.getElementById("searchForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const first = $main.querySelector(".results a");
    if (first) location.hash = first.getAttribute("href");
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "/" && !/input|textarea/i.test(document.activeElement.tagName)) { e.preventDefault(); input.focus(); input.select(); }
    if (e.key === "Escape" && document.activeElement === input) { input.value = ""; input.blur(); }
  });

  // ---------- Theme ----------
  const root = document.documentElement;
  document.getElementById("themeToggle").addEventListener("click", () => {
    const current = root.getAttribute("data-theme") || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    const nextTheme = current === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", nextTheme);
    try { localStorage.setItem("cloudpath:theme", nextTheme); } catch (e) {}
  });

  // ---------- Reset ----------
  // Two-step confirm in the page itself (no confirm() dialogs)
  const resetBtn = document.getElementById("resetProgress");
  let resetArmed = null;
  resetBtn.addEventListener("click", () => {
    if (!resetArmed) {
      resetBtn.textContent = "Click again to erase all progress and quiz scores";
      resetArmed = setTimeout(() => { resetArmed = null; resetBtn.textContent = "Reset my progress"; }, 4000);
      return;
    }
    clearTimeout(resetArmed); resetArmed = null;
    resetBtn.textContent = "Reset my progress";
    state = { done: {}, quiz: {} };
    store.save(state);
    toast("Progress reset");
    route();
  });

  route();
})();
