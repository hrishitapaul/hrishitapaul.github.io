(() => {
  /* ------------------------------------------------------------------
   * Hrishita Paul — Interactive 3D Beginner Relief Printmaking Studio
   * Self-contained WebGL2/WebGL1 3D engine (zero external CDN deps)
   * ------------------------------------------------------------------ */

  const canvas = document.getElementById("studioCanvas");
  const canvasStage = document.getElementById("canvasStage");
  if (!canvas || !canvasStage) return;

  const gl = canvas.getContext("webgl", { alpha: false, antialias: true }) ||
             canvas.getContext("experimental-webgl", { alpha: false, antialias: true });

  const hudBlockCanvas = document.getElementById("hudBlockCanvas");
  const hudPrintCanvas = document.getElementById("hudPrintCanvas");
  const hudBlockCtx = hudBlockCanvas.getContext("2d");
  const hudPrintCtx = hudPrintCanvas.getContext("2d");

  const hudBadge = document.getElementById("canvasHudBadge");
  const lessonKicker = document.getElementById("lessonKicker");
  const lessonTitle = document.getElementById("lessonTitle");
  const lessonBody = document.getElementById("lessonBody");
  const inkPctLabel = document.getElementById("inkPctLabel");
  const inkPctBar = document.getElementById("inkPctBar");
  const burnishPctLabel = document.getElementById("burnishPctLabel");
  const burnishPctBar = document.getElementById("burnishPctBar");
  const peelSlider = document.getElementById("peelSlider");
  const peelPctLabel = document.getElementById("peelPctLabel");
  const toolSpecNote = document.getElementById("toolSpecNote");
  const interactModeBtn = document.getElementById("interactModeBtn");
  const orbitModeBtn = document.getElementById("orbitModeBtn");
  const toolInspectorBtn = document.getElementById("toolInspectorBtn");

  // Shared Daylight / Nocturne Theme Sync
  const themeToggle = document.getElementById("studioThemeToggle");
  const themeLabel = document.getElementById("studioThemeLabel");
  const themeMeta = document.getElementById("themeColorMeta");

  function syncThemeUI() {
    const theme = document.documentElement.getAttribute("data-theme") || "daylight";
    if (themeLabel) themeLabel.textContent = theme === "daylight" ? "Nocturne" : "Daylight";
    if (themeMeta) themeMeta.setAttribute("content", theme === "nocturne" ? "#10100f" : "#faf7f0");
  }
  syncThemeUI();

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const curr = document.documentElement.getAttribute("data-theme") || "daylight";
      const next = curr === "daylight" ? "nocturne" : "daylight";
      document.documentElement.setAttribute("data-theme", next);
      try {
        localStorage.setItem("hp_gallery_theme", next);
      } catch {}
      syncThemeUI();
    });
  }

  // Mobile nav drawer
  const navToggle = document.querySelector(".nav-toggle");
  const siteNav = document.querySelector(".site-nav");
  function closeStudioNav() {
    if (!siteNav || !navToggle) return;
    siteNav.classList.remove("open");
    navToggle.setAttribute("aria-expanded", "false");
  }
  if (navToggle && siteNav) {
    navToggle.addEventListener("click", (e) => {
      e.stopPropagation();
      const open = siteNav.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", String(open));
    });
    siteNav.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", closeStudioNav);
    });
    document.addEventListener("click", (e) => {
      if (siteNav.classList.contains("open") && !siteNav.contains(e.target) && !navToggle.contains(e.target)) {
        closeStudioNav();
      }
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && siteNav.classList.contains("open")) {
        closeStudioNav();
      }
    });
  }

  /* ------------------------------------------------------------------
   * Simulation State & Buffers (256 x 256 relief + ink + burnish)
   * ------------------------------------------------------------------ */
  const RES = 256;
  const BLOCK_W = 1.0;   // half-width in world units (-1..1 => width 2.0)
  const BLOCK_H = 1.25;  // half-depth in world units (-1.25..1.25 => depth 2.5)
  const BLOCK_THICK = 0.16;

  const carveBuf = new Float32Array(RES * RES);
  const inkBuf = new Float32Array(RES * RES);
  const burnishBuf = new Float32Array(RES * RES);
  const undoStack = [];

  // Transfer trace guide canvas (invisible unless Step 1 / 2 guide enabled)
  const guideCanvas = document.createElement("canvas");
  guideCanvas.width = RES;
  guideCanvas.height = RES;
  const guideCtx = guideCanvas.getContext("2d");
  const guideBuf = new Float32Array(RES * RES);

  const state = {
    step: 1,                  // 1..4
    inspectingTools: false,
    inspectedTool: "gouge",   // "gouge" | "brayer" | "baren"
    motif: "horse",           // "horse" | "sway" | "lotus" | "blank"
    showTrace: true,
    gouge: "v",               // "v" | "u" | "broad"
    inkHex: "#1b1917",
    inkRgb: [0.106, 0.098, 0.09],
    peel: 0,                  // 0..1
    orbitMode: false,         // manual toggle for touch/trackpad orbit
    demoTimer: null,
    peelAnimRaf: null,
    meshDirty: true,
    texDirty: true,
    hudDirty: true
  };

  const LESSONS = {
    1: {
      kicker: "STEP 01 · PREPARATION",
      title: "Design Backwards to Print Forwards",
      body: "Pick a starter transfer outline below or keep a blank block. Notice the Live Mirror Preview: because paper presses face-down, anything you carve flips horizontally on the final pull. Click <strong>Inspect Tools</strong> to examine the Gouge, Brayer, and Baren in 360°."
    },
    2: {
      kicker: "STEP 02 · CARVING IN 3D",
      title: "Carve Away Light, Leave Ink Ridges",
      body: "Drag across the 3D block to push real grooves into the linoleum. Switch between <strong>#1 V-Gouge</strong> (crisp outlines), <strong>#3 U-Gouge</strong>, and <strong>#5 Broad</strong> (clearing wide white skies). Notice how carved lines catch glancing spotlight!"
    },
    3: {
      kicker: "STEP 03 · INKING WITH THE BRAYER",
      title: "Thin, Velvet Coats on Raised Surfaces Only",
      body: "Pick an ink color and roll the 3D rubber brayer back and forth across the block. Because recessed gouges sit below the roller height, ink coats only your <strong>uncarved raised ridges</strong>."
    },
    4: {
      kicker: "STEP 04 · PRESS & 3D PEEL REVEAL",
      title: "Burnish Evenly, Then Pull the Print",
      body: "First rub across the back of the paper with the 3D bamboo Baren until pressure reaches 80%+. Then drag the <strong>Peel Slider</strong> (or click Peel in 3D) to curl back the sheet and reveal your reversed fine-art print!"
    },
    tools: {
      kicker: "3D TOOL GLOSSARY · SPIN IN 360°",
      title: "Meet the Three Essential Relief Tools",
      body: "Drag directly on the 3D canvas to rotate the tool at any angle. Every historic woodcut and beginner linocut begins with just a <strong>steel gouge</strong>, a <strong>rubber brayer</strong>, and a <strong>hand baren</strong>."
    }
  };

  const TOOL_NOTES = {
    gouge: "<strong>Steel Gouge:</strong> Cradle the rounded hardwood pear handle inside your palm with your index finger resting along the steel ferrule. Always carve away from your holding hand at a shallow 20°–30° angle.",
    brayer: "<strong>Rubber Brayer:</strong> Roll ink thinly onto a glass slab until it sounds like soft velcro (slight hiss), then glide the spinning roller lightly over the raised block without pushing ink down into carved grooves.",
    baren: "<strong>Bamboo Baren:</strong> Once paper rests face-down on the inked block, rub small circular passes with the flat bamboo coil disk to transfer dense, crisp ink without shifting or blurring the sheet."
  };

  function hexToRgb01(hex) {
    const clean = hex.replace("#", "");
    const n = parseInt(clean, 16);
    return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
  }

  /* ------------------------------------------------------------------
   * Draw Beginner Transfer Guide Motifs onto Offscreen Guide Buffer
   * ------------------------------------------------------------------ */
  function drawMotifGuide(motif) {
    state.motif = motif;
    guideCtx.clearRect(0, 0, RES, RES);
    guideBuf.fill(0);
    if (motif === "blank") {
      state.texDirty = true;
      state.hudDirty = true;
      return;
    }

    guideCtx.strokeStyle = "#ffffff";
    guideCtx.lineCap = "round";
    guideCtx.lineJoin = "round";

    if (motif === "horse") {
      // Flowing symbolic horse silhouette & arched moon lines (homage to Hrishita's motifs)
      guideCtx.lineWidth = 5;
      // Moon halo
      guideCtx.beginPath();
      guideCtx.arc(178, 72, 34, 0, Math.PI * 2);
      guideCtx.stroke();
      // Stylized leaping horse outline
      guideCtx.lineWidth = 6;
      guideCtx.beginPath();
      guideCtx.moveTo(64, 212);
      guideCtx.quadraticCurveTo(72, 165, 92, 148);
      guideCtx.quadraticCurveTo(118, 128, 134, 92);
      guideCtx.quadraticCurveTo(148, 66, 174, 66);
      guideCtx.lineTo(188, 86);
      guideCtx.quadraticCurveTo(166, 98, 160, 122);
      guideCtx.quadraticCurveTo(185, 134, 198, 172);
      guideCtx.lineTo(176, 214);
      guideCtx.moveTo(92, 148);
      guideCtx.quadraticCurveTo(54, 156, 40, 190);
      guideCtx.moveTo(142, 148);
      guideCtx.quadraticCurveTo(126, 186, 128, 218);
      guideCtx.stroke();
      // Mane rhythm strokes
      guideCtx.lineWidth = 3.5;
      for (let i = 0; i < 4; i++) {
        guideCtx.beginPath();
        guideCtx.moveTo(132 - i * 8, 84 + i * 11);
        guideCtx.lineTo(106 - i * 9, 76 + i * 11);
        guideCtx.stroke();
      }
    } else if (motif === "sway") {
      // Minimalist crescent portal + suspended figure curve
      guideCtx.lineWidth = 5.5;
      guideCtx.beginPath();
      guideCtx.arc(128, 136, 86, Math.PI * 0.9, Math.PI * 2.1);
      guideCtx.stroke();
      // Swing cords & crescent seat
      guideCtx.lineWidth = 3.5;
      guideCtx.beginPath();
      guideCtx.moveTo(104, 54);
      guideCtx.lineTo(96, 168);
      guideCtx.moveTo(152, 54);
      guideCtx.lineTo(160, 168);
      guideCtx.moveTo(90, 170);
      guideCtx.quadraticCurveTo(128, 186, 166, 170);
      guideCtx.stroke();
      // Radiant sky rays
      for (let a = -0.8; a <= 0.81; a += 0.4) {
        guideCtx.beginPath();
        guideCtx.moveTo(128 + Math.sin(a) * 98, 136 - Math.cos(a) * 98);
        guideCtx.lineTo(128 + Math.sin(a) * 114, 136 - Math.cos(a) * 114);
        guideCtx.stroke();
      }
    } else if (motif === "lotus") {
      // Lotus crown + concentric ripples
      guideCtx.lineWidth = 5;
      guideCtx.beginPath();
      guideCtx.moveTo(128, 54);
      guideCtx.quadraticCurveTo(158, 102, 128, 152);
      guideCtx.quadraticCurveTo(98, 102, 128, 54);
      guideCtx.stroke();
      guideCtx.beginPath();
      guideCtx.moveTo(128, 152);
      guideCtx.quadraticCurveTo(188, 118, 184, 78);
      guideCtx.quadraticCurveTo(148, 92, 128, 152);
      guideCtx.stroke();
      guideCtx.beginPath();
      guideCtx.moveTo(128, 152);
      guideCtx.quadraticCurveTo(68, 118, 72, 78);
      guideCtx.quadraticCurveTo(108, 92, 128, 152);
      guideCtx.stroke();
      // Wave bands
      guideCtx.lineWidth = 4;
      for (let row = 0; row < 3; row++) {
        const y = 178 + row * 19;
        guideCtx.beginPath();
        for (let x = 36; x <= 220; x += 12) {
          const wy = y + Math.sin(x * 0.08 + row) * 6;
          if (x === 36) guideCtx.moveTo(x, wy);
          else guideCtx.lineTo(x, wy);
        }
        guideCtx.stroke();
      }
    }

    const px = guideCtx.getImageData(0, 0, RES, RES).data;
    for (let i = 0; i < RES * RES; i++) {
      guideBuf[i] = px[i * 4] / 255;
    }
    state.texDirty = true;
    state.hudDirty = true;
  }

  /* ------------------------------------------------------------------
   * Carving, Inking, and Burnishing Brushes
   * ------------------------------------------------------------------ */
  function pushUndo() {
    undoStack.push(new Float32Array(carveBuf));
    if (undoStack.length > 24) undoStack.shift();
  }

  function applyCarveAt(u, v, gougeType) {
    const cx = u * (RES - 1);
    const cy = v * (RES - 1);
    const radius = gougeType === "broad" ? 11.5 : gougeType === "u" ? 5.6 : 2.8;
    const strength = gougeType === "broad" ? 0.95 : 0.92;
    const r2 = radius * radius;
    const minX = Math.max(0, Math.floor(cx - radius));
    const maxX = Math.min(RES - 1, Math.ceil(cx + radius));
    const minY = Math.max(0, Math.floor(cy - radius));
    const maxY = Math.min(RES - 1, Math.ceil(cy + radius));

    for (let y = minY; y <= maxY; y++) {
      const row = y * RES;
      const dy = y - cy;
      for (let x = minX; x <= maxX; x++) {
        const dx = x - cx;
        const d2 = dx * dx + dy * dy;
        if (d2 <= r2) {
          const falloff = 1 - Math.sqrt(d2) / radius;
          const profile = gougeType === "v" ? falloff : Math.sqrt(falloff);
          const idx = row + x;
          const next = Math.min(1, carveBuf[idx] + profile * strength * 0.65);
          if (next > carveBuf[idx]) {
            carveBuf[idx] = next;
            inkBuf[idx] *= 1 - next * 0.92;
          }
        }
      }
    }
    state.meshDirty = true;
    state.texDirty = true;
    state.hudDirty = true;
  }

  function strokeCarve(u0, v0, u1, v1, gougeType) {
    const dist = Math.hypot((u1 - u0) * RES, (v1 - v0) * RES);
    const stepPx = gougeType === "v" ? 1.2 : 2.2;
    const steps = Math.max(1, Math.ceil(dist / stepPx));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      applyCarveAt(u0 + (u1 - u0) * t, v0 + (v1 - v0) * t, gougeType);
    }
  }

  function applyBrayerInkAt(u, v) {
    // Wide cylindrical roller stripe perpendicular to drag (spanning ~0.24 width)
    const cx = u * (RES - 1);
    const cy = v * (RES - 1);
    const rx = 38;
    const ry = 18;
    const minX = Math.max(0, Math.floor(cx - rx));
    const maxX = Math.min(RES - 1, Math.ceil(cx + rx));
    const minY = Math.max(0, Math.floor(cy - ry));
    const maxY = Math.min(RES - 1, Math.ceil(cy + ry));

    for (let y = minY; y <= maxY; y++) {
      const row = y * RES;
      const ny = (y - cy) / ry;
      for (let x = minX; x <= maxX; x++) {
        const nx = (x - cx) / rx;
        const edge = Math.max(0, 1 - Math.pow(nx, 4)) * Math.max(0, 1 - ny * ny);
        if (edge > 0.01) {
          const idx = row + x;
          // Raised plateau catches ink cleanly; deep carved grooves stay clear
          const reliefMask = Math.max(0, 1 - carveBuf[idx] * 1.45);
          if (reliefMask > 0.02) {
            inkBuf[idx] = Math.min(1, inkBuf[idx] + edge * reliefMask * 0.28);
          }
        }
      }
    }
    state.texDirty = true;
    state.hudDirty = true;
  }

  function strokeBrayer(u0, v0, u1, v1) {
    const dist = Math.hypot((u1 - u0) * RES, (v1 - v0) * RES);
    const steps = Math.max(1, Math.ceil(dist / 6));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      applyBrayerInkAt(u0 + (u1 - u0) * t, v0 + (v1 - v0) * t);
    }
    updateInkMeter();
  }

  function applyBarenAt(u, v) {
    const cx = u * (RES - 1);
    const cy = v * (RES - 1);
    const r = 34;
    const r2 = r * r;
    const minX = Math.max(0, Math.floor(cx - r));
    const maxX = Math.min(RES - 1, Math.ceil(cx + r));
    const minY = Math.max(0, Math.floor(cy - r));
    const maxY = Math.min(RES - 1, Math.ceil(cy + r));

    for (let y = minY; y <= maxY; y++) {
      const row = y * RES;
      const dy = y - cy;
      for (let x = minX; x <= maxX; x++) {
        const dx = x - cx;
        const d2 = dx * dx + dy * dy;
        if (d2 <= r2) {
          const f = 1 - Math.sqrt(d2) / r;
          const idx = row + x;
          burnishBuf[idx] = Math.min(1, burnishBuf[idx] + Math.sqrt(f) * 0.42);
        }
      }
    }
    state.texDirty = true;
    state.hudDirty = true;
  }

  function strokeBaren(u0, v0, u1, v1) {
    const dist = Math.hypot((u1 - u0) * RES, (v1 - v0) * RES);
    const steps = Math.max(1, Math.ceil(dist / 8));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      applyBarenAt(u0 + (u1 - u0) * t, v0 + (v1 - v0) * t);
    }
    updateBurnishMeter();
  }

  function updateInkMeter() {
    let raised = 0;
    let inked = 0;
    for (let i = 0; i < RES * RES; i += 4) {
      if (carveBuf[i] < 0.35) {
        raised += 1;
        inked += inkBuf[i];
      }
    }
    const pct = raised > 0 ? Math.min(100, Math.round((inked / raised) * 100)) : 0;
    if (inkPctLabel) inkPctLabel.textContent = `${pct}%`;
    if (inkPctBar) inkPctBar.style.width = `${pct}%`;
  }

  function updateBurnishMeter() {
    let total = 0;
    let count = 0;
    for (let i = 0; i < RES * RES; i += 4) {
      total += burnishBuf[i];
      count += 1;
    }
    const pct = count > 0 ? Math.min(100, Math.round((total / count) * 100)) : 0;
    if (burnishPctLabel) burnishPctLabel.textContent = `${pct}%`;
    if (burnishPctBar) burnishPctBar.style.width = `${pct}%`;
  }

  /* ------------------------------------------------------------------
   * 2D Mirror HUD Updater & 1/1 Fine-Art Print PNG Exporter
   * ------------------------------------------------------------------ */
  function updateMirrorHud() {
    if (!state.hudDirty) return;
    state.hudDirty = false;

    const w = hudBlockCanvas.width;
    const h = hudBlockCanvas.height;
    const [ir, ig, ib] = state.inkRgb;
    const bImg = hudBlockCtx.createImageData(w, h);
    const pImg = hudPrintCtx.createImageData(w, h);

    for (let py = 0; py < h; py++) {
      const sy = Math.min(RES - 1, Math.floor((py / h) * RES));
      for (let px = 0; px < w; px++) {
        const sx = Math.min(RES - 1, Math.floor((px / w) * RES));
        const srcIdx = sy * RES + sx;
        const c = carveBuf[srcIdx];
        const k = inkBuf[srcIdx];
        const g = state.showTrace ? guideBuf[srcIdx] : 0;

        // Left HUD: Lino block (unflipped)
        let r = 136 * (1 - c) + 225 * c;
        let gr = 120 * (1 - c) + 214 * c;
        let b = 104 * (1 - c) + 196 * c;
        if (g > 0.08 && c < 0.3) {
          r = r * (1 - g * 0.45) + 45 * g * 0.45;
          gr = gr * (1 - g * 0.45) + 42 * g * 0.45;
          b = b * (1 - g * 0.45) + 38 * g * 0.45;
        }
        const effectiveInk = k * Math.max(0, 1 - c * 1.15);
        r = r * (1 - effectiveInk) + ir * 255 * effectiveInk;
        gr = gr * (1 - effectiveInk) + ig * 255 * effectiveInk;
        b = b * (1 - effectiveInk) + ib * 255 * effectiveInk;

        const outIdx = (py * w + px) * 4;
        bImg.data[outIdx] = Math.round(r);
        bImg.data[outIdx + 1] = Math.round(gr);
        bImg.data[outIdx + 2] = Math.round(b);
        bImg.data[outIdx + 3] = 255;

        // Right HUD: Mirrored print (horizontally flipped!)
        const mx = w - 1 - px;
        const mirOutIdx = (py * w + mx) * 4;
        // Preview shows full potential ink contrast (or inked strength once inked)
        const previewInk = k > 0.04 ? effectiveInk * Math.max(0.35, burnishBuf[srcIdx]) : (1 - c) * 0.85;
        const pr = 247 * (1 - previewInk) + ir * 255 * previewInk;
        const pg = 241 * (1 - previewInk) + ig * 255 * previewInk;
        const pb = 228 * (1 - previewInk) + ib * 255 * previewInk;
        pImg.data[mirOutIdx] = Math.round(pr);
        pImg.data[mirOutIdx + 1] = Math.round(pg);
        pImg.data[mirOutIdx + 2] = Math.round(pb);
        pImg.data[mirOutIdx + 3] = 255;
      }
    }

    hudBlockCtx.putImageData(bImg, 0, 0);
    hudPrintCtx.putImageData(pImg, 0, 0);
  }

  function downloadPulledPrintPng() {
    const out = document.createElement("canvas");
    out.width = 760;
    out.height = 960;
    const octx = out.getContext("2d");

    // Cotton paper sheet & subtle plate mark
    octx.fillStyle = "#f7f1e3";
    octx.fillRect(0, 0, out.width, out.height);
    octx.strokeStyle = "rgba(120, 108, 92, 0.28)";
    octx.lineWidth = 2;
    octx.strokeRect(88, 96, 584, 728);

    // Mirrored fine-art impression inside plate mark
    const off = document.createElement("canvas");
    off.width = RES;
    off.height = RES;
    const fctx = off.getContext("2d");
    const img = fctx.createImageData(RES, RES);
    const [ir, ig, ib] = state.inkRgb;

    for (let y = 0; y < RES; y++) {
      for (let x = 0; x < RES; x++) {
        const src = y * RES + (RES - 1 - x);
        const c = carveBuf[src];
        const k = inkBuf[src] > 0.04 ? inkBuf[src] : 0.92;
        const press = Math.max(0.45, burnishBuf[src] > 0.02 ? burnishBuf[src] : 0.92);
        const grain = 0.94 + Math.sin(x * 0.7 + y * 0.4) * 0.04;
        const inkMix = Math.max(0, Math.min(1, (1 - c * 1.15) * k * press * grain));
        const di = (y * RES + x) * 4;
        img.data[di] = Math.round(247 * (1 - inkMix) + ir * 255 * inkMix);
        img.data[di + 1] = Math.round(241 * (1 - inkMix) + ig * 255 * inkMix);
        img.data[di + 2] = Math.round(228 * (1 - inkMix) + ib * 255 * inkMix);
        img.data[di + 3] = 255;
      }
    }
    fctx.putImageData(img, 0, 0);
    octx.drawImage(off, 90, 98, 580, 724);

    // Pencil printmaker margins below plate mark
    octx.fillStyle = "#5c554c";
    octx.font = "italic 20px Georgia, serif";
    octx.fillText("1/1", 92, 862);
    octx.textAlign = "center";
    octx.fillText("Linocut Studio Proof", 380, 862);
    octx.textAlign = "right";
    octx.fillText("3D Relief Workshop '26", 668, 862);

    const filename = "linocut-relief-study-1-of-1.png";
    if (out.toBlob) {
      out.toBlob((blob) => {
        if (!blob) return;
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.download = filename;
        a.href = url;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(() => URL.revokeObjectURL(url), 4000);
      }, "image/png");
    } else {
      const a = document.createElement("a");
      a.download = filename;
      a.href = out.toDataURL("image/png");
      a.click();
    }
  }

  /* ------------------------------------------------------------------
   * Minimal Linear Algebra Helpers (4x4 Matrix, LookAt, Perspective, Inverse)
   * ------------------------------------------------------------------ */
  const Mat4 = {
    identity() {
      return new Float32Array([1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1]);
    },
    mul(a, b) {
      const o = new Float32Array(16);
      for (let c = 0; c < 4; c++) {
        for (let r = 0; r < 4; r++) {
          o[c * 4 + r] =
            a[0 * 4 + r] * b[c * 4 + 0] +
            a[1 * 4 + r] * b[c * 4 + 1] +
            a[2 * 4 + r] * b[c * 4 + 2] +
            a[3 * 4 + r] * b[c * 4 + 3];
        }
      }
      return o;
    },
    translate(x, y, z) {
      const m = this.identity();
      m[12] = x; m[13] = y; m[14] = z;
      return m;
    },
    rotateX(rad) {
      const c = Math.cos(rad), s = Math.sin(rad);
      return new Float32Array([1,0,0,0, 0,c,s,0, 0,-s,c,0, 0,0,0,1]);
    },
    rotateY(rad) {
      const c = Math.cos(rad), s = Math.sin(rad);
      return new Float32Array([c,0,-s,0, 0,1,0,0, s,0,c,0, 0,0,0,1]);
    },
    rotateZ(rad) {
      const c = Math.cos(rad), s = Math.sin(rad);
      return new Float32Array([c,s,0,0, -s,c,0,0, 0,0,1,0, 0,0,0,1]);
    },
    perspective(fovY, aspect, near, far) {
      const f = 1 / Math.tan(fovY * 0.5);
      const nf = 1 / (near - far);
      return new Float32Array([
        f / aspect, 0, 0, 0,
        0, f, 0, 0,
        0, 0, (far + near) * nf, -1,
        0, 0, 2 * far * near * nf, 0
      ]);
    },
    lookAt(eye, target, up) {
      let zx = eye[0] - target[0], zy = eye[1] - target[1], zz = eye[2] - target[2];
      let zlen = Math.hypot(zx, zy, zz) || 1;
      zx /= zlen; zy /= zlen; zz /= zlen;
      let xx = up[1] * zz - up[2] * zy;
      let xy = up[2] * zx - up[0] * zz;
      let xz = up[0] * zy - up[1] * zx;
      let xlen = Math.hypot(xx, xy, xz) || 1;
      xx /= xlen; xy /= xlen; xz /= xlen;
      const yx = zy * xz - zz * xy;
      const yy = zz * xx - zx * xz;
      const yz = zx * xy - zy * xx;
      return new Float32Array([
        xx, yx, zx, 0,
        xy, yy, zy, 0,
        xz, yz, zz, 0,
        -(xx * eye[0] + xy * eye[1] + xz * eye[2]),
        -(yx * eye[0] + yy * eye[1] + yz * eye[2]),
        -(zx * eye[0] + zy * eye[1] + zz * eye[2]),
        1
      ]);
    },
    invert(m) {
      const inv = new Float32Array(16);
      inv[0] = m[5]*m[10]*m[15] - m[5]*m[11]*m[14] - m[9]*m[6]*m[15] + m[9]*m[7]*m[14] + m[13]*m[6]*m[11] - m[13]*m[7]*m[10];
      inv[4] = -m[4]*m[10]*m[15] + m[4]*m[11]*m[14] + m[8]*m[6]*m[15] - m[8]*m[7]*m[14] - m[12]*m[6]*m[11] + m[12]*m[7]*m[10];
      inv[8] = m[4]*m[9]*m[15] - m[4]*m[11]*m[13] - m[8]*m[5]*m[15] + m[8]*m[7]*m[13] + m[12]*m[5]*m[11] - m[12]*m[7]*m[9];
      inv[12] = -m[4]*m[9]*m[14] + m[4]*m[10]*m[13] + m[8]*m[5]*m[14] - m[8]*m[6]*m[13] - m[12]*m[5]*m[10] + m[12]*m[6]*m[9];
      inv[1] = -m[1]*m[10]*m[15] + m[1]*m[11]*m[14] + m[9]*m[2]*m[15] - m[9]*m[3]*m[14] - m[13]*m[2]*m[11] + m[13]*m[3]*m[10];
      inv[5] = m[0]*m[10]*m[15] - m[0]*m[11]*m[14] - m[8]*m[2]*m[15] + m[8]*m[3]*m[14] + m[12]*m[2]*m[11] - m[12]*m[3]*m[10];
      inv[9] = -m[0]*m[9]*m[15] + m[0]*m[11]*m[13] + m[8]*m[1]*m[15] - m[8]*m[3]*m[13] - m[12]*m[1]*m[11] + m[12]*m[3]*m[9];
      inv[13] = m[0]*m[9]*m[14] - m[0]*m[10]*m[13] - m[8]*m[1]*m[14] + m[8]*m[2]*m[13] + m[12]*m[1]*m[10] - m[12]*m[2]*m[9];
      inv[2] = m[1]*m[6]*m[15] - m[1]*m[7]*m[14] - m[5]*m[2]*m[15] + m[5]*m[3]*m[14] + m[13]*m[2]*m[7] - m[13]*m[3]*m[6];
      inv[6] = -m[0]*m[6]*m[15] + m[0]*m[7]*m[14] + m[4]*m[2]*m[15] - m[4]*m[3]*m[14] - m[12]*m[2]*m[7] + m[12]*m[3]*m[6];
      inv[10] = m[0]*m[5]*m[15] - m[0]*m[7]*m[13] - m[4]*m[1]*m[15] + m[4]*m[3]*m[13] + m[12]*m[1]*m[7] - m[12]*m[3]*m[5];
      inv[14] = -m[0]*m[5]*m[14] + m[0]*m[6]*m[13] + m[4]*m[1]*m[14] - m[4]*m[2]*m[13] - m[12]*m[1]*m[6] + m[12]*m[2]*m[5];
      inv[3] = -m[1]*m[6]*m[11] + m[1]*m[7]*m[10] + m[5]*m[2]*m[11] - m[5]*m[3]*m[10] - m[9]*m[2]*m[7] + m[9]*m[3]*m[6];
      inv[7] = m[0]*m[6]*m[11] - m[0]*m[7]*m[10] - m[4]*m[2]*m[11] + m[4]*m[3]*m[10] + m[8]*m[2]*m[7] - m[8]*m[3]*m[6];
      inv[11] = -m[0]*m[5]*m[11] + m[0]*m[7]*m[9] + m[4]*m[1]*m[11] - m[4]*m[3]*m[9] - m[8]*m[1]*m[7] + m[8]*m[3]*m[5];
      inv[15] = m[0]*m[5]*m[10] - m[0]*m[6]*m[9] - m[4]*m[1]*m[10] + m[4]*m[2]*m[9] + m[8]*m[1]*m[6] - m[8]*m[2]*m[5];
      let det = m[0]*inv[0] + m[1]*inv[4] + m[2]*inv[8] + m[3]*inv[12];
      if (!det) return null;
      det = 1 / det;
      for (let i = 0; i < 16; i++) inv[i] *= det;
      return inv;
    }
  };

  /* ------------------------------------------------------------------
   * Procedural 3D Geometry Builders (Box, Lathe, Cylinder)
   * ------------------------------------------------------------------ */
  function createBoxMesh(glCtx, w, h, d) {
    const hw = w / 2, hh = h / 2, hd = d / 2;
    const faces = [
      // +Z front
      { n: [0,0,1], p: [[-hw,-hh,hd],[hw,-hh,hd],[hw,hh,hd],[-hw,hh,hd]] },
      // -Z back
      { n: [0,0,-1], p: [[hw,-hh,-hd],[-hw,-hh,-hd],[-hw,hh,-hd],[hw,hh,-hd]] },
      // +Y top
      { n: [0,1,0], p: [[-hw,hh,hd],[hw,hh,hd],[hw,hh,-hd],[-hw,hh,-hd]] },
      // -Y bottom
      { n: [0,-1,0], p: [[-hw,-hh,-hd],[hw,-hh,-hd],[hw,-hh,hd],[-hw,-hh,hd]] },
      // +X right
      { n: [1,0,0], p: [[hw,-hh,hd],[hw,-hh,-hd],[hw,hh,-hd],[hw,hh,hd]] },
      // -X left
      { n: [-1,0,0], p: [[-hw,-hh,-hd],[-hw,-hh,hd],[-hw,hh,hd],[-hw,hh,-hd]] }
    ];
    const verts = [];
    const idx = [];
    faces.forEach((f, fi) => {
      const base = fi * 4;
      const uvs = [[0,0],[1,0],[1,1],[0,1]];
      for (let i = 0; i < 4; i++) {
        verts.push(f.p[i][0], f.p[i][1], f.p[i][2], f.n[0], f.n[1], f.n[2], uvs[i][0], uvs[i][1]);
      }
      idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
    });
    return uploadMesh(glCtx, new Float32Array(verts), new Uint16Array(idx));
  }

  function createLatheMesh(glCtx, profile, segs = 28, axis = "y") {
    // profile: [[radius, offset], ...] ordered bottom -> top
    const verts = [];
    const idx = [];
    for (let i = 0; i < profile.length; i++) {
      const [r, y] = profile[i];
      const prev = profile[Math.max(0, i - 1)];
      const next = profile[Math.min(profile.length - 1, i + 1)];
      const dr = next[0] - prev[0];
      const dy = next[1] - prev[1];
      const nLen = Math.hypot(dr, dy) || 1;
      const nr = dy / nLen;
      const ny = -dr / nLen;

      for (let s = 0; s <= segs; s++) {
        const a = (s / segs) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        const px = r * ca, pz = r * sa;
        const nx = nr * ca, nz = nr * sa;
        if (axis === "x") {
          verts.push(y, px, -pz, ny, nx, -nz, s / segs, i / (profile.length - 1));
        } else {
          verts.push(px, y, pz, nx, ny, nz, s / segs, i / (profile.length - 1));
        }
      }
    }
    const stride = segs + 1;
    for (let i = 0; i < profile.length - 1; i++) {
      for (let s = 0; s < segs; s++) {
        const a = i * stride + s;
        const b = a + 1;
        const c = (i + 1) * stride + s;
        const d = c + 1;
        idx.push(a, c, b, b, c, d);
      }
    }
    return uploadMesh(glCtx, new Float32Array(verts), new Uint16Array(idx));
  }

  function uploadMesh(glCtx, verts, idx, dynamic = false) {
    const vbo = glCtx.createBuffer();
    glCtx.bindBuffer(glCtx.ARRAY_BUFFER, vbo);
    glCtx.bufferData(glCtx.ARRAY_BUFFER, verts, dynamic ? glCtx.DYNAMIC_DRAW : glCtx.STATIC_DRAW);
    const ibo = glCtx.createBuffer();
    glCtx.bindBuffer(glCtx.ELEMENT_ARRAY_BUFFER, ibo);
    glCtx.bufferData(glCtx.ELEMENT_ARRAY_BUFFER, idx, glCtx.STATIC_DRAW);
    return { vbo, ibo, count: idx.length, verts, idx };
  }

  /* ------------------------------------------------------------------
   * WebGL Scene Setup, Shaders & 3D Tool Assemblies
   * ------------------------------------------------------------------ */
  if (!gl) {
    canvasStage.innerHTML = "<div style='padding:2rem;text-align:center'>WebGL 3D is unavailable in this browser. The live 2D mirror tools on the right still work interactively!</div>";
    drawMotifGuide(state.motif);
    updateMirrorHud();
    return;
  }

  const vsSrc = `
    attribute vec3 a_pos;
    attribute vec3 a_normal;
    attribute vec2 a_uv;
    uniform mat4 u_mvp;
    uniform mat4 u_model;
    varying vec3 v_worldPos;
    varying vec3 v_normal;
    varying vec2 v_uv;
    void main() {
      vec4 wp = u_model * vec4(a_pos, 1.0);
      v_worldPos = wp.xyz;
      v_normal = normalize(mat3(u_model) * a_normal);
      v_uv = a_uv;
      gl_Position = u_mvp * vec4(a_pos, 1.0);
    }
  `;

  const fsSrc = `
    precision highp float;
    varying vec3 v_worldPos;
    varying vec3 v_normal;
    varying vec2 v_uv;

    uniform int u_mode;         // 0=solid, 1=blockTop, 2=paperPeel, 3=benchMat
    uniform vec3 u_color;
    uniform vec3 u_inkColor;
    uniform vec3 u_eyePos;
    uniform float u_shininess;
    uniform float u_specStr;
    uniform float u_showTrace;
    uniform float u_darkTheme;
    uniform sampler2D u_stateTex;

    void main() {
      vec3 N = normalize(v_normal);
      if (u_mode == 2 && !gl_FrontFacing) {
        N = -N;
      }

      vec3 base = u_color;
      float shine = u_shininess;
      float specAmp = u_specStr;

      if (u_mode == 3) {
        // Studio cutting mat with subtle 0.25-unit grid lines
        float gx = abs(fract(v_worldPos.x * 2.0) - 0.5);
        float gz = abs(fract(v_worldPos.z * 2.0) - 0.5);
        float line = (gx > 0.485 || gz > 0.485) ? 1.0 : 0.0;
        vec3 matBg = mix(vec3(0.89, 0.85, 0.78), vec3(0.11, 0.11, 0.10), u_darkTheme);
        vec3 matLn = mix(vec3(0.79, 0.75, 0.67), vec3(0.18, 0.17, 0.15), u_darkTheme);
        base = mix(matBg, matLn, line * 0.65);
      } else if (u_mode == 1) {
        // 3D Carved & Inked Linoleum Top
        vec4 st = texture2D(u_stateTex, v_uv);
        float carve = st.r;
        float ink = st.g;
        float trace = st.a * u_showTrace;

        // Battleship warm gray-brown lino surface vs light cream inner core
        vec3 linoTop = vec3(0.54, 0.48, 0.42);
        vec3 linoCut = vec3(0.88, 0.83, 0.74);
        base = mix(linoTop, linoCut, smoothstep(0.08, 0.45, carve));

        // Subtle charcoal sketch transfer outline on uncut plateau
        if (trace > 0.05 && carve < 0.3) {
          base = mix(base, vec3(0.16, 0.14, 0.12), trace * 0.48);
        }

        // Raised wet ink coat catches specular spotlight
        float inkMask = clamp(ink * (1.0 - smoothstep(0.06, 0.38, carve)), 0.0, 1.0);
        base = mix(base, u_inkColor, inkMask);
        shine = mix(10.0, 68.0, inkMask);
        specAmp = mix(0.06, 0.55, inkMask);
      } else if (u_mode == 2) {
        // Double-sided Washi / Cotton Paper Sheet
        vec4 st = texture2D(u_stateTex, v_uv);
        float carve = st.r;
        float ink = st.g;
        float burnish = st.b;
        float grain = fract(sin(dot(v_uv * 220.0, vec2(12.9898, 78.233))) * 43758.5453);
        vec3 paperCream = vec3(0.968, 0.945, 0.892) - grain * 0.02;

        // Keep overhang margin outside block plate-mark uninked
        float marginX = step(0.07, v_uv.x) * step(v_uv.x, 0.93);
        float marginY = step(0.06, v_uv.y) * step(v_uv.y, 0.94);
        float inPlate = marginX * marginY;

        if (gl_FrontFacing) {
          // Back of paper facing upward while flat on block: subtle burnish rub mark
          float plateEdge = (abs(v_uv.x - 0.07) < 0.008 || abs(v_uv.x - 0.93) < 0.008 ||
                             abs(v_uv.y - 0.06) < 0.008 || abs(v_uv.y - 0.94) < 0.008) ? inPlate : 0.0;
          base = paperCream * (1.0 - burnish * inPlate * 0.055) - plateEdge * 0.05;
        } else {
          // Printed face revealed as the paper peels upward & opens rightward!
          vec2 blockUv = clamp((v_uv - vec2(0.07, 0.06)) / vec2(0.86, 0.88), 0.0, 1.0);
          vec4 bst = texture2D(u_stateTex, blockUv);
          float bCarve = bst.r;
          float bInk = bst.g;
          float bBurnish = bst.b;
          float transferStrength = clamp((1.0 - bCarve * 1.2) * bInk * (0.18 + 0.82 * bBurnish), 0.0, 1.0) * inPlate;
          // Slight handmade texture tooth break on lighter pressure
          transferStrength *= (0.86 + 0.14 * grain + 0.1 * bBurnish);
          base = mix(paperCream, u_inkColor, clamp(transferStrength, 0.0, 1.0));
          // Faint plate mark border
          float bevel = (abs(v_uv.x - 0.07) < 0.006 || abs(v_uv.x - 0.93) < 0.006 ||
                         abs(v_uv.y - 0.06) < 0.006 || abs(v_uv.y - 0.94) < 0.006) ? 0.08 : 0.0;
          base -= bevel;
          shine = mix(8.0, 32.0, transferStrength);
          specAmp = mix(0.04, 0.22, transferStrength);
        }
      }

      // Studio 3-point lighting
      vec3 V = normalize(u_eyePos - v_worldPos);
      vec3 L1 = normalize(vec3(2.4, 3.8, 2.2));
      vec3 L2 = normalize(vec3(-2.6, 1.6, -1.8));
      vec3 H1 = normalize(L1 + V);

      float diff1 = max(dot(N, L1), 0.0);
      float diff2 = max(dot(N, L2), 0.0);
      float spec = pow(max(dot(N, H1), 0.0001), max(shine, 1.0)) * specAmp;
      float amb = 0.36;

      vec3 col = base * (amb + diff1 * 0.62 + diff2 * 0.20) + vec3(spec);
      gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
    }
  `;

  function makeShader(type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      console.error("Shader error:", gl.getShaderInfoLog(s));
      return null;
    }
    return s;
  }

  const prog = gl.createProgram();
  const vs = makeShader(gl.VERTEX_SHADER, vsSrc);
  const fs = makeShader(gl.FRAGMENT_SHADER, fsSrc);
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  gl.useProgram(prog);

  const locPos = gl.getAttribLocation(prog, "a_pos");
  const locNorm = gl.getAttribLocation(prog, "a_normal");
  const locUv = gl.getAttribLocation(prog, "a_uv");
  const uMvp = gl.getUniformLocation(prog, "u_mvp");
  const uModel = gl.getUniformLocation(prog, "u_model");
  const uMode = gl.getUniformLocation(prog, "u_mode");
  const uColor = gl.getUniformLocation(prog, "u_color");
  const uInkColor = gl.getUniformLocation(prog, "u_inkColor");
  const uEyePos = gl.getUniformLocation(prog, "u_eyePos");
  const uShininess = gl.getUniformLocation(prog, "u_shininess");
  const uSpecStr = gl.getUniformLocation(prog, "u_specStr");
  const uShowTrace = gl.getUniformLocation(prog, "u_showTrace");
  const uDarkTheme = gl.getUniformLocation(prog, "u_darkTheme");
  const uStateTex = gl.getUniformLocation(prog, "u_stateTex");

  gl.enableVertexAttribArray(locPos);
  gl.enableVertexAttribArray(locNorm);
  gl.enableVertexAttribArray(locUv);

  // Block State Texture (256x256 RGBA: R=carve, G=ink, B=burnish, A=traceGuide)
  const stateBytes = new Uint8Array(RES * RES * 4);
  const stateTex = gl.createTexture();
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, stateTex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.uniform1i(uStateTex, 0);

  // Studio Desk, Block Base, Subdivided Carved Relief Grid (76x76), Peel Paper (36x32)
  const deskMesh = createBoxMesh(gl, 7.6, 0.14, 7.6);
  const blockBaseMesh = createBoxMesh(gl, BLOCK_W * 2, BLOCK_THICK - 0.015, BLOCK_H * 2);

  const G_SEG = 76;
  const blockTopVerts = new Float32Array((G_SEG + 1) * (G_SEG + 1) * 8);
  const blockTopIdx = [];
  for (let z = 0; z < G_SEG; z++) {
    for (let x = 0; x < G_SEG; x++) {
      const a = z * (G_SEG + 1) + x;
      const b = a + 1;
      const c = (z + 1) * (G_SEG + 1) + x;
      const d = c + 1;
      blockTopIdx.push(a, c, b, b, c, d);
    }
  }
  const blockTopMesh = uploadMesh(gl, blockTopVerts, new Uint16Array(blockTopIdx), true);

  const P_U = 36;
  const P_V = 24;
  const paperVerts = new Float32Array((P_U + 1) * (P_V + 1) * 8);
  const paperIdx = [];
  for (let v = 0; v < P_V; v++) {
    for (let u = 0; u < P_U; u++) {
      const a = v * (P_U + 1) + u;
      const b = a + 1;
      const c = (v + 1) * (P_U + 1) + u;
      const d = c + 1;
      paperIdx.push(a, c, b, b, c, d);
    }
  }
  const paperMesh = uploadMesh(gl, paperVerts, new Uint16Array(paperIdx), true);

  // Procedural 3D Tools (Gouge tip starts cleanly at y=0 so tilting rotates right around the blade tip!)
  // 1. Gouge (Sculpted tip y=0 -> Steel shank -> Brass ferrule -> Pear hardwood handle)
  const gougeBladeMesh = createLatheMesh(gl, [
    [0.001, 0.0], [0.012, 0.015], [0.032, 0.09], [0.022, 0.16], [0.022, 0.41], [0.001, 0.41]
  ], 18);
  const gougeFerruleMesh = createLatheMesh(gl, [
    [0.001, 0.41], [0.044, 0.41], [0.049, 0.43], [0.047, 0.50], [0.001, 0.50]
  ], 22);
  const gougeHandleMesh = createLatheMesh(gl, [
    [0.001, 0.50], [0.046, 0.50], [0.052, 0.56], [0.088, 0.69],
    [0.112, 0.84], [0.106, 0.96], [0.068, 1.05], [0.012, 1.09], [0.001, 1.09]
  ], 24);

  // 2. Rubber Brayer (Turned wooden grip + U-yoke + Rotating rubber roller)
  const brayerGripMesh = createLatheMesh(gl, [
    [0.005, 0.0], [0.055, 0.02], [0.068, 0.14], [0.058, 0.32], [0.036, 0.44], [0.005, 0.45]
  ], 22);
  const brayerArmMesh = createBoxMesh(gl, 0.024, 0.022, 0.24);
  const brayerCrossMesh = createBoxMesh(gl, 0.72, 0.024, 0.024);
  const brayerSideMesh = createBoxMesh(gl, 0.022, 0.022, 0.14);
  const brayerRollerMesh = createLatheMesh(gl, [
    [0.001, -0.34], [0.115, -0.34], [0.118, 0.0], [0.115, 0.34], [0.001, 0.34]
  ], 28, "x");

  // 3. Japanese Bamboo Baren (Circular bamboo disk + cord arch handle)
  const barenDiskMesh = createLatheMesh(gl, [
    [0.001, 0.0], [0.27, 0.0], [0.285, 0.025], [0.275, 0.065], [0.24, 0.08], [0.001, 0.08]
  ], 32);
  const barenRimMesh = createLatheMesh(gl, [
    [0.24, 0.075], [0.285, 0.062], [0.285, 0.025], [0.24, 0.075]
  ], 32);
  const barenStrapMesh = createBoxMesh(gl, 0.42, 0.045, 0.08);

  /* ------------------------------------------------------------------
   * Dynamic Geometry Updaters (Block Heightfield & 3D Paper Peel)
   * ------------------------------------------------------------------ */
  function sampleBuf(buf, u, v) {
    const fx = Math.max(0, Math.min(RES - 1, u * (RES - 1)));
    const fy = Math.max(0, Math.min(RES - 1, v * (RES - 1)));
    const x0 = Math.floor(fx), y0 = Math.floor(fy);
    const x1 = Math.min(RES - 1, x0 + 1), y1 = Math.min(RES - 1, y0 + 1);
    const tx = fx - x0, ty = fy - y0;
    const a = buf[y0 * RES + x0];
    const b = buf[y0 * RES + x1];
    const c = buf[y1 * RES + x0];
    const d = buf[y1 * RES + x1];
    return (a * (1 - tx) + b * tx) * (1 - ty) + (c * (1 - tx) + d * tx) * ty;
  }

  function rebuildBlockReliefMesh() {
    if (!state.meshDirty) return;
    state.meshDirty = false;
    const stride = G_SEG + 1;
    const topY = BLOCK_THICK * 0.5;
    const carveDepth = 0.068;

    for (let z = 0; z <= G_SEG; z++) {
      const v = z / G_SEG;
      const wz = -BLOCK_H + v * (BLOCK_H * 2);
      for (let x = 0; x <= G_SEG; x++) {
        const u = x / G_SEG;
        const wx = -BLOCK_W + u * (BLOCK_W * 2);
        const c = sampleBuf(carveBuf, u, v);
        const wy = topY - c * carveDepth;

        // Finite difference normal for sharp rim lighting on gouge walls
        const du = 1 / G_SEG;
        const hL = topY - sampleBuf(carveBuf, Math.max(0, u - du), v) * carveDepth;
        const hR = topY - sampleBuf(carveBuf, Math.min(1, u + du), v) * carveDepth;
        const hU = topY - sampleBuf(carveBuf, u, Math.max(0, v - du)) * carveDepth;
        const hD = topY - sampleBuf(carveBuf, u, Math.min(1, v + du)) * carveDepth;
        const dx = (2 * BLOCK_W) * du * 2;
        const dz = (2 * BLOCK_H) * du * 2;
        let nx = (hL - hR) / dx;
        let nz = (hU - hD) / dz;
        let ny = 1.0;
        const nLen = Math.hypot(nx, ny, nz) || 1;
        nx /= nLen; ny /= nLen; nz /= nLen;

        const ptr = (z * stride + x) * 8;
        blockTopVerts[ptr] = wx;
        blockTopVerts[ptr + 1] = wy;
        blockTopVerts[ptr + 2] = wz;
        blockTopVerts[ptr + 3] = nx;
        blockTopVerts[ptr + 4] = ny;
        blockTopVerts[ptr + 5] = nz;
        blockTopVerts[ptr + 6] = u;
        blockTopVerts[ptr + 7] = v;
      }
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, blockTopMesh.vbo);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, blockTopVerts);
  }

  function uploadStateTexture() {
    if (!state.texDirty) return;
    state.texDirty = false;
    for (let i = 0; i < RES * RES; i++) {
      const p = i * 4;
      stateBytes[p] = Math.round(carveBuf[i] * 255);
      stateBytes[p + 1] = Math.round(inkBuf[i] * 255);
      stateBytes[p + 2] = Math.round(burnishBuf[i] * 255);
      stateBytes[p + 3] = Math.round(guideBuf[i] * 255);
    }
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, stateTex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, RES, RES, 0, gl.RGBA, gl.UNSIGNED_BYTE, stateBytes);
  }

  function updatePaperPeelMesh(peel) {
    // Physical arc-length peel from left edge (u=0) flipping open rightward (u=1 hinge)
    const pw = BLOCK_W * 1.16;
    const ph = BLOCK_H * 1.14;
    const segLen = (2 * pw) / P_U;
    const stride = P_U + 1;

    // Anchor x at right edge of block, rising slightly as final edge separates
    const hingeX = pw + 0.14 * peel;
    const hingeY = BLOCK_THICK * 0.5 + 0.015 + 0.07 * peel;

    // Sweep curl wave from u=0 -> u=1 as peel goes 0 -> 1
    const peelFront = -0.1 + 1.48 * peel;
    const finalOpenPhi = 0.44 * peel; // opens rightward & tilts ~25 deg off table at 100%

    const colX = new Float32Array(P_U + 1);
    const colY = new Float32Array(P_U + 1);
    const colPhi = new Float32Array(P_U + 1);

    colX[P_U] = hingeX;
    colY[P_U] = hingeY;
    colPhi[P_U] = Math.PI;

    for (let i = P_U - 1; i >= 0; i--) {
      const u = i / P_U;
      const t = Math.max(0, Math.min(1, (peelFront - u) / 0.58));
      const smooth = t * t * (3 - 2 * t);
      const phi = Math.PI * (1 - smooth) + finalOpenPhi * smooth;
      colPhi[i] = phi;
      colX[i] = colX[i + 1] + Math.cos(phi) * segLen;
      colY[i] = colY[i + 1] + Math.sin(phi) * segLen;
    }

    for (let vIdx = 0; vIdx <= P_V; vIdx++) {
      const v = vIdx / P_V;
      const wz = -ph + v * (2 * ph);
      // Slight gentle bow near peeled front corners
      for (let uIdx = 0; uIdx <= P_U; uIdx++) {
        const u = uIdx / P_U;
        const cornerCurl = Math.sin(peel * Math.PI) * 0.05 * Math.pow(1 - u, 2) * (v - 0.5);
        const px = colX[uIdx];
        const py = colY[uIdx] + Math.max(0, cornerCurl);
        const pz = wz;

        const phi = colPhi[uIdx];
        const nx = Math.sin(phi);
        const ny = -Math.cos(phi); // At phi=PI: nx=0, ny=+1 (clean top face)
        const ptr = (vIdx * stride + uIdx) * 8;
        paperVerts[ptr] = px;
        paperVerts[ptr + 1] = py;
        paperVerts[ptr + 2] = pz;
        paperVerts[ptr + 3] = nx;
        paperVerts[ptr + 4] = ny;
        paperVerts[ptr + 5] = 0;
        paperVerts[ptr + 6] = u;
        paperVerts[ptr + 7] = v;
      }
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, paperMesh.vbo);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, paperVerts);
  }

  /* ------------------------------------------------------------------
   * Camera, Raycasting & Pointer/Touch Interaction
   * ------------------------------------------------------------------ */
  const cam = {
    yaw: 0.42,
    pitch: 0.78,
    dist: 4.35,
    baseDist: 4.35,
    targetYaw: 0.42,
    targetPitch: 0.78,
    targetDist: 4.35,
    focusX: 0,
    targetFocusX: 0
  };

  let currentVP = Mat4.identity();
  let invVP = Mat4.identity();
  let currentEye = [0, 2, 3];

  const hoverPtr = { active: false, u: 0.5, v: 0.5, wx: 0, wz: 0, velX: 0, rollAngle: 0 };
  let activeDrag = null; // { mode: "orbit"|"tool", prevX, prevY, prevU, prevV, pointerId }

  function bindMesh(m) {
    gl.bindBuffer(gl.ARRAY_BUFFER, m.vbo);
    gl.vertexAttribPointer(locPos, 3, gl.FLOAT, false, 32, 0);
    gl.vertexAttribPointer(locNorm, 3, gl.FLOAT, false, 32, 12);
    gl.vertexAttribPointer(locUv, 2, gl.FLOAT, false, 32, 24);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.ibo);
  }

  function drawMesh(m, modelMat, mode, color, shininess = 24, specStr = 0.22) {
    const mvp = Mat4.mul(currentVP, modelMat);
    gl.uniformMatrix4fv(uMvp, false, mvp);
    gl.uniformMatrix4fv(uModel, false, modelMat);
    gl.uniform1i(uMode, mode);
    gl.uniform3fv(uColor, color);
    gl.uniform1f(uShininess, shininess);
    gl.uniform1f(uSpecStr, specStr);
    bindMesh(m);
    gl.drawElements(gl.TRIANGLES, m.count, gl.UNSIGNED_SHORT, 0);
  }

  function drawGougeAssembly(baseMat) {
    // Orient gouge so local tip touches origin and handle angles upward at 28 deg
    drawMesh(gougeBladeMesh, baseMat, 0, [0.80, 0.83, 0.86], 96, 0.82);
    drawMesh(gougeFerruleMesh, baseMat, 0, [0.84, 0.67, 0.30], 78, 0.70);
    drawMesh(gougeHandleMesh, baseMat, 0, [0.43, 0.25, 0.15], 32, 0.25);
  }

  function drawBrayerAssembly(baseMat) {
    // Roller spans X at origin, spins dynamically by hoverPtr.rollAngle
    const rollRot = Mat4.mul(baseMat, Mat4.rotateX(hoverPtr.rollAngle));
    const inkMixCol = [
      0.16 * 0.4 + state.inkRgb[0] * 0.6,
      0.15 * 0.4 + state.inkRgb[1] * 0.6,
      0.14 * 0.4 + state.inkRgb[2] * 0.6
    ];
    drawMesh(brayerRollerMesh, rollRot, 0, inkMixCol, 48, 0.38);

    const yokeLeft = Mat4.mul(baseMat, Mat4.translate(-0.36, 0, 0.06));
    const yokeRight = Mat4.mul(baseMat, Mat4.translate(0.36, 0, 0.06));
    const cross = Mat4.mul(baseMat, Mat4.translate(0, 0, 0.12));
    const stem = Mat4.mul(baseMat, Mat4.translate(0, 0, 0.24));
    const handleT = Mat4.mul(Mat4.mul(baseMat, Mat4.translate(0, 0.04, 0.34)), Mat4.rotateX(Math.PI * 0.42));

    drawMesh(brayerSideMesh, yokeLeft, 0, [0.70, 0.74, 0.78], 80, 0.65);
    drawMesh(brayerSideMesh, yokeRight, 0, [0.70, 0.74, 0.78], 80, 0.65);
    drawMesh(brayerCrossMesh, cross, 0, [0.70, 0.74, 0.78], 80, 0.65);
    drawMesh(brayerArmMesh, stem, 0, [0.70, 0.74, 0.78], 80, 0.65);
    drawMesh(brayerGripMesh, handleT, 0, [0.46, 0.28, 0.17], 28, 0.24);
  }

  function drawBarenAssembly(baseMat) {
    drawMesh(barenDiskMesh, baseMat, 0, [0.77, 0.66, 0.46], 18, 0.12);
    drawMesh(barenRimMesh, baseMat, 0, [0.48, 0.38, 0.22], 20, 0.15);
    const strap = Mat4.mul(baseMat, Mat4.translate(0, 0.095, 0));
    drawMesh(barenStrapMesh, strap, 0, [0.35, 0.26, 0.16], 16, 0.10);
  }

  function raycastToBlockPlane(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const ndcX = ((clientX - rect.left) / rect.width) * 2 - 1;
    const ndcY = 1 - ((clientY - rect.top) / rect.height) * 2;
    if (!invVP) return null;

    function unproject(zNdc) {
      const m = invVP;
      const x = m[0]*ndcX + m[4]*ndcY + m[8]*zNdc + m[12];
      const y = m[1]*ndcX + m[5]*ndcY + m[9]*zNdc + m[13];
      const z = m[2]*ndcX + m[6]*ndcY + m[10]*zNdc + m[14];
      const w = m[3]*ndcX + m[7]*ndcY + m[11]*zNdc + m[15] || 1;
      return [x / w, y / w, z / w];
    }

    const nearP = unproject(-1);
    const farP = unproject(1);
    const dirY = farP[1] - nearP[1];
    if (Math.abs(dirY) < 1e-5) return null;
    const planeY = BLOCK_THICK * 0.5;
    const t = (planeY - nearP[1]) / dirY;
    if (t < 0) return null;

    const wx = nearP[0] + t * (farP[0] - nearP[0]);
    const wz = nearP[2] + t * (farP[2] - nearP[2]);
    const u = (wx + BLOCK_W) / (2 * BLOCK_W);
    const v = (wz + BLOCK_H) / (2 * BLOCK_H);
    return { wx, wz, u, v, inside: u >= 0 && u <= 1 && v >= 0 && v <= 1 };
  }

  function resizeWebGL() {
    const rect = canvasStage.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(2, Math.round(rect.width * dpr));
    const h = Math.max(2, Math.round(rect.height * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    gl.viewport(0, 0, w, h);
  }
  resizeWebGL();
  window.addEventListener("resize", resizeWebGL);

  /* ------------------------------------------------------------------
   * Pointer Controls (Tool Carving/Inking/Burnishing + Orbiting/Zoom)
   * ------------------------------------------------------------------ */
  canvasStage.addEventListener("contextmenu", (e) => e.preventDefault());

  const activePtrs = new Map();
  let pinchStartDist = null;

  function pinchDist(map) {
    const pts = Array.from(map.values());
    return Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
  }

  canvasStage.addEventListener("pointerdown", (e) => {
    try { canvasStage.setPointerCapture(e.pointerId); } catch {}
    activePtrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (activePtrs.size === 2) {
      pinchStartDist = pinchDist(activePtrs);
      activeDrag = null;
      return;
    }

    const wantsOrbit = state.inspectingTools || state.orbitMode || e.button === 2 || e.shiftKey;

    if (wantsOrbit) {
      activeDrag = { mode: "orbit", prevX: e.clientX, prevY: e.clientY, pointerId: e.pointerId };
      return;
    }

    const hit = raycastToBlockPlane(e.clientX, e.clientY);
    if (!hit) {
      activeDrag = { mode: "orbit", prevX: e.clientX, prevY: e.clientY, pointerId: e.pointerId };
      return;
    }

    if (state.step === 2 && hit.inside) {
      pushUndo();
      applyCarveAt(hit.u, hit.v, state.gouge);
      hoverPtr.active = true; hoverPtr.wx = hit.wx; hoverPtr.wz = hit.wz; hoverPtr.u = hit.u; hoverPtr.v = hit.v;
      activeDrag = { mode: "tool", prevX: e.clientX, prevY: e.clientY, prevU: hit.u, prevV: hit.v, pointerId: e.pointerId };
    } else if (state.step === 3 && hit.inside) {
      applyBrayerInkAt(hit.u, hit.v);
      updateInkMeter();
      hoverPtr.active = true; hoverPtr.wx = hit.wx; hoverPtr.wz = hit.wz;
      activeDrag = { mode: "tool", prevX: e.clientX, prevY: e.clientY, prevU: hit.u, prevV: hit.v, pointerId: e.pointerId };
    } else if (state.step === 4 && hit.inside && state.peel < 0.12) {
      applyBarenAt(hit.u, hit.v);
      updateBurnishMeter();
      hoverPtr.active = true; hoverPtr.wx = hit.wx; hoverPtr.wz = hit.wz;
      activeDrag = { mode: "tool", prevX: e.clientX, prevY: e.clientY, prevU: hit.u, prevV: hit.v, pointerId: e.pointerId };
    } else {
      activeDrag = { mode: "orbit", prevX: e.clientX, prevY: e.clientY, pointerId: e.pointerId };
    }
  });

  canvasStage.addEventListener("pointermove", (e) => {
    if (activePtrs.has(e.pointerId)) {
      activePtrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
    }
    if (activePtrs.size === 2 && pinchStartDist !== null) {
      const nextDist = pinchDist(activePtrs);
      cam.targetDist = Math.max(2.1, Math.min(6.8, cam.targetDist - (nextDist - pinchStartDist) * 0.012));
      pinchStartDist = nextDist;
      return;
    }

    const hit = raycastToBlockPlane(e.clientX, e.clientY);
    if (hit) {
      const dw = hit.wz - hoverPtr.wz;
      hoverPtr.rollAngle += dw * 6.5;
      hoverPtr.wx = hit.wx;
      hoverPtr.wz = hit.wz;
      hoverPtr.u = hit.u;
      hoverPtr.v = hit.v;
      hoverPtr.active = hit.inside;
    } else {
      hoverPtr.active = false;
    }

    if (!activeDrag || activeDrag.pointerId !== e.pointerId) return;

    if (activeDrag.mode === "orbit") {
      const dx = e.clientX - activeDrag.prevX;
      const dy = e.clientY - activeDrag.prevY;
      activeDrag.prevX = e.clientX;
      activeDrag.prevY = e.clientY;
      cam.targetYaw -= dx * 0.008;
      cam.targetPitch = Math.max(0.18, Math.min(1.48, cam.targetPitch + dy * 0.007));
      return;
    }

    if (hit) {
      const prevU = activeDrag.prevU ?? hit.u;
      const prevV = activeDrag.prevV ?? hit.v;
      if (state.step === 2 && hit.inside) {
        strokeCarve(prevU, prevV, hit.u, hit.v, state.gouge);
      } else if (state.step === 3 && hit.inside) {
        strokeBrayer(prevU, prevV, hit.u, hit.v);
      } else if (state.step === 4 && hit.inside && state.peel < 0.12) {
        strokeBaren(prevU, prevV, hit.u, hit.v);
      }
      activeDrag.prevU = hit.u;
      activeDrag.prevV = hit.v;
    }
  });

  function endDrag(e) {
    activePtrs.delete(e.pointerId);
    if (activePtrs.size < 2) pinchStartDist = null;
    if (activeDrag && activeDrag.pointerId === e.pointerId) activeDrag = null;
  }
  canvasStage.addEventListener("pointerup", endDrag);
  canvasStage.addEventListener("pointercancel", endDrag);
  canvasStage.addEventListener("pointerleave", () => {
    hoverPtr.active = false;
  });

  canvasStage.addEventListener("wheel", (e) => {
    e.preventDefault();
    cam.targetDist = Math.max(2.1, Math.min(6.8, cam.targetDist + e.deltaY * 0.003));
  }, { passive: false });

  /* ------------------------------------------------------------------
   * Guided UI Actions (Steps, Presets, Watch Demo, Auto-Roll, Burnish, Peel)
   * ------------------------------------------------------------------ */
  function stopDemo() {
    if (state.demoTimer) {
      clearInterval(state.demoTimer);
      state.demoTimer = null;
    }
  }

  function setStep(stepNum, inspectTools = false) {
    stopDemo();
    state.inspectingTools = inspectTools;
    if (!inspectTools) state.step = stepNum;

    document.querySelectorAll(".step-pill[data-step]").forEach((btn) => {
      const isMatch = !inspectTools && Number(btn.dataset.step) === state.step;
      btn.classList.toggle("active", isMatch);
      btn.setAttribute("aria-selected", String(isMatch));
    });

    if (toolInspectorBtn) {
      toolInspectorBtn.classList.toggle("active", inspectTools);
      toolInspectorBtn.setAttribute("aria-pressed", String(inspectTools));
    }

    const panelKey = inspectTools ? "tools" : String(state.step);
    document.querySelectorAll(".step-panel").forEach((p) => {
      p.hidden = p.dataset.panel !== panelKey;
    });

    const lesson = LESSONS[inspectTools ? "tools" : state.step];
    lessonKicker.textContent = lesson.kicker;
    lessonTitle.textContent = lesson.title;
    lessonBody.innerHTML = lesson.body;

    if (inspectTools) {
      hudBadge.textContent = "3D Tool Inspector · Drag anywhere to spin in 360°";
      cam.targetDist = 2.6;
      cam.targetPitch = 0.48;
      cam.targetFocusX = 0;
    } else if (state.step === 1) {
      hudBadge.textContent = "Step 1 · Sketch Transfer & Live Mirror Preview";
      setPeel(0);
    } else if (state.step === 2) {
      hudBadge.textContent = "Step 2 · Drag on Block to Carve Real 3D Grooves";
      setPeel(0);
    } else if (state.step === 3) {
      hudBadge.textContent = "Step 3 · Drag Across Block to Roll Wet Ink";
      setPeel(0);
    } else if (state.step === 4) {
      hudBadge.textContent = "Step 4 · Rub Paper with Baren, then Slide to Peel";
      cam.targetDist = cam.baseDist + state.peel * 1.45;
      cam.targetFocusX = state.peel * 0.92;
    }

    canvasStage.classList.toggle("orbiting", inspectTools || state.orbitMode);
  }

  function setPeel(val) {
    state.peel = Math.max(0, Math.min(1, val));
    if (peelSlider) peelSlider.value = String(Math.round(state.peel * 100));
    if (peelPctLabel) peelPctLabel.textContent = `${Math.round(state.peel * 100)}%`;
    if (!state.inspectingTools) {
      cam.targetFocusX = state.peel * 0.92;
      cam.targetDist = cam.baseDist + state.peel * 1.45;
    }
    updatePaperPeelMesh(state.peel);
  }

  document.querySelectorAll(".step-pill[data-step]").forEach((btn) => {
    btn.addEventListener("click", () => setStep(Number(btn.dataset.step), false));
  });

  document.querySelectorAll("[data-goto]").forEach((btn) => {
    btn.addEventListener("click", () => setStep(Number(btn.dataset.goto), false));
  });

  if (toolInspectorBtn) {
    toolInspectorBtn.addEventListener("click", () => {
      setStep(state.step, !state.inspectingTools);
    });
  }

  document.getElementById("closeToolInspectorBtn").addEventListener("click", () => {
    setStep(state.step, false);
    cam.targetPitch = 0.78;
    cam.targetDist = cam.baseDist + state.peel * 1.45;
    cam.targetFocusX = state.peel * 0.92;
  });

  document.querySelectorAll(".cam-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".cam-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const preset = btn.dataset.cam;
      if (preset === "top") {
        cam.targetYaw = 0.0;
        cam.targetPitch = 1.46;
        cam.baseDist = 4.25;
      } else if (preset === "glancing") {
        cam.targetYaw = 0.86;
        cam.targetPitch = 0.34;
        cam.baseDist = 3.85;
      } else {
        cam.targetYaw = 0.42;
        cam.targetPitch = 0.78;
        cam.baseDist = 4.35;
      }
      if (!state.inspectingTools) {
        cam.targetDist = cam.baseDist + state.peel * 1.45;
        cam.targetFocusX = state.peel * 0.92;
      }
    });
  });

  function setOrbitMode(on) {
    state.orbitMode = on;
    interactModeBtn.classList.toggle("active", !on);
    orbitModeBtn.classList.toggle("active", on);
    orbitModeBtn.setAttribute("aria-pressed", String(on));
    canvasStage.classList.toggle("orbiting", on || state.inspectingTools);
  }

  interactModeBtn.addEventListener("click", () => setOrbitMode(false));
  orbitModeBtn.addEventListener("click", () => setOrbitMode(true));

  // Motif picker
  document.querySelectorAll("#motifChips .ctrl-chip").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("#motifChips .ctrl-chip").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      drawMotifGuide(btn.dataset.motif);
    });
  });

  // Guided Beginner Auto-Carve Demo (carves along starter arcs so user sees live 3D relief!)
  document.getElementById("watchDemoBtn").addEventListener("click", () => {
    setStep(2, false);
    pushUndo();
    const pts = [];
    for (let i = 0; i <= 48; i++) {
      const a = (i / 48) * Math.PI * 1.45;
      pts.push([0.52 + Math.cos(a) * 0.25, 0.36 + Math.sin(a) * 0.18]);
    }
    for (let i = 0; i <= 40; i++) {
      const t = i / 40;
      pts.push([0.28 + t * 0.44, 0.72 - Math.sin(t * Math.PI) * 0.24]);
    }
    let idx = 1;
    stopDemo();
    state.demoTimer = setInterval(() => {
      if (idx >= pts.length) {
        stopDemo();
        hoverPtr.active = false;
        return;
      }
      const [u0, v0] = pts[idx - 1];
      const [u1, v1] = pts[idx];
      strokeCarve(u0, v0, u1, v1, "u");
      hoverPtr.active = true;
      hoverPtr.wx = -BLOCK_W + u1 * 2 * BLOCK_W;
      hoverPtr.wz = -BLOCK_H + v1 * 2 * BLOCK_H;
      idx += 1;
    }, 28);
  });

  // Gouge selector
  document.querySelectorAll("#gougeChips .ctrl-chip").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("#gougeChips .ctrl-chip").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      state.gouge = btn.dataset.gouge;
    });
  });

  document.getElementById("traceGuideToggle").addEventListener("change", (e) => {
    state.showTrace = e.target.checked;
    state.hudDirty = true;
  });

  document.getElementById("undoCarveBtn").addEventListener("click", () => {
    const prev = undoStack.pop();
    if (!prev) return;
    carveBuf.set(prev);
    state.meshDirty = true;
    state.texDirty = true;
    state.hudDirty = true;
    updateInkMeter();
  });

  document.getElementById("resetBlockBtn").addEventListener("click", () => {
    pushUndo();
    carveBuf.fill(0);
    inkBuf.fill(0);
    burnishBuf.fill(0);
    setPeel(0);
    state.meshDirty = true;
    state.texDirty = true;
    state.hudDirty = true;
    updateInkMeter();
    updateBurnishMeter();
  });

  // Ink Swatches & Auto-Roll
  document.querySelectorAll("#inkSwatches .swatch-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("#inkSwatches .swatch-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      state.inkHex = btn.dataset.ink;
      state.inkRgb = hexToRgb01(state.inkHex);
      state.hudDirty = true;
    });
  });

  document.getElementById("autoInkBtn").addEventListener("click", () => {
    for (let i = 0; i < RES * RES; i++) {
      const relief = Math.max(0, 1 - carveBuf[i] * 1.45);
      if (relief > 0.02) inkBuf[i] = Math.min(1, Math.max(inkBuf[i], relief * 0.96));
    }
    state.texDirty = true;
    state.hudDirty = true;
    updateInkMeter();
  });

  // Step 4: Auto-Burnish, Peel Slider & Download Print
  document.getElementById("autoBurnishBtn").addEventListener("click", () => {
    for (let y = 0; y < RES; y++) {
      for (let x = 0; x < RES; x++) {
        const i = y * RES + x;
        burnishBuf[i] = 0.95 + 0.04 * Math.sin(x * 0.035) * Math.cos(y * 0.035);
      }
    }
    state.texDirty = true;
    state.hudDirty = true;
    updateBurnishMeter();
  });

  peelSlider.addEventListener("input", (e) => {
    if (state.peelAnimRaf) cancelAnimationFrame(state.peelAnimRaf);
    setPeel(Number(e.target.value) / 100);
  });

  document.getElementById("peelAnimateBtn").addEventListener("click", () => {
    if (state.peelAnimRaf) cancelAnimationFrame(state.peelAnimRaf);
    const target = state.peel > 0.5 ? 0 : 1;
    const start = state.peel;
    const t0 = performance.now();
    function stepPeel(now) {
      const p = Math.min(1, (now - t0) / 1350);
      const ease = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
      setPeel(start + (target - start) * ease);
      if (p < 1) state.peelAnimRaf = requestAnimationFrame(stepPeel);
      else state.peelAnimRaf = null;
    }
    state.peelAnimRaf = requestAnimationFrame(stepPeel);
  });

  document.getElementById("downloadPrintBtn").addEventListener("click", downloadPulledPrintPng);

  // Tool Inspector Swatches
  document.querySelectorAll("#inspectToolChips .ctrl-chip").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("#inspectToolChips .ctrl-chip").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      state.inspectedTool = btn.dataset.tool;
      toolSpecNote.innerHTML = TOOL_NOTES[state.inspectedTool];
    });
  });

  /* ------------------------------------------------------------------
   * Main 60fps Render Loop
   * ------------------------------------------------------------------ */
  drawMotifGuide("horse");
  // Seed a light starter carve & ink only if user wants clean? Keep block crisp untouched until Step 2/Demo!
  updatePaperPeelMesh(0);

  let spinClock = 0;

  const carveRoot = document.getElementById("carveStudioRoot");

  function renderFrame() {
    requestAnimationFrame(renderFrame);
    if (carveRoot && carveRoot.hidden) return;
    spinClock += 0.012;
    cam.yaw += (cam.targetYaw - cam.yaw) * 0.14;
    cam.pitch += (cam.targetPitch - cam.pitch) * 0.14;
    cam.dist += (cam.targetDist - cam.dist) * 0.14;
    cam.focusX += (cam.targetFocusX - cam.focusX) * 0.12;

    const isDark = (document.documentElement.getAttribute("data-theme") || "daylight") === "nocturne";
    if (isDark) gl.clearColor(0.086, 0.082, 0.078, 1.0);
    else gl.clearColor(0.953, 0.937, 0.902, 1.0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST);

    const aspect = canvas.width / Math.max(1, canvas.height);
    const proj = Mat4.perspective(0.68, aspect, 0.1, 30);

    const ex = cam.focusX + cam.dist * Math.cos(cam.pitch) * Math.sin(cam.yaw);
    const ey = cam.dist * Math.sin(cam.pitch);
    const ez = cam.dist * Math.cos(cam.pitch) * Math.cos(cam.yaw);
    currentEye = [ex, ey, ez];

    const view = Mat4.lookAt(currentEye, [cam.focusX, 0.05, 0], [0, 1, 0]);
    currentVP = Mat4.mul(proj, view);
    invVP = Mat4.invert(currentVP);

    gl.uniform3fv(uEyePos, currentEye);
    gl.uniform3fv(uInkColor, state.inkRgb);
    gl.uniform1f(uShowTrace, state.showTrace ? 1.0 : 0.0);
    gl.uniform1f(uDarkTheme, isDark ? 1.0 : 0.0);

    if (state.inspectingTools) {
      // Dedicated 360° Tool Showcase
      gl.enable(gl.CULL_FACE);
      const showcaseSpin = Mat4.mul(
        Mat4.rotateY(spinClock * 0.45),
        Mat4.rotateZ(0.28)
      );
      if (state.inspectedTool === "gouge") {
        drawGougeAssembly(Mat4.mul(showcaseSpin, Mat4.translate(0, -0.52, 0)));
      } else if (state.inspectedTool === "brayer") {
        drawBrayerAssembly(Mat4.mul(Mat4.translate(0, 0.04, -0.12), Mat4.rotateY(spinClock * 0.45)));
      } else {
        drawBarenAssembly(Mat4.mul(Mat4.translate(0, -0.02, 0), Mat4.rotateY(spinClock * 0.45)));
      }
      return;
    }

    // Standard Workbench Render
    rebuildBlockReliefMesh();
    uploadStateTexture();
    updateMirrorHud();

    gl.enable(gl.CULL_FACE);
    // Desk Cutting Mat
    drawMesh(deskMesh, Mat4.translate(0, -BLOCK_THICK * 0.5 - 0.072, 0), 3, [0.9, 0.87, 0.81], 6, 0.04);

    // Linoleum Base Sides + Displaced Carved Top
    drawMesh(blockBaseMesh, Mat4.translate(0, -0.008, 0), 0, [0.58, 0.52, 0.46], 10, 0.08);
    drawMesh(blockTopMesh, Mat4.identity(), 1, [0.54, 0.48, 0.42], 14, 0.14);

    // Active Floating 3D Tool Follows Cursor / Touch on Block (Steps 1–3)
    if (state.step <= 2 && hoverPtr.active) {
      const tipHeight = BLOCK_THICK * 0.5 + (activeDrag && activeDrag.mode === "tool" ? -0.01 : 0.045);
      let tMat = Mat4.translate(hoverPtr.wx, tipHeight, hoverPtr.wz);
      tMat = Mat4.mul(tMat, Mat4.rotateX(0.92)); // handle tilts back toward artist while tip stays at target point!
      tMat = Mat4.mul(tMat, Mat4.rotateZ(-0.18));
      drawGougeAssembly(tMat);
    } else if (state.step === 3) {
      const bx = hoverPtr.active ? hoverPtr.wx : 0.0;
      const bz = hoverPtr.active ? hoverPtr.wz : Math.sin(spinClock * 1.4) * 0.35;
      const bMat = Mat4.translate(bx, BLOCK_THICK * 0.5 + 0.125, bz);
      drawBrayerAssembly(bMat);
    }

    // Step 4: Double-Sided Curling Washi Sheet + Bamboo Baren
    if (state.step === 4) {
      gl.disable(gl.CULL_FACE);
      drawMesh(paperMesh, Mat4.identity(), 2, [0.97, 0.95, 0.90], 10, 0.06);
      gl.enable(gl.CULL_FACE);

      if (state.peel < 0.12) {
        const bx = hoverPtr.active ? hoverPtr.wx : Math.cos(spinClock * 2.2) * 0.38;
        const bz = hoverPtr.active ? hoverPtr.wz : Math.sin(spinClock * 2.2) * 0.38;
        const bMat = Mat4.translate(bx, BLOCK_THICK * 0.5 + 0.02, bz);
        drawBarenAssembly(bMat);
      }
    }
  }

  requestAnimationFrame(renderFrame);
})();
