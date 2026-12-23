/* THE ZERO FILE — case entrance: heavy velvet stage curtains that sweep open from the centre.
   The cloth is simulated procedurally on a canvas: every pleat is a strip of material that is
   pulled outward toward the bottom corners, so the folds fan out diagonally and the inner edge
   swings into a long curve (like a real theatre curtain), then the CASE number appears. */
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
    <div class="zf-stage-glow" aria-hidden="true"></div>
    <div class="zf-curtain-title">
      <span>${language === "vi" ? "HỒ SƠ ĐANG ĐƯỢC MỞ" : "CASE FILE OPENING"}</span>
      <strong>${caseNumber}</strong>
      <i>THE ZERO FILE</i>
    </div>
    <canvas class="zf-curtain-canvas" aria-hidden="true"></canvas>
    <div class="zf-valance" aria-hidden="true"><span></span></div>`;
  document.body.appendChild(overlay);

  const canvas = overlay.querySelector("canvas");
  const ctx = canvas.getContext("2d");
  let W = 0, H = 0;

  function layout() {
    const dpr = Math.min(window.devicePixelRatio || 1, window.innerWidth < 700 ? 1.25 : 1.5);
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  layout();

  /* ---------------- cloth model ---------------- */
  const TAU = Math.PI * 2;
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const smoother = x => { x = clamp(x); return x * x * x * (x * (x * 6 - 15) + 10); };
  const mix = (a, b, t) => a + (b - a) * t;

  const PLEATS = 15;          // pleats across one curtain
  const NV = 15;              // vertical samples per strip edge
  const STAGGER = 0.30;       // leading edge starts first, the rest follow
  const LAG = 0.75;           // the hem swings out before the top moves
  const TOP_SPAN = 0.955;     // top stays hung from the rod (leaves a thin slit in the middle)
  const BOTTOM_SPAN = 0.235;   // at the bottom the cloth is swept into the outer corners (fraction of the screen)
  const DARK = [38, 7, 15], MID = [110, 29, 44], LIGHT = [182, 66, 84];

  function pleatColor(u, comp) {
    const phase = u * PLEATS * TAU + 0.7 * Math.sin(u * 11.0);
    let s = 0.5 + 0.38 * Math.cos(phase) + 0.12 * Math.cos(phase * 2.3 + 1.1);
    s = clamp(s);
    const a = s < 0.5 ? DARK : MID, b = s < 0.5 ? MID : LIGHT, k = s < 0.5 ? s * 2 : (s - 0.5) * 2;
    const bright = 0.46 + 0.54 * Math.sqrt(clamp(comp));       // gathered cloth is denser, so darker
    return `rgb(${((a[0] + (b[0] - a[0]) * k) * bright) | 0},${((a[1] + (b[1] - a[1]) * k) * bright) | 0},${((a[2] + (b[2] - a[2]) * k) * bright) | 0})`;
  }

  function drawFrame(p) {
    ctx.clearRect(0, 0, W, H);
    const Wh = W * 0.508;                       // one curtain when closed (slight overlap in the middle)
    const strip = W < 700 ? 3 : 2.2;
    const N = Math.ceil(Wh / strip);
    const openWidth = v => {                    // width of the open curtain at height v
      const top = Wh * TOP_SPAN, bottom = W * BOTTOM_SPAN;
      return mix(top, bottom, Math.pow(v, 1.7));
    };
    const ow = Array.from({ length: NV }, (_, j) => openWidth(j / (NV - 1)));

    const EX = [], EY = [], COMP = [];
    for (let k = 0; k <= N; k++) {
      const u = k / N;
      const q = smoother((p - STAGGER * (1 - u)) / (1 - STAGGER));       // progress of this strip
      const flutter = 5.5 * Math.sin(q * Math.PI) + 0.5;                 // cloth swings while it moves
      const mb = clamp(q * (1 + LAG));
      const lift = H * 0.07 * Math.pow(u, 1.4) * mb;                     // inner hem is gathered up a little
      const xs = new Float32Array(NV), ys = new Float32Array(NV);
      let compSum = 0;
      for (let j = 0; j < NV; j++) {
        const v = j / (NV - 1);
        const m = clamp(q * (1 + LAG) - LAG * (1 - v));
        const cur = mix(Wh, ow[j], m);
        compSum += cur / Wh;
        xs[j] = -4 + u * (cur + 4) + flutter * Math.sin(v * 6.2 + u * 4.0 + q * 7.0) * v * (0.4 + u);
        ys[j] = v * (H - lift);
      }
      EX.push(xs); EY.push(ys); COMP.push(compSum / NV);
    }

    const drawSide = mirrored => {
      ctx.save();
      if (mirrored) { ctx.translate(W, 0); ctx.scale(-1, 1); }
      for (let k = 0; k < N; k++) {
        const L = EX[k], R = EX[k + 1], LY = EY[k], RY = EY[k + 1];
        ctx.fillStyle = pleatColor((k + 0.5) / N, (COMP[k] + COMP[k + 1]) * 0.5);
        ctx.beginPath();
        ctx.moveTo(L[0], LY[0] - 2);
        for (let j = 1; j < NV; j++) ctx.lineTo(L[j], LY[j]);
        ctx.lineTo(R[NV - 1] + 0.9, RY[NV - 1]);
        for (let j = NV - 2; j >= 0; j--) ctx.lineTo(R[j] + 0.9, RY[j] - (j === 0 ? 2 : 0));
        ctx.closePath();
        ctx.fill();
      }
      // gold trim on the leading edge and a heavy hem with a gold thread
      const lead = EX[N], leadY = EY[N];
      ctx.lineJoin = "round"; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(lead[0], leadY[0]);
      for (let j = 1; j < NV; j++) ctx.lineTo(lead[j], leadY[j]);
      ctx.strokeStyle = "rgba(214,170,118,.85)"; ctx.lineWidth = 2; ctx.stroke();
      ctx.beginPath();
      for (let k = 0; k <= N; k++) { const x = EX[k][NV - 1], y = EY[k][NV - 1]; k ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
      ctx.strokeStyle = "rgba(18,3,9,.55)"; ctx.lineWidth = 9; ctx.stroke();
      ctx.strokeStyle = "rgba(217,178,122,.9)"; ctx.lineWidth = 1.4; ctx.stroke();
      ctx.restore();
    };
    drawSide(false); drawSide(true);

    // lighting that only touches the cloth that has been drawn
    ctx.globalCompositeOperation = "source-atop";
    let g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, "rgba(255,214,196,.20)"); g.addColorStop(0.2, "rgba(255,214,196,0)");
    g.addColorStop(0.68, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(0,0,0,.5)");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    g = ctx.createLinearGradient(0, 0, W * 0.16, 0);
    g.addColorStop(0, "rgba(0,0,0,.55)"); g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W * 0.16, H);
    g = ctx.createLinearGradient(W, 0, W * 0.84, 0);
    g.addColorStop(0, "rgba(0,0,0,.55)"); g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g; ctx.fillRect(W * 0.84, 0, W * 0.16, H);
    ctx.globalCompositeOperation = "source-over";
  }

  drawFrame(0);                                    // closed curtains, shown immediately

  const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  if (reduced) {
    drawFrame(1);
    overlay.classList.add("is-revealed");
    window.setTimeout(() => overlay.classList.add("is-gone"), 650);
    window.setTimeout(() => overlay.remove(), 1100);
    return;
  }

  const DURATION = 3400;
  let started = false;
  function open() {
    if (started) return;
    started = true;
    const t0 = performance.now();
    const frame = now => {
      const p = clamp((now - t0) / DURATION);
      drawFrame(p);
      if (p < 1) requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
    window.setTimeout(() => overlay.classList.add("is-revealed"), 1300);
    window.setTimeout(() => overlay.classList.add("is-gone"), 4700);
    window.setTimeout(() => overlay.remove(), 5600);
  }

  // Keep the curtains closed while the page does its first heavy work (images, data),
  // so the sweep itself is not fighting for the main thread.
  const minHold = 600, maxHold = 2200, t0 = performance.now();
  const whenLoaded = () => window.setTimeout(open, Math.max(0, minHold - (performance.now() - t0)));
  if (document.readyState === "complete") whenLoaded();
  else window.addEventListener("load", whenLoaded, { once: true });
  window.setTimeout(open, maxHold);
  window.addEventListener("resize", () => { layout(); drawFrame(started ? 1 : 0); });
})();
