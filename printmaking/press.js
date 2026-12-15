(() => {
  /* ------------------------------------------------------------------
   * Mode Switcher (Option 1: Traditional Roller Press | Option 2: Hand-Carve 3D)
   * ------------------------------------------------------------------ */
  const pressRoot = document.getElementById("pressStudioRoot");
  const carveRoot = document.getElementById("carveStudioRoot");
  const modeTabs = document.querySelectorAll(".studio-mode-tab[data-studio-mode]");

  function setStudioMode(mode) {
    modeTabs.forEach((tab) => {
      const active = tab.dataset.studioMode === mode;
      tab.classList.toggle("active", active);
      tab.setAttribute("aria-selected", String(active));
    });
    if (pressRoot) pressRoot.hidden = mode !== "press";
    if (carveRoot) carveRoot.hidden = mode !== "carve";
    // Dispatch two resize ticks so both layout and WebGL canvas bounds match after unhiding
    window.dispatchEvent(new Event("resize"));
    requestAnimationFrame(() => window.dispatchEvent(new Event("resize")));
  }

  modeTabs.forEach((tab) => {
    tab.addEventListener("click", () => setStudioMode(tab.dataset.studioMode));
  });

  const canvas = document.getElementById("pressCanvas");
  const pressStage = document.getElementById("pressStage");
  if (!canvas || !pressStage) return;

  const gl = canvas.getContext("webgl", { alpha: false, antialias: true }) ||
             canvas.getContext("experimental-webgl", { alpha: false, antialias: true });

  const hudPlateCanvas = document.getElementById("pressHudPlate");
  const hudPrintCanvas = document.getElementById("pressHudPrint");
  const hudPlateCtx = hudPlateCanvas.getContext("2d");
  const hudPrintCtx = hudPrintCanvas.getContext("2d");

  const uploadStatus = document.getElementById("pressUploadStatus");
  const hudBadge = document.getElementById("pressHudBadge");
  const mediumLabel = document.getElementById("pressMediumLabel");
  const contrastSlider = document.getElementById("pressContrastSlider");
  const contrastVal = document.getElementById("pressContrastVal");
  const grainSlider = document.getElementById("pressGrainSlider");
  const grainVal = document.getElementById("pressGrainVal");
  const mirrorToggle = document.getElementById("pressMirrorToggle");
  const timelineSlider = document.getElementById("pressTimelineSlider");
  const timelineVal = document.getElementById("pressTimelineVal");
  const phasePills = document.querySelectorAll("#pressPhaseRow .phase-pill");

  /* ------------------------------------------------------------------
   * Artwork Input Source + Offscreen Plate/Print Matrix Conversion DSP
   * ------------------------------------------------------------------ */
  const IMG_W = 384;
  const IMG_H = 480;

  const srcCanvas = document.createElement("canvas");
  srcCanvas.width = IMG_W;
  srcCanvas.height = IMG_H;
  const srcCtx = srcCanvas.getContext("2d");

  const plateCanvas = document.createElement("canvas");
  plateCanvas.width = IMG_W;
  plateCanvas.height = IMG_H;
  const plateCtx = plateCanvas.getContext("2d");

  const printCanvas = document.createElement("canvas");
  printCanvas.width = IMG_W;
  printCanvas.height = IMG_H;
  const printCtx = printCanvas.getContext("2d");

  const pState = {
    sourceName: "Starter Plate: Horse & Moon",
    medium: "etching",          // "etching" | "woodcut" | "mokuhanga" | "lithograph"
    inkRgb: [27, 25, 23],
    contrast: 0.58,
    grain: 0.45,
    mirror: true,
    timeline: 1.0,              // 0..1 across full 4-phase press cycle
    animRaf: null,
    texDirty: true
  };

  function hexToRgb255(hex) {
    const clean = hex.replace("#", "");
    const n = parseInt(clean, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function renderSampleSource(kind) {
    srcCtx.fillStyle = "#f4efe5";
    srcCtx.fillRect(0, 0, IMG_W, IMG_H);

    if (kind === "horse") {
      // Bold studio illustration of rearing horse & crescent arc
      const sky = srcCtx.createRadialGradient(240, 145, 24, 210, 180, 240);
      sky.addColorStop(0, "#ded3bf");
      sky.addColorStop(1, "#a6957c");
      srcCtx.fillStyle = sky;
      srcCtx.fillRect(28, 32, IMG_W - 56, IMG_H - 64);

      // Luminous moon disc
      srcCtx.fillStyle = "#faf5ea";
      srcCtx.beginPath();
      srcCtx.arc(262, 128, 52, 0, Math.PI * 2);
      srcCtx.fill();

      // Radiating sky carvings
      srcCtx.strokeStyle = "#2b2520";
      srcCtx.lineWidth = 3;
      for (let a = 0; a < Math.PI * 2; a += Math.PI / 9) {
        srcCtx.beginPath();
        srcCtx.moveTo(262 + Math.cos(a) * 64, 128 + Math.sin(a) * 64);
        srcCtx.lineTo(262 + Math.cos(a) * 145, 128 + Math.sin(a) * 145);
        srcCtx.stroke();
      }

      // Expressive horse silhouette
      srcCtx.fillStyle = "#1f1a17";
      srcCtx.beginPath();
      srcCtx.moveTo(96, 412);
      srcCtx.quadraticCurveTo(106, 305, 142, 268);
      srcCtx.quadraticCurveTo(190, 212, 210, 148);
      srcCtx.quadraticCurveTo(234, 98, 278, 108);
      srcCtx.lineTo(298, 142);
      srcCtx.quadraticCurveTo(260, 162, 248, 206);
      srcCtx.quadraticCurveTo(290, 232, 308, 326);
      srcCtx.lineTo(278, 412);
      srcCtx.lineTo(246, 412);
      srcCtx.lineTo(254, 330);
      srcCtx.quadraticCurveTo(205, 315, 168, 344);
      srcCtx.lineTo(146, 412);
      srcCtx.closePath();
      srcCtx.fill();

      // Tail flow
      srcCtx.lineWidth = 10;
      srcCtx.strokeStyle = "#2b241f";
      srcCtx.beginPath();
      srcCtx.moveTo(142, 270);
      srcCtx.quadraticCurveTo(68, 290, 56, 376);
      srcCtx.stroke();
    } else if (kind === "arch") {
      // Architectural archway, water reflection & trees (showcases hatching)
      const bg = srcCtx.createLinearGradient(0, 30, 0, 440);
      bg.addColorStop(0, "#d9cfbe");
      bg.addColorStop(0.58, "#8c7f6d");
      bg.addColorStop(1, "#2f2a24");
      srcCtx.fillStyle = bg;
      srcCtx.fillRect(28, 32, IMG_W - 56, IMG_H - 64);

      srcCtx.fillStyle = "#faf4e8";
      srcCtx.beginPath();
      srcCtx.arc(192, 208, 74, Math.PI, 0);
      srcCtx.lineTo(266, 324);
      srcCtx.lineTo(118, 324);
      srcCtx.closePath();
      srcCtx.fill();

      // Silhouette cypress tree & stairs
      srcCtx.fillStyle = "#1c1917";
      srcCtx.beginPath();
      srcCtx.moveTo(94, 420);
      srcCtx.quadraticCurveTo(68, 280, 96, 150);
      srcCtx.quadraticCurveTo(120, 280, 114, 420);
      srcCtx.fill();
      for (let i = 0; i < 6; i++) {
        srcCtx.fillRect(118 + i * 24, 336 + i * 14, 240 - i * 24, 8);
      }
    } else {
      // Sculptural Portrait Bust with chiaroscuro shadows
      srcCtx.fillStyle = "#cfc4b2";
      srcCtx.fillRect(28, 32, IMG_W - 56, IMG_H - 64);

      const faceShade = srcCtx.createRadialGradient(178, 185, 18, 198, 210, 145);
      faceShade.addColorStop(0, "#fbf7ef");
      faceShade.addColorStop(0.65, "#9c8d7a");
      faceShade.addColorStop(1, "#2a2420");
      srcCtx.fillStyle = faceShade;
      srcCtx.beginPath();
      srcCtx.ellipse(196, 195, 76, 98, 0, 0, Math.PI * 2);
      srcCtx.fill();

      // Hair & Draped Shoulders
      srcCtx.fillStyle = "#1c1917";
      srcCtx.beginPath();
      srcCtx.arc(196, 178, 86, Math.PI * 0.92, Math.PI * 2.08);
      srcCtx.quadraticCurveTo(286, 262, 268, 315);
      srcCtx.lineTo(122, 315);
      srcCtx.quadraticCurveTo(106, 260, 114, 196);
      srcCtx.fill();

      srcCtx.fillStyle = "#2c2622";
      srcCtx.beginPath();
      srcCtx.moveTo(76, 444);
      srcCtx.quadraticCurveTo(120, 312, 196, 308);
      srcCtx.quadraticCurveTo(276, 312, 312, 444);
      srcCtx.closePath();
      srcCtx.fill();
    }
  }

  function loadImageToSource(imgEl, label) {
    srcCtx.fillStyle = "#f7f1e3";
    srcCtx.fillRect(0, 0, IMG_W, IMG_H);

    const pad = 24;
    const availW = IMG_W - pad * 2;
    const availH = IMG_H - pad * 2;
    const iw = imgEl.naturalWidth || imgEl.width || IMG_W;
    const ih = imgEl.naturalHeight || imgEl.height || IMG_H;
    const scale = Math.min(availW / iw, availH / ih);
    const dw = iw * scale;
    const dh = ih * scale;
    const dx = (IMG_W - dw) * 0.5;
    const dy = (IMG_H - dh) * 0.5;

    srcCtx.drawImage(imgEl, dx, dy, dw, dh);
    pState.sourceName = label;
    if (uploadStatus) uploadStatus.textContent = `Loaded artwork: ${label}`;
    processPrintMatrix();
  }

  function handleUploadedFile(file) {
    if (!file) return;
    const isPdf = file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");

    if (isPdf) {
      if (uploadStatus) uploadStatus.textContent = `Rendering PDF "${file.name}"...`;
      renderPdfFirstPage(file);
      return;
    }

    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      loadImageToSource(img, file.name);
      URL.revokeObjectURL(url);
      playPressAnimation();
    };
    img.onerror = () => {
      if (uploadStatus) uploadStatus.textContent = "Unsupported image file — please upload PNG, JPG, WebP, SVG, or PDF.";
      URL.revokeObjectURL(url);
    };
    img.src = url;
  }

  function loadScriptOnce(url) {
    return new Promise((resolve, reject) => {
      if (window.pdfjsLib) return resolve(window.pdfjsLib);
      const s = document.createElement("script");
      s.src = url;
      s.onload = () => resolve(window.pdfjsLib);
      s.onerror = () => reject(new Error("Could not load PDF renderer CDN."));
      document.head.appendChild(s);
    });
  }

  async function renderPdfFirstPage(file) {
    try {
      const pdfjs = await loadScriptOnce("https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.min.js");
      pdfjs.GlobalWorkerOptions.workerSrc = "https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js";
      const buf = await file.arrayBuffer();
      const doc = await pdfjs.getDocument({ data: buf }).promise;
      const page = await doc.getPage(1);
      // Cap rendered PDF canvas <= 960px so large posters stay safely under iOS Safari's 16.7MP canvas limit
      const vp1 = page.getViewport({ scale: 1.0 });
      const safeScale = Math.min(2.0, 960 / Math.max(1, vp1.width, vp1.height));
      const vp = page.getViewport({ scale: safeScale });
      const pdfCan = document.createElement("canvas");
      pdfCan.width = Math.max(1, Math.round(vp.width));
      pdfCan.height = Math.max(1, Math.round(vp.height));
      await page.render({ canvasContext: pdfCan.getContext("2d"), viewport: vp }).promise;
      loadImageToSource(pdfCan, `${file.name} (Page 1)`);
      playPressAnimation();
    } catch {
      if (uploadStatus) {
        uploadStatus.textContent = "PDF preview needs CDN access (or upload PNG / JPG / SVG directly).";
      }
    }
  }

  /* ------------------------------------------------------------------
   * Printmaking DSP: Convert Any Image into Authentic Plate + Pulled Print
   * ------------------------------------------------------------------ */
  function processPrintMatrix() {
    const src = srcCtx.getImageData(0, 0, IMG_W, IMG_H).data;
    const plateImg = plateCtx.createImageData(IMG_W, IMG_H);
    const printImg = printCtx.createImageData(IMG_W, IMG_H);

    // Grayscale luminance array for fast Sobel edge & local threshold passes
    const lum = new Float32Array(IMG_W * IMG_H);
    for (let i = 0; i < IMG_W * IMG_H; i++) {
      const p = i * 4;
      lum[i] = (0.299 * src[p] + 0.587 * src[p + 1] + 0.114 * src[p + 2]) / 255;
    }

    const [ir, ig, ib] = pState.inkRgb;
    const med = pState.medium;
    const depth = pState.contrast;      // 0.2 .. 0.9
    const gAmp = pState.grain;          // 0 .. 1

    const plateMarginX = 16;
    const plateMarginY = 18;

    for (let y = 0; y < IMG_H; y++) {
      const ym = Math.max(0, y - 1);
      const yp = Math.min(IMG_H - 1, y + 1);
      for (let x = 0; x < IMG_W; x++) {
        const xm = Math.max(0, x - 1);
        const xp = Math.min(IMG_W - 1, x + 1);
        const idx = y * IMG_W + x;

        // Sobel gradient for crisp carved / acid-bitten contours
        const gx =
          -lum[ym * IMG_W + xm] + lum[ym * IMG_W + xp] -
          2 * lum[y * IMG_W + xm] + 2 * lum[y * IMG_W + xp] -
          lum[yp * IMG_W + xm] + lum[yp * IMG_W + xp];
        const gy =
          -lum[ym * IMG_W + xm] - 2 * lum[ym * IMG_W + x] - lum[ym * IMG_W + xp] +
          lum[yp * IMG_W + xm] + 2 * lum[yp * IMG_W + x] + lum[yp * IMG_W + xp];
        const edge = Math.min(1, Math.hypot(gx, gy) * (1.2 + depth * 1.4));

        const l = lum[idx];
        const invL = Math.max(0, Math.min(1, (1 - l - 0.12 + (depth - 0.5) * 0.45) * 1.35));
        const noise = ((Math.sin(x * 12.9898 + y * 78.233) * 43758.5453) % 1 + 1) % 1;

        let inkAmount = 0;
        let plateR = 140, plateG = 120, plateB = 100;
        let printR = 247, printG = 241, printB = 228;

        if (med === "etching") {
          // 45° & -45° nested intaglio cross-hatching + subtle copper plate tone
          const h1 = (Math.sin((x + y) * 0.62) + 1) * 0.5;
          const h2 = (Math.sin((x - y) * 0.62) + 1) * 0.5;
          const hatch1 = invL > 0.22 && h1 < Math.min(0.9, invL * 0.95) ? 0.72 : 0;
          const hatch2 = invL > 0.52 && h2 < Math.min(0.92, (invL - 0.22) * 1.15) ? 0.85 : 0;
          const plateTone = 0.05 + gAmp * 0.06 * noise;
          inkAmount = Math.min(1, Math.max(edge * 0.95, hatch1, hatch2, plateTone));

          // Burnished warm copper plate: bitten recessed grooves catch dark ink
          const bite = Math.min(1, Math.max(edge * 0.9, hatch1, hatch2));
          plateR = 196 * (1 - bite) + ir * bite;
          plateG = 128 * (1 - bite) + ig * bite;
          plateB = 88 * (1 - bite) + ib * bite;
        } else if (med === "woodcut") {
          // Bold relief cut with horizontal wood-grain gouge chatter
          const grainWave = Math.sin(y * 0.22 + Math.sin(x * 0.045) * 5.0) * 0.5 + 0.5;
          const cutThresh = 0.45 + (depth - 0.5) * 0.3 + (grainWave - 0.5) * gAmp * 0.26;
          const solid = (1 - l) > cutThresh ? 1.0 : 0.0;
          const chatter = grainWave > (1 - gAmp * 0.45) && invL > 0.16 ? 0.58 : 0;
          inkAmount = Math.min(1, Math.max(solid * 0.96, edge * 0.72, chatter));

          // Carved cream wood grooves vs inked raised woodcut surface
          plateR = 222 * (1 - inkAmount) + ir * inkAmount;
          plateG = 204 * (1 - inkAmount) + ig * inkAmount;
          plateB = 176 * (1 - inkAmount) + ib * inkAmount;
        } else if (med === "mokuhanga") {
          // Japanese water-based woodblock: soft quantized color layers + key Sumi line + wood grain
          const woodFiber = Math.sin(x * 0.06 + Math.sin(y * 0.03) * 4.0) * 0.5 + 0.5;
          const qLevels = 5;
          const sp = idx * 4;
          const qr = Math.round((src[sp] / 255) * qLevels) / qLevels;
          const qg = Math.round((src[sp + 1] / 255) * qLevels) / qLevels;
          const qb = Math.round((src[sp + 2] / 255) * qLevels) / qLevels;
          const fiberShift = 1 - gAmp * 0.08 * woodFiber;
          // Keyblock line contour
          const keyLine = Math.max(0, edge - (0.35 - depth * 0.2)) * 1.15;
          const lineMix = Math.min(1, Math.max(0, keyLine));
          printR = (qr * 246 * fiberShift) * (1 - lineMix) + ir * lineMix;
          printG = (qg * 240 * fiberShift) * (1 - lineMix) + ig * lineMix;
          printB = (qb * 228 * fiberShift) * (1 - lineMix) + ib * lineMix;
          inkAmount = -1; // flag color-preserving blend

          plateR = (176 + 18 * woodFiber) * (1 - lineMix) + ir * lineMix;
          plateG = (140 + 14 * woodFiber) * (1 - lineMix) + ig * lineMix;
          plateB = (98 + 10 * woodFiber) * (1 - lineMix) + ib * lineMix;
        } else {
          // Stone Lithograph: velvety limestone stipple grain & soft tusche gradation
          const tooth = (noise * 0.65 + ((Math.sin(x * 0.9) * Math.cos(y * 0.9) + 1) * 0.5) * 0.35);
          const tone = Math.max(0, Math.min(1, invL * (0.82 + gAmp * 0.45 * tooth) + edge * 0.4));
          inkAmount = tone > 0.14 ? Math.min(1, tone * (0.65 + 0.35 * tooth)) : 0;

          plateR = 178 * (1 - inkAmount * 0.85) + ir * (inkAmount * 0.85);
          plateG = 175 * (1 - inkAmount * 0.85) + ig * (inkAmount * 0.85);
          plateB = 166 * (1 - inkAmount * 0.85) + ib * (inkAmount * 0.85);
        }

        const pOut = idx * 4;
        plateImg.data[pOut] = Math.max(0, Math.min(255, Math.round(plateR)));
        plateImg.data[pOut + 1] = Math.max(0, Math.min(255, Math.round(plateG)));
        plateImg.data[pOut + 2] = Math.max(0, Math.min(255, Math.round(plateB)));
        plateImg.data[pOut + 3] = 255;

        // Horizontal mirror flip for the pulled paper print
        const pxOutX = pState.mirror ? (IMG_W - 1 - x) : x;
        const mOut = (y * IMG_W + pxOutX) * 4;
        const insidePlate = pxOutX >= plateMarginX && pxOutX < IMG_W - plateMarginX &&
                            y >= plateMarginY && y < IMG_H - plateMarginY;

        if (!insidePlate) {
          const isBevel = (pxOutX === plateMarginX - 1 || pxOutX === IMG_W - plateMarginX ||
                           y === plateMarginY - 1 || y === IMG_H - plateMarginY);
          const bevelShade = isBevel ? 214 : 247;
          printImg.data[mOut] = bevelShade;
          printImg.data[mOut + 1] = bevelShade - 6;
          printImg.data[mOut + 2] = bevelShade - 16;
          printImg.data[mOut + 3] = 255;
        } else if (inkAmount >= 0) {
          const paperGrain = 1 - noise * 0.03 * gAmp;
          printImg.data[mOut] = Math.round((247 * paperGrain) * (1 - inkAmount) + ir * inkAmount);
          printImg.data[mOut + 1] = Math.round((241 * paperGrain) * (1 - inkAmount) + ig * inkAmount);
          printImg.data[mOut + 2] = Math.round((228 * paperGrain) * (1 - inkAmount) + ib * inkAmount);
          printImg.data[mOut + 3] = 255;
        } else {
          printImg.data[mOut] = Math.max(0, Math.min(255, Math.round(printR)));
          printImg.data[mOut + 1] = Math.max(0, Math.min(255, Math.round(printG)));
          printImg.data[mOut + 2] = Math.max(0, Math.min(255, Math.round(printB)));
          printImg.data[mOut + 3] = 255;
        }
      }
    }

    plateCtx.putImageData(plateImg, 0, 0);
    printCtx.putImageData(printImg, 0, 0);

    // Sync 2D HUD previews
    hudPlateCtx.drawImage(plateCanvas, 0, 0, hudPlateCanvas.width, hudPlateCanvas.height);
    hudPrintCtx.drawImage(printCanvas, 0, 0, hudPrintCanvas.width, hudPrintCanvas.height);
    pState.texDirty = true;
  }

  function downloadPressedPrintPng() {
    const out = document.createElement("canvas");
    out.width = 768;
    out.height = 980;
    const octx = out.getContext("2d");

    octx.fillStyle = "#f7f1e3";
    octx.fillRect(0, 0, out.width, out.height);
    octx.drawImage(printCanvas, 52, 54, 664, 830);

    octx.fillStyle = "#5c554c";
    octx.font = "italic 20px Georgia, serif";
    octx.fillText("1/1 Proof", 68, 922);
    octx.textAlign = "center";
    octx.fillText(mediumLabel ? mediumLabel.textContent : "Printmaking Proof", 384, 922);
    octx.textAlign = "right";
    octx.fillText("Star-Wheel Press '26", 700, 922);

    const filename = `printmaking-${pState.medium}-proof.png`;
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
   * Minimal 3D Engine (Self-Contained WebGL Traditional Star-Wheel Press)
   * ------------------------------------------------------------------ */
  const Mat4 = {
    identity() { return new Float32Array([1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1]); },
    mul(a, b) {
      const o = new Float32Array(16);
      for (let c = 0; c < 4; c++) {
        for (let r = 0; r < 4; r++) {
          o[c*4+r] = a[0*4+r]*b[c*4+0] + a[1*4+r]*b[c*4+1] + a[2*4+r]*b[c*4+2] + a[3*4+r]*b[c*4+3];
        }
      }
      return o;
    },
    translate(x, y, z) { const m = this.identity(); m[12]=x; m[13]=y; m[14]=z; return m; },
    rotateX(rad) { const c=Math.cos(rad), s=Math.sin(rad); return new Float32Array([1,0,0,0, 0,c,s,0, 0,-s,c,0, 0,0,0,1]); },
    rotateY(rad) { const c=Math.cos(rad), s=Math.sin(rad); return new Float32Array([c,0,-s,0, 0,1,0,0, s,0,c,0, 0,0,0,1]); },
    rotateZ(rad) { const c=Math.cos(rad), s=Math.sin(rad); return new Float32Array([c,s,0,0, -s,c,0,0, 0,0,1,0, 0,0,0,1]); },
    perspective(fovY, aspect, near, far) {
      const f = 1 / Math.tan(fovY * 0.5), nf = 1 / (near - far);
      return new Float32Array([f/aspect,0,0,0, 0,f,0,0, 0,0,(far+near)*nf,-1, 0,0,2*far*near*nf,0]);
    },
    lookAt(eye, target, up) {
      let zx = eye[0]-target[0], zy = eye[1]-target[1], zz = eye[2]-target[2];
      const zl = Math.hypot(zx, zy, zz) || 1; zx/=zl; zy/=zl; zz/=zl;
      let xx = up[1]*zz - up[2]*zy, xy = up[2]*zx - up[0]*zz, xz = up[0]*zy - up[1]*zx;
      const xl = Math.hypot(xx, xy, xz) || 1; xx/=xl; xy/=xl; xz/=xl;
      const yx = zy*xz - zz*xy, yy = zz*xx - zx*xz, yz = zx*xy - zy*xx;
      return new Float32Array([
        xx, yx, zx, 0, xy, yy, zy, 0, xz, yz, zz, 0,
        -(xx*eye[0]+xy*eye[1]+xz*eye[2]),
        -(yx*eye[0]+yy*eye[1]+yz*eye[2]),
        -(zx*eye[0]+zy*eye[1]+zz*eye[2]), 1
      ]);
    }
  };

  function uploadMesh(verts, idx, dynamic = false) {
    const vbo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(gl.ARRAY_BUFFER, verts, dynamic ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW);
    const ibo = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW);
    return { vbo, ibo, count: idx.length };
  }

  function makeBox(w, h, d, topUv = false) {
    const hw = w / 2, hh = h / 2, hd = d / 2;
    const faces = [
      { n: [0,0,1],  p: [[-hw,-hh,hd],[hw,-hh,hd],[hw,hh,hd],[-hw,hh,hd]] },
      { n: [0,0,-1], p: [[hw,-hh,-hd],[-hw,-hh,-hd],[-hw,hh,-hd],[hw,hh,-hd]] },
      { n: [0,1,0],  p: [[-hw,hh,hd],[hw,hh,hd],[hw,hh,-hd],[-hw,hh,-hd]] },
      { n: [0,-1,0], p: [[-hw,-hh,-hd],[hw,-hh,-hd],[hw,-hh,hd],[-hw,-hh,hd]] },
      { n: [1,0,0],  p: [[hw,-hh,hd],[hw,-hh,-hd],[hw,hh,-hd],[hw,hh,hd]] },
      { n: [-1,0,0], p: [[-hw,-hh,-hd],[-hw,-hh,hd],[-hw,hh,hd],[-hw,hh,-hd]] }
    ];
    const verts = [], idx = [];
    faces.forEach((f, fi) => {
      const b = fi * 4;
      const uvs = topUv && fi === 2 ? [[0,1],[1,1],[1,0],[0,0]] : [[0,0],[1,0],[1,1],[0,1]];
      for (let i = 0; i < 4; i++) {
        verts.push(f.p[i][0], f.p[i][1], f.p[i][2], f.n[0], f.n[1], f.n[2], uvs[i][0], uvs[i][1]);
      }
      idx.push(b, b+1, b+2, b, b+2, b+3);
    });
    return uploadMesh(new Float32Array(verts), new Uint16Array(idx));
  }

  function makeCylinderZ(radius, length, segs = 28) {
    const verts = [], idx = [];
    const hl = length / 2;
    // Cylinder barrel along Z
    for (let zEnd = 0; zEnd <= 1; zEnd++) {
      const pz = zEnd === 0 ? -hl : hl;
      for (let s = 0; s <= segs; s++) {
        const a = (s / segs) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        verts.push(ca * radius, sa * radius, pz, ca, sa, 0, s / segs, zEnd);
      }
    }
    const stride = segs + 1;
    for (let s = 0; s < segs; s++) {
      const a = s, b = s + 1, c = stride + s, d = stride + s + 1;
      idx.push(a, b, c, b, d, c);
    }
    // End caps
    const cFront = verts.length / 8;
    verts.push(0, 0, hl, 0, 0, 1, 0.5, 0.5);
    for (let s = 0; s <= segs; s++) {
      const a = (s / segs) * Math.PI * 2;
      verts.push(Math.cos(a)*radius, Math.sin(a)*radius, hl, 0, 0, 1, 0.5, 0.5);
    }
    for (let s = 0; s < segs; s++) idx.push(cFront, cFront + 1 + s, cFront + 2 + s);

    const cBack = verts.length / 8;
    verts.push(0, 0, -hl, 0, 0, -1, 0.5, 0.5);
    for (let s = 0; s <= segs; s++) {
      const a = (s / segs) * Math.PI * 2;
      verts.push(Math.cos(a)*radius, Math.sin(a)*radius, -hl, 0, 0, -1, 0.5, 0.5);
    }
    for (let s = 0; s < segs; s++) idx.push(cBack, cBack + 2 + s, cBack + 1 + s);

    return uploadMesh(new Float32Array(verts), new Uint16Array(idx));
  }

  function makeTorusZ(majorR, minorR, ringSegs = 32, tubeSegs = 14) {
    const verts = [], idx = [];
    for (let i = 0; i <= ringSegs; i++) {
      const u = (i / ringSegs) * Math.PI * 2;
      const cu = Math.cos(u), su = Math.sin(u);
      for (let j = 0; j <= tubeSegs; j++) {
        const v = (j / tubeSegs) * Math.PI * 2;
        const cv = Math.cos(v), sv = Math.sin(v);
        const px = (majorR + minorR * cv) * cu;
        const py = (majorR + minorR * cv) * su;
        const pz = minorR * sv;
        verts.push(px, py, pz, cv * cu, cv * su, sv, i / ringSegs, j / tubeSegs);
      }
    }
    const st = tubeSegs + 1;
    for (let i = 0; i < ringSegs; i++) {
      for (let j = 0; j < tubeSegs; j++) {
        const a = i * st + j, b = a + 1, c = (i + 1) * st + j, d = c + 1;
        idx.push(a, c, b, b, c, d);
      }
    }
    return uploadMesh(new Float32Array(verts), new Uint16Array(idx));
  }

  if (!gl) {
    renderSampleSource("horse");
    processPrintMatrix();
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
      v_worldPos = (u_model * vec4(a_pos, 1.0)).xyz;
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

    uniform int u_mode;         // 0=solid, 1=plateTop, 2=paperPeel, 3=table
    uniform vec3 u_color;
    uniform vec3 u_eyePos;
    uniform float u_shininess;
    uniform float u_specStr;
    uniform float u_engraveSweep;
    uniform float u_inkSweep;
    uniform float u_darkTheme;
    uniform sampler2D u_plateTex;
    uniform sampler2D u_printTex;

    void main() {
      vec3 N = normalize(v_normal);
      if (u_mode == 2 && !gl_FrontFacing) N = -N;

      vec3 base = u_color;
      float shine = u_shininess;
      float specAmp = u_specStr;

      if (u_mode == 3) {
        float gx = abs(fract(v_worldPos.x * 1.5) - 0.5);
        float gz = abs(fract(v_worldPos.z * 1.5) - 0.5);
        float ln = (gx > 0.488 || gz > 0.488) ? 1.0 : 0.0;
        vec3 bg = mix(vec3(0.89, 0.85, 0.78), vec3(0.10, 0.10, 0.09), u_darkTheme);
        vec3 gr = mix(vec3(0.79, 0.75, 0.67), vec3(0.16, 0.15, 0.14), u_darkTheme);
        base = mix(bg, gr, ln * 0.55);
      } else if (u_mode == 1) {
        vec3 pCol = texture2D(u_plateTex, v_uv).rgb;
        vec3 rawMetal = vec3(0.76, 0.50, 0.35);
        float etchedMask = smoothstep(v_uv.y - 0.04, v_uv.y + 0.04, u_engraveSweep);
        base = mix(rawMetal, pCol, etchedMask);
        // Subtle sweep glow during engrave & ink wipe passes
        float scan = exp(-abs(v_uv.y - u_engraveSweep) * 40.0) * step(u_engraveSweep, 0.99);
        base += vec3(0.55, 0.28, 0.18) * scan * 0.55;
        shine = mix(52.0, 28.0, etchedMask);
        specAmp = mix(0.60, 0.25 + u_inkSweep * 0.25, etchedMask);
      } else if (u_mode == 2) {
        vec3 paperBack = vec3(0.968, 0.945, 0.892);
        if (gl_FrontFacing) {
          // Top cotton sheet + wool press felt half tone during press roll
          base = paperBack;
          shine = 6.0;
          specAmp = 0.04;
        } else {
          // Revealed face shows converted fine-art impression (u flipped by 3D fold!)
          base = texture2D(u_printTex, vec2(1.0 - v_uv.x, v_uv.y)).rgb;
          shine = 18.0;
          specAmp = 0.12;
        }
      }

      vec3 V = normalize(u_eyePos - v_worldPos);
      vec3 L1 = normalize(vec3(2.8, 4.2, 2.6));
      vec3 L2 = normalize(vec3(-2.4, 2.0, -2.0));
      vec3 H1 = normalize(L1 + V);
      float diff1 = max(dot(N, L1), 0.0);
      float diff2 = max(dot(N, L2), 0.0);
      float spec = pow(max(dot(N, H1), 0.0001), max(shine, 1.0)) * specAmp;
      vec3 col = base * (0.36 + diff1 * 0.62 + diff2 * 0.20) + vec3(spec);
      gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
    }
  `;

  function compileShader(type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s));
    return s;
  }

  const prog = gl.createProgram();
  gl.attachShader(prog, compileShader(gl.VERTEX_SHADER, vsSrc));
  gl.attachShader(prog, compileShader(gl.FRAGMENT_SHADER, fsSrc));
  gl.linkProgram(prog);
  gl.useProgram(prog);

  const lPos = gl.getAttribLocation(prog, "a_pos");
  const lNorm = gl.getAttribLocation(prog, "a_normal");
  const lUv = gl.getAttribLocation(prog, "a_uv");
  const uMvp = gl.getUniformLocation(prog, "u_mvp");
  const uModel = gl.getUniformLocation(prog, "u_model");
  const uMode = gl.getUniformLocation(prog, "u_mode");
  const uColor = gl.getUniformLocation(prog, "u_color");
  const uEyePos = gl.getUniformLocation(prog, "u_eyePos");
  const uShine = gl.getUniformLocation(prog, "u_shininess");
  const uSpec = gl.getUniformLocation(prog, "u_specStr");
  const uEngrave = gl.getUniformLocation(prog, "u_engraveSweep");
  const uInkSweep = gl.getUniformLocation(prog, "u_inkSweep");
  const uDark = gl.getUniformLocation(prog, "u_darkTheme");
  const uPlateTex = gl.getUniformLocation(prog, "u_plateTex");
  const uPrintTex = gl.getUniformLocation(prog, "u_printTex");

  gl.enableVertexAttribArray(lPos);
  gl.enableVertexAttribArray(lNorm);
  gl.enableVertexAttribArray(lUv);

  function createDynTex(unit) {
    const tex = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    return tex;
  }

  const plateTex = createDynTex(0);
  const printTex = createDynTex(1);
  gl.uniform1i(uPlateTex, 0);
  gl.uniform1i(uPrintTex, 1);

  // Mechanical Star-Wheel Etching Press Meshes
  const tableMesh = makeBox(8.6, 0.14, 5.4);
  const railMesh = makeBox(5.0, 0.08, 0.09);
  const cheekMesh = makeBox(0.36, 0.96, 0.12);
  const crossBridgeMesh = makeBox(0.28, 0.10, 1.88);
  const tensionRodMesh = makeBox(0.06, 0.24, 0.06);
  const tensionBarMesh = makeBox(0.32, 0.04, 0.04);
  const bedMesh = makeBox(1.72, 0.05, 1.44);
  const plateTopMesh = makeBox(1.06, 0.024, 1.32, true);
  const rollerUpperMesh = makeCylinderZ(0.24, 1.66, 30);
  const rollerLowerMesh = makeCylinderZ(0.18, 1.66, 26);
  const starHubMesh = makeCylinderZ(0.12, 0.16, 20);
  const starRingMesh = makeTorusZ(0.68, 0.036, 36, 12);
  const starSpokeMesh = makeBox(0.048, 0.78, 0.048);
  const starKnobMesh = makeCylinderZ(0.055, 0.12, 16);

  // Curling Paper Sheet Mesh (32 x 20)
  const P_U = 32, P_V = 20;
  const pVerts = new Float32Array((P_U + 1) * (P_V + 1) * 8);
  const pIdx = [];
  for (let v = 0; v < P_V; v++) {
    for (let u = 0; u < P_U; u++) {
      const a = v * (P_U + 1) + u, b = a + 1, c = (v + 1) * (P_U + 1) + u, d = c + 1;
      pIdx.push(a, c, b, b, c, d);
    }
  }
  const sheetMesh = uploadMesh(pVerts, new Uint16Array(pIdx), true);

  function updatePressSheetMesh(bedX, liftOffset, peel) {
    const pw = 0.56;
    const ph = 0.69;
    const segLen = (2 * pw) / P_U;
    const stride = P_U + 1;

    const hingeX = bedX + pw + 0.08 * peel;
    const baseY = 0.155 + 0.025 + liftOffset + 0.04 * peel;

    const peelFront = -0.1 + 1.48 * peel;
    const finalOpenPhi = 0.44 * peel;

    const colX = new Float32Array(P_U + 1);
    const colY = new Float32Array(P_U + 1);
    const colPhi = new Float32Array(P_U + 1);
    colX[P_U] = hingeX;
    colY[P_U] = baseY;
    colPhi[P_U] = Math.PI;

    for (let i = P_U - 1; i >= 0; i--) {
      const u = i / P_U;
      const t = Math.max(0, Math.min(1, (peelFront - u) / 0.58));
      const s = t * t * (3 - 2 * t);
      const phi = Math.PI * (1 - s) + finalOpenPhi * s;
      colPhi[i] = phi;
      colX[i] = colX[i + 1] + Math.cos(phi) * segLen;
      colY[i] = colY[i + 1] + Math.sin(phi) * segLen;
    }

    for (let vi = 0; vi <= P_V; vi++) {
      const v = vi / P_V;
      const wz = -ph + v * (2 * ph);
      for (let ui = 0; ui <= P_U; ui++) {
        const u = ui / P_U;
        const bow = Math.sin(peel * Math.PI) * 0.03 * Math.pow(1 - u, 2) * (v - 0.5);
        const ptr = (vi * stride + ui) * 8;
        pVerts[ptr] = colX[ui];
        pVerts[ptr + 1] = colY[ui] + Math.max(0, bow);
        pVerts[ptr + 2] = wz;
        pVerts[ptr + 3] = Math.sin(colPhi[ui]);
        pVerts[ptr + 4] = -Math.cos(colPhi[ui]);
        pVerts[ptr + 5] = 0;
        pVerts[ptr + 6] = u;
        pVerts[ptr + 7] = v;
      }
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, sheetMesh.vbo);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, pVerts);
  }

  function bindM(m) {
    gl.bindBuffer(gl.ARRAY_BUFFER, m.vbo);
    gl.vertexAttribPointer(lPos, 3, gl.FLOAT, false, 32, 0);
    gl.vertexAttribPointer(lNorm, 3, gl.FLOAT, false, 32, 12);
    gl.vertexAttribPointer(lUv, 2, gl.FLOAT, false, 32, 24);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.ibo);
  }

  let curVP = Mat4.identity();
  function drawM(m, model, mode, col, shine = 28, spec = 0.25) {
    gl.uniformMatrix4fv(uMvp, false, Mat4.mul(curVP, model));
    gl.uniformMatrix4fv(uModel, false, model);
    gl.uniform1i(uMode, mode);
    gl.uniform3fv(uColor, col);
    gl.uniform1f(uShine, shine);
    gl.uniform1f(uSpec, spec);
    bindM(m);
    gl.drawElements(gl.TRIANGLES, m.count, gl.UNSIGNED_SHORT, 0);
  }

  /* ------------------------------------------------------------------
   * Press Camera, Timeline & Event Wiring
   * ------------------------------------------------------------------ */
  const pCam = {
    yaw: 0.46, pitch: 0.44, dist: 5.5, baseDist: 5.5, baseFocusX: 0.25, followPeel: true,
    targetYaw: 0.46, targetPitch: 0.44, targetDist: 5.5,
    focusX: 0.25, targetFocusX: 0.25
  };

  let pOrbit = null;
  const pPointers = new Map();
  let pPinchDist = null;

  function twoFingerDist(map) {
    const pts = Array.from(map.values());
    return Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
  }

  pressStage.addEventListener("pointerdown", (e) => {
    try { pressStage.setPointerCapture(e.pointerId); } catch {}
    pPointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pPointers.size === 2) {
      pPinchDist = twoFingerDist(pPointers);
      pOrbit = null;
      return;
    }
    pOrbit = { x: e.clientX, y: e.clientY, id: e.pointerId };
  });
  pressStage.addEventListener("pointermove", (e) => {
    if (pPointers.has(e.pointerId)) {
      pPointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    }
    if (pPointers.size === 2 && pPinchDist !== null) {
      const nextDist = twoFingerDist(pPointers);
      pCam.targetDist = Math.max(2.8, Math.min(8.2, pCam.targetDist - (nextDist - pPinchDist) * 0.014));
      pPinchDist = nextDist;
      return;
    }
    if (!pOrbit || pOrbit.id !== e.pointerId) return;
    pCam.targetYaw -= (e.clientX - pOrbit.x) * 0.008;
    pCam.targetPitch = Math.max(0.16, Math.min(1.42, pCam.targetPitch + (e.clientY - pOrbit.y) * 0.007));
    pOrbit.x = e.clientX;
    pOrbit.y = e.clientY;
  });
  function endPressPtr(e) {
    pPointers.delete(e.pointerId);
    if (pPointers.size < 2) pPinchDist = null;
    if (pOrbit && pOrbit.id === e.pointerId) pOrbit = null;
  }
  pressStage.addEventListener("pointerup", endPressPtr);
  pressStage.addEventListener("pointercancel", endPressPtr);
  pressStage.addEventListener("wheel", (e) => {
    e.preventDefault();
    pCam.targetDist = Math.max(2.8, Math.min(8.2, pCam.targetDist + e.deltaY * 0.004));
  }, { passive: false });

  function updatePhaseUi(t) {
    if (timelineSlider) timelineSlider.value = String(Math.round(t * 100));
    if (timelineVal) timelineVal.textContent = `${Math.round(t * 100)}%`;

    let phaseIdx = 0;
    let msg = "Phase 1/4 · Transferring & Engraving Your Plate Matrix...";
    if (t >= 0.74) {
      phaseIdx = 3;
      msg = "Phase 4/4 · Fresh Impression Pulled & Reversed on Rag Paper";
    } else if (t >= 0.36) {
      phaseIdx = 2;
      msg = "Phase 3/4 · Star-Wheel Turning — Feeding Bed Under Squeeze Roller";
    } else if (t >= 0.18) {
      phaseIdx = 1;
      msg = "Phase 2/4 · Wiping Plate & Preparing Damp Cotton Rag Sheet";
    }
    phasePills.forEach((p, idx) => p.classList.toggle("active", idx === phaseIdx));
    if (hudBadge) hudBadge.textContent = msg;
  }

  function setTimeline(val) {
    pState.timeline = Math.max(0, Math.min(1, val));
    updatePhaseUi(pState.timeline);
    const peel = Math.max(0, Math.min(1, (pState.timeline - 0.74) / 0.26));
    if (pCam.followPeel) {
      pCam.targetFocusX = pCam.baseFocusX + peel * 0.58;
      pCam.targetDist = pCam.baseDist + peel * 1.15;
    }
  }

  function playPressAnimation(fromStart = true) {
    if (pState.animRaf) cancelAnimationFrame(pState.animRaf);
    const startT = fromStart ? 0.0 : pState.timeline;
    const t0 = performance.now();
    const duration = fromStart ? 4600 : 2800;
    function step(now) {
      const p = Math.min(1, (now - t0) / duration);
      setTimeline(startT + (1 - startT) * p);
      if (p < 1) pState.animRaf = requestAnimationFrame(step);
      else pState.animRaf = null;
    }
    pState.animRaf = requestAnimationFrame(step);
  }

  function resizePressGL() {
    const rect = pressStage.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(2, Math.round(rect.width * dpr));
    const h = Math.max(2, Math.round(rect.height * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w; canvas.height = h;
    }
    gl.viewport(0, 0, w, h);
  }
  resizePressGL();
  window.addEventListener("resize", resizePressGL);

  // Wire File Upload + Drag-and-Drop on Dropzone & Stage
  const fileInput = document.getElementById("pressFileInput");
  const dropzone = document.getElementById("pressDropzone");
  if (fileInput) {
    fileInput.addEventListener("change", (e) => {
      if (e.target.files && e.target.files[0]) {
        handleUploadedFile(e.target.files[0]);
        // Allow re-picking the same file or another photo in iOS Safari Photos picker
        fileInput.value = "";
      }
    });
  }
  [dropzone, pressStage].forEach((zone) => {
    if (!zone) return;
    zone.addEventListener("dragover", (e) => { e.preventDefault(); if (dropzone) dropzone.classList.add("drag-over"); });
    zone.addEventListener("dragleave", () => { if (dropzone) dropzone.classList.remove("drag-over"); });
    zone.addEventListener("drop", (e) => {
      e.preventDefault();
      if (dropzone) dropzone.classList.remove("drag-over");
      if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]) {
        handleUploadedFile(e.dataTransfer.files[0]);
      }
    });
  });

  // Sample Plates
  document.querySelectorAll("#pressSampleChips .ctrl-chip").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("#pressSampleChips .ctrl-chip").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      renderSampleSource(btn.dataset.sample);
      if (uploadStatus) uploadStatus.textContent = `Using starter plate: ${btn.textContent}`;
      processPrintMatrix();
      playPressAnimation();
    });
  });

  // Medium & Ink & Sliders
  document.querySelectorAll("#pressMediumChips .ctrl-chip").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("#pressMediumChips .ctrl-chip").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      pState.medium = btn.dataset.medium;
      if (mediumLabel) mediumLabel.textContent = btn.textContent;
      processPrintMatrix();
    });
  });

  document.querySelectorAll("#pressInkSwatches .swatch-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("#pressInkSwatches .swatch-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      pState.inkRgb = hexToRgb255(btn.dataset.ink);
      processPrintMatrix();
    });
  });

  contrastSlider.addEventListener("input", (e) => {
    pState.contrast = Number(e.target.value) / 100;
    contrastVal.textContent = `${e.target.value}%`;
    processPrintMatrix();
  });

  grainSlider.addEventListener("input", (e) => {
    pState.grain = Number(e.target.value) / 100;
    grainVal.textContent = `${e.target.value}%`;
    processPrintMatrix();
  });

  mirrorToggle.addEventListener("change", (e) => {
    pState.mirror = e.target.checked;
    processPrintMatrix();
  });

  timelineSlider.addEventListener("input", (e) => {
    if (pState.animRaf) cancelAnimationFrame(pState.animRaf);
    setTimeline(Number(e.target.value) / 100);
  });

  document.getElementById("pressAnimateBtn").addEventListener("click", () => playPressAnimation(true));
  document.getElementById("pressReplayBtn").addEventListener("click", () => playPressAnimation(true));
  document.getElementById("pressDownloadBtn").addEventListener("click", downloadPressedPrintPng);

  document.querySelectorAll("[data-presscam]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("[data-presscam]").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const preset = btn.dataset.presscam;
      const peel = Math.max(0, Math.min(1, (pState.timeline - 0.74) / 0.26));
      if (preset === "front") {
        pCam.followPeel = false;
        pCam.targetYaw = 0.04; pCam.targetPitch = 0.34; pCam.targetDist = 5.4; pCam.targetFocusX = 0.0;
      } else if (preset === "pulled") {
        pCam.followPeel = false;
        pCam.targetYaw = 0.28; pCam.targetPitch = 0.86; pCam.targetDist = 4.6; pCam.targetFocusX = 1.25;
      } else {
        pCam.followPeel = true;
        pCam.baseDist = 5.5; pCam.baseFocusX = 0.25;
        pCam.targetYaw = 0.46; pCam.targetPitch = 0.44;
        pCam.targetDist = pCam.baseDist + peel * 1.15;
        pCam.targetFocusX = pCam.baseFocusX + peel * 0.58;
      }
    });
  });

  /* ------------------------------------------------------------------
   * Press 3D Render Loop
   * ------------------------------------------------------------------ */
  renderSampleSource("horse");
  processPrintMatrix();
  // Smooth introductory press pass from mid-roll to finished pull on arrival!
  setTimeline(0.38);
  setTimeout(() => playPressAnimation(false), 350);

  function uploadCanvasTex(unit, tex, can) {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, can);
  }

  function renderPressFrame() {
    requestAnimationFrame(renderPressFrame);
    if (pressRoot && pressRoot.hidden) return;

    pCam.yaw += (pCam.targetYaw - pCam.yaw) * 0.14;
    pCam.pitch += (pCam.targetPitch - pCam.pitch) * 0.14;
    pCam.dist += (pCam.targetDist - pCam.dist) * 0.14;
    pCam.focusX += (pCam.targetFocusX - pCam.focusX) * 0.12;

    if (pState.texDirty) {
      pState.texDirty = false;
      uploadCanvasTex(0, plateTex, plateCanvas);
      uploadCanvasTex(1, printTex, printCanvas);
    }

    const isDark = (document.documentElement.getAttribute("data-theme") || "daylight") === "nocturne";
    if (isDark) gl.clearColor(0.086, 0.082, 0.078, 1.0);
    else gl.clearColor(0.953, 0.937, 0.902, 1.0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST);

    const aspect = canvas.width / Math.max(1, canvas.height);
    const proj = Mat4.perspective(0.65, aspect, 0.1, 35);
    const ex = pCam.focusX + pCam.dist * Math.cos(pCam.pitch) * Math.sin(pCam.yaw);
    const ey = 0.32 + pCam.dist * Math.sin(pCam.pitch);
    const ez = pCam.dist * Math.cos(pCam.pitch) * Math.cos(pCam.yaw);
    const view = Mat4.lookAt([ex, ey, ez], [pCam.focusX, 0.25, 0], [0, 1, 0]);
    curVP = Mat4.mul(proj, view);

    gl.uniform3fv(uEyePos, [ex, ey, ez]);
    gl.uniform1f(uDark, isDark ? 1.0 : 0.0);

    // Derive mechanical state from timeline t in [0..1]
    const t = pState.timeline;
    const engraveSweep = Math.max(0, Math.min(1, t / 0.22));
    const inkSweep = Math.max(0, Math.min(1, (t - 0.18) / 0.16));
    const rollP = Math.max(0, Math.min(1, (t - 0.36) / 0.38));
    const smoothRoll = rollP * rollP * (3 - 2 * rollP);
    const bedX = -1.08 + 2.04 * smoothRoll;
    const rollerAngle = -bedX * 4.2;
    const peel = Math.max(0, Math.min(1, (t - 0.74) / 0.26));

    // Sheet lays down gracefully between 0.30..0.38, passes under nip, then curls off plate!
    const sheetDrop = Math.max(0, Math.min(1, (t - 0.28) / 0.09));
    const liftOffset = (1 - sheetDrop) * 0.42;
    const showSheet = t > 0.28;

    gl.uniform1f(uEngrave, engraveSweep);
    gl.uniform1f(uInkSweep, inkSweep);

    gl.enable(gl.CULL_FACE);

    // 1. Studio Table & Rails
    drawM(tableMesh, Mat4.translate(0, -0.18, 0), 3, [0.9, 0.87, 0.8], 6, 0.04);
    drawM(railMesh, Mat4.translate(0, 0.05, -0.68), 0, [0.22, 0.22, 0.23], 55, 0.50);
    drawM(railMesh, Mat4.translate(0, 0.05, 0.68), 0, [0.22, 0.22, 0.23], 55, 0.50);

    // 2. Stationary Cast-Iron A-Frame Cheeks + Top Tension Screws
    const ironCol = [0.18, 0.19, 0.20];
    const steelCol = [0.68, 0.71, 0.74];
    const brassCol = [0.84, 0.66, 0.28];
    const woodCol = [0.46, 0.28, 0.17];

    drawM(cheekMesh, Mat4.translate(0, 0.42, -0.88), 0, ironCol, 42, 0.36);
    drawM(cheekMesh, Mat4.translate(0, 0.42, 0.88), 0, ironCol, 42, 0.36);
    drawM(crossBridgeMesh, Mat4.translate(0, 0.92, 0), 0, ironCol, 38, 0.32);

    // Brass tension screws at z = +-0.86
    [-0.86, 0.86].forEach((rz) => {
      drawM(tensionRodMesh, Mat4.translate(0, 0.98, rz), 0, brassCol, 85, 0.75);
      drawM(tensionBarMesh, Mat4.translate(0, 1.08, rz), 0, brassCol, 85, 0.75);
    });

    // 3. Spinning Upper & Lower Cast-Iron Squeeze Rollers (x = 0)
    drawM(rollerUpperMesh, Mat4.mul(Mat4.translate(0, 0.42, 0), Mat4.rotateZ(rollerAngle)), 0, steelCol, 88, 0.78);
    drawM(rollerLowerMesh, Mat4.mul(Mat4.translate(0, -0.09, 0), Mat4.rotateZ(-rollerAngle * 1.3)), 0, [0.35, 0.36, 0.38], 60, 0.52);

    // 4. Spinning 5-Spoke Cast-Iron Star Wheel (z = +1.06)
    const starBase = Mat4.mul(Mat4.translate(0, 0.42, 1.06), Mat4.rotateZ(rollerAngle));
    drawM(starHubMesh, starBase, 0, ironCol, 52, 0.48);
    drawM(starRingMesh, starBase, 0, ironCol, 58, 0.52);
    for (let k = 0; k < 5; k++) {
      const a = (k / 5) * Math.PI * 2;
      const spM = Mat4.mul(starBase, Mat4.mul(Mat4.rotateZ(a), Mat4.translate(0, 0.39, 0)));
      drawM(starSpokeMesh, spM, 0, ironCol, 48, 0.42);
      const kbM = Mat4.mul(starBase, Mat4.mul(Mat4.rotateZ(a), Mat4.translate(0, 0.78, 0.04)));
      drawM(starKnobMesh, kbM, 0, woodCol, 28, 0.24);
    }

    // 5. Gliding Press Bed & Engraved Artwork Matrix Plate
    drawM(bedMesh, Mat4.translate(bedX, 0.12, 0), 0, [0.27, 0.28, 0.30], 40, 0.35);
    drawM(plateTopMesh, Mat4.translate(bedX, 0.155, 0), 1, [0.76, 0.50, 0.35], 36, 0.28);

    // 6. Archival Rag Sheet & 3D Peeled Fine-Art Print
    if (showSheet) {
      updatePressSheetMesh(bedX, liftOffset, peel);
      gl.disable(gl.CULL_FACE);
      drawM(sheetMesh, Mat4.identity(), 2, [0.97, 0.95, 0.90], 10, 0.05);
      gl.enable(gl.CULL_FACE);
    }
  }

  requestAnimationFrame(renderPressFrame);
})();
