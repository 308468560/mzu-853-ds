/* =========================================================
 * 853 数据结构 · 考纲教学与真题库
 * ========================================================= */
(function () {
  "use strict";

  const BANK = window.BANK;
  const app = document.getElementById("app");
  const tabsEl = document.getElementById("tabs");

  /* ---------- helpers ---------- */
  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }
  // 只允许 <b> 和 </b> 标签，其余 HTML 特殊字符一律转义
  function sanitizeTrustedHtml(s) {
    return String(s == null ? "" : s)
      .split(/(<\/?b>)/)
      .map(part => {
        if (part === "<b>" || part === "</b>") return part;
        return part.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
      })
      .join("");
  }
  function el(tag, cls, html) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }
  const typeBadge = {
    "选择题": "type-选择题", "解答题": "type-解答题",
    "算法设计题": "type-算法设计题", "综合题": "type-综合题",
    "程序设计题": "type-算法设计题", "填空题": "type-选择题",
    "名词解释": "type-解答题", "问答题": "type-解答题",
    "简答题": "type-解答题", "分析题": "type-综合题",
    "计算题": "type-解答题", "应用题": "type-解答题",
  };
  function badge(text, cls, title) {
    return `<span class="badge ${cls}"${title ? ` title="${esc(title)}"` : ""}>${esc(text)}</span>`;
  }
  const schoolBadge = {
    "中央民族大学": "school-mzu",
    "贵州大学": "school-gzu",
    "湖南大学": "school-hnu",
  };
  function schoolBadgeHtml(s) {
    const short = s === "中央民族大学" ? "民大" : (s === "贵州大学" ? "贵大" : (s === "湖南大学" ? "湖大" : s));
    return badge(short, schoolBadge[s] || "", s);
  }
  function typeBadgeHtml(t) { return badge(t, typeBadge[t] || ""); }

  /* ---------- question card ---------- */
  /* 选择题点击作答：选中即判分，答对标绿、答错标红并提示正确答案 */
  function wireChoice(card, q) {
    if (!q.options || !q.answer || !/^[A-D]$/.test(String(q.answer).trim())) return;
    const opts = card.querySelectorAll(".qopt");
    if (!opts.length) return;
    const ans = String(q.answer).trim();
    let picked = null;
    const fb = card.querySelector(".qfeedback");
    opts.forEach(o => o.addEventListener("click", () => {
      const k = o.dataset.k;
      if (picked === k) return;
      picked = k;
      const ok = k === ans;
      opts.forEach(x => x.classList.remove("picked", "correct", "wrong"));
      o.classList.add("picked", ok ? "correct" : "wrong");
      if (!ok) {
        const r = card.querySelector(`.qopt[data-k="${ans}"]`);
        if (r) r.classList.add("correct");
      }
      if (fb) {
        fb.textContent = ok ? "✔ 回答正确" : `✘ 回答错误，正确答案是 ${ans}`;
        fb.className = "qfeedback " + (ok ? "ok" : "bad");
      }
    }));
  }

  /* 代码型答案：识别 + 轻量 C 语法高亮（无外部依赖） */
  function looksCode(s) {
    return /\n/.test(s) && /\{\s*$|;\s*$|\b(void|int|char|struct|typedef|return|malloc|free)\b/.test(s);
  }
  function hlC(src) {
    let h = esc(src)
      .replace(/(\/\*[\s\S]*?\*\/)/g, "\x01C$1\x02")           /* 注释占位防误染 */
      .replace(/(&quot;[\s\S]*?&quot;)/g, "\x01S$1\x02")
      .replace(/\b(\d+)\b/g, "\x01N$1\x02")
      .replace(/\b(void|int|char|float|double|long|short|unsigned|signed|struct|typedef|return|if|else|for|while|do|switch|case|break|continue|sizeof|const|static|NULL)\b/g, "\x01K$1\x02");
    return h
      .replace(/\x01C/g, '<span class="tok-c">').replace(/\x01S/g, '<span class="tok-s">')
      .replace(/\x01N/g, '<span class="tok-n">').replace(/\x01K/g, '<span class="tok-k">')
      .replace(/\x02/g, "</span>");
  }
  /* 答案框：代码型答案用 pre 展示（保留缩进换行），否则普通文本 */
  function answerBody(s) {
    return looksCode(s)
      ? `<pre class="code-block">${hlC(String(s))}</pre>`
      : esc(s == null ? "（暂无答案）" : s);
  }

  function questionCard(q) {
    const card = el("div", "qcard");
    let html = `<div class="qmeta">
      ${schoolBadgeHtml(q.school || "中央民族大学")}
      ${badge(q.year + "年", "year")}
      ${typeBadgeHtml(q.type)}
      ${q.score != null ? `<span class="score">${esc(q.score)} 分</span>` : ""}
      ${q.recall ? badge("回忆版", "recall", "题面可能不完整") : ""}
    </div>
    <div class="qstem">${esc(q.stem)}</div>`;

    if (q.options) {
      html += `<div class="qopts">` +
        Object.entries(q.options).map(([k, v]) =>
          `<div class="qopt" data-k="${k}"><span class="l">${esc(k)}.</span><span>${esc(v)}</span></div>`
        ).join("") + `</div>`;
    }
    html += `<div class="qfeedback"></div><button class="reveal-btn">查看答案 / 解析</button>
      <div class="answer-box">
        <div class="al">参考答案</div>
        <div class="ab">${answerBody(q.answer)}</div>
        ${q.analysis ? `<div class="an"><span class="lab">解析</span>${esc(q.analysis)}</div>` : ""}
      </div>`;
    if (q.note) html += `<div class="qnote">${esc(q.note)}</div>`;

    card.innerHTML = html;
    wireChoice(card, q);
    const btn = card.querySelector(".reveal-btn");
    const box = card.querySelector(".answer-box");
    btn.addEventListener("click", () => {
      const open = box.classList.toggle("open");
      btn.textContent = open ? "收起答案 / 解析" : "查看答案 / 解析";
      if (q.options && q.answer && /^[A-D]$/.test(String(q.answer))) {
        card.querySelectorAll(".qopt").forEach(o =>
          o.classList.toggle("correct", open && o.dataset.k === q.answer));
      }
    });
    return card;
  }

  /* ---------- example card ---------- */
  function exampleCard(x) {
    const card = el("div", "qcard");
    card.innerHTML = `<div class="qmeta">
        ${badge("例题", "year")}
        ${typeBadgeHtml(x.type)}
      </div>
      <div class="qstem">${esc(x.stem)}</div>
      <button class="reveal-btn">查看解法</button>
      <div class="answer-box">
        <div class="al">解法</div>
        <div class="ab">${x.solution ? answerBody(x.solution) : "（资料上解法依赖图示，此处省略）"}</div>
      </div>`;
    const btn = card.querySelector(".reveal-btn");
    const box = card.querySelector(".answer-box");
    btn.addEventListener("click", () => {
      const open = box.classList.toggle("open");
      btn.textContent = open ? "收起解法" : "查看解法";
    });
    return card;
  }

  /* ---------- mock card (押题) ---------- */
  function mockCard(q) {
    const card = el("div", "qcard mock");
    let html = `<div class="qmeta">
      ${badge("押题", "mock-badge", "依据 2018-2023 真题风格预测")}
      ${typeBadgeHtml(q.type)}
    </div>
    <div class="qstem">${esc(q.stem)}</div>`;
    if (q.options) {
      html += `<div class="qopts">` +
        Object.entries(q.options).map(([k, v]) =>
          `<div class="qopt" data-k="${k}"><span class="l">${esc(k)}.</span><span>${esc(v)}</span></div>`
        ).join("") + `</div>`;
    }
    html += `<div class="qfeedback"></div><button class="reveal-btn">查看答案 / 解析</button>
      <div class="answer-box">
        <div class="al">参考答案</div>
        <div class="ab">${answerBody(q.answer)}</div>
        ${q.analysis ? `<div class="an"><span class="lab">解析</span>${esc(q.analysis)}</div>` : ""}
      </div>`;
    card.innerHTML = html;
    wireChoice(card, q);
    const btn = card.querySelector(".reveal-btn");
    const box = card.querySelector(".answer-box");
    btn.addEventListener("click", () => {
      const open = box.classList.toggle("open");
      btn.textContent = open ? "收起答案 / 解析" : "查看答案 / 解析";
      if (q.options && q.answer && /^[A-D]$/.test(String(q.answer))) {
        card.querySelectorAll(".qopt").forEach(o =>
          o.classList.toggle("correct", open && o.dataset.k === q.answer));
      }
    });
    return card;
  }

  /* ---------- blocks renderer (teaching) ---------- */
  function renderBlocks(blocks) {
    const frag = document.createDocumentFragment();
    blocks.forEach(b => {
      const wrapEl = el("div", "bk");
      if (b.h) wrapEl.appendChild(el("div", "bk-h", esc(b.h)));
      switch (b.k) {
        case "text":
          wrapEl.appendChild(el("p", null, sanitizeTrustedHtml(b.p)));
          break;
        case "points":
          wrapEl.appendChild(el("ul", null,
            (b.items || []).map(i => `<li>${sanitizeTrustedHtml(i)}</li>`).join("")));
          break;
        case "formula":
          wrapEl.appendChild(el("div", "formula-list",
            (b.items || []).map(f =>
              `<div class="formula-item"><span class="fn">${esc(f.n)}</span><span class="fe">${esc(f.e)}</span></div>`
            ).join("")));
          break;
        case "code": {
          if (b.title) wrapEl.appendChild(el("div", "code-title", esc(b.title)));
          wrapEl.appendChild(el("pre", "code-block", hlC(b.body)));
          break;
        }
        case "table": {
          wrapEl.appendChild(el("table", "data",
            `<thead><tr>${b.headers.map(h => `<th>${esc(h)}</th>`).join("")}</tr></thead>
             <tbody>${b.rows.map(r => `<tr>${r.map(c => `<td>${esc(c)}</td>`).join("")}</tr>`).join("")}</tbody>`));
          break;
        }
        case "callout":
          wrapEl.appendChild(el("div", `callout ${b.type || "tip"}`,
            `<span class="ct">${b.type === "warn" ? "注意" : "点拨"}</span>${sanitizeTrustedHtml(b.p)}`));
          break;
      }
      frag.appendChild(wrapEl);
    });
    return frag;
  }

  function toggleSection(title, contentNode, openDefault) {
    const btn = el("button", "subsection-toggle" + (openDefault ? " open" : ""),
      `${esc(title)} <span class="arrow">▶</span>`);
    const body = el("div", "subsection-body" + (openDefault ? " open" : ""));
    body.appendChild(contentNode);
    btn.addEventListener("click", () => {
      btn.classList.toggle("open");
      body.classList.toggle("open");
    });
    return { btn, body };
  }

  /* =========================================================
   * VIEW: overview
   * ========================================================= */
  function renderOverview() {
    const m = BANK.meta;
    const frag = document.createDocumentFragment();

    const hero = el("div", "hero");
    hero.innerHTML = `
      <h2>${esc(m.subject)}</h2>
      <p class="desc">硕士研究生入学考试初试科目 · 考纲教学 + 历年真题分类</p>
      <div class="facts">
        <div class="fact"><div class="v">${m.full_score}</div><div class="l">试卷满分</div></div>
        <div class="fact"><div class="v">${m.minutes}<span style="font-size:14px"> 分钟</span></div><div class="l">考试时间</div></div>
        <div class="fact"><div class="v" style="font-size:18px;padding-top:3px">闭卷 · 笔试</div><div class="l">答题方式</div></div>
        <div class="fact"><div class="v" style="font-size:15px;padding-top:6px">${m.typesmapToChips()}</div><div class="l">试卷题型</div></div>
        <div class="fact"><div class="v">${BANK.questions.length}</div><div class="l">题库总题数</div></div>
        <div class="fact"><div class="v" style="font-size:16px;padding-top:5px">${BANK.schools.length} 所院校</div><div class="l">真题来源</div></div>
      </div>`;
    frag.appendChild(hero);

    const c1 = el("div", "card");
    c1.innerHTML = `<h2>考查目标</h2><p style="font-size:14px">${esc(m.target)}</p>`;
    frag.appendChild(c1);

    /* years */
    const c2 = el("div", "card");
    c2.appendChild(el("h2", null, "真题年份总览"));
    const yrGrid = el("div", "grid grid-4");
    BANK.exams.forEach(e => {
      const d = el("div", "exam-year");
      d.innerHTML = `<div class="top">
          <span class="yr">${esc(e.label)}</span>
          ${e.complete ? badge("完整", "answer") : badge("回忆版", "recall")}
        </div>
        <div class="nt">${e.has_answer ? "✓ 含参考答案" : "暂无答案"}</div>
        <div class="nt">${esc(e.note)}</div>`;
      yrGrid.appendChild(d);
    });
    c2.appendChild(yrGrid);
    frag.appendChild(c2);

    /* syllabus accordion */
    const c3 = el("div", "card");
    c3.appendChild(el("h2", null, "考查范围（考纲）"));
    BANK.syllabus.forEach((c, i) => {
      const box = el("div", "syl-chapter");
      const head = el("button", "syl-head",
        `<span class="num">${i + 1}</span>${esc(c.title)}<span class="arrow">▶</span>`);
      const body = el("div", "syl-body",
        `<ul>${c.sections.map(s => `<li>${esc(s)}</li>`).join("")}</ul>`);
      head.addEventListener("click", () => box.classList.toggle("open"));
      box.appendChild(head); box.appendChild(body);
      c3.appendChild(box);
    });
    frag.appendChild(c3);

    /* books */
    const c4 = el("div", "card");
    c4.innerHTML = `<h2>参考书目</h2><ul style="padding-left:20px;font-size:14px">
      ${m.books.map(b => `<li style="margin-bottom:6px">${esc(b)}</li>`).join("")}</ul>`;
    frag.appendChild(c4);

    /* other schools */
    if (BANK.other_exams && BANK.other_exams.length) {
      const c5 = el("div", "card");
      c5.appendChild(el("h2", null, "其他院校真题（拓展练习）"));
      c5.appendChild(el("p", null,
        "以下院校真题用于拓展练习，已与中央民族大学真题区分。贵州大学考「程序设计与数据结构」，其中纯 C 语言题已按要求排除，仅保留数据结构部分。"));
      const bySchool = {};
      BANK.other_exams.forEach(e => {
        (bySchool[e.school] = bySchool[e.school] || []).push(e);
      });
      for (const s of BANK.schools.slice(1)) {
        const exams = bySchool[s.name] || [];
        if (!exams.length) continue;
        const card = el("div", "exam-year");
        const years = exams.map(e => e.year).sort((a, b) => b - a);
        const total = exams.reduce((a, e) => a + e.count, 0);
        card.innerHTML = `<div class="top">
            <span class="yr">${esc(s.name)}</span>
            ${badge(s.code, "year", "科目代码")}
          </div>
          <div class="nt">真题年份：${years.join("、")}</div>
          <div class="nt">共 <b>${total}</b> 道数据结构题</div>
          <div class="nt">${esc(s.note)}</div>`;
        c5.appendChild(card);
      }
      frag.appendChild(c5);
    }

    return frag;
  }

  /* meta helper injected into hero */
  BANK.meta.typesmapToChips = function () {
    return this.types.map(t => esc(t)).join(" · ");
  };

  /* =========================================================
   * VIEW: teaching
   * ========================================================= */
  let currentChapter = BANK.teaching[0].id;

  function renderTeaching(chapterId) {
    currentChapter = chapterId || currentChapter;
    const ch = BANK.teaching.find(c => c.id === currentChapter) || BANK.teaching[0];
    const layout = el("div", "teaching-layout");

    /* nav */
    const nav = el("div", "chapter-nav");
    BANK.teaching.forEach((c, i) => {
      const cnt = BANK.questions.filter(q => q.chapter === c.title).length;
      const b = el("button", c.id === ch.id ? "on" : null,
        `<span class="n">${i + 1}</span><span>${esc(c.title)}</span><span class="cnt">${cnt} 题</span>`);
      b.addEventListener("click", () => {
        location.hash = `teaching/${c.id}`;
        renderTeaching(c.id);
        window.scrollTo({ top: 0 });
      });
      nav.appendChild(b);
    });
    layout.appendChild(nav);

    /* content */
    const content = el("div");
    const idx = BANK.syllabus.findIndex(s => s.id === ch.id) + 1;
    content.appendChild(el("div", "chapter-title",
      `<h2>${esc(ch.title)}</h2><span class="cn">第 ${idx} 章</span>`));
    content.appendChild(el("p", "lead", esc(ch.lead)));
    content.appendChild(renderBlocks(ch.blocks));

    /* talk */
    const talk = el("div", "talk-box");
    talk.innerHTML = `<div class="t">考场串讲</div><p>${esc(ch.talk)}</p>`;
    content.appendChild(talk);

    /* must know */
    const mustCard = el("div", "card");
    mustCard.appendChild(el("h2", null, "必背结论"));
    mustCard.appendChild(el("div", "must-grid",
      ch.must.map(x => `<div class="must-item">${esc(x)}</div>`).join("")));
    content.appendChild(mustCard);

    /* chapter questions */
    const qs = BANK.questions.filter(q => q.chapter === ch.title)
      .sort((a, b) => a.year - b.year || a.no.localeCompare(b.no, "zh"));
    if (qs.length) {
      const node = document.createDocumentFragment();
      qs.forEach(q => node.appendChild(questionCard(q)));
      const sec = toggleSection(`本章真题（${qs.length}）`, node);
      content.appendChild(sec.btn);
      content.appendChild(sec.body);
    }

    /* examples */
    const exs = BANK.examples.filter(x => x.chapter === ch.title);
    if (exs.length) {
      const node = document.createDocumentFragment();
      exs.forEach(x => node.appendChild(exampleCard(x)));
      const sec = toggleSection(`配套精讲例题（${exs.length}）`, node);
      content.appendChild(sec.btn);
      content.appendChild(sec.body);
    }

    /* templates */
    const tpls = BANK.templates.filter(t => t.chapter === ch.title);
    if (tpls.length) {
      const node = document.createDocumentFragment();
      tpls.forEach(t => {
        const w = el("div", "bk");
        w.appendChild(el("div", "code-title", esc(t.title)));
        w.appendChild(el("pre", "code-block", esc(t.body)));
        node.appendChild(w);
      });
      const sec = toggleSection(`算法模板（${tpls.length}）`, node);
      content.appendChild(sec.btn);
      content.appendChild(sec.body);
    }

    layout.appendChild(content);
    return layout;
  }

  /* =========================================================
   * VIEW: bank (filters)
   * ========================================================= */
  const filterState = { years: new Set(), chapters: new Set(), types: new Set(), schools: new Set(), q: "", onlyAnswer: false, section: null, sectionChapter: null };

  function chipRow(label, values, stateSet, getName) {
    const row = el("div", "filter-row");
    row.appendChild(el("span", "filter-label", label));
    const wrapChips = el("div", "chips");
    values.forEach(v => {
      const name = getName ? getName(v) : v;
      const c = el("span", "chip" + (stateSet.has(v) ? " on" : ""), esc(name));
      c.addEventListener("click", () => {
        stateSet.has(v) ? stateSet.delete(v) : stateSet.add(v);
        c.classList.toggle("on");
        refreshBankList();
      });
      wrapChips.appendChild(c);
    });
    row.appendChild(wrapChips);
    return row;
  }

  let listContainer, countEl;

  function refreshBankList() {
    const q0 = filterState.q.trim().toLowerCase();
    const sec = filterState.section;
    const sch = filterState.sectionChapter;
    const list = BANK.questions.filter(q => {
      if ((sec || sch) && q.other) return false;  // 考纲筛选只针对民大真题
      if (sec) {
        const v = TOPICMAP[q.id];
        if (!v || v[0] !== sec[0] || v[1] !== sec[1]) return false;
      } else if (sch) {
        const v = TOPICMAP[q.id];
        if (!v || v[0] !== sch) return false;
      }
      if (filterState.years.size && !filterState.years.has(q.year)) return false;
      if (!sec && !sch && filterState.chapters.size && !filterState.chapters.has(q.chapter)) return false;
      if (filterState.types.size && !filterState.types.has(q.type)) return false;
      if (filterState.schools.size && !filterState.schools.has(q.school || "中央民族大学")) return false;
      if (filterState.onlyAnswer && !q.answer) return false;
      if (q0) {
        const hay = (q.stem + " " + q.topic + " " + (q.options ? Object.values(q.options).join(" ") : "")).toLowerCase();
        if (!hay.includes(q0)) return false;
      }
      return true;
    });
    countEl.textContent = `共 ${list.length} 题`;
    listContainer.innerHTML = "";
    if (!list.length) {
      listContainer.appendChild(el("div", "empty", "没有符合筛选条件的题目，试试减少筛选条件。"));
      return;
    }
    const frag = document.createDocumentFragment();
    list.forEach(q => frag.appendChild(questionCard(q)));
    listContainer.appendChild(frag);
  }

  function renderBank(arg) {
    filterState.years.clear(); filterState.chapters.clear();
    filterState.types.clear(); filterState.schools.clear();
    filterState.q = ""; filterState.onlyAnswer = false;
    filterState.section = null; filterState.sectionChapter = null;

    // 支持从学习/导航模块带章节或考点跳入：
    //   #/bank/<章节名>
    //   #/bank/<章节名>~<小节序号>
    if (arg) {
      let preset = "";
      try { preset = decodeURIComponent(arg); } catch (e) { preset = arg; }
      const tilde = preset.lastIndexOf("~");
      let secTitle = preset, secIdx = null;
      if (tilde > 0) {
        secTitle = preset.slice(0, tilde);
        const n = parseInt(preset.slice(tilde + 1), 10);
        if (!isNaN(n)) secIdx = n;
      }
      const lch = (window.LEARN.chapters || []).find(c => c.title === secTitle);
      if (lch) {
        if (secIdx != null && lch.sections[secIdx]) filterState.section = [lch.id, secIdx];
        filterState.sectionChapter = lch.id;
      } else {
        const sch = BANK.syllabus.find(c => c.title === secTitle);
        if (sch) filterState.chapters.add(secTitle);
      }
    }

    const frag = document.createDocumentFragment();
    const chapters = (window.LEARN && LEARN.chapters) || [];

    /* ---------- 按考纲考点浏览 ---------- */
    const counts = {}, chCounts = {};
    let mapped = 0;
    BANK.questions.forEach(q => {
      if (q.other) return;                       // 考纲为中央民族大学考纲，只对民大真题归类
      const v = TOPICMAP[q.id];
      if (!v) return;
      counts[v[0] + "~" + v[1]] = (counts[v[0] + "~" + v[1]] || 0) + 1;
      chCounts[v[0]] = (chCounts[v[0]] || 0) + 1;
      mapped++;
    });

    const sylWrap = el("div", "bank-syl");
    sylWrap.appendChild(el("div", "bs-head",
      `<span class="bs-title">按考纲考点浏览</span>
       <span class="bs-sub">${chapters.length} 章 · ${chapters.reduce((a, c) => a + c.sections.length, 0)} 个考点 · 已归类 ${mapped} 题</span>`));

    let activeCh = filterState.section ? filterState.section[0]
      : (filterState.sectionChapter || (chapters[0] ? chapters[0].id : ""));
    const chRow = el("div", "bs-ch");
    const secBox = el("div", "bs-panel");
    let paint = null;

    function markCh(id) {
      chRow.querySelectorAll(".bs-ch-btn").forEach(b => {
        b.classList.toggle("on", (b.dataset.ch || "") === (id || ""));
      });
    }

    const allBtn = el("button", "bs-ch-btn", "全部章节");
    allBtn.dataset.ch = "";
    allBtn.addEventListener("click", () => {
      filterState.section = null; filterState.sectionChapter = null;
      activeCh = chapters[0] ? chapters[0].id : "";
      markCh(""); paint(); refreshBankList(); updateSectionTag();
    });
    chRow.appendChild(allBtn);

    chapters.forEach(ch => {
      const on = filterState.section ? filterState.section[0] === ch.id : filterState.sectionChapter === ch.id;
      const b = el("button", "bs-ch-btn" + (on ? " on" : ""),
        `${esc(ch.title)}<i>${chCounts[ch.id] || 0}</i>`);
      b.dataset.ch = ch.id;
      b.addEventListener("click", () => {
        activeCh = ch.id;
        filterState.section = null;
        filterState.sectionChapter = ch.id;
        markCh(ch.id); paint(); refreshBankList(); updateSectionTag();
      });
      chRow.appendChild(b);
    });

    paint = function () {
      secBox.innerHTML = "";
      const ch = chapters.find(c => c.id === activeCh);
      if (!ch) return;
      const onAll = !filterState.section && filterState.sectionChapter === ch.id;
      const allChip = el("span", "bs-sec" + (onAll ? " on" : ""),
        `全部考点<i>${chCounts[ch.id] || 0}</i>`);
      allChip.addEventListener("click", () => {
        filterState.section = null;
        filterState.sectionChapter = ch.id;
        markCh(ch.id); paint(); refreshBankList(); updateSectionTag();
      });
      secBox.appendChild(allChip);
      ch.sections.forEach((s, si) => {
        const n = counts[ch.id + "~" + si] || 0;
        const on = filterState.section && filterState.section[0] === ch.id && filterState.section[1] === si;
        const c = el("span", "bs-sec" + (on ? " on" : ""),
          `<span class="bsn">${si + 1}</span>${esc(s.title)}<i>${n}</i>`);
        c.addEventListener("click", () => {
          filterState.section = [ch.id, si];
          filterState.sectionChapter = ch.id;
          markCh(ch.id); paint(); refreshBankList(); updateSectionTag();
        });
        secBox.appendChild(c);
      });
    };

    sylWrap.appendChild(chRow);
    sylWrap.appendChild(secBox);
    paint();
    markCh(filterState.section ? filterState.section[0] : (filterState.sectionChapter || ""));
    frag.appendChild(sylWrap);

    /* ---------- 其他筛选 ---------- */
    const bar = el("div", "filter-bar");

    bar.appendChild(chipRow("院校",
      BANK.schools.map(s => s.name), filterState.schools,
      n => (n === "中央民族大学" ? "民大(853)" : (n === "贵州大学" ? "贵大(840)" : "湖大(866)"))));

    const allYears = [...new Set(BANK.questions.map(q => q.year))].sort((a, b) => a - b);
    bar.appendChild(chipRow("年份", allYears, filterState.years,
      y => y + "年"));

    bar.appendChild(chipRow("题型",
      ["选择题", "解答题", "算法设计题", "综合题"], filterState.types));

    /* search row */
    const srow = el("div", "filter-row");
    const input = el("input", "search-input");
    input.type = "text";
    input.placeholder = "关键词搜索：题干 / 考点 / 选项…";
    input.addEventListener("input", () => { filterState.q = input.value; refreshBankList(); });
    srow.appendChild(input);
    const sw = el("label", "switch-label",
      `<input type="checkbox" ${filterState.onlyAnswer ? "checked" : ""}> 只看有答案`);
    sw.querySelector("input").addEventListener("change", e => {
      filterState.onlyAnswer = e.target.checked; refreshBankList();
    });
    srow.appendChild(sw);
    const clr = el("button", "clear-btn", "清除全部筛选");
    clr.addEventListener("click", () => {
      filterState.years.clear(); filterState.chapters.clear();
      filterState.types.clear(); filterState.schools.clear();
      filterState.section = null; filterState.sectionChapter = null;
      input.value = ""; filterState.q = "";
      sw.querySelector("input").checked = false; filterState.onlyAnswer = false;
      bar.querySelectorAll(".chip.on").forEach(c => c.classList.remove("on"));
      markCh(""); paint(); updateSectionTag(); refreshBankList();
    });
    srow.appendChild(clr);
    bar.appendChild(srow);

    /* 当前考纲筛选提示 */
    let secTag = el("div", "sec-filter-tag",
      `<span class="sft-label">当前考纲筛选</span><span class="sft-name"></span>`);
    const tagX = el("button", "sft-x", "查看全部");
    tagX.addEventListener("click", () => {
      filterState.section = null; filterState.sectionChapter = null;
      markCh(""); paint(); updateSectionTag(); refreshBankList();
    });
    secTag.appendChild(tagX);
    secTag.classList.add("hidden");
    bar.appendChild(secTag);

    function updateSectionTag() {
      const sec = filterState.section, sch = filterState.sectionChapter;
      if (!sec && !sch) { secTag.classList.add("hidden"); return; }
      const ch = chapters.find(c => c.id === (sec ? sec[0] : sch));
      if (!ch) { secTag.classList.add("hidden"); return; }
      secTag.querySelector(".sft-name").textContent =
        ch.title + " · " + (sec ? ch.sections[sec[1]].title : "全部考点");
      secTag.classList.remove("hidden");
    }
    updateSectionTag();

    frag.appendChild(bar);

    countEl = el("div", "result-count");
    frag.appendChild(countEl);
    listContainer = el("div");
    frag.appendChild(listContainer);
    refreshBankList();
    return frag;
  }

  /* =========================================================
   * VIEW: examples
   * ========================================================= */
  function renderExamples() {
    const frag = document.createDocumentFragment();
    const bar = el("div", "filter-bar");
    const row = el("div", "filter-row");
    row.appendChild(el("span", "filter-label", "章节"));
    const chips = el("div", "chips");
    let active = null;
    const all = el("span", "chip on", "全部");
    chips.appendChild(all);
    active = all;

    const box = el("div");
    function fill(chapter) {
      box.innerHTML = "";
      const list = chapter ? BANK.examples.filter(x => x.chapter === chapter) : BANK.examples;
      const frag2 = document.createDocumentFragment();
      list.forEach(x => frag2.appendChild(exampleCard(x)));
      box.appendChild(frag2);
    }
    all.addEventListener("click", () => {
      active.classList.remove("on"); active = all; all.classList.add("on");
      fill(null);
    });
    BANK.syllabus.map(c => c.title).forEach(t => {
      if (!BANK.examples.some(x => x.chapter === t)) return;
      const c = el("span", "chip", esc(t));
      c.addEventListener("click", () => {
        active.classList.remove("on"); active = c; c.classList.add("on");
        fill(t);
      });
      chips.appendChild(c);
    });
    row.appendChild(chips);
    bar.appendChild(row);
    frag.appendChild(bar);
    frag.appendChild(box);
    fill(null);
    return frag;
  }

  /* =========================================================
   * VIEW: analysis
   * ========================================================= */
  function bars(title, entries) {
    const card = el("div", "card");
    card.appendChild(el("h2", null, title));
    const max = Math.max(...entries.map(([, v]) => v), 1);
    entries.forEach(([name, v]) => {
      const r = el("div", "bar-row",
        `<span class="bl">${esc(name)}</span>
         <span class="bar-track"><span class="bar-fill" style="width:${(v / max * 100).toFixed(1)}%"></span></span>
         <span class="bv">${v}</span>`);
      card.appendChild(r);
    });
    return card;
  }

  function renderAnalysis() {
    const frag = document.createDocumentFragment();

    /* school breakdown */
    const schoolCounts = BANK.schools.map(s =>
      [s.name, BANK.questions.filter(q => (q.school || "中央民族大学") === s.name).length]);
    frag.appendChild(bars("各院校真题数量", schoolCounts));

    /* chapter counts (民大 only, for primary exam analysis) */
    const mzu = BANK.questions.filter(q => (q.school || "中央民族大学") === "中央民族大学");
    const chCounts = BANK.syllabus.map(c =>
      [c.title, mzu.filter(q => q.chapter === c.title).length]);
    frag.appendChild(bars("中央民族大学 各章考查频次（2018–2025）", chCounts));

    /* chapter counts (other schools, for extension) */
    const other = BANK.questions.filter(q => q.school && q.school !== "中央民族大学");
    if (other.length) {
      const chCountsOther = BANK.syllabus.map(c =>
        [c.title, other.filter(q => q.chapter === c.title).length]);
      frag.appendChild(bars("其他院校 各章考查频次（贵大+湖大，拓展参考）", chCountsOther));
    }

    /* heat matrix - 民大 only */
    const card = el("div", "card");
    card.appendChild(el("h2", null, "年份 × 章节 矩阵（中央民族大学）"));
    const hw = el("div", "heat-wrap");
    const chapters = BANK.syllabus.map(c => c.title);
    const cells = [];
    BANK.exams.forEach(e => {
      chapters.forEach(ch => {
        cells.push(mzu.filter(q => q.year === e.year && q.chapter === ch).length);
      });
    });
    const cmax = Math.max(...cells, 1);
    let table = `<table class="heat"><thead><tr><th>年份</th>${
      chapters.map(c => `<th>${esc(c.replace("、", "\n、"))}</th>`).join("")}</tr></thead><tbody>`;
    BANK.exams.forEach(e => {
      table += `<tr><td class="rowh">${esc(e.label)}</td>`;
      chapters.forEach(ch => {
        const v = mzu.filter(q => q.year === e.year && q.chapter === ch).length;
        const a = v ? (0.12 + 0.78 * v / cmax).toFixed(2) : 0;
        table += `<td${v ? ` style="background:rgba(47,74,138,${a});color:${a > 0.55 ? "#fff" : "#23272f"}"` : ' class="cell0"'}>${v || "·"}</td>`;
      });
      table += `</tr>`;
    });
    table += `</tbody></table>`;
    hw.innerHTML = table;
    card.appendChild(hw);
    frag.appendChild(card);

    /* ---- 每年 150 分如何构成（章节 × 题型） ---- */
    const ycard = el("div", "card");
    ycard.appendChild(el("h2", null, "每年 150 分如何构成（章节 × 题型，中央民族大学 2019–2023）"));
    [2019, 2020, 2021, 2022, 2023].forEach(y => {
      let rows = "";
      let xzTot = 0, sfTot = 0, jdTot = 0;
      chapters.forEach(ch => {
        const qy = mzu.filter(q => q.year === y && q.chapter === ch);
        const sc = (t) => qy.filter(q => q.type === t).reduce((s, q) => s + (q.score || 0), 0);
        const xz = sc("选择题"), sf = sc("算法设计题"), jd = sc("解答题");
        xzTot += xz; sfTot += sf; jdTot += jd;
        const tot = xz + sf + jd;
        if (!tot) return;
        const v = (n) => n || "";
        rows += `<tr><td class="kname">${esc(ch)}</td>` +
          `<td>${v(xz)}</td><td>${v(sf)}</td><td>${v(jd)}</td><td class="ktot">${tot}</td></tr>`;
      });
      ycard.appendChild(el("div", "kch", `${y} 年`));
      ycard.appendChild(el("div", "heat-wrap",
        `<table class="heat"><thead><tr><th>章节</th><th>选择题</th><th>算法设计题</th><th>解答题</th><th>小计</th></tr></thead><tbody>${rows}` +
        `<tr class="ktot-row"><td>合计</td><td>${xzTot}</td><td>${sfTot}</td><td>${jdTot}</td><td>${xzTot + sfTot + jdTot}</td></tr></tbody></table>`));
    });
    ycard.appendChild(el("div", "insight",
      "<b>规律：</b>选择题固定 60 分、大题（算法设计题 + 解答题）固定 90 分；每行即「某章在选择题 / 算法题 / 解答题各占多少分」。"));
    frag.appendChild(ycard);

    /* ---- 分值分布热力图（按分数，非题数） ---- */
    const scard = el("div", "card");
    scard.appendChild(el("h2", null, "年份 × 章节 分值矩阵（中央民族大学，2019–2023 满分卷）"));
    const sYears = [2019, 2020, 2021, 2022, 2023];
    const scoreOf = (y, ch) => mzu.filter(q => q.year === y && q.chapter === ch)
      .reduce((s, q) => s + (q.score || 0), 0);
    const smax = Math.max(...sYears.flatMap(y => chapters.map(ch => scoreOf(y, ch))), 1);
    let stable = `<table class="heat"><thead><tr><th>年份</th>${
      chapters.map(c => `<th>${esc(c.replace("、", "\n、"))}</th>`).join("")}</tr></thead><tbody>`;
    sYears.forEach(y => {
      stable += `<tr><td class="rowh">${y}</td>`;
      chapters.forEach(ch => {
        const v = scoreOf(y, ch);
        const a = v ? (0.12 + 0.78 * v / smax).toFixed(2) : 0;
        stable += `<td${v ? ` style="background:rgba(47,74,138,${a});color:${a > 0.55 ? "#fff" : "#23272f"}"` : ' class="cell0"'}>${v || "·"}</td>`;
      });
      stable += `</tr>`;
    });
    stable += `</tbody></table>`;
    scard.appendChild(el("div", "heat-wrap", stable));
    frag.appendChild(scard);

    /* ---- 考点级分值构成（先章后节 × 题型 × 年份） ---- */
    const kcard = el("div", "card");
    kcard.appendChild(el("h2", null, "考点级分值构成（先章后节，按题型 × 年份拆解）"));
    LEARN.chapters.forEach(ch => {
      let rows = "";
      ch.sections.forEach((sec, si) => {
        const qs = ((NAVQ[ch.id] || {})[si] || [])
          .filter(q => q.school === "中央民族大学" && q.year >= 2019 && q.year <= 2023);
        if (!qs.length) return;
        const sc = (t) => qs.filter(q => q.type === t).reduce((s, q) => s + (q.score || 0), 0);
        const ys = (y) => qs.filter(q => q.year === y).reduce((s, q) => s + (q.score || 0), 0);
        const tot = qs.reduce((s, q) => s + (q.score || 0), 0);
        const v = (n) => n || "·";
        rows += `<tr><td class="kname">${esc(sec.title)}</td>` +
          `<td>${v(sc("选择题"))}</td><td>${v(sc("解答题"))}</td><td>${v(sc("算法设计题"))}</td>` +
          [2019, 2020, 2021, 2022, 2023].map(y => `<td>${v(ys(y))}</td>`).join("") +
          `<td class="ktot">${tot}</td></tr>`;
      });
      if (rows) {
        kcard.appendChild(el("div", "kch", esc(ch.title)));
        kcard.appendChild(el("div", "heat-wrap",
          `<table class="heat"><thead><tr><th>考点</th><th>选择</th><th>解答</th><th>算法</th><th>2019</th><th>2020</th><th>2021</th><th>2022</th><th>2023</th><th>合计</th></tr></thead><tbody>${rows}</tbody></table>`));
      }
    });
    frag.appendChild(kcard);

    /* type distribution */
    const typeCounts = {};
    BANK.questions.forEach(q => typeCounts[q.type] = (typeCounts[q.type] || 0) + 1);
    const types = Object.entries(typeCounts).sort((a, b) => b[1] - a[1]);
    frag.appendChild(bars("题型分布（全部院校）", types));

    /* top topics */
    const tc = new Map();
    BANK.questions.forEach(q => tc.set(q.topic, (tc.get(q.topic) || 0) + 1));
    const top = [...tc.entries()].sort((a, b) => b[1] - a[1]).slice(0, 15);
    const c2 = el("div", "card");
    c2.appendChild(el("h2", null, "高频考点 Top 15"));
    c2.appendChild(el("ul", "topic-rank",
      top.map(([t, n], i) =>
        `<li><span>${i + 1}. ${esc(t)}</span><span class="tc">${n} 次</span></li>`).join("")));
    frag.appendChild(c2);

    /* insights */
    const c3 = el("div", "card");
    c3.appendChild(el("h2", null, "考情小结"));
    const insights = [
      "<b>树是绝对核心：</b>二叉树、树和森林累计 40 题次居首，性质计算、遍历还原、线索化、树与二叉树互转、哈夫曼树几乎年年出现，是投入产出比最高的章节。",
      "<b>图与排序并列第二梯队：</b>图（29 题次）集中在存储方式、DFS/BFS、Dijkstra、最小生成树；排序（22 题次）每年都要求写出多种排序算法“一趟”结果，属于必须熟练到手写的送分/丢分点。",
      "<b>查找章的 ASL 是常驻考点：</b>折半查找判定树、二叉排序树、散列表的成功/失败平均查找长度反复考查，计算时分母（成功按元素数、失败按区间数）必须分清。",
      "<b>线性表与栈队列考法稳定：</b>链表指针修改、有序表合并、循环队列计算、出栈序列合法性是反复出现的经典题型，也是算法设计题的主要来源。",
      "<b>冷门点不能放弃：</b>广义表在 2020 简答与 2024 大题两次出现；串虽题量小，KMP 的 next/nextval 在 2022 年以 10 分简答题考查。",
      "<b>近年趋势：</b>2024、2025 回忆版显示试卷同时包含 C 语言程序设计内容，但按 853 新考纲，复习应以数据结构九部分为主，C 语言仅作为写算法的表达工具掌握。",
    ];
    insights.forEach(t => c3.appendChild(el("div", "insight", t)));
    frag.appendChild(c3);

    return frag;
  }

  /* =========================================================
   * VIEW: learn（教材学习：考纲考点 → 教材内容 → 教材例题）
   * ========================================================= */
  const LEARN = window.LEARN;
  const LS_LEARN = "ds_learn_v1";

  function loadLearnState() {
    try {
      const s = JSON.parse(localStorage.getItem(LS_LEARN) || "{}");
      return { points: s.points || {}, examples: s.examples || {} };
    } catch (e) { return { points: {}, examples: {} }; }
  }
  let learnState = loadLearnState();
  function saveLearnState() {
    try { localStorage.setItem(LS_LEARN, JSON.stringify(learnState)); } catch (e) {}
  }
  const pkey = (chId, gidx) => chId + "#p" + gidx;
  const ekey = (chId, no) => chId + "#" + no;
  const isPointDone = (chId, gidx) => !!learnState.points[pkey(chId, gidx)];
  const isExampleDone = (chId, no) => !!learnState.examples[ekey(chId, no)];

  function flattenPoints(ch) {
    const out = [];
    let g = 0;
    ch.sections.forEach(sec => {
      sec.points.forEach(p => out.push({ sec, point: p, gidx: g++ }));
    });
    return out;
  }
  function chapterStats(ch) {
    const flat = flattenPoints(ch);
    const total = flat.length;
    const done = flat.filter(x => isPointDone(ch.id, x.gidx)).length;
    let exTotal = 0, exDone = 0;
    ch.sections.forEach(sec => (sec.examples || []).forEach(x => {
      exTotal++;
      if (isExampleDone(ch.id, x.no)) exDone++;
    }));
    const pct = total ? Math.round(done / total * 100) : 0;
    const status = done === 0 ? 0 : (done === total ? 2 : 1);
    return { flat, total, done, exTotal, exDone, pct, status };
  }
  function overallStats() {
    let done = 0, total = 0, exDone = 0, exTotal = 0, chDone = 0;
    LEARN.chapters.forEach(ch => {
      const s = chapterStats(ch);
      done += s.done; total += s.total;
      exDone += s.exDone; exTotal += s.exTotal;
      if (s.status === 2) chDone++;
    });
    return { done, total, exDone, exTotal, chDone, pct: total ? Math.round(done / total * 100) : 0 };
  }

  /* ---------- 真题 → 考纲小节索引 ---------- */
  const TOPICMAP = window.TOPICMAP || {};
  const SKILLS = window.SKILLS || {};
  const MOCK = window.MOCK || {};
  const SOURCE = window.SOURCE || [];
  const ALGO = window.ALGO || { templates: [] };
  const DATI = window.DATI || { jieda: [], sheji: [], checklist: [] };
  const QMAP = {};
  BANK.questions.forEach(q => { QMAP[q.id] = q; });
  const NAVQ = {}; // chId -> { si: [question] }
  Object.keys(TOPICMAP).forEach(qid => {
    const v = TOPICMAP[qid];
    if (!v || !QMAP[qid]) return;
    const [chId, si] = v;
    ((NAVQ[chId] = NAVQ[chId] || {})[si] = NAVQ[chId][si] || []).push(QMAP[qid]);
  });

  function sectionStats(ch, si) {
    const sec = ch.sections[si];
    let pDone = 0;
    sec.points.forEach((p, pi) => {
      if (isPointDone(ch.id, gidxOf(ch, si, pi))) pDone++;
    });
    let xDone = 0;
    (sec.examples || []).forEach(x => { if (isExampleDone(ch.id, x.no)) xDone++; });
    const qs = (NAVQ[ch.id] || {})[si] || [];
    return {
      pTotal: sec.points.length, pDone,
      xTotal: (sec.examples || []).length, xDone,
      qTotal: qs.length,
      qDone: qs.filter(q => q.answer).length,
      pct: sec.points.length ? Math.round(pDone / sec.points.length * 100) : 0,
    };
  }

  /* =========================================================
   * VIEW: nav（考纲导航：考纲小节 → 知识点 / 例题 / 真题）
   * ========================================================= */
  function renderNav(arg) {
    const chapters = LEARN.chapters;
    const curId = (arg && /^ch\d+$/.test(arg)) ? arg : chapters[0].id;
    const ch = chapters.find(c => c.id === curId) || chapters[0];

    const o = overallStats();
    let secTotal = 0, qTotal = 0;
    chapters.forEach(c => {
      secTotal += c.sections.length;
      const m = NAVQ[c.id] || {};
      Object.keys(m).forEach(k => { qTotal += m[k].length; });
    });

    const frag = document.createDocumentFragment();

    const head = el("div", "card nav-head");
    head.innerHTML = `
      <div class="nh-top">
        <div class="nh-l">
          <h2>考纲导航</h2>
          <p>以 853 考试大纲为目录：每个考点直达对应教材知识点、教材例题与历年真题，并附「核心知识点 + 解题步骤 + 易错提醒」，学完即可直接上手该类题目。</p>
        </div>
        <div class="nh-ring">${ringSvg(o.pct)}</div>
      </div>
      <div class="nh-facts">
        <div><span class="v">${chapters.length}</span><span class="l">考纲章节</span></div>
        <div><span class="v">${secTotal}</span><span class="l">考纲考点</span></div>
        <div><span class="v">${o.total}</span><span class="l">知识点</span></div>
        <div><span class="v">${qTotal}</span><span class="l">已归类真题</span></div>
      </div>
      <p class="nh-note">已归类 ${qTotal} / ${BANK.questions.length} 题；其余多为回忆版题面缺考点描述，仍可在真题库按关键词检索。</p>`;
    frag.appendChild(head);

    const layout = el("div", "nav-layout");

    /* 左侧章导航 */
    const side = el("aside", "nav-side");
    chapters.forEach((c, i) => {
      const st = chapterStats(c);
      const m = NAVQ[c.id] || {};
      let qn = 0;
      Object.keys(m).forEach(k => { qn += m[k].length; });
      const b = el("button", "nav-ch-btn" + (c.id === ch.id ? " on" : ""));
      b.innerHTML = `
        <span class="nc-n">${i + 1}</span>
        <span class="nc-main">
          <span class="nc-t">${esc(c.title)}</span>
          <span class="nc-s">${c.sections.length} 考点 · ${qn} 真题</span>
        </span>
        <span class="nc-p">${st.pct}%</span>`;
      b.addEventListener("click", () => { location.hash = "nav/" + c.id; });
      side.appendChild(b);
    });
    layout.appendChild(side);

    /* 右侧考点 */
    const main = el("div", "nav-main");

    const cTop = el("div", "nav-ch-head");
    cTop.innerHTML = `
      <div class="nch-row">
        <h2>${esc(ch.title)}</h2>
        <span class="nch-ref">${esc(ch.bookCh)} · 教材${esc(ch.bookPages)}</span>
      </div>
      <p class="nch-lead">${esc(ch.lead)}</p>`;
    main.appendChild(cTop);

    ch.sections.forEach((sec, si) => {
      const st = sectionStats(ch, si);
      const card = el("div", "nsec");
      card.dataset.si = si;

      const head2 = el("div", "nsec-top");
      head2.innerHTML = `
        <span class="nsec-num">${esc(ch.id.replace("ch", ""))}-${si + 1}</span>
        <span class="nsec-main">
          <span class="nsec-title">${esc(sec.title)}</span>
          <span class="nsec-ref">${esc(sec.bookRef || "")}</span>
        </span>
        <span class="nsec-bars">
          <span class="nsec-meta">知识点 ${st.pDone}/${st.pTotal}</span>
          <span class="nsec-meta">例题 ${st.xDone}/${st.xTotal}</span>
          <span class="nsec-meta ${st.qTotal ? "" : "dim"}">真题 ${st.qTotal}</span>
        </span>
        <span class="nsec-arrow">▶</span>`;
      card.appendChild(head2);

      const body = el("div", "nsec-body");
      const kpList = el("div", "nsec-kp");
      sec.points.forEach((p, pi) => {
        const g = gidxOf(ch, si, pi);
        const done = isPointDone(ch.id, g);
        const a = el("a", "nkp" + (done ? " done" : ""));
        a.href = `#/learn/${ch.id}/s${si}`;
        a.innerHTML = `<span class="nkp-c">${done ? "✓" : "○"}</span>
          <span class="nkp-t">${esc(p.title)}</span>
          ${p.easyWrong ? '<span class="nkp-tag">易错</span>' : ""}`;
        kpList.appendChild(a);
      });
      body.appendChild(kpList);

      /* 考点精讲：核心知识点 + 解题步骤 + 易错提醒 */
      const sk = SKILLS[ch.id + "~" + si];
      if (sk) {
        const box = el("div", "nsec-skill");
        box.appendChild(el("div", "nsk-h", "考点精讲 · 应试技巧"));
        if (sk.ask) box.appendChild(el("div", "nsk-ask",
          `<span class="nsk-k">常见问法</span>${esc(sk.ask)}`));
        if (sk.core && sk.core.length) {
          box.appendChild(el("div", "nsk-k", "核心知识点"));
          box.appendChild(el("ul", "nsk-list",
            sk.core.map(t => `<li>${esc(t)}</li>`).join("")));
        }
        if (sk.steps && sk.steps.length) {
          box.appendChild(el("div", "nsk-k", "解题步骤 / 答题模板"));
          box.appendChild(el("ol", "nsk-list",
            sk.steps.map(t => `<li>${esc(t)}</li>`).join("")));
        }
        if (sk.traps && sk.traps.length) {
          box.appendChild(el("div", "nsk-k", "易错提醒"));
          box.appendChild(el("ul", "nsk-list traps",
            sk.traps.map(t => `<li>${esc(t)}</li>`).join("")));
        }
        if (sk.train) {
          const tr = el("div", "nsk-train");
          tr.appendChild(el("div", "nsk-k", "代码训练思路"));
          if (sk.train.kinds && sk.train.kinds.length) {
            tr.appendChild(el("div", "nsk-tk",
              `<span>高频代码题</span>${sk.train.kinds.map(k => "· " + esc(k)).join("<br>")}`));
          }
          if (sk.train.steps && sk.train.steps.length) {
            tr.appendChild(el("div", "nsk-tk",
              `<span>按步演练</span>`));
            tr.appendChild(el("ol", "nsk-list",
              sk.train.steps.map(t => `<li>${esc(t)}</li>`).join("")));
          }
          if (sk.train.rules && sk.train.rules.length) {
            tr.appendChild(el("div", "nsk-tk",
              `<span>答题规范（手写必守）</span>`));
            tr.appendChild(el("ul", "nsk-list",
              sk.train.rules.map(t => `<li>${esc(t)}</li>`).join("")));
          }
          box.appendChild(tr);
          const tip = el("div", "nsk-tip",
            "写完签名和伪代码后，可对照「代码手册」里的同名基本运算核对结构体、引用参数、空指针检查和返回值风格。");
          box.appendChild(tip);
        }
        body.appendChild(box);
      }

      /* 本考点真题（点开即可见，预览前 2 道）+ 押题 */
      const qs = (NAVQ[ch.id] || {})[si] || [];
      const mocks = MOCK[ch.id + "~" + si] || [];

      if (qs.length) {
        const preview = qs.slice(0, 2);
        body.appendChild(el("div", "nsec-line",
          `<span class="nl-k">本考点真题</span><span class="nl-v">共 ${qs.length} 题，此处预览 ${preview.length} 题</span>`));
        preview.forEach(q => body.appendChild(questionCard(q)));
        if (qs.length > preview.length) {
          const more = el("a", "nsec-more", `查看全部 ${qs.length} 题 →`);
          more.href = `#/bank/${encodeURIComponent(ch.title)}~${si}`;
          body.appendChild(more);
        }
      }

      if (mocks.length) {
        body.appendChild(el("div", "nsec-line",
          `<span class="nl-k">押题预测</span><span class="nl-v">依据 2018-2023 真题风格预测，共 ${mocks.length} 题</span>`));
        const previewN = 2;
        mocks.slice(0, previewN).forEach(m => body.appendChild(mockCard(m)));
        if (mocks.length > previewN) {
          const hidden = mocks.slice(previewN).map(m => {
            const c = mockCard(m);
            c.style.display = "none";
            return c;
          });
          const more = el("button", "nsec-more mock-toggle", `展开全部 ${mocks.length} 题 ▼`);
          more.addEventListener("click", () => {
            const open = more.dataset.open === "1";
            more.dataset.open = open ? "" : "1";
            more.textContent = open ? `展开全部 ${mocks.length} 题 ▼` : `收起押题 ▲`;
            hidden.forEach(c => { c.style.display = open ? "none" : ""; });
          });
          body.appendChild(more);
          hidden.forEach(c => body.appendChild(c));
        }
      }

      if (st.xTotal) {
        body.appendChild(el("div", "nsec-line",
          `<span class="nl-k">教材例题</span><span class="nl-v">${(sec.examples || []).map(x => esc(x.no)).join("、")}</span>`));
      }
      if (st.qTotal) {
        const years = {};
        ((NAVQ[ch.id] || {})[si] || []).forEach(q => { years[q.year] = (years[q.year] || 0) + 1; });
        const ys = Object.keys(years).sort().map(y => y + "年×" + years[y]).join("、");
        body.appendChild(el("div", "nsec-line",
          `<span class="nl-k">真题年份</span><span class="nl-v">${esc(ys)}</span>`));
      } else {
        body.appendChild(el("div", "nsec-line dim",
          `<span class="nl-k">真题</span><span class="nl-v">本节在现有题库中暂无对应真题，先掌握知识点与教材例题。</span>`));
      }

      const acts = el("div", "nsec-acts");
      const learnBtn = el("a", "nb-btn primary", st.pDone === 0 ? "开始学习这一节" : (st.pDone === st.pTotal ? "复习这一节" : "继续这一节"));
      learnBtn.href = `#/learn/${ch.id}/s${si}`;
      acts.appendChild(learnBtn);
      if (st.qTotal) {
        const bankBtn = el("a", "nb-btn", `做这节真题（${st.qTotal}）`);
        bankBtn.href = `#/bank/${encodeURIComponent(ch.title)}~${si}`;
        acts.appendChild(bankBtn);
      }
      body.appendChild(acts);

      card.appendChild(body);
      const top = card.querySelector(".nsec-top");
      top.addEventListener("click", () => card.classList.toggle("open"));
      if (st.pDone > 0 && st.pDone < st.pTotal) card.classList.add("open");

      main.appendChild(card);
    });

    layout.appendChild(main);
    frag.appendChild(layout);
    return frag;
  }

  /* =========================================================
   * VIEW: code（基本运算代码手册）
   * ========================================================= */
  const CODEBOOK = window.CODEBOOK || { groups: [] };

  function copyText(txt, btn) {
    const done = () => {
      const old = btn.textContent;
      btn.textContent = "已复制 ✓";
      setTimeout(() => { btn.textContent = old; }, 1500);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).then(done, () => fallbackCopy(txt, done));
    } else fallbackCopy(txt, done);
  }
  function fallbackCopy(txt, done) {
    const ta = document.createElement("textarea");
    ta.value = txt;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand("copy"); done(); } catch (e) {}
    document.body.removeChild(ta);
  }

  function opCard(op) {
    const card = el("div", "op-card");
    const head = el("div", "op-head");
    head.innerHTML = `
      <span class="op-name">${esc(op.name)}</span>
      <span class="op-sig">${esc(op.sig)}</span>
      <span class="op-time">${esc(op.time)}</span>
      <span class="op-arrow">▶</span>`;
    card.appendChild(head);

    const body = el("div", "op-body");
    body.dataset.search = (op.name + " " + op.sig + " " + (op.tips || "")).toLowerCase();
    if (op.tips) body.appendChild(el("div", "op-tip", `<b>要点</b>${esc(op.tips)}`));
    const pre = el("pre", "code-block", esc(op.code));
    body.appendChild(pre);
    const bar = el("div", "op-bar");
    const cp = el("button", "copy-btn", "复制代码");
    cp.addEventListener("click", () => copyText(op.code, cp));
    bar.appendChild(cp);
    bar.appendChild(el("span", "op-complex", `时间复杂度 ${esc(op.time)}`));
    body.appendChild(bar);
    card.appendChild(body);

    head.addEventListener("click", () => card.classList.toggle("open"));
    card.dataset.search = (op.name + " " + op.sig + " " + (op.tips || "")).toLowerCase();
    return card;
  }

  function renderCode(arg) {
    const groups = CODEBOOK.groups;
    const frag = document.createDocumentFragment();

    const totalOps = groups.reduce((a, g) => a + g.ops.length, 0);
    const head = el("div", "card code-head");
    head.innerHTML = `
      <div class="ch-top">
        <div>
          <h2>基本运算代码手册</h2>
          <p>把每个数据结构的基本运算整理成 C/C++ 代码，按「存储结构定义 → 初始化 → 增删改查 → 典型应用」排列。可展开、可复制，适合背默与手写练习。</p>
        </div>
        <div class="ch-facts">
          <div><span class="v">${groups.length}</span><span class="l">数据结构</span></div>
          <div><span class="v">${totalOps}</span><span class="l">基本运算</span></div>
        </div>
      </div>
      <div class="code-search-wrap">
        <input class="code-search" type="search" placeholder="搜索运算，例如 插入、出队、Dijkstra、next">
        <div class="search-info"></div>
      </div>`;
    frag.appendChild(head);

    const layout = el("div", "code-layout");

    /* 左侧：按类别分组的结构导航 */
    const side = el("aside", "code-side");
    const cats = [];
    groups.forEach(g => {
      if (!cats.includes(g.cat)) cats.push(g.cat);
    });
    cats.forEach(cat => {
      side.appendChild(el("div", "cs-cat", esc(cat)));
      groups.filter(g => g.cat === cat).forEach(g => {
        const b = el("button", "cs-item" + (g.id === (arg || groups[0].id) ? " on" : ""));
        b.dataset.gid = g.id;
        b.innerHTML = `<span class="cs-t">${esc(g.name)}</span><span class="cs-n">${g.ops.length}</span>`;
        b.addEventListener("click", () => { location.hash = "code/" + g.id; });
        side.appendChild(b);
      });
    });
    layout.appendChild(side);

    /* 右侧：全部结构按类别平铺，搜索时隐藏不匹配项 */
    const main = el("div", "code-main");
    cats.forEach(cat => {
      const catWrap = el("div", "code-cat");
      catWrap.appendChild(el("div", "cc-title", esc(cat)));
      groups.filter(g => g.cat === cat).forEach(g => {
        const box = el("div", "code-group");
        box.dataset.gid = g.id;

        const gt = el("div", "cg-head");
        gt.innerHTML = `
          <h2>${esc(g.name)}</h2>
          <span class="cg-cat">${esc(g.cat)}</span>
          <span class="cg-n">${g.ops.length} 个运算</span>`;
        box.appendChild(gt);
        box.appendChild(el("p", "cg-desc", esc(g.desc)));

        const typeWrap = el("div", "cg-type");
        typeWrap.appendChild(el("div", "cg-type-t", "存储结构定义"));
        const tp = el("pre", "code-block", esc(g.type));
        typeWrap.appendChild(tp);
        const tbar = el("div", "op-bar");
        const tb = el("button", "copy-btn", "复制定义");
        tb.addEventListener("click", () => copyText(g.type, tb));
        tbar.appendChild(tb);
        typeWrap.appendChild(tbar);
        box.appendChild(typeWrap);

        if (g.tips) box.appendChild(el("div", "cg-tips", `<b>易错点</b>${esc(g.tips)}`));

        const ops = el("div", "op-list");
        g.ops.forEach(op => ops.appendChild(opCard(op)));
        box.appendChild(ops);

        catWrap.appendChild(box);
      });
      main.appendChild(catWrap);
    });
    layout.appendChild(main);
    frag.appendChild(layout);

    /* 搜索过滤 */
    setTimeout(() => {
      if (arg) {
        const target = app.querySelector('.code-group[data-gid="' + arg + '"]');
        const tHead = target && target.querySelector(".cg-head");
        if (tHead) tHead.scrollIntoView({ block: "start" });
      }
      const input = app.querySelector(".code-search");
      if (!input) return;
      input.addEventListener("input", () => {
        const q = input.value.trim().toLowerCase();
        let shown = 0;
        app.querySelectorAll(".code-group").forEach(box => {
          let n = 0;
          box.querySelectorAll(".op-card").forEach(card => {
            const hit = !q || card.dataset.search.includes(q);
            card.style.display = hit ? "" : "none";
            if (hit) n++;
          });
          box.style.display = (n || !q) ? "" : "none";
          if (q) box.querySelectorAll(".op-card").forEach(c => {
            if (c.style.display !== "none") c.classList.add("open");
          });
          shown += n;
        });
        app.querySelectorAll(".code-cat").forEach(cw => {
          const any = Array.from(cw.querySelectorAll(".code-group"))
            .some(b => b.style.display !== "none");
          cw.style.display = any ? "" : "none";
        });
        const info = app.querySelector(".search-info");
        if (info) info.textContent = q ? `匹配 ${shown} 个运算` : "";
      });
    }, 0);

    return frag;
  }

  function ringSvg(pct) {
    const r = 26, c = 2 * Math.PI * r;
    return `<svg viewBox="0 0 64 64" class="ring">
      <circle cx="32" cy="32" r="${r}" class="ring-bg"></circle>
      <circle cx="32" cy="32" r="${r}" class="ring-fg"
        stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${(c * (1 - pct / 100)).toFixed(1)}"
        transform="rotate(-90 32 32)"></circle>
      <text x="32" y="37" text-anchor="middle" class="ring-t">${pct}%</text>
    </svg>`;
  }

  let focusPending = null;

  /* ---------- learn home: learning path ---------- */
  function renderLearnHome() {
    const o = overallStats();
    const frag = document.createDocumentFragment();

    const stat = el("div", "card learn-stat");
    stat.innerHTML = `
      <div class="ls-ring">${ringSvg(o.pct)}</div>
      <div class="ls-info">
        <h2>教材学习路径</h2>
        <p>依据 853 考纲考点，带你逐节学习李春葆《数据结构教程（第6版）》，学完立刻用教材例题巩固。</p>
        <div class="ls-facts">
          <div><span class="v">${o.done}/${o.total}</span><span class="l">知识点打卡</span></div>
          <div><span class="v">${o.exDone}/${o.exTotal}</span><span class="l">例题已会</span></div>
          <div><span class="v">${o.chDone}/${LEARN.chapters.length}</span><span class="l">章节完成</span></div>
        </div>
      </div>`;
    const nextCh = LEARN.chapters.find(ch => chapterStats(ch).status !== 2);
    const cont = el("button", "continue-btn", nextCh ? `继续学习 · ${nextCh.title}` : "从第1章开始复习");
    cont.addEventListener("click", () => {
      const ch = nextCh || LEARN.chapters[0];
      focusPending = ch.id;
      location.hash = "learn/" + ch.id;
    });
    stat.appendChild(cont);
    frag.appendChild(stat);

    const pathWrap = el("div", "lpath");
    LEARN.chapters.forEach((ch, i) => pathWrap.appendChild(pathNode(ch, i)));
    frag.appendChild(pathWrap);

    const tip = el("div", "card learn-method");
    tip.innerHTML = `<h2>推荐学习方法</h2>
      <ol>
        <li><b>学知识点</b>：展开每个考点卡片，对照教材小节精读，定义、公式、代码逐个理解。</li>
        <li><b>先做例题</b>：知识点下面紧跟教材例题，先自己动手做，再点开教材解法对照。</li>
        <li><b>打卡</b>：真正掌握后点「我已掌握」，进度自动记录，下次可从断点继续。</li>
        <li><b>刷真题</b>：一章学完，去真题库做该章历年真题，完成「学—练—测」闭环。</li>
      </ol>`;
    frag.appendChild(tip);
    return frag;
  }

  function pathNode(ch, i) {
    const st = chapterStats(ch);
    const node = el("button", "lpath-node st" + st.status);
    node.innerHTML = `
      <span class="lp-dot">${st.status === 2 ? "✓" : i + 1}</span>
      <span class="lp-main">
        <span class="lp-title">${esc(ch.title)}</span>
        <span class="lp-sub">${esc(ch.bookCh)} · 教材${esc(ch.bookPages)} · ${st.total} 知识点 · ${st.exTotal} 道例题</span>
        <span class="lp-bar"><span class="lp-fill" style="width:${st.pct}%"></span></span>
      </span>
      <span class="lp-state">${st.status === 2 ? "已完成" : (st.status === 1 ? "学习中 " + st.pct + "%" : "未开始")}</span>`;
    node.addEventListener("click", () => { location.hash = "learn/" + ch.id; });
    return node;
  }

  /* ---------- learn chapter ---------- */
  function renderLearnChapter(ch, focusSi) {
    const frag = document.createDocumentFragment();

    const back = el("a", "learn-back", "← 返回学习路径");
    back.href = "#/learn";
    frag.appendChild(back);

    const head = el("div", "card learn-ch-head");
    head.innerHTML = `
      <div class="lch-top">
        <h2>${esc(ch.title)}</h2>
        <span class="lch-ref">${esc(ch.bookCh)} · 教材${esc(ch.bookPages)}</span>
      </div>
      <p class="lch-lead">${esc(ch.lead)}</p>
      <div class="lch-progress">
        <span class="lch-bar"><span class="lch-fill"></span></span>
        <span class="lch-pct"></span>
      </div>`;
    frag.appendChild(head);

    ch.sections.forEach((sec, si) => {
      const sw = el("div", "lsec");
      sw.dataset.si = si;
      const shead = el("div", "lsec-head");
      shead.innerHTML = `<span class="lsec-title">${esc(sec.title)}</span>
        <span class="lsec-ref">${esc(sec.bookRef || "")}</span>
        <span class="lsec-pct"></span>`;
      sw.appendChild(shead);

      sec.points.forEach((p, pi) => {
        sw.appendChild(lessonEl(ch, p, gidxOf(ch, si, pi)));
      });
      if (sec.examples && sec.examples.length) {
        const exwrap = el("div", "lex-wrap");
        exwrap.appendChild(el("div", "lex-wrap-title", `教材例题（${sec.examples.length}）· 先自己做再看解法`));
        sec.examples.forEach(x => exwrap.appendChild(learnExampleEl(ch, x)));
        sw.appendChild(exwrap);
      }
      frag.appendChild(sw);
    });

    const banner = el("div", "complete-banner");
    banner.innerHTML = `
      <div class="cb-title">本章知识点全部学完！</div>
      <div class="cb-p">知识点已全部打卡。趁热打铁，去做本章历年真题，检验学习效果。</div>
      <div class="cb-actions">
        <a class="cb-btn primary" href="#/bank/${encodeURIComponent(ch.title)}">做本章真题</a>
        <a class="cb-btn" href="#/learn">返回学习路径</a>
      </div>`;
    frag.appendChild(banner);

    // 填充所有进度显示
    requestAnimationFrame(() => refreshLearnChrome(ch));

    // 从「继续学习」进入：展开并滚动到第一个未打卡知识点
    if (focusPending === ch.id) {
      requestAnimationFrame(() => {
        const first = app.querySelector(".lesson:not(.mastered)");
        if (first) {
          first.classList.add("open");
          first.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      });
      focusPending = null;
    }
    // 从考纲导航进入：定位到指定考点小节
    if (focusSi != null && ch.sections[focusSi]) {
      requestAnimationFrame(() => {
        const secEl = app.querySelector('.lsec[data-si="' + focusSi + '"]');
        if (!secEl) return;
        secEl.classList.add("focus");
        const firstUndone = secEl.querySelector(".lesson:not(.mastered)");
        if (firstUndone) firstUndone.classList.add("open");
        secEl.scrollIntoView({ behavior: "smooth", block: "start" });
        setTimeout(() => secEl.classList.remove("focus"), 2200);
      });
    }
    return frag;
  }

  function gidxOf(ch, si, pi) {
    let g = 0;
    for (let i = 0; i < si; i++) g += ch.sections[i].points.length;
    return g + pi;
  }

  function lessonEl(ch, p, gidx) {
    const done = isPointDone(ch.id, gidx);
    const item = el("div", "lesson" + (done ? " mastered" : ""));
    item.dataset.gidx = gidx;
    item.innerHTML = `
      <div class="lesson-head">
        <span class="lesson-check" title="打卡">${done ? "✓" : ""}</span>
        <span class="lesson-title">${esc(p.title)}</span>
        ${p.easyWrong ? '<span class="lesson-tag">易错</span>' : ""}
        <span class="lesson-arrow">▶</span>
      </div>
      <div class="lesson-body"></div>`;
    const body = item.querySelector(".lesson-body");
    body.appendChild(renderBlocks(p.blocks || []));
    if (p.easyWrong) {
      body.appendChild(el("div", "callout warn",
        `<span class="ct">注意</span>${esc(p.easyWrong)}`));
    }
    const markBtn = el("button", "mark-btn", done ? "已打卡 ✓（点击取消）" : "我已掌握，打卡");
    body.appendChild(markBtn);

    const lhead = item.querySelector(".lesson-head");
    lhead.addEventListener("click", e => {
      if (e.target.closest(".lesson-check")) return;
      item.classList.toggle("open");
    });
    item.querySelector(".lesson-check").addEventListener("click", e => {
      e.stopPropagation();
      togglePoint(ch, gidx, item);
    });
    markBtn.addEventListener("click", () => togglePoint(ch, gidx, item));
    return item;
  }

  function togglePoint(ch, gidx, item) {
    const k = pkey(ch.id, gidx);
    const now = !learnState.points[k];
    if (now) learnState.points[k] = true; else delete learnState.points[k];
    saveLearnState();
    item.classList.toggle("mastered", now);
    item.querySelector(".lesson-check").textContent = now ? "✓" : "";
    item.querySelector(".mark-btn").textContent = now ? "已打卡 ✓（点击取消）" : "我已掌握，打卡";
    refreshLearnChrome(ch);
  }

  function learnExampleEl(ch, x) {
    const done = isExampleDone(ch.id, x.no);
    const card = el("div", "lex-card" + (done ? " mastered" : ""));
    card.innerHTML = `
      <div class="lex-meta">
        <span class="lex-no">${esc(x.no)}</span>
        <span class="lex-src">${esc(x.src || "")}</span>
        <span class="lex-state">${done ? "已会 ✓" : "待练习"}</span>
      </div>
      <div class="lex-stem">${esc(x.stem)}</div>
      <div class="lex-tip">先自己动手做一做，再对教材解法。</div>
      <button class="reveal-btn">查看教材解法</button>
      <div class="answer-box">
        <div class="al">教材解法</div>
        <div class="ab">${x.solution ? answerBody(x.solution) : "（资料上解法依赖图示，此处省略）"}</div>
      </div>
      <button class="lex-mark">${done ? "这道题我会了 ✓（取消）" : "这道题我会了"}</button>`;
    const btn = card.querySelector(".reveal-btn");
    const box = card.querySelector(".answer-box");
    btn.addEventListener("click", () => {
      const open = box.classList.toggle("open");
      btn.textContent = open ? "收起解法" : "查看教材解法";
    });
    card.querySelector(".lex-mark").addEventListener("click", () => {
      const k = ekey(ch.id, x.no);
      const now = !learnState.examples[k];
      if (now) learnState.examples[k] = true; else delete learnState.examples[k];
      saveLearnState();
      card.classList.toggle("mastered", now);
      card.querySelector(".lex-state").textContent = now ? "已会 ✓" : "待练习";
      card.querySelector(".lex-mark").textContent = now ? "这道题我会了 ✓（取消）" : "这道题我会了";
      refreshLearnChrome(ch);
    });
    return card;
  }

  function refreshLearnChrome(ch) {
    const st = chapterStats(ch);
    const fill = app.querySelector(".lch-fill");
    if (fill) fill.style.width = st.pct + "%";
    const pctEl = app.querySelector(".lch-pct");
    if (pctEl) pctEl.textContent = `知识点 ${st.done}/${st.total} · 例题 ${st.exDone}/${st.exTotal}`;
    ch.sections.forEach((sec, si) => {
      const secEl = app.querySelector('.lsec[data-si="' + si + '"]');
      if (!secEl) return;
      const pTotal = secEl.querySelectorAll(".lesson").length;
      const pDone = secEl.querySelectorAll(".lesson.mastered").length;
      const xTotal = secEl.querySelectorAll(".lex-card").length;
      const xDone = secEl.querySelectorAll(".lex-card.mastered").length;
      const pctEl2 = secEl.querySelector(".lsec-pct");
      pctEl2.textContent = xTotal
        ? `${pDone}/${pTotal} 知识点 · ${xDone}/${xTotal} 例题`
        : `${pDone}/${pTotal} 知识点`;
    });
    const banner = app.querySelector(".complete-banner");
    if (banner) banner.classList.toggle("show", st.total > 0 && st.done === st.total);
  }

  function renderLearn(arg) {
    const m = /^(ch\d+)(?:\/(s\d+))?$/.exec(arg || "");
    if (m) {
      const ch = LEARN.chapters.find(c => c.id === m[1]);
      if (ch) return renderLearnChapter(ch, m[2] ? parseInt(m[2].slice(1), 10) : null);
    }
    focusPending = null;
    return renderLearnHome();
  }

  /* =========================================================
   * VIEW: source（真题溯源：真题 ↔ 教材例题）
   * ========================================================= */
  const REL_META = {
    "原题": { cls: "rel-origin", txt: "原题" },
    "改编": { cls: "rel-adapt", txt: "改编" },
    "课后习题": { cls: "rel-exercise", txt: "课后习题" },
    "原创": { cls: "rel-new", txt: "原创" },
    "概念": { cls: "rel-concept", txt: "概念" },
  };

  function renderSource(arg) {
    /* 教材例题索引 exNo -> example */
    const exMap = {};
    LEARN.chapters.forEach(c => c.sections.forEach(s =>
      (s.examples || []).forEach(x => { exMap[x.no] = Object.assign({}, x, { chapter: c.title, section: s.title }); })
    ));

    const relStats = {};
    SOURCE.forEach(it => relStats[it.rel] = (relStats[it.rel] || 0) + 1);

    let relFilter = null;
    if (arg && REL_META[arg]) relFilter = arg;

    const frag = document.createDocumentFragment();

    const head = el("div", "card src-head");
    head.innerHTML = `
      <h2>真题溯源</h2>
      <p>把 2018–2023 年中央民族大学真题逐题溯源到李春葆《数据结构教程》（第六版）：<b>主观题</b>（算法设计 + 解答，${SOURCE.filter(i => i.rel !== "概念").length} 道）对应教材例题，标「原题 / 改编 / 课后习题 / 原创」；<b>选择题</b>（${SOURCE.filter(i => i.rel === "概念").length} 道）直接考察教材概念与公式，标「概念」并给出知识点。</p>
      <div class="src-facts">
        ${Object.keys(REL_META).map(k =>
          `<button class="src-fact ${REL_META[k].cls}${relFilter === k ? " on" : ""}" data-rel="${k}">
            ${REL_META[k].txt}<b>${relStats[k] || 0}</b>
          </button>`).join("")}
        <button class="src-fact all${relFilter === null ? " on" : ""}" data-rel="">全部<b>${SOURCE.length}</b></button>
      </div>`;
    frag.appendChild(head);

    /* 筛选点击 */
    head.querySelectorAll(".src-fact").forEach(btn => {
      btn.addEventListener("click", () => {
        relFilter = btn.dataset.rel || null;
        location.hash = relFilter ? ("source/" + relFilter) : "source";
        showView("source", relFilter || undefined);
      });
    });

    const list = el("div", "src-list");
    let shown = 0;
    SOURCE.forEach(it => {
      if (relFilter && it.rel !== relFilter) return;
      shown++;
      const q = QMAP[it.qid];
      const ex = it.exNo ? exMap[it.exNo] : null;
      const rm = REL_META[it.rel] || { cls: "", txt: it.rel };

      const item = el("div", "src-item");
      item.innerHTML = `<div class="src-bar">
          <span class="src-rel ${rm.cls}">${esc(rm.txt)}</span>
          <span class="src-note">${esc(it.note)}</span>
        </div>`;

      /* 真题卡片 */
      item.appendChild(questionCard(q));

      /* 对应教材例题 */
      if (ex) {
        const arrow = el("div", "src-arrow", "↓ 对应教材例题");
        item.appendChild(arrow);
        const exCard = el("div", "src-example");
        exCard.innerHTML = `<div class="src-ex-head">
            <span class="src-ex-no">${esc(ex.no)}</span>
            <span class="src-ex-sec">${esc(ex.chapter)} · ${esc(ex.section)}</span>
          </div>`;
        const exq = el("div", "qcard src-ex-q");
        exq.innerHTML = `<div class="qmeta">${badge("教材例题", "year")}${typeBadgeHtml(ex.type)}</div>
          <div class="qstem">${esc(ex.stem)}</div>
          <button class="reveal-btn">查看解法</button>
          <div class="answer-box">
            <div class="al">解法</div>
            <div class="ab">${esc(ex.solution || "（资料上解法依赖图示，此处省略）")}</div>
          </div>`;
        const b2 = exq.querySelector(".reveal-btn");
        const bx = exq.querySelector(".answer-box");
        b2.addEventListener("click", () => {
          const open = bx.classList.toggle("open");
          b2.textContent = open ? "收起解法" : "查看解法";
        });
        exCard.appendChild(exq);
        item.appendChild(exCard);
      } else if (it.rel === "概念") {
        /* 选择题：直接摘录对应考点的核心知识点与易错提醒 */
        const v = TOPICMAP[it.qid];
        const sk = v ? (SKILLS[v[0] + "~" + v[1]] || null) : null;
        if (sk) {
          const box = el("div", "src-quote");
          box.appendChild(el("div", "sq-k", "核心知识点"));
          box.appendChild(el("ul", "sq-list",
            (sk.core || []).map(t => `<li>${esc(t)}</li>`).join("")));
          if (sk.traps && sk.traps.length) {
            box.appendChild(el("div", "sq-k", "易错提醒"));
            box.appendChild(el("ul", "sq-list traps",
              sk.traps.map(t => `<li>${esc(t)}</li>`).join("")));
          }
          item.appendChild(box);
        } else {
          item.appendChild(el("div", "src-none", "选择题考察教材概念/公式。"));
        }
      } else {
        item.appendChild(el("div", "src-none",
          it.rel === "原创" ? "教材例题与常见题集均未见，属出题组新出题。"
            : "教材例题未直接覆盖，见教材对应章节的基本运算与课后习题。"));
      }

      list.appendChild(item);
    });

    const countEl2 = el("div", "result-count", `共 ${shown} 题`);
    frag.appendChild(countEl2);
    frag.appendChild(list);

    return frag;
  }

  /* =========================================================
   * VIEW: chuanjiang（真题串讲：讲考点 → 拆解真题 → 刷真题）
   * ========================================================= */
  const LS_CJ = "ds_chuanjiang_v1";
  function loadCjState() {
    try { return JSON.parse(localStorage.getItem(LS_CJ) || "{}"); } catch (e) { return {}; }
  }
  let cjState = loadCjState();
  function saveCjState() { try { localStorage.setItem(LS_CJ, JSON.stringify(cjState)); } catch (e) {} }
  const isQDone = (qid) => !!cjState[qid];

  /* ---------- 真题迁移：用前五年真题解决 2023 ---------- */
  const TRANSFER = window.TRANSFER || [];
  const T_RULES = window.TRANSFER_RULES || [];
  const T_META = {
    "完全": { cls: "rel-full", txt: "完全覆盖" },
    "相关": { cls: "rel-relate", txt: "高度相关" },
    "组合": { cls: "rel-combo", txt: "组合新题" },
    "迁移": { cls: "rel-migrate", txt: "需迁移" }
  };

  function renderTransfer(arg) {
    const items = TRANSFER.filter(t => t.qid !== "_conclusion");
    const stats = {};
    items.forEach(t => { stats[t.rel] = (stats[t.rel] || 0) + 1; });
    let relFilter = null;
    if (arg && T_META[arg]) relFilter = arg;

    const frag = document.createDocumentFragment();

    const solved = (stats["完全"] || 0) + (stats["相关"] || 0) + (stats["组合"] || 0);
    const head = el("div", "card src-head");
    head.innerHTML = `
      <h2>真题迁移 · 用前五年真题解决 2023</h2>
      <p>逐题比对 2018–2022 年真题与 2023 年真题：每道 2023 年题目下方列出<b>可解决它的往年题目及其知识点</b>。结论：${items.length} 题中有 <b>${solved} 题</b>可直接由往年知识点解决，仅 ${stats["迁移"] || 0} 题需要技巧迁移——先把前五年真题吃透，再做新一年真题。</p>
      <div class="src-facts">
        ${Object.keys(T_META).map(k =>
          `<button class="src-fact ${T_META[k].cls}${relFilter === k ? " on" : ""}" data-rel="${k}">${T_META[k].txt}<b>${stats[k] || 0}</b></button>`).join("")}
        <button class="src-fact all${relFilter === null ? " on" : ""}" data-rel="">全部<b>${items.length}</b></button>
      </div>`;
    frag.appendChild(head);
    head.querySelectorAll(".src-fact").forEach(btn => {
      btn.addEventListener("click", () => {
        const r = btn.dataset.rel || null;
        location.hash = r ? ("transfer/" + r) : "transfer";
        showView("transfer", r || undefined);
      });
    });

    if (T_RULES.length) {
      const rc = el("div", "card");
      rc.innerHTML = "<h2>六条规律</h2>";
      T_RULES.forEach(r => rc.appendChild(el("p", "t-rule", esc(r))));
      frag.appendChild(rc);
    }

    const list = el("div", "src-list");
    items.forEach(t => {
      if (relFilter && t.rel !== relFilter) return;
      const q = QMAP[t.qid];
      const rm = T_META[t.rel] || { cls: "", txt: t.rel };
      const item = el("div", "src-item");
      item.innerHTML = `<div class="src-bar">
          <span class="src-rel ${rm.cls}">${esc(rm.txt)}</span>
          <span class="src-note">${esc(t.chapter)} · ${esc(t.topic)}</span>
        </div>`;

      const split = el("div", "t-split");

      /* 左栏：往届题目（含答案）+ 解题知识点 + 总体技巧 */
      const left = el("div", "t-col");
      left.appendChild(el("div", "t-col-h", "往届题目 · 能解本题的知识点"));
      t.refs.forEach(r => {
        const wrapEl = el("div", "t-ref");
        wrapEl.appendChild(el("div", "t-ref-kp",
          `【${r.y}年真题 ${r.no}】${esc(r.kp)}`));
        const q0 = QMAP[r.y + "-" + r.no];
        if (q0) wrapEl.appendChild(questionCard(q0));
        left.appendChild(wrapEl);
      });
      if (t.note) {
        const tech = el("div", "t-tech");
        tech.innerHTML = `<div class="t-tech-h">总体技巧 · 如何用上面的题解 2023</div>
          <div class="t-tech-b">${esc(t.note)}</div>`;
        left.appendChild(tech);
      }

      /* 右栏：2023 年真题 */
      const right = el("div", "t-col");
      right.appendChild(el("div", "t-col-h t-col-h23", "2023 年真题"));
      if (q) right.appendChild(questionCard(q));

      split.appendChild(left);
      split.appendChild(right);
      item.appendChild(split);
      list.appendChild(item);
    });
    if (!list.childNodes.length) list.appendChild(el("div", "src-none", "该类别暂无题目"));
    frag.appendChild(list);

    return frag;
  }

  /* ---------- 必背模板：结构体与基础操作 ---------- */
  const TPL = window.TPL || [];

  function tplCodeBlock(title, code) {
    const wrapEl = el("div", "bk");
    if (title) wrapEl.appendChild(el("div", "code-title", esc(title)));
    wrapEl.appendChild(el("pre", "code-block", hlC(code)));
    return wrapEl;
  }

  function renderTemplates() {
    const frag = document.createDocumentFragment();
    const head = el("div", "card src-head");
    head.innerHTML = `<h2>必背模板 · 结构体与基础操作</h2>
      <p>算法设计题的得分公式 = <b>默写结构定义 + 基础操作封装 + 主算法逻辑</b>。下面按章整理必须能默写的抽象数据结构、常用操作封装和真题考频（依据民大 2018–2023 真题逐题统计）。考场上先默写模板，再填主算法，与网站答案「基础操作封装 + 主算法」的两段式完全对应。</p>`;
    frag.appendChild(head);

    const fc = el("div", "card");
    fc.appendChild(el("h2", null, "真题考频总览（2018–2023）"));
    fc.appendChild(el("table", "data",
      `<thead><tr><th>章节</th><th>优先级</th><th>选择</th><th>解答</th><th>算法</th><th>算法/主观题出现年份</th></tr></thead>
       <tbody>` + TPL.map(t =>
        `<tr><td>${esc(t.ch)}</td><td>${"★".repeat(t.level)}</td><td>${t.freq.sel}</td><td>${t.freq.solve}</td><td>${t.freq.algo}</td><td>${esc(t.freq.algoYears)}</td></tr>`).join("") +
      `</tbody>`));
    TPL.filter(t => t.level >= 4).forEach(t =>
      fc.appendChild(el("p", "t-rule", `${esc(t.ch)}：${esc(t.freq.desc)}`)));
    frag.appendChild(fc);

    TPL.forEach(t => {
      const card = el("div", "card");
      card.appendChild(el("h2", null, `${esc(t.ch)}　${"★".repeat(t.level)}`));
      card.appendChild(el("p", "t-rule", esc(t.freq.desc)));

      if (t.structs.length) {
        const f1 = document.createDocumentFragment();
        t.structs.forEach(s => f1.appendChild(tplCodeBlock(s.name, s.code)));
        const s1 = toggleSection("必背结构定义（先默写）", f1, t.level >= 4);
        card.appendChild(s1.btn); card.appendChild(s1.body);
      }
      if (t.ops.length) {
        const f2 = document.createDocumentFragment();
        t.ops.forEach(o => f2.appendChild(tplCodeBlock(o.name, o.code)));
        const s2 = toggleSection("常用基础操作封装（可直接引用）", f2, true);
        card.appendChild(s2.btn); card.appendChild(s2.body);
      }
      if (t.tips.length) {
        const f3 = document.createDocumentFragment();
        const ul = el("ul", "tpl-tips");
        t.tips.forEach(x => ul.appendChild(el("li", null, esc(x))));
        f3.appendChild(ul);
        const s3 = toggleSection("默写要点与真题提示", f3, false);
        card.appendChild(s3.btn); card.appendChild(s3.body);
      }
      frag.appendChild(card);
    });
    return frag;
  }

  const SOURCEMAP = {};
  SOURCE.forEach(it => { SOURCEMAP[it.qid] = it; });

  function renderChuanjiang(arg) {
    const chapters = LEARN.chapters;
    const parts = (arg || "").split("/").filter(Boolean);
    const ch = chapters.find(c => c.id === parts[0]) || chapters[0];
    const siNum = parseInt(parts[1], 10);
    const si = (!isNaN(siNum) && siNum >= 0 && siNum < ch.sections.length) ? siNum : null;

    const exMap = {};
    chapters.forEach(c => c.sections.forEach(s =>
      (s.examples || []).forEach(x => { exMap[x.no] = Object.assign({}, x, { chapter: c.title, section: s.title }); })
    ));

    const frag = document.createDocumentFragment();

    const head = el("div", "card cj-head");
    head.innerHTML = `<h2>真题串讲</h2>
      <p>按考纲考点串讲：先吃透本考点的核心知识点与解题模板，再看懂每道真题的考点拆解与母题例题，最后一口气刷完本考点历年真题。</p>`;
    frag.appendChild(head);

    const layout = el("div", "nav-layout");

    const side = el("aside", "nav-side");
    chapters.forEach((c, i) => {
      let qn = 0;
      Object.keys(NAVQ[c.id] || {}).forEach(k => { qn += NAVQ[c.id][k].length; });
      const b = el("button", "nav-ch-btn" + (c.id === ch.id ? " on" : ""));
      b.innerHTML = `<span class="nc-n">${i + 1}</span>
        <span class="nc-main"><span class="nc-t">${esc(c.title)}</span>
        <span class="nc-s">${c.sections.length} 考点 · ${qn} 真题</span></span>`;
      b.addEventListener("click", () => { location.hash = "chuanjiang/" + c.id; });
      side.appendChild(b);
    });
    layout.appendChild(side);

    const main = el("div", "nav-main");

    const secRow = el("div", "cj-sec-row");
    ch.sections.forEach((sec, idx) => {
      const qs = (NAVQ[ch.id] || {})[idx] || [];
      const btn = el("button", "cj-sec-btn" + (si === idx ? " on" : ""),
        `${idx + 1}. ${esc(sec.title)}<i>${qs.length} 题</i>`);
      btn.addEventListener("click", () => { location.hash = `chuanjiang/${ch.id}/${idx}`; });
      secRow.appendChild(btn);
    });
    main.appendChild(secRow);

    if (si === null) {
      main.appendChild(el("div", "card cj-tip", "请在上方选择一个考点，开始「讲 → 拆解 → 刷题」的串讲流程。"));
      layout.appendChild(main);
      frag.appendChild(layout);
      return frag;
    }

    const sec = ch.sections[si];
    const key = ch.id + "~" + si;
    const sk = SKILLS[key] || null;
    const qs = (NAVQ[ch.id] || {})[si] || [];

    const teach = el("div", "card cj-teach");
    teach.innerHTML = `<div class="cj-sec-title">${esc(ch.id.replace("ch", ""))}-${si + 1} · ${esc(sec.title)}</div>`;
    if (sk) {
      const box = el("div", "nsec-skill");
      box.appendChild(el("div", "nsk-h", "考点精讲 · 应试技巧"));
      if (sk.ask) box.appendChild(el("div", "nsk-ask",
        `<span class="nsk-k">常见问法</span>${esc(sk.ask)}`));
      if (sk.core && sk.core.length) {
        box.appendChild(el("div", "nsk-k", "核心知识点"));
        box.appendChild(el("ul", "nsk-list", sk.core.map(t => `<li>${esc(t)}</li>`).join("")));
      }
      if (sk.steps && sk.steps.length) {
        box.appendChild(el("div", "nsk-k", "解题步骤 / 答题模板"));
        box.appendChild(el("ol", "nsk-list", sk.steps.map(t => `<li>${esc(t)}</li>`).join("")));
      }
      if (sk.traps && sk.traps.length) {
        box.appendChild(el("div", "nsk-k", "易错提醒"));
        box.appendChild(el("ul", "nsk-list traps", sk.traps.map(t => `<li>${esc(t)}</li>`).join("")));
      }
      teach.appendChild(box);
    } else {
      teach.appendChild(el("div", "nsk-ask", "本考点暂无精讲，请参考教材对应章节。"));
    }
    main.appendChild(teach);

    const practice = el("div", "card cj-practice");
    practice.appendChild(el("div", "cj-pr-head",
      `<span class="cj-pr-title">真题实战</span><span class="cj-pr-count">共 ${qs.length} 题 · 逐题拆解后即可作答</span>`));

    if (qs.length) {
      const bar = el("div", "cj-progress");
      const barFill = el("div", "cj-progress-fill");
      bar.appendChild(barFill);
      practice.appendChild(bar);
      const barTxt = el("div", "cj-progress-txt");
      practice.appendChild(barTxt);
      function refreshProgress() {
        const d = qs.filter(q => isQDone(q.id)).length;
        barFill.style.width = (d / qs.length * 100) + "%";
        barTxt.textContent = `已做 ${d} / ${qs.length} 题` + (d === qs.length ? " · 全部完成 ✓" : "");
      }

      qs.forEach(q => {
        const item = el("div", "cj-item" + (isQDone(q.id) ? " done" : ""),
          `<span class="cj-done-tag">✓ 已做</span>`);

        const src = SOURCEMAP[q.id];
        if (src) {
          const ex = src.exNo ? exMap[src.exNo] : null;
          const txt = ex ? `母题例题 ${esc(ex.no)} · ${esc(src.note)}` : esc(src.note);
          item.appendChild(el("div", "cj-brief",
            `<span class="cj-brief-rel">${esc(src.rel)}</span><span class="cj-brief-txt">${txt}</span>`));
        }

        if (src && src.exNo && exMap[src.exNo]) {
          const ex = exMap[src.exNo];
          const exToggle = el("button", "cj-ex-toggle", `看母题例题 ${esc(ex.no)} · 先学会再做 ▾`);
          const exBox = el("div", "cj-ex-box");
          exBox.style.display = "none";
          const exq = el("div", "qcard src-ex-q");
          exq.innerHTML = `<div class="qmeta">${badge("教材例题", "year")}${typeBadgeHtml(ex.type)}</div>
            <div class="qstem">${esc(ex.stem)}</div>
            <button class="reveal-btn">查看解法</button>
            <div class="answer-box"><div class="al">解法</div><div class="ab">${esc(ex.solution || "（资料上解法依赖图示，此处省略）")}</div></div>`;
          const b2 = exq.querySelector(".reveal-btn");
          const bx = exq.querySelector(".answer-box");
          b2.addEventListener("click", () => {
            const o = bx.classList.toggle("open");
            b2.textContent = o ? "收起解法" : "查看解法";
          });
          exBox.appendChild(exq);
          exToggle.addEventListener("click", () => {
            const show = exBox.style.display === "none";
            exBox.style.display = show ? "" : "none";
            exToggle.textContent = show ? `收起母题例题 ${esc(ex.no)} ▴` : `看母题例题 ${esc(ex.no)} · 先学会再做 ▾`;
          });
          item.appendChild(exToggle);
          item.appendChild(exBox);
        }

        const qcard = questionCard(q);
        const rbtn = qcard.querySelector(".reveal-btn");
        rbtn.addEventListener("click", () => {
          if (!isQDone(q.id)) { cjState[q.id] = true; saveCjState(); }
          item.classList.add("done");
          refreshProgress();
        });
        item.appendChild(qcard);

        practice.appendChild(item);
      });

      refreshProgress();
    } else {
      practice.appendChild(el("div", "cj-empty",
        "本考点在现有真题库中暂无对应真题，可先掌握上方知识点，或到「考纲导航」查看本考点押题。"));
    }

    main.appendChild(practice);
    layout.appendChild(main);
    frag.appendChild(layout);
    return frag;
  }

  /* =========================================================
   * VIEW: plan（冲刺提分：90 → 120 → 150 渐进式）
   * ========================================================= */
  function renderPlan() {
    const frag = document.createDocumentFragment();
    const head = el("div", "card plan-head");
    head.innerHTML = `<h2>${esc(PLAN.title)}</h2><p>${esc(PLAN.subtitle)}</p>`;
    frag.appendChild(head);

    PLAN.tiers.forEach((t, i) => {
      const card = el("div", "card plan-tier");
      card.appendChild(el("div", "plan-tier-hd",
        `<span class="plan-score">${esc(t.score)}</span><span class="plan-label">${esc(t.label)}</span><span class="plan-days">${esc(t.days)}</span>`));
      card.appendChild(el("div", "plan-target", `目标拆解：${esc(t.target)}`));
      card.appendChild(el("div", "plan-idea", esc(t.idea)));

      if (t.choice && t.choice.length) {
        card.appendChild(el("div", "plan-sec-h", "选择题主攻"));
        const ul = el("ul", "plan-list");
        t.choice.forEach(c => {
          ul.appendChild(el("li", "", `<b>${esc(c.ch)}</b>：${esc(c.items.join(" / "))}`));
        });
        card.appendChild(ul);
      }
      if (t.templates && t.templates.length) {
        card.appendChild(el("div", "plan-sec-h", "必背模板（点开看代码 / 步骤）"));
        const ol = el("ol", "plan-list plan-tpl");
        t.templates.forEach(tpl => {
          const li = el("li");
          li.appendChild(el("span", "", `<b>${esc(tpl.name)}</b>${tpl.note ? " · " + esc(tpl.note) : ""}`));
          if (tpl.code) {
            const btn = el("button", "plan-code-toggle", "查看代码 ▾");
            const pre = el("pre", "plan-code");
            pre.textContent = tpl.code;
            pre.style.display = "none";
            btn.addEventListener("click", () => {
              const show = pre.style.display === "none";
              pre.style.display = show ? "block" : "none";
              btn.textContent = show ? "收起 ▴" : "查看代码 ▾";
            });
            li.appendChild(btn);
            li.appendChild(pre);
          }
          ol.appendChild(li);
        });
        card.appendChild(ol);
      }
      if (t.skip && t.skip.length) {
        card.appendChild(el("div", "plan-sec-h", "本档可放弃"));
        card.appendChild(el("div", "plan-skip",
          t.skip.map(s => `<span class="plan-chip">${esc(s)}</span>`).join("")));
      }
      if (t.steps && t.steps.length) {
        card.appendChild(el("div", "plan-sec-h", "每日安排"));
        const steps = el("div", "plan-steps");
        t.steps.forEach(s => {
          steps.appendChild(el("div", "plan-step",
            `<span class="plan-step-day">${esc(s.day)}</span><div class="plan-step-body"><b>${esc(s.title)}</b><div class="plan-step-desc">${esc(s.desc)}</div></div>`));
        });
        card.appendChild(steps);
      }
      frag.appendChild(card);
      if (i < PLAN.tiers.length - 1) {
        frag.appendChild(el("div", "plan-arrow", "进阶 ↓"));
      }
    });
    return frag;
  }

  /* =========================================================
   * VIEW: hot（高频考点：学了套路就会做同类题）
   * ========================================================= */
  function renderHot() {
    const frag = document.createDocumentFragment();
    const head = el("div", "card hot-head");
    head.innerHTML = `<h2>${esc(HOT.title)}</h2><p>${esc(HOT.subtitle)}</p>`;
    frag.appendChild(head);

    const QS = BANK.questions.filter(q => q.other === false && q.year >= 2019 && q.year <= 2023);

    HOT.items.forEach((h, idx) => {
      const card = el("div", "card hot-item");
      card.appendChild(el("div", "hot-hd",
        `<span class="hot-idx">${idx + 1}</span>` +
        `<span class="hot-name">${esc(h.name)}</span>` +
        `<span class="hot-freq">${esc(h.freq)}</span>` +
        `<span class="hot-ch">${esc(h.chapter)}</span>`));
      card.appendChild(el("div", "hot-idea", esc(h.idea)));

      const mBtn = el("button", "hot-toggle", "核心套路 ▾");
      const mBox = el("div", "hot-body");
      mBox.style.display = "none";
      const mPre = el("pre", "hot-method");
      mPre.textContent = h.method;
      mBox.appendChild(mPre);
      if (h.variants && h.variants.length) {
        mBox.appendChild(el("div", "hot-var", `同类变体：${h.variants.map(esc).join("、")}`));
      }
      mBtn.addEventListener("click", () => {
        const show = mBox.style.display === "none";
        mBox.style.display = show ? "" : "none";
        mBtn.textContent = show ? "收起套路 ▴" : "核心套路 ▾";
      });
      card.appendChild(mBtn);
      card.appendChild(mBox);

      const qs = QS.filter(q => h.match.some(k => (q.topic || "").includes(k)));
      if (qs.length) {
        const qBtn = el("button", "hot-toggle", `同类真题 ${qs.length} 题 ▾`);
        const qBox = el("div", "hot-qs");
        qBox.style.display = "none";
        qs.forEach(q => qBox.appendChild(questionCard(q)));
        qBtn.addEventListener("click", () => {
          const show = qBox.style.display === "none";
          qBox.style.display = show ? "" : "none";
          qBtn.textContent = show ? `收起真题 ▴` : `同类真题 ${qs.length} 题 ▾`;
        });
        card.appendChild(qBtn);
        card.appendChild(qBox);
      }
      frag.appendChild(card);
    });
    return frag;
  }

  /* =========================================================
   * VIEW: predict（分章节押题，带严谨推论）
   * ========================================================= */
  function renderPredict() {
    const frag = document.createDocumentFragment();
    const head = el("div", "card pred-head");
    head.innerHTML = `<h2>${esc(PREDICT.title)}</h2><p>${esc(PREDICT.subtitle)}</p>`;
    frag.appendChild(head);

    PREDICT.chapters.forEach(ch => {
      const card = el("div", "card pred-item");
      card.appendChild(el("div", "pred-hd",
        `<span class="pred-name">${esc(ch.name)}</span>` +
        `<span class="pred-score">${esc(ch.score)}</span>` +
        `<span class="pred-type">${esc(ch.type)}</span>`));

      card.appendChild(el("div", "pred-sec-h", "押题"));
      const plist = el("ul", "pred-list");
      ch.predicts.forEach(pr => {
        const tag = pr.t === "选择题" ? "xz" : pr.t === "算法设计题" ? "sf" : "jd";
        const li = el("li");
        li.innerHTML = `<span class="pred-tag pred-${tag}">${esc(pr.t)}</span>` +
          `<span class="pred-point">${esc(pr.p)}</span>` +
          `<span class="pred-prob">${esc(pr.prob)}</span>`;
        plist.appendChild(li);
      });
      card.appendChild(plist);

      card.appendChild(el("div", "pred-sec-h", "严谨推论"));
      const rlist = el("ul", "pred-reason");
      ch.reasoning.forEach(r => rlist.appendChild(el("li", "", r)));
      card.appendChild(rlist);

      frag.appendChild(card);
    });
    return frag;
  }

  /* =========================================================
   * VIEW: cheat（保底 80 分精简复习资料 + 覆盖验证）
   * ========================================================= */
  function renderCheat() {
    const frag = document.createDocumentFragment();
    const head = el("div", "card cheat-head");
    head.innerHTML = `<h2>${esc(CHEAT.title)}</h2><p>${esc(CHEAT.subtitle)}</p>`;
    frag.appendChild(head);

    const QS = BANK.questions.filter(q => q.other === false && q.year >= 2019 && q.year <= 2023);
    const QMAP = {};
    BANK.questions.forEach(q => QMAP[q.id] = q);
    const allItems = CHEAT.sections.flatMap(s => s.items);
    const coveredSet = new Set();
    allItems.forEach(it => QS.filter(q => it.match.some(k => (q.topic || "").includes(k))).forEach(q => coveredSet.add(q.id)));
    const cov = [...coveredSet].map(id => QMAP[id]);
    const total = cov.reduce((s, q) => s + (q.score || 0), 0);
    const years = [2019, 2020, 2021, 2022, 2023];
    const perYear = years.map(y => cov.filter(q => q.year === y).reduce((s, q) => s + (q.score || 0), 0));
    const avg = Math.round(total / 5);

    const banner = el("div", "card cheat-banner");
    banner.innerHTML = `<div class="cheat-total">覆盖 <b>${coveredSet.size}</b> 道真题 · 5 年 <b>${total}</b> 分 · 年均 <b>${avg}</b> 分</div>` +
      `<div class="cheat-ok">保底 80 分 —— 达成（最低年份 ${Math.min(...perYear)} 分）</div>` +
      `<div class="cheat-years">${years.map((y, i) => `<span>${y} 年：${perYear[i]} 分</span>`).join("　")}</div>`;
    frag.appendChild(banner);

    CHEAT.sections.forEach(sec => {
      const card = el("div", "card cheat-sec");
      card.appendChild(el("div", "cheat-sec-h", esc(sec.name)));
      const list = el("div", "cheat-list");
      sec.items.forEach(it => {
        const item = el("div", "cheat-item");
        const matched = QS.filter(q => it.match.some(k => (q.topic || "").includes(k)));
        const mscore = matched.reduce((s, q) => s + (q.score || 0), 0);
        const hd = el("div", "cheat-item-hd");
        hd.innerHTML = `<span class="cheat-item-name">${esc(it.name)}</span>` +
          `<span class="cheat-item-cov">覆盖 ${matched.length} 题 · ${mscore} 分</span>`;
        item.appendChild(hd);
        item.appendChild(el("div", "cheat-item-method", esc(it.method)));
        if (it.key) item.appendChild(el("div", "cheat-item-key", `<b>解题关键：</b>${esc(it.key)}`));

        if (matched.length) {
          const d = matched[0];
          const dBtn = el("button", "cheat-toggle", "看解题示范 ▾");
          const dBox = el("div", "cheat-demo");
          dBox.style.display = "none";
          dBox.innerHTML = `<div class="cheat-demo-q"><b>例题（${esc(d.year)}）：</b>${esc(d.stem)}</div>` +
            (d.options ? `<div class="cheat-demo-o">${Object.entries(d.options).map(([k, v]) => `<span>${esc(k)}. ${esc(v)}</span>`).join("　")}</div>` : "") +
            `<div class="cheat-demo-a"><b>答案：</b>${esc(d.answer == null ? "（暂无）" : d.answer)}</div>` +
            (d.analysis ? `<div class="cheat-demo-x"><b>解析：</b>${esc(d.analysis)}</div>` : "");
          dBtn.addEventListener("click", () => {
            const show = dBox.style.display === "none";
            dBox.style.display = show ? "" : "none";
            dBtn.textContent = show ? "收起示范 ▴" : "看解题示范 ▾";
          });
          item.appendChild(dBtn);
          item.appendChild(dBox);

          const btn = el("button", "cheat-toggle", `做这 ${matched.length} 道真题 ▾`);
          const box = el("div", "cheat-qs");
          box.style.display = "none";
          matched.forEach(q => box.appendChild(questionCard(q)));
          btn.addEventListener("click", () => {
            const show = box.style.display === "none";
            box.style.display = show ? "" : "none";
            btn.textContent = show ? "收起 ▴" : `做这 ${matched.length} 道真题 ▾`;
          });
          item.appendChild(btn);
          item.appendChild(box);
        }
        list.appendChild(item);
      });
      card.appendChild(list);
      frag.appendChild(card);
    });
    return frag;
  }

  /* =========================================================
   * VIEW: backtest（押题回测 & 2027 预测）
   * ========================================================= */
  function renderBacktest() {
    const frag = document.createDocumentFragment();
    const head = el("div", "card bt-head");
    head.innerHTML = `<h2>${esc(BACKTEST.title)}</h2><p>${esc(BACKTEST.subtitle)}</p>`;
    frag.appendChild(head);

    const bt = BACKTEST.backtest;
    const btCard = el("div", "card");
    btCard.appendChild(el("h2", null, `回测：用 ${bt.train} 推 ${bt.predict}`));
    const sum = el("div", "bt-sum");
    sum.innerHTML = `<div class="bt-hit">${esc(bt.summary)}</div><div class="bt-note">${esc(bt.note)}</div>`;
    btCard.appendChild(sum);

    btCard.appendChild(el("div", "bt-sec-h", "算法设计题推断规律（训练集）"));
    const rl = el("ul", "bt-rule");
    bt.algoRule.forEach(r => rl.appendChild(el("li", "", r)));
    btCard.appendChild(rl);

    btCard.appendChild(el("div", "bt-sec-h", `${bt.predict} 逐题对照`));
    bt.questions.forEach(q => {
      const qcard = el("div", "bt-qg");
      qcard.appendChild(el("div", "bt-qg-hd", `<b>${esc(q.t)}</b> · ${esc(q.score)} · 命中 ${q.hit}/${q.hit + q.miss}`));
      const ql = el("div", "bt-qlist");
      q.list.forEach(([topic, hit]) => {
        ql.appendChild(el("span", "bt-q " + (hit ? "hit" : "miss"), (hit ? "✓ " : "✗ ") + esc(topic)));
      });
      qcard.appendChild(ql);
      btCard.appendChild(qcard);
    });
    frag.appendChild(btCard);

    const p27 = BACKTEST.predict2027;
    const pCard = el("div", "card");
    pCard.appendChild(el("h2", null, "2027 押题（用 2018–2023 推）"));
    pCard.appendChild(el("div", "bt-note", esc(p27.note)));
    pCard.appendChild(el("div", "bt-sec-h", "选择题"));
    pCard.appendChild(el("div", "bt-para", esc(p27.choice)));

    pCard.appendChild(el("div", "bt-sec-h", "算法设计题（押 4-5 道）"));
    const al = el("ul", "bt-pred");
    p27.algo.forEach(x => al.appendChild(el("li", "", `<span class="bt-p">${esc(x.p)}</span><span class="bt-prob">${esc(x.prob)}</span>`)));
    pCard.appendChild(al);

    pCard.appendChild(el("div", "bt-sec-h", "解答题（押 4-5 道）"));
    const jl = el("ul", "bt-pred");
    p27.jieda.forEach(x => jl.appendChild(el("li", "", `<span class="bt-p">${esc(x.p)}</span><span class="bt-prob">${esc(x.prob)}</span>`)));
    pCard.appendChild(jl);

    frag.appendChild(pCard);
    return frag;
  }

  /* =========================================================
   * VIEW: algo（算法母题：母题模板 + 变体拆解 + 押题）
   * ========================================================= */
  /* 力扣题号 → 英文 slug 映射（用于构造题面链接） */
  const LC_SLUG = {
    "21": "merge-two-sorted-lists", "88": "merge-sorted-array",
    "83": "remove-duplicates-from-sorted-list", "104": "maximum-depth-of-binary-tree",
    "111": "minimum-depth-of-binary-tree", "222": "count-complete-tree-nodes",
    "98": "validate-binary-search-tree", "230": "kth-smallest-element-in-a-bst",
    "938": "range-sum-of-bst", "876": "middle-of-the-linked-list",
    "1290": "convert-binary-number-in-a-linked-list-to-integer",
    "27": "remove-element", "26": "remove-duplicates-from-sorted-array",
    "41": "first-missing-positive", "743": "network-delay-time",
    "1971": "find-if-path-exists-in-graph", "200": "number-of-islands",
    "215": "kth-largest-element-in-an-array", "347": "top-k-frequent-elements",
    "704": "binary-search", "35": "search-insert-position",
    "234": "palindrome-linked-list", "20": "valid-parentheses",
    "226": "invert-binary-tree", "101": "symmetric-tree",
    "148": "sort-list", "147": "insertion-sort-list",
    "442": "find-all-duplicates-in-an-array", "448": "find-all-numbers-disappeared-in-an-array"
  };

  function renderAlgo(arg) {
    const frag = document.createDocumentFragment();
    const stat = ALGO.stat || {};
    const head = el("div", "card algo-head");
    head.innerHTML = `<h2>${esc(ALGO.title)}</h2><p>${esc(ALGO.subtitle)}</p>
      <div class="algo-stats">
        <span class="algo-stat">${esc(stat.years)} · ${esc(stat.total)} 道算法设计题</span>
        <span class="algo-stat">归纳 ${esc(stat.templates)} 个母题模板</span>
        <span class="algo-stat">覆盖 ${esc((stat.chapters || []).join(" / "))}</span>
      </div>`;
    frag.appendChild(head);

    const tpls = ALGO.templates || [];
    if (!tpls.length) {
      frag.appendChild(el("div", "card", "暂无算法母题数据。"));
      return frag;
    }

    tpls.forEach((tpl, idx) => {
      const card = el("div", "card algo-tpl");
      const hd = el("div", "algo-tpl-hd");
      hd.innerHTML = `<span class="algo-idx">${idx + 1}</span>
        <span class="algo-name">${esc(tpl.name)}</span>
        <span class="algo-ch">${esc(tpl.chapter)}</span>
        <span class="algo-freq">${esc(tpl.freq)}</span>`;
      card.appendChild(hd);

      /* 母题核心思路 */
      card.appendChild(el("div", "algo-core", `<b>母题核心</b>${esc(tpl.core)}`));

      /* 力扣对照 */
      if (tpl.lc && tpl.lc.items && tpl.lc.items.length) {
        const lcBox = el("div", "algo-lc");
        const lcTags = tpl.lc.items.map(it => {
          const slug = LC_SLUG[it.n] || "";
          const href = slug
            ? `https://leetcode.cn/problems/${slug}/`
            : `https://leetcode.cn/problemset/all/?search=${encodeURIComponent(it.n)}`;
          return `<a class="algo-lc-tag" href="${href}" target="_blank" rel="noopener" title="在力扣查看「${esc(it.t)}」">
            <span class="algo-lc-n">LC ${esc(it.n)}</span><span class="algo-lc-t">${esc(it.t)}</span><span class="algo-lc-d">${esc(it.d)}</span>
          </a>`;
        }).join("");
        lcBox.innerHTML = `<div class="algo-lc-hd">力扣对照</div>
          <div class="algo-lc-tags">${lcTags}</div>
          ${tpl.lc.note ? `<div class="algo-lc-note">${esc(tpl.lc.note)}</div>` : ""}`;
        card.appendChild(lcBox);
      }

      /* 母代码 */
      const mBtn = el("button", "algo-toggle", "母代码模板 ▾");
      const mBox = el("div", "algo-body");
      mBox.appendChild(el("pre", "algo-code", tpl.mother));
      mBtn.addEventListener("click", () => {
        const open = mBox.style.display === "none";
        mBox.style.display = open ? "" : "none";
        mBtn.textContent = open ? "收起母代码 ▴" : "母代码模板 ▾";
      });
      mBox.style.display = "none";
      card.appendChild(mBtn);
      card.appendChild(mBox);

      /* 真题变体拆解 */
      if (tpl.variants && tpl.variants.length) {
        card.appendChild(el("div", "algo-sec-h", `真题变体 · 怎么从母题变出来的（${tpl.variants.length} 道）`));
        const vList = el("div", "algo-vlist");
        tpl.variants.forEach(v => {
          const vi = el("div", "algo-v");
          vi.appendChild(el("div", "algo-v-hd",
            `<span class="algo-v-year">${esc(String(v.year))}</span><span class="algo-v-qid">${esc(v.qid)}</span><span class="algo-v-stem">${esc(v.stem)}</span>`));
          vi.appendChild(el("div", "algo-v-how", `<b>怎么变：</b>${v.how}`));
          if (v.code) {
            const vb = el("button", "algo-toggle algo-v-btn", "看变体代码 ▾");
            const vc = el("div", "algo-v-code");
            vc.appendChild(el("pre", "algo-code", v.code));
            vb.addEventListener("click", () => {
              const open = vc.style.display === "none";
              vc.style.display = open ? "" : "none";
              vb.textContent = open ? "收起代码 ▴" : "看变体代码 ▾";
            });
            vc.style.display = "none";
            vi.appendChild(vb);
            vi.appendChild(vc);
          }
          vList.appendChild(vi);
        });
        card.appendChild(vList);
      }

      /* 押题：其他考法 */
      if (tpl.predict && tpl.predict.length) {
        card.appendChild(el("div", "algo-sec-h", "押题 · 同类其他考法"));
        const pList = el("div", "algo-plist");
        tpl.predict.forEach(p => {
          pList.appendChild(el("div", "algo-p",
            `<div class="algo-p-t">${esc(p.t)}</div><div class="algo-p-how">${esc(p.how)}</div>`));
        });
        card.appendChild(pList);
      }

      frag.appendChild(card);
    });

    return frag;
  }

  /* =========================================================
   * VIEW: dati（大题专项：解答题 + 算法设计题 + 考点清单）
   * ========================================================= */
  function skillBadges(skills) {
    return (skills || []).map(s => `<span class="dati-skill">${esc(s)}</span>`).join("");
  }

  function kpList(title, items) {
    const box = el("div", "dati-kp");
    box.appendChild(el("div", "dati-kp-label", title));
    const ul = el("ul", "dati-list");
    items.forEach(i => ul.appendChild(el("li", null, esc(i))));
    box.appendChild(ul);
    return box;
  }

  function renderChecklist() {
    const frag = document.createDocumentFragment();
    DATI.checklist.forEach(c => {
      const card = el("div", "card dati-check");
      card.appendChild(el("div", "dati-check-hd",
        `<span class="dati-skill-label">${esc(c.skill)}</span><span class="dati-check-desc">${esc(c.desc)}</span>`));
      c.items.forEach((it, i) => {
        const item = el("div", "dati-check-item");
        const head = el("button", "dati-check-title",
          `<span class="dati-check-n">${i + 1}</span><span>${esc(it.name)}</span><span class="dati-check-years">${esc(it.years)}</span><span class="arrow">▶</span>`);
        const body = el("div", "dati-check-body");
        it.qids.forEach(qid => {
          const q = QMAP[qid];
          if (q) body.appendChild(questionCard(q));
        });
        if (it.gapId) {
          const gl = el("button", "dati-gap-link", "查看补盲知识点与示例 →");
          gl.addEventListener("click", ev => {
            ev.stopPropagation();
            const gid = it.gapId;
            location.hash = "dati/gap";
            setTimeout(() => {
              const node = document.getElementById("gap-" + gid);
              if (node) {
                node.scrollIntoView({ behavior: "smooth", block: "start" });
                node.classList.add("dati-flash");
                setTimeout(() => node.classList.remove("dati-flash"), 1800);
              }
            }, 120);
          });
          body.appendChild(gl);
        }
        head.addEventListener("click", () => {
          head.classList.toggle("open");
          body.classList.toggle("open");
        });
        item.appendChild(head);
        item.appendChild(body);
        card.appendChild(item);
      });
      frag.appendChild(card);
    });
    return frag;
  }

  function renderJieda() {
    const frag = document.createDocumentFragment();
    DATI.jieda.forEach((g, idx) => {
      const card = el("div", "card dati-group");
      card.appendChild(el("div", "algo-tpl-hd",
        `<span class="algo-idx">${idx + 1}</span>
         <span class="algo-name">${esc(g.title)}</span>
         <span class="algo-ch">${esc(g.chapter)}</span>
         ${skillBadges(g.skills)}`));
      card.appendChild(kpList("① 知识点", g.points));
      card.appendChild(kpList("② 做题套路", g.routine));
      card.appendChild(el("div", "algo-sec-h", `③ 配套真题（${g.qids.length} 道）`));
      const qWrap = el("div");
      g.qids.forEach(qid => {
        const q = QMAP[qid];
        if (q) qWrap.appendChild(questionCard(q));
      });
      card.appendChild(qWrap);
      frag.appendChild(card);
    });

    const comps = BANK.questions.filter(q => !q.other && q.school === "中央民族大学" && q.type === "综合题");
    if (comps.length) {
      const card = el("div", "card dati-group");
      card.appendChild(el("div", "algo-tpl-hd",
        `<span class="algo-name">近年综合 / 应用题（2024–2026）</span>
         <span class="algo-freq">${comps.length} 道</span>`));
      card.appendChild(el("div", "algo-sec-h", "按年份排列；2024 为回忆版，题面不完整处已标注"));
      comps.sort((a, b) => a.year - b.year).forEach(q => card.appendChild(questionCard(q)));
      frag.appendChild(card);
    }
    return frag;
  }

  function renderSheji() {
    const frag = document.createDocumentFragment();
    DATI.sheji.forEach((g, idx) => {
      const card = el("div", "card dati-group");
      card.appendChild(el("div", "algo-tpl-hd",
        `<span class="algo-idx">${idx + 1}</span>
         <span class="algo-name">${esc(g.name)}</span>
         <span class="algo-ch">${esc(g.chapter)}</span>
         <span class="algo-freq">${esc(g.freq)}</span>`));
      card.appendChild(kpList("① 知识点", g.points));
      card.appendChild(kpList("② 做题套路", g.routine));

      const mBtn = el("button", "algo-toggle", "③ 母代码模板 ▾");
      const mBox = el("div", "algo-body");
      mBox.appendChild(el("pre", "algo-code", g.mother));
      mBtn.addEventListener("click", () => {
        const open = mBox.style.display === "none";
        mBox.style.display = open ? "" : "none";
        mBtn.textContent = open ? "收起母代码 ▴" : "③ 母代码模板 ▾";
      });
      mBox.style.display = "none";
      card.appendChild(mBtn);
      card.appendChild(mBox);

      if (g.variants && g.variants.length) {
        card.appendChild(el("div", "algo-sec-h", `④ 真题变体（${g.variants.length} 道）`));
        g.variants.forEach(v => {
          const vi = el("div", "dati-var");
          vi.appendChild(el("div", "algo-v-how", `<b>变体拆解：</b>${esc(v.how)}`));
          const q = QMAP[v.qid];
          if (q) vi.appendChild(questionCard(q));
          card.appendChild(vi);
        });
      }

      if (g.predict && g.predict.length) {
        card.appendChild(el("div", "algo-sec-h", "⑤ 押题 · 同类其他考法"));
        const pList = el("div", "algo-plist");
        g.predict.forEach(p => {
          pList.appendChild(el("div", "algo-p",
            `<div class="algo-p-t">${esc(p.t)}</div><div class="algo-p-how">${esc(p.how)}</div>`));
        });
        card.appendChild(pList);
      }

      frag.appendChild(card);
    });
    return frag;
  }

  function jumpGap(gid) {
    location.hash = "dati/gap";
    setTimeout(() => {
      const node = document.getElementById("gap-" + gid);
      if (node) {
        node.scrollIntoView({ behavior: "smooth", block: "start" });
        node.classList.add("dati-flash");
        setTimeout(() => node.classList.remove("dati-flash"), 1800);
      }
    }, 120);
  }

  function renderModules8() {
    const frag = document.createDocumentFragment();
    const tip = el("div", "card dati-gap-tip");
    tip.innerHTML = `<p>按最新 <b>8 模块命题提纲</b>整理：<b>🔥 高频重点</b>　<b>⚠️ 次高频/易错</b>　<b>概念</b> 只考概念不做推演　<b>范围外</b> 不要求手算。点击「展开真题」直接做题；点击「知识点 + 示例」跳到对应补盲专题。</p>`;
    frag.appendChild(tip);

    DATI.modules8.forEach((m, mi) => {
      const card = el("div", "card dati-group m8-card");
      card.appendChild(el("div", "algo-tpl-hd",
        `<span class="algo-idx">${mi + 1}</span>
         <span class="algo-name">${esc(m.name)}</span>
         <span class="algo-ch">${esc(m.sub)}</span>`));

      m.items.forEach(it => {
        const row = el("div", "m8-item lv-" + it.lv);
        const iconMap = { hot: "🔥", warn: "⚠️", normal: "•", concept: "概念", off: "范围外" };
        const qids = it.qids || [];
        const gids = it.gapIds || [];

        const top = el("div", "m8-top");
        top.innerHTML = `<span class="m8-badge ${esc(it.lv)}">${iconMap[it.lv] || "•"}</span>
          <div class="m8-main">
            <div class="m8-t">${esc(it.t)}</div>
            <div class="m8-ask">${esc(it.ask)}</div>
          </div>`;
        row.appendChild(top);

        if (qids.length || gids.length) {
          const tools = el("div", "m8-tools");
          if (qids.length) {
            const qbtn = el("button", "m8-btn", `展开真题 ${qids.length} 道 ▾`);
            const body = el("div", "m8-qbody");
            qbtn.addEventListener("click", () => {
              const open = body.classList.toggle("open");
              qbtn.textContent = open ? "收起真题 ▴" : `展开真题 ${qids.length} 道 ▾`;
              if (open && !body.dataset.loaded) {
                qids.forEach(qid => {
                  const q = QMAP[qid];
                  if (q) body.appendChild(questionCard(q));
                });
                body.dataset.loaded = "1";
              }
            });
            tools.appendChild(qbtn);
            row.appendChild(tools);
            row.appendChild(body);
          }
          gids.forEach(gid => {
            const g = DATI.gap.find(x => x.id === gid);
            if (!g) return;
            const shortName = g.name.split("（")[0].slice(0, 18);
            const gbtn = el("button", "m8-btn ghost", `知识点：${esc(shortName)} →`);
            gbtn.title = g.name;
            gbtn.addEventListener("click", () => jumpGap(gid));
            tools.appendChild(gbtn);
          });
          if (tools.parentNode !== row) row.appendChild(tools);
        }
        card.appendChild(row);
      });
      frag.appendChild(card);
    });
    return frag;
  }

  function renderCoverage() {
    const frag = document.createDocumentFragment();
    let total = 0, hit = 0;
    DATI.coverage.forEach(c => c.rows.forEach(r => {
      total++;
      if (r[1].indexOf("真题") >= 0 || r[1] === "已覆盖") hit++;
    }));

    const tip = el("div", "card dati-gap-tip");
    tip.innerHTML = `<p>以考纲九章为骨架逐项核对：共 <b>${total}</b> 个大题考点，其中 <b>${hit}</b> 个已有真题或知识点覆盖，其余已在「补盲押题」中补齐。说明：这里的“覆盖”指本模块提供了对应知识点与示例，不代表民大一定考过。</p>`;
    frag.appendChild(tip);

    DATI.coverage.forEach(c => {
      const card = el("div", "card dati-cover");
      card.appendChild(el("h3", "dati-cover-ch", esc(c.ch)));
      const table = document.createElement("table");
      table.className = "dati-table";
      table.innerHTML = `<thead><tr><th>考点 / 题型</th><th>覆盖状态</th><th>对应真题或补盲专题</th></tr></thead>`;
      const tbody = document.createElement("tbody");
      c.rows.forEach(r => {
        const tr = document.createElement("tr");
        const cls = r[1].indexOf("真题") >= 0 ? "ok" : (r[1] === "已覆盖" ? "ok" : "gap");
        tr.innerHTML = `<td>${esc(r[0])}</td><td><span class="dati-status ${cls}">${esc(r[1])}</span></td><td>${esc(r[2])}</td>`;
        tbody.appendChild(tr);
      });
      table.appendChild(tbody);
      card.appendChild(table);
      frag.appendChild(card);
    });
    return frag;
  }

  function renderGap() {
    const frag = document.createDocumentFragment();
    const tip = el("div", "card dati-gap-tip");
    tip.innerHTML = `<p>这里按最新命题提纲和同类院校考法，给出各题型的<b>核心知识点 + 一道完整示例</b>：既包括民大尚未考过的补盲点，也包括已考题型的变形。先看知识点，再盖住答案独立做一遍。</p>`;
    frag.appendChild(tip);

    DATI.gap.forEach((g, idx) => {
      const card = el("div", "card dati-group");
      card.id = "gap-" + g.id;
      card.appendChild(el("div", "algo-tpl-hd",
        `<span class="algo-idx">${idx + 1}</span>
         <span class="algo-name">${esc(g.name)}</span>
         <span class="algo-ch">${esc(g.chapter)}</span>
         ${skillBadges(g.skills)}`));
      if (g.status) card.appendChild(el("div", "dati-gap-status", `<b>考情：</b>${esc(g.status)}`));
      card.appendChild(kpList("① 知识点", g.points));
      if (g.sample) {
        card.appendChild(el("div", "algo-sec-h", "② 示例（押题）"));
        const sc = el("div", "qcard");
        sc.innerHTML = `<div class="qstem">${esc(g.sample.stem)}</div>
          <button class="reveal-btn">查看参考答案</button>
          <div class="answer-box">
            <div class="al">参考答案</div>
            <div class="ab">${esc(g.sample.answer)}</div>
          </div>`;
        const btn = sc.querySelector(".reveal-btn");
        const box = sc.querySelector(".answer-box");
        btn.addEventListener("click", () => {
          const open = box.classList.toggle("open");
          btn.textContent = open ? "收起参考答案" : "查看参考答案";
        });
        card.appendChild(sc);
      }
      frag.appendChild(card);
    });
    return frag;
  }

  function renderDati(arg) {
    const frag = document.createDocumentFragment();
    const stat = DATI.stat || {};
    const head = el("div", "card dati-head");
    head.innerHTML = `<h2>${esc(DATI.title)}</h2><p>${esc(DATI.subtitle)}</p>
      <div class="algo-stats">
        <span class="algo-stat">${esc(stat.years)} · 解答题 ${esc(stat.jieda)} 道 + 综合/应用 ${esc(stat.zonghe)} 道</span>
        <span class="algo-stat">算法设计题 ${esc(stat.sheji)} 道</span>
        <span class="algo-stat">${esc(stat.checklist)} 类作图/计算技能</span>
        <span class="algo-stat">知识点 + 示例 ${DATI.gap.length} 个专题</span>
      </div>`;
    frag.appendChild(head);

    const modes = [
      { key: "modules8", label: "8 模块题型（最新提纲）" },
      { key: "jieda", label: "解答题专项（计算·画图）" },
      { key: "sheji", label: "算法设计题专项" },
      { key: "checklist", label: "考点清单（算数/画树/画图/画表）" },
      { key: "gap", label: "补盲押题（考纲内未考）" },
      { key: "coverage", label: "全覆盖审计表" }
    ];
    const mode = modes.some(m => m.key === arg) ? arg : "modules8";
    const bar = el("div", "dati-modes");
    modes.forEach(m => {
      const b = el("span", "chip" + (m.key === mode ? " on" : ""), esc(m.label));
      b.addEventListener("click", () => { location.hash = "dati/" + m.key; });
      bar.appendChild(b);
    });
    frag.appendChild(bar);

    if (mode === "modules8") frag.appendChild(renderModules8());
    else if (mode === "checklist") frag.appendChild(renderChecklist());
    else if (mode === "sheji") frag.appendChild(renderSheji());
    else if (mode === "gap") frag.appendChild(renderGap());
    else if (mode === "coverage") frag.appendChild(renderCoverage());
    else frag.appendChild(renderJieda());

    return frag;
  }

  /* =========================================================
   * VIEW: bootcamp（7天满分工作台：一页式学习闭环）
   * ========================================================= */
  const LS_BC = "ds_bootcamp_v1";
  const BOOTCAMP = window.BOOTCAMP || { days: [] };
  function loadBcState() {
    try { return JSON.parse(localStorage.getItem(LS_BC) || "{}"); } catch (e) { return {}; }
  }
  function saveBcState(s) { try { localStorage.setItem(LS_BC, JSON.stringify(s)); } catch (e) {} }
  const bcState = loadBcState();
  const bcDone = (qid) => !!bcState[qid];
  const bcMark = (qid, ok) => {
    bcState[qid] = ok ? 1 : 0; // 1 对，0 错
    saveBcState(bcState);
  };

  // 取某天检测题的题目列表
  function bootcampQuestions(day) {
    const d = day.detect || {};
    const qs = [];
    // 1) 押题（按 mockKeys）
    (d.mockKeys || []).forEach(k => {
      (MOCK[k] || []).forEach(q => qs.push(Object.assign({ source: "mock" }, q)));
    });
    // 2) 若需综合/母题，则额外并入母题对应真题
    if (d.algo) {
      (ALGO.templates || []).forEach(t => {
        (t.variants || []).forEach(v => {
          const q = QMAP[v.qid];
          if (q) qs.push(Object.assign({ source: "algo", tag: t.name }, q));
        });
      });
    }
    // 3) 全卷模拟：并入民大历年算法设计题 + 选择题样本
    if (d.full) {
      BANK.questions.filter(q => q.school === "中央民族大学" && q.type === "算法设计题")
        .slice(0, 12).forEach(q => qs.push(Object.assign({ source: "real" }, q)));
    }
    // 去重（按 id）
    const seen = new Set(); const out = [];
    qs.forEach(q => {
      const key = q.id || (q.stem || "").slice(0, 40);
      if (!seen.has(key)) { seen.add(key); out.push(q); }
    });
    return out;
  }

  // 某天的完成度（已标记的题 / 总题）
  function bootcampProgress(day) {
    const qs = bootcampQuestions(day);
    if (!qs.length) return { done: 0, total: 0, ok: 0, pct: 0 };
    let done = 0, ok = 0;
    qs.forEach(q => {
      const key = q.id || q.stem.slice(0, 40);
      if (bcState[key] !== undefined) { done++; if (bcState[key] === 1) ok++; }
    });
    return { done, total: qs.length, ok, pct: Math.round(done / qs.length * 100) };
  }

  // 内置刷题器：选择题可点选作答，非选择题看答案自判
  function bootcampQuiz(day) {
    const qs = bootcampQuestions(day);
    const box = el("div", "bc-quiz");
    if (!qs.length) {
      box.appendChild(el("div", "bc-empty", "本日暂无可刷题目。"));
      return box;
    }
    const bar = el("div", "bc-quiz-bar");
    const fill = el("div", "bc-quiz-fill");
    const txt = el("div", "bc-quiz-txt");
    bar.appendChild(fill);
    box.appendChild(bar);
    box.appendChild(txt);
    const refresh = () => {
      const p = bootcampProgress(day);
      fill.style.width = p.pct + "%";
      txt.innerHTML = `已完成 <b>${p.done}</b> / ${p.total} 题 · 正确 <b>${p.ok}</b> · 正确率 ${p.done ? Math.round(p.ok / p.done * 100) : 0}%`;
    };
    refresh();

    const list = el("div", "bc-quiz-list");
    qs.forEach(q => {
      const key = q.id || q.stem.slice(0, 40);
      const st = bcState[key];
      const card = el("div", "qcard bc-q " + (st !== undefined ? (st === 1 ? "bc-ok" : "bc-wrong") : ""));
      const tag = q.source === "mock" ? "押题" : (q.source === "algo" ? "母题·" + (q.tag || "") : (q.source === "real" ? "真题" : "真题"));
      let html = `<div class="qmeta">
        ${badge(tag, q.source === "mock" ? "mock-badge" : "year")}
        ${typeBadgeHtml(q.type)}
        ${st !== undefined ? `<span class="bc-flag">${st === 1 ? "✓ 已做对" : "✗ 已做错"}</span>` : ""}
      </div>
      <div class="qstem">${esc(q.stem)}</div>`;

      // 选择题：可点选作答
      const isChoice = q.options && q.answer && /^[A-D]$/.test(String(q.answer));
      if (q.options) {
        html += `<div class="qopts">` +
          Object.entries(q.options).map(([k, v]) =>
            `<div class="qopt bc-opt" data-k="${k}"><span class="l">${esc(k)}.</span><span>${esc(v)}</span></div>`
          ).join("") + `</div>`;
      }
      html += `<button class="reveal-btn">查看答案 / 解析</button>
        <div class="answer-box">
          <div class="al">参考答案</div>
          <div class="ab">${esc(q.answer == null ? "（暂无答案）" : q.answer)}</div>
          ${q.analysis ? `<div class="an"><span class="lab">解析</span>${esc(q.analysis)}</div>` : ""}
        </div>`;
      card.innerHTML = html;

      const btn = card.querySelector(".reveal-btn");
      const abox = card.querySelector(".answer-box");
      btn.addEventListener("click", () => {
        const open = abox.classList.toggle("open");
        btn.textContent = open ? "收起答案 / 解析" : "查看答案 / 解析";
        if (isChoice) {
          card.querySelectorAll(".qopt").forEach(o =>
            o.classList.toggle("correct", open && o.dataset.k === q.answer));
        }
      });

      if (isChoice) {
        card.querySelectorAll(".bc-opt").forEach(o => {
          o.addEventListener("click", () => {
            if (o.classList.contains("correct")) return; // 已揭示答案后禁止再点
            const pick = o.dataset.k;
            const right = String(q.answer);
            // 记录对错
            bcMark(key, pick === right);
            // 视觉反馈
            card.querySelectorAll(".bc-opt").forEach(x => {
              x.classList.remove("bc-picked", "bc-right", "bc-wrong");
              if (x.dataset.k === right) x.classList.add("bc-right");
            });
            if (pick !== right) o.classList.add("bc-wrong");
            // 打开答案
            abox.classList.add("open");
            btn.textContent = "收起答案 / 解析";
            card.classList.remove("bc-ok", "bc-wrong");
            card.classList.add(pick === right ? "bc-ok" : "bc-wrong");
            refresh();
          });
        });
      } else {
        // 非选择题：自判按钮
        const self = el("div", "bc-selfjudge");
        self.innerHTML = `<button class="bc-self-btn bc-self-yes">我会做 ✓</button>
          <button class="bc-self-btn bc-self-no">不会 ✗</button>`;
        self.querySelector(".bc-self-yes").addEventListener("click", () => {
          bcMark(key, 1);
          card.classList.remove("bc-ok", "bc-wrong"); card.classList.add("bc-ok");
          refresh();
        });
        self.querySelector(".bc-self-no").addEventListener("click", () => {
          bcMark(key, 0);
          card.classList.remove("bc-ok", "bc-wrong"); card.classList.add("bc-wrong");
          refresh();
        });
        card.appendChild(self);
      }
      list.appendChild(card);
    });
    box.appendChild(list);
    return box;
  }

  function renderBootcamp(arg) {
    const frag = document.createDocumentFragment();
    const days = BOOTCAMP.days || [];
    const selDay = days.find(d => d.id === arg) || days[0];

    // 头部
    const head = el("div", "card bc-head");
    const totalQ = days.reduce((s, d) => s + bootcampQuestions(d).length, 0);
    const totalDone = days.reduce((s, d) => s + bootcampProgress(d).done, 0);
    const totalPct = totalQ ? Math.round(totalDone / totalQ * 100) : 0;
    head.innerHTML = `<h2>${esc(BOOTCAMP.title)}</h2><p>${esc(BOOTCAMP.subtitle)}</p>
      <div class="bc-head-meter">
        <div class="bc-head-bar"><div class="bc-head-fill" style="width:${totalPct}%"></div></div>
        <div class="bc-head-txt">总进度 ${totalDone}/${totalQ} 题 · ${totalPct}% · 目标 <b>${esc(BOOTCAMP.goal)}</b></div>
      </div>`;
    frag.appendChild(head);

    const layout = el("div", "bc-layout");

    // 左侧：7 天进度导航
    const side = el("aside", "bc-side");
    const dayList = el("div", "bc-daylist");
    days.forEach((d, i) => {
      const p = bootcampProgress(d);
      const b = el("button", "bc-day-btn" + (d.id === selDay.id ? " on" : "") + (p.pct === 100 ? " done" : ""));
      b.innerHTML = `<span class="bc-d-num">${i + 1}</span>
        <span class="bc-d-body">
          <span class="bc-d-day">${esc(d.day)}</span>
          <span class="bc-d-target">${esc(d.target)}</span>
          <span class="bc-d-meta">${esc(d.score)} · ${p.done}/${p.total} 题</span>
        </span>
        <span class="bc-d-bar"><i style="width:${p.pct}%"></i></span>`;
      b.addEventListener("click", () => {
        location.hash = "bootcamp/" + d.id;
        showView("bootcamp", d.id);
      });
      dayList.appendChild(b);
    });
    side.appendChild(dayList);
    layout.appendChild(side);

    // 主区
    const main = el("div", "bc-main");

    // 当日概览
    const ov = el("div", "card bc-day-head");
    ov.innerHTML = `<div class="bc-day-title">${esc(selDay.day)} · ${esc(selDay.theme)}</div>
      <div class="bc-day-score">目标分值 <b>${esc(selDay.score)}</b> · 占比 ${esc(selDay.ratio)}</div>
      <div class="bc-day-focus">${esc(selDay.focus)}</div>`;
    main.appendChild(ov);

    // 知识点 → 应试技巧
    const skillCard = el("div", "card bc-skill");
    skillCard.appendChild(el("h2", null, "① 知识点 → 应试技巧"));
    const coreList = el("ul", "bc-core");
    (selDay.core || []).forEach(c => coreList.appendChild(el("li", "", esc(c))));
    skillCard.appendChild(coreList);

    // 技巧卡片（对应 SKILLS）
    const tipList = el("div", "bc-tips");
    (selDay.skills || []).forEach(sk => {
      const s = SKILLS[sk.key];
      if (!s) return;
      const tip = el("div", "bc-tip");
      const hd = el("div", "bc-tip-hd");
      hd.innerHTML = `<span class="bc-tip-key">${esc(sk.tip)}</span>`;
      tip.appendChild(hd);
      if (s.core && s.core.length) {
        const ul = el("ul", "bc-tip-list");
        s.core.forEach(c => ul.appendChild(el("li", "", esc(c))));
        tip.appendChild(ul);
      }
      if (s.steps && s.steps.length) {
        const ol = el("ol", "bc-tip-list");
        s.steps.forEach(c => ol.appendChild(el("li", "", esc(c))));
        tip.appendChild(ol);
      }
      if (s.traps && s.traps.length) {
        tip.appendChild(el("div", "bc-tip-traps", "易错：" + s.traps.map(esc).join("；")));
      }
      if (s.train) {
        const tbtn = el("button", "bc-train-toggle", "代码训练思路 ▾");
        const tbox = el("div", "bc-train");
        tbox.style.display = "none";
        if (s.train.kinds) tbox.appendChild(el("div", "bc-train-k", s.train.kinds.map(esc).join("　·　")));
        if (s.train.rules) {
          const rl = el("ul", "bc-tip-list");
          s.train.rules.forEach(r => rl.appendChild(el("li", "", esc(r))));
          tbox.appendChild(rl);
        }
        tbtn.addEventListener("click", () => {
          const open = tbox.style.display === "none";
          tbox.style.display = open ? "" : "none";
          tbtn.textContent = open ? "收起代码训练 ▴" : "代码训练思路 ▾";
        });
        tip.appendChild(tbtn);
        tip.appendChild(tbox);
      }
      tipList.appendChild(tip);
    });
    skillCard.appendChild(tipList);
    main.appendChild(skillCard);

    // 内置刷题器
    const quizCard = el("div", "card bc-quiz-card");
    quizCard.appendChild(el("h2", null, "② 技巧打例题与真题（即时反馈，自动存进度）"));
    quizCard.appendChild(bootcampQuiz(selDay));
    main.appendChild(quizCard);

    layout.appendChild(main);
    frag.appendChild(layout);

    // 里程碑
    const ms = el("div", "card bc-milestone");
    ms.appendChild(el("h2", null, "阶段里程碑"));
    const ml = el("div", "bc-milestones");
    (BOOTCAMP.milestones || []).forEach(m => {
      ml.appendChild(el("div", "bc-ms", `<b>${esc(m.day)}</b><span>${esc(m.desc)}</span>`));
    });
    ms.appendChild(ml);
    frag.appendChild(ms);

    return frag;
  }

  /* ---------- 考纲变化与押题 ---------- */
  const TREND = window.TREND || {};

  function renderTrend() {
    const frag = document.createDocumentFragment();

    const head = el("div", "card src-head");
    head.innerHTML = `<h2>${esc(TREND.title)}</h2>
      <p>${esc(TREND.subtitle)}</p>
      <div class="qmeta">${badge("解答题 " + TREND.stat.jieda + " 道", "year")}${badge(TREND.stat.years, "answer")}${badge("清单 " + TREND.stat.checklist + " 章", "mock-badge")}</div>`;
    frag.appendChild(head);

    /* 一、解答题考点清单 */
    frag.appendChild(el("h2", null, "一、每章解答题考点清单（考过标次数 · 未考标 0）"));
    (TREND.checklist || []).forEach(c => {
      const card = el("div", "card");
      card.appendChild(el("div", "kch", `${esc(c.ch)}　<small>解答题累计 ${c.total} 道</small>`));
      let rows = "";
      c.items.forEach(it => {
        const zero = it.n === "0";
        rows += `<tr><td class="kname">${esc(it.k)}</td>` +
          `<td class="${zero ? "freq-zero" : "freq-hit"}">${zero ? "0" : esc(it.n)}</td></tr>`;
      });
      card.appendChild(el("div", "heat-wrap",
        `<table class="data"><thead><tr><th>可出解答题的考点</th><th style="width:190px">考频（年份）</th></tr></thead><tbody>${rows}</tbody></table>`));
      frag.appendChild(card);
    });

    /* 二、押题 */
    frag.appendChild(el("h2", null, "二、押题（2018–2023 规律）"));
    const pcard = el("div", "card");
    const pdefs = TREND.predict || {};
    ["must", "high", "low"].forEach(key => {
      const g = pdefs[key];
      if (!g) return;
      pcard.appendChild(el("div", "kch", esc(g.title)));
      const ul = el("ul", "tpl-tips");
      g.items.forEach(it => ul.appendChild(el("li", null, `<b>${esc(it.k)}</b> — ${esc(it.d)}`)));
      pcard.appendChild(ul);
    });
    frag.appendChild(pcard);

    /* 三、24–26 考纲变化 */
    frag.appendChild(el("h2", null, "三、2024–2026 考纲变化分析"));
    const r = TREND.reform || {};

    const tc = el("div", "card");
    tc.appendChild(el("div", "kch", "① 题型演变"));
    tc.appendChild(el("div", "heat-wrap",
      `<table class="data"><thead><tr><th>阶段</th><th>题型结构</th><th>特点</th></tr></thead><tbody>` +
      (r.types || []).map(t => `<tr><td><b>${esc(t.s)}</b></td><td>${esc(t.f)}</td><td>${esc(t.n)}</td></tr>`).join("") +
      `</tbody></table>`));
    tc.appendChild(el("div", "insight", "<b>核心变化：</b>从「会算、会写」转向「会选、会讲」。"));
    frag.appendChild(tc);

    const cc = el("div", "card");
    cc.appendChild(el("div", "kch", "② 考点延续（没换汤，只换药）"));
    cc.appendChild(el("div", "heat-wrap",
      `<table class="data"><thead><tr><th>24–26 真题</th><th>对应 18–23 考点</th><th>判定</th></tr></thead><tbody>` +
      (r.continuity || []).map(t => `<tr><td>${esc(t.q)}</td><td>${esc(t.o)}</td><td>${esc(t.j)}</td></tr>`).join("") +
      `</tbody></table>`));
    frag.appendChild(cc);

    const tr = el("div", "card");
    tr.appendChild(el("div", "kch", "③ 三大新趋势"));
    (r.trends || []).forEach(t =>
      tr.appendChild(el("div", "callout tip", `<b>${esc(t.t)}</b>${"★".repeat(t.lv)}　${esc(t.d)}`)));
    frag.appendChild(tr);

    const rc = el("div", "card");
    rc.appendChild(el("div", "kch", "④ 修正后的押题"));
    ["must", "high", "low"].forEach(key => {
      const g = (r.revised || {})[key];
      if (!g || !g.length) return;
      rc.appendChild(el("div", "kch", esc(key === "must" ? "★★★ 最稳骨架" : key === "high" ? "★★ 高概率" : "★ 中低概率")));
      const ul = el("ul", "tpl-tips");
      g.forEach(it => ul.appendChild(el("li", null, `<b>${esc(it.k)}</b> — ${esc(it.d)}`)));
      rc.appendChild(ul);
    });
    rc.appendChild(el("div", "insight",
      "<b>结论：</b>改的是命题形式（论述、选型、举例、画流程图），没改考点本体——18–23 知识点仍是 24–26 的全部来源。补两件事：① 把「会算」升级成「会讲」；② 代码题补流程图。"));
    frag.appendChild(rc);

    return frag;
  }

  /* ---------- router ---------- */
  const views = {
    overview: renderOverview,
    nav: renderNav,
    code: renderCode,
    learn: renderLearn,
    teaching: renderTeaching,
    chuanjiang: renderChuanjiang,
    bank: renderBank,
    examples: renderExamples,
    analysis: renderAnalysis,
    source: renderSource,
    transfer: renderTransfer,
    templates: renderTemplates,
    trend: renderTrend,
    plan: renderPlan,
    hot: renderHot,
    predict: renderPredict,
    cheat: renderCheat,
    backtest: renderBacktest,
    algo: renderAlgo,
    dati: renderDati,
    bootcamp: renderBootcamp,
  };

  function showView(name, arg) {
    tabsEl.querySelectorAll(".tab").forEach(t =>
      t.classList.toggle("active", t.dataset.view === name));
    app.innerHTML = "";
    app.appendChild(views[name](arg));
  }

  tabsEl.addEventListener("click", e => {
    const t = e.target.closest(".tab");
    if (!t) return;
    location.hash = t.dataset.view;
    showView(t.dataset.view);
  });

  function route() {
    const hash = location.hash.replace(/^#\/?/, "");
    if (!hash) { showView("overview"); return; }
    const parts = hash.split("/");
    const name = parts[0];
    const arg = parts.slice(1).join("/");
    if (views[name]) showView(name, arg);
    else { showView("overview"); }
  }
  window.addEventListener("hashchange", route);
  route();
})();
