(() => {
  "use strict";

  // -----------------------------------------------------------------
  // 1. Reference Data (Tokyo = 1.00 baseline; editable estimates)
  // -----------------------------------------------------------------
  const CITIES = [
    { id: "tokyo", name: "Tokyo", rent: 1.00, living: 1.00, note: "Highest rent nationwide; great train network & part-time job availability." },
    { id: "yokohama", name: "Yokohama", rent: 0.84, living: 0.96, note: "Port city next to Tokyo with slightly calmer housing costs." },
    { id: "osaka", name: "Osaka", rent: 0.78, living: 0.93, note: "Major hub with lower rents and famously affordable everyday dining." },
    { id: "kyoto", name: "Kyoto", rent: 0.74, living: 0.92, note: "Rich student & arts culture; moderate rent outside tourist wards." },
    { id: "nagoya", name: "Nagoya", rent: 0.70, living: 0.91, note: "Strong industrial & design job market with balanced living costs." },
    { id: "kobe", name: "Kobe", rent: 0.72, living: 0.92, note: "Compact coastal city near Osaka with approachable apartment rents." },
    { id: "fukuoka", name: "Fukuoka", rent: 0.65, living: 0.88, note: "Fast-growing startup & student city known for high value for money." },
    { id: "sapporo", name: "Sapporo", rent: 0.60, living: 0.87, note: "Low rent, though winter heating adds noticeably to utility bills." },
    { id: "sendai", name: "Sendai", rent: 0.61, living: 0.88, note: "Livability-focused Tohoku hub popular with university researchers." },
    { id: "hiroshima", name: "Hiroshima", rent: 0.59, living: 0.87, note: "Relaxed regional hub with compact commutes and modest rents." },
    { id: "regional", name: "Smaller / Regional City", rent: 0.50, living: 0.82, note: "Significant rent savings; check whether a bicycle or car is needed." }
  ];

  // Base monthly rent in Tokyo (Balanced lifestyle, JPY)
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
    JPY: { symbol: "¥", label: "JPY ¥", rate: 1, locale: "ja-JP", decimals: 0, unit: "¥" },
    INR: { symbol: "₹", label: "INR ₹", rate: 0.57, locale: "en-IN", decimals: 0, unit: "₹ per ¥1" },
    USD: { symbol: "$", label: "USD $", rate: 0.0061, locale: "en-US", decimals: 0, unit: "$ per ¥1" },
    EUR: { symbol: "€", label: "EUR €", rate: 0.0058, locale: "en-IE", decimals: 0, unit: "€ per ¥1" }
  };

  const CATEGORIES = [
    { id: "rent", label: "Rent / accommodation", color: "#10d996", max: 350000, step: 1000, studentBase: 68000, proBase: 94000 },
    { id: "groceries", label: "Groceries & supermarkets", color: "#7f6be0", max: 120000, step: 1000, studentBase: 32000, proBase: 40000 },
    { id: "dining", label: "Dining out / cafés / konbini", color: "#2b9e7e", max: 100000, step: 1000, studentBase: 12000, proBase: 21000 },
    { id: "utilities", label: "Utilities (elec, gas, water)", color: "#5c7cfa", max: 50000, step: 500, studentBase: 8500, proBase: 12500 },
    { id: "transport", label: "Commute / transit pass", color: "#9b87f5", max: 50000, step: 500, studentBase: 6500, proBase: 10000 },
    { id: "telecom", label: "Mobile SIM & home internet", color: "#38b2ac", max: 25000, step: 500, studentBase: 5500, proBase: 6000 },
    { id: "health", label: "Health insurance / medical", color: "#68d391", max: 50000, step: 500, studentBase: 2500, proBase: 0 },
    { id: "leisure", label: "Leisure, museums & social", color: "#a78bfa", max: 80000, step: 1000, studentBase: 9500, proBase: 16500 },
    { id: "other", label: "Other recurring (supplies, gym)", color: "#7a8596", max: 60000, step: 500, studentBase: 6500, proBase: 10000 }
  ];

  const PRICE_ITEMS = [
    { item: "Casual lunch set (teishoku / ramen)", cat: "Food & Drink", price: 1050, type: "living" },
    { item: "Konbini bento / onigiri meal", cat: "Food & Drink", price: 650, type: "living" },
    { item: "Café drip coffee / latte", cat: "Food & Drink", price: 500, type: "living" },
    { item: "Mid-range dinner for two", cat: "Food & Drink", price: 5500, type: "living" },
    { item: "Domestic draught beer (bar)", cat: "Food & Drink", price: 600, type: "living" },
    { item: "Milk (1 L)", cat: "Groceries", price: 240, type: "living" },
    { item: "Rice (5 kg)", cat: "Groceries", price: 3200, type: "living" },
    { item: "Eggs (pack of 10)", cat: "Groceries", price: 280, type: "living" },
    { item: "Chicken breast (1 kg)", cat: "Groceries", price: 1150, type: "living" },
    { item: "Sliced bread loaf (shokupan)", cat: "Groceries", price: 210, type: "living" },
    { item: "Apples / seasonal fruit (1 kg)", cat: "Groceries", price: 780, type: "living" },
    { item: "Local train / metro single ride", cat: "Transit", price: 220, type: "living" },
    { item: "Monthly commuter pass (average)", cat: "Transit", price: 9500, type: "living" },
    { item: "Taxi start (first ~1 km)", cat: "Transit", price: 500, type: "living" },
    { item: "Electricity, gas & water (1 person)", cat: "Utilities & Telecom", price: 11000, type: "living" },
    { item: "Mobile SIM plan (20 GB)", cat: "Utilities & Telecom", price: 2970, type: "living" },
    { item: "Home fiber internet (monthly)", cat: "Utilities & Telecom", price: 4500, type: "living" },
    { item: "Private 1K apartment (outside centre)", cat: "Housing", price: 94000, type: "rent" },
    { item: "Private 1K apartment (central ward)", cat: "Housing", price: 128000, type: "rent" },
    { item: "Sharehouse private room", cat: "Housing", price: 68000, type: "rent" },
    { item: "University dormitory room", cat: "Housing", price: 46000, type: "rent" },
    { item: "24-hour gym membership", cat: "Daily Life", price: 7500, type: "living" },
    { item: "Museum / exhibition entry", cat: "Daily Life", price: 1400, type: "living" },
    { item: "Cinema ticket (standard adult)", cat: "Daily Life", price: 2000, type: "living" },
    { item: "Haircut (salon, standard)", cat: "Daily Life", price: 4200, type: "living" }
  ];

  // -----------------------------------------------------------------
  // 2. State
  // -----------------------------------------------------------------
  const state = {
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

  // -----------------------------------------------------------------
  // 4. Helpers
  // -----------------------------------------------------------------
  const getCity = (id) => CITIES.find((c) => c.id === id) || CITIES[0];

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
  // 5. Build Static Dropdowns & Expense Controls
  // -----------------------------------------------------------------
  function initSelects() {
    const opts = CITIES.map((c) => `<option value="${c.id}">${c.name}</option>`).join("");
    citySelect.innerHTML = opts;
    compareCitySelect.innerHTML = opts;
    citySelect.value = state.city;
    compareCitySelect.value = state.compareCity;

    const cats = ["All", ...new Set(PRICE_ITEMS.map((p) => p.cat))];
    priceFilters.innerHTML = cats
      .map((c) => `<button type="button" class="ref-filter-btn ${c === state.priceCat ? "active" : ""}" data-cat="${c}" role="tab" aria-selected="${c === state.priceCat}">${c}</button>`)
      .join("");
  }

  function renderExpenseInputs() {
    expenseList.innerHTML = CATEGORIES.map((cat) => {
      const val = Number(state.values[cat.id]) || 0;
      const sliderMax = Math.max(cat.max, val);
      const isOver = Boolean(state.overrides[cat.id]);
      return `
        <div class="expense-row" data-cat="${cat.id}">
          <div class="expense-meta">
            <span class="expense-dot" style="background:${cat.color}" aria-hidden="true"></span>
            <label class="expense-name" for="exp-num-${cat.id}">${cat.label}</label>
            ${isOver ? `<span class="override-pill">Custom</span>` : ""}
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
            aria-label="${cat.label} slider"
          />
        </div>
      `;
    }).join("");
  }

  function syncExpenseControls() {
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
        pill.textContent = "Custom";
        meta.appendChild(pill);
      } else if (!state.overrides[cat.id] && existingPill) {
        existingPill.remove();
      }
    });
  }

  // -----------------------------------------------------------------
  // 6. Mode UI Sync & Live Calculation Render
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
    const city = getCity(state.city);
    cityNote.textContent = city.note;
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

    // Primary + Secondary Monthly Figure
    monthlyPrimary.textContent = formatCurrency(monthlyTotal);
    const secCurr = state.currency === "JPY" ? "INR" : "JPY";
    monthlySecondary.textContent = `≈ ${formatCurrency(monthlyTotal, secCurr)} / month`;

    const lifeLabel = lifestyleSelect.options[lifestyleSelect.selectedIndex].textContent;
    summaryPills.innerHTML = `
      <span class="summary-pill">${city.name}</span>
      <span class="summary-pill">${isStudent ? "Student" : "Professional"}</span>
      <span class="summary-pill">${lifeLabel}</span>
    `;

    // 2x2 Metrics
    periodCostLabel.textContent = `Cost over ${duration} month${duration > 1 ? "s" : ""}`;
    periodCostVal.textContent = formatCurrency(periodTotal);

    oneTimeLabel.textContent = isStudent ? "One-time + tuition" : "One-time / relocation";
    oneTimeVal.textContent = formatCurrency(oneTimeTotal);

    incomeLabel.textContent = isStudent ? "Part-time earnings" : "Monthly net salary";
    incomeVal.textContent = missingIncome
      ? "Enter income"
      : `${formatCurrency(income)} / mo`;

    if (isStudent) {
      const needed = Math.max(0, (monthlyTotal - income) * duration + oneTimeTotal);
      netOutcomeLabel.textContent = "Budget needed after income";
      netOutcomeVal.textContent = formatCurrency(needed);
    } else if (missingIncome) {
      netOutcomeLabel.textContent = `Projected ${duration}-mo net`;
      netOutcomeVal.textContent = "Enter salary";
    } else {
      const netPeriod = income * duration - periodTotal;
      netOutcomeLabel.textContent = netPeriod >= 0
        ? `Projected ${duration}-mo savings`
        : "Additional funds needed";
      netOutcomeVal.textContent = formatCurrency(Math.abs(netPeriod));
    }

    // Status Callout
    statusCallout.classList.remove("is-surplus", "is-shortfall");
    if (missingIncome) {
      statusCallout.textContent = isStudent
        ? "Enter your expected monthly part-time take-home pay above (or uncheck arubaito) to complete your student funding estimate."
        : "Enter your monthly take-home net salary above to calculate projected monthly surplus and period savings.";
    } else if (isStudent && !state.hasArubaito) {
      statusCallout.textContent = `No part-time income included. Plan roughly ${formatCurrency(periodTotal)} in savings, scholarships, or family support for ${duration} month${duration > 1 ? "s" : ""}.`;
    } else {
      const diff = income - monthlyTotal;
      if (diff >= 0) {
        statusCallout.classList.add("is-surplus");
        statusCallout.textContent = `Estimated monthly surplus of ${formatCurrency(diff)} before one-time/setup expenses.`;
      } else {
        statusCallout.classList.add("is-shortfall");
        statusCallout.textContent = `Monthly shortfall of ${formatCurrency(Math.abs(diff))} — consider a lower-rent city, sharehouse, or adjusting recurring categories.`;
      }
    }

    // Breakdown Bars (sorted descending)
    const customCount = CATEGORIES.filter((c) => state.overrides[c.id]).length;
    overrideStatus.textContent = customCount > 0 ? `${customCount} custom` : "Preset defaults";

    const sorted = CATEGORIES
      .map((cat) => ({ ...cat, value: Number(state.values[cat.id]) || 0 }))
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

    // Currency Rate Box
    if (state.currency === "JPY") {
      rateRow.hidden = true;
    } else {
      rateRow.hidden = false;
      rateLabel.textContent = `Exchange rate (${CURRENCIES[state.currency].unit})`;
      if (document.activeElement !== rateInput) {
        rateInput.value = state.rates[state.currency];
      }
    }

    // Export Validation
    exportCsvBtn.disabled = missingIncome;
    exportCsvBtn.title = missingIncome ? "Enter required income before exporting CSV" : "Download budget as CSV";

    renderCityComparison();
    renderPriceTable();
  }

  function renderCityComparison() {
    const cityA = getCity(state.city);
    const cityB = getCity(state.compareCity);
    const sugA = computeSuggested(cityA.id, state.mode, state.accom, state.lifestyle);
    const sugB = computeSuggested(cityB.id, state.mode, state.accom, state.lifestyle);
    const totA = sumMonthly(sugA);
    const totB = sumMonthly(sugB);
    const diff = totB - totA;
    const rentDiff = sugB.rent - sugA.rent;
    const maxVal = Math.max(totA, totB, 1);
    const pctA = (totA / maxVal) * 100;
    const pctB = (totB / maxVal) * 100;
    const deltaCls = diff < 0 ? "cheaper" : diff > 0 ? "pricier" : "";
    const diffText = diff === 0
      ? "Same baseline cost"
      : `${formatCurrency(Math.abs(diff))} / mo ${diff < 0 ? "cheaper" : "higher"}`;
    const yrDiff = Math.abs(diff) * 12;

    cityCompareBody.innerHTML = `
      <div class="compare-bars">
        <div class="compare-mini-line">
          <span>${cityA.name.split(" ")[0]}</span>
          <div class="compare-mini-track"><div class="compare-mini-fill" style="width:${pctA.toFixed(1)}%"></div></div>
          <span>${formatCurrency(totA)}</span>
        </div>
        <div class="compare-mini-line">
          <span>${cityB.name.split(" ")[0]}</span>
          <div class="compare-mini-track"><div class="compare-mini-fill alt" style="width:${pctB.toFixed(1)}%"></div></div>
          <span>${formatCurrency(totB)}</span>
        </div>
      </div>
      <div class="compare-row">
        <span class="compare-label">${cityB.name} vs ${cityA.name}</span>
        <span class="compare-delta ${deltaCls}">${diffText}</span>
      </div>
      <div class="compare-row">
        <span class="compare-label">Rent difference</span>
        <span>${rentDiff === 0 ? "—" : `${rentDiff < 0 ? "−" : "+"}${formatCurrency(Math.abs(rentDiff))}`}</span>
      </div>
      <div class="compare-row">
        <span class="compare-label">12-month impact</span>
        <span class="compare-delta ${deltaCls}">${diff === 0 ? "—" : `${formatCurrency(yrDiff)} ${diff < 0 ? "saved" : "more"}`}</span>
      </div>
      <p class="rate-note" style="margin:0;">Comparison uses preset city baselines for your selected mode, housing, and lifestyle.</p>
    `;
  }

  function renderPriceTable() {
    const city = getCity(state.city);
    const convCurr = state.currency === "JPY" ? "INR" : state.currency;
    refSubtitle.textContent = `Typical estimated prices adjusted for ${city.name} (converted column in ${convCurr}).`;
    priceConvCol.textContent = `Est. (${convCurr})`;

    const rows = state.priceCat === "All"
      ? PRICE_ITEMS
      : PRICE_ITEMS.filter((p) => p.cat === state.priceCat);

    priceTableBody.innerHTML = rows.map((row) => {
      const mult = row.type === "rent" ? city.rent : city.living;
      const step = row.price >= 10000 ? 500 : row.price >= 1000 ? 50 : 10;
      const adj = roundTo(row.price * mult, step);
      return `
        <tr>
          <td>${row.item}</td>
          <td><span class="cat-tag">${row.cat}</span></td>
          <td class="num">${formatJPY(adj)}</td>
          <td class="num">${formatCurrency(adj, convCurr)}</td>
        </tr>
      `;
    }).join("");
  }

  // -----------------------------------------------------------------
  // 7. URL Share State Restore & Actions
  // -----------------------------------------------------------------
  function loadStateFromUrl() {
    const params = new URLSearchParams(window.location.search);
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
    const city = getCity(state.city);
    const monthly = sumMonthly();
    const oneTime = getOneTimeTotal();
    const income = getMonthlyIncome();
    const periodCost = monthly * state.duration + oneTime;
    const convCurr = state.currency === "JPY" ? "INR" : state.currency;
    const convRate = state.rates[convCurr] || CURRENCIES[convCurr].rate;

    const lines = [
      ["Field", "Value (JPY)", `Converted (${convCurr})`, "Notes"].map(csvSafe).join(","),
      ["Profile Mode", state.mode === "student" ? "Student" : "Working Professional", "", ""].map(csvSafe).join(","),
      ["City", city.name, "", ""].map(csvSafe).join(","),
      ["Accommodation", accomSelect.options[accomSelect.selectedIndex].textContent, "", ""].map(csvSafe).join(","),
      ["Lifestyle", lifestyleSelect.options[lifestyleSelect.selectedIndex].textContent, "", ""].map(csvSafe).join(","),
      ["Duration (months)", state.duration, "", ""].map(csvSafe).join(","),
      ["Exchange Rate", `1 JPY = ${convRate} ${convCurr}`, "", ""].map(csvSafe).join(","),
      ""
    ];

    CATEGORIES.forEach((cat) => {
      const v = Number(state.values[cat.id]) || 0;
      lines.push([cat.label, v, (v * convRate).toFixed(convCurr === "INR" ? 0 : 2), state.overrides[cat.id] ? "Custom" : "Preset"].map(csvSafe).join(","));
    });

    lines.push("");
    lines.push(["Monthly Living Total", monthly, (monthly * convRate).toFixed(convCurr === "INR" ? 0 : 2), ""].map(csvSafe).join(","));
    lines.push(["One-Time + Setup Costs", oneTime, (oneTime * convRate).toFixed(convCurr === "INR" ? 0 : 2), ""].map(csvSafe).join(","));
    lines.push([`Total Over ${state.duration} Months`, periodCost, (periodCost * convRate).toFixed(convCurr === "INR" ? 0 : 2), ""].map(csvSafe).join(","));
    lines.push(["Monthly Net Income", income, (income * convRate).toFixed(convCurr === "INR" ? 0 : 2), ""].map(csvSafe).join(","));

    const blob = new Blob(["\uFEFF" + lines.join("\r\n")], { type: "text/csv;charset=utf-8;" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `japan-budget-${state.city}-${state.mode}-${state.duration}m.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(a.href), 1500);
    showFeedback("Exported CSV budget sheet.");
  }

  function copySummary() {
    const city = getCity(state.city);
    const monthly = sumMonthly();
    const oneTime = getOneTimeTotal();
    const period = monthly * state.duration + oneTime;
    const text = [
      `Japan Cost of Living Estimate — ${city.name} (${state.mode === "student" ? "Student" : "Working Pro"}, ${state.lifestyle})`,
      `Monthly Total: ${formatCurrency(monthly)} (≈ ${formatCurrency(monthly, state.currency === "JPY" ? "INR" : "JPY")})`,
      `${state.duration}-Month Total (incl. one-time): ${formatCurrency(period)}`,
      `One-Time / Setup: ${formatCurrency(oneTime)}`,
      `Monthly Income: ${formatCurrency(getMonthlyIncome())}`
    ].join("\n");

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        () => showFeedback("Copied summary to clipboard."),
        () => showFeedback("Copy unavailable on this browser.")
      );
    } else {
      showFeedback("Copy unavailable on this browser.");
    }
  }

  function copyShareLink() {
    const url = buildShareUrl();
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(
        () => showFeedback("Copied shareable link."),
        () => showFeedback("Copy unavailable on this browser.")
      );
    } else {
      showFeedback("Copy unavailable on this browser.");
    }
  }

  // -----------------------------------------------------------------
  // 8. Events
  // -----------------------------------------------------------------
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
    showFeedback(`Applied estimated net pay: ${formatJPY(estNet)} / mo`);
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
    const numCat = e.target.dataset.expNum;
    const rangeCat = e.target.dataset.expRange;
    const cat = numCat || rangeCat;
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
    showFeedback("Restored suggested amounts for selected profile.");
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
    showFeedback("Reset calculator to default student profile.");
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

  // Theme Toggle (synced with main portfolio localStorage)
  const themeBtn = document.getElementById("calcThemeToggle");
  const themeLabel = document.getElementById("calcThemeLabel");
  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    const meta = document.getElementById("themeColorMeta");
    if (meta) meta.setAttribute("content", theme === "nocturne" ? "#080d0b" : "#f5f6fa");
    if (themeLabel) themeLabel.textContent = theme === "daylight" ? "Dark" : "Light";
    try {
      localStorage.setItem("hp_gallery_theme", theme);
    } catch {}
  }
  const initialTheme = document.documentElement.getAttribute("data-theme") === "nocturne" ? "nocturne" : "daylight";
  if (themeLabel) themeLabel.textContent = initialTheme === "daylight" ? "Dark" : "Light";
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
  // 9. Boot
  // -----------------------------------------------------------------
  loadStateFromUrl();
  initSelects();
  citySelect.value = state.city;
  compareCitySelect.value = state.compareCity;
  accomSelect.value = state.accom;
  lifestyleSelect.value = state.lifestyle;
  durationSelect.value = String(state.duration);
  hasArubaito.checked = state.hasArubaito;
  if (state.arubaito > 0) arubaitoInput.value = state.arubaito;
  salaryInput.value = state.salary;
  document.querySelectorAll(".curr-btn").forEach((b) => {
    b.classList.toggle("active", b.dataset.curr === state.currency);
  });

  syncModeUI();
  applySuggestions(false);
  renderExpenseInputs();
  renderResults();
})();
