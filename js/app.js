/* =========================================================
   THE ZERO FILE — APPLICATION SCRIPT
   Current build: front-end prototype (no online server yet)
   ========================================================= */

(() => {
    "use strict";

    const STORAGE_KEYS = {
        language: "zeroFile.language",
        investigator: "zeroFile.investigator",
        localRooms: "zeroFile.localRooms",
        activeRoom: "zeroFile.activeRoom"
    };

    const $ = (selector, root = document) => root.querySelector(selector);
    const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

    /* ------------------------- SMALL UTILITIES ------------------------- */

    function showToast(message, type = "info") {
        let toast = $("#zf-toast");

        if (!toast) {
            toast = document.createElement("div");
            toast.id = "zf-toast";
            toast.className = "zf-toast";
            toast.setAttribute("role", "status");
            toast.setAttribute("aria-live", "polite");
            document.body.appendChild(toast);

            const style = document.createElement("style");
            style.textContent = `
                .zf-toast {
                    position: fixed;
                    right: 24px;
                    bottom: 24px;
                    z-index: 10001;
                    max-width: min(390px, calc(100vw - 32px));
                    padding: 14px 18px;
                    border: 1px solid rgba(200, 167, 122, .55);
                    border-left: 3px solid #c8a77a;
                    background: #172326;
                    color: #e8e1d2;
                    box-shadow: 0 12px 35px rgba(0, 0, 0, .35);
                    font: 12px/1.6 'DM Sans', Arial, sans-serif;
                    opacity: 0;
                    transform: translateY(12px);
                    transition: opacity .2s ease, transform .2s ease;
                    pointer-events: none;
                }
                .zf-toast.is-visible {
                    opacity: 1;
                    transform: translateY(0);
                }
                .zf-toast[data-type="error"] { border-left-color: #b83b43; }
                .zf-toast[data-type="success"] { border-left-color: #729b78; }
            `;
            document.head.appendChild(style);
        }

        toast.textContent = message;
        toast.dataset.type = type;
        toast.classList.add("is-visible");

        window.clearTimeout(showToast.timer);
        showToast.timer = window.setTimeout(() => {
            toast.classList.remove("is-visible");
        }, 3200);
    }

    function makeRoomCode() {
        const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
        let code = "";

        for (let i = 0; i < 6; i += 1) {
            code += alphabet[Math.floor(Math.random() * alphabet.length)];
        }

        return code;
    }

    function readLocalRooms() {
        try {
            const value = JSON.parse(localStorage.getItem(STORAGE_KEYS.localRooms) || "{}");
            return value && typeof value === "object" && !Array.isArray(value) ? value : {};
        } catch {
            return {};
        }
    }

    /* ------------------------- LANGUAGE ------------------------- */

    const translations = {
        vi: {
            home: "Trang chủ",
            investigation: "Điều tra",
            archive: "Kho hồ sơ",
            ranking: "Bảng xếp hạng",
            start: "BẮT ĐẦU ĐIỀU TRA",
            explore: "KHÁM PHÁ TRÒ CHƠI",
            startInvestigation: "BẮT ĐẦU ĐIỀU TRA", exploreGame: "KHÁM PHÁ TRÒ CHƠI",
            challenge: "Thử thách điều tra", replay: "Chơi lại hồ sơ", challengeDescription: "Giải quyết tình huống suy luận trong thời gian giới hạn và cân nhắc kỹ trước khi sử dụng gợi ý.", replayDescription: "Mở lại những vụ án đã hoàn thành, xem xét chứng cứ từ đầu và thử kiểm chứng những giả thuyết khác.",
            modesTitle: "Chọn cách điều tra",
            solo: "Điều tra cá nhân",
            coop: "Điều tra tổ đội",
            ranked: "Đối đầu điều tra",
            caseTitle: "Hồ sơ đang chờ bạn",
            openFile: "MỞ HỒ SƠ",
            multiplayerTitle: "Một hồ sơ.<br>Nhiều góc nhìn.",
            createRoom: "TẠO PHÒNG",
            joinRoom: "THAM GIA PHÒNG",
            rankingTitle: "Bảng xếp hạng",
            viewAll: "XEM TẤT CẢ",
            archiveTitle: "Kho lưu trữ",
            brandSubtitle:"HỒ SƠ SỐ 0", archiveDescription:"Những điều bị lãng quên vẫn để lại dấu vết.", caseDescription:"Một vụ việc mới đang chờ bạn. Thu thập chứng cứ, đối chiếu lời khai và tìm ra sự thật.", caseSubtitle:"HỒ SƠ ĐANG MỞ", caseFileLabel:"HỒ SƠ", caseUnsolved:"CHƯA GIẢI QUYẾT", characters:"NHÂN VẬT", clues:"MANH MỐI", investigator:"ĐIỀU TRA VIÊN", investigatorColumn:"ĐIỀU TRA VIÊN", rankColumn:"HẠNG", scoreColumn:"ĐIỂM", solvedColumn:"HỒ SƠ ĐÃ GIẢI", heroEyebrow:"CỤC HỒ SƠ ĐẶC BIỆT · ASTER CITY", heroDescription:"Mỗi bí mật đều để lại dấu vết. Nhiệm vụ của bạn là kết nối chúng.", metaOpenCases:"HỒ SƠ ĐANG MỞ", metaGameModes:"CHẾ ĐỘ CHƠI", metaLanguages:"NGÔN NGỮ", modesHeading:"Chọn cách điều tra", currentCaseHeading:"Hồ sơ đang chờ bạn", multiplayerHeading:"ĐIỀU TRA TỔ ĐỘI", multiplayerDescription:"Tạo phòng riêng và phối hợp cùng những điều tra viên khác.", coopTitle:"Điều tra tổ đội", coopDescription:"Kết hợp manh mối và chia sẻ phát hiện cùng đồng đội.", rankedTitle:"Đối đầu điều tra", rankedDescription:"So tài khả năng suy luận qua các thử thách.", soloTitle:"Điều tra cá nhân", soloDescription:"Tự mình khám phá từng hồ sơ.", learnMore:"TÌM HIỂU", viewRanking:"BẢNG XẾP HẠNG", rankingHeading:"Bảng xếp hạng", rankingNotice:"Dữ liệu xếp hạng hiện là bản xem trước.", roomNotice:"Chế độ xem trước: phòng được tạo trên thiết bị này, chưa kết nối trực tuyến.", navHome:"TRANG CHỦ", navInvestigation:"ĐIỀU TRA", navArchive:"KHO HỒ SƠ", navRanking:"XẾP HẠNG"
        },
        en: {
            home: "Home",
            investigation: "Investigation",
            archive: "Case Archive",
            ranking: "Leaderboard",
            start: "START INVESTIGATION",
            explore: "DISCOVER THE GAME",
            startInvestigation: "START INVESTIGATION", exploreGame: "DISCOVER THE GAME",
            challenge: "Investigation Challenge", replay: "Replay Case", challengeDescription: "Solve deduction scenarios under a time limit and use hints carefully.", replayDescription: "Reopen completed cases, review the evidence from the beginning, and test alternative hypotheses.",
            modesTitle: "Choose your investigation",
            solo: "Solo Investigation",
            coop: "Team Investigation",
            ranked: "Competitive Mode",
            caseTitle: "A case is waiting for you",
            openFile: "OPEN CASE FILE",
            multiplayerTitle: "One case.<br>Many perspectives.",
            createRoom: "CREATE ROOM",
            joinRoom: "JOIN ROOM",
            rankingTitle: "Leaderboard",
            viewAll: "VIEW ALL",
            archiveTitle: "The Archive",
            brandSubtitle:"CASE FILE NO. 0", archiveDescription:"Forgotten things still leave traces.", caseDescription:"A new investigation is waiting. Gather evidence, compare statements, and uncover the truth.", caseSubtitle:"CURRENT CASE", caseFileLabel:"CASE FILE", caseUnsolved:"UNRESOLVED", characters:"CHARACTERS", clues:"CLUES", investigator:"INVESTIGATOR", investigatorColumn:"INVESTIGATOR", rankColumn:"RANK", scoreColumn:"SCORE", solvedColumn:"CASES SOLVED", heroEyebrow:"SPECIAL INVESTIGATION BUREAU · ASTER CITY", heroDescription:"Every secret leaves a trace. Your task is to connect them.", metaOpenCases:"OPEN CASES", metaGameModes:"GAME MODES", metaLanguages:"LANGUAGES", modesHeading:"Choose your investigation", currentCaseHeading:"A case is waiting for you", multiplayerHeading:"TEAM INVESTIGATION", multiplayerDescription:"Create a private room and work with other investigators.", coopTitle:"Team Investigation", coopDescription:"Combine clues and share discoveries with your team.", rankedTitle:"Competitive Investigation", rankedDescription:"Test your deduction skills through challenges.", soloTitle:"Solo Investigation", soloDescription:"Explore each case on your own.", learnMore:"LEARN MORE", viewRanking:"LEADERBOARD", rankingHeading:"Leaderboard", rankingNotice:"Leaderboard data is currently a preview.", roomNotice:"Preview mode: rooms are created on this device and are not connected online.", navHome:"HOME", navInvestigation:"INVESTIGATION", navArchive:"CASE ARCHIVE", navRanking:"RANKING"
        }
    };

    function setLanguage(language) {
        const lang = language === "en" ? "en" : "vi";
        document.documentElement.lang = lang;
        localStorage.setItem(STORAGE_KEYS.language, lang);

        const languageButton = $(".language-button");
        if (languageButton) {
            languageButton.innerHTML = `${lang.toUpperCase()} <span aria-hidden="true">⌄</span>`;
            languageButton.setAttribute(
                "aria-label",
                lang === "vi" ? "Switch language to English" : "Chuyển ngôn ngữ sang tiếng Việt"
            );
        }

        const words = translations[lang];
        document.querySelectorAll("[data-i18n]").forEach(element => {
            const key = element.getAttribute("data-i18n");
            if (Object.prototype.hasOwnProperty.call(words, key)) element.textContent = words[key];
        });
        document.querySelectorAll("[data-i18n-html]").forEach(element => {
            const key = element.getAttribute("data-i18n-html");
            if (Object.prototype.hasOwnProperty.call(words, key)) element.innerHTML = words[key];
        });

        const navLinks = $$(".main-nav .nav-link");
        [words.home, words.investigation, words.archive, words.ranking].forEach((label, index) => {
            if (navLinks[index]) navLinks[index].textContent = label;
        });

        const heroButtons = $$(".hero-actions .button");
        if (heroButtons[0]) heroButtons[0].innerHTML = `${words.start} <span>→</span>`;
        if (heroButtons[1]) heroButtons[1].textContent = words.explore;

        const sectionTitles = $$(".section-heading h2");
        if (sectionTitles[0]) sectionTitles[0].textContent = words.modesTitle;
        if (sectionTitles[1]) sectionTitles[1].textContent = words.caseTitle;
        if (sectionTitles[2]) sectionTitles[2].textContent = words.multiplayerHeading;
        if (sectionTitles[3]) sectionTitles[3].textContent = words.rankingTitle;

        const modeTitles = $$(".mode-card h3");
        [words.solo, words.coop, words.ranked, words.challenge, words.replay].forEach((label, index) => {
            if (modeTitles[index] && label) modeTitles[index].textContent = label;
        });
        const modeDescriptions = $$(".mode-card p");
        if (modeDescriptions[3]) modeDescriptions[3].textContent = words.challengeDescription;
        if (modeDescriptions[4]) modeDescriptions[4].textContent = words.replayDescription;
        const modeLinks = $$(".mode-card .text-link");
        // The first three links contain [data-i18n] spans. Their labels are
        // already translated above; rewriting their parent text duplicated them.
        if (modeLinks[3]) modeLinks[3].childNodes[0].textContent = lang === "vi" ? "KHÁM PHÁ " : "EXPLORE ";
        if (modeLinks[4]) modeLinks[4].childNodes[0].textContent = lang === "vi" ? "KHO HỒ SƠ " : "CASE ARCHIVE ";

        const caseButton = $(".case-copy .button");
        if (caseButton) caseButton.innerHTML = `${words.openFile} <span>→</span>`;

        const roomButtons = $$(".room-actions button");
        if (roomButtons[0]) roomButtons[0].textContent = words.createRoom;
        if (roomButtons[1]) roomButtons[1].textContent = words.joinRoom;

        const rankingLink = $(".ranking-section .section-heading .text-link");
        if (rankingLink) rankingLink.innerHTML = `${words.viewAll} <span>↗</span>`;

        const archiveHeading = $(".archive-card h2");
        if (archiveHeading) {
            archiveHeading.innerHTML = lang === "vi"
                ? 'Kho lưu trữ<br><span>những điều bị lãng quên.</span>'
                : 'The Archive<br><span>of forgotten things.</span>';
        }

        document.dispatchEvent(new CustomEvent("zero-file-language-changed", { detail: { language: lang } }));
        showToast(
            lang === "vi" ? "Đã chuyển giao diện sang Tiếng Việt." : "Interface language set to English.",
            "success"
        );
    }

    window.zeroFileSetLanguage = setLanguage;

    function initLanguage() {
        const savedLanguage = localStorage.getItem(STORAGE_KEYS.language) || "vi";
        setLanguage(savedLanguage);

        $(".language-button")?.addEventListener("click", () => {
            const current = document.documentElement.lang || "vi";
            setLanguage(current === "vi" ? "en" : "vi");
        });
    }

    /* ------------------------- MULTIPLAYER DIALOG ------------------------- */

    function closeDialog() {
        const dialog = $("#zf-dialog");
        if (dialog) dialog.remove();
    }

    function openRoomDialog(mode) {
        closeDialog();

        const isCreate = mode === "create";
        const overlay = document.createElement("div");
        overlay.id = "zf-dialog";
        overlay.className = "zf-dialog-overlay";
        overlay.innerHTML = `
            <section class="zf-dialog" role="dialog" aria-modal="true"
                     aria-labelledby="zf-dialog-title">
                <button class="zf-dialog-close" type="button" aria-label="Close dialog">×</button>
                <p class="zf-dialog-kicker">SPECIAL INVESTIGATION BUREAU</p>
                <h2 id="zf-dialog-title">${isCreate ? "Create an investigation room" : "Join an investigation room"}</h2>
                <p class="zf-dialog-description">
                    ${isCreate
                        ? "Set up a private room for your investigation team."
                        : "Enter the six-character room code shared by your team."}
                </p>
                ${isCreate
                    ? `<label class="zf-field-label" for="zf-player-name">Investigator name</label>
                       <input class="zf-field" id="zf-player-name" maxlength="20"
                              placeholder="Enter your display name" autocomplete="nickname">
                       <div class="zf-room-result" id="zf-room-result" hidden></div>
                       <button class="zf-dialog-action" id="zf-create-confirm" type="button">GENERATE ROOM CODE</button>`
                    : `<label class="zf-field-label" for="zf-room-code">Room code</label>
                       <input class="zf-field zf-code-input" id="zf-room-code" maxlength="6"
                              placeholder="ABC123" autocomplete="off">
                       <button class="zf-dialog-action" id="zf-join-confirm" type="button">JOIN ROOM</button>`}
                <p class="zf-dialog-footnote">
                    Prototype preview: room codes are generated locally. Online multiplayer
                    requires a connected server.
                </p>
            </section>
        `;

        if (document.documentElement.lang === "vi") {
            $("#zf-dialog-title", overlay).textContent = isCreate ? "Tạo phòng điều tra" : "Tham gia phòng điều tra";
            $(".zf-dialog-description", overlay).textContent = isCreate ? "Thiết lập phòng riêng cho nhóm điều tra của bạn." : "Nhập mã phòng gồm sáu ký tự do nhóm chia sẻ.";
            $(".zf-field-label", overlay).textContent = isCreate ? "Tên điều tra viên" : "Mã phòng";
            $(".zf-dialog-footnote", overlay).textContent = "Chế độ xem trước: mã phòng được tạo cục bộ trên thiết bị này. Muốn chơi trực tuyến cần kết nối máy chủ.";
            if (isCreate) { $("#zf-player-name", overlay).placeholder = "Nhập tên hiển thị"; $("#zf-create-confirm", overlay).textContent = "TẠO MÃ PHÒNG"; }
            else { $("#zf-room-code", overlay).placeholder = "ABC123"; $("#zf-join-confirm", overlay).textContent = "THAM GIA PHÒNG"; }
            $(".zf-dialog-close", overlay).setAttribute("aria-label", "Đóng hộp thoại");
        }

        const style = document.createElement("style");
        style.id = "zf-dialog-style";
        style.textContent = `
            .zf-dialog-overlay {
                position: fixed; inset: 0; z-index: 10000;
                display: grid; place-items: center; padding: 18px;
                background: rgba(5, 10, 11, .82); backdrop-filter: blur(7px);
            }
            .zf-dialog {
                position: relative; width: min(100%, 460px); padding: 34px;
                border: 1px solid rgba(200, 167, 122, .35);
                background: #172326; box-shadow: 0 25px 80px rgba(0,0,0,.5);
            }
            .zf-dialog-close {
                position: absolute; top: 12px; right: 17px; border: 0;
                background: transparent; color: #c8c0b1; cursor: pointer; font-size: 27px;
            }
            .zf-dialog-kicker {
                color: #c8a77a; font: 9px 'DM Mono', monospace; letter-spacing: .14em;
            }
            .zf-dialog h2 {
                margin-top: 13px; color: #e8e1d2;
                font: 500 29px/1.2 'Playfair Display', Georgia, serif;
            }
            .zf-dialog-description, .zf-dialog-footnote {
                color: #9ba7a3; font-size: 12px; line-height: 1.7;
            }
            .zf-dialog-description { margin: 12px 0 24px; }
            .zf-field-label {
                display: block; margin-bottom: 8px; color: #c8a77a;
                font: 9px 'DM Mono', monospace; letter-spacing: .1em; text-transform: uppercase;
            }
            .zf-field {
                width: 100%; min-height: 46px; padding: 0 13px;
                border: 1px solid rgba(200,192,177,.25); border-radius: 0;
                outline: none; background: #10191b; color: #e8e1d2; font: 13px 'DM Sans', sans-serif;
            }
            .zf-field:focus { border-color: #367ba0; }
            .zf-code-input { font: 18px 'DM Mono', monospace; letter-spacing: .22em; text-transform: uppercase; }
            .zf-dialog-action {
                width: 100%; min-height: 47px; margin-top: 16px; border: 1px solid #b83b43;
                background: #b83b43; color: #fff5ed; cursor: pointer;
                font: 10px 'DM Mono', monospace; letter-spacing: .1em;
            }
            .zf-dialog-action:hover { background: #a9323a; }
            .zf-dialog-footnote { margin-top: 17px; font-size: 10px; }
            .zf-room-result {
                margin-top: 17px; padding: 15px; border: 1px dashed rgba(114,155,120,.6);
                background: rgba(114,155,120,.07); color: #e8e1d2; text-align: center;
            }
            .zf-room-result strong {
                display: block; margin: 7px 0; color: #c8a77a;
                font: 24px 'DM Mono', monospace; letter-spacing: .2em;
            }
            .zf-copy-code {
                padding: 7px 12px; border: 1px solid rgba(200,167,122,.4);
                background: transparent; color: #e8e1d2; cursor: pointer;
                font: 9px 'DM Mono', monospace;
            }
        `;
        if (!$("#zf-dialog-style")) document.head.appendChild(style);
        document.body.appendChild(overlay);

        $(".zf-dialog-close", overlay).addEventListener("click", closeDialog);
        overlay.addEventListener("click", (event) => {
            if (event.target === overlay) closeDialog();
        });

        if (isCreate) {
            const nameInput = $("#zf-player-name", overlay);
            const savedName = localStorage.getItem(STORAGE_KEYS.investigator) || "";
            nameInput.value = savedName;

            $("#zf-create-confirm", overlay).addEventListener("click", () => {
                const playerName = nameInput.value.trim();

                if (!playerName) {
                    showToast(document.documentElement.lang === "vi" ? "Hãy nhập tên điều tra viên trước." : "Please enter an investigator name first.", "error");
                    nameInput.focus();
                    return;
                }

                localStorage.setItem(STORAGE_KEYS.investigator, playerName);
                const localRooms = readLocalRooms();
                let code = makeRoomCode();
                while (localRooms[code]) code = makeRoomCode();

                const room = {
                    code,
                    name: playerName,
                    caseId: "case_001",
                    createdAt: new Date().toISOString(),
                    members: [playerName]
                };
                localRooms[code] = room;
                localStorage.setItem(STORAGE_KEYS.localRooms, JSON.stringify(localRooms));
                localStorage.setItem(STORAGE_KEYS.activeRoom, JSON.stringify({
                    code,
                    caseId: room.caseId,
                    role: "host",
                    name: playerName
                }));
                window.dispatchEvent(new CustomEvent("zero-file-room-created", { detail: room }));

                const result = $("#zf-room-result", overlay);
                result.hidden = false;
                result.innerHTML = `
                    <span style="font:9px 'DM Mono',monospace;color:#9ba7a3;">${document.documentElement.lang === "vi" ? "MÃ PHÒNG XEM THỬ" : "YOUR DEMO ROOM CODE"}</span>
                    <strong>${code}</strong>
                    <button class="zf-copy-code" type="button">${document.documentElement.lang === "vi" ? "SAO CHÉP MÃ" : "COPY CODE"}</button>
                `;

                $(".zf-copy-code", result).addEventListener("click", async () => {
                    try {
                        await navigator.clipboard.writeText(code);
                        showToast(document.documentElement.lang === "vi" ? "Đã sao chép mã phòng." : "Room code copied.", "success");
                    } catch {
                        showToast(`Your room code is ${code}`, "success");
                    }
                });

                $("#zf-create-confirm", overlay).textContent = document.documentElement.lang === "vi" ? "ĐÃ TẠO MÃ PHÒNG" : "ROOM CODE GENERATED";
                showToast(document.documentElement.lang === "vi"
                    ? "Đã tạo phòng và lưu trên thiết bị này. Chia sẻ mã để thử tham gia trên cùng trình duyệt."
                    : "Room created and saved on this device. Use this browser to test joining.", "success");
                renderRoomLobby(overlay, room, "host");
            });
        } else {
            const codeInput = $("#zf-room-code", overlay);
            codeInput.addEventListener("input", () => {
                codeInput.value = codeInput.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6);
            });

            $("#zf-join-confirm", overlay).addEventListener("click", () => {
                const code = codeInput.value.trim();

                if (code.length !== 6) {
                    showToast(document.documentElement.lang === "vi" ? "Mã phòng phải có đúng 6 ký tự." : "A room code must contain 6 characters.", "error");
                    codeInput.focus();
                    return;
                }

                const localRooms = readLocalRooms();
                const room = localRooms[code];

                if (!room) {
                    showToast(document.documentElement.lang === "vi"
                        ? "Không tìm thấy phòng này trên thiết bị. Chế độ xem thử chỉ nhận phòng đã tạo trong trình duyệt này; chơi qua nhiều thiết bị cần máy chủ trực tuyến."
                        : "Room not found on this device. Preview mode only recognizes rooms created in this browser; cross-device play requires an online server.", "error");
                    codeInput.focus();
                    return;
                }

                const playerName = localStorage.getItem(STORAGE_KEYS.investigator) || "Investigator";
                room.members = Array.isArray(room.members) ? room.members : [];
                if (!room.members.includes(playerName)) room.members.push(playerName);
                localRooms[code] = room;
                localStorage.setItem(STORAGE_KEYS.localRooms, JSON.stringify(localRooms));
                localStorage.setItem(STORAGE_KEYS.activeRoom, JSON.stringify({
                    code,
                    caseId: room.caseId || "case_001",
                    role: "member",
                    name: playerName
                }));
                window.dispatchEvent(new CustomEvent("zero-file-room-joined", { detail: room }));

                showToast(document.documentElement.lang === "vi"
                    ? `Đã tham gia phòng ${code}.`
                    : `Joined room ${code}.`, "success");
                renderRoomLobby(overlay, room, "member");
            });
        }

        const firstInput = $("input", overlay);
        firstInput?.focus();
    }

    function renderRoomLobby(overlay, room, role) {
        const vi = document.documentElement.lang === "vi";
        const active = JSON.parse(localStorage.getItem(STORAGE_KEYS.activeRoom) || "{}");
        const members = Array.isArray(room.members) ? room.members : [];
        overlay.innerHTML = `
            <section class="zf-dialog zf-room-lobby" role="dialog" aria-modal="true" aria-labelledby="zf-lobby-title">
                <button class="zf-dialog-close" type="button" aria-label="Close dialog">×</button>
                <p class="zf-dialog-kicker">THE ZERO FILE / CO-OP ROOM</p>
                <h2 id="zf-lobby-title">${vi ? "Phòng điều tra" : "Investigation room"}</h2>
                <p class="zf-dialog-description">${vi ? "Phòng đã sẵn sàng. Kiểm tra đội điều tra và mã phòng trước khi bắt đầu." : "Your room is ready. Review your investigation team and room code before starting."}</p>
                <div class="zf-lobby-code-label">${vi ? "MÃ PHÒNG" : "ROOM CODE"}</div>
                <div class="zf-lobby-code-row"><strong>${room.code}</strong><button class="zf-copy-code" type="button">${vi ? "SAO CHÉP" : "COPY"}</button></div>
                <div class="zf-lobby-meta"><span>${vi ? "HỒ SƠ" : "CASE FILE"}</span><strong>CASE #001 · THE SILENT ARCHIVE</strong></div>
                <div class="zf-lobby-section-title">${vi ? "THÀNH VIÊN ĐỘI" : "TEAM MEMBERS"}<span>${members.length}/4</span></div>
                <div class="zf-lobby-members">${members.map((name, i) => `<div class="zf-lobby-member"><span class="zf-lobby-avatar">${String(name || "I").charAt(0).toUpperCase()}</span><span><strong>${escapeHTML(name)}</strong><small>${i === 0 ? (vi ? "CHỦ PHÒNG" : "HOST") : (vi ? "ĐIỀU TRA VIÊN" : "INVESTIGATOR")}</small></span>${i === 0 ? '<em>HOST</em>' : ''}</div>`).join("")}</div>
                <div class="zf-lobby-status"><span></span>${vi ? "ĐANG Ở PHÒNG CHỜ · CHẾ ĐỘ XEM THỬ TRÊN THIẾT BỊ NÀY" : "IN LOBBY · LOCAL PREVIEW MODE"}</div>
                <div class="zf-lobby-actions"><button class="zf-lobby-leave" type="button">${vi ? "RỜI PHÒNG" : "LEAVE ROOM"}</button><button class="zf-lobby-start" type="button">${vi ? "BẮT ĐẦU ĐIỀU TRA" : "START INVESTIGATION"}</button></div>
                <p class="zf-dialog-footnote">${vi ? "Bản xem thử hiện lưu phòng trên trình duyệt này; người chơi ở thiết bị khác chưa thể kết nối." : "This preview stores rooms in this browser; players on other devices cannot connect yet."}</p>
            </section>`;
        overlay.querySelector('.zf-dialog-close')?.addEventListener('click', closeDialog);
        overlay.querySelector('.zf-lobby-leave')?.addEventListener('click', () => {
            localStorage.removeItem(STORAGE_KEYS.activeRoom);
            closeDialog();
        });
        overlay.querySelector('.zf-copy-code')?.addEventListener('click', async () => {
            try { await navigator.clipboard.writeText(room.code); showToast(vi ? 'Đã sao chép mã phòng.' : 'Room code copied.', 'success'); }
            catch { showToast(`${vi ? 'Mã phòng' : 'Room code'}: ${room.code}`, 'success'); }
        });
        overlay.querySelector('.zf-lobby-start')?.addEventListener('click', () => {
            const target = `investigation.html?case=${encodeURIComponent(room.caseId || 'case_001')}`;
            window.location.href = target;
        });
    }

    function escapeHTML(value) {
        return String(value).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
    }

    function initMultiplayer() {
        const roomButtons = $$(".room-actions button");

        if (roomButtons[0]) {
            roomButtons[0].addEventListener("click", () => openRoomDialog("create"));
        }

        if (roomButtons[1]) {
            roomButtons[1].addEventListener("click", () => openRoomDialog("join"));
        }

        document.addEventListener("keydown", (event) => {
            if (event.key === "Escape") closeDialog();
        });
    }

    /* ------------------------- NAVIGATION ------------------------- */

    function initNavigation() {
        const links = $$(".main-nav .nav-link");
        const sections = links
            .map(link => $(link.getAttribute("href")))
            .filter(Boolean);

        links.forEach(link => {
            link.addEventListener("click", () => {
                links.forEach(item => item.classList.remove("active"));
                link.classList.add("active");
            });
        });

        if (!("IntersectionObserver" in window)) return;

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (!entry.isIntersecting) return;

                const matchingLink = $(`.main-nav a[href="#${entry.target.id}"]`);
                if (matchingLink) {
                    links.forEach(link => link.classList.remove("active"));
                    matchingLink.classList.add("active");
                }
            });
        }, { rootMargin: "-30% 0px -60% 0px" });

        sections.forEach(section => observer.observe(section));
    }

    /* ------------------------- SMALL INTERACTIONS ------------------------- */

    function initProfile() {
        const profileButton = $(".profile-button");
        if (!profileButton) return;

        profileButton.addEventListener("click", (event) => {
            event.preventDefault();
            const savedName = localStorage.getItem(STORAGE_KEYS.investigator);

            if (savedName) {
                showToast(`Investigator profile: ${savedName}`);
            } else {
                showToast("Your investigator profile will be available in a later update.");
            }
        });
    }

    function initDemoLinks() {
        const soloLink = $("#open-solo-case");
        if (soloLink) soloLink.href = "cases.html";

        // The featured case uses a real URL. Do not prevent its default navigation:
        // doing so previously allowed the placeholder hash to jump the page to the top.
        const featuredButton = $("#open-featured-case");
        if (featuredButton) featuredButton.href = "investigation.html?case=case_001&entrance=1";

        const coopLink = $(".coop-card .text-link");
        coopLink?.addEventListener("click", event => {
            event.preventDefault();
            $("#multiplayer")?.scrollIntoView({ behavior: "smooth", block: "start" });
        });

        const rankedLink = $(".ranked-card .text-link");
        rankedLink?.addEventListener("click", event => {
            event.preventDefault();
            $("#ranking")?.scrollIntoView({ behavior: "smooth", block: "start" });
            showToast("Bảng xếp hạng hiện là bản xem trước; đối đầu trực tuyến chưa được kết nối máy chủ.");
        });

        const challengeLink = $(".challenge-card .text-link");
        if (challengeLink) challengeLink.href = "cases.html?mode=challenge";

        const replayLink = $(".replay-card .text-link");
        if (replayLink) replayLink.href = "cases.html?mode=replay";

        const archiveLink = $('.main-nav a[href="#archive"]');
        archiveLink?.addEventListener("click", () => {
            showToast("Kho hồ sơ hiển thị tiến trình và các hồ sơ đã mở khóa.");
        });
    }

    /* ------------------------- START APPLICATION ------------------------- */

    function init() {
        initLanguage();
        initMultiplayer();
        initNavigation();
        initProfile();
        initDemoLinks();

        console.info("THE ZERO FILE initialized. Front-end prototype mode.");
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init);
    } else {
        init();
    }
})();
