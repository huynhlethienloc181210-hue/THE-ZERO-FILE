/* =====================================================
   THE ZERO FILE — INVESTIGATION SYSTEM
   Vietnamese / English language support
   ===================================================== */


(() => {
    "use strict";


    // ================================================
    // 1. ELEMENT SELECTORS
    // ================================================


    const $ = (selector, root = document) =>
        root.querySelector(selector);


    const $$ = (selector, root = document) =>
        [...root.querySelectorAll(selector)];
    const escapeHtml = value => String(value ?? "").replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;", "'":"&#39;"}[ch]));




    // ================================================
    // 2. APPLICATION STATE
    // ================================================


    const params = new URLSearchParams(window.location.search);


    const currentCaseId = params.get("case") || "case_001";


    let gameData = null;
    let currentCase = null;
    let challengeExpired = false;
    let currentInvestigationSection = "overview";


    // Read the language selected on the homepage.
    let currentLanguage =
        localStorage.getItem("zeroFile.language") === "en"
            ? "en"
            : "vi";




    // ================================================
    // 3. TRANSLATIONS
    // ================================================


    const translations = {


        vi: {
            investigator: "Điều tra viên",
            settings: "Cài đặt",


            overview: "Tổng quan hồ sơ",
            documents: "Tài liệu",
            characters: "Nhân vật",
            evidence: "Chứng cứ",
            timeline: "Dòng thời gian",
            deduction: "Suy luận",
            report: "Đánh giá chứng cứ",
            quiz: "Trắc nghiệm điều tra",
            culprit: "Chọn thủ phạm",


            truth1: "SỰ THẬT",
            truth2: "ẨN TRONG",
            truth3: "TỪNG CHI TIẾT",


            inProgress: "ĐANG ĐIỀU TRA",
            ready: "SẴN SÀNG ĐIỀU TRA",
            completed: "ĐÃ HOÀN THÀNH",
            locked: "ĐÃ KHÓA",
            lastUpdated: "Cập nhật lần cuối:",


            caseOverview: "TỔNG QUAN HỒ SƠ",
            case: "HỒ SƠ",
            classifiedFile: "TÀI LIỆU MẬT",


            location: "Địa điểm:",
            date: "Thời gian:",
            subject: "Đối tượng:",
            caseType: "Loại vụ việc:",
            primaryTask: "Nhiệm vụ chính:",


            unknown: "Chưa xác định",
            unclassified: "Chưa phân loại",
            medium: "Trung bình",
            examineInformation: "Kiểm tra các thông tin hiện có.",


            caseMap: "BẢN ĐỒ VỤ VIỆC",
            viewLarger: "Phóng to bản đồ ↗",
            investigationPoint: "ĐỊA ĐIỂM ĐIỀU TRA",
            primaryLocation: "Địa điểm chính",
            mapData: "DỮ LIỆU BẢN ĐỒ // MẬT",


            keyObjectives: "NHIỆM VỤ CHÍNH",
            objective1: "Khảo sát khu vực điều tra.",
            objective2: "Kiểm tra các tài liệu hiện có.",
            objective3: "Phân tích những chứng cứ đã thu thập.",
            objective4: "Xây dựng giả thuyết giải thích vụ việc.",


            relatedFiles: "HỒ SƠ LIÊN QUAN",
            caseFile: "Hồ sơ vụ án",
            investigationPhotos: "Ảnh điều tra",
            caseDocuments: "Tài liệu vụ án",
            available: "Có sẵn",
            restricted: "Tài liệu hạn chế",
            accessDenied: "Không có quyền truy cập",


            investigationProgress: "TIẾN ĐỘ ĐIỀU TRA",
            conclusion: "Kết luận",


            investigationLog: "NHẬT KÝ ĐIỀU TRA",
            caseOpened: "Đã mở hồ sơ #001.",
            workspaceInitialized: "Không gian điều tra đã được khởi tạo.",
            accessVerified: "Quyền truy cập của điều tra viên đã được xác nhận.",


            continue: "TIẾP TỤC ĐIỀU TRA",
            investigationMap: "BẢN ĐỒ ĐIỀU TRA",
            closeMap: "Đóng bản đồ",


            objectiveProgress: "Đã cập nhật tiến độ nhiệm vụ",
            mapOpened: "Đã mở bản đồ điều tra.",
            overviewMessage: "Bạn đang ở trang tổng quan hồ sơ.",


            documentsPending: "Khu vực tài liệu đang được phát triển.",
            documentsHeading: "KHO LƯU TRỮ TÀI LIỆU",
            documentsSubtitle: "Kiểm tra hồ sơ chính thức và các thông tin đã thu thập.",
            documentsCount: "TÀI LIỆU",
            availableFiles: "TÀI LIỆU CÓ SẴN",
            noDocument: "CHƯA CHỌN TÀI LIỆU",
            selectDocument: "Chọn một tài liệu",
            selectDocumentHint: "Chọn hồ sơ từ danh sách để bắt đầu đọc.",
            fileInformation: "THÔNG TIN TÀI LIỆU",
            titleLabel: "TIÊU ĐỀ",
            categoryLabel: "PHÂN LOẠI",
            dateLabel: "NGÀY TIẾP NHẬN",
            accessLabel: "QUYỀN TRUY CẬP",
            markImportant: "ĐÁNH DẤU QUAN TRỌNG",
            markedImportant: "ĐÃ ĐÁNH DẤU",
            accessAvailable: "ĐƯỢC PHÉP",
            accessLocked: "BỊ HẠN CHẾ",
            lockedDocument: "Tài liệu này chưa được cấp quyền truy cập.",
            documentSelected: "Đã mở tài liệu:",
            importantAdded: "Đã đánh dấu tài liệu quan trọng.",
            importantRemoved: "Đã bỏ đánh dấu tài liệu.",
            noDocuments: "Hồ sơ này chưa có tài liệu.",


            evidenceHeading: "KHO LƯU TRỮ CHỨNG CỨ",
            evidenceSubtitle: "Quản lý và phân tích những chứng cứ đã thu thập.",
            evidenceListTitle: "DANH SÁCH CHỨNG CỨ",
            evidenceEmptyTitle: "CHƯA CHỌN CHỨNG CỨ",
            evidenceEmptyHint: "Chọn một chứng cứ để xem thông tin chi tiết.",
            evidenceClassification: "PHÂN LOẠI",
            evidenceLocation: "ĐỊA ĐIỂM",
            evidenceDate: "NGÀY THU THẬP",
            evidenceDescription: "MÔ TẢ / CHI TIẾT",
            evidenceCollected: "ĐÃ THU THẬP",
            evidenceMarkImportant: "☆ ĐÁNH DẤU QUAN TRỌNG",
            evidenceMarkedImportant: "★ ĐÃ ĐÁNH DẤU QUAN TRỌNG",
            noEvidence: "Hồ sơ này chưa có chứng cứ nào.",
            evidenceMarked: "Đã cập nhật trạng thái chứng cứ quan trọng.",


            charactersPending: "Khu vực nhân vật đang được phát triển.",
            evidencePending: "Khu vực chứng cứ đang được phát triển.",
            timelinePending: "Dòng thời gian đang được phát triển.",
            deductionPending: "Bảng suy luận đang được phát triển.",
            reportPending: "Báo cáo cuối cùng đang được phát triển.",


            noAccess: "Bạn chưa được cấp quyền truy cập tài liệu này.",
            selectedCase: "Đã chọn hồ sơ vụ án.",
            photosPending: "Khu vực ảnh điều tra đang được phát triển.",
            selectedDocuments: "Đã chọn tài liệu vụ án.",
            preparingFile: "Tài liệu đang được chuẩn bị.",


            continueRequested: "Điều tra viên yêu cầu tiếp tục điều tra.",
            settingsPending: "Cài đặt hệ thống đang được phát triển.",


            loadError: "Không thể tải hồ sơ. Hãy kiểm tra cases.json và Console.",
            untitled: "HỒ SƠ CHƯA CÓ TÊN",
            investigationFile: "Hồ sơ điều tra."
        },


        en: {
            investigator: "Investigator",
            settings: "Settings",


            overview: "Case Overview",
            documents: "Documents",
            characters: "Characters",
            evidence: "Evidence",
            timeline: "Timeline",
            deduction: "Deduction",
            report: "Evidence Review",
            quiz: "Investigation Quiz",
            culprit: "Culprit Selection",


            truth1: "TRUTH",
            truth2: "LIES IN",
            truth3: "THE DETAILS",


            inProgress: "IN PROGRESS",
            ready: "READY TO INVESTIGATE",
            completed: "COMPLETED",
            locked: "LOCKED",
            lastUpdated: "Last Updated:",


            caseOverview: "CASE OVERVIEW",
            case: "CASE",
            classifiedFile: "CLASSIFIED FILE",


            location: "Location:",
            date: "Date:",
            subject: "Subject:",
            caseType: "Case Type:",
            primaryTask: "Primary Task:",


            unknown: "Unknown",
            unclassified: "Unclassified",
            medium: "Medium",
            examineInformation: "Examine the available information.",


            caseMap: "CASE MAP",
            viewLarger: "View Larger ↗",
            investigationPoint: "INVESTIGATION POINT",
            primaryLocation: "Primary location",
            mapData: "MAP DATA // CLASSIFIED",


            keyObjectives: "KEY OBJECTIVES",
            objective1: "Examine the investigation area.",
            objective2: "Review the available documents.",
            objective3: "Analyze the collected evidence.",
            objective4: "Build a possible explanation.",


            relatedFiles: "RELATED FILES",
            caseFile: "Case File",
            investigationPhotos: "Investigation",
            caseDocuments: "Case Documents",
            available: "Available",
            restricted: "Restricted",
            accessDenied: "Access Denied",


            investigationProgress: "INVESTIGATION PROGRESS",
            conclusion: "Conclusion",


            investigationLog: "INVESTIGATION LOG",
            caseOpened: "Case #001 opened.",
            workspaceInitialized: "Investigation workspace initialized.",
            accessVerified: "Investigator access verified.",


            continue: "CONTINUE INVESTIGATION",
            investigationMap: "INVESTIGATION MAP",
            closeMap: "Close map",


            objectiveProgress: "Objective progress updated",
            mapOpened: "Investigation map opened.",
            overviewMessage: "You are viewing the case overview.",


            documentsPending: "Documents section is under development.",
            documentsHeading: "DOCUMENT ARCHIVE",
            documentsSubtitle: "Review official records and collected information.",
            documentsCount: "FILES",
            availableFiles: "AVAILABLE FILES",
            noDocument: "NO DOCUMENT SELECTED",
            selectDocument: "Select a document",
            selectDocumentHint: "Choose a file from the archive to begin reading.",
            fileInformation: "FILE INFORMATION",
            titleLabel: "TITLE",
            categoryLabel: "CATEGORY",
            dateLabel: "DATE RECEIVED",
            accessLabel: "ACCESS LEVEL",
            markImportant: "MARK IMPORTANT",
            markedImportant: "MARKED IMPORTANT",
            accessAvailable: "AUTHORIZED",
            accessLocked: "RESTRICTED",
            lockedDocument: "Access to this document has not been authorized.",
            documentSelected: "Opened document:",
            importantAdded: "Document marked as important.",
            importantRemoved: "Document unmarked.",
            noDocuments: "This case has no documents yet.",


            evidenceHeading: "EVIDENCE ARCHIVE",
            evidenceSubtitle: "Manage and analyze the evidence collected.",
            evidenceListTitle: "EVIDENCE LIST",
            evidenceEmptyTitle: "NO EVIDENCE SELECTED",
            evidenceEmptyHint: "Select an item of evidence to view its details.",
            evidenceClassification: "CLASSIFICATION",
            evidenceLocation: "LOCATION",
            evidenceDate: "DATE COLLECTED",
            evidenceDescription: "DESCRIPTION / DETAILS",
            evidenceCollected: "COLLECTED",
            evidenceMarkImportant: "☆ MARK IMPORTANT",
            evidenceMarkedImportant: "★ MARKED IMPORTANT",
            noEvidence: "This case has no evidence yet.",
            evidenceMarked: "Important evidence status updated.",


            charactersPending: "Characters section is under development.",
            evidencePending: "Evidence section is under development.",
            timelinePending: "Timeline section is under development.",
            deductionPending: "Deduction board is under development.",
            reportPending: "Final report is under development.",


            noAccess: "You do not have permission to access this file.",
            selectedCase: "Case file selected.",
            photosPending: "Investigation photos are under development.",
            selectedDocuments: "Case documents selected.",
            preparingFile: "This file is being prepared.",
                        continueRequested: "Investigator requested to continue.",
            settingsPending: "System settings are under development.",


            loadError: "Unable to load the case. Check cases.json and Console.",
            untitled: "UNTITLED CASE",
            investigationFile: "Investigation file."
        }
    };




    // ================================================
    // 4. LANGUAGE HELPERS
    // ================================================


    function t(key) {
        return translations[currentLanguage][key]
            || translations.en[key]
            || key;
    }


    function localize(value) {
        if (typeof value === "string") {
            return value;
        }


        if (!value || typeof value !== "object") {
            return "";
        }


        return value[currentLanguage]
            || value.vi
            || value.en
            || "";
    }


    function setStaticText(selector, value) {
        const element = $(selector);


        if (element) {
            element.textContent = value;
        }
    }


    function setFirstTextNode(selector, value) {
        const element = $(selector);


        if (!element) return;


        const textNode = [...element.childNodes].find(
            node => node.nodeType === Node.TEXT_NODE
        );


        if (textNode) {
            textNode.nodeValue = value;
        }
    }


    // ================================================
    // 5. APPLY STATIC TRANSLATIONS
    // ================================================


    function applyTranslations() {


        document.documentElement.lang = currentLanguage;


        document.title = currentLanguage === "vi"
            ? "Điều tra | THE ZERO FILE"
            : "Investigation | THE ZERO FILE";


        const textMap = {


            ".brand-subtitle": "INVESTIGATION SYSTEM",


            ".profile-info span": t("investigator"),


            '.nav-item[data-section="overview"] span:last-child': t("overview"),
            '.nav-item[data-section="documents"] span:last-child': t("documents"),
            '.nav-item[data-section="characters"] span:last-child': t("characters"),
            '.nav-item[data-section="evidence"] span:last-child': t("evidence"),
            '.nav-item[data-section="timeline"] span:last-child': t("timeline"),
            '.nav-item[data-section="quiz"] span:last-child': t("quiz"),
            '.nav-item[data-section="culprit"] span:last-child': t("culprit"),


            ".sidebar-quote span:nth-child(1)": t("truth1"),
            ".sidebar-quote span:nth-child(2)": t("truth2"),
            ".sidebar-quote span:nth-child(3)": t("truth3"),


            ".case-overview-panel .panel-heading h2": t("caseOverview"),
            ".map-heading h2": t("caseMap"),
            ".objectives-panel .panel-heading h2": t("keyObjectives"),
            ".related-files-panel .panel-heading h2": t("relatedFiles"),
            ".progress-panel .panel-heading h2": t("investigationProgress"),
            ".log-panel .panel-heading h2": t("investigationLog"),


            ".cover-placeholder span": t("case"),
            ".cover-placeholder small": t("classifiedFile"),


            ".detail-row:nth-child(1) > span": t("location"),
            ".detail-row:nth-child(2) > span": t("date"),
            ".detail-row:nth-child(3) > span": t("subject"),
            ".detail-row:nth-child(4) > span": t("caseType"),
            ".detail-row:nth-child(5) > span": t("primaryTask"),


            "#expand-map": t("viewLarger"),


            ".map-coordinates": t("mapData"),


            ".related-files .file-card:nth-child(1) > span:nth-child(2)": t("caseFile"),
            ".related-files .file-card:nth-child(2) > span:nth-child(2)": t("investigationPhotos"),
            ".related-files .file-card:nth-child(3) > span:nth-child(2)": t("caseDocuments"),
            ".related-files .file-card:nth-child(4) > span:nth-child(2)": t("restricted"),


            ".related-files .file-card:nth-child(2) small": "Photos",
            ".related-files .file-card:nth-child(3) small": t("available"),
            ".related-files .file-card:nth-child(4) small": t("accessDenied"),


            ".progress-step:nth-child(1) > span:last-child": t("overview"),
            ".progress-step:nth-child(2) > span:last-child": t("documents"),
            ".progress-step:nth-child(3) > span:last-child": t("evidence"),
            ".progress-step:nth-child(4) > span:last-child": t("timeline"),
            ".progress-step:nth-child(5) > span:last-child": t("quiz"),
            ".progress-step:nth-child(6) > span:last-child": t("culprit"),


            ".modal-header h2": t("investigationMap"),
            ".map-modal-footer": currentLanguage === "vi"
                ? "DỮ LIỆU BẢN ĐỒ // THE ZERO FILE"
                : "MAP DATA // THE ZERO FILE",
            "#map-help": currentLanguage === "vi"
                ? "Kéo để di chuyển · Cuộn để phóng to/thu nhỏ"
                : "Drag to pan · Scroll to zoom"
        };


        Object.entries(textMap).forEach(([selector, value]) => {
            setStaticText(selector, value);
        });


        setFirstTextNode(".case-status small", t("lastUpdated"));


        const settingsButton = $("#settings-button");


        if (settingsButton) {
            settingsButton.setAttribute("aria-label", t("settings"));
        }


        const continueButton = $("#continue-investigation");


        if (continueButton) {
            const textNode = [...continueButton.childNodes].find(
                node => node.nodeType === Node.TEXT_NODE
                    && node.textContent.trim()
            );


            if (textNode) {
                textNode.nodeValue = `\n            ${t("continue")}\n            `;
            }
        }


        // Translate default objectives if the JSON has no objectives.
        const defaultObjectives = [
            t("objective1"),
            t("objective2"),
            t("objective3"),
            t("objective4")
        ];


        const objectiveItems = $$("#objective-list .objective-item");


        objectiveItems.forEach((item, index) => {
            const text = item.querySelector("span:last-child");


            if (text && defaultObjectives[index]) {
                text.textContent = defaultObjectives[index];
            }
        });


        // Translate initial investigation log.
        const initialLogs = [
            t("caseOpened"),
            t("workspaceInitialized"),
            t("accessVerified")
        ];


        $$("#investigation-log .log-entry p").forEach((item, index) => {
            if (initialLogs[index]) {
                item.textContent = initialLogs[index];
            }
        });


        updateCaseStatus();
    }




    // ================================================
    // 6. LOAD CASE DATA
    // ================================================


    async function loadCaseData() {


        try {
            const response = await fetch("./data/cases.json");


            if (!response.ok) {
                throw new Error(`HTTP Error: ${response.status}`);
            }


            gameData = await response.json();


            if (!Array.isArray(gameData.cases)) {
                throw new Error("Không tìm thấy danh sách cases trong JSON.");
            }


            currentCase = gameData.cases.find(
                item => item.id === currentCaseId
            );


            if (!currentCase) {
                throw new Error(`Không tìm thấy hồ sơ: ${currentCaseId}`);
            }


            renderCase();

            const continueButton = $("#continue-investigation");
            if (continueButton) {
                continueButton.disabled = false;
                continueButton.removeAttribute("aria-busy");
                continueButton.title = "";
            }

            console.log("THE ZERO FILE: Investigation loaded.");
            console.log("Language:", currentLanguage);
            console.log("Current case:", currentCase);


        } catch (error) {
            console.error("INVESTIGATION ERROR:", error);
            const continueButton = $("#continue-investigation");
            if (continueButton) {
                continueButton.disabled = false;
                continueButton.removeAttribute("aria-busy");
                continueButton.title = t("loadError");
            }
            showToast(t("loadError"), "error");
        }
    }




    // ================================================
    // 7. RENDER CASE INFORMATION
    // ================================================


    function setText(selector, value) {
        const element = $(selector);


        if (
            element
            && value !== undefined
            && value !== null
            && value !== ""
        ) {
            element.textContent = value;
        }
    }


    
function renderCase() {
    if (!currentCase) return;

    const title = localize(currentCase.title);
    const subtitle = localize(currentCase.subtitle);
    const description = localize(currentCase.description);

    const caseNumber = String(currentCase.number || "001").padStart(3, "0");

    setText("#case-number", `CASE #${caseNumber}`);

    setText(
        "#case-title",
        title || t("untitled")
    );

    setText(
        "#case-subtitle",
        subtitle || description || t("investigationFile")
    );

    setText(
        "#case-location",
        localize(currentCase.location) || t("unknown")
    );

    setText(
        "#case-date",
        localize(currentCase.date) || t("unknown")
    );

    setText(
        "#case-victim",
        localize(currentCase.victim) || t("unknown")
    );

    setText(
        "#case-type",
        localize(currentCase.type) || t("unclassified")
    );

    setText(
        "#case-task",
        localize(currentCase.primaryTask)
        || description
        || t("examineInformation")
    );

    setText(
        "#footer-case-number",
        `CASE #${caseNumber}`
    );

    setText(
        "#footer-case-title",
        title || "THE ZERO FILE"
    );

    // CASE COVER IMAGE — always resolve by case number so newly added
    // case_005.png, case_006.png, etc. are picked up without editing the UI code.
    const cover = $("#case-cover");

    if (cover) {
        const placeholder = cover.querySelector(".cover-placeholder");
        const placeholderNumber = placeholder?.querySelector("strong");
        const placeholderLabel = placeholder?.querySelector("span");
        const placeholderNote = placeholder?.querySelector("small");

        if (placeholderNumber) placeholderNumber.textContent = caseNumber;
        if (placeholderLabel) placeholderLabel.textContent = t("case");
        if (placeholderNote) placeholderNote.textContent = t("classifiedFile");

        cover.style.backgroundImage = "";
        if (placeholder) placeholder.hidden = false;

        const coverBase = `assets/avatars/cases/case_${caseNumber}`;
        const coverCandidates = [...new Set([
            `${coverBase}.webp`,
            currentCase.image || "",
            `${coverBase}.png`,
            `${coverBase}.svg`
        ].filter(Boolean))];
        const caseIdAtRender = currentCase.id;
        let coverAttempt = 0;

        const tryNextCover = () => {
            if (coverAttempt >= coverCandidates.length) return;
            const coverSource = coverCandidates[coverAttempt++];
            const coverProbe = new Image();

            coverProbe.onload = () => {
                if (currentCase?.id !== caseIdAtRender) return;
                cover.style.backgroundImage =
                    `linear-gradient(rgba(17,25,27,.15), rgba(17,25,27,.65)), url("${coverSource}")`;
                cover.style.backgroundSize = "cover";
                cover.style.backgroundPosition = "center";
                cover.style.backgroundRepeat = "no-repeat";
                if (placeholder) placeholder.hidden = true;
            };

            coverProbe.onerror = () => {
                if (currentCase?.id !== caseIdAtRender) return;
                tryNextCover();
            };

            coverProbe.src = coverSource;
        };

        tryNextCover();
    }

    document.title =
        `${title || "Investigation"} | THE ZERO FILE`;

    renderObjectives();
    updateMapLabel();
    updateCaseStatus();
}

        // ================================================
    // 8. OBJECTIVES
    // ================================================


    function renderObjectives() {


        const container = $("#objective-list");


        if (!container) return;


        const objectives = currentCase.objectives;
        container.innerHTML = "";

        if (!Array.isArray(objectives) || objectives.length === 0) {
            const empty = document.createElement("p");
            empty.className = "objective-empty";
            empty.textContent = currentLanguage === "vi"
                ? "Chưa có nhiệm vụ được thiết lập cho hồ sơ này."
                : "No objectives have been configured for this case.";
            container.appendChild(empty);
            return;
        }

        objectives.forEach((objective, index) => {
            const label = document.createElement("label");
            label.className = "objective-item";

            const checkbox = document.createElement("input");
            checkbox.type = "checkbox";
            checkbox.dataset.objective = index;
            checkbox.dataset.objectiveId = objective.id || `${currentCase.id}_objective_${index + 1}`;
            checkbox.setAttribute("aria-label", localize(objective.title || objective));

            const customCheck = document.createElement("span");
            customCheck.className = "custom-check";

            const copy = document.createElement("span");
            copy.className = "objective-copy";
            const title = document.createElement("strong");
            title.className = "objective-title";
            title.textContent = localize(objective.title || objective);
            copy.appendChild(title);

            if (objective.description) {
                const description = document.createElement("small");
                description.className = "objective-description";
                description.textContent = localize(objective.description);
                copy.appendChild(description);
            }

            label.append(checkbox, customCheck, copy);
            container.appendChild(label);
        });


        bindObjectiveEvents();
        updateProgress();
    }


    function bindObjectiveEvents() {


        $$("#objective-list input[type='checkbox']").forEach(input => {
            input.addEventListener("change", updateProgress);
        });
    }


    function updateProgress() {


        const checkboxes = $$("#objective-list input[type='checkbox']");


        if (checkboxes.length === 0) return;


        const completed = checkboxes.filter(
            input => input.checked
        ).length;


        const percentage = Math.round(
            (completed / checkboxes.length) * 100
        );


        const circle = $("#progress-circle");
        const percentageText = $("#progress-percent");


        if (circle) {
            circle.style.setProperty("--progress", `${percentage}%`);
        }


        if (percentageText) {
            percentageText.textContent = `${percentage}%`;
        }


        updateLog(
            `${t("objectiveProgress")}: ${completed}/${checkboxes.length}.`
        );
    }




    // ================================================
    // 9. CASE STATUS
    // ================================================


    function updateCaseStatus() {


        const status = currentCase?.status || "in_progress";


        const statusElement = $("#case-status");


        if (!statusElement) return;


        const statusLabels = {
            available: t("ready"),
            unlocked: t("ready"),
            in_progress: t("inProgress"),
            completed: t("completed"),
            locked: t("locked")
        };


        statusElement.textContent =
            statusLabels[status] || t("inProgress");
    }




    // ================================================
    // 10. MAP LABEL
    // ================================================


    function updateMapLabel() {


        const location = currentCase
            ? localize(currentCase.location)
            : "";


        setText(
            "#map-location-label strong",
            location || t("investigationPoint")
        );


        setText(
            "#map-location-label small",
            t("primaryLocation")
        );
    }




    // ================================================
    // 11. MAP EXPANSION
    // ================================================


    function initMap() {


        const modal = $("#map-modal");
        const map = $("#case-map");
        const expandedMap = $("#expanded-map");


        const expandButton = $("#expand-map");
        const closeButton = $("#close-map");


        if (!modal || !map || !expandedMap) return;


        if (expandButton) {


            expandButton.addEventListener("click", () => {


                const svg = $(".map-art", map);


                if (svg && !$("svg", expandedMap)) {
                    const clone = svg.cloneNode(true);
                    // Wider window onto the city so the large map is always filled edge to edge.
                    clone.setAttribute("viewBox", "-450 -140 1500 700");
                    clone.setAttribute("preserveAspectRatio", "xMidYMid slice");
                    expandedMap.appendChild(clone);
                }


                modal.classList.add("show");


                updateLog(t("mapOpened"));
                setupInteractiveMap(expandedMap);
            });
        }

        function setupInteractiveMap(host) {
            const svg = $("svg", host);
            if (!svg || svg.dataset.interactive === "true") return;
            svg.dataset.interactive = "true";
            const evidence = currentCase?.evidence || [];
            const events = currentCase?.timeline || [];
            const people = currentCase?.characters || [];
            const insight = $("#map-insight-panel");
            let scale = 1, x = 0, y = 0, dragging = false, startX = 0, startY = 0;
            const apply = () => { const mx = (scale - 1) * host.clientWidth / 2, my = (scale - 1) * host.clientHeight / 2; x = Math.max(-mx, Math.min(mx, x)); y = Math.max(-my, Math.min(my, y)); svg.style.transform = `translate(${x}px, ${y}px) scale(${scale})`; svg.style.transformOrigin = "center center"; };
            let detailBox = insight;
            if (insight) {
                insight.innerHTML = "";
                detailBox = document.createElement("div");
                detailBox.className = "map-node-detail";
                insight.appendChild(detailBox);
                const groups = document.createElement("div");
                groups.className = "map-reference-groups";
                const collections = [
                    { label: currentLanguage === "vi" ? "SỰ KIỆN" : "EVENTS", items: events, title: item => localize(item.title), body: item => `${item.time || ""} · ${localize(item.location)}\n${localize(item.description)}\n${currentLanguage === "vi" ? "Nguồn" : "Source"}: ${localize(item.source)}` },
                    { label: currentLanguage === "vi" ? "NHÂN VẬT" : "PEOPLE", items: people, title: item => localize(item.name), body: item => `${localize(item.role)} · ${localize(item.status)}\n${localize(item.description)}\n${localize(item.relation)}` },
                    { label: currentLanguage === "vi" ? "CHỨNG CỨ" : "EVIDENCE", items: evidence, title: item => localize(item.title), body: item => `${item.code || ""} · ${localize(item.location)}\n${localize(item.description)}` }
                ];
                collections.forEach(group => {
                    if (!group.items.length) return;
                    const section = document.createElement("details");
                    section.className = "map-reference-group";
                    const summary = document.createElement("summary");
                    summary.textContent = `${group.label} (${group.items.length})`;
                    section.appendChild(summary);
                    group.items.forEach((item, index) => {
                        const button = document.createElement("button");
                        button.type = "button";
                        button.className = "map-reference-link";
                        button.textContent = group.title(item) || `${group.label} ${index + 1}`;
                        button.addEventListener("click", () => {
                            detailBox.innerHTML = `<strong>${escapeHtml(group.title(item))}</strong><p>${escapeHtml(group.body(item))}</p><small>${escapeHtml(group.label)} / ${String(index + 1).padStart(2,"0")}</small>`;
                        });
                        section.appendChild(button);
                    });
                    groups.appendChild(section);
                });
                insight.appendChild(groups);
            }
            const showEvidence = (item, index) => {
                const title = item ? localize(item.title) : (currentLanguage === "vi" ? `Điểm điều tra ${index + 1}` : `Investigation point ${index + 1}`);
                const detail = item ? `${item.code || ""} · ${localize(item.location)}\n${localize(item.description)}` : (currentLanguage === "vi" ? "Chưa có dữ kiện liên kết." : "No linked record is available.");
                if (detailBox) detailBox.innerHTML = `<strong>${escapeHtml(title)}</strong><p>${escapeHtml(detail)}</p><small>${currentLanguage === "vi" ? "ĐIỂM DỮ KIỆN" : "EVIDENCE NODE"} ${String(index + 1).padStart(2,"0")}</small>`;
            };
            const nodes = [...svg.querySelectorAll("circle")].filter(node => Number(node.getAttribute("r")) >= 8);
            nodes.forEach((node, index) => {
                node.classList.add("map-interactive-node");
                node.setAttribute("tabindex", "0");
                node.setAttribute("role", "button");
                node.setAttribute("aria-label", currentLanguage === "vi" ? `Điểm điều tra ${index + 1}` : `Investigation point ${index + 1}`);
                const show = () => showEvidence(evidence[index % Math.max(evidence.length, 1)], index);
                node.addEventListener("click", event => { event.stopPropagation(); show(); });
                node.addEventListener("keydown", event => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); show(); } });
            });
            const zoom = amount => { scale = Math.max(1, Math.min(3, scale + amount)); apply(); const label = $("#map-zoom-reset"); if (label) label.textContent = `${Math.round(scale * 100)}%`; };
            const zoomIn = $("#map-zoom-in"), zoomOut = $("#map-zoom-out"), zoomReset = $("#map-zoom-reset");
            if (zoomIn) zoomIn.onclick = () => zoom(.2);
            if (zoomOut) zoomOut.onclick = () => zoom(-.2);
            if (zoomReset) zoomReset.onclick = () => { scale=1; x=0; y=0; apply(); zoomReset.textContent="100%"; };
            if (host.dataset.controlsBound !== "true") {
                host.dataset.controlsBound = "true";
                let pointerStart = null;
                host.addEventListener("wheel", event => {
                    // Ctrl/trackpad wheel zooms; ordinary wheel scrolls the map details/modal.
                    if (event.ctrlKey || event.metaKey) {
                        event.preventDefault();
                        zoom(event.deltaY < 0 ? .12 : -.12);
                    }
                }, { passive:false });
                host.addEventListener("pointerdown", event => {
                    if (event.target.closest("button, .map-interactive-node")) return;
                    dragging = true;
                    pointerStart = { x: event.clientX, y: event.clientY, moved: false };
                    startX = event.clientX - x;
                    startY = event.clientY - y;
                    host.classList.add("is-dragging");
                    try { host.setPointerCapture(event.pointerId); } catch (_) {}
                });
                host.addEventListener("pointermove", event => {
                    if (!dragging) return;
                    if (pointerStart && Math.hypot(event.clientX-pointerStart.x, event.clientY-pointerStart.y) > 5) pointerStart.moved = true;
                    x = event.clientX - startX;
                    y = event.clientY - startY;
                    apply();
                });
                const stop = event => {
                    if (!dragging) return;
                    const wasClick = pointerStart && !pointerStart.moved;
                    dragging = false;
                    host.classList.remove("is-dragging");
                    if (wasClick && event && !event.target.closest("button, .map-interactive-node")) {
                        let px = 0, py = 0;
                        try {
                            const point = svg.createSVGPoint();
                            point.x = event.clientX; point.y = event.clientY;
                            const mapped = point.matrixTransform(svg.getScreenCTM().inverse());
                            px = mapped.x; py = mapped.y;
                        } catch (_) {}
                        const title = currentLanguage === "vi" ? "VỊ TRÍ ĐƯỢC CHỌN" : "SELECTED LOCATION";
                        const body = currentLanguage === "vi"
                            ? `Tọa độ bản đồ: X ${Math.round(px)} · Y ${Math.round(py)}\nKhu vực này chưa có hồ sơ hoặc chứng cứ được gắn.`
                            : `Map coordinates: X ${Math.round(px)} · Y ${Math.round(py)}\nNo case file or evidence is linked to this area yet.`;
                        if (detailBox) detailBox.innerHTML = `<strong>${title}</strong><p>${escapeHtml(body)}</p><small>MAP GRID / ${Math.round(px)}, ${Math.round(py)}</small>`;
                    }
                    pointerStart = null;
                };
                host.addEventListener("pointerup", stop);
                host.addEventListener("pointercancel", stop);
            }
            if (evidence.length) showEvidence(evidence[0], 0);
            if (zoomReset) zoomReset.textContent = "100%";
        }

        if (closeButton) {
            closeButton.addEventListener("click", closeMap);
        }


        modal.addEventListener("click", event => {
            if (event.target === modal) {
                closeMap();
            }
        });


        document.addEventListener("keydown", event => {
            if (event.key === "Escape") {
                closeMap();
            }
        });


        function closeMap() {
            modal.classList.remove("show");
        }
    }




    // ================================================
    // 12. INVESTIGATION LOG
    // ================================================


    function updateLog(message) {

        document.dispatchEvent(new CustomEvent("zero-file-core-activity", {
            detail: { caseId: currentCaseId, message: String(message || ""), timestamp: new Date().toISOString() }
        }));

        const container = $("#investigation-log");


        if (!container) return;


        const entry = document.createElement("div");
        entry.className = "log-entry latest";


        const dot = document.createElement("span");
        dot.className = "log-dot";


        const content = document.createElement("div");


        const time = document.createElement("time");


        time.textContent = new Date().toLocaleTimeString(
            currentLanguage === "vi" ? "vi-VN" : "en-US",
            {
                hour: "2-digit",
                minute: "2-digit"
            }
        );


        const text = document.createElement("p");
        text.textContent = message;


        content.append(time, text);
        entry.append(dot, content);


        $$(".log-entry.latest", container).forEach(item => {
            item.classList.remove("latest");
        });


        container.prepend(entry);
    }
    // ================================================
