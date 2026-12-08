/* =====================================================
   THE ZERO FILE — API CLIENT
   Optional remote API; local gameplay must work offline.
===================================================== */

(() => {
    "use strict";

    const ID_KEY = "zeroFile.investigatorId";
    const configuredBase = typeof window.ZERO_FILE_API_BASE === "string"
        ? window.ZERO_FILE_API_BASE.trim()
        : "";
    // Offline/local preview is the default. A remote or local API is used only
    // when the owner explicitly sets ZERO_FILE_API_BASE in api-config.js.
    const API_BASE = configuredBase.replace(/\/+$/, "");

    async function request(endpoint, options = {}) {
        if (!API_BASE) {
            const error = new Error("Remote API is not configured. Local game mode remains available.");
            error.code = "API_NOT_CONFIGURED";
            throw error;
        }

        let response;
        try {
            response = await fetch(`${API_BASE}${endpoint}`, {
                ...options,
                headers: {
                    ...(options.body ? { "Content-Type": "application/json" } : {}),
                    ...(options.headers || {})
                }
            });
        } catch (cause) {
            const error = new Error("The remote API could not be reached.");
            error.code = "API_UNREACHABLE";
            error.cause = cause;
            throw error;
        }

        const contentType = response.headers.get("content-type") || "";
        let result;
        if (contentType.includes("application/json")) {
            result = await response.json().catch(() => ({}));
        } else {
            result = await response.text().catch(() => "");
        }

        if (!response.ok) {
            const message = result && typeof result === "object"
                ? result.message
                : String(result || "");
            throw new Error(message || `HTTP ${response.status}`);
        }
        return result;
    }

    function getInvestigatorId() {
        return localStorage.getItem(ID_KEY);
    }

    async function createInvestigator(name, avatar = "") {
        const result = await request("/investigators", {
            method: "POST",
            body: JSON.stringify({ name, avatar })
        });
        const investigator = result?.investigator || result;
        if (!investigator?.id) throw new Error("API response did not include an investigator ID.");
        localStorage.setItem(ID_KEY, investigator.id);
        return investigator;
    }

    async function ensureInvestigator(name = "Investigator", avatar = "") {
        const id = getInvestigatorId();
        if (id) {
            try {
                const result = await request(`/investigators/${encodeURIComponent(id)}`);
                return result?.investigator || result;
            } catch (error) {
                if (error.message !== "Investigator not found.") throw error;
                localStorage.removeItem(ID_KEY);
            }
        }
        return createInvestigator(name, avatar);
    }

    async function saveProfile(profile) {
        const id = getInvestigatorId();
        if (!id) {
            return createInvestigator(
                profile.name || "Investigator",
                profile.avatarData || profile.avatar || ""
            );
        }
        const result = await request(`/investigators/${encodeURIComponent(id)}`, {
            method: "PUT",
            body: JSON.stringify({
                name: profile.name,
                avatar: profile.avatarData || profile.avatar || null
            })
        });
        return result?.investigator || result;
    }

    async function health() {
        return request("/health");
    }

    async function getCases() {
        return request("/cases");
    }

    async function getCase(caseId) {
        return request(`/cases/${encodeURIComponent(caseId)}`);
    }

    async function saveProgress(caseId, progress) {
        const id = getInvestigatorId();
        if (!id) throw new Error("Investigator has not been registered.");
        return request(`/progress/${encodeURIComponent(id)}/${encodeURIComponent(caseId)}`, {
            method: "PUT",
            body: JSON.stringify({ progress })
        });
    }

    async function loadProgress(caseId) {
        const id = getInvestigatorId();
        if (!id) return null;
        const result = await request(`/progress/${encodeURIComponent(id)}/${encodeURIComponent(caseId)}`);
        return result?.progress ?? null;
    }

    async function saveLog(caseId, message) {
        const id = getInvestigatorId();
        if (!id) throw new Error("Investigator has not been registered.");
        return request("/logs", {
            method: "POST",
            body: JSON.stringify({ investigatorId: id, caseId, message })
        });
    }

    async function loadLogs(caseId) {
        const id = getInvestigatorId();
        if (!id) return [];
        const result = await request(`/logs/${encodeURIComponent(id)}/${encodeURIComponent(caseId)}`);
        return Array.isArray(result?.logs) ? result.logs : [];
    }

    async function clearLogs(caseId) {
        const id = getInvestigatorId();
        if (!id) return { deleted: 0 };
        return request(`/logs/${encodeURIComponent(id)}/${encodeURIComponent(caseId)}`, { method: "DELETE" });
    }

    async function createRoom(caseId) {
        const id = getInvestigatorId();
        if (!id) throw new Error("Investigator has not been registered.");
        return request("/rooms", {
            method: "POST",
            body: JSON.stringify({ investigatorId: id, caseId })
        });
    }

    async function joinRoom(code) {
        const id = getInvestigatorId();
        if (!id) throw new Error("Investigator has not been registered.");
        return request(`/rooms/${encodeURIComponent(code)}/join`, {
            method: "POST",
            body: JSON.stringify({ investigatorId: id })
        });
    }

    async function getRoom(code) {
        return request(`/rooms/${encodeURIComponent(code)}`);
    }

    window.ZeroFileAPI = {
        request,
        health,
        isConfigured: () => Boolean(API_BASE),
        getApiBase: () => API_BASE,
        getSocketBase: () => API_BASE.replace(/\/api\/?$/, ""),
        getInvestigatorId,
        createInvestigator,
        ensureInvestigator,
        saveProfile,
        getCases,
        getCase,
        saveProgress,
        loadProgress,
        saveLog,
        loadLogs,
        clearLogs,
        createRoom,
        joinRoom,
        getRoom
    };
})();
