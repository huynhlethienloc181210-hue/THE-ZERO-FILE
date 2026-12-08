/* THE ZERO FILE — case entrance: sequential velvet curtains, then CASE number. */
(() => {
  "use strict";
  const params = new URLSearchParams(window.location.search);
  if (params.get("entrance") !== "1") return;

  params.delete("entrance");
  const clean = `${location.pathname}${params.toString() ? `?${params}` : ""}${location.hash}`;
  history.replaceState({}, "", clean);

  const language = localStorage.getItem("zeroFile.language") === "en" ? "en" : "vi";
  const rawCase = new URLSearchParams(window.location.search).get("case") || "case_001";
  const digits = (rawCase.match(/\d+/) || ["001"])[0];
  const caseNumber = `CASE ${digits.padStart(3, "0")}`;
  const overlay = document.createElement("div");
  overlay.className = "zf-case-curtain";
  overlay.setAttribute("role", "status");
  overlay.setAttribute("aria-live", "polite");
  overlay.innerHTML = `
    <div class="zf-curtain-panel zf-curtain-left" aria-hidden="true"></div>
    <div class="zf-curtain-panel zf-curtain-right" aria-hidden="true"></div>
    <div class="zf-curtain-title">
      <span>${language === "vi" ? "HỒ SƠ ĐANG ĐƯỢC MỞ" : "CASE FILE OPENING"}</span>
      <strong>${caseNumber}</strong>
      <i>THE ZERO FILE</i>
    </div>`;
  document.body.appendChild(overlay);

  const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  if (reduced) {
    overlay.classList.add("is-reduced", "is-revealed");
    window.setTimeout(() => overlay.classList.add("is-gone"), 650);
    window.setTimeout(() => overlay.remove(), 1100);
    return;
  }

  // Force the closed-curtain state to paint before starting the transition.
  void overlay.offsetHeight;
  requestAnimationFrame(() => requestAnimationFrame(() => {
    overlay.classList.add("is-opening");
  }));

  // Reveal the case number only after both curtain panels have travelled open.
  window.setTimeout(() => overlay.classList.add("is-revealed"), 3250);
  window.setTimeout(() => overlay.classList.add("is-gone"), 4850);
  window.setTimeout(() => overlay.remove(), 5750);
})();