// DOCUMENT ARCHIVE
// ================================================


let selectedDocumentId = null;
function getImportantStorageKey() {
    return `zeroFile.important.${currentCaseId}`;
}


function getImportantDocuments() {
    try {
        const saved = JSON.parse(
            localStorage.getItem(getImportantStorageKey()) || "[]"
        );


        return Array.isArray(saved) ? saved : [];
    } catch {
        return [];
    }
}


function saveImportantDocuments(ids) {
    localStorage.setItem(
        getImportantStorageKey(),
        JSON.stringify(ids)
    );
}


function getSelectedDocument() {
    if (!currentCase || !Array.isArray(currentCase.documents)) {
        return null;
    }


    return currentCase.documents.find(
        document => document.id === selectedDocumentId
    ) || null;
}


function initDocuments() {
    const documents = currentCase?.documents || [];


    const count = $("#documents-count");


    if (count) {
        count.textContent =
            `${documents.length} ${t("documentsCount")}`;
    }


    renderDocumentList();


    const markButton = $("#mark-important");


    if (markButton && markButton.dataset.bound !== "true") {
        markButton.addEventListener("click", toggleImportantDocument);
        markButton.dataset.bound = "true";
    }
}


function getReadDocumentsKey() {
    return `zeroFile.readDocuments.${currentCaseId}`;
}


