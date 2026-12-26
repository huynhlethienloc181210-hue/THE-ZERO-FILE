/* =========================================================
   THE ZERO FILE — INVESTIGATION UPGRADE PACK
   Evidence board · Cross-check · Interview notebook
   Quiz analytics support · Branch outcomes · Achievements
   Autosaved field journal · Responsive enhancements
   ========================================================= */
(() => {
  "use strict";

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const params = new URLSearchParams(window.location.search);
  const caseId = params.get("case") || "case_001";
  const DATA_URL = "./data/cases.json";
  const PREFIX = "zeroFile.";
  const KEY = {
    board: `zeroFile.boardLinks.${caseId}`,
    comparisons: `zeroFile.comparisons.${caseId}`,
    interviews: `zeroFile.interviews.${caseId}`,
    journal: `zeroFile.journal.${caseId}`,
    quiz: `zeroFile.quiz.${caseId}`,
    achievements: "zeroFile.achievements",
    active: `zeroFile.lastActiveSection.${caseId}`,
    logs: `zeroFile.logs.${caseId}`
  };

  let language = localStorage.getItem("zeroFile.language") === "en" ? "en" : "vi";
  let gameData = null;
  let currentCase = null;
  let activeUpgradeView = null;
  let boardSelection = [];
  let sourceCache = [];
  let toastTimer = null;
  let coreReady = Boolean(window.__zeroFileCaseReady);

  const text = {
    vi: {
      board: "Bảng chứng cứ", compare: "Đối chiếu", interview: "Thẩm vấn", journal: "Nhật ký & thành tựu",
      boardTitle: "BẢNG CHỨNG CỨ TƯƠNG TÁC", boardSub: "Chọn các dữ kiện, nối những mối liên hệ và ghi lại cơ sở suy luận của bạn.",
      connectionMap: "SƠ ĐỒ LIÊN KẾT ĐÃ THIẾT LẬP", connectionMapSub: "Các cặp dữ kiện bạn đã nối trong hồ sơ này.",
      compareTitle: "ĐỐI CHIẾU NGUỒN TIN", compareSub: "Đặt hai nguồn cạnh nhau để nhận ra điểm trùng khớp, khác biệt và phần chưa được xác minh.",
      interviewTitle: "PHÒNG THẨM VẤN", interviewSub: "Lưu câu hỏi, lời khai đã có và ghi chú xác minh. Hệ thống không tự tạo lời khai chưa có trong hồ sơ.",
      journalTitle: "NHẬT KÝ ĐIỀU TRA & THÀNH TỰU", journalSub: "Mọi ghi chú và thao tác điều tra quan trọng được lưu cục bộ trên thiết bị này.",
      sources: "NGUỒN DỮ KIỆN", evidence: "Chứng cứ", documents: "Tài liệu", characters: "Nhân vật", events: "Sự kiện",
      search: "Tìm trong hồ sơ…", all: "Tất cả nguồn", selectTwo: "Chọn hai dữ kiện để tạo liên kết.",
      relation: "LOẠI LIÊN HỆ", supports: "Hỗ trợ / củng cố", contradicts: "Mâu thuẫn", chronology: "Liên hệ thời gian", related: "Có liên quan",
      note: "GHI CHÚ SUY LUẬN", notePlaceholder: "Vì sao hai dữ kiện có liên quan? Dữ kiện nào hỗ trợ nhận định này?", saveLink: "LƯU LIÊN KẾT",
      savedLinks: "LIÊN KẾT ĐÃ GHI NHẬN", remove: "Xóa", emptyLinks: "Chưa có liên kết. Chọn hai thẻ dữ kiện để bắt đầu.",
      firstSource: "NGUỒN THỨ NHẤT", secondSource: "NGUỒN THỨ HAI", choose: "— Chọn nguồn —", compare: "ĐỐI CHIẾU NGAY", compareResult: "KẾT QUẢ ĐỐI CHIẾU", same: "TRÙNG KHỚP", different: "KHÁC BIỆT", missing: "CHƯA CÓ DỮ LIỆU",
      comparisonNote: "NHẬN ĐỊNH CỦA ĐIỀU TRA VIÊN", comparisonPlaceholder: "Ghi rõ điểm giống, khác và điều chưa thể kết luận.", saveComparison: "LƯU BẢN ĐỐI CHIẾU", history: "LỊCH SỬ ĐỐI CHIẾU",
      selectPerson: "CHỌN NHÂN VẬT", statement: "LỜI KHAI / THÔNG TIN ĐÃ GHI NHẬN", role: "Vai trò", status: "Trạng thái", relationInfo: "MỐI QUAN HỆ TRONG HỒ SƠ",
      question: "CÂU HỎI ĐIỀU TRA", questionPlaceholder: "Ghi câu hỏi bạn muốn xác minh…", quickQuestions: "GỢI Ý CÂU HỎI", linkedSource: "NGUỒN CẦN ĐỐI CHIẾU", sourceDetails: "CHI TIẾT NGUỒN ĐƯỢC CHỌN", assessment: "ĐÁNH GIÁ MỨC ĐỘ PHÙ HỢP", inconclusive: "Chưa đủ căn cứ", response: "GHI CHÚ / NỘI DUNG ĐƯỢC XÁC MINH", responsePlaceholder: "Chỉ ghi nội dung có căn cứ; đánh dấu nếu chưa được xác minh.", saveInterview: "LƯU BIÊN BẢN", interviewHistory: "BIÊN BẢN ĐÃ LƯU",
      prompts: ["Mốc thời gian nào xác nhận được bằng tài liệu?", "Có nguồn độc lập nào kiểm chứng lời khai này?", "Chi tiết nào trong lời khai chưa khớp với chứng cứ?"],
      addNote: "THÊM GHI CHÚ", journalPlaceholder: "Ghi lại suy nghĩ, giả thuyết hoặc câu hỏi còn bỏ ngỏ…", notes: "GHI CHÚ CÁ NHÂN", activity: "NHẬT KÝ HOẠT ĐỘNG", achievements: "THÀNH TỰU ĐIỀU TRA",
      unlocked: "ĐÃ MỞ KHÓA", locked: "CHƯA ĐẠT", noNotes: "Chưa có ghi chú cá nhân.", noLogs: "Chưa có hoạt động được ghi nhận.",
      achievementDefs: [
        ["first_document", "Độc giả hồ sơ", "Mở và đọc tài liệu đầu tiên."],
        ["evidence_keeper", "Người lưu chứng cứ", "Đánh dấu ít nhất một chứng cứ quan trọng."],
        ["timeline_reader", "Người dựng dòng thời gian", "Đánh dấu một sự kiện cần chú ý trong dòng thời gian."],
        ["connector", "Người kết nối", "Tạo liên kết đầu tiên trên bảng chứng cứ."],
        ["analyst", "Nhà phân tích", "Lưu một bản đối chiếu giữa hai nguồn."],
        ["interviewer", "Người thẩm vấn", "Lưu biên bản thẩm vấn đầu tiên."],
        ["quiz_complete", "Kiểm tra viên", "Hoàn thành toàn bộ câu hỏi của hồ sơ."],
        ["perfect_quiz", "Suy luận chính xác", "Đạt ít nhất 90% điểm trắc nghiệm."],
        ["case_solved", "Hồ sơ được giải quyết", "Đưa ra kết luận phù hợp với chứng cứ."],
        ["perfect_case", "Điều tra hoàn hảo", "Đúng kết luận và đạt ít nhất 80% điểm trắc nghiệm."]
      ],
      saved: "Đã lưu tự động.", sourceMissing: "Nguồn này không còn trong dữ liệu hồ sơ.", required: "Hãy điền đầy đủ các trường bắt buộc.",
      noData: "Không tìm thấy dữ liệu cho hồ sơ này.", case: "HỒ SƠ", deleteConfirm: "Xóa mục đã chọn?", selectPersonPrompt: "Chọn nhân vật để xem dữ liệu đã ghi nhận.",
      quizCorrect: "CHÍNH XÁC", quizIncorrect: "CHƯA CHÍNH XÁC", noAnswer: "Chưa trả lời", score: "ĐIỂM", quizReview: "XEM LẠI KẾT QUẢ TRẮC NGHIỆM",
      boardDone: "Đã tạo liên kết trên bảng chứng cứ.", compareDone: "Đã lưu bản đối chiếu.", interviewDone: "Đã lưu biên bản thẩm vấn.", journalDone: "Đã lưu ghi chú.",
      reportPerfect: "ĐIỀU TRA HOÀN HẢO", reportPartial: "ĐÃ LÀM RÕ MỘT PHẦN", reportUnresolved: "HỒ SƠ CHƯA ĐƯỢC GIẢI QUYẾT",
      reportPerfectText: "Kết luận phù hợp với chứng cứ và phần lớn câu hỏi đã được trả lời chính xác.", reportPartialText: "Một phần quan trọng đã được làm rõ, nhưng vẫn còn dữ kiện cần kiểm chứng.", reportUnresolvedText: "Kết luận hiện tại chưa đủ căn cứ. Hãy xem lại các nguồn và những điểm còn mâu thuẫn.",
      close: "Đóng", saveError: "Không thể lưu dữ liệu trên thiết bị này. Hãy kiểm tra cài đặt trình duyệt."
    },
    en: {
      board: "Evidence Board", compare: "Cross-check", interview: "Interview Room", journal: "Journal & Achievements",
      boardTitle: "INTERACTIVE EVIDENCE BOARD", boardSub: "Select sources, connect related findings, and record the reasoning behind each link.",
      connectionMap: "ESTABLISHED CONNECTION MAP", connectionMapSub: "Source pairs you have connected in this case.",
      compareTitle: "SOURCE CROSS-CHECK", compareSub: "Place two sources side by side to identify agreements, differences, and unresolved details.",
      interviewTitle: "INTERVIEW ROOM", interviewSub: "Record questions, existing statements, and verification notes. The system does not invent unrecorded testimony.",
      journalTitle: "INVESTIGATION JOURNAL & ACHIEVEMENTS", journalSub: "Your notes and important investigation actions are saved locally on this device.",
      sources: "SOURCE RECORDS", evidence: "Evidence", documents: "Documents", characters: "People", events: "Events",
      search: "Search this case…", all: "All sources", selectTwo: "Select two sources to create a connection.",
      relation: "CONNECTION TYPE", supports: "Supports", contradicts: "Contradicts", chronology: "Timeline relation", related: "Related",
      note: "INVESTIGATOR'S NOTE", notePlaceholder: "Why are these sources connected? Which details support this observation?", saveLink: "SAVE CONNECTION",
      savedLinks: "RECORDED CONNECTIONS", remove: "Remove", emptyLinks: "No connections yet. Select two source cards to begin.",
      firstSource: "FIRST SOURCE", secondSource: "SECOND SOURCE", choose: "— Select source —", compare: "CROSS-CHECK SOURCES", compareResult: "CROSS-CHECK RESULT", same: "MATCH", different: "DIFFERENCE", missing: "NO DATA",
      comparisonNote: "INVESTIGATOR'S ASSESSMENT", comparisonPlaceholder: "Record similarities, differences, and what cannot yet be concluded.", saveComparison: "SAVE COMPARISON", history: "COMPARISON HISTORY",
      selectPerson: "SELECT PERSON", statement: "RECORDED STATEMENT / INFORMATION", role: "Role", status: "Status", relationInfo: "RECORDED RELATIONSHIPS",
      question: "INVESTIGATION QUESTION", questionPlaceholder: "Record the question you want to verify…", quickQuestions: "SUGGESTED QUESTIONS", linkedSource: "SOURCE TO CROSS-CHECK", sourceDetails: "SELECTED SOURCE DETAILS", assessment: "ASSESSMENT OF THE STATEMENT", inconclusive: "Insufficient evidence", response: "NOTES / VERIFIED INFORMATION", responsePlaceholder: "Record only supported information; mark anything not yet verified.", saveInterview: "SAVE INTERVIEW RECORD", interviewHistory: "SAVED INTERVIEW RECORDS",
      prompts: ["Which document can verify this timestamp?", "Is there an independent source that supports this statement?", "Which detail does not match the available evidence?"],
      addNote: "ADD NOTE", journalPlaceholder: "Record an observation, hypothesis, or unresolved question…", notes: "PERSONAL NOTES", activity: "ACTIVITY LOG", achievements: "INVESTIGATION ACHIEVEMENTS",
      unlocked: "UNLOCKED", locked: "NOT YET EARNED", noNotes: "No personal notes yet.", noLogs: "No recorded activity yet.",
      achievementDefs: [
        ["first_document", "Archive Reader", "Open and read your first document."],
        ["evidence_keeper", "Evidence Keeper", "Mark at least one evidence item as important."],
        ["timeline_reader", "Timeline Analyst", "Mark an event that deserves closer attention."],
        ["connector", "The Connector", "Create your first evidence-board connection."],
        ["analyst", "Analyst", "Save a cross-check between two sources."],
        ["interviewer", "Interviewer", "Save your first interview record."],
        ["quiz_complete", "Case Examiner", "Answer every quiz question in the case."],
        ["perfect_quiz", "Precise Deduction", "Score at least 90% on the investigation quiz."],
        ["case_solved", "Case Concluded", "Submit a conclusion supported by the evidence."],
        ["perfect_case", "Perfect Investigation", "Submit the supported conclusion and score at least 80% on the quiz."]
      ],
      saved: "Autosaved.", sourceMissing: "This source is no longer available in the case data.", required: "Complete all required fields.",
      noData: "No data was found for this case.", case: "CASE", deleteConfirm: "Remove this item?", selectPersonPrompt: "Select a person to review recorded information.",
      quizCorrect: "CORRECT", quizIncorrect: "NOT CORRECT", noAnswer: "Unanswered", score: "SCORE", quizReview: "REVIEW QUIZ RESULTS",
      boardDone: "Connection added to the evidence board.", compareDone: "Comparison saved.", interviewDone: "Interview record saved.", journalDone: "Note saved.",
      reportPerfect: "PERFECT INVESTIGATION", reportPartial: "PARTIALLY RESOLVED", reportUnresolved: "CASE UNRESOLVED",
      reportPerfectText: "Your conclusion is supported by the evidence and most quiz questions were answered correctly.", reportPartialText: "An important part has been clarified, but some findings still need verification.", reportUnresolvedText: "The current conclusion is not sufficiently supported. Review the sources and unresolved conflicts.",
      close: "Close", saveError: "Could not save data on this device. Check your browser settings."
    }
  };

  const t = key => text[language]?.[key] ?? text.vi[key] ?? key;
  const local = value => {
    if (value == null) return "";
    if (typeof value === "string" || typeof value === "number") return String(value);
    return String(value[language] ?? value.vi ?? value.en ?? "");
  };
  const safeParse = (value, fallback = []) => {
    try { const parsed = JSON.parse(value || "null"); return parsed == null ? fallback : parsed; }
    catch { return fallback; }
  };
  const read = (key, fallback = []) => safeParse(localStorage.getItem(key), fallback);
  const save = (key, value) => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      if (window.ZeroFileStorage?.set) window.ZeroFileStorage.set(key, value).catch(error => console.warn("IndexedDB save skipped:", error));
      return true;
    } catch (error) {
      console.error("THE ZERO FILE: local save failed", error);
      toast(t("saveError"), "error");
      return false;
    }
  };
  const create = (tag, className, content) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (content != null) node.textContent = String(content);
    return node;
  };
  const formatTime = value => {
    if (!value) return "—";
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? String(value) : date.toLocaleString(language === "vi" ? "vi-VN" : "en-US", { dateStyle: "medium", timeStyle: "short" });
  };
  const normalizedArray = value => Array.isArray(value) ? value : [];

  function toast(message, type = "success") {
    let node = $("#zfu-toast");
    if (!node) {
      node = create("div", "zfu-toast");
      node.id = "zfu-toast";
      node.setAttribute("role", "status");
      node.setAttribute("aria-live", "polite");
      document.body.appendChild(node);
    }
    node.textContent = message;
    node.dataset.type = type;
    node.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => node.classList.remove("is-visible"), 2600);
  }

  function getSources() {
    if (!currentCase) return [];
    const sources = [];
    const add = (kind, item, index) => {
      const id = String(item.id ?? item.code ?? `${kind}_${index + 1}`);
      const code = String(item.code ?? item.id ?? `${kind.toUpperCase()}-${index + 1}`);
      const title = local(item.title ?? item.name) || code;
      const role = local(item.role);
      const category = local(item.category ?? item.type);
      const date = local(item.date ?? item.time ?? item.datetime ?? "");
      const location = local(item.location);
      const description = local(item.description ?? item.content ?? item.statement ?? item.relation);
      const status = local(item.status);
      const kindLabel = t(kind === "evidence" ? "evidence" : kind === "document" ? "documents" : kind === "character" ? "characters" : "events");
      sources.push({
        key: `${kind}:${id}`, id, kind, code, title, label: title, kindLabel,
        date: String(date), location, category, role, status,
        description, statement: local(item.statement), raw: item
      });
    };
    normalizedArray(currentCase.evidence).forEach((item, index) => add("evidence", item, index));
    normalizedArray(currentCase.documents).forEach((item, index) => add("document", item, index));
    normalizedArray(currentCase.characters).forEach((item, index) => add("character", item, index));
    normalizedArray(currentCase.timeline).forEach((item, index) => add("event", item, index));
    sourceCache = sources;
    return sources;
  }

  function sourceByKey(key) {
    return sourceCache.find(item => item.key === key) || null;
  }

  function sourceSummary(source) {
    if (!source) return t("sourceMissing");
    return `${source.kindLabel} · ${source.code} · ${source.title}`;
  }

  function addNavAndViews() {
    const nav = $(".sidebar-nav");
    const main = $(".main-content");
    if (!nav || !main) return;

    const navDefs = [
      ["board", "◫"], ["compare", "⇄"], ["interview", "♙"], ["journal", "✧"]
    ];
    navDefs.forEach(([id, icon]) => {
      if (!nav.querySelector(`[data-zfu-section="${id}"]`)) {
        const button = create("button", "nav-item zfu-nav-item");
        button.type = "button";
        button.dataset.zfuSection = id;
        const iconNode = create("span", "nav-icon", icon);
        const label = create("span", "zfu-nav-label", t(id));
        button.append(iconNode, label);
        button.addEventListener("click", () => showView(id));
        nav.appendChild(button);
      }
      const viewId = `zfu-${id}-view`;
      if (!document.getElementById(viewId)) {
        const section = create("section", "zfu-view");
        section.id = viewId;
        section.hidden = true;
        const header = create("div", "zfu-heading");
        const copy = create("div", "");
        const eyebrow = create("span", "zfu-eyebrow", `THE ZERO FILE / ${id.toUpperCase()}`);
        const heading = create("h2", "", t(`${id}Title`));
        const subtitle = create("p", "", t(`${id}Sub`));
        copy.append(eyebrow, heading, subtitle);
        const badge = create("span", "zfu-heading-badge", `CASE / ${String(currentCase?.number || "001").padStart(3, "0")}`);
        header.append(copy, badge);
        const workspace = create("div", "zfu-workspace");
        workspace.id = `zfu-${id}-workspace`;
        section.append(header, workspace);
        main.appendChild(section);
      }
    });

    $$(".nav-item[data-section]").forEach(button => {
      if (button.dataset.zfuBound === "true") return;
      button.dataset.zfuBound = "true";
      button.addEventListener("click", () => {
        hideUpgradeViews();
        const section = button.dataset.section || "overview";
        localStorage.setItem(KEY.active, section);
      });
    });
    const continueButton = $("#continue-investigation");
    continueButton?.addEventListener("click", hideUpgradeViews);

    const progress = $(".progress-steps");
    if (progress) {
      const items = [
        ["zfu-board", t("board")], ["zfu-compare", t("compare")],
        ["zfu-interview", t("interview")], ["zfu-journal", t("journal")]
      ];
      items.forEach(([id, label]) => {
        if (progress.querySelector(`[data-progress-step="${id}"]`)) return;
        const step = create("div", "progress-step zfu-progress-step");
        step.dataset.progressStep = id;
        step.append(create("span", "step-indicator"), create("span", "", label));
        progress.appendChild(step);
      });
    }
  }

  function hideCoreViews() {
    ["#documents-view", "#evidence-view", "#characters-view", "#timeline-view", "#quiz-view", "#culprit-view", "#deduction-view", ".overview-grid", ".lower-grid", ".zero-advanced-view"].forEach(selector => {
      $$(selector).forEach(node => { node.hidden = true; });
    });
  }

  function hideUpgradeViews() {
    $$(".zfu-view").forEach(node => { node.hidden = true; });
    $$(".zfu-nav-item").forEach(node => node.classList.remove("active"));
    if (activeUpgradeView) localStorage.setItem(KEY.active, activeUpgradeView);
    activeUpgradeView = null;
  }

  function showView(id) {
    hideCoreViews();
    $$(".zfu-view").forEach(node => { node.hidden = node.id !== `zfu-${id}-view`; });
    $$(".nav-item").forEach(node => node.classList.remove("active"));
    const button = $(`[data-zfu-section="${id}"]`);
    button?.classList.add("active");
    activeUpgradeView = id;
    localStorage.setItem(KEY.active, id);
    if (id === "board") renderBoard();
    if (id === "compare") renderCompare();
    if (id === "interview") renderInterview();
    if (id === "journal") renderJournal();
    updateProgressSteps();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function restoreSavedView() {
    if (!coreReady || !currentCase) return;
    const last = localStorage.getItem(KEY.active);
    if (["board", "compare", "interview", "journal"].includes(last)) showView(last);
  }

  function makeSelect(options, value = "", placeholder = t("choose")) {
    const select = create("select", "zfu-field");
    const first = create("option", "", placeholder);
    first.value = "";
    select.appendChild(first);
    options.forEach(option => {
      const node = create("option", "", option.label);
      node.value = option.value;
      if (option.value === value) node.selected = true;
      select.appendChild(node);
    });
    return select;
  }

  function makeButton(label, className = "zfu-button") {
    const button = create("button", className, label);
    button.type = "button";
    return button;
  }

  function makePanel(title, subtitle = "") {
    const panel = create("section", "zfu-panel");
    panel.appendChild(create("h3", "zfu-panel-title", title));
    if (subtitle) panel.appendChild(create("p", "zfu-muted", subtitle));
    return panel;
  }

  function updateProgressSteps() {
    const stats = getQuizStats();
    const readDocs = read(`zeroFile.readDocuments.${caseId}`, []);
    const markedEvidence = read(`zeroFile.importantEvidence.${caseId}`, []);
    const markedTimeline = read(`zeroFile.importantTimeline.${caseId}`, []);
    const links = read(KEY.board, []);
    const comparisons = read(KEY.comparisons, []);
    const interviews = read(KEY.interviews, []);
    const notes = read(KEY.journal, []);
    const completed = {
      "zfu-board": links.length > 0,
      "zfu-compare": comparisons.length > 0,
      "zfu-interview": interviews.length > 0,
      "zfu-journal": notes.length > 0
    };
    Object.entries(completed).forEach(([id, done]) => {
      const step = $(`[data-progress-step="${id}"]`);
      if (!step) return;
      step.classList.toggle("completed", done);
      const indicator = $(".step-indicator", step);
      if (indicator) indicator.textContent = done ? "✓" : "";
    });
    const allSteps = $$(".progress-step");
    const completedSteps = allSteps.filter(step => step.classList.contains("completed")).length;
    const percentage = Math.round((completedSteps / Math.max(1, allSteps.length)) * 100);
    const progressCircle = $("#progress-circle");
    const progressText = $("#progress-percent");
    if (progressCircle) progressCircle.style.setProperty("--progress", `${percentage}%`);
    if (progressText) progressText.textContent = `${percentage}%`;
    updateAchievements();
    return { stats, readDocs, markedEvidence, markedTimeline, links, comparisons, interviews, notes };
  }

  function renderBoard() {
    const host = $("#zfu-board-workspace");
    if (!host || !currentCase) return;
    const sources = getSources();
    const savedLinks = read(KEY.board, []);
    boardSelection = boardSelection.filter(key => sourceByKey(key));
    host.replaceChildren();

    const toolbar = create("div", "zfu-toolbar");
    const search = create("input", "zfu-field");
    search.type = "search";
    search.placeholder = t("search");
    const filter = makeSelect([
      { value: "evidence", label: t("evidence") }, { value: "document", label: t("documents") },
      { value: "character", label: t("characters") }, { value: "event", label: t("events") }
    ], "", t("all"));
    toolbar.append(search, filter);
    const intro = create("div", "zfu-board-intro", `${t("sources")} · ${sources.length} / ${t("selectTwo")}`);
    const grid = create("div", "zfu-source-grid");

    const drawNodes = () => {
      grid.replaceChildren();
      const term = search.value.trim().toLocaleLowerCase();
      const kind = filter.value;
      const visible = sources.filter(source => (!kind || source.kind === kind) && (!term || `${source.code} ${source.title} ${source.description} ${source.kindLabel}`.toLocaleLowerCase().includes(term)));
      if (!visible.length) grid.appendChild(create("div", "zfu-empty", t("noData")));
      visible.forEach(source => {
        const card = makeButton("", "zfu-source-node");
        card.dataset.sourceKey = source.key;
        card.classList.toggle("is-selected", boardSelection.includes(source.key));
        card.append(create("span", "zfu-node-type", `${source.kindLabel} / ${source.code}`));
        card.append(create("strong", "zfu-node-title", source.title));
        if (source.date) card.append(create("small", "zfu-node-meta", source.date));
        if (source.location) card.append(create("small", "zfu-node-meta", source.location));
        const snippet = source.description.slice(0, 180);
        if (snippet) card.append(create("p", "zfu-node-description", snippet + (source.description.length > 180 ? "…" : "")));
        card.addEventListener("click", () => {
          if (boardSelection.includes(source.key)) boardSelection = boardSelection.filter(item => item !== source.key);
          else {
            if (boardSelection.length >= 2) boardSelection = [source.key];
            else boardSelection.push(source.key);
          }
          drawNodes();
          drawComposer();
        });
        grid.appendChild(card);
      });
    };

    const composer = create("div", "zfu-board-composer");
    const drawComposer = () => {
      composer.replaceChildren();
      const selected = boardSelection.map(sourceByKey).filter(Boolean);
      if (selected.length < 2) {
        composer.appendChild(create("div", "zfu-empty", `${t("selectTwo")} (${selected.length}/2)`));
        return;
      }
      const chosen = create("div", "zfu-selected-pair");
      chosen.append(create("span", "", sourceSummary(selected[0])), create("b", "", "↔"), create("span", "", sourceSummary(selected[1])));
      const relation = makeSelect([
        { value: "supports", label: t("supports") },
        { value: "contradicts", label: t("contradicts") },
        { value: "chronology", label: t("chronology") },
        { value: "related", label: t("related") }
      ], "supports", t("relation"));
      const note = create("textarea", "zfu-field zfu-textarea");
      note.rows = 3;
      note.placeholder = t("notePlaceholder");
      const saveButton = makeButton(t("saveLink"), "zfu-button zfu-button-primary");
      saveButton.addEventListener("click", () => {
        const content = note.value.trim();
        if (!content) return toast(t("required"), "error");
        const list = read(KEY.board, []);
        list.unshift({ id: `link_${Date.now()}`, first: selected[0].key, second: selected[1].key, relation: relation.value, note: content, createdAt: new Date().toISOString() });
        if (!save(KEY.board, list)) return;
        boardSelection = [];
        appendActivity(t("boardDone"));
        toast(t("boardDone"));
        renderBoard();
        updateProgressSteps();
      });
      composer.append(chosen, relation, note, saveButton);
    };

    drawNodes();
    drawComposer();
    search.addEventListener("input", drawNodes);
    filter.addEventListener("change", drawNodes);

    const graphPanel = makePanel(t("connectionMap"), t("connectionMapSub"));
    const graph = create("div", "zfu-connection-board");
    if (!savedLinks.length) graph.append(create("div", "zfu-empty", t("emptyLinks")));
    savedLinks.forEach(link => {
      const first = sourceByKey(link.first);
      const second = sourceByKey(link.second);
      const edge = create("article", "zfu-connection-edge");
      const left = create("div", "zfu-connection-node");
      left.append(create("small", "", first?.kindLabel || "SOURCE"), create("strong", "", first?.title || link.first));
      const middle = create("div", "zfu-connection-bridge");
      middle.append(create("span", "zfu-connection-line"), create("b", "", "↔"), create("span", "zfu-tag", t(link.relation || "related")));
      const right = create("div", "zfu-connection-node");
      right.append(create("small", "", second?.kindLabel || "SOURCE"), create("strong", "", second?.title || link.second));
      const note = create("p", "zfu-connection-note", link.note || "");
      edge.append(left, middle, right, note);
      graph.appendChild(edge);
    });
    graphPanel.appendChild(graph);

    const linksPanel = makePanel(t("savedLinks"));
    const linkList = create("div", "zfu-record-list");
    if (!savedLinks.length) linkList.append(create("div", "zfu-empty", t("emptyLinks")));
    savedLinks.forEach(link => {
      const item = create("article", "zfu-record");
      const first = sourceByKey(link.first);
      const second = sourceByKey(link.second);
      const head = create("div", "zfu-record-pair");
      head.append(create("span", "", first?.title || link.first), create("b", "", "↔"), create("span", "", second?.title || link.second));
      const tag = create("span", "zfu-tag", t(link.relation || "related"));
      const body = create("p", "zfu-record-body", link.note || "");
      const footer = create("div", "zfu-record-footer");
      footer.append(create("small", "", formatTime(link.createdAt)));
      const remove = makeButton(t("remove"), "zfu-button zfu-button-quiet");
      remove.addEventListener("click", () => {
        if (!window.confirm(t("deleteConfirm"))) return;
        save(KEY.board, read(KEY.board, []).filter(entry => entry.id !== link.id));
        renderBoard();
        updateProgressSteps();
      });
      footer.append(remove);
      item.append(head, tag, body, footer);
      linkList.appendChild(item);
    });
    linksPanel.appendChild(linkList);
    host.append(toolbar, intro, grid, composer, graphPanel, linksPanel);
  }

  function renderCompare() {
    const host = $("#zfu-compare-workspace");
    if (!host || !currentCase) return;
    const sources = getSources();
    host.replaceChildren();

    const panel = makePanel(t("compareTitle"), t("compareSub"));
    const controls = create("div", "zfu-compare-controls");
    const firstWrap = create("label", "zfu-form-group");
    firstWrap.append(create("span", "zfu-form-label", t("firstSource")));
    const first = makeSelect(sources.map(item => ({ value: item.key, label: `${item.kindLabel} · ${item.code} · ${item.title}` })));
    firstWrap.appendChild(first);
    const secondWrap = create("label", "zfu-form-group");
    secondWrap.append(create("span", "zfu-form-label", t("secondSource")));
    const second = makeSelect(sources.map(item => ({ value: item.key, label: `${item.kindLabel} · ${item.code} · ${item.title}` })));
    secondWrap.appendChild(second);
    controls.append(firstWrap, secondWrap);
    const result = create("div", "zfu-comparison-result");
    const noteLabel = create("label", "zfu-form-group");
    noteLabel.append(create("span", "zfu-form-label", t("comparisonNote")));
    const note = create("textarea", "zfu-field zfu-textarea");
    note.rows = 3;
    note.placeholder = t("comparisonPlaceholder");
    noteLabel.appendChild(note);
    const saveButton = makeButton(t("saveComparison"), "zfu-button zfu-button-primary");

    const getFields = source => ({
      [language === "vi" ? "Mã hồ sơ" : "Reference"]: source.code,
      [language === "vi" ? "Loại nguồn" : "Source type"]: source.kindLabel,
      [language === "vi" ? "Ngày / thời gian" : "Date / time"]: source.date,
      [language === "vi" ? "Địa điểm" : "Location"]: source.location,
      [language === "vi" ? "Phân loại / vai trò" : "Category / role"]: source.category || source.role,
      [language === "vi" ? "Trạng thái" : "Status"]: source.status,
      [language === "vi" ? "Nội dung" : "Content"]: source.description || source.statement
    });

    const draw = () => {
      result.replaceChildren();
      const a = sourceByKey(first.value);
      const b = sourceByKey(second.value);
      if (!a || !b || a.key === b.key) {
        result.appendChild(create("div", "zfu-empty", t("selectTwo")));
        return;
      }
      const fieldsA = getFields(a);
      const fieldsB = getFields(b);
      const table = create("div", "zfu-compare-table");
      const header = create("div", "zfu-compare-row zfu-compare-header");
      header.append(create("strong", "", language === "vi" ? "TIÊU CHÍ" : "FIELD"), create("strong", "", a.title), create("strong", "", b.title));
      table.appendChild(header);
      Object.keys(fieldsA).forEach(key => {
        const va = String(fieldsA[key] || "").trim();
        const vb = String(fieldsB[key] || "").trim();
        const same = va && vb && va.toLocaleLowerCase() === vb.toLocaleLowerCase();
        const row = create("div", `zfu-compare-row ${same ? "is-match" : va && vb ? "is-different" : "is-missing"}`);
        row.append(create("span", "zfu-compare-field", key), create("span", "", va || t("missing")), create("span", "", vb || t("missing")));
        table.appendChild(row);
      });
      result.append(table);
      result.dataset.first = a.key;
      result.dataset.second = b.key;
    };
    first.addEventListener("change", draw);
    second.addEventListener("change", draw);
    saveButton.addEventListener("click", () => {
      const a = sourceByKey(first.value);
      const b = sourceByKey(second.value);
      if (!a || !b || a.key === b.key || !note.value.trim()) return toast(t("required"), "error");
      const list = read(KEY.comparisons, []);
      list.unshift({
        id: `comparison_${Date.now()}`,
        first: a.key, second: b.key,
        firstTitle: a.title, secondTitle: b.title,
        firstSnapshot: getFields(a), secondSnapshot: getFields(b),
        note: note.value.trim(), createdAt: new Date().toISOString()
      });
      if (!save(KEY.comparisons, list)) return;
      appendActivity(t("compareDone"));
      toast(t("compareDone"));
      renderCompare();
      updateProgressSteps();
    });
    panel.append(controls, result, noteLabel, saveButton);

    const historyPanel = makePanel(t("history"));
    const history = create("div", "zfu-record-list");
    const comparisons = read(KEY.comparisons, []);
    if (!comparisons.length) history.append(create("div", "zfu-empty", t("noData")));
    comparisons.forEach(item => {
      const record = create("article", "zfu-record");
      const a = sourceByKey(item.first), b = sourceByKey(item.second);
      record.append(create("strong", "", `${a?.title || item.firstTitle || item.first} ↔ ${b?.title || item.secondTitle || item.second}`));
      record.append(create("p", "zfu-record-body", item.note));
      const snapA = item.firstSnapshot || {};
      const snapB = item.secondSnapshot || {};
      if (Object.keys(snapA).length && Object.keys(snapB).length) {
        const snapshot = create("div", "zfu-snapshot-grid");
        Object.keys(snapA).forEach(field => {
          const row = create("div", "zfu-snapshot-row");
          row.append(create("span", "", field), create("span", "", snapA[field] || t("missing")), create("span", "", snapB[field] || t("missing")));
          snapshot.appendChild(row);
        });
        record.appendChild(snapshot);
      }
      record.append(create("small", "zfu-muted", formatTime(item.createdAt)));
      history.appendChild(record);
    });
    historyPanel.appendChild(history);
    host.append(panel, historyPanel);
    draw();
  }

  function normalizeRelationAlias(value) {
    return String(value ?? "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[đĐ]/g, char => char === "đ" ? "d" : "D")
      .replace(/[^a-z0-9]/gi, "")
      .toLowerCase();
  }

  function getCharacterAliases(character) {
    const imageName = String(character?.image || "").split("/").pop().replace(/\.[^.]+$/, "");
    const name = local(character?.name);
    const nameSlug = name.trim().replace(/\s+/g, "_");
    return new Set([character?.id, character?.code, imageName, name, nameSlug]
      .filter(Boolean).map(normalizeRelationAlias));
  }

  function findCharacterByRelationRef(reference) {
    const key = normalizeRelationAlias(reference);
    return normalizedArray(currentCase?.characters).find(character => getCharacterAliases(character).has(key)) || null;
  }

  function getRelationshipsFor(character) {
    const aliases = getCharacterAliases(character);
    return normalizedArray(currentCase?.relationships).filter(item =>
      normalizedArray(item.between).some(reference => aliases.has(normalizeRelationAlias(reference)))
    );
  }

  function renderInterview() {
    const host = $("#zfu-interview-workspace");
    if (!host || !currentCase) return;
    const characters = normalizedArray(currentCase.characters);
    const sources = getSources().filter(item => item.kind !== "character");
    host.replaceChildren();

    const panel = makePanel(t("interviewTitle"), t("interviewSub"));
    const selectorWrap = create("label", "zfu-form-group");
    selectorWrap.append(create("span", "zfu-form-label", t("selectPerson")));
    const selector = makeSelect(characters.map(character => ({ value: character.id, label: `${local(character.name)} · ${local(character.role)}` })));
    selectorWrap.appendChild(selector);

    const profile = create("div", "zfu-interview-profile");
    const statementPanel = makePanel(t("statement"));
    const statement = create("p", "zfu-statement-text", t("selectPersonPrompt"));
    statementPanel.appendChild(statement);
    const relationshipPanel = makePanel(t("relationInfo"));
    const relationshipList = create("div", "zfu-relation-list");
    relationshipPanel.appendChild(relationshipList);

    const questionWrap = create("label", "zfu-form-group");
    questionWrap.append(create("span", "zfu-form-label", t("question")));
    const question = create("textarea", "zfu-field zfu-textarea");
    question.rows = 2;
    question.placeholder = t("questionPlaceholder");
    questionWrap.appendChild(question);

    const quickWrap = create("div", "zfu-quick-questions");
    quickWrap.append(create("span", "zfu-form-label", t("quickQuestions")));
    t("prompts").forEach(prompt => {
      const button = makeButton(prompt, "zfu-button zfu-button-quiet");
      button.addEventListener("click", () => { question.value = prompt; question.focus(); });
      quickWrap.appendChild(button);
    });

    const sourceWrap = create("label", "zfu-form-group");
    sourceWrap.append(create("span", "zfu-form-label", t("linkedSource")));
    const sourceSelect = makeSelect(sources.map(source => ({ value: source.key, label: `${source.kindLabel} · ${source.code} · ${source.title}` })));
    sourceWrap.appendChild(sourceSelect);

    const sourcePreview = create("div", "zfu-source-preview");
    const drawSourcePreview = () => {
      sourcePreview.replaceChildren();
      const source = sourceByKey(sourceSelect.value);
      sourcePreview.appendChild(create("strong", "", t("sourceDetails")));
      if (!source) {
        sourcePreview.appendChild(create("p", "zfu-muted", t("choose")));
        return;
      }
      sourcePreview.appendChild(create("span", "zfu-tag", `${source.kindLabel} · ${source.code}`));
      sourcePreview.appendChild(create("h4", "", source.title));
      const metadata = [source.date, source.location, source.category || source.role, source.status].filter(Boolean).join(" · ");
      if (metadata) sourcePreview.appendChild(create("small", "zfu-muted", metadata));
      if (source.description) sourcePreview.appendChild(create("p", "zfu-record-body", source.description));
    };
    sourceSelect.addEventListener("change", drawSourcePreview);
    drawSourcePreview();

    const assessmentWrap = create("label", "zfu-form-group");
    assessmentWrap.append(create("span", "zfu-form-label", t("assessment")));
    const assessment = makeSelect([
      { value: "supports", label: t("supports") },
      { value: "contradicts", label: t("contradicts") },
      { value: "inconclusive", label: t("inconclusive") }
    ], "inconclusive", t("assessment"));
    assessmentWrap.appendChild(assessment);

    const responseWrap = create("label", "zfu-form-group");
    responseWrap.append(create("span", "zfu-form-label", t("response")));
    const response = create("textarea", "zfu-field zfu-textarea");
    response.rows = 4;
    response.placeholder = t("responsePlaceholder");
    responseWrap.appendChild(response);

    const personDetails = create("div", "zfu-person-details");
    const refreshPerson = () => {
      const character = characters.find(item => item.id === selector.value);
      personDetails.replaceChildren();
      relationshipList.replaceChildren();
      if (!character) {
        statement.textContent = t("selectPersonPrompt");
        return;
      }
      personDetails.append(create("strong", "", local(character.name)), create("span", "", `${t("role")}: ${local(character.role) || "—"}`), create("span", "", `${t("status")}: ${local(character.status) || "—"}`));
      statement.textContent = local(character.statement) || local(character.description) || t("noData");
      const relations = getRelationshipsFor(character.id);
      if (!relations.length && local(character.relation ?? character.relationship)) {
        relationshipList.append(create("p", "zfu-muted", local(character.relation ?? character.relationship)));
      } else if (!relations.length) {
        relationshipList.append(create("p", "zfu-muted", t("noData")));
      }
      relations.forEach(relation => {
        const otherIds = normalizedArray(relation.between).filter(reference =>
          !getCharacterAliases(character).has(normalizeRelationAlias(reference))
        );
        const otherNames = otherIds.map(reference => local(findCharacterByRelationRef(reference)?.name) || reference).join(", ");
        const row = create("div", "zfu-relation-item");
        row.append(create("strong", "", `${local(relation.type)} · ${otherNames}`), create("p", "", local(relation.description)));
        relationshipList.appendChild(row);
      });
    };
    selector.addEventListener("change", refreshPerson);

    const saveButton = makeButton(t("saveInterview"), "zfu-button zfu-button-primary");
    saveButton.addEventListener("click", () => {
      const character = characters.find(item => item.id === selector.value);
      if (!character || !question.value.trim() || !response.value.trim()) return toast(t("required"), "error");
      const list = read(KEY.interviews, []);
      const linkedSource = sourceByKey(sourceSelect.value);
      list.unshift({
        id: `interview_${Date.now()}`,
        characterId: character.id,
        question: question.value.trim(),
        response: response.value.trim(),
        source: sourceSelect.value,
        sourceSnapshot: linkedSource ? { code: linkedSource.code, title: linkedSource.title, kind: linkedSource.kindLabel, date: linkedSource.date, location: linkedSource.location, description: linkedSource.description } : null,
        statementSnapshot: local(character.statement) || local(character.description),
        assessment: assessment.value,
        createdAt: new Date().toISOString()
      });
      if (!save(KEY.interviews, list)) return;
      appendActivity(t("interviewDone"));
      toast(t("interviewDone"));
      renderInterview();
      updateProgressSteps();
    });

    panel.append(selectorWrap, personDetails, statementPanel, relationshipPanel, questionWrap, quickWrap, sourceWrap, sourcePreview, assessmentWrap, responseWrap, saveButton);
    profile.appendChild(panel);

    const historyPanel = makePanel(t("interviewHistory"));
    const history = create("div", "zfu-record-list");
    const records = read(KEY.interviews, []);
    if (!records.length) history.append(create("div", "zfu-empty", t("noData")));
    records.forEach(record => {
      const person = characters.find(character => character.id === record.characterId);
      const item = create("article", "zfu-record");
      item.append(create("span", "zfu-tag", local(person?.name) || record.characterId), create("strong", "", record.question), create("p", "zfu-record-body", record.response));
      const source = sourceByKey(record.source);
      const sourceTitle = source?.title || record.sourceSnapshot?.title;
      if (sourceTitle) item.append(create("small", "zfu-muted", `${t("linkedSource")}: ${sourceTitle}`));
      const assessmentLabel = record.assessment === "supports" ? t("supports") : record.assessment === "contradicts" ? t("contradicts") : t("inconclusive");
      item.append(create("span", "zfu-tag", assessmentLabel));
      item.append(create("small", "zfu-muted", formatTime(record.createdAt)));
      history.appendChild(item);
    });
    historyPanel.appendChild(history);
    host.append(profile, historyPanel);
    refreshPerson();
  }

  function getNormalizedQuizOptions(question) {
    const raw = question?.options;
    if (Array.isArray(raw)) {
      return raw.map((option, index) => ({
        id: String(option?.id ?? String.fromCharCode(65 + index)),
        label: local(option?.label ?? option?.text ?? option)
      }));
    }
    if (raw && typeof raw === "object") {
      return Object.entries(raw).map(([id, option]) => ({
        id: String(option?.id ?? id),
        label: local(option?.label ?? option?.text ?? option)
      }));
    }
    return [];
  }

  function getNormalizedCorrectId(question, options) {
    const answer = question?.correctAnswer;
    if (typeof answer === "number" && Number.isInteger(answer)) return options[answer]?.id ?? "";
    if (typeof answer === "string") {
      const value = answer.trim();
      const exact = options.find(option => option.id === value);
      if (exact) return exact.id;
      if (/^\d+$/.test(value)) return options[Number(value)]?.id ?? "";
    }
    return "";
  }

  function quizStats() {
    const session = read(KEY.quiz, {});
    const quiz = currentCase?.investigationQuiz || {};
    const questions = ["deduction", "report"].flatMap(type => normalizedArray(quiz[type]).map((question, index) => ({ type, question, id: String(question.id ?? `${type}_${index + 1}`) })));
    let answered = 0, correct = 0, points = 0, possible = 0;
    questions.forEach(({ type, question, id }) => {
      const value = Number(question.points) || 100;
      possible += value;
      const state = session[`${type}:${id}`];
      if (!state?.selected) return;
      answered++;
      const options = getNormalizedQuizOptions(question);
      const correctId = getNormalizedCorrectId(question, options);
      if (correctId && String(state.selected) === correctId) { correct++; points += value; }
    });
    const accuracy = possible ? Math.round(points / possible * 100) : 0;
    return { total: questions.length, answered, correct, points, possible, accuracy, complete: questions.length > 0 && answered === questions.length };
  }

  function getAchievementStore() {
    const value = read(KEY.achievements, []);
    return Array.isArray(value) ? value : [];
  }

  function unlockAchievement(id) {
    const list = getAchievementStore();
    if (list.some(item => item.id === id)) return;
    list.push({ id, caseId, unlockedAt: new Date().toISOString() });
    save(KEY.achievements, list);
  }

  function updateAchievements() {
    if (!currentCase) return;
    const readDocs = read(`zeroFile.readDocuments.${caseId}`, []);
    const important = read(`zeroFile.importantEvidence.${caseId}`, []);
    const links = read(KEY.board, []);
    const comparisons = read(KEY.comparisons, []);
    const interviews = read(KEY.interviews, []);
    const importantTimeline = read(`zeroFile.importantTimeline.${caseId}`, []);
    const stats = quizStats();
    const culprit = read(`zeroFile.culprit.${caseId}`, null);
    const ending = read(`zeroFile.ending.${caseId}`, null);
    if (readDocs.length) unlockAchievement("first_document");
    if (important.length) unlockAchievement("evidence_keeper");
    if (importantTimeline.length) unlockAchievement("timeline_reader");
    if (links.length) unlockAchievement("connector");
    if (comparisons.length) unlockAchievement("analyst");
    if (interviews.length) unlockAchievement("interviewer");
    if (stats.complete) unlockAchievement("quiz_complete");
    if (stats.complete && stats.accuracy >= 90) unlockAchievement("perfect_quiz");
    if (culprit?.submitted && culprit?.correct) unlockAchievement("case_solved");
    if (ending?.branch === "perfect") unlockAchievement("perfect_case");
  }

  function appendActivity(message) {
    const logs = read(KEY.logs, []);
    logs.unshift({ time: formatTime(new Date().toISOString()), message, latest: true });
    save(KEY.logs, logs.slice(0, 100));
    document.dispatchEvent(new CustomEvent("zero-file-upgrade-activity", { detail: { caseId, message } }));
  }

  function renderJournal() {
    const host = $("#zfu-journal-workspace");
    if (!host || !currentCase) return;
    host.replaceChildren();
    updateAchievements();

    const stats = quizStats();
    const readDocs = read(`zeroFile.readDocuments.${caseId}`, []);
    const important = read(`zeroFile.importantEvidence.${caseId}`, []);
    const markedTimeline = read(`zeroFile.importantTimeline.${caseId}`, []);
    const links = read(KEY.board, []);
    const comparisons = read(KEY.comparisons, []);
    const interviews = read(KEY.interviews, []);
    const ending = read(`zeroFile.ending.${caseId}`, null);
    const summary = create("div", "zfu-stats-grid");
    [
      [readDocs.length, language === "vi" ? "TÀI LIỆU ĐÃ ĐỌC" : "DOCUMENTS READ"],
      [important.length, language === "vi" ? "CHỨNG CỨ QUAN TRỌNG" : "IMPORTANT EVIDENCE"],
      [markedTimeline.length, language === "vi" ? "MỐC ĐÁNH DẤU" : "PINNED EVENTS"],
      [links.length, language === "vi" ? "LIÊN KẾT" : "CONNECTIONS"],
      [stats.complete ? `${stats.accuracy}%` : `${stats.answered}/${stats.total}`, language === "vi" ? "TRẮC NGHIỆM" : "QUIZ"]
    ].forEach(([value, label]) => {
      const card = create("div", "zfu-stat-card");
      card.append(create("strong", "", value), create("span", "", label));
      summary.appendChild(card);
    });

    const notePanel = makePanel(t("notes"));
    const exportButton = makeButton(language === "vi" ? "XUẤT NHẬT KÝ HỒ SƠ (.JSON)" : "EXPORT CASE JOURNAL (.JSON)", "zfu-button zfu-button-quiet");
    exportButton.addEventListener("click", () => {
      const payload = {
        product: "THE ZERO FILE", caseId, caseNumber: currentCase.number,
        title: local(currentCase.title), exportedAt: new Date().toISOString(),
        quiz: quizStats(),
        evidenceConnections: read(KEY.board, []),
        comparisons: read(KEY.comparisons, []),
        interviews: read(KEY.interviews, []),
        notes: read(KEY.journal, []),
        importantEvidence: read(`zeroFile.importantEvidence.${caseId}`, []),
        importantTimeline: read(`zeroFile.importantTimeline.${caseId}`, []),
        ending: read(`zeroFile.ending.${caseId}`, null),
        activity: read(KEY.logs, [])
      };
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const anchor = create("a", "");
      anchor.href = url;
      anchor.download = `THE_ZERO_FILE_${String(currentCase.number || caseId).replace(/[^a-z0-9_-]/gi, "_")}_JOURNAL.json`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      toast(language === "vi" ? "Đã tạo bản xuất nhật ký hồ sơ." : "Case journal export created.");
    });
    const textarea = create("textarea", "zfu-field zfu-textarea");
    textarea.rows = 3;
    textarea.placeholder = t("journalPlaceholder");
    const addButton = makeButton(t("addNote"), "zfu-button zfu-button-primary");
    addButton.addEventListener("click", () => {
      const value = textarea.value.trim();
      if (!value) return toast(t("required"), "error");
      const notes = read(KEY.journal, []);
      notes.unshift({ id: `note_${Date.now()}`, text: value, createdAt: new Date().toISOString() });
      if (!save(KEY.journal, notes)) return;
      appendActivity(t("journalDone"));
      toast(t("journalDone"));
      renderJournal();
      updateProgressSteps();
    });
    const notesList = create("div", "zfu-record-list");
    const notes = read(KEY.journal, []);
    if (!notes.length) notesList.append(create("div", "zfu-empty", t("noNotes")));
    notes.forEach(note => {
      const item = create("article", "zfu-record");
      item.append(create("p", "zfu-record-body", note.text), create("small", "zfu-muted", formatTime(note.createdAt)));
      const remove = makeButton(t("remove"), "zfu-button zfu-button-quiet");
      remove.addEventListener("click", () => {
        if (!window.confirm(t("deleteConfirm"))) return;
        save(KEY.journal, read(KEY.journal, []).filter(value => value.id !== note.id));
        renderJournal();
        updateProgressSteps();
      });
      item.appendChild(remove);
      notesList.appendChild(item);
    });
    notePanel.append(exportButton, textarea, addButton, notesList);

    const achievementPanel = makePanel(t("achievements"));
    const achievementGrid = create("div", "zfu-achievement-grid");
    const unlocked = getAchievementStore();
    t("achievementDefs").forEach(([id, title, description]) => {
      const entry = unlocked.find(item => item.id === id);
      const card = create("article", `zfu-achievement ${entry ? "is-unlocked" : "is-locked"}`);
      card.append(create("span", "zfu-achievement-mark", entry ? "✓" : "◇"), create("strong", "", title), create("p", "", description), create("small", "", entry ? `${t("unlocked")} · ${formatTime(entry.unlockedAt)}` : t("locked")));
      achievementGrid.appendChild(card);
    });
    achievementPanel.appendChild(achievementGrid);

    const activityPanel = makePanel(t("activity"));
    const activityList = create("div", "zfu-record-list");
    const logs = read(KEY.logs, []);
    if (!logs.length) activityList.append(create("div", "zfu-empty", t("noLogs")));
    logs.slice(0, 30).forEach(log => {
      const item = create("div", "zfu-activity-entry");
      item.append(create("time", "", log.time || ""), create("p", "", log.message || ""));
      activityList.appendChild(item);
    });
    activityPanel.appendChild(activityList);

    if (ending) {
      const endingPanel = makePanel(language === "vi" ? "KẾT QUẢ KẾT LUẬN" : "CONCLUSION OUTCOME");
      const label = ending.branch === "perfect" ? t("reportPerfect") : ending.branch === "partial" ? t("reportPartial") : t("reportUnresolved");
      const desc = ending.branch === "perfect" ? t("reportPerfectText") : ending.branch === "partial" ? t("reportPartialText") : t("reportUnresolvedText");
      endingPanel.append(create("strong", "zfu-ending-label", label), create("p", "zfu-record-body", desc), create("span", "zfu-tag", `${t("score")}: ${ending.quizAccuracy ?? 0}%`));
      host.appendChild(endingPanel);
    }
    host.append(summary, notePanel, achievementPanel, activityPanel);
  }

  function appendUpgradeStylesFallback() {
    // Keep navigation usable even if the stylesheet is accidentally omitted from a deployment.
    const nav = $(".sidebar-nav");
    if (nav) nav.classList.add("zfu-nav-ready");
  }

  function refresh() {
    language = localStorage.getItem("zeroFile.language") === "en" ? "en" : "vi";
    $$(".zfu-nav-item .zfu-nav-label").forEach(node => { node.textContent = t(node.closest("[data-zfu-section]")?.dataset.zfuSection || "journal"); });
    $$(".zfu-heading").forEach(header => {
      const id = header.closest(".zfu-view")?.id?.replace("zfu-", "").replace("-view", "");
      const children = header.querySelectorAll("h2,p");
      if (id && children[0]) children[0].textContent = t(`${id}Title`);
      if (id && children[1]) children[1].textContent = t(`${id}Sub`);
    });
    if (activeUpgradeView) showView(activeUpgradeView);
  }

  function init() {
    document.addEventListener("zero-file-case-ready", () => {
      coreReady = true;
      restoreSavedView();
    });
    document.addEventListener("zero-file-core-activity", event => {
      const detail = event.detail || {};
      if (detail.caseId !== caseId || !detail.message) return;
      const logs = read(KEY.logs, []);
      const timestamp = detail.timestamp || new Date().toISOString();
      logs.unshift({ time: formatTime(timestamp), timestamp, message: String(detail.message) });
      save(KEY.logs, logs.slice(0, 100));
      updateAchievements();
    });
    fetch(DATA_URL, { cache: "no-cache" })
      .then(response => { if (!response.ok) throw new Error(`HTTP ${response.status}`); return response.json(); })
      .then(data => {
        gameData = data;
        currentCase = normalizedArray(data.cases).find(item => item.id === caseId) || null;
        if (!currentCase) throw new Error(`Case ${caseId} is missing from cases.json`);
        addNavAndViews();
        appendUpgradeStylesFallback();
        updateProgressSteps();
        if (window.__zeroFileCaseReady) coreReady = true;
        restoreSavedView();
        document.addEventListener("zero-file-language-changed", refresh);
        window.addEventListener("pageshow", () => { updateProgressSteps(); });
        document.addEventListener("zero-file-case-ended", event => {
          const ending = event.detail;
          if (ending?.branch === "perfect") unlockAchievement("perfect_case");
          if (ending?.culpritCorrect) unlockAchievement("case_solved");
        });
        window.ZeroFileUpgrades = {
          refresh,
          updateAchievements,
          updateProgressSteps,
          getQuizStats: quizStats,
          recordActivity: appendActivity,
          showView
        };
        console.info("THE ZERO FILE: Upgrade pack initialized for", caseId);
      })
      .catch(error => {
        console.error("THE ZERO FILE upgrade pack could not initialize:", error);
      });
  }

  document.addEventListener("DOMContentLoaded", init, { once: true });
})();
