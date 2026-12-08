
/* =====================================================
   THE ZERO FILE — CO-OP ROOM CLIENT
===================================================== */

(() => {
    "use strict";

    const $ = selector => document.querySelector(selector);
const $$ = selector => [
    ...document.querySelectorAll(selector)
];
    const PROFILE_KEY = "zeroFile.investigator.profile";
    const ROOM_KEY = "zeroFile.activeRoom";

    let socket = null;


    function getProfile() {
        try {
            return JSON.parse(
                localStorage.getItem(PROFILE_KEY) || "{}"
            );
        } catch {
            return {};
        }
    }


    function notify(message, error = false) {
        let toast = $("#coop-toast");

        if (!toast) {
            toast = document.createElement("div");
            toast.id = "coop-toast";
            toast.className = "coop-toast";
            document.body.appendChild(toast);
        }

        toast.textContent = message;
        toast.dataset.error = String(error);
        toast.classList.add("show");

        clearTimeout(toast._timer);

        toast._timer = setTimeout(() => {
            toast.classList.remove("show");
        }, 3500);
    }


    async function ensurePlayer() {
        const profile = getProfile();

        const name = profile.name || "Investigator";
        const avatar = profile.avatarData || profile.avatar || "";

        if (!window.ZeroFileAPI) {
            throw new Error("API client is not loaded.");
        }

        let id = window.ZeroFileAPI.getInvestigatorId();

        if (!id) {
            await window.ZeroFileAPI.createInvestigator(
                name,
                avatar
            );

            id = window.ZeroFileAPI.getInvestigatorId();
        } else {
            await window.ZeroFileAPI.saveProfile({
                name,
                avatar,
                avatarData: profile.avatarData || ""
            });
        }

        return id;
    }


    function connectSocket(code, investigatorId) {
        if (typeof window.io !== "function") {
            notify("Socket.IO client chưa được tải.", true);
            return;
        }

        if (socket) {
            socket.disconnect();
        }

        const socketBase = window.ZeroFileAPI?.getSocketBase?.();
        if (!socketBase) {
            notify("Máy chủ trực tuyến chưa được cấu hình. Hãy dùng chế độ xem trước cục bộ.", true);
            return;
        }
        socket = window.io(socketBase);

        socket.on("connect", () => {
            socket.emit("room:subscribe", {
                code,
                investigatorId
            });
        });

        socket.on("room:connected", result => {
            if (result.success) {
                notify(`Đã kết nối phòng ${result.code}.`);
            }
        });

        socket.on("room:event", data => {
            document.dispatchEvent(
                new CustomEvent("zero-file-room-event", {
                    detail: data
                })
            );
        });

        socket.on("connect_error", error => {
            console.error("Co-op connection error:", error);
            notify("Không thể kết nối máy chủ Co-op.", true);
        });
    }


    async function createRoom() {
        try {
            const investigatorId = await ensurePlayer();

            const result = await window.ZeroFileAPI.createRoom(
                "case_001"
            );

            const room = result.room;

            localStorage.setItem(
                ROOM_KEY,
                JSON.stringify({
                    code: room.code,
                    caseId: room.caseId,
                    role: "host"
                })
            );

            connectSocket(room.code, investigatorId);

            notify(`Đã tạo phòng. Mã phòng: ${room.code}`);

            window.dispatchEvent(
                new CustomEvent("zero-file-room-created", {
                    detail: room
                })
            );

        } catch (error) {
            console.error(error);
            notify(error.message, true);
        }
    }


    async function joinRoom() {
        const code = window.prompt(
            "Nhập mã phòng gồm 6 ký tự:"
        );

        if (!code) return;

        const normalizedCode = code.trim().toUpperCase();

        if (!/^[A-Z0-9]{6}$/.test(normalizedCode)) {
            notify("Mã phòng không hợp lệ.", true);
            return;
        }

        try {
            const investigatorId = await ensurePlayer();

            const result = await window.ZeroFileAPI.joinRoom(
                normalizedCode
            );

            localStorage.setItem(
                ROOM_KEY,
                JSON.stringify({
                    code: normalizedCode,
                    caseId: result.room.caseId,
                    role: "member"
                })
            );

            connectSocket(normalizedCode, investigatorId);

            notify(`Đã tham gia phòng ${normalizedCode}.`);

            window.dispatchEvent(
                new CustomEvent("zero-file-room-joined", {
                    detail: result.room
                })
            );

        } catch (error) {
            console.error(error);
            notify(error.message, true);
        }
    }


    function initCoop() {
        // Without a configured remote API, app.js provides a clearly labelled local preview.
        if (!window.ZeroFileAPI?.isConfigured?.()) return;
        const buttons = $$(".room-actions button");

        if (buttons.length < 2) return;

        buttons[0].addEventListener("click", event => {
            event.preventDefault();
            event.stopImmediatePropagation();
            createRoom();
        }, true);

        buttons[1].addEventListener("click", event => {
            event.preventDefault();
            event.stopImmediatePropagation();
            joinRoom();
        }, true);
    }


    window.ZeroFileCoop = {
        createRoom,
        joinRoom,

        getActiveRoom() {
            try {
                return JSON.parse(
                    localStorage.getItem(ROOM_KEY) || "null"
                );
            } catch {
                return null;
            }
        },

        sendEvent(event) {
            const room = this.getActiveRoom();
            const investigatorId =
                window.ZeroFileAPI?.getInvestigatorId();

            if (!socket || !room || !investigatorId) return;

            socket.emit("room:sync", {
                code: room.code,
                investigatorId,
                event
            });
        },

        disconnect() {
            if (socket) {
                socket.disconnect();
                socket = null;
            }

            localStorage.removeItem(ROOM_KEY);
        }
    };


    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", initCoop);
    } else {
        initCoop();
    }

})();