function getUnlockedDocumentsKey() {
    return `zeroFile.unlockedDocuments.${currentCaseId}`;
}


function getReadDocumentCodes() {
    try {
        const saved = JSON.parse(
            localStorage.getItem(getReadDocumentsKey()) || "[]"
        );

        return Array.isArray(saved) ? saved : [];

    } catch {
        return [];
    }
}


function getUnlockedDocumentCodes() {
    try {
        const saved = JSON.parse(
            localStorage.getItem(getUnlockedDocumentsKey()) || "[]"
        );

        return Array.isArray(saved) ? saved : [];

    } catch {
        return [];
    }
}


function recordDocumentRead(documentData) {
    const codes = getReadDocumentCodes();
    const code = documentData.code || documentData.id;

    if (!codes.includes(code)) {
        codes.push(code);

        localStorage.setItem(
            getReadDocumentsKey(),
            JSON.stringify(codes)
        );
    }
}


function isDocumentUnlocked(documentData) {
    if (documentData.access !== "locked") {
        return true;
    }

    return getUnlockedDocumentCodes().includes(
        documentData.code || documentData.id
    );
}


function getCollectedEvidenceCount() {
    const evidence = currentCase?.evidence || [];

    return evidence.filter(item =>
        item.status === "collected"
    ).length;
}


function handleLockedDocument(documentData) {
    const conditions = documentData.unlockConditions || {
        requiredDocuments: ["DOC-001", "DOC-002", "DOC-003"],
        requiredEvidence: 3
    };

    const readCodes = getReadDocumentCodes();

    const requiredDocuments =
        conditions.requiredDocuments || [];

    const requiredEvidence =
        Number(conditions.requiredEvidence || 0);

    const missingDocuments = requiredDocuments.filter(
        code => !readCodes.includes(code)
    );

    const evidenceCount = getCollectedEvidenceCount();

    const missingEvidence = Math.max(
        0,
        requiredEvidence - evidenceCount
    );

    const hint = localize(documentData.hint)
        || (currentLanguage === "vi"
            ? "Hãy kiểm tra những tài liệu liên quan trước khi yêu cầu quyền truy cập."
            : "Review the related documents before requesting access.");

    if (missingDocuments.length > 0 || missingEvidence > 0) {
        const missingText = currentLanguage === "vi"
            ? `Bạn cần đọc: ${missingDocuments.join(", ") || "Đã đủ"}.
               Cần thêm ${missingEvidence} chứng cứ.`
            : `Documents to review: ${missingDocuments.join(", ") || "Complete"}.
               Additional evidence required: ${missingEvidence}.`;

        showToast(`${hint} ${missingText}`, "error");
        return;
    }

    const unlocked = getUnlockedDocumentCodes();

    const code = documentData.code || documentData.id;

    if (!unlocked.includes(code)) {
        unlocked.push(code);

        localStorage.setItem(
            getUnlockedDocumentsKey(),
            JSON.stringify(unlocked)
        );
    }

    renderDocumentList();

    showToast(
        currentLanguage === "vi"
            ? "Đã xác minh điều kiện. Hồ sơ mật được mở khóa."
            : "Requirements verified. Classified file unlocked."
    );
}

function renderDocumentList() {
    const container = $("#document-list");


    if (!container) return;


    container.innerHTML = "";


    const documents = currentCase?.documents || [];


    if (documents.length === 0) {
        const empty = document.createElement("p");
        empty.className = "document-info-note";
        empty.textContent = t("noDocuments");
        container.appendChild(empty);


        clearDocumentViewer();
        return;
    }


    documents.forEach(documentData => {
       const isLocked = !isDocumentUnlocked(documentData);


        const button = document.createElement("button");
        button.type = "button";
        button.className = "document-item";


        if (isLocked) {
            button.classList.add("locked");
        }


        if (documentData.id === selectedDocumentId) {
            button.classList.add("active");
        }


        const icon = document.createElement("span");
        icon.className = "document-item-icon";
        icon.textContent = isLocked ? "🔒" : "▤";


        const content = document.createElement("span");
        content.className = "document-item-content";


        const code = document.createElement("span");
        code.className = "document-item-code";
        code.textContent = documentData.code || "DOC";


        const title = document.createElement("span");
        title.className = "document-item-title";
        title.textContent = localize(documentData.title)
            || t("untitled");


        const status = document.createElement("span");
        status.className = "document-item-status";
        status.textContent = isLocked
            ? t("accessLocked")
            : t("accessAvailable");


        content.append(code, title, status);
        button.append(icon, content);


        button.addEventListener("click", () => {
            if (isLocked) {
    handleLockedDocument(documentData);
    return;
}


            openDocument(documentData.id);
        });


        container.appendChild(button);
    });
}


function openDocument(documentId) {
    const documents = currentCase?.documents || [];


    const documentData = documents.find(
        item => item.id === documentId
    );


    if (!documentData) return;


    if (!isDocumentUnlocked(documentData)) {
    handleLockedDocument(documentData);
    return;
}

recordDocumentRead(documentData);


    selectedDocumentId = documentId;


    const title = localize(documentData.title) || t("untitled");
    const category = localize(documentData.category) || "—";
    const content = localize(documentData.content);


    setText("#document-code", documentData.code || "DOC");
    setText("#document-access", t("accessAvailable"));
    setText("#document-date", documentData.date || "");


    setText("#info-title", title);
    setText("#info-category", category);
    setText("#info-date", documentData.date || "—");
    setText("#info-access", t("accessAvailable"));


    const paper = $("#document-paper");


    if (paper) {
        paper.innerHTML = "";


        const article = document.createElement("article");
        article.className = "document-paper-content";


        const label = document.createElement("div");
        label.className = "paper-label";
        label.textContent = documentData.code || "THE ZERO FILE";


        const heading = document.createElement("h3");
        heading.textContent = title;


        const bodyText = String(content || t("investigationFile"));
        const paragraphs = bodyText.split(/\n\s*\n/).map(part => part.trim()).filter(Boolean);
        paragraphs.forEach((part, index) => {
            const paragraph = document.createElement("p");
            paragraph.textContent = part;
            if (index === 0) paragraph.classList.add("document-lead");
            article.appendChild(paragraph);
        });

        article.prepend(label, heading);
        paper.appendChild(article);
    }


    const note = $("#document-info-note");


    if (note) {
        note.textContent = t("documentSelected") + " " + title;
    }


    updateImportantButton();
    renderDocumentList();


    showToast(`${t("documentSelected")} ${title}`);
    updateLog(`${t("documentSelected")} ${title}`);
}


function clearDocumentViewer() {
    selectedDocumentId = null;


    setText("#document-code", t("noDocument"));
    setText("#document-access", "—");
    setText("#document-date", "");


    setText("#info-title", "—");
    setText("#info-category", "—");
    setText("#info-date", "—");
    setText("#info-access", "—");


    const paper = $("#document-paper");


    if (paper) {
        paper.innerHTML = "";


        const empty = document.createElement("div");
        empty.className = "document-empty";


        const icon = document.createElement("span");
        icon.textContent = "▤";


        const heading = document.createElement("h3");
        heading.textContent = t("selectDocument");


        const description = document.createElement("p");
        description.textContent = t("selectDocumentHint");


        empty.append(icon, heading, description);
        paper.appendChild(empty);
    }


    const button = $("#mark-important");


    if (button) {
        button.disabled = true;
        button.classList.remove("marked");
    }


    setText("#important-button-text", t("markImportant"));
}


function updateImportantButton() {
    const button = $("#mark-important");


    if (!button) return;


    const documentData = getSelectedDocument();


    if (!documentData) {
        button.disabled = true;
        return;
    }


    const importantIds = getImportantDocuments();
    const isMarked = importantIds.includes(documentData.id);


    button.disabled = false;
    button.classList.toggle("marked", isMarked);


    setText(
        "#important-button-text",
        isMarked ? t("markedImportant") : t("markImportant")
    );


    button.setAttribute(
        "aria-pressed",
        String(isMarked)
    );
}


function toggleImportantDocument() {
    const documentData = getSelectedDocument();


    if (!documentData) return;


    let importantIds = getImportantDocuments();


    const isMarked = importantIds.includes(documentData.id);


    if (isMarked) {
        importantIds = importantIds.filter(
            id => id !== documentData.id
        );
                showToast(t("importantRemoved"));
        updateLog(t("importantRemoved"));
    } else {
        importantIds.push(documentData.id);


        showToast(t("importantAdded"));
        updateLog(t("importantAdded"));
    }


    saveImportantDocuments(importantIds);
    updateImportantButton();
}


function showDocumentsView() {
    const documentsView = $("#documents-view");
    const evidenceView = $("#evidence-view");
    const overviewGrid = $(".overview-grid");
    const lowerGrid = $(".lower-grid");


    if (!documentsView) return;


    documentsView.hidden = false;
    if (evidenceView) evidenceView.hidden = true;


    if (overviewGrid) overviewGrid.hidden = true;
    if (lowerGrid) lowerGrid.hidden = true;


    setText("#documents-heading-title", t("documentsHeading"));
    setText("#documents-heading-subtitle", t("documentsSubtitle"));
    setText("#document-list-title", t("availableFiles"));
    setText("#document-info-title", t("fileInformation"));


    setText("#info-title-label", t("titleLabel"));
    setText("#info-category-label", t("categoryLabel"));
    setText("#info-date-label", t("dateLabel"));
    setText("#info-access-label", t("accessLabel"));


    initDocuments();


    if (!selectedDocumentId) {
        const firstAvailable = (currentCase?.documents || []).find(
            item => item.access !== "locked"
        );


        if (firstAvailable) {
            openDocument(firstAvailable.id);
        } else {
            clearDocumentViewer();
        }
    } else {
        openDocument(selectedDocumentId);
    }
}


function showOverviewView() {
    const documentsView = $("#documents-view");
    const evidenceView = $("#evidence-view");
    const overviewGrid = $(".overview-grid");
    const lowerGrid = $(".lower-grid");


    if (documentsView) documentsView.hidden = true;
    if (overviewGrid) overviewGrid.hidden = false;
    if (lowerGrid) lowerGrid.hidden = false;
    if (evidenceView) evidenceView.hidden = true;
}
// ================================================
// EVIDENCE ARCHIVE
// ================================================


let selectedEvidenceId = null;


function getEvidenceStorageKey() {
    return `zeroFile.importantEvidence.${currentCaseId}`;
}


function getImportantEvidenceIds() {
    try {
        const saved = JSON.parse(
            localStorage.getItem(getEvidenceStorageKey()) || "[]"
        );


        return Array.isArray(saved) ? saved : [];
    } catch {
        return [];
    }
}


function saveImportantEvidenceIds(ids) {
    localStorage.setItem(
        getEvidenceStorageKey(),
        JSON.stringify(ids)
    );
}


function getEvidenceId(item) {
    return item?.id || item?.code || "";
}


function getEvidenceById(id) {
    const evidence = currentCase?.evidence || [];


    return evidence.find(
        item => getEvidenceId(item) === id
    ) || null;
}


function initEvidence() {
    const evidence = currentCase?.evidence || [];


    const count = $("#evidence-count");


    if (count) {
        count.textContent = String(evidence.length).padStart(2, "0");
    }


    const importantButton = $("#evidence-important");


    if (
        importantButton &&
        importantButton.dataset.bound !== "true"
    ) {
        importantButton.addEventListener(
            "click",
            toggleImportantEvidence
        );


        importantButton.dataset.bound = "true";
    }


    renderEvidenceList();
}


function renderEvidenceList() {
    const container = $("#evidence-list");
    const emptyMessage = $("#evidence-empty");
    const details = $("#evidence-details");


    if (!container) return;


    const evidence = currentCase?.evidence || [];


    container.innerHTML = "";


    if (evidence.length === 0) {
        if (emptyMessage) emptyMessage.hidden = false;
        if (details) details.hidden = true;


        setText("#evidence-count", "00");
        setText("#evidence-heading-title", t("evidenceHeading"));
        setText("#evidence-heading-subtitle", t("evidenceSubtitle"));


        return;
    }


    if (emptyMessage) emptyMessage.hidden = true;


    evidence.forEach(item => {
        const id = getEvidenceId(item);
        const title = localize(item.title) || t("untitled");
        const category = localize(item.category || item.type) || "—";


        const button = document.createElement("button");
        button.type = "button";
        button.className = "evidence-item";


        if (id === selectedEvidenceId) {
            button.classList.add("active");
        }


        const importantIds = getImportantEvidenceIds();


        if (importantIds.includes(id)) {
            button.classList.add("important");
        }


        const icon = document.createElement("span");
        icon.className = "evidence-item-icon";
        icon.textContent = "◈";


        const content = document.createElement("span");
        content.className = "evidence-item-content";


        const code = document.createElement("span");
        code.className = "evidence-item-code";
        code.textContent = id;


        const name = document.createElement("span");
        name.className = "evidence-item-title";
        name.textContent = title;


        const type = document.createElement("span");
        type.className = "evidence-item-category";
        type.textContent = category;


        content.append(code, name, type);
        button.append(icon, content);


        button.addEventListener("click", () => {
            openEvidence(id);
        });


        container.appendChild(button);
    });


    setText("#evidence-count", String(evidence.length).padStart(2, "0"));
}


function openEvidence(evidenceId) {
    const item = getEvidenceById(evidenceId);


    if (!item) return;


    selectedEvidenceId = evidenceId;


    const title = localize(item.title) || t("untitled");
    const category = localize(item.category || item.type) || "—";
    const location = localize(item.location || item.source) || "—";
    const description = localize(item.description) || "—";


    const details = $("#evidence-details");


    if (details) {
        details.hidden = false;
    }


    setText("#evidence-code", evidenceId);
    setText("#evidence-status", t("evidenceCollected"));
    setText("#evidence-title", title);
    setText("#evidence-category", category);
    setText("#evidence-location", location);
    setText("#evidence-date", item.date || "—");
    setText("#evidence-description", description);


    updateImportantEvidenceButton();
    renderEvidenceList();


    updateLog(`${t("evidenceSelected")}: ${title}`);
}


function updateImportantEvidenceButton() {
    const button = $("#evidence-important");


    if (!button) return;


    const item = getEvidenceById(selectedEvidenceId);


    if (!item) {
        button.disabled = true;
        return;
    }


    button.disabled = false;


    const importantIds = getImportantEvidenceIds();
    const isImportant = importantIds.includes(
        getEvidenceId(item)
    );


    button.classList.toggle("marked", isImportant);


    setText(
        "#evidence-important",
        isImportant
            ? t("evidenceMarkedImportant")
            : t("evidenceMarkImportant")
    );


    button.setAttribute(
        "aria-pressed",
        String(isImportant)
    );
}


