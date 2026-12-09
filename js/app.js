/* 활동지 쓰기 · 자동 저장 · 칸 맞춤 · PDF 저장 */
(function () {
  const CFG = window.APP_CONFIG, F = window.FIELDS, PAGES = window.PAGES, W = window.WIZARD;
  const STORE = "earthsci-reading-worksheet-v1";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  /* ───────── 상태 ───────── */
  const blank = () => ({
    info: { cls: "", num: "", name: "" },
    fields: Object.fromEntries(Object.keys(F).map((k) => [k, ""])),
    wizStep: 0,
    view: "step",
  });
  function merge(base, src) {
    if (!src || typeof src !== "object") return base;
    ["info", "fields"].forEach((k) => {
      if (src[k] && typeof src[k] === "object")
        Object.keys(base[k]).forEach((kk) => { if (typeof src[k][kk] === "string") base[k][kk] = src[k][kk]; });
    });
    // 이전 버전에서 '답' 칸에만 써 둔 내용 옮기기
    if (src.answers && typeof src.answers === "object")
      Object.keys(base.fields).forEach((k) => { if (!base.fields[k] && typeof src.answers[k] === "string") base.fields[k] = src.answers[k]; });
    if (Number.isInteger(src.wizStep)) base.wizStep = Math.max(0, Math.min(W.length - 1, src.wizStep));
    if (src.view === "all" || src.view === "step") base.view = src.view;
    return base;
  }
  let state = blank();
  try { state = merge(blank(), JSON.parse(localStorage.getItem(STORE) || "null")); } catch (_) {}

  let saveTimer;
  function save() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => { try { localStorage.setItem(STORE, JSON.stringify(state)); } catch (_) {} }, 300);
  }

  /* ───────── 활동지 그리기 ───────── */
  const HEAD_RE = /^\s*[①-⑳■▶◆●]/; // ① ② … 로 시작하는 줄은 소제목처럼 굵게
  const fmt = (s) => String(s || "").split("\n").map((line) => (HEAD_RE.test(line) ? `<b>${esc(line)}</b>` : esc(line))).join("\n");
  const stepOf = (key) => W.findIndex((w) => w.keys.includes(key));

  function sectionHTML(key) {
    const f = F[key];
    return `<div class="sec">
      <h3 class="sec-title">${f.label}</h3>
      ${f.hint ? `<p class="sec-hint">${f.hint}</p>` : ""}
      <div class="box" data-box="${key}" data-step="${stepOf(key)}" style="height:${f.boxMm}mm"><div class="fit"><div class="txt" data-field="${key}"></div></div></div>
    </div>`;
  }
  function itemHTML(item) {
    if (item === "nameLine")
      return `<div class="name-line" data-step="info">2 학년 <u data-info="cls" style="min-width:14mm"></u>반 <u data-info="num" style="min-width:14mm"></u>번<span class="gap"></span>이름 <u data-info="name" style="min-width:42mm"></u></div>`;
    if (item === "book")
      return `<div class="sec"><h3 class="sec-title">1. 선정한 도서</h3>
        <div class="book-rows" data-step="${stepOf("bookTitle")}">
          <div class="book-row"><div>도서명 (<span class="v" data-field="bookTitle"></span>)</div><div>저자 (<span class="v" data-field="bookAuthor"></span>)</div></div>
          <div class="book-row"><div>출판사 (<span class="v" data-field="publisher"></span>)</div><div>읽은 범위 (<span class="v" data-field="readRange"></span>)</div></div>
        </div></div>`;
    if (item === "questionBox")
      return `<div class="sec"><h3 class="sec-title">${F.question.label}</h3>
        <div class="box qbox" data-box="question" data-step="${stepOf("question")}" style="height:${F.question.boxMm}mm"><div class="fit">
          <div class="q" data-field="question"></div>
        </div></div></div>`;
    return sectionHTML(item);
  }
  function buildSheets() {
    $("#preview").innerHTML = PAGES.map((p, i) => `
      <div class="sheet-wrap"><div class="sheet" style="--c:${p.color}">
        <div class="sheet-head">
          <div class="t"><div class="sub">${esc(CFG.subject)}<i>/</i>${esc(CFG.activity)}</div><div class="ttl"><span>${p.num}</span>${esc(p.title)}</div></div>
          <img src="${window.HEADER_IMAGES[i]}" alt="" />
        </div>
        ${p.items.map(itemHTML).join("")}
        <div class="sheet-foot">${esc(CFG.footer)}<i>/</i><b>${i + 1}</b>/ ${PAGES.length}</div>
      </div></div>`).join("");
    // 활동지 칸을 누르면 그 질문으로 이동
    $$("#preview [data-step]").forEach((el) => el.addEventListener("click", () => {
      if (el.dataset.step === "info") { $('[data-bind="cls"]').focus(); return; }
      goStep(+el.dataset.step, true);
    }));
  }
  function setFieldPreview(k) {
    const t = $(`#preview [data-field="${k}"]`);
    if (t) t.innerHTML = fmt(state.fields[k]);
    return t && t.closest(".box");
  }
  function renderSheets() {
    $$("[data-info]").forEach((el) => (el.textContent = state.info[el.dataset.info] || ""));
    Object.keys(F).forEach(setFieldPreview);
    fitAll();
  }

  /* 칸 맞춤: 글이 넘치면 글자 크기를 10pt → 7pt까지 줄임 */
  const BASE = 10, MIN = 7;
  const fitStatus = {};
  function fitBox(box) {
    const fit = box.firstElementChild;
    const cs = getComputedStyle(box);
    const avail = box.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
    let fs = BASE;
    box.style.fontSize = fs + "pt";
    const ratio = fit.offsetHeight / avail;
    if (ratio > 1) {
      box.style.fontSize = MIN + "pt";
      if (fit.offsetHeight > avail) fs = MIN;
      else {
        let lo = MIN, hi = BASE;
        while (hi - lo > 0.1) {
          const mid = (lo + hi) / 2;
          box.style.fontSize = mid + "pt";
          if (fit.offsetHeight <= avail) lo = mid; else hi = mid;
        }
        fs = Math.floor(lo * 4) / 4;
      }
      box.style.fontSize = fs + "pt";
    }
    fitStatus[box.dataset.box] = { ratio, fs, over: fit.offsetHeight > avail + 0.5 };
  }
  function fitAll() { $$("#preview .box").forEach(fitBox); updateMeters(); }

  /* ───────── 2단계: 활동지 쓰기 ───────── */
  const stepDone = (i) => W[i].keys.some((k) => state.fields[k].trim());

  function stepHTML(i) {
    const w = W[i];
    const field = (k) => {
      const f = F[k];
      if (w.book) return `<label>${esc(f.label)}<input type="text" data-edit="${k}" placeholder="${esc(w.ph[k] || "")}" /></label>`;
      const meter = k === "question" ? "" :
        `<div class="ed-meter-row"><div class="ed-bar" data-bar="${k}"><i></i></div><span class="ed-meter" data-meter="${k}"></span></div>`;
      return `<label class="wiz-field"><textarea data-edit="${k}" rows="${f.rows}" placeholder="${esc(w.ph[k] || "")}"></textarea>${meter}</label>`;
    };
    return `<div class="wiz-card" data-card="${i}">
        ${state.view === "step" ? `<div class="wiz-count">질문 ${i + 1} / ${W.length}</div>` : ""}
        <h3 class="wiz-title">${esc(w.title)}</h3>
        <p class="wiz-ask">${esc(w.ask)}</p>
        <div class="${w.book ? "book-grid" : ""}">${w.keys.map(field).join("")}</div>
      </div>`;
  }
  function renderWizard() {
    const i = state.wizStep;
    $$(".seg [data-view]").forEach((b) => b.classList.toggle("on", b.dataset.view === state.view));
    const chips = `<div class="wiz-chips">${W.map((x, j) =>
      `<button type="button" class="wiz-chip${state.view === "step" && j === i ? " on" : ""}${stepDone(j) ? " done" : ""}" data-go="${j}" title="${esc(x.title)}">${j + 1}</button>`).join("")}</div>`;
    if (state.view === "all") {
      $("#wizard").innerHTML = chips + W.map((_, j) => stepHTML(j)).join("");
    } else {
      $("#wizard").innerHTML = chips + stepHTML(i) + `
        <div class="wiz-nav">
          <button type="button" class="btn ghost" data-go="${i - 1}" ${i === 0 ? "disabled" : ""}>← 이전</button>
          ${i < W.length - 1
            ? `<button type="button" class="btn primary" data-go="${i + 1}">다음 →</button>`
            : `<button type="button" class="btn primary" id="wizDone">다 썼어요 ✓</button>`}
        </div>`;
    }
    $$("[data-edit]", $("#wizard")).forEach((el) => {
      const k = el.dataset.edit;
      el.value = state.fields[k];
      el.addEventListener("input", () => {
        state.fields[k] = el.value;
        const box = setFieldPreview(k);
        if (box) fitBox(box);
        updateMeters();
        const j = stepOf(k);
        const chip = $(`.wiz-chip[data-go="${j}"]`);
        if (chip) chip.classList.toggle("done", stepDone(j));
        save();
      });
    });
    $$("[data-go]", $("#wizard")).forEach((b) => b.addEventListener("click", () => goStep(+b.dataset.go, false)));
    const done = $("#wizDone");
    if (done) done.addEventListener("click", () => {
      const left = W.filter((_, j) => !stepDone(j)).length;
      toast(left ? `아직 쓰지 않은 질문이 ${left}개 있어요. 숫자 버튼으로 이동할 수 있어요.` : "모두 썼어요! 오른쪽 위 [PDF 다운로드]로 저장하세요.");
    });
    updateMeters();
  }
  function goStep(j, fromSheet) {
    if (j < 0 || j >= W.length) return;
    state.wizStep = j;
    save();
    if (state.view === "all") {
      const card = $(`[data-card="${j}"]`);
      card.scrollIntoView({ behavior: "smooth", block: "start" });
      const el = $("[data-edit]", card);
      if (el) setTimeout(() => el.focus({ preventScroll: true }), 350);
      return;
    }
    renderWizard();
    const el = $("#wizard [data-edit]");
    if (fromSheet) $("#wizard").closest(".card").scrollIntoView({ behavior: "smooth", block: "start" });
    if (el) el.focus({ preventScroll: true });
  }
  function updateMeters() {
    $$("#wizard [data-meter]").forEach((m) => {
      const s = fitStatus[m.dataset.meter];
      const bar = m.previousElementSibling;
      if (!s) return;
      const pct = Math.round(s.ratio * 100);
      const cls = s.over ? " over" : s.fs < BASE ? " shrink" : "";
      m.className = "ed-meter" + cls;
      bar.className = "ed-bar" + cls;
      bar.firstElementChild.style.width = Math.min(100, pct) + "%";
      m.textContent = s.over ? "칸이 넘쳐요! 줄여 주세요" : s.fs < BASE ? `칸의 ${pct}% · 글자 ${s.fs}pt로 작아짐` : pct ? `칸의 ${pct}%` : "";
    });
  }

  /* ───────── 학생 정보 ───────── */
  function bindInfo() {
    $$("[data-bind]").forEach((el) => {
      el.value = state.info[el.dataset.bind];
      el.addEventListener("input", () => {
        state.info[el.dataset.bind] = el.value;
        $(`[data-info="${el.dataset.bind}"]`).textContent = el.value;
        save();
      });
    });
    $$(".seg [data-view]").forEach((b) => b.addEventListener("click", () => {
      state.view = b.dataset.view; save(); renderWizard();
    }));
  }

  /* ───────── 알림 · 확인창 ───────── */
  let toastTimer;
  function toast(msg, { error = false, action = null, ms = 5000 } = {}) {
    const t = $("#toast");
    t.className = "toast" + (error ? " error" : "");
    t.innerHTML = "<span></span>";
    t.firstChild.textContent = msg;
    if (action) {
      const b = document.createElement("button");
      b.textContent = action.label;
      b.onclick = () => { t.hidden = true; action.fn(); };
      t.appendChild(b);
    }
    t.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => (t.hidden = true), error ? Math.max(ms, 9000) : ms);
  }
  function ask(msg, yes = "확인") {
    return new Promise((resolve) => {
      $("#modalMsg").textContent = msg;
      $("#modalYes").textContent = yes;
      $("#modal").hidden = false;
      const done = (v) => { $("#modal").hidden = true; resolve(v); };
      $("#modalYes").onclick = () => done(true);
      $("#modalNo").onclick = () => done(false);
    });
  }
  const busy = (on, msg) => { $("#overlay").hidden = !on; if (msg) $("#overlayMsg").textContent = msg; };

  /* ───────── 저장 · 불러오기 · 초기화 ───────── */
  // 파일명: 지구과학 독서 탐구(20304 가나다)  ← 학번 = 학년(2) + 반 2자리 + 번호 2자리
  // 파일 이름: 지구과학 독서 탐구(20304 가나다)  ← 학번 = 학년(2) + 반 2자리 + 번호 2자리
  function fileBase() {
    const i = state.info;
    const pad = (v) => (/^\d+$/.test(v) ? v.padStart(2, "0") : v);
    const cls = i.cls.trim(), num = i.num.trim(), name = i.name.trim();
    const id = cls && num ? "2" + pad(cls) + pad(num) : "";
    const who = [id, name].filter(Boolean).join(" ");
    return ("지구과학 독서 탐구" + (who ? `(${who})` : "")).replace(/[^\p{L}\p{N} ()._-]/gu, "");
  }
  function download(blob, name) {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }
  function refreshAll() {
    $$("[data-bind]").forEach((el) => (el.value = state.info[el.dataset.bind]));
    renderSheets();
    renderWizard();
    save();
  }
  function bindFiles() {
    $("#btnSaveJson").addEventListener("click", () => {
      const data = { app: "earthsci-reading-worksheet", version: 3, info: state.info, fields: state.fields };
      download(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }), fileBase() + ".json");
      toast("작업 파일을 저장했습니다. [불러오기]로 이어서 쓸 수 있어요.");
    });
    $("#fileLoad").addEventListener("change", async (ev) => {
      const f = ev.target.files[0];
      ev.target.value = "";
      if (!f) return;
      try {
        const data = JSON.parse(await f.text());
        if (!data.fields && !data.answers) throw new Error();
        state = merge(blank(), { ...data, view: state.view });
        refreshAll();
        toast("작업 파일을 불러왔습니다.");
      } catch (_) { toast("이 앱에서 저장한 작업 파일(.json)이 아닙니다.", { error: true }); }
    });
    $("#btnReset").addEventListener("click", async () => {
      if (!(await ask("활동지에 쓴 내용과 학생 정보를 모두 지울까요?", "모두 지우기"))) return;
      const prev = JSON.parse(JSON.stringify(state));
      state = { ...blank(), view: state.view };
      refreshAll();
      toast("모두 지웠습니다.", { action: { label: "되돌리기", fn: () => { state = prev; refreshAll(); } } });
    });
  }

  /* ───────── PDF ───────── */
  async function preflight() {
    const over = Object.entries(fitStatus).filter(([, s]) => s.over).map(([k]) => F[k].label.replace(/^\d+\.\s*/, ""));
    const empty = W.filter((_, j) => !stepDone(j)).length;
    const msgs = [];
    if (!state.info.name.trim()) msgs.push("· 이름이 비어 있어요.");
    if (!state.info.cls.trim() || !state.info.num.trim()) msgs.push("· 반 또는 번호가 비어 있어 파일명에 학번이 들어가지 않아요.");
    if (empty) msgs.push(`· 아직 쓰지 않은 질문: ${empty}개`);
    if (over.length) msgs.push(`· 글이 칸을 넘쳐 잘리는 곳: ${over.join(", ")}`);
    if (!msgs.length) return true;
    return ask(msgs.join("\n") + "\n\n그래도 저장할까요?", "그대로 저장");
  }

  async function exportPDF() {
    if (!window.html2canvas || !window.jspdf) return toast("PDF 도구를 불러오지 못했습니다. 새로고침 후 다시 시도하세요.", { error: true });
    if (!(await preflight())) return;
    busy(true, "PDF를 만드는 중…");
    const holder = document.createElement("div");
    holder.style.cssText = "position:fixed;left:-20000px;top:0;width:210mm;background:#fff;";
    try {
      if (document.fonts && document.fonts.ready) await document.fonts.ready;
      $$("#preview .sheet").forEach((s) => {
        const c = s.cloneNode(true);
        c.style.transform = "none";
        holder.appendChild(c);
      });
      document.body.appendChild(holder);
      const { jsPDF } = window.jspdf;
      const pdf = new jsPDF({ unit: "mm", format: "a4", orientation: "portrait", compress: true });
      const sheets = $$(".sheet", holder);
      for (let i = 0; i < sheets.length; i++) {
        $("#overlayMsg").textContent = `PDF를 만드는 중… (${i + 1}/${sheets.length}쪽)`;
        const canvas = await window.html2canvas(sheets[i], { scale: 2.2, backgroundColor: "#ffffff", logging: false, useCORS: true });
        if (i) pdf.addPage("a4", "portrait");
        pdf.addImage(canvas.toDataURL("image/jpeg", 0.92), "JPEG", 0, 0, 210, 297, undefined, "FAST");
      }
      pdf.setProperties({ title: fileBase(), subject: "지구과학 독서 연계 심화 탐구 활동지" });
      pdf.save(fileBase() + ".pdf");
      toast("PDF를 저장했습니다. 다운로드 폴더를 확인하세요.");
    } catch (e) {
      console.error(e);
      toast("PDF를 만들지 못했습니다. [인쇄] 버튼 → 'PDF로 저장'을 이용해 보세요.\n" + e.message, { error: true });
    } finally { holder.remove(); busy(false); }
  }

  /* ───────── 미리보기 크기 ───────── */
  function scalePreview() {
    const pv = $("#preview");
    const sheet = $(".sheet", pv);
    if (!sheet) return;
    const w = sheet.offsetWidth, h = sheet.offsetHeight;
    const avail = pv.clientWidth - (window.innerWidth <= 900 ? 16 : 32);
    const s = Math.min(1, avail / w);
    $$(".sheet-wrap", pv).forEach((wrap) => {
      wrap.style.width = w * s + "px";
      wrap.style.height = h * s + "px";
      wrap.firstElementChild.style.transform = `scale(${s})`;
    });
  }

  /* ───────── 시작 ───────── */
  buildSheets();
  bindInfo();
  bindFiles();
  renderSheets();
  renderWizard();
  scalePreview();
  window.addEventListener("resize", scalePreview);
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => { fitAll(); scalePreview(); });
    if (document.fonts.addEventListener) document.fonts.addEventListener("loadingdone", () => fitAll());
  }
  $("#btnPdf").addEventListener("click", exportPDF);
  $("#btnPrint").addEventListener("click", async () => { if (await preflight()) window.print(); });

  // 테스트용
  window.__worksheet = { get state() { return state; }, fitStatus };
})();
