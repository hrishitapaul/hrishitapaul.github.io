(() => {
  "use strict";

  const I18N = window.JSAL_I18N;

  const state = {
    lang: "en",
    inputMode: "annual", // annual | monthly
    annualGross: 6000000,
    monthlyBase: 400000,
    bonusMonths: 2,
    age: 28,
    yearMode: "yr2", // yr1 | yr2
    healthRate: 4.925, // Tokyo Kyokai Kenpo Mar 2026 employee %
    spouse: false,
    deps: 0,
    curr: "JPY"
  };

  const CURR_META = {
    JPY: { sym: "¥", rate: 1, loc: "ja-JP", dec: 0 },
    INR: { sym: "₹", rate: 0.57, loc: "en-IN", dec: 0 },
    USD: { sym: "$", rate: 0.0061, loc: "en-US", dec: 0 },
    EUR: { sym: "€", rate: 0.0058, loc: "en-IE", dec: 0 }
  };

  const t = () => I18N[state.lang] || I18N.en;
  const el = (id) => document.getElementById(id);

  const livingRoot = el("livingToolRoot");
  const hspRoot = el("hspToolRoot");
  const salaryRoot = el("salaryToolRoot");

  function switchTool(tool) {
    if (livingRoot) livingRoot.hidden = tool !== "living";
    if (hspRoot) hspRoot.hidden = tool !== "hsp";
    if (salaryRoot) salaryRoot.hidden = tool !== "salary";
    document.querySelectorAll(".tool-switch-btn").forEach((b) => {
      const act = b.dataset.tool === tool;
      b.classList.toggle("active", act);
      b.setAttribute("aria-selected", String(act));
    });
    const url = new URL(window.location.href);
    url.hash = tool === "living" ? "" : `#${tool}`;
    window.history.replaceState({}, "", url.toString());
  }

  // Override/handle tool switcher buttons cleanly for all 3 tools
  document.querySelectorAll(".tool-switch-btn").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopImmediatePropagation();
      switchTool(btn.dataset.tool);
    }, true);
  });

  // Tax & Social Insurance Math (2026 Tokyo Approximation)
  function calcEmpDeduction2026(gross) {
    if (gross <= 2200000) return Math.min(gross, 740000);
    if (gross <= 3600000) return Math.floor(gross * 0.30 + 80000);
    if (gross <= 6600000) return Math.floor(gross * 0.20 + 440000);
    if (gross <= 8500000) return Math.floor(gross * 0.10 + 1100000);
    return 1950000;
  }

  function calcNationalBasic2026(empInc) {
    if (empInc <= 4890000) return 1040000;
    if (empInc <= 6550000) return 880000;
    if (empInc <= 23500000) return 580000;
    if (empInc <= 24000000) return 480000;
    if (empInc <= 24500000) return 320000;
    if (empInc <= 25000000) return 160000;
    return 0;
  }

  function calcNationalTaxBracket(taxable) {
    if (taxable <= 0) return 0;
    const tx = Math.floor(taxable / 1000) * 1000;
    let raw = 0;
    if (tx <= 1950000) raw = tx * 0.05;
    else if (tx <= 3300000) raw = tx * 0.10 - 97500;
    else if (tx <= 6950000) raw = tx * 0.20 - 427500;
    else if (tx <= 9000000) raw = tx * 0.23 - 636000;
    else if (tx <= 18000000) raw = tx * 0.33 - 1536000;
    else if (tx <= 40000000) raw = tx * 0.40 - 2796000;
    else raw = tx * 0.45 - 4796000;
    return Math.floor(raw * 1.021); // +2.1% reconstruction surtax
  }

  function calculateSalary() {
    const bonusMo = Math.max(0, Math.min(12, Number(state.bonusMonths) || 0));
    const annualGross = state.inputMode === "annual"
      ? Math.max(0, Number(state.annualGross) || 0)
      : Math.max(0, Number(state.monthlyBase) || 0) * (12 + bonusMo);
    const monthlyBase = annualGross / (12 + bonusMo);
    const bonusAnnual = monthlyBase * bonusMo;

    const healthRateDec = Math.max(0, Number(state.healthRate) || 4.925) / 100;
    const healthBaseMo = Math.min(monthlyBase, 1390000);
    const pensionBaseMo = state.age >= 70 ? 0 : Math.min(monthlyBase, 650000);
    const bonusHealthCap = Math.min(bonusAnnual, 5730000);
    const bonusPensionCap = state.age >= 70 ? 0 : Math.min(bonusAnnual, 3000000); // ~2 bonus events x 1.5M

    const healthYr = Math.round((healthBaseMo * 12 + bonusHealthCap) * healthRateDec);
    const childYr = Math.round((healthBaseMo * 12 + bonusHealthCap) * 0.00115); // Apr 2026 0.115%
    const careYr = (state.age >= 40 && state.age <= 64) ? Math.round((healthBaseMo * 12 + bonusHealthCap) * 0.0081) : 0;
    const pensionYr = Math.round((pensionBaseMo * 12 + bonusPensionCap) * 0.0915);
    const empInsYr = state.age >= 75 ? 0 : Math.round(annualGross * 0.005); // FY2026 0.50%
    const socialYr = healthYr + childYr + careYr + pensionYr + empInsYr;

    const empDed = calcEmpDeduction2026(annualGross);
    const empInc = Math.max(0, annualGross - empDed);
    const basicNat = calcNationalBasic2026(empInc);
    const spouseNat = state.spouse ? 380000 : 0;
    const depsNat = (Number(state.deps) || 0) * 380000;
    const taxableNat = Math.max(0, empInc - socialYr - basicNat - spouseNat - depsNat);
    const incomeTaxYr = calcNationalTaxBracket(taxableNat);

    const basicRes = 430000;
    const spouseRes = state.spouse ? 330000 : 0;
    const depsRes = (Number(state.deps) || 0) * 330000;
    const taxableRes = Math.floor(Math.max(0, empInc - socialYr - basicRes - spouseRes - depsRes) / 1000) * 1000;
    const resTaxYrFull = taxableRes > 0 ? Math.floor(taxableRes * 0.10) + 5000 : 0;
    const resTaxYrApplied = state.yearMode === "yr1" ? 0 : resTaxYrFull;

    const netYr1 = Math.max(0, annualGross - socialYr - incomeTaxYr);
    const netYr2 = Math.max(0, annualGross - socialYr - incomeTaxYr - resTaxYrFull);
    const totalDedYr = socialYr + incomeTaxYr + resTaxYrApplied;
    const netYr = Math.max(0, annualGross - totalDedYr);
    const effRate = annualGross > 0 ? (totalDedYr / annualGross) * 100 : 0;

    return {
      annualGross, monthlyBase, healthBaseMo, pensionBaseMo,
      healthYr, childYr, careYr, pensionYr, empInsYr, socialYr,
      empDed, basicNat, taxableNat, incomeTaxYr,
      taxableRes, resTaxYrFull, resTaxYrApplied,
      totalDedYr, netYr, netYr1, netYr2, effRate
    };
  }

  function fmt(jpy, curr = state.curr) {
    const m = CURR_META[curr] || CURR_META.JPY;
    const v = Math.round(jpy * m.rate);
    return `${m.sym}${Math.abs(v).toLocaleString(m.loc)}`;
  }
  const fmtY = (jpy) => `¥${Math.round(jpy).toLocaleString("ja-JP")}`;

  function renderDonut(res) {
    const dict = t();
    const parts = [
      { key: "net", label: dict.legNet, val: res.netYr, color: "#10d996" },
      { key: "soc", label: dict.legSoc, val: res.socialYr, color: "#7f6be0" },
      { key: "tax", label: dict.legTax, val: res.incomeTaxYr, color: "#38b2ac" },
      { key: "res", label: dict.legRes, val: res.resTaxYrApplied, color: "#e5a93c" }
    ];
    const r = 42, cx = 56, cy = 56, circ = 2 * Math.PI * r;
    let off = 0;
    let body = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="11" />`;
    if (res.annualGross > 0) {
      parts.forEach((p) => {
        if (p.val <= 0) return;
        const dash = Math.max(0, (p.val / res.annualGross) * circ - 1.5);
        body += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${p.color}" stroke-width="11" stroke-dasharray="${dash.toFixed(2)} ${circ.toFixed(2)}" stroke-dashoffset="${(-off).toFixed(2)}" transform="rotate(-90 ${cx} ${cy})" />`;
        off += (p.val / res.annualGross) * circ;
      });
    }
    el("salDonutSvg").innerHTML = body;
    const netPct = res.annualGross > 0 ? Math.round((res.netYr / res.annualGross) * 100) : 0;
    el("salDonutPct").textContent = `${netPct}%`;
    el("salDonutLbl").textContent = dict.donutCenterNet;

    el("salRingLegend").innerHTML = parts.map((p) => {
      const pct = res.annualGross > 0 ? Math.round((p.val / res.annualGross) * 100) : 0;
      return `<span class="ring-leg-item"><i style="background:${p.color}"></i>${p.label} <strong>${pct}%</strong></span>`;
    }).join("");
  }

  function render() {
    const dict = t();
    const res = calculateSalary();

    el("salGrossLbl").textContent = state.inputMode === "annual" ? dict.lblGrossAmt : dict.lblGrossMo;
    el("salAgeWarn").hidden = state.age < 75;

    el("salMonthlyNet").textContent = fmt(res.netYr / 12);
    el("salAnnualNet").textContent = `${dict.annualNetLbl}: ${fmt(res.netYr)}`;
    el("salEffRate").textContent = `${dict.effRateLbl}: ${res.effRate.toFixed(1)}%`;

    el("salYr1Val").textContent = `${fmt(res.netYr1 / 12)}`;
    el("salYr2Val").textContent = `${fmt(res.netYr2 / 12)}`;

    renderDonut(res);

    const bkRows = [
      [dict.bkHealth, res.healthYr / 12],
      [dict.bkChild, res.childYr / 12],
      ...(res.careYr > 0 ? [[dict.bkCare, res.careYr / 12]] : []),
      [dict.bkPension, res.pensionYr / 12],
      [dict.bkEmp, res.empInsYr / 12],
      [dict.bkIncome, res.incomeTaxYr / 12],
      [dict.bkResident, res.resTaxYrApplied / 12]
    ];
    el("salBreakdown").innerHTML = bkRows.map(([k, v]) => `
      <div class="hsp-bk-row"><span>${k}</span><strong>${fmt(v)}</strong></div>
    `).join("") + `<div class="hsp-bk-row sal-total-row"><span>${dict.bkTotalDed}</span><strong>${fmt(res.totalDedYr / 12)}</strong></div>`;

    const audit = [
      [dict.aGrossYr, fmtY(res.annualGross)],
      [dict.aSocYr, fmtY(res.socialYr)],
      [dict.aEmpDed, fmtY(res.empDed)],
      [dict.aBasicDed, fmtY(res.basicNat)],
      [dict.aNatTaxable, fmtY(res.taxableNat)],
      [dict.aNatTaxYr, fmtY(res.incomeTaxYr)],
      [dict.aResTaxable, fmtY(res.taxableRes)],
      [dict.aResTaxYr, fmtY(res.resTaxYrFull)],
      [dict.aHealthBase, fmtY(res.healthBaseMo)],
      [dict.aPensionBase, fmtY(res.pensionBaseMo)]
    ];
    el("salAuditGrid").innerHTML = audit.map(([k, v]) => `
      <div class="audit-cell"><span>${k}</span><strong>${v}</strong></div>
    `).join("");

    document.querySelectorAll(".sal-curr-btn").forEach((b) => b.classList.toggle("active", b.dataset.curr === state.curr));
    document.querySelectorAll(".sal-inp-btn").forEach((b) => b.classList.toggle("active", b.dataset.inpmode === state.inputMode));
    document.querySelectorAll(".sal-yr-btn").forEach((b) => b.classList.toggle("active", b.dataset.yrmode === state.yearMode));
  }

  function applyLang(lang) {
    state.lang = I18N[lang] ? lang : "en";
    const dict = t();
    document.querySelectorAll("[data-sal-i18n]").forEach((n) => {
      const k = n.getAttribute("data-sal-i18n");
      if (typeof dict[k] === "string") n.textContent = dict[k];
    });
    const faqWrap = el("salFaqList");
    if (faqWrap) {
      const opens = Array.from(faqWrap.querySelectorAll("details")).map((d) => d.open);
      faqWrap.innerHTML = dict.faq.map((f, i) => `
        <details class="faq-item"${opens[i] ? " open" : ""}>
          <summary><span>${f.q}</span><span class="faq-toggle" aria-hidden="true">+</span></summary>
          <p>${f.a}</p>
        </details>
      `).join("");
    }
    render();
  }

  function showFb(msg) {
    el("salFeedback").textContent = msg;
    window.clearTimeout(showFb._t);
    showFb._t = window.setTimeout(() => { el("salFeedback").textContent = ""; }, 3200);
  }

  // Events
  document.querySelectorAll(".sal-inp-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.inputMode = btn.dataset.inpmode;
      el("salGrossInput").value = state.inputMode === "annual" ? state.annualGross : state.monthlyBase;
      render();
    });
  });

  document.querySelectorAll(".sal-yr-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.yearMode = btn.dataset.yrmode;
      render();
    });
  });

  document.querySelectorAll(".sal-curr-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.curr = btn.dataset.curr;
      render();
    });
  });

  el("salGrossInput").addEventListener("input", () => {
    const v = Math.max(0, Number(el("salGrossInput").value) || 0);
    if (state.inputMode === "annual") state.annualGross = v;
    else state.monthlyBase = v;
    render();
  });
  el("salBonusInput").addEventListener("input", () => {
    state.bonusMonths = Math.max(0, Math.min(12, Number(el("salBonusInput").value) || 0));
    render();
  });
  el("salAgeInput").addEventListener("input", () => {
    state.age = Math.max(15, Math.min(100, Number(el("salAgeInput").value) || 28));
    render();
  });
  el("salHealthRate").addEventListener("input", () => {
    state.healthRate = Math.max(0, Math.min(15, Number(el("salHealthRate").value) || 4.925));
    render();
  });
  el("salSpouseCheck").addEventListener("change", () => {
    state.spouse = el("salSpouseCheck").checked;
    render();
  });
  el("salDepsInput").addEventListener("input", () => {
    state.deps = Math.max(0, Math.min(20, Number(el("salDepsInput").value) || 0));
    render();
  });

  el("salResetBtn").addEventListener("click", () => {
    Object.assign(state, {
      inputMode: "annual", annualGross: 6000000, monthlyBase: 400000, bonusMonths: 2,
      age: 28, yearMode: "yr2", healthRate: 4.925, spouse: false, deps: 0, curr: "JPY"
    });
    el("salGrossInput").value = state.annualGross;
    el("salBonusInput").value = state.bonusMonths;
    el("salAgeInput").value = state.age;
    el("salHealthRate").value = state.healthRate;
    el("salSpouseCheck").checked = false;
    el("salDepsInput").value = 0;
    render();
  });

  // Cross-Tool Bridges
  el("salSendBudgetBtn").addEventListener("click", () => {
    const res = calculateSalary();
    const netMo = Math.round(res.netYr / 12 / 1000) * 1000;
    const proBtn = document.querySelector('.calc-mode-tab[data-mode="pro"]');
    const salEl = el("salaryInput");
    if (proBtn) proBtn.click();
    if (salEl) {
      salEl.value = String(netMo);
      salEl.dispatchEvent(new Event("input", { bubbles: true }));
    }
    switchTool("living");
    window.scrollTo({ top: 0, behavior: "smooth" });
    showFb(t().fbToBudget(fmtY(netMo)));
  });

  el("salSendHspBtn").addEventListener("click", () => {
    const res = calculateSalary();
    const hspSal = el("hspSalary");
    const hspAge = el("hspAge");
    if (hspSal) {
      hspSal.value = String(Math.round(res.annualGross));
      hspSal.dispatchEvent(new Event("input", { bubbles: true }));
    }
    if (hspAge) {
      hspAge.value = String(state.age);
      hspAge.dispatchEvent(new Event("input", { bubbles: true }));
    }
    switchTool("hsp");
    window.scrollTo({ top: 0, behavior: "smooth" });
    showFb(t().fbToHsp(fmtY(res.annualGross)));
  });

  el("salExportBtn").addEventListener("click", () => {
    const dict = t();
    const res = calculateSalary();
    const rows = [
      ["Item", "Monthly (JPY)", "Annual (JPY)"],
      [dict.aGrossYr, Math.round(res.annualGross / 12), Math.round(res.annualGross)],
      [dict.bkHealth, Math.round(res.healthYr / 12), res.healthYr],
      [dict.bkChild, Math.round(res.childYr / 12), res.childYr],
      [dict.bkCare, Math.round(res.careYr / 12), res.careYr],
      [dict.bkPension, Math.round(res.pensionYr / 12), res.pensionYr],
      [dict.bkEmp, Math.round(res.empInsYr / 12), res.empInsYr],
      [dict.bkIncome, Math.round(res.incomeTaxYr / 12), res.incomeTaxYr],
      [dict.bkResident, Math.round(res.resTaxYrApplied / 12), res.resTaxYrApplied],
      [dict.bkTotalDed, Math.round(res.totalDedYr / 12), res.totalDedYr],
      [dict.deckKicker, Math.round(res.netYr / 12), res.netYr]
    ];
    const csv = "\uFEFF" + rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\r\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `japan-salary-2026-${Math.round(res.annualGross)}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(a.href), 1500);
    showFb(dict.fbSalCsv);
  });

  el("salPrintBtn").addEventListener("click", () => window.print());

  document.addEventListener("click", (e) => {
    const btn = e.target.closest(".jc-lang-btn");
    if (btn) applyLang(btn.dataset.lang);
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

  applyLang(state.lang);

  if (params.get("tool") === "salary" || window.location.hash === "#salary") {
    switchTool("salary");
  }
})();
