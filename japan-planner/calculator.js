(() => {
  "use strict";

  const I18N = window.JCALC_I18N;

  // 14 Destinations grouped by Japanese region (Tokyo = 1.00 baseline)
  const CITIES = [
    { id: "tokyo", region: "kanto", rent: 1.00, living: 1.00 },
    { id: "yokohama", region: "kanto", rent: 0.84, living: 0.96 },
    { id: "kamakura", region: "kanto", rent: 0.77, living: 0.95 },
    { id: "osaka", region: "kansai", rent: 0.78, living: 0.93 },
    { id: "kyoto", region: "kansai", rent: 0.74, living: 0.92 },
    { id: "kobe", region: "kansai", rent: 0.72, living: 0.92 },
    { id: "nara", region: "kansai", rent: 0.58, living: 0.89 },
    { id: "kanazawa", region: "chubu", rent: 0.56, living: 0.86 },
    { id: "nagoya", region: "chubu", rent: 0.70, living: 0.91 },
    { id: "fukuoka", region: "other", rent: 0.65, living: 0.88 },
    { id: "sapporo", region: "other", rent: 0.60, living: 0.87 },
    { id: "sendai", region: "other", rent: 0.61, living: 0.88 },
    { id: "hiroshima", region: "other", rent: 0.59, living: 0.87 },
    { id: "regional", region: "other", rent: 0.49, living: 0.82 }
  ];

  const REGION_ORDER = ["kanto", "kansai", "chubu", "other"];

  const ACCOM_BASE_RENT = {
    dorm: 46000,
    sharehouse: 69000,
    furnished_short: 112000,
    private_out: 92000,
    private_central: 132000,
    family: 188000,
    covered: 0
  };

  const LIFESTYLE_MULT = {
    budget: { rent: 0.88, living: 0.78 },
    balanced: { rent: 1.00, living: 1.00 },
    comfortable: { rent: 1.18, living: 1.30 }
  };

  const CURRENCIES = {
    JPY: { symbol: "¥", rate: 1, locale: "ja-JP", unit: "¥" },
    INR: { symbol: "₹", rate: 0.57, locale: "en-IN", unit: "₹ per ¥1" },
    USD: { symbol: "$", rate: 0.0061, locale: "en-US", unit: "$ per ¥1" },
    EUR: { symbol: "€", rate: 0.0058, locale: "en-IE", unit: "€ per ¥1" }
  };

  const CATEGORIES = [
    { id: "rent", group: "housing", color: "#10d996", max: 350000, step: 1000, studentBase: 69000, proBase: 92000, resBase: 112000 },
    { id: "groceries", group: "food", color: "#7f6be0", max: 120000, step: 1000, studentBase: 31000, proBase: 38000, resBase: 30000 },
    { id: "dining", group: "food", color: "#9b87f5", max: 100000, step: 1000, studentBase: 12000, proBase: 22000, resBase: 20000 },
    { id: "utilities", group: "fixed", color: "#38b2ac", max: 50000, step: 500, studentBase: 8500, proBase: 12500, resBase: 9500 },
    { id: "transport", group: "fixed", color: "#5c7cfa", max: 50000, step: 500, studentBase: 6500, proBase: 10000, resBase: 9000 },
    { id: "telecom", group: "fixed", color: "#2b9e7e", max: 25000, step: 500, studentBase: 5500, proBase: 6000, resBase: 4500 },
    { id: "health", group: "fixed", color: "#68d391", max: 50000, step: 500, studentBase: 2500, proBase: 0, resBase: 4000 },
    { id: "leisure", group: "life", color: "#e5a93c", max: 80000, step: 1000, studentBase: 9000, proBase: 16000, resBase: 12000 },
    { id: "other", group: "life", color: "#f08c7d", max: 80000, step: 500, studentBase: 7000, proBase: 10000, resBase: 18000 }
  ];

  const RING_GROUPS = [
    { key: "housing", labelKey: "ringLegendHousing", color: "#10d996" },
    { key: "food", labelKey: "ringLegendFood", color: "#7f6be0" },
    { key: "fixed", labelKey: "ringLegendFixed", color: "#38b2ac" },
    { key: "life", labelKey: "ringLegendLife", color: "#e5a93c" }
  ];

  const PRICE_ITEMS = [
    { cat: "Food & Drink", price: 1050, type: "living" },
    { cat: "Food & Drink", price: 650, type: "living" },
    { cat: "Food & Drink", price: 540, type: "living" },
    { cat: "Food & Drink", price: 5500, type: "living" },
    { cat: "Food & Drink", price: 720, type: "living" },
    { cat: "Groceries", price: 240, type: "living" },
    { cat: "Groceries", price: 3200, type: "living" },
    { cat: "Groceries", price: 280, type: "living" },
    { cat: "Groceries", price: 1150, type: "living" },
    { cat: "Groceries", price: 210, type: "living" },
    { cat: "Groceries", price: 780, type: "living" },
    { cat: "Transit", price: 220, type: "living" },
    { cat: "Transit", price: 9500, type: "living" },
    { cat: "Transit", price: 500, type: "living" },
    { cat: "Utilities & Telecom", price: 11000, type: "living" },
    { cat: "Utilities & Telecom", price: 2970, type: "living" },
    { cat: "Utilities & Telecom", price: 4500, type: "living" },
    { cat: "Housing", price: 92000, type: "rent" },
    { cat: "Housing", price: 132000, type: "rent" },
    { cat: "Housing", price: 69000, type: "rent" },
    { cat: "Housing", price: 112000, type: "rent" },
    { cat: "Art & Life", price: 1500, type: "living" },
    { cat: "Art & Life", price: 2400, type: "living" },
    { cat: "Art & Life", price: 7500, type: "living" },
    { cat: "Art & Life", price: 2000, type: "living" }
  ];

  // State (default: 12 months / 1Y, Tokyo vs Kanazawa!)
  const state = {
    lang: "en",
    mode: "student",
    city: "tokyo",
    compareCity: "kanazawa",
    accom: "sharehouse",
    lifestyle: "balanced",
    duration: 12,
    hasScholarship: false,
    scholarship: 117000,
    hasArubaito: false,
    arubaito: 0,
    salary: 260000,
    bonusMonths: 0,
    commuteReimb: false,
    grantTotal: 0,
    seasonPeak: false,
    deposit: 0,
    furniture: 0,
    flights: 0,
    tuition: 0,
    currency: "JPY",
    rates: { INR: 0.57, USD: 0.0061, EUR: 0.0058 },
    values: {},
    overrides: {},
    priceCat: "All"
  };

  // DOM References
  const citySelect = document.getElementById("citySelect");
  const compareCitySelect = document.getElementById("compareCitySelect");
  const cityNote = document.getElementById("cityNote");
  const accomSelect = document.getElementById("accomSelect");
  const lifestyleSelect = document.getElementById("lifestyleSelect");
  const durPills = document.getElementById("durPills");
  const studentIncomePanel = document.getElementById("studentIncomePanel");
  const proIncomePanel = document.getElementById("proIncomePanel");
  const residencyIncomePanel = document.getElementById("residencyIncomePanel");
  const hasScholarship = document.getElementById("hasScholarship");
  const scholarshipWrap = document.getElementById("scholarshipWrap");
  const scholarshipInput = document.getElementById("scholarshipInput");
  const hasArubaito = document.getElementById("hasArubaito");
  const arubaitoInputWrap = document.getElementById("arubaitoInputWrap");
  const arubaitoInput = document.getElementById("arubaitoInput");
  const salaryInput = document.getElementById("salaryInput");
  const bonusMonthsInput = document.getElementById("bonusMonthsInput");
  const commuteReimbCheck = document.getElementById("commuteReimbCheck");
  const grossSalaryInput = document.getElementById("grossSalaryInput");
  const applyGrossBtn = document.getElementById("applyGrossBtn");
  const grantTotalInput = document.getElementById("grantTotalInput");
  const seasonPeakCheck = document.getElementById("seasonPeakCheck");
  const expenseList = document.getElementById("expenseList");
  const depositInput = document.getElementById("depositInput");
  const furnitureInput = document.getElementById("furnitureInput");
  const flightsInput = document.getElementById("flightsInput");
  const tuitionField = document.getElementById("tuitionField");
  const programFeeLabel = document.getElementById("programFeeLabel");
  const tuitionInput = document.getElementById("tuitionInput");

  const monthlyPrimary = document.getElementById("monthlyPrimary");
  const monthlySecondary = document.getElementById("monthlySecondary");
  const annualLine = document.getElementById("annualLine");
  const donutSvg = document.getElementById("donutSvg");
  const donutPct = document.getElementById("donutPct");
  const donutLabel = document.getElementById("donutLabel");
  const ringLegend = document.getElementById("ringLegend");
  const healthBar = document.getElementById("healthBar");
  const summaryPills = document.getElementById("summaryPills");
  const periodCostLabel = document.getElementById("periodCostLabel");
  const periodCostVal = document.getElementById("periodCostVal");
  const oneTimeLabel = document.getElementById("oneTimeLabel");
  const oneTimeVal = document.getElementById("oneTimeVal");
  const incomeLabel = document.getElementById("incomeLabel");
  const incomeVal = document.getElementById("incomeVal");
  const netOutcomeLabel = document.getElementById("netOutcomeLabel");
  const netOutcomeVal = document.getElementById("netOutcomeVal");
  const statusCallout = document.getElementById("statusCallout");
  const overrideStatus = document.getElementById("overrideStatus");
  const breakdownBars = document.getElementById("breakdownBars");
  const cityCompareBody = document.getElementById("cityCompareBody");
  const rateRow = document.getElementById("rateRow");
  const rateLabel = document.getElementById("rateLabel");
  const rateInput = document.getElementById("rateInput");
  const exportCsvBtn = document.getElementById("exportCsvBtn");
  const copySummaryBtn = document.getElementById("copySummaryBtn");
  const shareLinkBtn = document.getElementById("shareLinkBtn");
  const actionFeedback = document.getElementById("actionFeedback");
  const refSubtitle = document.getElementById("refSubtitle");
  const priceFilters = document.getElementById("priceFilters");
  const priceConvCol = document.getElementById("priceConvCol");
  const priceTableBody = document.getElementById("priceTableBody");
  const faqList = document.getElementById("faqList");
  const themeLabel = document.getElementById("calcThemeLabel");

  // Helpers
  const t = () => I18N[state.lang] || I18N.en;
  const getCity = (id) => CITIES.find((c) => c.id === id) || CITIES[0];
  const cityName = (id) => t().cities[id]?.name || id;
  const cityDesc = (id) => t().cities[id]?.note || "";

  function roundTo(val, step) {
    return Math.round(val / step) * step;
  }

  function computeSuggested(cityId, mode, accom, lifestyle, seasonPeak, commuteReimb) {
    const city = getCity(cityId);
    const life = LIFESTYLE_MULT[lifestyle] || LIFESTYLE_MULT.balanced;
    const out = {};
    CATEGORIES.forEach((cat) => {
      if (cat.id === "rent") {
        const baseRent = ACCOM_BASE_RENT[accom] !== undefined ? ACCOM_BASE_RENT[accom] : 69000;
        out.rent = baseRent === 0 ? 0 : roundTo(baseRent * city.rent * life.rent, 500);
      } else if (cat.id === "transport" && mode === "pro" && commuteReimb) {
        out.transport = 0;
      } else {
        const base = mode === "pro" ? cat.proBase : mode === "residency" ? cat.resBase : cat.studentBase;
        let val = base === 0 ? 0 : base * city.living * life.living;
        if (cat.id === "utilities" && seasonPeak) val *= 1.25;
        out[cat.id] = val === 0 ? 0 : roundTo(val, 500);
      }
    });
    return out;
  }

  function applySuggestions(onlyNonOverridden = false) {
    const sug = computeSuggested(state.city, state.mode, state.accom, state.lifestyle, state.seasonPeak, state.commuteReimb);
    CATEGORIES.forEach((cat) => {
      if (!onlyNonOverridden || !state.overrides[cat.id]) {
        state.values[cat.id] = sug[cat.id];
        if (!onlyNonOverridden) state.overrides[cat.id] = false;
      }
    });
  }

  function formatJPY(amount) {
    const sign = amount < 0 ? "−" : "";
    return `${sign}¥${Math.round(Math.abs(amount)).toLocaleString("ja-JP")}`;
  }

  function formatCurrency(jpyAmount, curr = state.currency) {
    if (curr === "JPY") return formatJPY(jpyAmount);
    const meta = CURRENCIES[curr];
    const rate = state.rates[curr] || meta.rate;
    const converted = jpyAmount * rate;
    const sign = converted < 0 ? "−" : "";
    const abs = Math.abs(converted);
    const digits = curr === "USD" || curr === "EUR" ? 2 : 0;
    const rounded = digits === 0 ? Math.round(abs) : Number(abs.toFixed(digits));
    return `${sign}${meta.symbol}${rounded.toLocaleString(meta.locale, {
      minimumFractionDigits: digits,
      maximumFractionDigits: digits
    })}`;
  }

  function sumMonthly(values = state.values) {
    return CATEGORIES.reduce((acc, cat) => acc + (Number(values[cat.id]) || 0), 0);
  }

  function getOneTimeTotal() {
    const fee = state.mode === "pro" ? 0 : (Number(state.tuition) || 0);
    return (Number(state.deposit) || 0) + (Number(state.furniture) || 0) + (Number(state.flights) || 0) + fee;
  }

  function getMonthlyIncome() {
    const dur = Number(state.duration) || 12;
    if (state.mode === "student") {
      const sch = state.hasScholarship ? (Number(state.scholarship) || 0) : 0;
      const arb = state.hasArubaito ? (Number(state.arubaito) || 0) : 0;
      return sch + arb;
    }
    if (state.mode === "residency") {
      return Math.round((Number(state.grantTotal) || 0) / dur);
    }
    const base = Number(state.salary) || 0;
    const bonusMonthly = (base * (Number(state.bonusMonths) || 0)) / 12;
    return Math.round(base + bonusMonthly);
  }

  function showFeedback(msg) {
    actionFeedback.textContent = msg;
    window.clearTimeout(showFeedback._t);
    showFeedback._t = window.setTimeout(() => { actionFeedback.textContent = ""; }, 3200);
  }

  function csvSafe(val) {
    const s = String(val);
    const safe = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
    return `"${safe.replace(/"/g, '""')}"`;
  }

  // Grouped Region Selects & Localization
  function buildGroupedCityOptions() {
    const dict = t();
    return REGION_ORDER.map((reg) => {
      const opts = CITIES.filter((c) => c.region === reg)
        .map((c) => `<option value="${c.id}">${dict.cities[c.id].name}</option>`)
        .join("");
      return `<optgroup label="${dict.regions[reg]}">${opts}</optgroup>`;
    }).join("");
  }

  function renderLocalizedSelects() {
    const dict = t();
    const htmlOpts = buildGroupedCityOptions();
    citySelect.innerHTML = htmlOpts;
    compareCitySelect.innerHTML = htmlOpts;
    citySelect.value = state.city;
    compareCitySelect.value = state.compareCity;

    Array.from(accomSelect.options).forEach((opt) => {
      if (dict.accom[opt.value]) opt.textContent = dict.accom[opt.value];
    });
    Array.from(lifestyleSelect.options).forEach((opt) => {
      if (dict.lifestyle[opt.value]) opt.textContent = dict.lifestyle[opt.value];
    });
    durPills.querySelectorAll(".dur-btn").forEach((btn) => {
      const m = Number(btn.dataset.dur);
      btn.textContent = dict.durPill(m);
      btn.classList.toggle("active", m === state.duration);
    });
    document.querySelectorAll(".city-chip").forEach((chip) => {
      const id = chip.dataset.quickCity;
      if (dict.cities[id]) chip.textContent = dict.cities[id].name.split(" /")[0];
    });

    const cats = ["All", ...new Set(PRICE_ITEMS.map((p) => p.cat))];
    priceFilters.innerHTML = cats
      .map((c) => {
        const label = c === "All" ? dict.allCat : dict.priceCats[c];
        return `<button type="button" class="ref-filter-btn ${c === state.priceCat ? "active" : ""}" data-cat="${c}" role="tab" aria-selected="${c === state.priceCat}">${label}</button>`;
      })
      .join("");
  }

  function renderFaq() {
    const dict = t();
    const openStates = Array.from(faqList.querySelectorAll("details")).map((d) => d.open);
    faqList.innerHTML = dict.faq
      .map((item, i) => `
        <details class="faq-item"${openStates[i] ? " open" : ""}>
          <summary>
            <span>${item.q}</span>
            <span class="faq-toggle" aria-hidden="true">+</span>
          </summary>
          <p>${item.a}</p>
        </details>
      `)
      .join("");
  }

  function applyLanguage(lang) {
    state.lang = I18N[lang] ? lang : "en";
    const dict = t();
    document.documentElement.lang = dict.htmlLang;
    document.title = dict.pageTitle;
    try { localStorage.setItem("hp_jcalc_lang", state.lang); } catch {}

    document.querySelectorAll(".jc-lang-btn").forEach((b) => {
      const active = b.dataset.lang === state.lang;
      b.classList.toggle("active", active);
      b.setAttribute("aria-pressed", String(active));
    });
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      if (typeof dict[key] === "string") el.textContent = dict[key];
    });
    document.querySelectorAll("[data-i18n-html]").forEach((el) => {
      const key = el.getAttribute("data-i18n-html");
      if (typeof dict[key] === "string") el.innerHTML = dict[key].replace(/\n/g, "<br />");
    });

    scholarshipInput.placeholder = dict.phScholarship;
    arubaitoInput.placeholder = dict.phArubaito;
    salaryInput.placeholder = dict.phSalary;
    grantTotalInput.placeholder = dict.phGrantTotal;

    const curTheme = document.documentElement.getAttribute("data-theme") === "nocturne" ? "nocturne" : "daylight";
    if (themeLabel) themeLabel.textContent = curTheme === "daylight" ? dict.themeToDark : dict.themeToLight;

    renderLocalizedSelects();
    renderExpenseInputs();
    syncModeUI();
    renderFaq();
    renderResults();
  }

  // Expense Inputs
  function renderExpenseInputs() {
    const dict = t();
    expenseList.innerHTML = CATEGORIES.map((cat) => {
      const val = Number(state.values[cat.id]) || 0;
      const sliderMax = Math.max(cat.max, val);
      const isOver = Boolean(state.overrides[cat.id]);
      const label = dict.categories[cat.id];
      return `
        <div class="expense-row" data-cat="${cat.id}">
          <div class="expense-meta">
            <span class="expense-dot" style="background:${cat.color}" aria-hidden="true"></span>
            <label class="expense-name" for="exp-num-${cat.id}">${label}</label>
            ${isOver ? `<span class="override-pill">${dict.customPill}</span>` : ""}
          </div>
          <div class="expense-num-wrap">
            <span class="expense-prefix">¥</span>
            <input id="exp-num-${cat.id}" type="number" class="expense-input" min="0" max="100000000" step="${cat.step}" value="${val}" data-exp-num="${cat.id}" inputmode="numeric" />
          </div>
          <input type="range" class="expense-slider" min="0" max="${sliderMax}" step="${cat.step}" value="${val}" data-exp-range="${cat.id}" aria-label="${label}" />
        </div>
      `;
    }).join("");
  }

  function syncExpenseControls() {
    const dict = t();
    CATEGORIES.forEach((cat) => {
      const val = Number(state.values[cat.id]) || 0;
      const row = expenseList.querySelector(`[data-cat="${cat.id}"]`);
      if (!row) return;
      const numEl = row.querySelector(`[data-exp-num="${cat.id}"]`);
      const rangeEl = row.querySelector(`[data-exp-range="${cat.id}"]`);
      if (numEl && document.activeElement !== numEl) numEl.value = val;
      if (rangeEl) {
        if (val > Number(rangeEl.max)) rangeEl.max = String(val);
        rangeEl.value = val;
      }
      const meta = row.querySelector(".expense-meta");
      const existingPill = meta.querySelector(".override-pill");
      if (state.overrides[cat.id] && !existingPill) {
        const pill = document.createElement("span");
        pill.className = "override-pill";
        pill.textContent = dict.customPill;
        meta.appendChild(pill);
      } else if (!state.overrides[cat.id] && existingPill) {
        existingPill.remove();
      }
    });
  }

  // Mode UI Sync
  function syncModeUI() {
    const dict = t();
    document.querySelectorAll(".calc-mode-tab").forEach((btn) => {
      const active = btn.dataset.mode === state.mode;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-selected", String(active));
    });

    studentIncomePanel.hidden = state.mode !== "student";
    proIncomePanel.hidden = state.mode !== "pro";
    residencyIncomePanel.hidden = state.mode !== "residency";
    tuitionField.hidden = state.mode === "pro";
    programFeeLabel.textContent = state.mode === "residency" ? dict.labelResFee : dict.labelTuition;

    const dormOpt = accomSelect.querySelector('option[value="dorm"]');
    if (dormOpt) dormOpt.disabled = state.mode !== "student";
    if (state.mode !== "student" && state.accom === "dorm") {
      state.accom = state.mode === "residency" ? "furnished_short" : "private_out";
      accomSelect.value = state.accom;
    }

    scholarshipWrap.hidden = !state.hasScholarship;
    arubaitoInputWrap.hidden = !state.hasArubaito;
  }

  // Original SVG Donut Chart Renderer
  function renderDonut(monthlyTotal, income) {
    const dict = t();
    const totals = { housing: 0, food: 0, fixed: 0, life: 0 };
    CATEGORIES.forEach((cat) => {
      totals[cat.group] += Number(state.values[cat.id]) || 0;
    });

    const r = 42;
    const cx = 56;
    const cy = 56;
    const circ = 2 * Math.PI * r;
    let offset = 0;

    let svgBody = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="11" />`;
    if (monthlyTotal > 0) {
      RING_GROUPS.forEach((g) => {
        const val = totals[g.key];
        if (val <= 0) return;
        const frac = val / monthlyTotal;
        const dash = Math.max(0, frac * circ - 1.5);
        svgBody += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${g.color}" stroke-width="11" stroke-dasharray="${dash.toFixed(2)} ${circ.toFixed(2)}" stroke-dashoffset="${(-offset).toFixed(2)}" transform="rotate(-90 ${cx} ${cy})" />`;
        offset += frac * circ;
      });
    }
    donutSvg.innerHTML = svgBody;

    const rentPct = monthlyTotal > 0 ? Math.round((totals.housing / monthlyTotal) * 100) : 0;
    if (state.mode === "pro" && income > monthlyTotal && income > 0) {
      const savePct = Math.round(((income - monthlyTotal) / income) * 100);
      donutPct.textContent = `${savePct}%`;
      donutLabel.textContent = dict.donutCenterSave;
    } else {
      donutPct.textContent = `${rentPct}%`;
      donutLabel.textContent = dict.donutCenterRent;
    }

    ringLegend.innerHTML = RING_GROUPS.map((g) => {
      const pct = monthlyTotal > 0 ? Math.round((totals[g.key] / monthlyTotal) * 100) : 0;
      return `<span class="ring-leg-item"><i style="background:${g.color}"></i>${dict[g.labelKey]} <strong>${pct}%</strong></span>`;
    }).join("");

    // Affordability Health Pill
    healthBar.classList.remove("is-good", "is-warn", "is-mid");
    if (income > monthlyTotal * 1.25 && income > 0) {
      healthBar.classList.add("is-good");
      healthBar.textContent = dict.healthComfortable;
    } else if (rentPct > 45) {
      healthBar.classList.add("is-warn");
      healthBar.textContent = dict.healthTight;
    } else {
      healthBar.classList.add("is-mid");
      healthBar.textContent = dict.healthBalanced;
    }
  }

  // Main Results Render
  function renderResults() {
    const dict = t();
    cityNote.textContent = cityDesc(state.city);
    document.querySelectorAll(".city-chip").forEach((chip) => {
      chip.classList.toggle("active", chip.dataset.quickCity === state.city);
    });
    durPills.querySelectorAll(".dur-btn").forEach((btn) => {
      btn.classList.toggle("active", Number(btn.dataset.dur) === state.duration);
    });

    const monthlyTotal = sumMonthly();
    const duration = Number(state.duration) || 12;
    const oneTimeTotal = getOneTimeTotal();
    const periodTotal = monthlyTotal * duration + oneTimeTotal;
    const income = getMonthlyIncome();
    const missingPro = state.mode === "pro" && income <= 0;

    monthlyPrimary.textContent = formatCurrency(monthlyTotal);
    const secCurr = state.currency === "JPY" ? "INR" : "JPY";
    monthlySecondary.textContent = `≈ ${formatCurrency(monthlyTotal, secCurr)} ${dict.perMonth}`;
    annualLine.textContent = `${dict.annualLabel}: ${formatCurrency(monthlyTotal * 12)}`;

    const modeTag = state.mode === "student" ? dict.modeShortStudent : state.mode === "pro" ? dict.modeShortPro : dict.modeShortResidency;
    summaryPills.innerHTML = `
      <span class="summary-pill">${cityName(state.city).split(" /")[0]}</span>
      <span class="summary-pill">${modeTag}</span>
      <span class="summary-pill">${dict.durationLabel(duration)}</span>
    `;

    renderDonut(monthlyTotal, income);

    periodCostLabel.textContent = dict.periodCostLabel(duration);
    periodCostVal.textContent = formatCurrency(periodTotal);

    oneTimeLabel.textContent = state.mode === "student" ? dict.oneTimeStudent : state.mode === "residency" ? dict.oneTimeResidency : dict.oneTimePro;
    oneTimeVal.textContent = formatCurrency(oneTimeTotal);

    incomeLabel.textContent = state.mode === "student" ? dict.incomeStudent : state.mode === "residency" ? dict.incomeResidency : dict.incomePro;
    incomeVal.textContent = missingPro ? "—" : `${formatCurrency(income)} ${dict.perMoShort}`;

    const netPeriod = income * duration - periodTotal;
    if (state.mode === "pro") {
      netOutcomeLabel.textContent = missingPro ? dict.projectedSavings(duration) : (netPeriod >= 0 ? dict.projectedSavings(duration) : dict.additionalNeeded);
      netOutcomeVal.textContent = missingPro ? "—" : formatCurrency(Math.abs(netPeriod));
    } else {
      netOutcomeLabel.textContent = dict.budgetNeeded;
      netOutcomeVal.textContent = formatCurrency(Math.max(0, periodTotal - income * duration));
    }

    statusCallout.classList.remove("is-surplus", "is-shortfall");
    if (missingPro) {
      statusCallout.textContent = dict.statusMissingPro;
    } else if (state.mode === "student") {
      if (income >= monthlyTotal) {
        statusCallout.classList.add("is-surplus");
        statusCallout.textContent = dict.statusStudentCovered(formatCurrency(income - monthlyTotal));
      } else {
        statusCallout.textContent = dict.statusStudentGap(formatCurrency(Math.max(0, periodTotal - income * duration)), duration);
      }
    } else if (state.mode === "residency") {
      if (netPeriod >= 0) {
        statusCallout.classList.add("is-surplus");
        statusCallout.textContent = dict.statusResidencyCovered(formatCurrency(Math.round(netPeriod / duration)));
      } else {
        statusCallout.textContent = dict.statusResidencyGap(formatCurrency(Math.abs(netPeriod)), duration);
      }
    } else {
      const diff = income - monthlyTotal;
      if (diff >= 0) {
        statusCallout.classList.add("is-surplus");
        statusCallout.textContent = dict.statusSurplus(formatCurrency(diff));
      } else {
        statusCallout.classList.add("is-shortfall");
        statusCallout.textContent = dict.statusShortfall(formatCurrency(Math.abs(diff)));
      }
    }

    const customCount = CATEGORIES.filter((c) => state.overrides[c.id]).length;
    overrideStatus.textContent = customCount > 0 ? dict.customCount(customCount) : dict.presetDefaults;

    const sorted = CATEGORIES
      .map((cat) => ({ ...cat, label: dict.categories[cat.id], value: Number(state.values[cat.id]) || 0 }))
      .sort((a, b) => b.value - a.value);

    breakdownBars.innerHTML = sorted.map((item) => {
      const pct = monthlyTotal > 0 ? (item.value / monthlyTotal) * 100 : 0;
      return `
        <div class="bar-row">
          <div class="bar-meta">
            <span class="bar-name">${item.label}</span>
            <span class="bar-val"><strong>${formatCurrency(item.value)}</strong> · ${pct.toFixed(0)}%</span>
          </div>
          <div class="bar-track"><div class="bar-fill" style="width:${pct.toFixed(1)}%;background:${item.color}"></div></div>
        </div>
      `;
    }).join("");

    if (state.currency === "JPY") {
      rateRow.hidden = true;
    } else {
      rateRow.hidden = false;
      rateLabel.textContent = dict.rateLabel(CURRENCIES[state.currency].unit);
      if (document.activeElement !== rateInput) rateInput.value = state.rates[state.currency];
    }

    renderCityComparison();
    renderPriceTable();
  }

  function renderCityComparison() {
    const dict = t();
    const nameA = cityName(state.city);
    const nameB = cityName(state.compareCity);
    const sugA = computeSuggested(state.city, state.mode, state.accom, state.lifestyle, state.seasonPeak, state.commuteReimb);
    const sugB = computeSuggested(state.compareCity, state.mode, state.accom, state.lifestyle, state.seasonPeak, state.commuteReimb);
    const totA = sumMonthly(sugA);
    const totB = sumMonthly(sugB);
    const diff = totB - totA;
    const rentDiff = sugB.rent - sugA.rent;
    const maxVal = Math.max(totA, totB, 1);
    const pctA = (totA / maxVal) * 100;
    const pctB = (totB / maxVal) * 100;
    const deltaCls = diff < 0 ? "cheaper" : diff > 0 ? "pricier" : "";
    const diffText = diff === 0 ? dict.cmpSame : (diff < 0 ? dict.cmpCheaper(formatCurrency(Math.abs(diff))) : dict.cmpHigher(formatCurrency(Math.abs(diff))));
    const yrDiff = Math.abs(diff) * 12;

    cityCompareBody.innerHTML = `
      <div class="compare-bars">
        <div class="compare-mini-line">
          <span>${nameA.split(" /")[0]}</span>
          <div class="compare-mini-track"><div class="compare-mini-fill" style="width:${pctA.toFixed(1)}%"></div></div>
          <span>${formatCurrency(totA)}</span>
        </div>
        <div class="compare-mini-line">
          <span>${nameB.split(" /")[0]}</span>
          <div class="compare-mini-track"><div class="compare-mini-fill alt" style="width:${pctB.toFixed(1)}%"></div></div>
          <span>${formatCurrency(totB)}</span>
        </div>
      </div>
      <div class="compare-row">
        <span class="compare-label">${dict.cmpVs(nameB, nameA)}</span>
        <span class="compare-delta ${deltaCls}">${diffText}</span>
      </div>
      <div class="compare-row">
        <span class="compare-label">${dict.cmpRentDiff}</span>
        <span>${rentDiff === 0 ? "—" : `${rentDiff < 0 ? "−" : "+"}${formatCurrency(Math.abs(rentDiff))}`}</span>
      </div>
      <div class="compare-row">
        <span class="compare-label">${dict.cmp12mo}</span>
        <span class="compare-delta ${deltaCls}">${diff === 0 ? "—" : (diff < 0 ? dict.cmpSaved(formatCurrency(yrDiff)) : dict.cmpMore(formatCurrency(yrDiff)))}</span>
      </div>
      <p class="rate-note" style="margin:0;">${dict.cmpNote}</p>
    `;
  }

  function renderPriceTable() {
    const dict = t();
    const city = getCity(state.city);
    const convCurr = state.currency === "JPY" ? "INR" : state.currency;
    refSubtitle.textContent = dict.refSub(cityName(state.city), convCurr);
    priceConvCol.textContent = dict.priceConvCol(convCurr);

    priceTableBody.innerHTML = PRICE_ITEMS
      .map((row, idx) => ({ ...row, name: dict.priceItems[idx], catLabel: dict.priceCats[row.cat] }))
      .filter((row) => state.priceCat === "All" || row.cat === state.priceCat)
      .map((row) => {
        const mult = row.type === "rent" ? city.rent : city.living;
        const step = row.price >= 10000 ? 500 : row.price >= 1000 ? 50 : 10;
        const adj = roundTo(row.price * mult, step);
        return `
          <tr>
            <td>${row.name}</td>
            <td><span class="cat-tag">${row.catLabel}</span></td>
            <td class="num">${formatJPY(adj)}</td>
            <td class="num">${formatCurrency(adj, convCurr)}</td>
          </tr>
        `;
      }).join("");
  }

  // URL Restore & Actions
  function loadStateFromUrl() {
    const params = new URLSearchParams(window.location.search);
    const rawLang = (params.get("lang") || "").toLowerCase();
    let savedLang = "";
    try { savedLang = localStorage.getItem("hp_jcalc_lang") || ""; } catch {}
    if (I18N[rawLang]) state.lang = rawLang;
    else if (rawLang === "jp") state.lang = "ja";
    else if (rawLang === "ro") state.lang = "romaji";
    else if (I18N[savedLang]) state.lang = savedLang;

    if (!params.toString()) return;
    if (["student", "pro", "residency"].includes(params.get("mode"))) state.mode = params.get("mode");
    if (CITIES.some((c) => c.id === params.get("city"))) state.city = params.get("city");
    if (CITIES.some((c) => c.id === params.get("cmp"))) state.compareCity = params.get("cmp");
    if (ACCOM_BASE_RENT[params.get("accom")] !== undefined) state.accom = params.get("accom");
    if (LIFESTYLE_MULT[params.get("life")]) state.lifestyle = params.get("life");
    const dur = Number(params.get("dur"));
    if ([1, 3, 6, 12, 24].includes(dur)) state.duration = dur;
    if (CURRENCIES[params.get("curr")]) state.currency = params.get("curr");
    if (params.has("sch")) {
      const v = Number(params.get("sch")) || 0;
      state.hasScholarship = v > 0;
      state.scholarship = v;
    }
    if (params.has("arb")) {
      const v = Number(params.get("arb")) || 0;
      state.hasArubaito = v > 0;
      state.arubaito = v;
    }
    if (params.has("sal")) state.salary = Math.max(0, Number(params.get("sal")) || 0);
    if (params.has("grant")) state.grantTotal = Math.max(0, Number(params.get("grant")) || 0);
    if (params.get("peak") === "1") state.seasonPeak = true;
  }

  function buildShareUrl() {
    const url = new URL(window.location.href);
    url.search = "";
    url.searchParams.set("lang", state.lang);
    url.searchParams.set("mode", state.mode);
    url.searchParams.set("city", state.city);
    url.searchParams.set("cmp", state.compareCity);
    url.searchParams.set("accom", state.accom);
    url.searchParams.set("life", state.lifestyle);
    url.searchParams.set("dur", String(state.duration));
    url.searchParams.set("curr", state.currency);
    if (state.seasonPeak) url.searchParams.set("peak", "1");
    if (state.mode === "student") {
      if (state.hasScholarship && state.scholarship > 0) url.searchParams.set("sch", String(state.scholarship));
      if (state.hasArubaito && state.arubaito > 0) url.searchParams.set("arb", String(state.arubaito));
    } else if (state.mode === "pro" && state.salary > 0) {
      url.searchParams.set("sal", String(state.salary));
    } else if (state.mode === "residency" && state.grantTotal > 0) {
      url.searchParams.set("grant", String(state.grantTotal));
    }
    return url.toString();
  }

  function exportCsv() {
    const dict = t();
    const monthly = sumMonthly();
    const oneTime = getOneTimeTotal();
    const income = getMonthlyIncome();
    const periodCost = monthly * state.duration + oneTime;
    const convCurr = state.currency === "JPY" ? "INR" : state.currency;
    const convRate = state.rates[convCurr] || CURRENCIES[convCurr].rate;

    const lines = [
      ["Field", "Value (JPY)", `Converted (${convCurr})`, "Notes"].map(csvSafe).join(","),
      [dict.labelCity, cityName(state.city), "", ""].map(csvSafe).join(","),
      [dict.labelAccom, dict.accom[state.accom], "", ""].map(csvSafe).join(","),
      [dict.labelLifestyle, dict.lifestyle[state.lifestyle], "", ""].map(csvSafe).join(","),
      [dict.labelDuration, `${state.duration}`, "", state.seasonPeak ? "Peak A/C +25%" : ""].map(csvSafe).join(","),
      [`1 JPY = ${convRate} ${convCurr}`, "", "", ""].map(csvSafe).join(","),
      ""
    ];
    CATEGORIES.forEach((cat) => {
      const v = Number(state.values[cat.id]) || 0;
      lines.push([dict.categories[cat.id], v, (v * convRate).toFixed(convCurr === "INR" ? 0 : 2), state.overrides[cat.id] ? dict.customPill : dict.presetDefaults].map(csvSafe).join(","));
    });
    lines.push("");
    lines.push([dict.deckKicker, monthly, (monthly * convRate).toFixed(convCurr === "INR" ? 0 : 2), ""].map(csvSafe).join(","));
    lines.push([dict.periodCostLabel(state.duration), periodCost, (periodCost * convRate).toFixed(convCurr === "INR" ? 0 : 2), ""].map(csvSafe).join(","));
    lines.push(["Monthly Support / Net Pay", income, (income * convRate).toFixed(convCurr === "INR" ? 0 : 2), ""].map(csvSafe).join(","));

    const blob = new Blob(["\uFEFF" + lines.join("\r\n")], { type: "text/csv;charset=utf-8;" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `japan-plan-${state.city}-${state.mode}-${state.duration}m.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(a.href), 1500);
    showFeedback(dict.fbCsv);
  }

  function copyText(text, okMsg) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => showFeedback(okMsg), () => showFeedback(t().fbCopyFail));
    } else {
      showFeedback(t().fbCopyFail);
    }
  }

  function selectCity(id) {
    state.city = id;
    citySelect.value = id;
    if (state.compareCity === id) {
      const alt = CITIES.find((c) => c.id !== id);
      if (alt) {
        state.compareCity = alt.id;
        compareCitySelect.value = alt.id;
      }
    }
    applySuggestions(true);
    syncExpenseControls();
    renderResults();
  }

  // Events
  document.querySelectorAll(".jc-lang-btn").forEach((btn) => {
    btn.addEventListener("click", () => applyLanguage(btn.dataset.lang));
  });

  document.querySelectorAll(".calc-mode-tab").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.mode = btn.dataset.mode;
      if (state.mode === "residency" && state.accom !== "covered") {
        state.accom = "furnished_short";
        accomSelect.value = "furnished_short";
        state.duration = Math.min(state.duration, 6);
      } else if (state.mode === "pro" && state.accom === "dorm") {
        state.accom = "private_out";
        accomSelect.value = "private_out";
      } else if (state.mode === "student" && state.accom === "furnished_short") {
        state.accom = "sharehouse";
        accomSelect.value = "sharehouse";
      }
      syncModeUI();
      applySuggestions(false);
      syncExpenseControls();
      renderResults();
    });
  });

  document.querySelectorAll(".city-chip").forEach((chip) => {
    chip.addEventListener("click", () => selectCity(chip.dataset.quickCity));
  });
  citySelect.addEventListener("change", () => selectCity(citySelect.value));
  compareCitySelect.addEventListener("change", () => {
    state.compareCity = compareCitySelect.value;
    renderCityComparison();
  });
  accomSelect.addEventListener("change", () => {
    state.accom = accomSelect.value;
    applySuggestions(true);
    syncExpenseControls();
    renderResults();
  });
  lifestyleSelect.addEventListener("change", () => {
    state.lifestyle = lifestyleSelect.value;
    applySuggestions(true);
    syncExpenseControls();
    renderResults();
  });
  durPills.addEventListener("click", (e) => {
    const btn = e.target.closest(".dur-btn");
    if (!btn) return;
    state.duration = Number(btn.dataset.dur) || 12;
    renderResults();
  });

  hasScholarship.addEventListener("change", () => {
    state.hasScholarship = hasScholarship.checked;
    scholarshipWrap.hidden = !state.hasScholarship;
    renderResults();
  });
  scholarshipInput.addEventListener("input", () => {
    state.scholarship = Math.max(0, Number(scholarshipInput.value) || 0);
    renderResults();
  });
  hasArubaito.addEventListener("change", () => {
    state.hasArubaito = hasArubaito.checked;
    arubaitoInputWrap.hidden = !state.hasArubaito;
    renderResults();
  });
  arubaitoInput.addEventListener("input", () => {
    state.arubaito = Math.max(0, Number(arubaitoInput.value) || 0);
    renderResults();
  });
  salaryInput.addEventListener("input", () => {
    state.salary = Math.max(0, Number(salaryInput.value) || 0);
    renderResults();
  });
  bonusMonthsInput.addEventListener("input", () => {
    state.bonusMonths = Math.max(0, Math.min(12, Number(bonusMonthsInput.value) || 0));
    renderResults();
  });
  commuteReimbCheck.addEventListener("change", () => {
    state.commuteReimb = commuteReimbCheck.checked;
    state.overrides.transport = false;
    applySuggestions(true);
    syncExpenseControls();
    renderResults();
  });
  applyGrossBtn.addEventListener("click", () => {
    const estNet = roundTo(Math.max(0, Number(grossSalaryInput.value) || 0) * 0.78, 1000);
    state.salary = estNet;
    salaryInput.value = estNet;
    renderResults();
    showFeedback(t().fbGross(formatJPY(estNet)));
  });
  grantTotalInput.addEventListener("input", () => {
    state.grantTotal = Math.max(0, Number(grantTotalInput.value) || 0);
    renderResults();
  });
  seasonPeakCheck.addEventListener("change", () => {
    state.seasonPeak = seasonPeakCheck.checked;
    state.overrides.utilities = false;
    applySuggestions(true);
    syncExpenseControls();
    renderResults();
  });

  [[depositInput, "deposit"], [furnitureInput, "furniture"], [flightsInput, "flights"], [tuitionInput, "tuition"]].forEach(([el, key]) => {
    el.addEventListener("input", () => {
      state[key] = Math.max(0, Number(el.value) || 0);
      renderResults();
    });
  });

  expenseList.addEventListener("input", (e) => {
    const cat = e.target.dataset.expNum || e.target.dataset.expRange;
    if (!cat) return;
    state.values[cat] = Math.max(0, Number(e.target.value) || 0);
    state.overrides[cat] = true;
    syncExpenseControls();
    renderResults();
  });

  document.getElementById("useSuggestedBtn").addEventListener("click", () => {
    applySuggestions(false);
    syncExpenseControls();
    renderResults();
    showFeedback(t().fbSuggested);
  });

  document.getElementById("resetAllBtn").addEventListener("click", () => {
    Object.assign(state, {
      mode: "student",
      city: "tokyo",
      compareCity: "kanazawa",
      accom: "sharehouse",
      lifestyle: "balanced",
      duration: 12,
      hasScholarship: false,
      scholarship: 117000,
      hasArubaito: false,
      arubaito: 0,
      salary: 260000,
      bonusMonths: 0,
      commuteReimb: false,
      grantTotal: 0,
      seasonPeak: false,
      deposit: 0,
      furniture: 0,
      flights: 0,
      tuition: 0,
      currency: "JPY",
      rates: { INR: 0.57, USD: 0.0061, EUR: 0.0058 }
    });
    citySelect.value = state.city;
    compareCitySelect.value = state.compareCity;
    accomSelect.value = state.accom;
    lifestyleSelect.value = state.lifestyle;
    hasScholarship.checked = false;
    scholarshipInput.value = state.scholarship;
    hasArubaito.checked = false;
    arubaitoInput.value = "";
    salaryInput.value = state.salary;
    bonusMonthsInput.value = 0;
    commuteReimbCheck.checked = false;
    grantTotalInput.value = 0;
    seasonPeakCheck.checked = false;
    depositInput.value = 0;
    furnitureInput.value = 0;
    flightsInput.value = 0;
    tuitionInput.value = 0;
    document.querySelectorAll(".curr-btn").forEach((b) => b.classList.toggle("active", b.dataset.curr === "JPY"));
    syncModeUI();
    applySuggestions(false);
    syncExpenseControls();
    renderResults();
    showFeedback(t().fbReset);
  });

  document.querySelectorAll(".curr-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.currency = btn.dataset.curr;
      document.querySelectorAll(".curr-btn").forEach((b) => b.classList.toggle("active", b.dataset.curr === state.currency));
      renderResults();
    });
  });

  rateInput.addEventListener("input", () => {
    const val = Number(rateInput.value);
    if (val > 0 && state.currency !== "JPY") {
      state.rates[state.currency] = val;
      renderResults();
    }
  });

  priceFilters.addEventListener("click", (e) => {
    const btn = e.target.closest(".ref-filter-btn");
    if (!btn) return;
    state.priceCat = btn.dataset.cat;
    priceFilters.querySelectorAll(".ref-filter-btn").forEach((b) => {
      const act = b.dataset.cat === state.priceCat;
      b.classList.toggle("active", act);
      b.setAttribute("aria-selected", String(act));
    });
    renderPriceTable();
  });

  exportCsvBtn.addEventListener("click", exportCsv);
  copySummaryBtn.addEventListener("click", () => {
    const dict = t();
    const m = sumMonthly();
    const text = [
      `${dict.pageTitle} — ${cityName(state.city)} (${dict.durationLabel(state.duration)})`,
      `${dict.deckKicker}: ${formatCurrency(m)} (${dict.annualLabel}: ${formatCurrency(m * 12)})`,
      `${dict.periodCostLabel(state.duration)}: ${formatCurrency(m * state.duration + getOneTimeTotal())}`
    ].join("\n");
    copyText(text, dict.fbCopy);
  });
  shareLinkBtn.addEventListener("click", () => copyText(buildShareUrl(), t().fbShare));

  // Theme Toggle
  const themeBtn = document.getElementById("calcThemeToggle");
  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    const meta = document.getElementById("themeColorMeta");
    if (meta) meta.setAttribute("content", theme === "nocturne" ? "#080d0b" : "#f5f6fa");
    if (themeLabel) themeLabel.textContent = theme === "daylight" ? t().themeToDark : t().themeToLight;
    try { localStorage.setItem("hp_gallery_theme", theme); } catch {}
  }
  themeBtn.addEventListener("click", () => {
    const cur = document.documentElement.getAttribute("data-theme") === "nocturne" ? "nocturne" : "daylight";
    applyTheme(cur === "daylight" ? "nocturne" : "daylight");
  });

  // Mobile Nav Drawer (only when header is present)
  const navToggle = document.querySelector(".nav-toggle");
  const siteNav = document.querySelector(".site-nav");
  if (navToggle && siteNav) {
    function closeNav() {
      siteNav.classList.remove("open");
      navToggle.setAttribute("aria-expanded", "false");
    }
    navToggle.addEventListener("click", (e) => {
      e.stopPropagation();
      const open = siteNav.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", String(open));
    });
    siteNav.querySelectorAll("a").forEach((a) => a.addEventListener("click", closeNav));
    document.addEventListener("click", (e) => {
      if (siteNav.classList.contains("open") && !siteNav.contains(e.target) && !navToggle.contains(e.target)) closeNav();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && siteNav.classList.contains("open")) closeNav();
    });
  }

  // Boot
  loadStateFromUrl();
  accomSelect.value = state.accom;
  lifestyleSelect.value = state.lifestyle;
  hasScholarship.checked = state.hasScholarship;
  scholarshipInput.value = state.scholarship;
  hasArubaito.checked = state.hasArubaito;
  if (state.arubaito > 0) arubaitoInput.value = state.arubaito;
  salaryInput.value = state.salary;
  grantTotalInput.value = state.grantTotal;
  seasonPeakCheck.checked = state.seasonPeak;
  document.querySelectorAll(".curr-btn").forEach((b) => b.classList.toggle("active", b.dataset.curr === state.currency));

  applySuggestions(false);
  applyLanguage(state.lang);
})();
