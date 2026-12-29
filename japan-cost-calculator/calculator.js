(() => {
  "use strict";

  const I18N = window.JCALC_I18N;

  // -----------------------------------------------------------------
  // 1. Reference Data (Tokyo = 1.00 baseline; editable estimates)
  // -----------------------------------------------------------------
  const CITIES = [
    { id: "tokyo", rent: 1.00, living: 1.00 },
    { id: "yokohama", rent: 0.84, living: 0.96 },
    { id: "osaka", rent: 0.78, living: 0.93 },
    { id: "kyoto", rent: 0.74, living: 0.92 },
    { id: "nagoya", rent: 0.70, living: 0.91 },
    { id: "kobe", rent: 0.72, living: 0.92 },
    { id: "fukuoka", rent: 0.65, living: 0.88 },
    { id: "sapporo", rent: 0.60, living: 0.87 },
    { id: "sendai", rent: 0.61, living: 0.88 },
    { id: "hiroshima", rent: 0.59, living: 0.87 },
    { id: "regional", rent: 0.50, living: 0.82 }
  ];

  const ACCOM_BASE_RENT = {
    dorm: 46000,
    sharehouse: 68000,
    private_out: 94000,
    private_central: 128000,
    family: 185000,
    covered: 0
  };

  const LIFESTYLE_MULT = {
    budget: { rent: 0.88, living: 0.78 },
    balanced: { rent: 1.00, living: 1.00 },
    comfortable: { rent: 1.18, living: 1.32 }
  };

  const CURRENCIES = {
    JPY: { symbol: "¥", label: "JPY ¥", rate: 1, locale: "ja-JP", unit: "¥" },
    INR: { symbol: "₹", label: "INR ₹", rate: 0.57, locale: "en-IN", unit: "₹ per ¥1" },
    USD: { symbol: "$", label: "USD $", rate: 0.0061, locale: "en-US", unit: "$ per ¥1" },
    EUR: { symbol: "€", label: "EUR €", rate: 0.0058, locale: "en-IE", unit: "€ per ¥1" }
  };

  const CATEGORIES = [
    { id: "rent", color: "#10d996", max: 350000, step: 1000, studentBase: 68000, proBase: 94000 },
    { id: "groceries", color: "#7f6be0", max: 120000, step: 1000, studentBase: 32000, proBase: 40000 },
    { id: "dining", color: "#2b9e7e", max: 100000, step: 1000, studentBase: 12000, proBase: 21000 },
    { id: "utilities", color: "#5c7cfa", max: 50000, step: 500, studentBase: 8500, proBase: 12500 },
    { id: "transport", color: "#9b87f5", max: 50000, step: 500, studentBase: 6500, proBase: 10000 },
    { id: "telecom", color: "#38b2ac", max: 25000, step: 500, studentBase: 5500, proBase: 6000 },
    { id: "health", color: "#68d391", max: 50000, step: 500, studentBase: 2500, proBase: 0 },
    { id: "leisure", color: "#a78bfa", max: 80000, step: 1000, studentBase: 9500, proBase: 16500 },
    { id: "other", color: "#7a8596", max: 60000, step: 500, studentBase: 6500, proBase: 10000 }
  ];

  const PRICE_ITEMS = [
    { cat: "Food & Drink", price: 1050, type: "living" },
    { cat: "Food & Drink", price: 650, type: "living" },
    { cat: "Food & Drink", price: 500, type: "living" },
    { cat: "Food & Drink", price: 5500, type: "living" },
    { cat: "Food & Drink", price: 600, type: "living" },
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
    { cat: "Housing", price: 94000, type: "rent" },
    { cat: "Housing", price: 128000, type: "rent" },
    { cat: "Housing", price: 68000, type: "rent" },
    { cat: "Housing", price: 46000, type: "rent" },
    { cat: "Daily Life", price: 7500, type: "living" },
    { cat: "Daily Life", price: 1400, type: "living" },
    { cat: "Daily Life", price: 2000, type: "living" },
    { cat: "Daily Life", price: 4200, type: "living" }
  ];

  // -----------------------------------------------------------------
  // 2. State
  // -----------------------------------------------------------------
  const state = {
    lang: "en",
    mode: "student",
    city: "tokyo",
    compareCity: "fukuoka",
    accom: "sharehouse",
    lifestyle: "balanced",
    duration: 6,
    hasArubaito: false,
    arubaito: 0,
    salary: 250000,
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

  // -----------------------------------------------------------------
  // 3. DOM References
  // -----------------------------------------------------------------
  const citySelect = document.getElementById("citySelect");
  const compareCitySelect = document.getElementById("compareCitySelect");
  const cityNote = document.getElementById("cityNote");
  const accomSelect = document.getElementById("accomSelect");
  const lifestyleSelect = document.getElementById("lifestyleSelect");
  const durationSelect = document.getElementById("durationSelect");
  const studentIncomePanel = document.getElementById("studentIncomePanel");
  const proIncomePanel = document.getElementById("proIncomePanel");
  const hasArubaito = document.getElementById("hasArubaito");
  const arubaitoInputWrap = document.getElementById("arubaitoInputWrap");
  const arubaitoInput = document.getElementById("arubaitoInput");
  const salaryInput = document.getElementById("salaryInput");
  const grossSalaryInput = document.getElementById("grossSalaryInput");
  const applyGrossBtn = document.getElementById("applyGrossBtn");
  const expenseList = document.getElementById("expenseList");
  const depositInput = document.getElementById("depositInput");
  const furnitureInput = document.getElementById("furnitureInput");
  const flightsInput = document.getElementById("flightsInput");
  const tuitionField = document.getElementById("tuitionField");
  const tuitionInput = document.getElementById("tuitionInput");

  const monthlyPrimary = document.getElementById("monthlyPrimary");
  const monthlySecondary = document.getElementById("monthlySecondary");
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

  // -----------------------------------------------------------------
  // 4. Helpers
  // -----------------------------------------------------------------
  const t = () => I18N[state.lang] || I18N.en;
  const getCity = (id) => CITIES.find((c) => c.id === id) || CITIES[0];
  const cityName = (id) => t().cities[id]?.name || id;
  const cityDesc = (id) => t().cities[id]?.note || "";

  function roundTo(val, step) {
    return Math.round(val / step) * step;
  }

  function computeSuggested(cityId, mode, accom, lifestyle) {
    const city = getCity(cityId);
    const life = LIFESTYLE_MULT[lifestyle] || LIFESTYLE_MULT.balanced;
    const out = {};
    CATEGORIES.forEach((cat) => {
      if (cat.id === "rent") {
        const baseRent = ACCOM_BASE_RENT[accom] !== undefined ? ACCOM_BASE_RENT[accom] : 68000;
        out.rent = baseRent === 0 ? 0 : roundTo(baseRent * city.rent * life.rent, 500);
      } else {
        const base = mode === "pro" ? cat.proBase : cat.studentBase;
        out[cat.id] = base === 0 ? 0 : roundTo(base * city.living * life.living, 500);
      }
    });
    return out;
  }

  function applySuggestions(onlyNonOverridden = false) {
    const sug = computeSuggested(state.city, state.mode, state.accom, state.lifestyle);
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
    const tuition = state.mode === "student" ? (Number(state.tuition) || 0) : 0;
    return (Number(state.deposit) || 0) + (Number(state.furniture) || 0) + (Number(state.flights) || 0) + tuition;
  }

  function getMonthlyIncome() {
    if (state.mode === "student") {
      return state.hasArubaito ? (Number(state.arubaito) || 0) : 0;
    }
    return Number(state.salary) || 0;
  }

  function showFeedback(msg) {
    actionFeedback.textContent = msg;
    window.clearTimeout(showFeedback._t);
    showFeedback._t = window.setTimeout(() => {
      actionFeedback.textContent = "";
    }, 3200);
  }

  function csvSafe(val) {
    const s = String(val);
    const safe = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
    return `"${safe.replace(/"/g, '""')}"`;
  }

  // -----------------------------------------------------------------
  // 5. Localization Render
  // -----------------------------------------------------------------
  function renderLocalizedSelects() {
    const dict = t();
    const cityOpts = CITIES.map((c) => `<option value="${c.id}">${dict.cities[c.id].name}</option>`).join("");
    citySelect.innerHTML = cityOpts;
    compareCitySelect.innerHTML = cityOpts;
    citySelect.value = state.city;
    compareCitySelect.value = state.compareCity;

    Array.from(accomSelect.options).forEach((opt) => {
      if (dict.accom[opt.value]) opt.textContent = dict.accom[opt.value];
    });
    Array.from(lifestyleSelect.options).forEach((opt) => {
      if (dict.lifestyle[opt.value]) opt.textContent = dict.lifestyle[opt.value];
    });
    Array.from(durationSelect.options).forEach((opt) => {
      opt.textContent = dict.durationOpt(Number(opt.value));
    });

    document.querySelectorAll(".city-chip").forEach((chip) => {
      const id = chip.dataset.quickCity;
      if (dict.cities[id]) chip.textContent = dict.cities[id].name;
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
    try {
      localStorage.setItem("hp_jcalc_lang", state.lang);
    } catch {}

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
      if (typeof dict[key] === "string") {
        el.innerHTML = dict[key].replace(/\n/g, "<br />");
      }
    });

    arubaitoInput.placeholder = dict.phArubaito;
    salaryInput.placeholder = dict.phSalary;

    const curTheme = document.documentElement.getAttribute("data-theme") === "nocturne" ? "nocturne" : "daylight";
    if (themeLabel) themeLabel.textContent = curTheme === "daylight" ? dict.themeToDark : dict.themeToLight;

    renderLocalizedSelects();
    renderExpenseInputs();
    syncModeUI();
    renderFaq();
    renderResults();
  }

  // -----------------------------------------------------------------
  // 6. Expense Controls
  // -----------------------------------------------------------------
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
            <input
              id="exp-num-${cat.id}"
              type="number"
              class="expense-input"
              min="0"
              max="100000000"
              step="${cat.step}"
              value="${val}"
              data-exp-num="${cat.id}"
              inputmode="numeric"
            />
          </div>
          <input
            type="range"
            class="expense-slider"
            min="0"
            max="${sliderMax}"
            step="${cat.step}"
            value="${val}"
            data-exp-range="${cat.id}"
            aria-label="${label}"
          />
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

  // -----------------------------------------------------------------
  // 7. Mode UI Sync & Live Calculation Render
  // -----------------------------------------------------------------
  function syncModeUI() {
    document.querySelectorAll(".calc-mode-tab").forEach((btn) => {
      const active = btn.dataset.mode === state.mode;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-selected", String(active));
    });

    const isStudent = state.mode === "student";
    studentIncomePanel.hidden = !isStudent;
    proIncomePanel.hidden = isStudent;
    tuitionField.hidden = !isStudent;

    const dormOpt = accomSelect.querySelector('option[value="dorm"]');
    if (dormOpt) dormOpt.disabled = !isStudent;
    if (!isStudent && state.accom === "dorm") {
      state.accom = "private_out";
      accomSelect.value = "private_out";
    }

    arubaitoInputWrap.hidden = !state.hasArubaito;
  }

  function renderResults() {
    const dict = t();
    cityNote.textContent = cityDesc(state.city);
    document.querySelectorAll(".city-chip").forEach((chip) => {
      chip.classList.toggle("active", chip.dataset.quickCity === state.city);
    });

    const monthlyTotal = sumMonthly();
    const duration = Number(state.duration) || 6;
    const oneTimeTotal = getOneTimeTotal();
    const periodTotal = monthlyTotal * duration + oneTimeTotal;
    const income = getMonthlyIncome();
    const isStudent = state.mode === "student";
    const missingIncome = (isStudent && state.hasArubaito && income <= 0) || (!isStudent && income <= 0);

    monthlyPrimary.textContent = formatCurrency(monthlyTotal);
    const secCurr = state.currency === "JPY" ? "INR" : "JPY";
    monthlySecondary.textContent = `≈ ${formatCurrency(monthlyTotal, secCurr)} ${dict.perMonth}`;

    const lifeLabel = dict.lifestyle[state.lifestyle] || state.lifestyle;
    summaryPills.innerHTML = `
      <span class="summary-pill">${cityName(state.city)}</span>
      <span class="summary-pill">${isStudent ? dict.modeShortStudent : dict.modeShortPro}</span>
      <span class="summary-pill">${lifeLabel}</span>
    `;

    periodCostLabel.textContent = dict.periodCostLabel(duration);
    periodCostVal.textContent = formatCurrency(periodTotal);

    oneTimeLabel.textContent = isStudent ? dict.oneTimeStudent : dict.oneTimePro;
    oneTimeVal.textContent = formatCurrency(oneTimeTotal);

    incomeLabel.textContent = isStudent ? dict.incomeStudent : dict.incomePro;
    incomeVal.textContent = missingIncome
      ? dict.enterIncome
      : `${formatCurrency(income)} ${dict.perMoShort}`;

    if (isStudent) {
      const needed = Math.max(0, (monthlyTotal - income) * duration + oneTimeTotal);
      netOutcomeLabel.textContent = dict.budgetNeeded;
      netOutcomeVal.textContent = formatCurrency(needed);
    } else if (missingIncome) {
      netOutcomeLabel.textContent = dict.projectedNet(duration);
      netOutcomeVal.textContent = dict.enterSalary;
    } else {
      const netPeriod = income * duration - periodTotal;
      netOutcomeLabel.textContent = netPeriod >= 0
        ? dict.projectedSavings(duration)
        : dict.additionalNeeded;
      netOutcomeVal.textContent = formatCurrency(Math.abs(netPeriod));
    }

    statusCallout.classList.remove("is-surplus", "is-shortfall");
    if (missingIncome) {
      statusCallout.textContent = isStudent ? dict.statusMissingStudent : dict.statusMissingPro;
    } else if (isStudent && !state.hasArubaito) {
      statusCallout.textContent = dict.statusNoArubaito(formatCurrency(periodTotal), duration);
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
          <div class="bar-track">
            <div class="bar-fill" style="width:${pct.toFixed(1)}%;background:${item.color}"></div>
          </div>
        </div>
      `;
    }).join("");

    if (state.currency === "JPY") {
      rateRow.hidden = true;
    } else {
      rateRow.hidden = false;
      rateLabel.textContent = dict.rateLabel(CURRENCIES[state.currency].unit);
      if (document.activeElement !== rateInput) {
        rateInput.value = state.rates[state.currency];
      }
    }

    exportCsvBtn.disabled = missingIncome;
    renderCityComparison();
    renderPriceTable();
  }

  function renderCityComparison() {
    const dict = t();
    const nameA = cityName(state.city);
    const nameB = cityName(state.compareCity);
    const sugA = computeSuggested(state.city, state.mode, state.accom, state.lifestyle);
    const sugB = computeSuggested(state.compareCity, state.mode, state.accom, state.lifestyle);
    const totA = sumMonthly(sugA);
    const totB = sumMonthly(sugB);
    const diff = totB - totA;
    const rentDiff = sugB.rent - sugA.rent;
    const maxVal = Math.max(totA, totB, 1);
    const pctA = (totA / maxVal) * 100;
    const pctB = (totB / maxVal) * 100;
    const deltaCls = diff < 0 ? "cheaper" : diff > 0 ? "pricier" : "";
    const diffText = diff === 0
      ? dict.cmpSame
      : diff < 0 ? dict.cmpCheaper(formatCurrency(Math.abs(diff))) : dict.cmpHigher(formatCurrency(Math.abs(diff)));
    const yrDiff = Math.abs(diff) * 12;

    cityCompareBody.innerHTML = `
      <div class="compare-bars">
        <div class="compare-mini-line">
          <span>${nameA.split(" ")[0]}</span>
          <div class="compare-mini-track"><div class="compare-mini-fill" style="width:${pctA.toFixed(1)}%"></div></div>
          <span>${formatCurrency(totA)}</span>
        </div>
        <div class="compare-mini-line">
          <span>${nameB.split(" ")[0]}</span>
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

  // -----------------------------------------------------------------
  // 8. URL Share State Restore & Actions
  // -----------------------------------------------------------------
  function loadStateFromUrl() {
    const params = new URLSearchParams(window.location.search);
    const rawLang = (params.get("lang") || "").toLowerCase();
    let savedLang = "";
    try {
      savedLang = localStorage.getItem("hp_jcalc_lang") || "";
    } catch {}
    if (I18N[rawLang]) state.lang = rawLang;
    else if (rawLang === "jp") state.lang = "ja";
    else if (rawLang === "ro") state.lang = "romaji";
    else if (I18N[savedLang]) state.lang = savedLang;

    if (!params.toString()) return;
    if (params.get("mode") === "pro" || params.get("mode") === "student") state.mode = params.get("mode");
    if (CITIES.some((c) => c.id === params.get("city"))) state.city = params.get("city");
    if (CITIES.some((c) => c.id === params.get("cmp"))) state.compareCity = params.get("cmp");
    if (ACCOM_BASE_RENT[params.get("accom")] !== undefined) state.accom = params.get("accom");
    if (LIFESTYLE_MULT[params.get("life")]) state.lifestyle = params.get("life");
    const dur = Number(params.get("dur"));
    if ([1, 3, 6, 12, 24].includes(dur)) state.duration = dur;
    if (CURRENCIES[params.get("curr")]) state.currency = params.get("curr");
    if (params.has("arb")) {
      const v = Number(params.get("arb")) || 0;
      state.hasArubaito = v > 0;
      state.arubaito = v;
    }
    if (params.has("sal")) state.salary = Math.max(0, Number(params.get("sal")) || 0);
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
    if (state.mode === "student" && state.hasArubaito && state.arubaito > 0) {
      url.searchParams.set("arb", String(state.arubaito));
    } else if (state.mode === "pro" && state.salary > 0) {
      url.searchParams.set("sal", String(state.salary));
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
      [dict.labelDuration, state.duration, "", ""].map(csvSafe).join(","),
      [`1 JPY = ${convRate} ${convCurr}`, "", "", ""].map(csvSafe).join(","),
      ""
    ];

    CATEGORIES.forEach((cat) => {
      const v = Number(state.values[cat.id]) || 0;
      lines.push([dict.categories[cat.id], v, (v * convRate).toFixed(convCurr === "INR" ? 0 : 2), state.overrides[cat.id] ? dict.customPill : dict.presetDefaults].map(csvSafe).join(","));
    });

    lines.push("");
    lines.push([dict.deckKicker, monthly, (monthly * convRate).toFixed(convCurr === "INR" ? 0 : 2), ""].map(csvSafe).join(","));
    lines.push([state.mode === "student" ? dict.oneTimeStudent : dict.oneTimePro, oneTime, (oneTime * convRate).toFixed(convCurr === "INR" ? 0 : 2), ""].map(csvSafe).join(","));
    lines.push([dict.periodCostLabel(state.duration), periodCost, (periodCost * convRate).toFixed(convCurr === "INR" ? 0 : 2), ""].map(csvSafe).join(","));
    lines.push([state.mode === "student" ? dict.incomeStudent : dict.incomePro, income, (income * convRate).toFixed(convCurr === "INR" ? 0 : 2), ""].map(csvSafe).join(","));

    const blob = new Blob(["\uFEFF" + lines.join("\r\n")], { type: "text/csv;charset=utf-8;" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `japan-budget-${state.city}-${state.mode}-${state.duration}m.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(a.href), 1500);
    showFeedback(dict.fbCsv);
  }

  function copySummary() {
    const dict = t();
    const monthly = sumMonthly();
    const oneTime = getOneTimeTotal();
    const period = monthly * state.duration + oneTime;
    const text = [
      `${dict.pageTitle} — ${cityName(state.city)} (${state.mode === "student" ? dict.modeShortStudent : dict.modeShortPro}, ${dict.lifestyle[state.lifestyle]})`,
      `${dict.deckKicker}: ${formatCurrency(monthly)} (≈ ${formatCurrency(monthly, state.currency === "JPY" ? "INR" : "JPY")})`,
      `${dict.periodCostLabel(state.duration)}: ${formatCurrency(period)}`,
      `${state.mode === "student" ? dict.oneTimeStudent : dict.oneTimePro}: ${formatCurrency(oneTime)}`,
      `${state.mode === "student" ? dict.incomeStudent : dict.incomePro}: ${formatCurrency(getMonthlyIncome())}`
    ].join("\n");

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        () => showFeedback(dict.fbCopy),
        () => showFeedback(dict.fbCopyFail)
      );
    } else {
      showFeedback(dict.fbCopyFail);
    }
  }

  function copyShareLink() {
    const dict = t();
    const url = buildShareUrl();
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(
        () => showFeedback(dict.fbShare),
        () => showFeedback(dict.fbCopyFail)
      );
    } else {
      showFeedback(dict.fbCopyFail);
    }
  }

  // -----------------------------------------------------------------
  // 9. Events
  // -----------------------------------------------------------------
  document.querySelectorAll(".jc-lang-btn").forEach((btn) => {
    btn.addEventListener("click", () => applyLanguage(btn.dataset.lang));
  });

  document.querySelectorAll(".calc-mode-tab").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.mode = btn.dataset.mode;
      syncModeUI();
      applySuggestions(false);
      syncExpenseControls();
      renderResults();
    });
  });

  document.querySelectorAll(".city-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      state.city = chip.dataset.quickCity;
      citySelect.value = state.city;
      if (state.compareCity === state.city) {
        const alt = CITIES.find((c) => c.id !== state.city);
        if (alt) {
          state.compareCity = alt.id;
          compareCitySelect.value = alt.id;
        }
      }
      applySuggestions(true);
      syncExpenseControls();
      renderResults();
    });
  });

  citySelect.addEventListener("change", () => {
    state.city = citySelect.value;
    if (state.compareCity === state.city) {
      const alt = CITIES.find((c) => c.id !== state.city);
      if (alt) {
        state.compareCity = alt.id;
        compareCitySelect.value = alt.id;
      }
    }
    applySuggestions(true);
    syncExpenseControls();
    renderResults();
  });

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

  durationSelect.addEventListener("change", () => {
    state.duration = Number(durationSelect.value) || 6;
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

  applyGrossBtn.addEventListener("click", () => {
    const gross = Math.max(0, Number(grossSalaryInput.value) || 0);
    const estNet = roundTo(gross * 0.78, 1000);
    state.salary = estNet;
    salaryInput.value = estNet;
    renderResults();
    showFeedback(t().fbGross(formatJPY(estNet)));
  });

  [
    [depositInput, "deposit"],
    [furnitureInput, "furniture"],
    [flightsInput, "flights"],
    [tuitionInput, "tuition"]
  ].forEach(([el, key]) => {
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
    state.mode = "student";
    state.city = "tokyo";
    state.compareCity = "fukuoka";
    state.accom = "sharehouse";
    state.lifestyle = "balanced";
    state.duration = 6;
    state.hasArubaito = false;
    state.arubaito = 0;
    state.salary = 250000;
    state.deposit = 0;
    state.furniture = 0;
    state.flights = 0;
    state.tuition = 0;
    state.currency = "JPY";
    state.rates = { INR: 0.57, USD: 0.0061, EUR: 0.0058 };

    citySelect.value = state.city;
    compareCitySelect.value = state.compareCity;
    accomSelect.value = state.accom;
    lifestyleSelect.value = state.lifestyle;
    durationSelect.value = String(state.duration);
    hasArubaito.checked = false;
    arubaitoInput.value = "";
    salaryInput.value = state.salary;
    depositInput.value = 0;
    furnitureInput.value = 0;
    flightsInput.value = 0;
    tuitionInput.value = 0;

    document.querySelectorAll(".curr-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.curr === "JPY");
    });

    syncModeUI();
    applySuggestions(false);
    syncExpenseControls();
    renderResults();
    showFeedback(t().fbReset);
  });

  document.querySelectorAll(".curr-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.currency = btn.dataset.curr;
      document.querySelectorAll(".curr-btn").forEach((b) => {
        b.classList.toggle("active", b.dataset.curr === state.currency);
      });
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
  copySummaryBtn.addEventListener("click", copySummary);
  shareLinkBtn.addEventListener("click", copyShareLink);

  // Theme Toggle
  const themeBtn = document.getElementById("calcThemeToggle");
  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    const meta = document.getElementById("themeColorMeta");
    if (meta) meta.setAttribute("content", theme === "nocturne" ? "#080d0b" : "#f5f6fa");
    if (themeLabel) themeLabel.textContent = theme === "daylight" ? t().themeToDark : t().themeToLight;
    try {
      localStorage.setItem("hp_gallery_theme", theme);
    } catch {}
  }
  themeBtn.addEventListener("click", () => {
    const cur = document.documentElement.getAttribute("data-theme") === "nocturne" ? "nocturne" : "daylight";
    applyTheme(cur === "daylight" ? "nocturne" : "daylight");
  });

  // Mobile Nav Drawer
  const navToggle = document.querySelector(".nav-toggle");
  const siteNav = document.querySelector(".site-nav");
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

  // -----------------------------------------------------------------
  // 10. Boot
  // -----------------------------------------------------------------
  loadStateFromUrl();
  accomSelect.value = state.accom;
  lifestyleSelect.value = state.lifestyle;
  durationSelect.value = String(state.duration);
  hasArubaito.checked = state.hasArubaito;
  if (state.arubaito > 0) arubaitoInput.value = state.arubaito;
  salaryInput.value = state.salary;
  document.querySelectorAll(".curr-btn").forEach((b) => {
    b.classList.toggle("active", b.dataset.curr === state.currency);
  });

  applySuggestions(false);
  applyLanguage(state.lang);
})();
