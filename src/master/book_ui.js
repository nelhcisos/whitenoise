  // ---------- The book: it flies in the air, settles and opens ----------
  // The contents are the book's chapters (bookmarks of their own colour, as in the paper book); each chapter holds
  // its sections (the scrolls of before), sorted by page. A section has no teacher: text, pictures, questions.
  // Wrong answers wait in the chapter's drill; each chapter has a test of 20 random questions.
  const BK_CH = [
    { key: "Часть I · Основы", num: "I", title: "Теория", sub: "история, строение сустава, положение челюсти, окклюзия", color: "#ec8fa6" },
    { key: "Часть II · Практика", num: "II", title: "Практика", sub: "что и как записывает кондилограф", color: "#79b6e6" },
    { key: "Часть III · Диагностика", num: "III", title: "Диагностика", sub: "кривые, функции, разболтанность, боковые сдвиги", color: "#f3c847" },
    { key: "Часть IV · Клинические случаи", num: "IV", title: "Клинические случаи", sub: "четыре пациента: от диагноза до результата", color: "#3daa94" },
    { key: "Приложение · Словарь", num: "", title: "Приложение: словарь", sub: "термины кондилографии", color: "#c99288" },
  ];
  const BK_TEST = 20;
  const bkFirstPage = ch => { const m = /страниц\S*\s+(\d+)/.exec(ch.pages || ""); return m ? Number(m[1]) : 999; };
  const bkSecs = key => mKs("condylography").filter(k => MASTER_CHAPTERS[k].part === key)
    .sort((a, b) => bkFirstPage(MASTER_CHAPTERS[a]) - bkFirstPage(MASTER_CHAPTERS[b]) || a - b);
  const bkChOf = key => BK_CH.find(c => c.key === key) || BK_CH[0];
  function bkSecOf(k) {
    const ch = bkChOf(MASTER_CHAPTERS[k].part);
    return { ch, n: bkSecs(ch.key).indexOf(k) + 1 };
  }
  // every question keeps its place in the book ("chapter:step"), so a wrong answer can wait for the drill
  const bkKeyOf = new Map();
  MASTER_CHAPTERS.forEach((ch, k) => ch.steps.forEach((st, i) => { if (st.s === undefined) bkKeyOf.set(st, `${k}:${i}`); }));
  const bkStepOf = key => { const [k, i] = key.split(":").map(Number); return MASTER_CHAPTERS[k] && MASTER_CHAPTERS[k].steps[i]; };
  const bkWrongKeys = key => mSave.wrongs.filter(w => { const k = Number(w.split(":")[0]); return MASTER_CHAPTERS[k] && MASTER_CHAPTERS[k].part === key && bkStepOf(w); });
  const bkPool = key => bkSecs(key).flatMap(k => MASTER_CHAPTERS[k].steps.filter(st => st.s === undefined && !mOpt(st)));

  // the first scrolls spoke in the master's voice: in the book those lines go or lose the address
  const BK_FIX = {
    "Свиток первый. Слушай внимательно: история — это фундамент.": "Начнём с истории: на ней стоит всё остальное.",
    "Свиток второй — про гнатологию. Великая школа, великая мечта и её крах.": "Гнатология: великая школа, великая мечта и её крах.",
    "Свиток третий — самый важный для практики. Где должна стоять нижняя челюсть?": "Самый важный раздел для практики: где должна стоять нижняя челюсть?",
    "Свиток четвёртый. Что такое неправильный прикус — и при чём тут сустав.": "Что такое неправильный прикус — и при чём тут сустав.",
    "Свиток пятый. Сравним человека с обезьяной. Не обижайся — это наука.": "Сравним человека с обезьяной.",
    "Свиток шестой. Как прикус человека сам ставит себе ловушку.": "Как прикус человека сам ставит себе ловушку.",
    "Свиток седьмой — про опору. Без неё сустав страдает.": "Опора: без неё сустав страдает.",
  };
  function bkClean(steps) {
    return steps.flatMap(st => {
      if (st.s === undefined) return [st];
      if (/^(Теперь )?[Пп]роверим\b/.test(st.s)) return st.sec ? [{ ...st, s: st.sec }] : [];
      return BK_FIX[st.s] ? [{ ...st, s: BK_FIX[st.s] }] : [st];
    });
  }

  // ----- the layer over the temple -----
  const bk = document.createElement("div");
  bk.className = "bk"; bk.id = "bk"; bk.hidden = true;
  bk.innerHTML = `
    <div class="bk-air" aria-hidden="true">${'<i class="bk-cloud"></i>'.repeat(5)}${'<i class="bk-dot"></i>'.repeat(9)}</div>
    <div class="bk-scene" id="bkScene" role="button" tabindex="0" aria-label="Открыть книгу">
      <div class="bk-flyer" id="bkFlyer">
        <div class="bk-book" id="bkBook">
          <div class="bk-block"><div class="bk-inner">
            <b>Содержание</b>${BK_CH.map(c => `<span style="--c:${c.color}"><em>${c.num || "·"}</em>${c.title}</span>`).join("")}
          </div></div>
          <div class="bk-ribbons">${BK_CH.map(c => `<i style="--c:${c.color}"></i>`).join("")}</div>
          <div class="bk-cover" id="bkCover">
            <div class="bk-cover-in">
              <small>С. Сато</small>
              <b>Кондило&shy;графия</b>
              <span>диагностика функции челюсти</span>
              <svg viewBox="0 0 120 70" aria-hidden="true"><path d="M8 14 C 30 14 40 30 52 44 S 90 62 112 60" fill="none" stroke="#e9559a" stroke-width="3.2" stroke-linecap="round"/><path d="M8 14 C 34 16 46 34 60 48 S 96 58 112 54" fill="none" stroke="#1f4b66" stroke-width="2" stroke-dasharray="4 4" stroke-linecap="round"/><circle cx="8" cy="14" r="5" fill="#f2866f" stroke="#1f4b66" stroke-width="2"/></svg>
            </div>
            <div class="bk-cover-back"></div>
          </div>
        </div>
      </div>
      <p class="bk-tap" id="bkTap">нажми на книгу</p>
    </div>
    <div class="bk-view" id="bkView" hidden>
      <div class="bk-paper" id="bkPaper">
        <div class="bk-tabs" id="bkTabs"></div>
      </div>
    </div>`;
  document.getElementById("s12").append(bk);
  const bkEl = id => bk.querySelector("#" + id);
  let bkSeen = false, bkCur = null, bkBusy = false;
  try { bkSeen = sessionStorage.getItem("ortho-bk-seen") === "1"; } catch (e) { /* ignore */ }

  function bkHide() { bk.hidden = true; }
  function bkStart() {
    ms = null;
    mLeaveLesson();
    mEl.stage.classList.add("bookmode", "solo");
    if (!mSave.met) { mSave.met = true; mStore(); }
    bk.hidden = false;
    if (bkSeen || mCalm) return bkToc(true);
    bkSeen = true;
    try { sessionStorage.setItem("ortho-bk-seen", "1"); } catch (e) { /* ignore */ }
    bkIntro();
  }
  function bkMenu() {
    mEl.stage.classList.add("bookmode", "solo");
    bk.hidden = false;
    bkEl("bkScene").hidden = true;
    return bkCur ? bkOpenChapter(bkCur, true) : bkToc(true);
  }

  // ----- the intro: the book flies, settles, opens, and we zoom into the contents -----
  function bkIntro() {
    const scene = bkEl("bkScene"), flyer = bkEl("bkFlyer"), cover = bkEl("bkCover");
    bkEl("bkView").hidden = true;
    scene.hidden = false;
    flyer.className = "bk-flyer flying";
    cover.style.transform = "";
    bkBusy = true;
    let landed = false;
    const land = () => {
      if (landed) return;
      landed = true;
      clearTimeout(auto);
      const from = getComputedStyle(flyer).transform;
      flyer.className = "bk-flyer";
      bkEl("bkTap").classList.add("gone");
      mSfx("click");
      flyer.animate([{ transform: from === "none" ? "none" : from }, { transform: "translate(0, 10vh) rotate(-3deg) scale(1.16)", offset: 0.75 }, { transform: "translate(0, 8vh) rotate(0deg) scale(1.2)" }],
        { duration: 1000, easing: "cubic-bezier(.3, .7, .3, 1)", fill: "forwards" });
      setTimeout(() => {
        mSfx("ding");
        cover.animate([{ transform: "rotateY(0deg)" }, { transform: "rotateY(-172deg)" }], { duration: 900, easing: "cubic-bezier(.5, 0, .2, 1)", fill: "forwards" });
      }, 1250);
      setTimeout(() => {
        const v = bkEl("bkView");
        flyer.animate([{ transform: "translate(0, 8vh) scale(1.2)", opacity: 1 }, { transform: "translate(0, 0) scale(4.2)", opacity: 0 }],
          { duration: 650, easing: "cubic-bezier(.6, 0, .4, 1)", fill: "forwards" });
        bkToc(true);
        v.animate([{ opacity: 0, transform: "scale(.82)" }, { opacity: 1, transform: "scale(1)" }], { duration: 650, delay: 200, easing: "cubic-bezier(.2, .8, .2, 1)", fill: "backwards" })
          .onfinish = () => { scene.hidden = true; bkBusy = false; };
      }, 2300);
    };
    const auto = setTimeout(land, 2800);
    scene.onclick = land;
    scene.onkeydown = e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); land(); } };
    scene.focus({ preventScroll: true });
  }

  // ----- pages: the contents and a chapter -----
  function bkNode(tag, cls, text) { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  function bkRow(cls, onClick, ...kids) {
    const b = bkNode("button", cls); b.type = "button"; b.append(...kids);
    b.addEventListener("click", e => { e.stopPropagation(); if (bkBusy) return; mSfx("click"); onClick(e); });
    return b;
  }
  // swap the page: the new one opens as a circle from where you tapped (a zoom into the chapter)
  function bkPage(build, instant, from) {
    const paper = bkEl("bkPaper"), old = paper.querySelector(".bk-sheet:not(.out)");
    const sheet = bkNode("div", "bk-sheet");
    build(sheet);
    paper.insertBefore(sheet, bkEl("bkTabs"));
    bkTabs();
    bkEl("bkView").hidden = false;
    bkEl("bkScene").hidden = true;
    if (!old) return;
    if (instant || mCalm || !sheet.animate) { old.remove(); return; }
    old.classList.add("out");
    const r = paper.getBoundingClientRect();
    const x = from ? from.x - r.left : r.width / 2, y = from ? from.y - r.top : r.height / 2;
    bkBusy = true;
    sheet.animate([{ clipPath: `circle(0px at ${x}px ${y}px)` }, { clipPath: `circle(${Math.hypot(r.width, r.height)}px at ${x}px ${y}px)` }],
      { duration: 520, easing: "cubic-bezier(.5, 0, .2, 1)" }).onfinish = () => { old.remove(); bkBusy = false; };
    old.animate([{ transform: "scale(1)" }, { transform: "scale(1.06)", filter: "blur(1px)" }], { duration: 520, fill: "forwards" });
  }
  const bkAt = e => (e && e.clientX ? { x: e.clientX, y: e.clientY } : null);
  function bkTabs() {
    const tabs = bkEl("bkTabs");
    tabs.replaceChildren(...BK_CH.map((c, i) => {
      const t = bkRow("bk-tab" + (bkCur === c.key ? " on" : ""), e => bkOpenChapter(c.key, false, bkAt(e)), bkNode("span", null, c.num || "А"));
      t.style.setProperty("--c", c.color); t.style.setProperty("--d", `${-i * 0.7}s`);
      t.setAttribute("aria-label", c.num ? `Глава ${c.num}: ${c.title}` : c.title);
      return t;
    }));
  }
  function bkToc(instant, from) {
    bkCur = null;
    bkPage(sheet => {
      const head = bkNode("header", "bk-head");
      head.append(bkNode("small", null, "по книге С. Сато"), bkNode("h1", null, "Кондилография"), bkNode("p", null, "диагностика функции челюсти"));
      const h2 = bkNode("h2", "bk-h", "Содержание");
      const list = bkNode("div", "bk-list");
      BK_CH.forEach((c, i) => {
        const ks = bkSecs(c.key), done = ks.filter(k => mSave.done[k]).length, wr = bkWrongKeys(c.key).length;
        const bar = bkNode("i", "bk-bar"); bar.style.setProperty("--p", `${ks.length ? (100 * done) / ks.length : 0}%`);
        const meta = bkNode("small", null, `${done} из ${ks.length} разделов${wr ? ` · ошибок: ${wr}` : ""}`);
        const txt = bkNode("span", "bk-ct"); txt.append(bkNode("b", null, c.title), bkNode("em", null, c.sub), meta, bar);
        const row = bkRow("bk-ch", e => bkOpenChapter(c.key, false, bkAt(e)), bkNode("span", "bk-num", c.num || "А"), txt, bkNode("span", "bk-go", "›"));
        row.style.setProperty("--c", c.color); row.style.setProperty("--d", `${i * 0.08}s`);
        list.append(row);
      });
      const more = bkNode("div", "bk-more");
      const exam = bkRow("bk-link", () => { bkHide(); mStartExam(); }, bkNode("b", null, "Итоговый экзамен"),
        bkNode("small", null, mSave.exam ? `лучший результат: ${mSave.exam} из ${M_EXAM}` : `${M_EXAM} вопросов из всей книги, нужно ${M_PASS}`));
      const gl = bkRow("bk-link", () => { bkHide(); mGlossary(); }, bkNode("b", null, "Словарь терминов"), bkNode("small", null, `${mGloss().length} понятий`));
      more.append(exam);
      if (mSave.passed) more.append(bkRow("bk-link", () => { bkHide(); mCertificate(); }, bkNode("b", null, "Сертификат"), bkNode("small", null, "ты сдал экзамен")));
      more.append(gl);
      const snd = bkRow("bk-small", () => { mSave.sound = !mSave.sound; mStore(); snd.textContent = `Звук: ${mSave.sound ? "вкл" : "выкл"}`; }, `Звук: ${mSave.sound ? "вкл" : "выкл"}`);
      const reset = bkRow("bk-small", () => {
        if (!reset.dataset.sure) { reset.dataset.sure = "1"; reset.textContent = "Точно? Нажми ещё раз"; return; }
        try { localStorage.removeItem(M_KEY); sessionStorage.setItem("ortho-reopen", "1"); } catch (e) { /* ignore */ }
        location.reload();
      }, "Начать заново");
      const foot = bkNode("div", "bk-foot"); foot.append(snd, reset);
      sheet.append(head, h2, list, more, foot);
    }, instant, from);
  }
  function bkOpenChapter(key, instant, from) {
    const c = bkChOf(key), ks = bkSecs(key), next = ks.find(k => !mSave.done[k]);
    bkCur = key;
    bkPage(sheet => {
      sheet.style.setProperty("--c", c.color);
      const head = bkNode("header", "bk-chead");
      const back = bkRow("bk-back", e => bkToc(false, bkAt(e)), "‹ Содержание");
      head.append(back, bkNode("small", null, c.num ? `Глава ${c.num}` : "Приложение"), bkNode("h1", null, c.title), bkNode("p", null, c.sub));
      const list = bkNode("ol", "bk-secs");
      ks.forEach((k, i) => {
        const ch = MASTER_CHAPTERS[k];
        const txt = bkNode("span", "bk-st"); txt.append(bkNode("b", null, ch.title), bkNode("em", null, ch.sub || ""), bkNode("small", null, (ch.pages || "").replace(/^.*по страниц\S*/, "стр.")));
        const row = bkRow("bk-sec" + (k === next ? " next" : "") + (mSave.done[k] ? " done" : ""), () => mStartChapter(k),
          bkNode("span", "bk-n", String(i + 1)), txt, mStars(mSave.stars[k]));
        row.style.setProperty("--d", `${i * 0.05}s`);
        const li = bkNode("li"); li.append(row); list.append(li);
      });
      const wr = bkWrongKeys(key).length, best = mSave.chTests[key];
      const drill = bkRow("bk-card" + (wr ? "" : " empty"), () => (wr ? bkDrill(key) : null),
        bkNode("b", null, "Отработка ошибок"), bkNode("small", null, wr ? `вопросов, где ты ошибся: ${wr}` : "ошибок пока нет"));
      if (wr) drill.append(bkNode("span", "bk-badge", String(wr)));
      const n = Math.min(BK_TEST, bkPool(key).length);
      const test = bkRow("bk-card test", () => bkChapterTest(key), bkNode("b", null, "Тест главы"),
        bkNode("small", null, `${n} случайных вопросов по всей главе${best != null ? ` · лучший: ${best} из ${n}` : ""}`));
      const cards = bkNode("div", "bk-cards"); cards.append(drill, test);
      sheet.append(head, list, cards);
    }, instant, from);
  }

  // ----- after a section, a drill, a chapter test -----
  const BK_WORDS = ["Перечитай раздел ещё раз.", "Начало есть. Перечитай раздел.", "Хорошо. Почти без ошибок.", "Безупречно."];
  const bkStarsOf = (right, total) => { const p = total ? right / total : 1; return p >= 0.9 ? 3 : p >= 0.7 ? 2 : p >= 0.4 ? 1 : 0; };
  function bkSectionDone() {
    const k = ms.k, right = ms.right, total = ms.total, wrong = ms.wrong.length, stars = bkStarsOf(right, total);
    mSave.stars[k] = Math.max(mSave.stars[k], stars);
    mSave.done[k] = true;
    mStore();
    const sec = bkSecOf(k), ks = bkSecs(sec.ch.key), nk = ks[ks.indexOf(k) + 1];
    bkCur = sec.ch.key;
    mResults({
      title: `Раздел ${sec.n} пройден`, stars, score: `С первого раза: ${right} из ${total}`,
      line: BK_WORDS[stars] + (wrong ? ` Ошибки (${wrong}) ждут в отработке главы.` : ""),
      buttons: [
        nk !== undefined ? ["Следующий раздел", () => mStartChapter(nk), "main"] : ["Тест главы", () => bkChapterTest(sec.ch.key), "main"],
        ["Пройти ещё раз", () => mStartChapter(k)],
        ["К разделам главы", () => bkMenu()],
      ],
    });
    if (stars === 3) mSfx("star");
  }
  function bkRunQs(qs, mode, title, kicker, key, onDone) {
    const c = bkChOf(key);
    bkCur = key;
    bkHide();
    mEl.stage.style.setProperty("--acc", c.color);
    mRun(qs, { mode, title, onDone });
    mTitleCard(kicker, c.num ? `Глава ${c.num}. ${c.title}` : c.title, `${qs.length} вопросов`);
  }
  function bkChapterTest(key) {
    const c = bkChOf(key), qs = mShuffle(bkPool(key)).slice(0, BK_TEST);
    bkRunQs(qs, "chtest", `Тест главы ${c.num || ""}`.trim(), "Тест главы", key, () => {
      const right = ms.right, total = ms.total, stars = bkStarsOf(right, total);
      mSave.chTests[key] = Math.max(mSave.chTests[key] || 0, right);
      mStore();
      const wr = bkWrongKeys(key).length;
      mResults({
        title: `Тест главы ${c.num || ""}`.trim(), stars, score: `Верно: ${right} из ${total}`,
        line: stars === 3 ? "Глава твоя." : stars >= 2 ? "Хорошо. Ошибки — в отработку." : "Стоит перечитать главу и пройти отработку.",
        buttons: [
          ["Пройти тест ещё раз", () => bkChapterTest(key), "main"],
          ...(wr ? [[`Отработка ошибок · ${wr}`, () => bkDrill(key)]] : []),
          ["К разделам главы", () => bkMenu()],
        ],
      });
      if (stars === 3) mSfx("star");
    });
  }
  function bkDrill(key) {
    const qs = mShuffle(bkWrongKeys(key).map(bkStepOf));
    if (!qs.length) return bkMenu();
    bkRunQs(qs, "drill", "Отработка ошибок", "Отработка ошибок", key, () => {
      const right = ms.right, total = ms.total, left = bkWrongKeys(key).length;
      mResults({
        title: "Отработка ошибок", stars: null, score: `Исправлено: ${right} из ${total}`,
        line: left ? `Осталось вопросов: ${left}. Они подождут.` : "Все ошибки исправлены.",
        buttons: [...(left ? [[`Ещё раз · ${left}`, () => bkDrill(key), "main"]] : []), ["К разделам главы", () => bkMenu(), left ? "" : "main"]],
      });
    });
  }
  // after each answer: a wrong one waits in the chapter's drill (and leaves it once answered right there);
  // a good streak sometimes earns a meme, and the optional six-pair task always does (nobody says so)
  function bkOnAnswer(st, ok) {
    const key = bkKeyOf.get(st);
    if (key && ms && ms.mode !== "exam") {
      const i = mSave.wrongs.indexOf(key);
      if (!ok && !mOpt(st) && i < 0) mSave.wrongs.push(key);
      if (ok && ms.mode === "drill" && i >= 0) mSave.wrongs.splice(i, 1);
      mStore();
    }
    if (!ok || !ms) return false;
    if (mOpt(st)) { ms.lastMeme = ms.i; return true; }
    if ((ms.streak || 0) >= 2 && Math.random() < 0.3 && (ms.lastMeme == null || ms.i - ms.lastMeme >= 6)) { ms.lastMeme = ms.i; return true; }
    return false;
  }
  // more meme frames: figures of the book with captions about student life
  M_MEMES.push(
    { id: "f52_8", cap: "Я и моя самооценка за время учёбы" },
    { id: "f18_15", cap: "Стадии моего понимания кондилографии" },
    { id: "f59_18", cap: "Когда пытаешься уйти от вопроса преподавателя" },
    { id: "f97_4", cap: "Насколько я выдвигаюсь вперёд, когда знаю ответ" },
    { id: "f72_7", cap: "a — я отвечаю сам · b — мне подсказывают" },
  );
  window.__book = { toc: () => bkToc(true), chapter: key => bkOpenChapter(key, true), secs: bkSecs, ch: BK_CH, busy: () => bkBusy };
