(() => {
  "use strict";

  const $ = (selector, root = document) => root.querySelector(selector);
  const LANGUAGE_KEY = "zeroFile.language";
  const COMPLETED_KEY = "zeroFile.completedCases";

  let language = localStorage.getItem(LANGUAGE_KEY) === "en" ? "en" : "vi";
  let gameData = null;
  const archiveMode = new URLSearchParams(window.location.search).get("mode") || "story";

  const copy = {
    vi: {
      archive: "KHO HỒ SƠ", eyebrow: "CỤC HỒ SƠ ĐẶC BIỆT / KHO LƯU TRỮ",
      title: "KHO HỒ SƠ<br><span>ĐIỀU TRA</span>",
      description: "Mỗi hồ sơ là một vụ việc riêng. Hãy chọn hồ sơ, thu thập dữ kiện và tự tìm ra mối liên hệ bị che khuất.",
      total: "HỒ SƠ", completed: "ĐÃ HOÀN THÀNH", chapters: "CHƯƠNG",
      progress: "TIẾN TRÌNH ĐIỀU TRA", home: "TRANG CHỦ ↗",
      sideKicker: "DANH MỤC LƯU TRỮ / 00", sideTitle: "CHỈ MỤC ĐIỀU TRA",
      sideDescription: "Hệ thống hồ sơ được sắp xếp theo chương. Tiến trình đã hoàn thành sẽ được lưu lại trong tài khoản điều tra.",
      sideFoot: "HỒ SƠ MẬT · ASTER CITY",
      loading: "Đang kết nối kho dữ liệu...",
      loadError: "Không thể tải cases.json. Hãy kiểm tra đường dẫn ./data/cases.json và chạy trang bằng máy chủ cục bộ hoặc GitHub Pages.",
      noCases: "Chương này chưa có hồ sơ được phát hành. Các vụ việc mới sẽ xuất hiện tại đây.",
      available: "SẴN SÀNG", done: "ĐÃ HOÀN THÀNH", locked: "ĐANG KHÓA",
      open: "MỞ HỒ SƠ →", resume: "TIẾP TỤC →", review: "CHƠI LẠI ↻",
      lockedHint: "Hoàn thành hồ sơ trước đó để mở khóa.",
      minutes: "PHÚT", characters: "NHÂN VẬT",
      footer: "SỰ THẬT KHÔNG BAO GIỜ NHƯ NHỮNG GÌ TA THẤY.",
      replayTitle: "CHẾ ĐỘ CHƠI LẠI", replayText: "Chỉ hiển thị những hồ sơ bạn đã hoàn thành. Chọn một hồ sơ để bắt đầu lại từ đầu.",
      challengeTitle: "THỬ THÁCH ĐIỀU TRA", challengeText: "Chọn một hồ sơ đang mở để bắt đầu lượt thử thách.",
      noReplay: "Bạn chưa có hồ sơ nào hoàn thành để chơi lại.",
      noChallenge: "Hiện chưa có hồ sơ nào mở khóa để tham gia thử thách."
    },
    en: {
      archive: "CASE ARCHIVE", eyebrow: "SPECIAL INVESTIGATION BUREAU / ARCHIVE",
      title: "CASE<br><span>ARCHIVE</span>",
      description: "Every file contains a distinct investigation. Choose a case, gather findings, and uncover the connections hidden between them.",
      total: "CASE FILES", completed: "COMPLETED", chapters: "CHAPTERS",
      progress: "INVESTIGATION PROGRESS", home: "HOME ↗",
      sideKicker: "ARCHIVE DIRECTORY / 00", sideTitle: "THE INVESTIGATION INDEX",
      sideDescription: "Case files are organized by chapter. Completed progress is saved to your investigator account.",
      sideFoot: "CLASSIFIED RECORDS · ASTER CITY",
      loading: "Connecting to the case archive...",
      loadError: "Unable to load cases.json. Check ./data/cases.json and run the site through a local server or GitHub Pages.",
      noCases: "No case files have been released in this chapter yet. New investigations will appear here.",
      available: "AVAILABLE", done: "COMPLETED", locked: "LOCKED",
      open: "OPEN CASE →", resume: "CONTINUE →", review: "PLAY AGAIN ↻",
      lockedHint: "Complete the previous case to unlock this file.",
      minutes: "MIN", characters: "CHARACTERS",
      footer: "THE TRUTH IS NEVER WHAT IT SEEMS.",
      replayTitle: "REPLAY MODE", replayText: "Only completed case files are shown. Choose one to start a fresh playthrough.",
      challengeTitle: "INVESTIGATION CHALLENGE", challengeText: "Choose an unlocked case to begin a challenge run.",
      noReplay: "You have no completed case files to replay yet.",
      noChallenge: "There are no unlocked case files available for a challenge yet."
    }
  };

  const t = key => copy[language][key] || key;
  const localized = value => {
    if (value && typeof value === "object") return value[language] || value.vi || value.en || "";
    return value == null ? "" : String(value);
  };
  const normalizeCaseId = value => {
    const raw = String(value || "").trim().toLowerCase().replace(/^case[-_ ]?/, "");
    const numeric = raw.match(/\d+/);
    return numeric ? `case_${Number(numeric[0])}` : raw;
  };
  const readCompleted = () => {
    try {
      const value = JSON.parse(localStorage.getItem(COMPLETED_KEY) || "[]");
      return Array.isArray(value) ? value : [];
    } catch {
      return [];
    }
  };
  const hasCompletedId = caseId => readCompleted().some(id => {
    const a = normalizeCaseId(id), b = normalizeCaseId(caseId);
    return a === b || String(id).toLowerCase() === String(caseId).toLowerCase();
  });
  const reportFor = caseId => {
    try {
      return JSON.parse(localStorage.getItem(`zeroFile.report.${caseId}`) || "null");
    } catch {
      return null;
    }
  };
  const culpritFor = caseId => {
    try {
      return JSON.parse(localStorage.getItem(`zeroFile.culprit.${caseId}`) || "null");
    } catch {
      return null;
    }
  };
  const isCompleted = caseFile => {
    const saved = reportFor(caseFile.id);
    const culprit = culpritFor(caseFile.id);
    return hasCompletedId(caseFile.id) ||
      saved?.evaluation?.status === "passed" ||
      (culprit?.submitted === true && culprit?.correct === true);
  };
  const formatNumber = value => String(value).padStart(2, "0");

  function applyStaticText() {
    $("#brand-subtitle").textContent = language === "vi" ? "HỒ SƠ SỐ 0" : "CASE FILE NO. 0";
    const archiveLabel = $("#archive-label");
    if (archiveLabel) archiveLabel.textContent = t("archive");
    $("#hero-eyebrow").textContent = t("eyebrow");
    $("#hero-title").innerHTML = t("title");
    $("#hero-description").textContent = t("description");
    $("#stat-total").textContent = t("total");
    $("#stat-completed").textContent = t("completed");
    $("#stat-chapters").textContent = t("chapters");
    $("#progress-label").textContent = t("progress");
    const backHome = $("#back-home");
    if (backHome) backHome.textContent = t("home");
    $("#footer-note").textContent = t("footer");
    $("#archive-side-kicker").textContent = t("sideKicker");
    $("#archive-side-title").textContent = t("sideTitle");
    $("#archive-side-description").textContent = t("sideDescription");
    $("#archive-side-foot").textContent = t("sideFoot");
    const modeBanner = $("#archive-mode-banner");
    if (modeBanner) {
      modeBanner.hidden = archiveMode === "story";
      if (archiveMode === "replay") modeBanner.innerHTML = `<strong>${t("replayTitle")}</strong><span>${t("replayText")}</span>`;
      else if (archiveMode === "challenge") modeBanner.innerHTML = `<strong>${t("challengeTitle")}</strong><span>${t("challengeText")}</span>`;
    }
    document.documentElement.lang = language;
    document.title = language === "vi" ? "Kho hồ sơ | THE ZERO FILE" : "Case Archive | THE ZERO FILE";
    const languageToggle = $("#language-toggle");
    if (languageToggle) languageToggle.textContent = language === "vi" ? "VI / EN" : "EN / VI";
  }

  function buildCaseCard(caseFile, previousCaseUnlocked, chapterIndex) {
    const completed = isCompleted(caseFile);
    // Unlocking is controlled by the ordered case list, not by stale JSON flags.
    // A completed case stays available, and the next case opens only after it.
    const unlocked = completed || previousCaseUnlocked;
    const locked = !unlocked;

    const article = document.createElement("article");
    article.className = `case-card ${completed ? "completed" : locked ? "locked" : "available"}`;

    const top = document.createElement("div");
    top.className = "case-card-top";

    const code = document.createElement("span");
    code.className = "case-code";
    code.textContent = `CASE / ${caseFile.number || "—"}`;

    const state = document.createElement("span");
    state.className = `case-state ${completed ? "done" : locked ? "locked-state" : ""}`;
    state.textContent = completed ? t("done") : locked ? t("locked") : t("available");
    top.append(code, state);

    const title = document.createElement("h3");
    title.textContent = localized(caseFile.title) || (language === "vi" ? "Hồ sơ chưa đặt tên" : "Untitled Case");

    const subtitle = document.createElement("p");
    subtitle.className = "case-subtitle";
    subtitle.textContent = localized(caseFile.subtitle);

    const description = document.createElement("p");
    description.className = "case-description";
    description.textContent = localized(caseFile.description);

    const meta = document.createElement("div");
    meta.className = "case-meta";
    const duration = document.createElement("span");
    duration.textContent = `${caseFile.estimatedMinutes || "—"} ${t("minutes")}`;
    const characters = document.createElement("span");
    characters.textContent = `${caseFile.characters?.length || caseFile.characterCount || 0} ${t("characters")}`;
    meta.append(duration, characters);

    const action = document.createElement("button");
    action.type = "button";
    action.className = "case-action";
    action.textContent = locked ? t("locked") : completed ? t("review") : reportFor(caseFile.id)?.submitted ? t("resume") : t("open");
    action.disabled = locked;
    action.addEventListener("click", () => {
      if (locked) return;
      const params = new URLSearchParams({ case: caseFile.id, entrance: "1" });
      if (archiveMode === "challenge") params.set("mode", "challenge");
      if (archiveMode === "replay") params.set("mode", "replay");
      window.location.href = `investigation.html?${params.toString()}`;
    });

    const cover = document.createElement("div");
    cover.className = "case-card-cover";
    const coverImage = document.createElement("img");
    const caseNumber = String(caseFile.number || "001").padStart(3, "0");
    const declaredCover = caseFile.image || "";
    const coverBase = `assets/avatars/cases/case_${caseNumber}`;
    const coverCandidates = [...new Set([
      `${coverBase}.webp`,
      declaredCover,
      `${coverBase}.png`,
      `${coverBase}.svg`
    ].filter(Boolean))];
    let coverAttempt = 0;
    coverImage.alt = localized(caseFile.title) || `CASE ${caseFile.number || ""}`;
    coverImage.loading = "lazy";
    coverImage.decoding = "async";
    coverImage.addEventListener("error", () => {
      coverAttempt += 1;
      if (coverAttempt < coverCandidates.length) {
        coverImage.src = coverCandidates[coverAttempt];
        return;
      }
      cover.classList.add("case-card-cover-missing");
      coverImage.remove();

      const fallback = document.createElement("div");
      fallback.className = "case-card-cover-fallback";
      const fallbackKicker = document.createElement("span");
      fallbackKicker.textContent = language === "vi" ? "THE ZERO FILE · HỒ SƠ MẬT" : "THE ZERO FILE · CLASSIFIED";
      const fallbackNumber = document.createElement("strong");
      fallbackNumber.textContent = `CASE / ${caseNumber}`;
      const fallbackTitle = document.createElement("small");
      fallbackTitle.textContent = localized(caseFile.title) || (language === "vi" ? "HỒ SƠ ĐIỀU TRA" : "INVESTIGATION FILE");
      fallback.append(fallbackKicker, fallbackNumber, fallbackTitle);
      cover.appendChild(fallback);
    });
    coverImage.src = coverCandidates[0];
    cover.appendChild(coverImage);

    article.append(top, cover, title, subtitle, description, meta);

    const connection = localized(caseFile.connection || caseFile.storyLink);
    if (connection) {
      const note = document.createElement("div");
      note.className = "connection-note";
      note.textContent = connection;
      article.appendChild(note);
    }

    article.appendChild(action);
    return article;
  }

  function renderArchive() {
    const chapters = Array.isArray(gameData.chapters) ? gameData.chapters : [];
    const cases = Array.isArray(gameData.cases) ? gameData.cases : [];
    const completedCount = cases.filter(isCompleted).length;

    $("#case-total").textContent = formatNumber(cases.length);
    $("#case-completed").textContent = formatNumber(completedCount);
    $("#chapter-total").textContent = formatNumber(chapters.length);

    const percentage = cases.length ? Math.round(completedCount / cases.length * 100) : 0;
    $("#progress-value").textContent = `${percentage}%`;
    $("#progress-fill").style.width = `${percentage}%`;

    const list = $("#chapter-list");
    list.innerHTML = "";

    chapters.forEach((chapter, chapterIndex) => {
      const section = document.createElement("section");
      section.className = "chapter-section";

      const heading = document.createElement("div");
      heading.className = "chapter-heading";

      const titleGroup = document.createElement("div");
      const kicker = document.createElement("div");
      kicker.className = "chapter-kicker";
      kicker.textContent = `CHAPTER / ${chapter.number || formatNumber(chapterIndex + 1)}`;

      const title = document.createElement("h2");
      title.textContent = localized(chapter.name) || `Chapter ${chapterIndex + 1}`;
      titleGroup.append(kicker, title);

      const description = document.createElement("p");
      description.className = "chapter-description";
      description.textContent = localized(chapter.description);

      heading.append(titleGroup, description);

      const grid = document.createElement("div");
      grid.className = "case-grid";

      const chapterCases = cases.filter(item =>
        (item.chapterId === chapter.id || (Array.isArray(chapter.cases) && chapter.cases.includes(item.id))) &&
        (archiveMode !== "replay" || isCompleted(item))
      );

      if (!chapterCases.length) {
        const empty = document.createElement("div");
        empty.className = "chapter-empty";
        empty.textContent = archiveMode === "replay" ? t("noReplay") : archiveMode === "challenge" ? t("noChallenge") : t("noCases");
        grid.appendChild(empty);
      } else {
        chapterCases.forEach((caseFile, caseIndex) => {
          const globalIndex = cases.findIndex(item => item.id === caseFile.id);
          const previousCase = globalIndex > 0 ? cases[globalIndex - 1] : null;
          const progressionUnlocked = globalIndex === 0 || Boolean(previousCase && isCompleted(previousCase));
          const card = buildCaseCard(caseFile, progressionUnlocked, globalIndex);
          grid.appendChild(card);
        });
      }

      section.append(heading, grid);
      list.appendChild(section);
    });

    if (!chapters.length) {
      const fallback = document.createElement("div");
      fallback.className = "chapter-empty";
      fallback.textContent = language === "vi" ? "Chưa có dữ liệu chương." : "No chapter data found.";
      list.appendChild(fallback);
    }

    $("#archive-message").textContent = language === "vi"
      ? `Đã tải ${cases.length} hồ sơ trong ${chapters.length} chương.`
      : `Loaded ${cases.length} case file(s) across ${chapters.length} chapter(s).`;
  }

  function showSubmissionNotice() {
    const params = new URLSearchParams(window.location.search);
    const result = params.get("result");
    if (!result || !gameData) return;
    const caseId = params.get("case");
    const caseFile = gameData.cases.find(item => item.id === caseId);
    const panel = document.createElement("section");
    panel.className = `archive-result-panel ${result === "solved" ? "is-solved" : "is-unsolved"}`;
    panel.setAttribute("role", "status");
    let endingRecord = null;
    try { endingRecord = JSON.parse(localStorage.getItem(`zeroFile.ending.${caseId}`) || "null"); } catch (_) {}
    panel.setAttribute("aria-live", "polite");

    const heading = document.createElement("p");
    heading.className = "archive-result-kicker";
    heading.textContent = result === "solved"
      ? (language === "vi" ? "KẾT QUẢ ĐIỀU TRA · ĐÃ XÁC NHẬN" : "INVESTIGATION RESULT · CONFIRMED")
      : (language === "vi" ? "KẾT QUẢ ĐIỀU TRA · CHƯA CHÍNH XÁC" : "INVESTIGATION RESULT · NOT CORRECT");
    const branchTitles = {
      perfect: language === "vi" ? "ĐIỀU TRA HOÀN HẢO" : "PERFECT INVESTIGATION",
      partial: language === "vi" ? "ĐÃ LÀM RÕ MỘT PHẦN" : "PARTIALLY RESOLVED",
      unresolved: language === "vi" ? "HỒ SƠ CHƯA ĐƯỢC GIẢI QUYẾT" : "CASE UNRESOLVED"
    };
    const title = document.createElement("h2");
    title.textContent = endingRecord?.branch
      ? (branchTitles[endingRecord.branch] || branchTitles.unresolved)
      : (result === "solved"
          ? (language === "vi" ? "HỒ SƠ ĐÃ ĐƯỢC GIẢI QUYẾT" : "CASE CONCLUDED")
          : (language === "vi" ? "KẾT LUẬN CHƯA CHÍNH XÁC" : "CONCLUSION NOT CORRECT"));
    const body = document.createElement("p");
    body.className = "archive-result-body";

    const selection = caseFile?.culpritSelection || {};
    let savedChoice = null;
    try { savedChoice = JSON.parse(localStorage.getItem(`zeroFile.culprit.${caseId}`) || "null"); } catch (_) {}
    const selectedNames = (savedChoice?.selectedIds || []).map(id => {
      const suspect = (selection.suspects || []).find(item => item.characterId === id);
      const character = (caseFile?.characters || []).find(item => item.id === id);
      return localized(suspect?.name || character?.name);
    }).filter(Boolean);
    const solution = caseFile?.solution || {};
    const correctIds = Array.isArray(selection.correctCharacterIds)
      ? selection.correctCharacterIds
      : selection.correctCharacterId
        ? [selection.correctCharacterId]
        : (Array.isArray(solution.culpritCharacterIds) ? solution.culpritCharacterIds : []);
    const correctNames = correctIds.map(id => {
      const suspect = (selection.suspects || []).find(item => item.characterId === id);
      const character = (caseFile?.characters || []).find(item => item.id === id);
      return localized(suspect?.name || character?.name);
    }).filter(Boolean);

    body.textContent = result === "solved"
      ? localized(selection.successMessage) || (language === "vi" ? "Lựa chọn của bạn phù hợp với chứng cứ." : "Your selection matches the evidence.")
      : (language === "vi"
          ? `Lựa chọn chưa khớp với chứng cứ. Nhóm chịu trách nhiệm được xác định là: ${correctNames.join(" và ") || "chưa có dữ liệu"}.`
          : `Your selection did not match the evidence. The supported responsible party is: ${correctNames.join(" and ") || "not available"}.`);

    const explanation = document.createElement("p");
    explanation.className = "archive-result-detail";
    explanation.textContent = localized(solution.explanation) || "";
    const limits = document.createElement("p");
    limits.className = "archive-result-detail archive-result-limits";
    limits.textContent = localized(solution.limitations) || "";
    const closing = document.createElement("p");
    closing.className = "archive-result-closing";
    closing.textContent = caseId === "case_001"
      ? (language === "vi"
          ? "GHI CHÚ HỒ SƠ: Việc xác định người chịu trách nhiệm cho khoảng trống camera không đồng nghĩa đã giải đáp được toàn bộ sự mất tích. Những dữ kiện chưa được chứng minh vẫn cần được giữ lại như câu hỏi mở cho cuộc điều tra tiếp theo."
          : "CASE NOTE: Identifying responsibility for the camera gap does not resolve the entire disappearance. Facts that remain unproven must stay open as questions for the next investigation.")
      : (language === "vi"
          ? "GHI CHÚ HỒ SƠ: Chỉ những tình tiết được chứng cứ trực tiếp hỗ trợ mới được xem là kết luận. Các điểm chưa xác minh cần được giữ lại để tiếp tục điều tra."
          : "CASE NOTE: Only findings directly supported by evidence should be treated as established. Unverified points remain open for further investigation.");

    panel.append(heading, title, body);
    if (endingRecord) {
      const score = document.createElement("p");
      score.className = "archive-result-detail";
      score.textContent = language === "vi"
        ? `Kết quả trắc nghiệm: ${endingRecord.quizCorrect || 0}/${endingRecord.quizTotal || 0} câu đúng · ${endingRecord.quizAccuracy || 0}% điểm.`
        : `Quiz result: ${endingRecord.quizCorrect || 0}/${endingRecord.quizTotal || 0} correct · ${endingRecord.quizAccuracy || 0}% score.`;
      const branchNote = document.createElement("p");
      branchNote.className = "archive-result-detail archive-result-branch";
      branchNote.textContent = endingRecord.branch === "perfect"
        ? (language === "vi" ? "Bạn đã đưa ra kết luận được chứng cứ hỗ trợ và hoàn thành phần suy luận với kết quả nổi bật." : "Your conclusion is supported by the evidence, with a strong deduction score.")
        : endingRecord.branch === "partial"
          ? (language === "vi" ? "Một phần vụ việc đã được làm rõ. Hãy xem lại những câu hỏi hoặc chứng cứ còn thiếu để hoàn thiện kết luận." : "Part of the case has been clarified. Review unresolved questions and evidence to complete the conclusion.")
          : (language === "vi" ? "Kết luận chưa đủ căn cứ. Bạn có thể chơi lại hồ sơ và xem lại các nguồn trước khi đưa ra nhận định mới." : "The conclusion is not sufficiently supported. Replay the case and review the sources before making a new finding.");
      panel.append(score, branchNote);
    }
    if (selectedNames.length) {
      const chosen = document.createElement("p");
      chosen.className = "archive-result-detail";
      chosen.textContent = language === "vi"
        ? `Lựa chọn của bạn: ${selectedNames.join(" và ")}.`
        : `Your selection: ${selectedNames.join(" and ")}.`;
      panel.appendChild(chosen);
    }
    if (explanation.textContent) panel.appendChild(explanation);
    if (limits.textContent) panel.appendChild(limits);
    panel.appendChild(closing);
    const archiveMessage = $("#archive-message");
    if (archiveMessage) archiveMessage.insertAdjacentElement("afterend", panel);

    params.delete("result");
    params.delete("case");
    const cleanUrl = `${window.location.pathname}${params.toString() ? `?${params}` : ""}${window.location.hash}`;
    window.history.replaceState({}, "", cleanUrl);
  }

  async function init() {
    applyStaticText();
    const languageToggle = $("#language-toggle");
    if (languageToggle) languageToggle.addEventListener("click", () => {
      language = language === "vi" ? "en" : "vi";
      localStorage.setItem(LANGUAGE_KEY, language);
      applyStaticText();
      if (gameData) renderArchive();
      document.dispatchEvent(new CustomEvent("zero-file-language-changed", { detail: { language } }));
    });
    document.addEventListener("zero-file-language-changed", event => {
      const next = event.detail?.language;
      if (next === "vi" || next === "en") {
        language = next;
        localStorage.setItem(LANGUAGE_KEY, language);
        applyStaticText();
        if (gameData) renderArchive();
      }
    });

    try {
      const response = await fetch("./data/cases.json", { cache: "default" });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      gameData = await response.json();
      if (!Array.isArray(gameData.cases)) throw new Error("Missing cases array");
      renderArchive();
      showSubmissionNotice();
    } catch (error) {
      console.error("THE ZERO FILE archive error:", error);
      $("#archive-message").textContent = t("loadError");
    }
  }

  document.addEventListener("DOMContentLoaded", init);
})();