function toggleImportantEvidence() {
    const item = getEvidenceById(selectedEvidenceId);


    if (!item) return;
      const id = getEvidenceId(item);
    let importantIds = getImportantEvidenceIds();


    const isImportant = importantIds.includes(id);


    if (isImportant) {
        importantIds = importantIds.filter(
            savedId => savedId !== id
        );


        showToast(t("evidenceMarked"));
        updateLog(t("evidenceMarked"));
    } else {
        importantIds.push(id);


        showToast(t("evidenceMarkedImportant"));
        updateLog(t("evidenceMarkedImportant"));
    }


    saveImportantEvidenceIds(importantIds);


    updateImportantEvidenceButton();
    renderEvidenceList();
}


function showEvidenceView() {
    const evidenceView = $("#evidence-view");
    const documentsView = $("#documents-view");
    const overviewGrid = $(".overview-grid");
    const lowerGrid = $(".lower-grid");


    if (!evidenceView) return;


    evidenceView.hidden = false;


    if (documentsView) documentsView.hidden = true;
    if (overviewGrid) overviewGrid.hidden = true;
    if (lowerGrid) lowerGrid.hidden = true;


    setText("#evidence-heading-title", t("evidenceHeading"));
    setText("#evidence-heading-subtitle", t("evidenceSubtitle"));


    setText("#evidence-list-title", t("evidenceListTitle"));
    setText("#evidence-empty-title", t("evidenceEmptyTitle"));
    setText("#evidence-empty-hint", t("evidenceEmptyHint"));


    setText("#evidence-classification-label", t("evidenceClassification"));
    setText("#evidence-location-label", t("evidenceLocation"));
    setText("#evidence-date-label", t("evidenceDate"));
    setText("#evidence-description-label", t("evidenceDescription"));


    initEvidence();


    const evidence = currentCase?.evidence || [];


    if (evidence.length > 0) {
        const selectedExists = evidence.some(
            item => getEvidenceId(item) === selectedEvidenceId
        );


        if (!selectedExists) {
            openEvidence(getEvidenceId(evidence[0]));
        } else {
            openEvidence(selectedEvidenceId);
        }
    } else {
        selectedEvidenceId = null;


        const details = $("#evidence-details");


        if (details) details.hidden = true;
    }
}


// =====================================================
// PART 1/6 — DYNAMIC WORKSPACES
// Tạo giao diện Nhân vật, Timeline, Trắc nghiệm và Chọn thủ phạm
// =====================================================


const advancedViews = {};


function injectAdvancedStyles() {
    if ($("#zero-advanced-styles")) return;


    const style = document.createElement("style");
    style.id = "zero-advanced-styles";


    style.textContent = `
        .zero-advanced-view {
            width: 100%;
            animation: zeroFadeIn .25s ease;
        }


        @keyframes zeroFadeIn {
            from { opacity: 0; transform: translateY(5px); }
            to { opacity: 1; transform: translateY(0); }
        }


        .zero-advanced-heading {
            display: flex;
            justify-content: space-between;
            align-items: flex-end;
            gap: 20px;
            margin-bottom: 24px;
            padding-bottom: 18px;
            border-bottom: 1px solid rgba(200, 167, 122, .22);
        }


        .zero-advanced-heading h2 {
            margin: 8px 0;
            color: #e8e1d2;
            font-size: 25px;
            letter-spacing: 1px;
        }


        .zero-advanced-heading p {
            margin: 0;
            color: #9ba6a3;
            font-size: 13px;
            line-height: 1.7;
        }


        .zero-eyebrow {
            color: #c8a77a;
            font: 11px 'Roboto Mono', monospace;
            letter-spacing: 1.5px;
        }


        .zero-advanced-count {
            color: #c8a77a;
            font: 12px 'Roboto Mono', monospace;
            white-space: nowrap;
        }


        .zero-card {
            background: rgba(255,255,255,.025);
            border: 1px solid rgba(200,167,122,.17);
            padding: 18px;
            min-width: 0;
        }


        .zero-card h3 {
            color: #e8e1d2;
            font-size: 14px;
            margin: 0 0 12px;
        }


        .zero-muted {
            color: #8f9b98;
            font-size: 12px;
            line-height: 1.7;
        }


        .zero-empty {
            padding: 35px 20px;
            text-align: center;
            color: #8f9b98;
            border: 1px dashed rgba(200,167,122,.25);
            font-size: 13px;
            line-height: 1.8;
        }


        .zero-grid {
            display: grid;
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 16px;
        }


        .zero-action {
            border: 1px solid rgba(200,167,122,.35);
            background: rgba(200,167,122,.08);
            color: #d8c5a6;
            padding: 10px 14px;
            cursor: pointer;
            font: 11px 'Roboto Mono', monospace;
            transition: .2s;
        }


        .zero-action:hover {
            background: rgba(200,167,122,.18);
            border-color: #c8a77a;
        }


        .zero-field {
            width: 100%;
            box-sizing: border-box;
            padding: 12px;
            color: #e8e1d2;
            background: #172326;
            border: 1px solid rgba(200,167,122,.25);
            outline: none;
            font: 13px Roboto, sans-serif;
        }


        .zero-field:focus {
            border-color: #c8a77a;
        }


        .zero-field::placeholder {
            color: #71807d;
        }


        .zero-field-label {
            display: block;
            margin: 14px 0 7px;
            color: #9ba6a3;
            font: 10px 'Roboto Mono', monospace;
            letter-spacing: 1px;
        }


        .zero-tag {
            display: inline-block;
            padding: 4px 7px;
            color: #c8a77a;
            border: 1px solid rgba(200,167,122,.25);
            font: 10px 'Roboto Mono', monospace;
        }


        .zero-character-layout,
        .zero-deduction-layout,
        .zero-report-layout {
            display: grid;
            grid-template-columns: minmax(220px, .8fr) minmax(0, 1.5fr);
            gap: 16px;
        }


        .zero-item-list {
            display: grid;
            gap: 8px;
            align-content: start;
        }


        .zero-select-item {
            width: 100%;
            padding: 14px;
            text-align: left;
            color: #c5ceca;
            background: rgba(255,255,255,.025);
            border: 1px solid rgba(200,167,122,.15);
            cursor: pointer;
        }


        .zero-select-item.active {
            border-color: #c8a77a;
            background: rgba(200,167,122,.09);
        }


        .zero-select-item strong,
        .zero-select-item small {
            display: block;
        }


        .zero-select-item strong {
            font-size: 13px;
            margin-bottom: 6px;
        }


        .zero-select-item small {
            color: #84918e;
            font-size: 11px;
        }


        .zero-detail-title {
            color: #e8e1d2;
            font-size: 21px;
            margin: 8px 0 14px;
        }


        .zero-detail-text {
            color: #aab5b1;
            font-size: 13px;
            line-height: 1.9;
            white-space: pre-wrap;
        }


        .zero-timeline {
            position: relative;
            display: grid;
            gap: 0;
            padding-left: 22px;
        }


        .zero-timeline::before {
            content: "";
            position: absolute;
            left: 5px;
            top: 8px;
            bottom: 8px;
            width: 1px;
            background: rgba(200,167,122,.35);
        }


        .zero-timeline-item {
            position: relative;
            padding: 0 0 24px 16px;  
                        border-bottom: 1px solid rgba(200,167,122,.1);
            margin-bottom: 18px;
        }


        .zero-timeline-item::before {
            content: "";
            position: absolute;
            left: -21px;
            top: 4px;
            width: 9px;
            height: 9px;
            border-radius: 50%;
            background: #c8a77a;
            box-shadow: 0 0 0 4px rgba(200,167,122,.1);
        }


        .zero-timeline-item time {
            color: #c8a77a;
            font: 11px 'Roboto Mono', monospace;
        }


        .zero-timeline-item h3 {
            color: #e8e1d2;
            font-size: 14px;
            margin: 8px 0;
        }


        .zero-timeline-item p {
            color: #9ba6a3;
            font-size: 12px;
            line-height: 1.8;
            margin: 0;
        }


        .zero-board {
            display: grid;
            gap: 12px;
        }


        .zero-connection {
            display: grid;
            grid-template-columns: 1fr auto 1fr;
            gap: 10px;
            align-items: center;
            padding: 12px;
            background: rgba(255,255,255,.025);
            border: 1px solid rgba(200,167,122,.15);
            color: #c5ceca;
            font-size: 12px;
        }


        .zero-connection span:nth-child(2) {
            color: #c8a77a;
        }


        .zero-report-preview {
            padding: 20px;
            min-height: 180px;
            background: #e8e1d2;
            color: #263331;
            white-space: pre-wrap;
            line-height: 1.8;
            font-size: 13px;
        }


        @media (max-width: 900px) {
            .zero-grid,
            .zero-character-layout,
            .zero-deduction-layout,
            .zero-report-layout {
                grid-template-columns: 1fr;
            }


            .zero-advanced-heading {
                align-items: flex-start;
                flex-direction: column;
            }
        }
    `;


    document.head.appendChild(style);
}




function createAdvancedViews() {
    const main = $(".main-content");
    if (!main) return;

    const definitions = [
        {
            id: "characters",
            title: "CHARACTER ARCHIVE",
            subtitle: "Review individuals connected to this investigation.",
            viTitle: "HỒ SƠ NHÂN VẬT",
            viSubtitle: "Xem thông tin những người có liên quan đến vụ việc.",
            count: "0 PERSONS"
        },
        {
            id: "timeline",
            title: "EVENT TIMELINE",
            subtitle: "Reconstruct the sequence of recorded events.",
            viTitle: "DÒNG THỜI GIAN",
            viSubtitle: "Sắp xếp và đối chiếu trình tự các sự kiện.",
            count: "0 EVENTS"
        },
        {
            id: "quiz",
            title: "INVESTIGATION QUIZ",
            subtitle: "Test your deductions and review the evidence.",
            viTitle: "TRẮC NGHIỆM ĐIỀU TRA",
            viSubtitle: "Kiểm tra suy luận và đối chiếu các chứng cứ.",
            count: "KNOWLEDGE CHECK"
        },
        {
            id: "culprit",
            title: "CULPRIT SELECTION",
            subtitle: "Select the person or group best supported by the evidence.",
            viTitle: "XÁC ĐỊNH NGƯỜI CHỊU TRÁCH NHIỆM",
            viSubtitle: "Chọn người hoặc nhóm người phù hợp nhất với chứng cứ.",
            count: "FINAL DEDUCTION"
        },
    ];

    definitions.forEach(item => {
        if ($(`#${item.id}-view`)) return;

        const section = document.createElement("section");
        section.id = `${item.id}-view`;
        section.className = "zero-advanced-view";
        section.hidden = true;

        section.innerHTML = `
            <div class="zero-advanced-heading">
                <div>
                    <span class="zero-eyebrow">
                        THE ZERO FILE / ${item.id.toUpperCase()}
                    </span>

                    <h2
                        data-vi="${item.viTitle}"
                        data-en="${item.title}"
                    >
                        ${currentLanguage === "vi" ? item.viTitle : item.title}
                    </h2>

                    <p
                        data-vi="${item.viSubtitle}"
                        data-en="${item.subtitle}"
                    >
                        ${currentLanguage === "vi" ? item.viSubtitle : item.subtitle}
                    </p>
                </div>

                <span class="zero-advanced-count">
                    ${item.count}
                </span>
            </div>

            <div id="${item.id}-workspace"></div>
        `;

        const evidenceView = $("#evidence-view");

        if (evidenceView) {
            main.insertBefore(section, evidenceView);
        } else {
            main.appendChild(section);
        }

        advancedViews[item.id] = section;
    });

    injectAdvancedStyles();
}




function setAdvancedLanguage() {
    $$(".zero-advanced-heading [data-en]").forEach(element => {
        element.textContent = element.dataset[currentLanguage] || element.dataset.en;
    });
}


// =====================================================
// PART 2/6 — CHARACTER ARCHIVE
// =====================================================


let selectedCharacterId = null;




function getCharacters() {
    if (!currentCase) return [];


    return Array.isArray(currentCase.characters)
        ? currentCase.characters
        : [];
}




function getCharacterId(character) {
    return String(
        character.id
        || character.characterId
        || character.code
        || character.name
        || ""
    );
}




function getCharacterById(id) {
    return getCharacters().find(
        item => getCharacterId(item) === String(id)
    ) || null;
}




function createCharacterPortrait(character, className = "zero-character-portrait") {
    const name = localize(character.name)
        || localize(character.fullName)
        || "Unknown";

    const imageSource = character.image
        || character.portrait
        || character.avatar
        || "";

    const wrapper = document.createElement("div");
    wrapper.className = className;

    const fallback = document.createElement("span");
    fallback.className = "zero-portrait-fallback";
    fallback.textContent = name.trim().charAt(0).toUpperCase() || "?";

    wrapper.appendChild(fallback);

    if (imageSource) {
        const image = document.createElement("img");

        image.src = imageSource;
        image.alt = name;
        image.loading = "lazy";
        image.decoding = "async";
        image.fetchPriority = "low";

        const portraitFallbacks = [];
        if (/\.webp$/i.test(imageSource)) {
            portraitFallbacks.push(imageSource.replace(/\.webp$/i, ".png"));
        }
        let portraitFallbackIndex = 0;
        image.addEventListener("error", () => {
            if (portraitFallbackIndex < portraitFallbacks.length) {
                image.src = portraitFallbacks[portraitFallbackIndex++];
                return;
            }
            image.remove();
            wrapper.classList.add("zero-portrait-image-missing");
        });
        image.addEventListener("load", () => {
            wrapper.classList.add("zero-portrait-image-loaded");
        }, { once: true });

        wrapper.appendChild(image);
    }

    return wrapper;
}


function renderVictimCard(container) {
    if (!currentCase || !container) return;

    const characters = getCharacters();

    const missingPerson = characters.find(character => {
        const status = localize(character.status).toLowerCase();

        return status.includes("missing")
            || status.includes("mất tích");
    });

    const victimData = currentCase.victimDetails || {};

    const victimName = localize(victimData.name)
        || localize(currentCase.victim)
        || (missingPerson
            ? localize(missingPerson.name)
            : "");

    if (!victimName) return;

    const victim = document.createElement("section");
    victim.className = "zero-victim-card";

    const heading = document.createElement("span");
    heading.className = "zero-eyebrow";
    heading.textContent = currentLanguage === "vi"
        ? "HỒ SƠ NGƯỜI MẤT TÍCH / NẠN NHÂN"
        : "MISSING PERSON / VICTIM FILE";

    const profile = document.createElement("div");
    profile.className = "zero-victim-profile";

    const portraitCharacter = missingPerson || {
        name: victimData.name || currentCase.victim,
        image: victimData.image || ""
    };

    const portrait = createCharacterPortrait(
        portraitCharacter,
        "zero-victim-portrait"
    );

    const information = document.createElement("div");

    const name = document.createElement("h3");
    name.textContent = victimName;

    const status = document.createElement("span");
    status.className = "zero-victim-status";

    status.textContent = localize(victimData.status)
        || (missingPerson
            ? localize(missingPerson.status)
            : (currentLanguage === "vi"
                ? "Chưa xác định"
                : "Unknown"));

    const description = document.createElement("p");
    description.textContent = localize(victimData.description)
        || (currentLanguage === "vi"
            ? "Thông tin chi tiết đang được xác minh."
            : "Further information is being verified.");

    information.append(name, status, description);
    profile.append(portrait, information);
    victim.append(heading, profile);

    container.appendChild(victim);
}

function renderCharacters() {
    const container = $("#characters-workspace");
    const count = $("#characters-view .zero-advanced-count");


    if (!container) return;


    const characters = getCharacters();


    if (count) {
        count.textContent = currentLanguage === "vi"
            ? `${characters.length} NHÂN VẬT`
            : `${characters.length} PERSONS`;
    }


    container.innerHTML = "";


    if (characters.length === 0) {
        const empty = document.createElement("div");
        empty.className = "zero-empty";


        empty.textContent = currentLanguage === "vi"
            ? "Hồ sơ này chưa có dữ liệu nhân vật. Hãy bổ sung mục characters trong cases.json."
            : "No character records are available. Add a characters array to cases.json.";


        container.appendChild(empty);
        return;
    }


    const layout = document.createElement("div");
    layout.className = "zero-character-layout";


    const list = document.createElement("div");
    list.className = "zero-item-list";


    const detail = document.createElement("div");
    detail.className = "zero-card";
    detail.id = "character-detail";


    characters.forEach(character => {
        const id = getCharacterId(character);


        const button = document.createElement("button");
        button.type = "button";
        button.className = "zero-select-item";
        button.dataset.characterId = id;


        if (id === selectedCharacterId) {
            button.classList.add("active");
        }


        const name = localize(character.name)
            || localize(character.fullName)
            || (currentLanguage === "vi" ? "Chưa có tên" : "Unnamed");


        const role = localize(character.role)
            || localize(character.position)
            || (currentLanguage === "vi" ? "Chưa phân loại" : "Unclassified");


const portrait = createCharacterPortrait(
    character,
    "zero-character-list-portrait"
);

const textGroup = document.createElement("span");
textGroup.className = "zero-character-list-text";

const strong = document.createElement("strong");
strong.textContent = name;

const small = document.createElement("small");
small.textContent = role;

textGroup.append(strong, small);
button.append(portrait, textGroup);

        button.addEventListener("click", () => {
            selectedCharacterId = id;
            openCharacter(id);
            renderCharacterSelection();
        });


        list.appendChild(button);
    });


    renderVictimCard(container);

layout.append(list, detail);
container.appendChild(layout);


    if (!characters.some(item => getCharacterId(item) === selectedCharacterId)) {
        selectedCharacterId = getCharacterId(characters[0]);
    }


    openCharacter(selectedCharacterId);
}




