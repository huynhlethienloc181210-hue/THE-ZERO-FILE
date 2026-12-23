
(() => {
    "use strict";

    const audio = document.getElementById("background-music");

    if (!audio || audio.dataset.zeroFileBound === "true") return;
    audio.dataset.zeroFileBound = "true";

    const AUDIO_SRC = "assets/audio/Moonlight_Sonata.ogg";

    const WANTED_KEY = "zeroFile.musicWanted";
    const TIME_KEY = "zeroFile.musicCurrentTime";
    const VOLUME_KEY = "zeroFile.musicVolume";

    const CONTROL_SELECTOR =
        "#music-toggle, #music-toggle-label, #music-volume, #music-volume-label, #music-status";

    const lang = () =>
        localStorage.getItem("zeroFile.language") === "en";

    const readSettings = () => {
        try {
            return JSON.parse(
                localStorage.getItem("zeroFile.settings") || "{}"
            );
        } catch (_) {
            return {};
        }
    };

    let hasAudioFile = true;
    let restoreTime = true;

    // Luôn tìm phần tử mới nhất trong giao diện Cài đặt.
    const getControl = id => document.getElementById(id);

    function update(playing = !audio.paused) {
        const toggle = getControl("music-toggle");
        const label = getControl("music-toggle-label");
        const status = getControl("music-status");

        if (toggle) {
            toggle.setAttribute("aria-pressed", String(playing));
            toggle.disabled = !hasAudioFile;
        }

        if (label) {
            label.textContent = playing
                ? (lang() ? "PAUSE MUSIC" : "TẠM DỪNG")
                : (lang() ? "PLAY MUSIC" : "BẬT NHẠC");
        }

        if (status && hasAudioFile) {
            status.textContent = playing
                ? (lang() ? "NOW PLAYING" : "ĐANG PHÁT")
                : (lang() ? "MOONLIGHT SONATA" : "NHẠC NỀN");
        }
    }

    function syncControls() {
        const volume = getControl("music-volume");
        const volumeLabel = getControl("music-volume-label");

        if (volume) {
            volume.value = String(audio.volume);
        }

        if (volumeLabel) {
            volumeLabel.textContent = lang() ? "VOLUME" : "ÂM LƯỢNG";
        }

        update(!audio.paused);
    }

    // Defer the 9 MB music file until the player actually requests playback.
    // This keeps every page lightweight on first load.
    audio.loop = true;
    audio.preload = "none";
    let audioSourceLoaded = false;

    function ensureAudioSource() {
        if (audioSourceLoaded) return;
        audio.src = AUDIO_SRC;
        audioSourceLoaded = true;
    }

    // Không tự phát ngoài trạng thái đã lưu.
    audio.autoplay = false;
    audio.removeAttribute("autoplay");

    // Khôi phục âm lượng.
    const settings = readSettings();
    const storedVolume = localStorage.getItem(VOLUME_KEY);

    const savedVolume =
        settings.volume ??
        (storedVolume === null ? 0.35 : Number(storedVolume));

    const initialVolume = Number(savedVolume);

    audio.volume =
        Number.isFinite(initialVolume) &&
        initialVolume >= 0 &&
        initialVolume <= 1
            ? initialVolume
            : 0.35;

    // Lưu và áp dụng âm lượng.
    function setVolume(value) {
        const parsed = Number(value);

        if (!Number.isFinite(parsed)) return;

        const nextVolume = Math.max(0, Math.min(1, parsed));

        audio.volume = nextVolume;

        localStorage.setItem(
            VOLUME_KEY,
            String(nextVolume)
        );

        const nextSettings = readSettings();
        nextSettings.volume = nextVolume;

        localStorage.setItem(
            "zeroFile.settings",
            JSON.stringify(nextSettings)
        );
    }

    // Lưu vị trí phát nhạc.
    function savePlaybackPosition() {
        if (
            Number.isFinite(audio.currentTime) &&
            audio.currentTime >= 0
        ) {
            localStorage.setItem(
                TIME_KEY,
                String(audio.currentTime)
            );
        }
    }

    // Phát nhạc.
    async function tryPlay() {
        if (
            readSettings().sound === false ||
            !hasAudioFile
        ) {
            audio.pause();
            update(false);
            return false;
        }

        try {
            ensureAudioSource();
            await audio.play();

            localStorage.setItem(WANTED_KEY, "true");

            update(true);
            return true;
        } catch (error) {
            update(false);
            return false;
        }
    }

    // =========================================
    // EVENT DELEGATION
    // Không phụ thuộc thời điểm tạo giao diện.
    // =========================================

    // Nút bật / tắt nhạc.
    document.addEventListener("click", async event => {
        const toggle = event.target?.closest?.("#music-toggle");

        if (!toggle) return;

        event.preventDefault();

        if (
            readSettings().sound === false ||
            !hasAudioFile
        ) {
            return;
        }

        if (audio.paused) {
            localStorage.setItem(WANTED_KEY, "true");

            await tryPlay();
        } else {
            localStorage.setItem(WANTED_KEY, "false");

            savePlaybackPosition();

            audio.pause();
            update(false);
        }
    });

    // Thanh điều chỉnh âm lượng.
    document.addEventListener("input", event => {
        if (event.target?.id !== "music-volume") return;

        setVolume(event.target.value);
    });

    // =========================================
    // KHÔI PHỤC VỊ TRÍ PHÁT
    // =========================================

    audio.addEventListener("loadedmetadata", () => {
        if (!restoreTime) return;

        restoreTime = false;

        const saved = Number(
            localStorage.getItem(TIME_KEY)
        );

        if (
            Number.isFinite(saved) &&
            saved > 0 &&
            saved < (audio.duration || Infinity)
        ) {
            try {
                audio.currentTime = saved;
            } catch (_) {
                // Bỏ qua nếu trình duyệt chưa hỗ trợ seek.
            }
        }
    }, { once: true });

    audio.addEventListener("timeupdate", savePlaybackPosition);

    window.addEventListener("pagehide", savePlaybackPosition);

    document.addEventListener("visibilitychange", () => {
        if (document.visibilityState === "hidden") {
            savePlaybackPosition();
        }
    });

    // =========================================
    // TỰ PHÁT SAU KHI CÓ ĐỦ ĐIỀU KIỆN
    // =========================================

    if (localStorage.getItem(WANTED_KEY) === null) {
        localStorage.setItem(WANTED_KEY, "true");
    }

    // Chỉ thử phát nếu người chơi chưa chủ động tắt.
    function startIfAllowed() {
        // Keep the saved preference, but wait for a real user gesture before
        // downloading or playing the background track.
        audio.pause();
        update(false);
    }

    if (document.readyState === "loading") {
        document.addEventListener(
            "DOMContentLoaded",
            startIfAllowed,
            { once: true }
        );
    } else {
        startIfAllowed();
    }

    // Mở khóa phát nhạc sau tương tác của người dùng.
    const unlockEvents = [
        "pointerdown",
        "keydown",
        "touchstart"
    ];

    function removeUnlockListeners() {
        unlockEvents.forEach(eventName => {
            document.removeEventListener(
                eventName,
                unlockPlayback
            );
        });
    }

    function unlockPlayback(event) {
        // Không tự phát khi đang thao tác trực tiếp
        // với nút hoặc thanh âm lượng.
        if (
            event.target?.closest?.(
                "#music-toggle, #music-volume"
            )
        ) {
            return;
        }

        const wantsMusic =
            localStorage.getItem(WANTED_KEY) !== "false";

        const soundEnabled =
            readSettings().sound !== false;

        if (audio.paused && wantsMusic && soundEnabled) {
            tryPlay();
        }
    }

    unlockEvents.forEach(eventName => {
        document.addEventListener(
            eventName,
            unlockPlayback,
            { passive: true }
        );
    });

    // =========================================
    // ĐỒNG BỘ TRẠNG THÁI AUDIO
    // =========================================

    audio.addEventListener("play", () => {
        update(true);
        removeUnlockListeners();
    });

    audio.addEventListener("pause", () => {
        update(false);
    });

    audio.addEventListener("volumechange", syncControls);

    audio.addEventListener("error", () => {
        hasAudioFile = false;

        update(false);

        const status = getControl("music-status");

        if (status) {
            status.textContent = lang()
                ? "AUDIO FILE NOT INSTALLED"
                : "CHƯA CÓ TỆP NHẠC";
        }

        console.info(
            "Music file could not be loaded:",
            AUDIO_SRC
        );
    });

    // =========================================
    // THEO DÕI GIAO DIỆN CÀI ĐẶT ĐƯỢC TẠO MUỘN
    // =========================================

    const observer = new MutationObserver(records => {
        let controlsAdded = false;

        for (const record of records) {
            for (const node of record.addedNodes) {
                if (node.nodeType !== 1) continue;

                if (
                    node.matches?.(CONTROL_SELECTOR) ||
                    node.querySelector?.(CONTROL_SELECTOR)
                ) {
                    controlsAdded = true;
                    break;
                }
            }

            if (controlsAdded) break;
        }

        if (controlsAdded) {
            syncControls();
        }
    });

    observer.observe(document.documentElement, {
        childList: true,
        subtree: true
    });

    // =========================================
    // ĐỒNG BỘ NGÔN NGỮ VÀ CÀI ĐẶT
    // =========================================

    document.addEventListener(
        "zero-file-language-changed",
        syncControls
    );

    document.addEventListener(
        "zero-file-settings-changed",
        event => {
            const value =
                event.detail?.settings || readSettings();

            const nextVolume = Number(
                value.volume ?? audio.volume
            );

            if (Number.isFinite(nextVolume)) {
                audio.volume = Math.max(
                    0,
                    Math.min(1, nextVolume)
                );
            }

            syncControls();

            if (value.sound === false) {
                audio.pause();
                update(false);
            } else if (
                localStorage.getItem(WANTED_KEY) !== "false"
            ) {
                tryPlay();
            }
        }
    );

    syncControls();

})();
