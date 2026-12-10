(() => {
  "use strict";
  const audio = document.getElementById("background-music");
  if (!audio || audio.dataset.zeroFileBound === "true") return;
  audio.dataset.zeroFileBound = "true";

  const toggle = document.getElementById("music-toggle");
  const label = document.getElementById("music-toggle-label");
  const volume = document.getElementById("music-volume");
  const volumeLabel = document.getElementById("music-volume-label");
  const status = document.getElementById("music-status");
  const AUDIO_SRC = "assets/audio/Moonlight_Sonata.ogg";
  const WANTED_KEY = "zeroFile.musicWanted";
  const TIME_KEY = "zeroFile.musicCurrentTime";
  const lang = () => localStorage.getItem("zeroFile.language") === "en";
  const readSettings = () => {
    try { return JSON.parse(localStorage.getItem("zeroFile.settings") || "{}"); }
    catch (_) { return {}; }
  };
  let hasAudioFile = true;
  let restoreTime = true;

  const update = playing => {
    if (toggle) toggle.setAttribute("aria-pressed", String(playing));
    if (label) label.textContent = playing
      ? (lang() ? "PAUSE MUSIC" : "TẠM DỪNG")
      : (lang() ? "PLAY MUSIC" : "BẬT NHẠC");
    if (status && hasAudioFile) status.textContent = playing
      ? (lang() ? "NOW PLAYING" : "ĐANG PHÁT")
      : (lang() ? "MOONLIGHT SONATA" : "NHẠC NỀN");
  };

  audio.src = AUDIO_SRC;
  audio.loop = true;
  audio.preload = "auto";
  audio.autoplay = true;

  const settings = readSettings();
  const storedVolume = localStorage.getItem("zeroFile.musicVolume");
  const savedVolume = settings.volume ?? (storedVolume === null ? 0.35 : Number(storedVolume));
  audio.volume = Number.isFinite(Number(savedVolume)) && Number(savedVolume) >= 0 && Number(savedVolume) <= 1
    ? Number(savedVolume) : 0.35;
  if (volume) volume.value = String(audio.volume);

  const savePlaybackPosition = () => {
    if (Number.isFinite(audio.currentTime) && audio.currentTime >= 0) {
      localStorage.setItem(TIME_KEY, String(audio.currentTime));
    }
  };
  const tryPlay = async () => {
    if (readSettings().sound === false || !hasAudioFile) { audio.pause(); update(false); return false; }
    try { await audio.play(); localStorage.setItem(WANTED_KEY, "true"); update(true); return true; }
    catch (_) { update(false); return false; }
  };

  if (volume) volume.addEventListener("input", () => {
    audio.volume = Number(volume.value);
    localStorage.setItem("zeroFile.musicVolume", String(audio.volume));
    const next = readSettings(); next.volume = audio.volume;
    localStorage.setItem("zeroFile.settings", JSON.stringify(next));
  });

  audio.addEventListener("loadedmetadata", () => {
    if (!restoreTime) return;
    restoreTime = false;
    const saved = Number(localStorage.getItem(TIME_KEY));
    if (Number.isFinite(saved) && saved > 0 && saved < (audio.duration || Infinity)) {
      try { audio.currentTime = saved; } catch (_) { /* metadata may not support seeking */ }
    }
    if (localStorage.getItem(WANTED_KEY) !== "false" && readSettings().sound !== false) tryPlay();
  }, { once: true });

  audio.addEventListener("timeupdate", savePlaybackPosition);
  window.addEventListener("pagehide", savePlaybackPosition);
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") savePlaybackPosition(); });

  // Default to enabled on first visit. A deliberate pause remains paused across pages.
  if (localStorage.getItem(WANTED_KEY) === null) localStorage.setItem(WANTED_KEY, "true");
  const wantsMusic = localStorage.getItem(WANTED_KEY) !== "false";
  if (wantsMusic && readSettings().sound !== false) {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", tryPlay, { once: true });
    else tryPlay();
  }

  const unlockPlayback = event => {
  if (toggle && event?.target && toggle.contains(event.target)) return;

  const wantsMusic = localStorage.getItem(WANTED_KEY) !== "false";
  const soundEnabled = readSettings().sound !== false;

  if (audio.paused && wantsMusic && soundEnabled) {
    tryPlay();
  }
};
  ["pointerdown", "keydown", "touchstart"].forEach(eventName => {
    document.addEventListener(eventName, unlockPlayback, { once: true, passive: true });
  });

  if (toggle) toggle.addEventListener("click", async event => {
    event.preventDefault();
    event.stopPropagation();
    if (readSettings().sound === false || !hasAudioFile) return;
    if (audio.paused) {
      localStorage.setItem(WANTED_KEY, "true");
      const ok = await tryPlay();
      if (!ok) update(false);
    } else {
      localStorage.setItem(WANTED_KEY, "false");
      savePlaybackPosition();
      audio.pause();
      update(false);
    }
  });

  audio.addEventListener("pause", () => update(false));
  audio.addEventListener("play", () => update(true));
  audio.addEventListener("error", () => {
    hasAudioFile = false;
    if (toggle) toggle.disabled = true;
    if (status) status.textContent = lang() ? "AUDIO FILE NOT INSTALLED" : "CHƯA CÓ TỆP NHẠC";
    update(false);
    console.info("Music player is ready; add assets/audio/Moonlight_Sonata.ogg to enable playback.");
  });

  document.addEventListener("zero-file-language-changed", () => {
    update(!audio.paused);
    if (volumeLabel) volumeLabel.textContent = lang() ? "VOLUME" : "ÂM LƯỢNG";
    if (status && !hasAudioFile) status.textContent = lang() ? "AUDIO FILE NOT INSTALLED" : "CHƯA CÓ TỆP NHẠC";
  });
  document.addEventListener("zero-file-settings-changed", event => {
    const value = event.detail?.settings || readSettings();
    audio.volume = Math.max(0, Math.min(1, Number(value.volume ?? audio.volume)));
    if (volume) volume.value = String(audio.volume);
    if (toggle) toggle.disabled = !hasAudioFile;
    if (value.sound === false) {
  audio.pause();
} else if (localStorage.getItem(WANTED_KEY) !== "false") {
  tryPlay();
}
  });
  update(!audio.paused);
  if (volumeLabel) volumeLabel.textContent = lang() ? "VOLUME" : "ÂM LƯỢNG";
})();