function renderCharacterSelection() {
    $$("#characters-workspace .zero-select-item").forEach(button => {
        button.classList.toggle(
            "active",
            button.dataset.characterId === selectedCharacterId
                    );
    });
}




function openCharacter(characterId) {
    const character = getCharacterById(characterId);
    const detail = $("#character-detail");


    if (!character || !detail) return;


    detail.innerHTML = "";

const portrait = createCharacterPortrait(
    character,
    "zero-character-detail-portrait"
);

detail.appendChild(portrait);


    const name = localize(character.name)
        || localize(character.fullName)
        || "—";


    const role = localize(character.role)
        || localize(character.position)
        || "—";


    const description = localize(character.description)
        || localize(character.background)
        || (currentLanguage === "vi"
            ? "Chưa có thông tin mô tả."
            : "No description available.");


    const statement = localize(character.statement)
        || localize(character.testimony)
        || localize(character.interview)
        || "";


    const status = localize(character.status)
        || (currentLanguage === "vi" ? "Chưa xác định" : "Unknown");


    const code = document.createElement("span");
    code.className = "zero-tag";
    code.textContent = character.code || character.id || "PERSON";


    const heading = document.createElement("h2");
    heading.className = "zero-detail-title";
    heading.textContent = name;


    const roleLabel = document.createElement("p");
    roleLabel.className = "zero-muted";
    roleLabel.textContent = `${currentLanguage === "vi" ? "Vai trò" : "Role"}: ${role}`;


    const statusLabel = document.createElement("p");
    statusLabel.className = "zero-muted";
    statusLabel.textContent = `${currentLanguage === "vi" ? "Trạng thái" : "Status"}: ${status}`;


    const descriptionHeading = document.createElement("h3");
    descriptionHeading.textContent = currentLanguage === "vi"
        ? "THÔNG TIN CÁ NHÂN"
        : "PROFILE INFORMATION";


    const descriptionText = document.createElement("p");
    descriptionText.className = "zero-detail-text";
    descriptionText.textContent = description;


    detail.append(
        code,
        heading,
        roleLabel,
        statusLabel,
        descriptionHeading,
        descriptionText
    );


    if (statement) {
        const statementHeading = document.createElement("h3");
        statementHeading.style.marginTop = "25px";
        statementHeading.textContent = currentLanguage === "vi"
            ? "LỜI KHAI / PHỎNG VẤN"
            : "STATEMENT / INTERVIEW";


        const statementText = document.createElement("p");
        statementText.className = "zero-detail-text";
        statementText.textContent = statement;


        detail.append(statementHeading, statementText);
    }


    const relation = localize(character.relation)
        || localize(character.relationship)
        || "";


    if (relation) {
        const relationHeading = document.createElement("h3");
        relationHeading.style.marginTop = "25px";
        relationHeading.textContent = currentLanguage === "vi"
            ? "MỐI LIÊN HỆ"
            : "KNOWN CONNECTION";


        const relationText = document.createElement("p");
        relationText.className = "zero-detail-text";
        relationText.textContent = relation;


        detail.append(relationHeading, relationText);
    }


    updateLog(
        currentLanguage === "vi"
            ? `Đã xem hồ sơ nhân vật: ${name}.`
            : `Character profile reviewed: ${name}.`
    );
}




function showCharactersView() {
    const viewsToHide = [
        "#documents-view",
        "#evidence-view",
        ".overview-grid",
        ".lower-grid",
        "#timeline-view",
        "#deduction-view",
    ];


    viewsToHide.forEach(selector => {
        const element = $(selector);
        if (element) element.hidden = true;
    });


    const view = $("#characters-view");
    if (!view) return;


    view.hidden = false;


    setAdvancedLanguage();
    renderCharacters();
}


// =====================================================
// PART 3/6 — INVESTIGATION TIMELINE
// =====================================================


function getTimelineEvents() {
    if (!currentCase) return [];


    if (Array.isArray(currentCase.timeline)) {
        return currentCase.timeline;
    }


    if (Array.isArray(currentCase.events)) {
        return currentCase.events;
    }


    return [];
}




function getEventTime(event) {
    return event.time
        || event.dateTime
        || event.datetime
        || event.date
        || "";
}




function getEventTitle(event) {
    return localize(event.title)
        || localize(event.name)
        || (currentLanguage === "vi" ? "Sự kiện chưa đặt tên" : "Untitled event");
}




function renderTimeline() {
    const container = $("#timeline-workspace");
    const count = $("#timeline-view .zero-advanced-count");
    if (!container) return;

    const events = [...getTimelineEvents()];
    const importantKey = `zeroFile.importantTimeline.${currentCaseId}`;
    const readImportant = () => {
        try {
            const value = JSON.parse(localStorage.getItem(importantKey) || "[]");
            return Array.isArray(value) ? value : [];
        } catch (_) { return []; }
    };
    let importantIds = readImportant();

    if (count) count.textContent = currentLanguage === "vi"
        ? `${events.length} SỰ KIỆN`
        : `${events.length} EVENTS`;
    container.innerHTML = "";

    if (events.length === 0) {
        const empty = document.createElement("div");
        empty.className = "zero-empty";
        empty.textContent = currentLanguage === "vi"
            ? "Chưa có dữ liệu dòng thời gian. Hãy bổ sung timeline hoặc events trong cases.json."
            : "No timeline data is available. Add a timeline or events array to cases.json.";
        container.appendChild(empty);
        return;
    }

    const getEventId = (event, index) => String(event.id || event.code || `timeline_${index + 1}`);
    const eventSortValue = event => {
        const raw = getEventTime(event);
        const parsed = Date.parse(raw);
        if (!Number.isNaN(parsed)) return parsed;
        const dateValue = event.date ? Date.parse(event.date) : NaN;
        if (!Number.isNaN(dateValue)) return dateValue;
        return null;
    };
    const indexedEvents = events.map((event, index) => ({ event, index, id: getEventId(event, index) }));
    indexedEvents.sort((a, b) => {
        const timeA = eventSortValue(a.event);
        const timeB = eventSortValue(b.event);
        if (timeA === null || timeB === null) return a.index - b.index;
        return timeA - timeB || a.index - b.index;
    });

    const toolbar = document.createElement("div");
    toolbar.className = "zero-timeline-toolbar";
    const search = document.createElement("input");
    search.type = "search";
    search.className = "zero-field";
    search.placeholder = currentLanguage === "vi" ? "Tìm sự kiện, thời gian, địa điểm…" : "Search event, time, location…";
    const filter = document.createElement("select");
    filter.className = "zero-field";
    [
        ["all", currentLanguage === "vi" ? "TẤT CẢ SỰ KIỆN" : "ALL EVENTS"],
        ["important", currentLanguage === "vi" ? "ĐÃ ĐÁNH DẤU QUAN TRỌNG" : "IMPORTANT ONLY"]
    ].forEach(([value, label]) => {
        const option = document.createElement("option");
        option.value = value;
        option.textContent = label;
        filter.appendChild(option);
    });
    toolbar.append(search, filter);

    const wrapper = document.createElement("div");
    wrapper.className = "zero-card";
    const heading = document.createElement("h3");
    heading.textContent = currentLanguage === "vi" ? "DIỄN BIẾN VỤ VIỆC" : "SEQUENCE OF EVENTS";
    const timeline = document.createElement("div");
    timeline.className = "zero-timeline";

    const draw = () => {
        timeline.innerHTML = "";
        importantIds = readImportant();
        const query = search.value.trim().toLocaleLowerCase();
        const filtered = indexedEvents.filter(({ event, id }) => {
            const haystack = [getEventTime(event), getEventTitle(event), localize(event.description), localize(event.location), localize(event.source)].join(" ").toLocaleLowerCase();
            return (!query || haystack.includes(query)) && (filter.value !== "important" || importantIds.includes(id));
        });
        if (count) count.textContent = currentLanguage === "vi"
            ? `${filtered.length}/${events.length} SỰ KIỆN`
            : `${filtered.length}/${events.length} EVENTS`;
        if (!filtered.length) {
            const empty = document.createElement("div");
            empty.className = "zero-empty";
            empty.textContent = currentLanguage === "vi" ? "Không tìm thấy sự kiện phù hợp." : "No matching events.";
            timeline.appendChild(empty);
            return;
        }

        filtered.forEach(({ event, id }) => {
            const item = document.createElement("article");
            item.className = "zero-timeline-item";
            if (importantIds.includes(id)) item.classList.add("is-important");
            const top = document.createElement("div");
            top.className = "zero-timeline-item-top";
            const time = document.createElement("time");
            time.textContent = getEventTime(event) || (currentLanguage === "vi" ? "Chưa xác định thời gian" : "Time unknown");
            const pin = document.createElement("button");
            pin.type = "button";
            pin.className = "zero-timeline-pin";
            const marked = importantIds.includes(id);
            pin.textContent = marked
                ? (currentLanguage === "vi" ? "★ ĐÃ ĐÁNH DẤU" : "★ PINNED")
                : (currentLanguage === "vi" ? "☆ ĐÁNH DẤU" : "☆ PIN EVENT");
            pin.setAttribute("aria-pressed", String(marked));
            pin.addEventListener("click", () => {
                const current = readImportant();
                const next = current.includes(id) ? current.filter(value => value !== id) : [...current, id];
                try { localStorage.setItem(importantKey, JSON.stringify(next)); }
                catch (error) { console.warn("Timeline pin could not be saved:", error); }
                updateLog(currentLanguage === "vi" ? (next.includes(id) ? "Đã đánh dấu mốc thời gian quan trọng." : "Đã bỏ đánh dấu mốc thời gian.") : (next.includes(id) ? "Pinned an important timeline event." : "Unpinned a timeline event."));
                renderTimeline();
                if (window.ZeroFileUpgrades?.updateProgressSteps) window.ZeroFileUpgrades.updateProgressSteps();
            });
            top.append(time, pin);
            const title = document.createElement("h3");
            title.textContent = getEventTitle(event);
            const description = document.createElement("p");
            description.textContent = localize(event.description) || localize(event.details) || (currentLanguage === "vi" ? "Chưa có mô tả cho sự kiện này." : "No description available.");
            item.append(top, title, description);
            const location = localize(event.location);
            if (location) {
                const place = document.createElement("p");
                place.className = "zero-muted";
                place.style.marginTop = "8px";
                place.textContent = `${currentLanguage === "vi" ? "Địa điểm" : "Location"}: ${location}`;
                item.appendChild(place);
            }
            const source = localize(event.source);
            if (source) {
                const sourceText = document.createElement("p");
                sourceText.className = "zero-muted";
                sourceText.style.marginTop = "5px";
                sourceText.textContent = `${currentLanguage === "vi" ? "Nguồn thông tin" : "Source"}: ${source}`;
                item.appendChild(sourceText);
            }
            timeline.appendChild(item);
        });
    };
    search.addEventListener("input", draw);
    filter.addEventListener("change", draw);
    wrapper.append(heading, timeline);
    container.append(toolbar, wrapper);
    draw();
}


function showTimelineView() {
    const viewsToHide = [
        "#documents-view",
        "#evidence-view",
        "#characters-view",
        ".overview-grid",
        ".lower-grid",
        "#deduction-view",
    ];


    viewsToHide.forEach(selector => {
        const element = $(selector);
        if (element) element.hidden = true;
    });
        const view = $("#timeline-view");
    if (!view) return;


    view.hidden = false;


    setAdvancedLanguage();
    renderTimeline();
}


// =====================================================
// PART 4/6 — DEDUCTION BOARD
// =====================================================


function getDeductionStorageKey() {
    return `zeroFile.deductions.${currentCaseId}`;
}




function getDeductionConnections() {
    try {
        const saved = localStorage.getItem(getDeductionStorageKey());
        const parsed = saved ? JSON.parse(saved) : [];


        return Array.isArray(parsed) ? parsed : [];
    } catch (error) {
        console.error("Cannot read deduction data:", error);
        return [];
    }
}




function saveDeductionConnections(connections) {
    localStorage.setItem(
        getDeductionStorageKey(),
        JSON.stringify(connections)
    );
}




function getDeductionSources() {
    const sources = [];


    getCharacters().forEach(item => {
        sources.push({
            value: `character:${getCharacterId(item)}`,
            type: currentLanguage === "vi" ? "Nhân vật" : "Character",
            label: localize(item.name)
                || localize(item.fullName)
                || getCharacterId(item)
        });
    });


    (currentCase?.evidence || []).forEach(item => {
        sources.push({
            value: `evidence:${getEvidenceId(item)}`,
            type: currentLanguage === "vi" ? "Chứng cứ" : "Evidence",
            label: localize(item.title)
                || getEvidenceId(item)
        });
    });


    getTimelineEvents().forEach((item, index) => {
        const id = String(item.id || item.code || index);


        sources.push({
            value: `event:${id}`,
            type: currentLanguage === "vi" ? "Sự kiện" : "Event",
            label: getEventTitle(item)
        });
    });


    return sources;
}




function getDeductionSourceLabel(value) {
    const source = getDeductionSources().find(
        item => item.value === value
    );


    return source
        ? `${source.type}: ${source.label}`
        : value;
}




function renderDeductionBoard() {
    const container = $("#deduction-workspace");
    const count = $("#deduction-view .zero-advanced-count");


    if (!container) return;


    const sources = getDeductionSources();
    const connections = getDeductionConnections();


    if (count) {
        count.textContent = currentLanguage === "vi"
            ? `${connections.length} LIÊN KẾT`
            : `${connections.length} CONNECTIONS`;
    }


    container.innerHTML = "";


    const layout = document.createElement("div");
    layout.className = "zero-deduction-layout";


    const formCard = document.createElement("div");
    formCard.className = "zero-card";


    const formTitle = document.createElement("h3");
    formTitle.textContent = currentLanguage === "vi"
        ? "TẠO LIÊN KẾT MỚI"
        : "CREATE A CONNECTION";


    const formDescription = document.createElement("p");
    formDescription.className = "zero-muted";
    formDescription.textContent = currentLanguage === "vi"
        ? "Chọn hai dữ kiện và ghi lại mối liên hệ mà bạn nhận thấy."
        : "Choose two sources and record the relationship you noticed.";


    const firstLabel = document.createElement("label");
    firstLabel.className = "zero-field-label";
    firstLabel.textContent = currentLanguage === "vi"
        ? "DỮ KIỆN THỨ NHẤT"
        : "FIRST SOURCE";


    const firstSelect = document.createElement("select");
    firstSelect.className = "zero-field";
    firstSelect.id = "deduction-source-one";


    const secondLabel = document.createElement("label");
    secondLabel.className = "zero-field-label";
    secondLabel.textContent = currentLanguage === "vi"
        ? "DỮ KIỆN THỨ HAI"
        : "SECOND SOURCE";


    const secondSelect = document.createElement("select");
    secondSelect.className = "zero-field";
    secondSelect.id = "deduction-source-two";


    [firstSelect, secondSelect].forEach(select => {
        const placeholder = document.createElement("option");
        placeholder.value = "";
        placeholder.textContent = currentLanguage === "vi"
            ? "— Chọn dữ kiện —"
            : "— Select a source —";


        select.appendChild(placeholder);


        sources.forEach(source => {
            const option = document.createElement("option");
            option.value = source.value;
            option.textContent = `${source.type} / ${source.label}`;
            select.appendChild(option);
        });
    });


    const noteLabel = document.createElement("label");
    noteLabel.className = "zero-field-label";
    noteLabel.textContent = currentLanguage === "vi"
        ? "NHẬN ĐỊNH CỦA ĐIỀU TRA VIÊN"
        : "INVESTIGATOR'S OBSERVATION";


    const noteInput = document.createElement("textarea");
    noteInput.className = "zero-field";
    noteInput.id = "deduction-note";
    noteInput.rows = 4;
    noteInput.placeholder = currentLanguage === "vi"
        ? "Giải thích vì sao hai dữ kiện này có liên quan..."
        : "Explain why these two sources may be connected...";


    const addButton = document.createElement("button");
    addButton.type = "button";
    addButton.className = "zero-action";
    addButton.style.marginTop = "15px";
    addButton.textContent = currentLanguage === "vi"
        ? "+ THÊM LIÊN KẾT"
        : "+ ADD CONNECTION";


    addButton.addEventListener("click", () => {
        const first = firstSelect.value;
        const second = secondSelect.value;
        const note = noteInput.value.trim();


        if (!first || !second) {
            showToast(
                currentLanguage === "vi"
                    ? "Hãy chọn đủ hai dữ kiện."
                    : "Select both sources first.",
                "error"
            );
            return;
        }


        if (first === second) {
            showToast(
                currentLanguage === "vi"
                    ? "Hai dữ kiện phải khác nhau."
                    : "The two sources must be different.",
                "error"
            );
            return;
        }


        if (!note) {
            showToast(
                currentLanguage === "vi"
                    ? "Hãy ghi nhận định trước khi thêm."
                    : "Write an observation before adding.",
                "error"
            );
            return;
        }


        const updated = getDeductionConnections();


        updated.push({
            id: `link_${Date.now()}_${Math.random().toString(16).slice(2, 7)}`,
            first,
            second,
            note,
            createdAt: new Date().toISOString()
        });


        saveDeductionConnections(updated);


        updateLog(
            currentLanguage === "vi"
                ? "Đã thêm một liên kết vào bảng suy luận."
                : "A new connection was added to the deduction board."
        );


        renderDeductionBoard();
    });


    formCard.append(
        formTitle,
        formDescription,
        firstLabel,
        firstSelect,
        secondLabel,
        secondSelect,
        noteLabel,
        noteInput,
        addButton
    );


    const listCard = document.createElement("div");
    listCard.className = "zero-card";


    const listTitle = document.createElement("h3");
    listTitle.textContent = currentLanguage === "vi"
        ? "CÁC LIÊN KẾT ĐÃ GHI NHẬN"
        : "RECORDED CONNECTIONS";


    const board = document.createElement("div");
    board.className = "zero-board";


    if (connections.length === 0) {
        const empty = document.createElement("div");
        empty.className = "zero-empty";
        empty.textContent = currentLanguage === "vi"
            ? "Chưa có liên kết nào. Hãy bắt đầu đối chiếu các dữ kiện."
            : "No connections yet. Start comparing the available sources.";


        board.appendChild(empty);
    }


    connections.forEach(connection => {
        const item = document.createElement("div");
        item.className = "zero-card";


        const pair = document.createElement("div");
        pair.className = "zero-connection";


        const first = document.createElement("span");
        first.textContent = getDeductionSourceLabel(connection.first);


        const arrow = document.createElement("span");
        arrow.textContent = "↔";


        const second = document.createElement("span");
        second.textContent = getDeductionSourceLabel(connection.second);


        pair.append(first, arrow, second);


        const note = document.createElement("p");
                note.className = "zero-detail-text";
        note.style.marginTop = "14px";
        note.textContent = connection.note;


        const removeButton = document.createElement("button");
        removeButton.type = "button";
        removeButton.className = "zero-action";
        removeButton.style.marginTop = "12px";
        removeButton.textContent = currentLanguage === "vi"
            ? "XÓA LIÊN KẾT"
            : "REMOVE CONNECTION";


        removeButton.addEventListener("click", () => {
            const updated = getDeductionConnections().filter(
                item => item.id !== connection.id
            );


            saveDeductionConnections(updated);
            renderDeductionBoard();
        });


        item.append(pair, note, removeButton);
        board.appendChild(item);
    });


    listCard.append(listTitle, board);
    layout.append(formCard, listCard);
    container.appendChild(layout);
}




