(() => {
  "use strict";

  const I18N = window.JHSP_I18N;

  const state = {
    lang: "en",
    track: "tech", // "acad" | "tech" | "biz"
    edu: "master", // none | bach | master | mba | phd
    multiDeg: false,
    age: 28,
    career: 4,
    salary: 6000000,
    bizPos: "none",
    bizInvest: false,
    jlpt: "none", // none | n2 | n1
    jpDeg: false,
    topUni: false,
    innov: false,
    sme: false,
    rd: false,
    growth: false,
    localGov: false,
    invMgmt: false,
    foreignQual: false,
    jpLicense: 0,
    asiaProg: "none", // none | jp | other
    patent: false,
    grants: false,
    papers: false,
    otherRes: false
  };

  const t = () => I18N[state.lang] || I18N.en;

  // Tool Switcher (Living Planner vs HSP Points Calculator)
  const toolTabs = document.querySelectorAll(".tool-switch-btn");
  const livingRoot = document.getElementById("livingToolRoot");
  const hspRoot = document.getElementById("hspToolRoot");

  function setActiveTool(tool) {
    const isHsp = tool === "hsp";
    if (livingRoot) livingRoot.hidden = isHsp;
    if (hspRoot) hspRoot.hidden = !isHsp;
    toolTabs.forEach((b) => {
      const act = b.dataset.tool === (isHsp ? "hsp" : "living");
      b.classList.toggle("active", act);
      b.setAttribute("aria-selected", String(act));
    });
    const url = new URL(window.location.href);
    url.hash = isHsp ? "#hsp" : "";
    window.history.replaceState({}, "", url.toString());
  }

  toolTabs.forEach((btn) => {
    btn.addEventListener("click", () => setActiveTool(btn.dataset.tool));
  });

  // DOM refs inside HSP root
  const el = (id) => document.getElementById(id);
  const hspEdu = el("hspEdu");
  const hspMultiDeg = el("hspMultiDeg");
  const hspAge = el("hspAge");
  const hspAgeHint = el("hspAgeHint");
  const hspCareer = el("hspCareer");
  const hspSalary = el("hspSalary");
  const hspSalaryHint = el("hspSalaryHint");
  const hspBizExtras = el("hspBizExtras");
  const hspBizPos = el("hspBizPos");
  const hspBizInvest = el("hspBizInvest");
  const hspJlpt = el("hspJlpt");
  const hspN2Note = el("hspN2Note");
  const hspJpDeg = el("hspJpDeg");
  const hspTopUni = el("hspTopUni");
  const hspInnov = el("hspInnov");
  const hspSme = el("hspSme");
  const hspRd = el("hspRd");
  const hspGrowth = el("hspGrowth");
  const hspLocalGov = el("hspLocalGov");
  const hspInvMgmtWrap = el("hspInvMgmtWrap");
  const hspInvMgmt = el("hspInvMgmt");
  const hspForeignQual = el("hspForeignQual");
  const hspLicenseWrap = el("hspLicenseWrap");
  const hspLicense = el("hspLicense");
  const hspAsiaProg = el("hspAsiaProg");
  const hspResearchCard = el("hspResearchCard");
  const hspPatent = el("hspPatent");
  const hspGrants = el("hspGrants");
  const hspPapers = el("hspPapers");
  const hspOtherRes = el("hspOtherRes");

  const hspGaugeSvg = el("hspGaugeSvg");
  const hspScoreBig = el("hspScoreBig");
  const hspTrackPill = el("hspTrackPill");
  const hspBar70 = el("hspBar70");
  const hspBar80 = el("hspBar80");
  const hspStatus = el("hspStatus");
  const hspBreakdown = el("hspBreakdown");
  const hspTipsList = el("hspTipsList");
  const hspFaqList = el("hspFaqList");
  const hspFeedback = el("hspFeedback");

  // Official MOJ/ISA Points Calculation
  function calcSalaryPoints(track, age, salary) {
    if (track === "biz") {
      if (salary >= 30000000) return 50;
      if (salary >= 25000000) return 40;
      if (salary >= 20000000) return 30;
      if (salary >= 15000000) return 20;
      if (salary >= 10000000) return 10;
      return 0;
    }
    if (salary >= 10000000) return 40;
    if (salary >= 9000000) return 35;
    if (salary >= 8000000) return 30;
    if (age >= 40) return 0;
    if (salary >= 7000000) return 25;
    if (salary >= 6000000) return 20;
    if (age >= 35) return 0;
    if (salary >= 5000000) return 15;
    if (age >= 30) return 0;
    if (salary >= 4000000) return 10;
    return 0;
  }

  function calculatePoints() {
    const tr = state.track;
    let eduPts = 0;
    if (state.edu === "phd") eduPts = tr === "biz" ? 20 : 30;
    else if (state.edu === "mba") eduPts = tr === "acad" ? 20 : 25;
    else if (state.edu === "master") eduPts = 20;
    else if (state.edu === "bach") eduPts = 10;
    if (state.multiDeg) eduPts += 5;

    let expPts = 0;
    if (tr === "acad") {
      if (state.career >= 7) expPts = 15;
      else if (state.career >= 5) expPts = 10;
      else if (state.career >= 3) expPts = 5;
    } else if (tr === "tech") {
      if (state.career >= 10) expPts = 20;
      else if (state.career >= 7) expPts = 15;
      else if (state.career >= 5) expPts = 10;
      else if (state.career >= 3) expPts = 5;
    } else {
      if (state.career >= 10) expPts = 25;
      else if (state.career >= 7) expPts = 20;
      else if (state.career >= 5) expPts = 15;
      else if (state.career >= 3) expPts = 10;
    }

    let agePts = 0;
    if (tr !== "biz") {
      if (state.age <= 29) agePts = 15;
      else if (state.age <= 34) agePts = 10;
      else if (state.age <= 39) agePts = 5;
    }

    const salaryPts = calcSalaryPoints(tr, state.age, state.salary);
    const belowFloor = (tr === "tech" || tr === "biz") && state.salary < 3000000;

    // Language & University (handle N2 non-stacking with JP degree, Asia-via-JP non-stacking)
    let langUniPts = 0;
    if (state.jlpt === "n1") langUniPts += 15;
    else if (state.jlpt === "n2" && !state.jpDeg) langUniPts += 10;
    if (state.jpDeg) langUniPts += 10;
    if (state.topUni) langUniPts += 10;
    if (state.asiaProg === "other" || (state.asiaProg === "jp" && !state.jpDeg)) langUniPts += 5;

    // Employer & Licenses
    let empPts = 0;
    if (state.innov) {
      empPts += 10;
      if (state.sme) empPts += 10;
    }
    if (state.rd) empPts += 5;
    if (state.growth) empPts += 10;
    if (state.localGov) empPts += 10;
    if (tr !== "acad" && state.invMgmt) empPts += 10;
    if (state.foreignQual) empPts += 5;
    if (tr === "tech") empPts += Number(state.jpLicense) === 2 ? 10 : Number(state.jpLicense) === 1 ? 5 : 0;

    // Research or Executive Bonuses
    let resExecPts = 0;
    if (tr === "biz") {
      if (state.bizPos === "rep") resExecPts += 10;
      else if (state.bizPos === "dir") resExecPts += 5;
      if (state.bizInvest) resExecPts += 5;
    } else {
      const count = [state.patent, state.grants, state.papers, state.otherRes].filter(Boolean).length;
      if (tr === "tech" && count >= 1) resExecPts = 15;
      else if (tr === "acad") resExecPts = count >= 2 ? 25 : count === 1 ? 20 : 0;
    }

    const total = eduPts + expPts + agePts + salaryPts + langUniPts + empPts + resExecPts;
    return { eduPts, expPts, agePts, salaryPts, langUniPts, empPts, resExecPts, total, belowFloor };
  }

  function renderGauge(total, belowFloor) {
    const r = 58;
    const cx = 74;
    const cy = 74;
    const circ = 2 * Math.PI * r;
    const capped = Math.min(total, 100);
    const dash = (capped / 100) * circ;
    const strokeCol = belowFloor ? "#f06a5c" : total >= 80 ? "#10d996" : total >= 70 ? "#5deab9" : "#e5a93c";

    hspGaugeSvg.innerHTML = `
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="rgba(255,255,255,0.09)" stroke-width="11" />
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${strokeCol}" stroke-width="11" stroke-linecap="round"
        stroke-dasharray="${dash.toFixed(2)} ${circ.toFixed(2)}" transform="rotate(-90 ${cx} ${cy})" />
    `;
  }

  function showFb(msg) {
    hspFeedback.textContent = msg;
    window.clearTimeout(showFb._t);
    showFb._t = window.setTimeout(() => { hspFeedback.textContent = ""; }, 3200);
  }

  function render() {
    const dict = t();
    const res = calculatePoints();

    // Conditional UI visibility
    document.querySelectorAll(".hsp-track-btn").forEach((b) => {
      const act = b.dataset.track === state.track;
      b.classList.toggle("active", act);
      b.setAttribute("aria-selected", String(act));
    });
    hspBizExtras.hidden = state.track !== "biz";
    hspResearchCard.hidden = state.track === "biz";
    hspLicenseWrap.hidden = state.track !== "tech";
    hspInvMgmtWrap.hidden = state.track === "acad";
    hspAgeHint.hidden = state.track !== "biz";
    hspSalaryHint.textContent = state.track === "acad" ? dict.hintSalaryAcad : dict.hintSalaryFloor;
    hspSme.disabled = !state.innov;
    if (!state.innov) {
      state.sme = false;
      hspSme.checked = false;
    }
    hspN2Note.hidden = !(state.jlpt === "n2" && state.jpDeg);

    // Score Gauge & Milestones
    renderGauge(res.total, res.belowFloor);
    hspScoreBig.textContent = String(res.total);
    hspTrackPill.textContent = state.track === "acad" ? "i(a)" : state.track === "tech" ? "i(b)" : "i(c)";
    hspBar70.style.width = `${Math.min(100, (res.total / 70) * 100).toFixed(1)}%`;
    hspBar80.style.width = `${Math.min(100, (res.total / 80) * 100).toFixed(1)}%`;

    hspStatus.classList.remove("is-surplus", "is-shortfall");
    if (res.belowFloor) {
      hspStatus.classList.add("is-shortfall");
      hspStatus.textContent = dict.statusNeedFloor;
    } else if (res.total >= 80) {
      hspStatus.classList.add("is-surplus");
      hspStatus.textContent = dict.status80;
    } else if (res.total >= 70) {
      hspStatus.classList.add("is-surplus");
      hspStatus.textContent = dict.status70(80 - res.total);
    } else {
      hspStatus.textContent = dict.statusBelow(70 - res.total);
    }

    // Breakdown rows
    const rows = [
      [dict.bkEdu, res.eduPts],
      [dict.bkExp, res.expPts],
      [dict.bkAge, res.agePts],
      [dict.bkSalary, res.salaryPts],
      [dict.bkLangUni, res.langUniPts],
      [dict.bkEmployer, res.empPts],
      [dict.bkResearch, res.resExecPts]
    ];
    hspBreakdown.innerHTML = rows.map(([k, v]) => `
      <div class="hsp-bk-row"><span>${k}</span><strong>+${v}</strong></div>
    `).join("");

    // Dynamic Boost Tips
    const tips = [];
    if (res.total < 80) {
      if (state.jlpt !== "n1") tips.push(dict.tipN1);
      if (state.jlpt === "none" && !state.jpDeg) tips.push(dict.tipN2);
      if (!state.topUni) tips.push(dict.tipTopUni);
      if (!state.innov) tips.push(dict.tipInnov);
      if (state.track === "tech" && Number(state.jpLicense) < 2) tips.push(dict.tipLic);
      if (state.edu === "bach" || state.edu === "none") tips.push(dict.tipPhd);
    }
    hspTipsList.innerHTML = tips.length
      ? tips.slice(0, 4).map((x) => `<li>${x}</li>`).join("")
      : `<li class="tip-done">${dict.tipsEmpty}</li>`;
  }

  function applyHspLang(lang) {
    state.lang = I18N[lang] ? lang : "en";
    const dict = t();

    document.querySelectorAll("[data-hsp-i18n]").forEach((node) => {
      const k = node.getAttribute("data-hsp-i18n");
      if (typeof dict[k] === "string") node.textContent = dict[k];
    });

    // Update <select> option texts
    Array.from(hspEdu.options).forEach((o) => {
      const map = { none: "eduNone", bach: "eduBach", master: "eduMaster", mba: "eduMba", phd: "eduPhd" };
      if (map[o.value]) o.textContent = dict[map[o.value]];
    });
    Array.from(hspBizPos.options).forEach((o) => {
      const map = { none: "bizPosNone", dir: "bizPosDir", rep: "bizPosRep" };
      if (map[o.value]) o.textContent = dict[map[o.value]];
    });
    Array.from(hspJlpt.options).forEach((o) => {
      const map = { none: "jlptNone", n2: "jlptN2", n1: "jlptN1" };
      if (map[o.value]) o.textContent = dict[map[o.value]];
    });
    Array.from(hspLicense.options).forEach((o) => {
      const map = { "0": "lic0", "1": "lic1", "2": "lic2" };
      if (map[o.value]) o.textContent = dict[map[o.value]];
    });
    Array.from(hspAsiaProg.options).forEach((o) => {
      const map = { none: "asiaNone", jp: "asiaJp", other: "asiaOther" };
      if (map[o.value]) o.textContent = dict[map[o.value]];
    });

    const openStates = Array.from(hspFaqList.querySelectorAll("details")).map((d) => d.open);
    hspFaqList.innerHTML = dict.faq.map((f, i) => `
      <details class="faq-item"${openStates[i] ? " open" : ""}>
        <summary><span>${f.q}</span><span class="faq-toggle" aria-hidden="true">+</span></summary>
        <p>${f.a}</p>
      </details>
    `).join("");

    render();
  }

  // Events
  document.querySelectorAll(".hsp-track-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.track = btn.dataset.track;
      render();
    });
  });

  const bind = (node, key, type = "value") => {
    const evt = type === "checked" ? "change" : "input";
    node.addEventListener(evt, () => {
      if (type === "checked") state[key] = node.checked;
      else if (type === "number") state[key] = Math.max(0, Number(node.value) || 0);
      else state[key] = node.value;
      render();
    });
    if (node.tagName === "SELECT") node.addEventListener("change", () => {
      state[key] = node.value;
      render();
    });
  };

  bind(hspEdu, "edu");
  bind(hspMultiDeg, "multiDeg", "checked");
  bind(hspAge, "age", "number");
  bind(hspCareer, "career", "number");
  bind(hspSalary, "salary", "number");
  bind(hspBizPos, "bizPos");
  bind(hspBizInvest, "bizInvest", "checked");
  bind(hspJlpt, "jlpt");
  bind(hspJpDeg, "jpDeg", "checked");
  bind(hspTopUni, "topUni", "checked");
  bind(hspInnov, "innov", "checked");
  bind(hspSme, "sme", "checked");
  bind(hspRd, "rd", "checked");
  bind(hspGrowth, "growth", "checked");
  bind(hspLocalGov, "localGov", "checked");
  bind(hspInvMgmt, "invMgmt", "checked");
  bind(hspForeignQual, "foreignQual", "checked");
  bind(hspLicense, "jpLicense");
  bind(hspAsiaProg, "asiaProg");
  bind(hspPatent, "patent", "checked");
  bind(hspGrants, "grants", "checked");
  bind(hspPapers, "papers", "checked");
  bind(hspOtherRes, "otherRes", "checked");

  el("hspResetBtn").addEventListener("click", () => {
    Object.assign(state, {
      track: "tech", edu: "master", multiDeg: false, age: 28, career: 4, salary: 6000000,
      bizPos: "none", bizInvest: false, jlpt: "none", jpDeg: false, topUni: false,
      innov: false, sme: false, rd: false, growth: false, localGov: false, invMgmt: false,
      foreignQual: false, jpLicense: 0, asiaProg: "none",
      patent: false, grants: false, papers: false, otherRes: false
    });
    hspEdu.value = state.edu; hspMultiDeg.checked = false; hspAge.value = state.age;
    hspCareer.value = state.career; hspSalary.value = state.salary; hspBizPos.value = "none";
    hspBizInvest.checked = false; hspJlpt.value = "none"; hspJpDeg.checked = false;
    hspTopUni.checked = false; hspInnov.checked = false; hspSme.checked = false;
    hspRd.checked = false; hspGrowth.checked = false; hspLocalGov.checked = false;
    hspInvMgmt.checked = false; hspForeignQual.checked = false; hspLicense.value = "0";
    hspAsiaProg.value = "none"; hspPatent.checked = false; hspGrants.checked = false;
    hspPapers.checked = false; hspOtherRes.checked = false;
    render();
  });

  // Bridge button: Send HSP annual salary -> Living & Budget Planner (Working Pro mode)
  el("hspSendSalaryBtn").addEventListener("click", () => {
    const monthlyNet = Math.round(((Number(state.salary) || 0) * 0.78) / 12 / 1000) * 1000;
    const proBtn = document.querySelector('.calc-mode-tab[data-mode="pro"]');
    const salEl = document.getElementById("salaryInput");
    if (proBtn) proBtn.click();
    if (salEl) {
      salEl.value = String(monthlyNet);
      salEl.dispatchEvent(new Event("input", { bubbles: true }));
    }
    setActiveTool("living");
    window.scrollTo({ top: 0, behavior: "smooth" });
    showFb(t().fbSent(`¥${monthlyNet.toLocaleString("ja-JP")}`));
  });

  // Export CSV
  el("hspExportBtn").addEventListener("click", () => {
    const res = calculatePoints();
    const dict = t();
    const rows = [
      ["Category", "Points"],
      ["Track", state.track === "acad" ? "i(a)" : state.track === "tech" ? "i(b)" : "i(c)"],
      [dict.bkEdu, res.eduPts],
      [dict.bkExp, res.expPts],
      [dict.bkAge, res.agePts],
      [dict.bkSalary, res.salaryPts],
      [dict.bkLangUni, res.langUniPts],
      [dict.bkEmployer, res.empPts],
      [dict.bkResearch, res.resExecPts],
      ["TOTAL", res.total]
    ];
    const csv = "\uFEFF" + rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\r\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `japan-hsp-points-${state.track}-${res.total}pts.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(a.href), 1500);
    showFb(dict.fbHspCsv);
  });

  el("hspPrintBtn").addEventListener("click", () => window.print());

  // Sync with main EN / Romaji / 日本語 switcher
  document.addEventListener("click", (e) => {
    const btn = e.target.closest(".jc-lang-btn");
    if (btn) applyHspLang(btn.dataset.lang);
  });

  // Boot
  const params = new URLSearchParams(window.location.search);
  const rawLang = (params.get("lang") || "").toLowerCase();
  let savedLang = "";
  try { savedLang = localStorage.getItem("hp_jcalc_lang") || ""; } catch {}
  if (I18N[rawLang]) state.lang = rawLang;
  else if (rawLang === "jp") state.lang = "ja";
  else if (rawLang === "ro") state.lang = "romaji";
  else if (I18N[savedLang]) state.lang = savedLang;

  applyHspLang(state.lang);

  if (params.get("tool") === "hsp" || window.location.hash === "#hsp") {
    setActiveTool("hsp");
  }
})();
