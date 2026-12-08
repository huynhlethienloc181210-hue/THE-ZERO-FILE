/* =====================================================
   THE ZERO FILE — INVESTIGATION LOG SYSTEM
   Persistent log / Clear log / IndexedDB fallback
===================================================== */

(() => {
    "use strict";

    const $ = selector => document.querySelector(selector);
    const LOG_PREFIX = "zeroFile.logs.";
    const params = new URLSearchParams(location.search);
    const caseId = params.get("case") || "case_001";
    const STORAGE_KEY = LOG_PREFIX + caseId;
    const container = $("#investigation-log");
    const clearButton = $("#clear-investigation-log");

    if (!container) return;

    let observer = null;
    let latestLogSignature = "";
    let apiLogWarningShown = false;

    function parseLogs(value) {
        if (Array.isArray(value)) return value;
        if (typeof value === "string") {
            try {
                const parsed = JSON.parse(value);
                return Array.isArray(parsed) ? parsed : null;
            } catch {
                return null;
            }
        }
        return null;
    }

    function getCurrentLogs() {
        return [...container.querySelectorAll(".log-entry")]
            .map(entry => ({
                time: entry.querySelector("time")?.textContent || "",
                message: entry.querySelector("p")?.textContent || "",
                latest: entry.classList.contains("latest")
            }))
            .filter(item => item.message);
    }

    async function saveLogs() {
        const logs = getCurrentLogs();
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(logs));
        } catch (error) {
            console.error("Unable to save investigation logs locally:", error);
        }

        if (window.ZeroFileStorage) {
            try {
                await window.ZeroFileStorage.set(STORAGE_KEY, logs);
            } catch (error) {
                console.warn("IndexedDB log save failed; local copy retained:", error);
            }
        }

        const latest = logs[0];
        if (!latest) {
            latestLogSignature = "";
            return;
        }

        const signature = `${latest.time}|${latest.message}`;
        if (!latestLogSignature) {
            latestLogSignature = signature;
            return;
        }
        if (signature === latestLogSignature) return;
        latestLogSignature = signature;

        if (window.ZeroFileAPI?.isConfigured?.() && window.ZeroFileAPI.getInvestigatorId?.()) {
            window.ZeroFileAPI.saveLog(caseId, latest.message).catch(error => {
                if (!apiLogWarningShown) {
                    console.warn("Remote log sync failed; local log remains saved:", error);
                    apiLogWarningShown = true;
                }
            });
        }
    }

    function renderLogs(logs) {
        container.innerHTML = "";
        logs.forEach((item, index) => {
            const entry = document.createElement("div");
            entry.className = "log-entry";
            if (index === 0) entry.classList.add("latest");

            const dot = document.createElement("span");
            dot.className = "log-dot";

            const content = document.createElement("div");
            const time = document.createElement("time");
            time.textContent = String(item.time || "");
            const message = document.createElement("p");
            message.textContent = String(item.message || "");

            content.append(time, message);
            entry.append(dot, content);
            container.appendChild(entry);
        });
    }

    async function readIndexedLogs() {
        if (!window.ZeroFileStorage) return null;
        try {
            const record = await window.ZeroFileStorage.get(STORAGE_KEY);
            return parseLogs(record?.value);
        } catch (error) {
            console.warn("Could not read IndexedDB investigation logs:", error);
            return null;
        }
    }

    async function restoreLogs() {
        const indexedLogs = await readIndexedLogs();
        if (indexedLogs) {
            renderLogs(indexedLogs);
            const latest = indexedLogs[0];
            latestLogSignature = latest ? `${latest.time}|${latest.message}` : "";
            return;
        }

        try {
            const localLogs = parseLogs(localStorage.getItem(STORAGE_KEY));
            if (localLogs) {
                renderLogs(localLogs);
                const latest = localLogs[0];
                latestLogSignature = latest ? `${latest.time}|${latest.message}` : "";
                if (window.ZeroFileStorage) {
                    window.ZeroFileStorage.set(STORAGE_KEY, localLogs).catch(console.error);
                }
            } else {
                await saveLogs();
            }
        } catch (error) {
            console.warn("Could not restore investigation logs:", error);
        }
    }

    function showLogMessage(message) {
        let toast = $("#log-system-toast");
        if (!toast) {
            toast = document.createElement("div");
            toast.id = "log-system-toast";
            toast.className = "log-system-toast";
            document.body.appendChild(toast);
        }

        toast.textContent = message;
        toast.classList.add("show");
        clearTimeout(toast._timer);
        toast._timer = setTimeout(() => toast.classList.remove("show"), 2500);
    }

    async function clearLogs() {
        const confirmed = window.confirm(
            "Bạn có chắc chắn muốn xóa toàn bộ nhật ký của hồ sơ này không?"
        );
        if (!confirmed) return;

        // Disconnect before changing the DOM so the observer cannot recreate a cleared record.
        observer?.takeRecords();
        observer?.disconnect();
        container.innerHTML = "";
        latestLogSignature = "";

        try {
            localStorage.removeItem(STORAGE_KEY);
        } catch (error) {
            console.warn("Unable to clear local investigation logs:", error);
        }

        if (window.ZeroFileStorage) {
            window.ZeroFileStorage.remove(STORAGE_KEY).catch(console.error);
        }

        if (window.ZeroFileAPI?.isConfigured?.()) {
            window.ZeroFileAPI.clearLogs(caseId).catch(error => {
                console.warn("Remote logs could not be cleared; local logs are cleared:", error);
            });
        }

        observer?.observe(container, {
            childList: true,
            subtree: true,
            characterData: true
        });
        showLogMessage("Đã xóa nhật ký điều tra.");
    }

    clearButton?.addEventListener("click", clearLogs);

    observer = new MutationObserver(() => {
        saveLogs().catch(console.error);
    });

    restoreLogs().finally(() => {
        observer.observe(container, {
            childList: true,
            subtree: true,
            characterData: true
        });
    });
})();