function showDeductionView() {
    const viewsToHide = [
        "#documents-view",
        "#evidence-view",
        "#characters-view",
        "#timeline-view",
        ".overview-grid",
        ".lower-grid",
    ];


    viewsToHide.forEach(selector => {
        const element = $(selector);
        if (element) element.hidden = true;
    });


    const view = $("#deduction-view");
    if (!view) return;


    view.hidden = false;


    setAdvancedLanguage();
    renderDeductionBoard();
}


// =====================================================
// PART 6/6 — SYSTEM CONNECTION & INITIALIZATION
// =====================================================




// -----------------------------------------------------
// 1. TOAST NOTIFICATION
// -----------------------------------------------------


function showToast(message, type = "success") {
    try {
        const preferences = JSON.parse(localStorage.getItem("zeroFile.settings") || "{}");
        if (preferences.notifications === false) return;
    } catch (_) {}
    let toast = $("#zero-toast");


    if (!toast) {
        toast = document.createElement("div");
        toast.id = "zero-toast";


        Object.assign(toast.style, {
            position: "fixed",
            right: "24px",
            bottom: "85px",
            zIndex: "99999",
            maxWidth: "340px",
            padding: "14px 18px",
            background: "#172326",
            color: "#e8e1d2",
            border: "1px solid #c8a77a",
            fontSize: "13px",
            lineHeight: "1.6",
            opacity: "0",
            transform: "translateY(8px)",
            transition: "all .2s ease",
            pointerEvents: "none"
        });


        document.body.appendChild(toast);
    }


    toast.textContent = message;
    toast.style.borderColor = type === "error"
        ? "#b83b43"
        : "#c8a77a";


    requestAnimationFrame(() => {
        toast.style.opacity = "1";
        toast.style.transform = "translateY(0)";
    });


    clearTimeout(toast._hideTimer);


    toast._hideTimer = setTimeout(() => {
        toast.style.opacity = "0";
        toast.style.transform = "translateY(8px)";
    }, 2800);
}




// -----------------------------------------------------
// 2. VIEW MANAGEMENT
// -----------------------------------------------------


function hideAllInvestigationViews() {
    const selectors = [
        "#documents-view",
        "#evidence-view",
        "#characters-view",
        "#timeline-view",
        "#quiz-view",
        "#culprit-view",
        "#deduction-view",
        ".overview-grid",
        ".lower-grid"
    ];


    selectors.forEach(selector => {
        const element = $(selector);
        if (element) element.hidden = true;
    });
}




function setActiveNavigation(sectionName) {
    $$(".nav-item[data-section]").forEach(button => {
        button.classList.toggle(
            "active",
            button.dataset.section === sectionName
        );
    });
}




function showOverviewView() {
    currentInvestigationSection = "overview";
    hideAllInvestigationViews();


    const overview = $(".overview-grid");
    const lower = $(".lower-grid");


    if (overview) overview.hidden = false;
    if (lower) lower.hidden = false;


    setActiveNavigation("overview");
}




function openInvestigationSection(sectionName) {
    if (sectionName === "culprit" && !isQuizComplete()) {
        const requiredQuestions = getQuizStats().total;
        showToast(
            currentLanguage === "vi"
                ? `Hãy hoàn thành đủ ${requiredQuestions} câu hỏi của hồ sơ trước khi chọn thủ phạm.`
                : `Complete all ${requiredQuestions} questions in this case before selecting a culprit.`,
            "error"
        );
        sectionName = "quiz";
    }

    currentInvestigationSection = sectionName;
    hideAllInvestigationViews();

    if (sectionName === "timeline") {
        localStorage.setItem(`zeroFile.visited.timeline.${currentCaseId}`, "1");
    }

    switch (sectionName) {
        case "overview":
            showOverviewView();
            break;


        case "documents":
            showDocumentsView();
            break;


        case "characters":
            showCharactersView();
            break;


        case "evidence":
            showEvidenceView();
            break;


        case "timeline":
            showTimelineView();
            break;


        case "quiz":
            showQuizView();
            break;


        case "culprit":
            showCulpritView();
            break;


        default:
            showOverviewView();
            sectionName = "overview";
    }


    setActiveNavigation(sectionName);
    try { localStorage.setItem(`zeroFile.lastActiveSection.${currentCaseId}`, sectionName); } catch (_) {}
    updateInvestigationProgress();
}




// -----------------------------------------------------
// 3. NAVIGATION EVENTS
// -----------------------------------------------------


function initNavigation() {
    $$(".nav-item[data-section]").forEach(button => {
        button.addEventListener("click", () => {
            openInvestigationSection(button.dataset.section);
        });
    });


    $$(".file-card[data-file]").forEach(button => {
        button.addEventListener("click", () => {
            const file = button.dataset.file;


            if (file === "documents" || file === "case-file") {
                openInvestigationSection("documents");
                return;
            }


            if (file === "restricted") {
                showToast(
                    currentLanguage === "vi"
                        ? "Bạn chưa có quyền truy cập tài liệu này."
                        : "You do not have access to this file.",
                    "error"
                );
                return;
            }
                            showToast(
                currentLanguage === "vi"
                    ? "Tài liệu này chưa có dữ liệu."
                    : "This file has no available data yet."
            );
        });
    });
}




// -----------------------------------------------------
// 4. INVESTIGATION PROGRESS
// -----------------------------------------------------


let lastSyncedProgressPayload = "";
let apiSyncWarningShown = false;

function syncProgressToAPI(payload) {
    const api = window.ZeroFileAPI;
    if (!api?.isConfigured?.() || !api.getInvestigatorId?.()) return;

    const stablePayload = { ...payload };
    delete stablePayload.updatedAt;
    const serialized = JSON.stringify(stablePayload);
    if (serialized === lastSyncedProgressPayload) return;
    lastSyncedProgressPayload = serialized;

    api.saveProgress(currentCaseId, payload).catch(error => {
        if (!apiSyncWarningShown) {
            console.warn("Remote progress sync unavailable; local progress remains saved:", error);
            apiSyncWarningShown = true;
        }
    });
}

function updateInvestigationProgress() {
    const steps = $$(".progress-step");
    const readDocuments = getReadDocumentCodes();
    const hasDocuments = readDocuments.length > 0;
    const hasEvidence = typeof selectedEvidenceId !== "undefined"
        && selectedEvidenceId !== null;
    const hasTimeline = localStorage.getItem(`zeroFile.visited.timeline.${currentCaseId}`) === "1";
    const hasQuiz = typeof isQuizComplete === "function" && isQuizComplete();
    const culpritState = getSavedCulpritSelection();
    const hasConclusion = Boolean(culpritState?.submitted && culpritState?.correct);

    const readUpgradeList = key => {
        try {
            const value = JSON.parse(localStorage.getItem(key) || "[]");
            return Array.isArray(value) ? value.length > 0 : false;
        } catch (_) { return false; }
    };
    const completedByStep = {
        overview: true,
        documents: hasDocuments,
        evidence: hasEvidence,
        timeline: hasTimeline,
        quiz: hasQuiz,
        culprit: hasConclusion,
        "zfu-board": readUpgradeList(`zeroFile.boardLinks.${currentCaseId}`),
        "zfu-compare": readUpgradeList(`zeroFile.comparisons.${currentCaseId}`),
        "zfu-interview": readUpgradeList(`zeroFile.interviews.${currentCaseId}`),
        "zfu-journal": readUpgradeList(`zeroFile.journal.${currentCaseId}`)
    };

    let completed = 0;
    steps.forEach(step => {
        const key = step.dataset.progressStep;
        const isCompleted = Boolean(completedByStep[key]);
        step.classList.toggle("completed", isCompleted);
        const indicator = $(".step-indicator", step);
        if (indicator) indicator.textContent = isCompleted ? "✓" : "";
        if (isCompleted) completed++;
    });

    const total = steps.length || 1;
    const percentage = Math.round((completed / total) * 100);
    const circle = $("#progress-circle");
    const text = $("#progress-percent");
    if (circle) circle.style.setProperty("--progress", `${percentage}%`);
    if (text) text.textContent = `${percentage}%`;

    window.ZeroFileUpgrades?.updateAchievements?.();
    window.ZeroFileUpgrades?.updateProgressSteps?.();

    syncProgressToAPI({
        caseId: currentCaseId,
        documentsRead: readDocuments,
        unlockedDocuments: getUnlockedDocumentCodes(),
        selectedEvidenceId: selectedEvidenceId || null,
        timelineVisited: hasTimeline,
        quiz: quizSession,
        culpritSelection: culpritState,
        completed: hasConclusion,
        updatedAt: new Date().toISOString()
    });
}function updateProgress() {
    updateInvestigationProgress();
}




// -----------------------------------------------------
// 5. CONTINUE INVESTIGATION BUTTON
// -----------------------------------------------------


function initContinueButton() {
    const button = $("#continue-investigation");
    if (!button || button.dataset.continueBound === "true") return;

    const sequence = ["overview", "documents", "characters", "evidence", "timeline", "quiz", "culprit"];
    button.disabled = true;
    button.setAttribute("aria-busy", "true");
    button.title = currentLanguage === "vi" ? "Đang tải hồ sơ điều tra..." : "Loading investigation file...";
    button.dataset.continueBound = "true";

    button.addEventListener("click", () => {
        if (!currentCase) {
            showToast(currentLanguage === "vi" ? "Hồ sơ vẫn đang tải. Vui lòng thử lại sau giây lát." : "The case is still loading. Please try again in a moment.", "error");
            return;
        }

        const activeNav = $(".nav-item.active[data-section]")?.dataset.section;
        const current = currentInvestigationSection || activeNav || "overview";
        const currentIndex = sequence.indexOf(current);
        const nextSection = sequence[Math.min(Math.max(currentIndex, 0) + 1, sequence.length - 1)];


        openInvestigationSection(nextSection);
        const mainContent = $(".main-content");
        if (mainContent) mainContent.scrollTo({ top: 0, behavior: "smooth" });
        window.scrollTo({ top: 0, behavior: "smooth" });
    });
}


// -----------------------------------------------------
// 6. SETTINGS BUTTON
// -----------------------------------------------------


function initSettingsButton() {
    // The shared site-enhancements.js module owns the functional settings dialog.
    // Keep this initializer for compatibility with the existing startup sequence.
}




// -----------------------------------------------------
// 7. LANGUAGE REFRESH
// -----------------------------------------------------


function refreshAdvancedViews() {
    setAdvancedLanguage();


    const active = $(".nav-item.active");
    const section = active?.dataset.section;


    if (section === "characters") {
        renderCharacters();
    }


    if (section === "timeline") {
        renderTimeline();
    }


    if (section === "deduction") {
        renderDeductionBoard();
    }


    if (section === "quiz") {
        renderQuiz();
    }


}




// -----------------------------------------------------
// INVESTIGATION QUIZ — NORMALIZED RENDERER
// Supports the three question formats currently used in cases.json.
// -----------------------------------------------------

const QUIZ_STORAGE_KEY = `zeroFile.quiz.${currentCaseId}`;
const QUIZ_BATCH_KEY = `zeroFile.quizBatch.${currentCaseId}`;
let activeQuizType = localStorage.getItem(QUIZ_BATCH_KEY) === "report" ? "report" : "deduction";

function loadQuizSession() {
    try {
        const saved = JSON.parse(localStorage.getItem(QUIZ_STORAGE_KEY) || "{}");
        return saved && typeof saved === "object" ? saved : Object.create(null);
    } catch (error) {
        console.warn("Unable to restore quiz session:", error);
        return Object.create(null);
    }
}

const quizSession = loadQuizSession();
// Quiz progress is based only on whether every question has been answered.
// Correctness is deliberately not evaluated at this stage.
activeQuizType = "deduction";

function persistQuizSession() {
    try {
        localStorage.setItem(QUIZ_STORAGE_KEY, JSON.stringify(quizSession));
    } catch (error) {
        console.error("Unable to save quiz session:", error);
    }
}

function isQuizComplete() {
    const types = ["deduction", "report"];
    const allQuestions = types.flatMap(type =>
        getQuizQuestions(type).map((question, index) => ({
            type,
            id: String(question.id ?? `${type}_${index + 1}`)
        }))
    );
    // Earlier files contain two rounds (10 questions); later files may contain
    // one complete round (5 questions). Completion follows the data actually
    // present in the selected case instead of a hard-coded question count.
    return allQuestions.length > 0 && allQuestions.every(item =>
        Boolean(quizSession[`${item.type}:${item.id}`]?.selected)
    );
}

function getQuizStats() {
    const types = ["deduction", "report"];
    const questions = types.flatMap(type => getQuizQuestions(type).map((question, index) => ({
        type,
        id: String(question.id ?? `${type}_${index + 1}`),
        question
    })));
    let answered = 0;
    let correct = 0;
    let earnedPoints = 0;
    let possiblePoints = 0;
    questions.forEach(item => {
        const points = Number(item.question.points) || 100;
        possiblePoints += points;
        const state = quizSession[`${item.type}:${item.id}`];
        if (!state?.selected) return;
        answered++;
        const options = normalizeQuizOptions(item.question);
        const correctId = normalizeCorrectAnswer(item.question, options);
        if (correctId && String(state.selected) === correctId) {
            correct++;
            earnedPoints += points;
        }
    });
    return {
        total: questions.length,
        answered,
        correct,
        earnedPoints,
        possiblePoints,
        accuracy: possiblePoints ? Math.round(earnedPoints / possiblePoints * 100) : 0,
        complete: questions.length > 0 && answered === questions.length
    };
}

function quizText(value) {
    if (value === null || value === undefined) return "";
    if (typeof value === "string" || typeof value === "number") return String(value);
    if (typeof value === "object") {
        return String(
            value[currentLanguage] ?? value.vi ?? value.en ?? ""
        );
    }
    return "";
}

function quizEscape(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

function normalizeQuizOptions(question) {
    const raw = question?.options;
    if (Array.isArray(raw)) {
        return raw.map((option, index) => ({
            id: String(option?.id ?? String.fromCharCode(65 + index)),
            label: quizText(option?.label ?? option?.text ?? option),
            feedback: quizText(option?.feedback)
        }));
    }

    if (raw && typeof raw === "object") {
        return Object.entries(raw).map(([id, option]) => ({
            id: String(option?.id ?? id),
            label: quizText(option?.label ?? option?.text ?? option),
            feedback: quizText(option?.feedback)
        }));
    }

    return [];
}

function normalizeCorrectAnswer(question, options) {
    const answer = question?.correctAnswer;
    if (typeof answer === "number" && Number.isInteger(answer)) {
        return options[answer]?.id ?? "";
    }

    if (typeof answer === "string") {
        const trimmed = answer.trim();
        const exact = options.find(option => option.id === trimmed);
        if (exact) return exact.id;
        if (/^\d+$/.test(trimmed)) {
            return options[Number(trimmed)]?.id ?? "";
        }
    }

    return "";
}

function getQuizQuestions(type) {
    const quiz = currentCase?.investigationQuiz;
    const questions = quiz?.[type];
    return Array.isArray(questions) ? questions : [];
}

function injectQuizStyles() {
    if ($("#zero-quiz-styles")) return;

    const style = document.createElement("style");
    style.id = "zero-quiz-styles";
    style.textContent = `
        .zero-quiz-tabs{display:flex;gap:10px;flex-wrap:wrap;margin:0 0 20px}
        .zero-quiz-tab{border:1px solid rgba(200,167,122,.35);background:#172326;color:#aeb8b4;padding:11px 17px;cursor:pointer;font:600 12px 'Roboto Mono',monospace;letter-spacing:.7px}
        .zero-quiz-tab.active{background:#c8a77a;color:#172326;border-color:#c8a77a}
        .zero-quiz-summary{display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;margin:0 0 18px;padding:14px 16px;background:rgba(200,167,122,.07);border:1px solid rgba(200,167,122,.2);color:#c8a77a;font:12px 'Roboto Mono',monospace}
        .zero-quiz-question{margin:0 0 16px;padding:20px;background:#172326;border:1px solid rgba(200,167,122,.2);border-radius:4px}
        .zero-quiz-question h3{margin:0 0 16px;color:#e8e1d2;font-size:16px;line-height:1.6}
        .zero-quiz-meta{display:flex;gap:12px;justify-content:space-between;margin-bottom:10px;color:#c8a77a;font:11px 'Roboto Mono',monospace;text-transform:uppercase}
        .zero-quiz-options{display:grid;gap:9px}
        .zero-quiz-option{display:flex;align-items:flex-start;gap:11px;padding:12px 14px;border:1px solid rgba(155,166,163,.2);background:rgba(255,255,255,.018);color:#cbd2ce;cursor:pointer;line-height:1.55;font-size:13px}
        .zero-quiz-option:hover{border-color:rgba(200,167,122,.55)}
        .zero-quiz-option input{margin-top:3px;accent-color:#c8a77a;flex:0 0 auto}
        .zero-quiz-actions{display:flex;gap:9px;flex-wrap:wrap;margin-top:14px}
        .zero-quiz-action{border:1px solid #c8a77a;background:transparent;color:#e8e1d2;padding:9px 13px;cursor:pointer;font:11px 'Roboto Mono',monospace}
        .zero-quiz-action.primary{background:#c8a77a;color:#172326;font-weight:700}
        .zero-quiz-action:disabled{opacity:.45;cursor:not-allowed}
        .zero-quiz-hint,.zero-quiz-feedback{margin-top:12px;padding:12px 14px;background:rgba(200,167,122,.07);border-left:2px solid #c8a77a;color:#cbd2ce;font-size:13px;line-height:1.65}
        .zero-quiz-feedback.correct{border-color:#6eaa82}
        .zero-quiz-feedback.incorrect{border-color:#c56b70}
        .zero-quiz-empty{padding:28px;border:1px dashed rgba(200,167,122,.3);color:#9ba6a3;line-height:1.7}
        @media(max-width:650px){.zero-quiz-question{padding:15px}.zero-quiz-summary{font-size:10px}}
    `;
    document.head.appendChild(style);
}

function showQuizView() {
    hideAllInvestigationViews();
    const view = $("#quiz-view");
    if (!view) return;
    view.hidden = false;
    setAdvancedLanguage();
    renderQuiz();
}

function renderQuiz() {
    const container = $("#quiz-workspace");
    if (!container || !currentCase) return;

    const deduction = getQuizQuestions("deduction");
    const report = getQuizQuestions("report");
    const deductionDone = deduction.length > 0 && deduction.every((question, index) => {
        const id = String(question.id ?? `deduction_${index + 1}`);
        return Boolean(quizSession[`deduction:${id}`]?.selected);
    });

    // Once all five answers in a batch are selected, reveal the next-step action.
    if (deduction.length && !deductionDone) activeQuizType = "deduction";
    if (!report.length) activeQuizType = "deduction";
    if (activeQuizType === "report" && !deductionDone) activeQuizType = "deduction";
    if (activeQuizType !== "report" && activeQuizType !== "deduction") activeQuizType = "deduction";

    const questions = getQuizQuestions(activeQuizType);
    const isVi = currentLanguage === "vi";
    const labels = isVi ? {
        deduction: "LƯỢT 1 · SUY LUẬN",
        secondBatch: "LƯỢT 2 · ĐỐI CHIẾU HỒ SƠ",
        noQuiz: "Hồ sơ này chưa có dữ liệu trắc nghiệm.",
        points: "điểm",
        question: "CÂU HỎI",
        hint: "GỢI Ý",
        check: "HOÀN THÀNH 5 CÂU",
        checked: "ĐÃ CHỌN",
        correct: "Đã chọn",
        chooseAll: "Hãy chọn đáp án cho đủ 5 câu.",
        noHint: "Hồ sơ chưa cung cấp gợi ý cho câu hỏi này."
    } : {
        deduction: "ROUND 1 · DEDUCTION",
        secondBatch: "ROUND 2 · CASE REVIEW",
        noQuiz: "This case does not contain quiz data yet.",
        points: "points",
        question: "QUESTION",
        hint: "HINT",
        check: "COMPLETE 5 QUESTIONS",
        checked: "ANSWERED",
        correct: "Selected",
        chooseAll: "Select an answer for all five questions.",
        noHint: "No hint is available for this question."
    };

    if (!questions.length) {
        container.innerHTML = `<div class="zero-quiz-empty">${quizEscape(labels.noQuiz)}</div>`;
        return;
    }

    const checkedCount = questions.filter((question, index) => {
        const id = String(question.id ?? `${activeQuizType}_${index + 1}`);
        return Boolean(quizSession[`${activeQuizType}:${id}`]?.selected);
    }).length;
    const questionMarkup = questions.map((question, index) => {
        const qid = String(question.id ?? `${activeQuizType}_${index + 1}`);
        const key = `${activeQuizType}:${qid}`;
        const state = quizSession[key] || {};
        const options = normalizeQuizOptions(question);
        const questionText = quizText(question.question ?? question.title);
        const hint = quizText(question.hint);
        const optionMarkup = options.map(option => `
            <label class="zero-quiz-option ${state.selected === option.id ? "is-selected" : ""}">
                <input type="radio" name="zero-quiz-${quizEscape(key)}" value="${quizEscape(option.id)}" ${state.selected === option.id ? "checked" : ""} >
                <span><strong>${quizEscape(option.id)}.</strong> ${quizEscape(option.label)}</span>
            </label>
        `).join("");
        const correctId = normalizeCorrectAnswer(question, options);
        const selectedOption = options.find(option => option.id === state.selected);
        const correctOption = options.find(option => option.id === correctId);
        let resultMarkup = "";
        if (state.selected) {
            const isCorrect = Boolean(correctId) && state.selected === correctId;
            const questionExplanation = quizText(question.explanation ?? question.feedback);
            const selectedFeedback = selectedOption?.feedback || "";
            const correctFeedback = correctOption?.feedback || questionExplanation;
            resultMarkup = `
                <div class="zero-quiz-feedback ${isCorrect ? "correct" : "incorrect"}" role="status" aria-live="polite">
                    <strong>${quizEscape(isCorrect ? (isVi ? "✓ CHÍNH XÁC" : "✓ CORRECT") : (isVi ? "✕ CHƯA CHÍNH XÁC" : "✕ NOT CORRECT"))}</strong>
                    ${selectedFeedback ? `<p>${quizEscape(selectedFeedback)}</p>` : ""}
                    ${!isCorrect && correctOption ? `<p><strong>${quizEscape(isVi ? "ĐÁP ÁN PHÙ HỢP:" : "SUPPORTED ANSWER:")} ${quizEscape(correctOption.id)}.</strong> ${quizEscape(correctOption.label)}</p>` : ""}
                    ${!isCorrect && correctFeedback && correctFeedback !== selectedFeedback ? `<p>${quizEscape(correctFeedback)}</p>` : ""}
                    ${isCorrect && questionExplanation && questionExplanation !== selectedFeedback ? `<p>${quizEscape(questionExplanation)}</p>` : ""}
                </div>`;
        }

        return `
            <article class="zero-quiz-question" data-quiz-question="${quizEscape(qid)}">
                <div class="zero-quiz-meta">
                    <span>${quizEscape(labels.question)} ${index + 1} / ${questions.length}</span>
                    <span>${quizEscape(isVi ? "ĐÃ TRẢ LỜI" : "ANSWERED")}: ${state.selected ? "✓" : "—"}</span>
                </div>
                <h3>${quizEscape(questionText)}</h3>
                <div class="zero-quiz-options">${optionMarkup}</div>
                <div class="zero-quiz-actions">
                    <button class="zero-quiz-action" data-quiz-hint>${quizEscape(labels.hint)}</button>
                </div>
                ${state.showHint ? `<div class="zero-quiz-hint">${quizEscape(hint || labels.noHint)}</div>` : ""}
                ${resultMarkup}
            </article>`;
    }).join("");

    // A batch is complete only after every question in the active round has an answer.
    const batchComplete = questions.length > 0 && checkedCount === questions.length;

    let footerMarkup = "";
    if (batchComplete) {
        if (activeQuizType === "deduction" && report.length) {
            footerMarkup = `<div class="zero-quiz-next"><p>${quizEscape(isVi ? "Bạn đã chọn đủ 5 câu đầu tiên. Tiếp tục sang 5 câu còn lại nhé." : "All five answers are selected. Continue to the remaining five questions.")}</p><button class="zero-quiz-action primary" data-next-quiz-batch>${quizEscape(isVi ? "TIẾP TỤC 5 CÂU TIẾP THEO" : "CONTINUE TO THE NEXT 5")}</button></div>`;
        } else if (isQuizComplete()) {
            const totalAnswered = getQuizStats().total;
            footerMarkup = `<div class="zero-quiz-next"><p>${quizEscape(isVi ? `Bạn đã trả lời đủ ${totalAnswered} câu hỏi của hồ sơ. Bây giờ hãy chuyển sang phần chọn thủ phạm.` : `All ${totalAnswered} questions in this case have been answered. You can now proceed to culprit selection.`)}</p><button class="zero-quiz-action primary" data-open-culprit>${quizEscape(isVi ? "TIẾP TỤC: CHỌN THỦ PHẠM" : "CONTINUE: SELECT THE RESPONSIBLE PERSON")}</button></div>`;
        } else {
            footerMarkup = `<div class="zero-quiz-next"><p>${quizEscape(isVi ? "Chọn đủ 5 câu ở lượt này để mở bước tiếp theo." : "Select answers for all five questions in this round to unlock the next step.")}</p></div>`;
        }
    } else {
        footerMarkup = `<div class="zero-quiz-next"><p>${quizEscape(isVi ? "Chỉ cần chọn đáp án cho đủ 5 câu. Đúng hay sai không ảnh hưởng đến việc chuyển bước." : "Simply select an answer for all five questions. Correctness does not affect progression.")}</p></div>`;
    }

    const overallStats = getQuizStats();
    const scoreSummary = `
        <div class="zero-quiz-scorebar">
            <div><strong>${overallStats.correct}/${overallStats.answered}</strong><span>${quizEscape(isVi ? "CÂU ĐÚNG / ĐÃ TRẢ LỜI" : "CORRECT / ANSWERED")}</span></div>
            <div class="zero-quiz-score-track"><span style="width:${overallStats.accuracy}%"></span></div>
            <div><strong>${overallStats.earnedPoints}/${overallStats.possiblePoints}</strong><span>${quizEscape(isVi ? "ĐIỂM" : "POINTS")}</span></div>
        </div>`;

    container.innerHTML = `
        <div class="zero-quiz-summary">
            <span>${quizEscape(activeQuizType === "deduction" ? labels.deduction : labels.secondBatch)}</span>
            <span>${quizEscape(isVi ? "ĐÃ CHỌN" : "ANSWERED")}: ${checkedCount}/${questions.length}</span>
        </div>
        ${scoreSummary}
        ${questionMarkup}
        ${footerMarkup}
    `;

    container.querySelectorAll("[data-quiz-question]").forEach(card => {
        const qid = card.dataset.quizQuestion;
        const key = `${activeQuizType}:${qid}`;
        card.querySelectorAll('input[type="radio"]').forEach(input => {
            input.addEventListener("change", () => {
                quizSession[key] = { ...(quizSession[key] || {}), selected: input.value };
                persistQuizSession();
                updateInvestigationProgress();
                if (isQuizComplete()) {
                    // The final available answer immediately opens culprit selection, regardless of correctness.
                    openInvestigationSection("culprit");
                    const mainContent = $(".main-content");
                    if (mainContent) mainContent.scrollTo({ top: 0, behavior: "smooth" });
                    window.scrollTo({ top: 0, behavior: "smooth" });
                } else {
                    renderQuiz();
                }
            });
        });
        card.querySelector("[data-quiz-hint]")?.addEventListener("click", () => {
            quizSession[key] = { ...(quizSession[key] || {}), showHint: !quizSession[key]?.showHint };
            persistQuizSession();
            renderQuiz();
        });
    });

    container.querySelector("[data-next-quiz-batch]")?.addEventListener("click", () => {
        activeQuizType = "report";
        localStorage.setItem(QUIZ_BATCH_KEY, activeQuizType);
        renderQuiz();
    });

    container.querySelector("[data-open-culprit]")?.addEventListener("click", () => {
        if (!isQuizComplete()) return;
        openInvestigationSection("culprit");
        const mainContent = $(".main-content");
        if (mainContent) mainContent.scrollTo({ top: 0, behavior: "smooth" });
        window.scrollTo({ top: 0, behavior: "smooth" });
    });
}


// -----------------------------------------------------
// CULPRIT SELECTION — single person or a supported group
// -----------------------------------------------------

function getCulpritStorageKey() {
    return `zeroFile.culprit.${currentCaseId}`;
}

function getSavedCulpritSelection() {
    try {
        const value = JSON.parse(localStorage.getItem(getCulpritStorageKey()) || "null");
        return value && typeof value === "object" ? value : null;
    } catch (error) {
        console.warn("Unable to restore culprit selection:", error);
        return null;
    }
}

function saveCulpritSelection(value) {
    localStorage.setItem(getCulpritStorageKey(), JSON.stringify(value));
}

function showCulpritView() {
    hideAllInvestigationViews();
    const view = $("#culprit-view");
    if (!view) return;
    view.hidden = false;
    setAdvancedLanguage();
    renderCulpritSelection();
}

function injectCulpritStyles() {
    if ($("#zero-culprit-styles")) return;
    const style = document.createElement("style");
    style.id = "zero-culprit-styles";
    style.textContent = `
      .zero-culprit-panel{display:grid;grid-template-columns:minmax(0,1fr);gap:18px}
      .zero-culprit-question{color:#e8e1d2;font-size:17px;line-height:1.6;margin:0 0 16px}
      .zero-culprit-hint{color:#9ba6a3;font-size:13px;line-height:1.7;margin:0 0 18px}
      .zero-culprit-options{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px}
      .zero-culprit-option{display:flex;align-items:flex-start;gap:12px;padding:15px;background:#172326;border:1px solid rgba(200,167,122,.24);color:#e8e1d2;cursor:pointer;line-height:1.5}
      .zero-culprit-option:has(input:checked){border-color:#c8a77a;background:rgba(200,167,122,.09)}
      .zero-culprit-option input{margin-top:4px;accent-color:#c8a77a}
      .zero-culprit-actions{display:flex;gap:10px;flex-wrap:wrap;margin-top:18px}
      .zero-culprit-actions button{border:1px solid rgba(200,167,122,.4);padding:12px 18px;background:transparent;color:#e8e1d2;cursor:pointer;font:600 11px 'Roboto Mono',monospace;letter-spacing:.7px}
      .zero-culprit-actions button.primary{background:#c8a77a;color:#172326;border-color:#c8a77a}
      .zero-culprit-actions button:disabled{opacity:.45;cursor:not-allowed}
      .zero-culprit-result{margin-top:20px;padding:18px;border:1px solid rgba(200,167,122,.28);background:rgba(200,167,122,.06);color:#e8e1d2;line-height:1.7}
      .zero-culprit-result.success{border-color:rgba(110,170,130,.65)}
      .zero-culprit-result.failure{border-color:rgba(197,107,112,.65)}
      .zero-culprit-result h3{margin:0 0 8px;font-size:15px}
      .zero-culprit-explanation{margin-top:12px;color:#c6cfcb;font-size:13px}
      .zero-quiz-next{margin-top:20px;padding:18px;background:rgba(200,167,122,.06);border:1px solid rgba(200,167,122,.2);color:#b9c2be;line-height:1.6}
      .zero-quiz-next p{margin:0 0 12px}
      @media(max-width:620px){.zero-culprit-options{grid-template-columns:1fr}}
    `;
    document.head.appendChild(style);
}

function renderCulpritSelection() {
    const container = $("#culprit-workspace");
    const count = $("#culprit-view .zero-advanced-count");
    if (!container || !currentCase) return;

    injectCulpritStyles();
    const config = currentCase.culpritSelection;
    if (!config || !Array.isArray(config.suspects) || !config.suspects.length) {
        container.innerHTML = `<div class="zero-quiz-empty">${quizEscape(currentLanguage === "vi" ? "Hồ sơ này chưa có dữ liệu xác định người chịu trách nhiệm." : "This case has no culprit-selection data yet.")}</div>`;
        if (count) count.textContent = currentLanguage === "vi" ? "CHƯA CÓ ĐÁP ÁN" : "NO SOLUTION";
        return;
    }

    const correctIds = Array.isArray(config.correctCharacterIds)
        ? config.correctCharacterIds.map(String).sort()
        : (config.correctCharacterId ? [String(config.correctCharacterId)] : []);
    const multiple = config.selectionMode === "multiple" || correctIds.length > 1;
    let saved = getSavedCulpritSelection();
    const submitted = Boolean(saved?.submitted);
    const selectedIds = Array.isArray(saved?.selectedIds) ? saved.selectedIds.map(String) : [];
    const isCorrect = submitted && saved.correct === true;
    const isVi = currentLanguage === "vi";

    if (count) count.textContent = submitted
        ? (isCorrect ? (isVi ? "ĐÃ GIẢI QUYẾT" : "SOLVED") : (isVi ? "CẦN XEM LẠI" : "REVIEW NEEDED"))
        : (multiple ? (isVi ? "CHỌN NHIỀU NGƯỜI" : "SELECT MULTIPLE") : (isVi ? "CHỌN MỘT NGƯỜI" : "SELECT ONE"));

    const question = quizText(config.question) || (isVi ? "Ai chịu trách nhiệm chính?" : "Who is primarily responsible?");
    const options = config.suspects.map(suspect => {
        const id = String(suspect.characterId || "");
        const character = (currentCase.characters || []).find(item => item.id === id);
        const name = quizText(suspect.name) || quizText(character?.name) || id;
        const role = quizText(character?.role);
        return { id, name, role };
    });

    const optionMarkup = options.map(option => `
      <label class="zero-culprit-option">
        <input type="${multiple ? "checkbox" : "radio"}" name="zero-culprit-choice" value="${quizEscape(option.id)}" ${selectedIds.includes(option.id) ? "checked" : ""} ${submitted ? "disabled" : ""}>
        <span><strong>${quizEscape(option.name)}</strong>${option.role ? `<small style="display:block;color:#9ba6a3;margin-top:4px">${quizEscape(option.role)}</small>` : ""}</span>
      </label>
    `).join("");

    const result = submitted ? `
      <div class="zero-culprit-result ${isCorrect ? "success" : "failure"}" role="status" aria-live="polite">
        <h3>${quizEscape(isCorrect ? quizText(config.successTitle) : quizText(config.failureTitle))}</h3>
        <p>${quizEscape(isCorrect ? quizText(config.successMessage) : quizText(config.failureMessage))}</p>
        ${isCorrect && currentCase.solution?.explanation ? `<div class="zero-culprit-explanation"><strong>${quizEscape(isVi ? "LỜI GIẢI / CĂN CỨ" : "SOLUTION / EVIDENCE")}</strong><p>${quizEscape(quizText(currentCase.solution.explanation))}</p>${currentCase.solution.limitations ? `<p><strong>${quizEscape(isVi ? "GIỚI HẠN KẾT LUẬN" : "LIMITS OF THE FINDING")}</strong><br>${quizEscape(quizText(currentCase.solution.limitations))}</p>` : ""}</div>` : ""}
      </div>
    ` : "";

    container.innerHTML = `
      <div class="zero-culprit-panel">
        <div class="zero-card">
          <h3>${quizEscape(isVi ? "KẾT LUẬN ĐIỀU TRA" : "INVESTIGATION CONCLUSION")}</h3>
          <p class="zero-culprit-question">${quizEscape(question)}</p>
          <p class="zero-culprit-hint">${quizEscape(isVi ? (multiple ? "Chọn tất cả những người có hành động được chứng cứ xác nhận. Chỉ chọn đúng nhóm khi các thành viên đều có căn cứ riêng." : "Chọn một người có hành động được chứng cứ xác nhận. Phân biệt trách nhiệm thực tế với suy đoán về động cơ.") : (multiple ? "Select every person whose actions are supported by evidence. Select the full group only when each member has independent support." : "Select the person whose actions are supported by evidence. Distinguish documented responsibility from assumptions about motive."))}</p>
          <div class="zero-culprit-options">${optionMarkup}</div>
          ${!submitted ? `<div class="zero-culprit-actions"><button type="button" class="primary" data-culprit-submit>${quizEscape(isVi ? "XÁC NHẬN KẾT LUẬN" : "CONFIRM CONCLUSION")}</button><button type="button" data-back-quiz>${quizEscape(isVi ? "QUAY LẠI TRẮC NGHIỆM" : "BACK TO QUIZ")}</button></div>` : ""}
        </div>
        ${result}
      </div>
    `;

    container.querySelector("[data-back-quiz]")?.addEventListener("click", () => openInvestigationSection("quiz"));
    container.querySelector("[data-culprit-submit]")?.addEventListener("click", () => {
        if (challengeExpired) {
            showToast(isVi ? "Đã hết thời gian thử thách. Kết luận không được ghi nhận." : "Challenge time has expired. The conclusion was not submitted.", "error");
            return;
        }
        if (!isQuizComplete()) {
            showToast(isVi ? "Hãy hoàn thành toàn bộ câu hỏi trước." : "Complete the full quiz first.", "error");
            return;
        }
        const selected = [...container.querySelectorAll('input[name="zero-culprit-choice"]:checked')].map(input => input.value).sort();
        if (!selected.length) {
            showToast(isVi ? "Hãy chọn ít nhất một người." : "Select at least one person.", "error");
            return;
        }
        const confirmMessage = isVi
            ? "Xác nhận lựa chọn hung thủ? Kết quả sẽ được lưu và bạn sẽ trở về KHO HỒ SƠ."
            : "Confirm your culprit selection? The result will be saved and you will return to the CASE ARCHIVE.";
        let requireConfirmation = true;
        try {
            const preferences = JSON.parse(localStorage.getItem("zeroFile.settings") || "{}");
            requireConfirmation = preferences.confirmReport !== false;
        } catch (_) {}
        if (requireConfirmation && !window.confirm(confirmMessage)) return;

        const correct = selected.length === correctIds.length && selected.every((id,index) => id === correctIds[index]);
        const quizStats = getQuizStats();
        const branch = correct && quizStats.accuracy >= 80
            ? "perfect"
            : (correct || quizStats.accuracy >= 60 ? "partial" : "unresolved");
        const endingRecord = {
            caseId: currentCaseId,
            branch,
            culpritCorrect: correct,
            selectedIds: selected,
            correctIds,
            quizAccuracy: quizStats.accuracy,
            quizCorrect: quizStats.correct,
            quizAnswered: quizStats.answered,
            quizTotal: quizStats.total,
            earnedPoints: quizStats.earnedPoints,
            possiblePoints: quizStats.possiblePoints,
            submittedAt: new Date().toISOString()
        };
        saveCulpritSelection({ selectedIds: selected, submitted: true, correct, submittedAt: endingRecord.submittedAt });
        try {
            localStorage.setItem(`zeroFile.ending.${currentCaseId}`, JSON.stringify(endingRecord));
        } catch (error) {
            console.warn("Unable to persist conclusion branch:", error);
        }
        document.dispatchEvent(new CustomEvent("zero-file-case-ended", { detail: endingRecord }));

        try {
            const key = "zeroFile.completedCases";
            const completed = JSON.parse(localStorage.getItem(key) || "[]");
            if (!Array.isArray(completed)) throw new Error("Invalid completed case list");
            if (!completed.includes(currentCaseId)) completed.push(currentCaseId);
            localStorage.setItem(key, JSON.stringify(completed));
        } catch (error) {
            console.warn("Unable to update completed case list:", error);
        }

        updateLog(correct ? (isVi ? "Đã xác định đúng người chịu trách nhiệm trong hồ sơ." : "Correctly identified the responsible party.") : (isVi ? "Đã xác nhận lựa chọn; kết quả chưa khớp với chứng cứ." : "Culprit selection confirmed; the result did not match the evidence."));
        window.location.href = `cases.html?result=${correct ? "solved" : "unsolved"}&case=${encodeURIComponent(currentCaseId)}&ending=${branch}`;
    });
}


// -----------------------------------------------------

// -----------------------------------------------------
// REPLAY RESET — clear only this case's playthrough data
// Keep completed-case records and all global player settings.
// -----------------------------------------------------
async function resetCaseProgressForReplay() {
    if (params.get("mode") !== "replay") return;

    let completed = [];
    try {
        const parsed = JSON.parse(localStorage.getItem("zeroFile.completedCases") || "[]");
        completed = Array.isArray(parsed) ? parsed : [];
    } catch {
        completed = [];
    }

    if (!completed.includes(currentCaseId)) return;

    const matchesCurrentCase = key =>
        key === `zeroFile.logs.${currentCaseId}` ||
        key === `zeroFile.report.${currentCaseId}` ||
        key === `zeroFile.culprit.${currentCaseId}` ||
        key.startsWith(`zeroFile.${currentCaseId}.`) ||
        key.endsWith(`.${currentCaseId}`) ||
        key.includes(`.${currentCaseId}.`);

    const keys = [];
    for (let index = 0; index < localStorage.length; index++) {
        const key = localStorage.key(index);
        if (key && matchesCurrentCase(key)) keys.push(key);
    }

    // Remove matching IndexedDB records too, when the resilient storage layer is available.
    try {
        if (window.ZeroFileStorage) {
            await window.ZeroFileStorage.ready;
            const records = await window.ZeroFileStorage.getAll();
            const storedKeys = records.filter(record => matchesCurrentCase(record.id)).map(record => record.id);
            for (const key of storedKeys) await window.ZeroFileStorage.remove(key);
        }
    } catch (error) {
        console.warn("Replay reset: IndexedDB cleanup was unavailable; local progress will still be cleared.", error);
    }

    keys.forEach(key => localStorage.removeItem(key));
    sessionStorage.removeItem(`zeroFile.challenge.${currentCaseId}.startedAt`);
    console.info(`THE ZERO FILE: Fresh replay initialized for ${currentCaseId}.`);
}

// 8. APPLICATION INITIALIZATION
// -----------------------------------------------------


function initChallengeMode() {
    if (params.get("mode") !== "challenge") return;
    const durationMinutes = Math.max(5, Number(currentCase?.estimatedMinutes) || 20);
    const storageKey = `zeroFile.challenge.${currentCaseId}.startedAt`;
    let startedAt = Number(sessionStorage.getItem(storageKey));
    if (!Number.isFinite(startedAt) || startedAt <= 0) {
        startedAt = Date.now();
        sessionStorage.setItem(storageKey, String(startedAt));
    }
    const deadline = startedAt + durationMinutes * 60 * 1000;
    const banner = document.createElement("div");
    banner.id = "zero-challenge-timer";
    banner.setAttribute("role", "status");
    banner.style.cssText = "position:fixed;top:76px;right:18px;z-index:9998;padding:10px 15px;background:#182629;border:1px solid #c8a77a;color:#e8e1d2;font:12px monospace;box-shadow:0 8px 24px #0008";
    banner.innerHTML = `<span>${currentLanguage === "vi" ? "THỬ THÁCH · THỜI GIAN CÒN LẠI" : "CHALLENGE · TIME LEFT"}</span> <strong id="zero-challenge-countdown">--:--</strong>`;
    document.body.appendChild(banner);
    const countdown = banner.querySelector("#zero-challenge-countdown");
    let timerId = null;
    const tick = () => {
        const remaining = Math.max(0, deadline - Date.now());
        const totalSeconds = Math.ceil(remaining / 1000);
        const minutes = String(Math.floor(totalSeconds / 60)).padStart(2, "0");
        const seconds = String(totalSeconds % 60).padStart(2, "0");
        countdown.textContent = `${minutes}:${seconds}`;
        if (remaining <= 0) {
            challengeExpired = true;
            banner.style.borderColor = "#c52f39";
            banner.innerHTML = currentLanguage === "vi"
                ? "ĐÃ HẾT THỜI GIAN THỬ THÁCH · KHÔNG THỂ NỘP KẾT LUẬN"
                : "CHALLENGE TIME EXPIRED · CONCLUSION SUBMISSION DISABLED";
            window.clearInterval(timerId);
            showToast(currentLanguage === "vi" ? "Đã hết thời gian thử thách. Bạn có thể quay về kho hồ sơ." : "Challenge time has expired. You can return to the case archive.", "error");
        }
    };
    tick();
    timerId = window.setInterval(tick, 1000);
    window.addEventListener("beforeunload", () => window.clearInterval(timerId), { once: true });
}


async function initApplication() {
    initContinueButton();
    try {
        await resetCaseProgressForReplay();
        createAdvancedViews();
        injectAdvancedStyles();
        injectQuizStyles();
        injectCulpritStyles();


        applyTranslations();
        const languageToggle = $("#language-toggle");
        if (languageToggle) {
            languageToggle.textContent = currentLanguage === "vi" ? "VI / EN" : "EN / VI";
            languageToggle.addEventListener("click", () => {
                const nextLanguage = currentLanguage === "vi" ? "en" : "vi";
                const activeSection = currentInvestigationSection || "overview";
                const mainContent = $(".main-content");
                const previousScrollTop = mainContent?.scrollTop || 0;
                const preservedFields = [...document.querySelectorAll(".main-content input, .main-content textarea, .main-content select")].map(field => ({
                    id: field.id,
                    name: field.name,
                    type: field.type,
                    value: field.value,
                    checked: field.checked
                }));

                currentLanguage = nextLanguage;
                localStorage.setItem("zeroFile.language", nextLanguage);
                document.documentElement.lang = nextLanguage;
                languageToggle.textContent = nextLanguage === "vi" ? "VI / EN" : "EN / VI";

                applyTranslations();
                setAdvancedLanguage();
                openInvestigationSection(activeSection);
                refreshAdvancedViews();

                requestAnimationFrame(() => {
                    preservedFields.forEach(saved => {
                        let field = saved.id ? document.getElementById(saved.id) : null;
                        if (!field && saved.name) {
                            const candidates = [...document.querySelectorAll(`.main-content [name="${CSS.escape(saved.name)}"]`)];
                            field = candidates.find(candidate => candidate.value === saved.value) || candidates[0] || null;
                        }
                        if (!field) return;
                        if (saved.type === "radio" || saved.type === "checkbox") field.checked = saved.checked;
                        else field.value = saved.value;
                        field.dispatchEvent(new Event("input", { bubbles: true }));
                        field.dispatchEvent(new Event("change", { bubbles: true }));
                    });
                    if (mainContent) mainContent.scrollTop = previousScrollTop;
                });
                document.dispatchEvent(new CustomEvent("zero-file-language-changed", { detail: { language: nextLanguage } }));
            });
        }

        initNavigation();
        initMap();
        initSettingsButton();


        await loadCaseData();


        if (!currentCase) {
            return;
        }

        initChallengeMode();
        initDocuments();
        initEvidence();


        updateCaseStatus();
        updateMapLabel();
        updateInvestigationProgress();


        showOverviewView();
        const savedSection = localStorage.getItem(`zeroFile.lastActiveSection.${currentCaseId}`);
        const coreSections = ["overview", "documents", "characters", "evidence", "timeline", "quiz", "culprit"];
        if (savedSection && coreSections.includes(savedSection) && savedSection !== "overview") {
            if (savedSection !== "culprit" || isQuizComplete()) openInvestigationSection(savedSection);
        }
        window.__zeroFileCaseReady = true;
        document.dispatchEvent(new CustomEvent("zero-file-case-ready", { detail: { caseId: currentCaseId } }));


        console.log("----------------------------------");
        console.log("THE ZERO FILE");
        console.log("INVESTIGATION SYSTEM INITIALIZED");
        console.log("Case:", currentCaseId);
        console.log("Language:", currentLanguage);
        console.log("----------------------------------");


    } catch (error) {
        console.error("APPLICATION INITIALIZATION ERROR:", error);


        showToast(
            currentLanguage === "vi"
                ? "Không thể khởi tạo hệ thống điều tra."
                : "Unable to initialize the investigation system.",
            "error"
        );
    }
}




// -----------------------------------------------------
// 9. START APPLICATION
// -----------------------------------------------------


document.addEventListener("DOMContentLoaded", () => {
    initApplication();
});




// =====================================================
// END OF THE ZERO FILE — INVESTIGATION SYSTEM
// =====================================================


})();