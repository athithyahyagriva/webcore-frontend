const state = {
  db: null,
  ledger: [],
  sliderStates: new Map()
};

const q = (selector) => document.querySelector(selector);
const qa = (selector) => Array.from(document.querySelectorAll(selector));

const money = (value) => `INR ${Number(value || 0).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const nowStamp = () => new Date().toLocaleString("en-IN");

const setStatus = (id, text, color = "var(--ok)") => {
  const el = document.getElementById(id);
  if (!el) return;
  el.textContent = text;
  el.style.color = color;
  window.setTimeout(() => { if (el.textContent === text) el.textContent = ""; }, 5000);
};

const fillTextBanner = () => {
  const tracks = qa(".text-track");
  if (!tracks.length || !state.db?.heroAds) return;
  const items = [...state.db.heroAds, ...state.db.heroAds];
  tracks.forEach((track) => {
    track.innerHTML = items.map((t) => `<span>${t}</span>`).join("");
  });
};

const showSlide = (slider, index) => {
  const slides = Array.from(slider.querySelectorAll(".slide"));
  const dots = Array.from(slider.querySelectorAll(".slide-dot"));
  if (!slides.length) return;

  const normalized = (index + slides.length) % slides.length;
  const sliderState = state.sliderStates.get(slider) || { index: 0, timer: null };
  sliderState.index = normalized;
  state.sliderStates.set(slider, sliderState);
  slides.forEach((s, i) => s.classList.toggle("is-active", i === normalized));
  dots.forEach((d, i) => d.classList.toggle("is-active", i === normalized));
};

const restartSliderTimer = (slider) => {
  const sliderState = state.sliderStates.get(slider);
  if (!sliderState) return;
  if (sliderState.timer) window.clearInterval(sliderState.timer);
  sliderState.timer = window.setInterval(() => showSlide(slider, sliderState.index + 1), 5000);
  state.sliderStates.set(slider, sliderState);
};

const initImageSlider = () => {
  const sliders = qa(".image-slider");
  if (!sliders.length || !state.db?.adBanners?.length) return;

  sliders.forEach((slider) => {
    slider.innerHTML = `
      <div class="slide-track">
        ${state.db.adBanners
          .map(
            (ad, idx) => `
              <article class="slide ${idx === 0 ? "is-active" : ""}">
                <img class="slide-image" src="${ad.image}" alt="${ad.title}" loading="lazy" />
                <div class="slide-overlay">
                  <p class="slide-kicker">Featured Campaign</p>
                  <h4>${ad.title}</h4>
                  <p>${ad.subtitle}</p>
                  <a class="btn" href="${ad.link}">${ad.cta}</a>
                </div>
              </article>
            `
          )
          .join("")}
      </div>
      <div class="slide-dots"></div>
    `;

    const dotsWrap = slider.querySelector(".slide-dots");
    if (dotsWrap) {
      dotsWrap.innerHTML = state.db.adBanners
        .map((_, i) => `<button class="slide-dot ${i === 0 ? "is-active" : ""}" data-slide="${i}" aria-label="Slide ${i + 1}"></button>`)
        .join("");

      dotsWrap.addEventListener("click", (e) => {
        const target = e.target;
        if (!(target instanceof HTMLButtonElement)) return;
        const idx = Number(target.dataset.slide || 0);
        showSlide(slider, idx);
        restartSliderTimer(slider);
      });
    }

    state.sliderStates.set(slider, { index: 0, timer: null });
    restartSliderTimer(slider);
  });
};

const renderStats = () => {
  const grid = document.getElementById("stats-grid");
  if (!grid || !state.db?.quickStats) return;
  grid.innerHTML = state.db.quickStats
    .map((s) => `<article class="data-card"><strong>${s.value}</strong><p>${s.label}</p></article>`)
    .join("");
};

const renderServices = () => {
  const wrap = document.getElementById("services-list");
  if (!wrap || !state.db?.services) return;
  wrap.innerHTML = state.db.services.map((s) => `<span class="chip">${s}</span>`).join("");
};

const renderCompliance = () => {
  const list = document.getElementById("compliance-list");
  if (!list || !state.db?.compliance) return;
  list.innerHTML = state.db.compliance.map((c) => `<li>${c}</li>`).join("");
};

const renderFaq = () => {
  const list = document.getElementById("faq-list");
  if (!list || !state.db?.faqs) return;
  list.innerHTML = state.db.faqs.map((f) => `<article class="faq-item"><h4>${f.q}</h4><p>${f.a}</p></article>`).join("");
};

const renderAccounts = () => {
  const tbody = q("#accounts-table tbody");
  if (tbody && state.db?.accounts) {
    tbody.innerHTML = state.db.accounts.map((a) => `
      <tr><td>${a.name}</td><td>${a.category}</td><td>${money(a.minBalance)}</td><td>${a.interest}</td><td>${a.features.join(" | ")}</td></tr>
    `).join("");
  }

  const select = document.getElementById("account-type-select");
  if (select && state.db?.accounts) {
    select.innerHTML = state.db.accounts.map((a) => `<option value="${a.id}">${a.name}</option>`).join("");
  }
};

const renderCards = () => {
  const grid = document.getElementById("cards-grid");
  if (!grid || !state.db?.cards) return;
  grid.innerHTML = state.db.cards.map((c) => `
    <article class="data-card"><h4>${c.name}</h4><p>Type: ${c.type}</p><p>Annual Fee: ${money(c.annualFee)}</p><p>${c.benefits.join(", ")}</p></article>
  `).join("");
};

const renderLoans = () => {
  const tbody = q("#loan-table tbody");
  if (tbody && state.db?.loans) {
    tbody.innerHTML = state.db.loans.map((l) => `<tr><td>${l.name}</td><td>${l.rate}</td><td>${l.maxAmount}</td><td>${l.tenure}</td></tr>`).join("");
  }

  const select = document.getElementById("loan-type-select");
  if (select && state.db?.loans) {
    select.innerHTML = state.db.loans.map((l) => `<option value="${l.name}">${l.name}</option>`).join("");
  }
};

const renderInsurance = () => {
  const grid = document.getElementById("insurance-grid");
  if (grid && state.db?.insurance) {
    grid.innerHTML = state.db.insurance.map((i) => `<article class="data-card"><h4>${i.name}</h4><p>Type: ${i.type}</p><p>Coverage: ${i.coverage}</p></article>`).join("");
  }

  const select = document.getElementById("insurance-type-select");
  if (select && state.db?.insurance) {
    select.innerHTML = state.db.insurance.map((i) => `<option value="${i.name}">${i.name}</option>`).join("");
  }
};

const renderInvestments = () => {
  const grid = document.getElementById("invest-grid");
  if (grid && state.db?.investments) {
    grid.innerHTML = state.db.investments.map((i) => `<article class="data-card"><h4>${i.name}</h4><p>Segment: ${i.segment}</p><p>${i.note}</p></article>`).join("");
  }

  const select = document.getElementById("invest-type-select");
  if (select && state.db?.investments) {
    select.innerHTML = state.db.investments.map((i) => `<option value="${i.name}">${i.name}</option>`).join("");
  }
};

const renderSchemes = () => {
  const cards = document.getElementById("scheme-cards");
  if (!cards || !state.db?.heroAds) return;
  cards.innerHTML = state.db.heroAds.map((ad, i) => `<article class="panel"><h3>Campaign ${i + 1}</h3><p>${ad}</p></article>`).join("");
};

const renderBranches = () => {
  const tbody = q("#branch-table tbody");
  if (!tbody || !state.db?.branches) return;
  tbody.innerHTML = state.db.branches.map((b) => `<tr><td>${b.name}</td><td>${b.city}</td><td>${b.state}</td><td>${b.ifsc}</td><td>${b.phone}</td></tr>`).join("");
};

const renderSummary = () => {
  const grid = document.getElementById("summary-grid");
  if (!grid || !state.db) return;
  const items = [
    ["Products", state.db.accounts.length + state.db.cards.length + state.db.loans.length],
    ["Insurance Plans", state.db.insurance.length],
    ["Investment Programs", state.db.investments.length],
    ["Branch Network", state.db.branches.length]
  ];
  grid.innerHTML = items.map((i) => `<article class="data-card"><strong>${i[1]}</strong><p>${i[0]}</p></article>`).join("");
};

const renderDashboard = () => {
  const grid = document.getElementById("dashboard-metrics");
  if (!grid) return;
  const metrics = [
    ["Active Sessions", Math.floor(Math.random() * 5000 + 1000)],
    ["Pending Loan Files", Math.floor(Math.random() * 350 + 100)],
    ["Card Requests Today", Math.floor(Math.random() * 210 + 40)],
    ["Open Service Tickets", Math.floor(Math.random() * 190 + 30)]
  ];
  grid.innerHTML = metrics.map((m) => `<article class="data-card"><strong>${m[1]}</strong><p>${m[0]}</p></article>`).join("");
};

const renderLedger = () => {
  const el = document.getElementById("txn-ledger");
  if (!el) return;
  if (!state.ledger.length) {
    el.innerHTML = "<p>No transactions logged yet.</p>";
    return;
  }
  el.innerHTML = state.ledger.slice().reverse().map((x) => `
    <article class="ledger-item"><strong>${x.type} - ${money(x.amount)}</strong><p>Account: ${x.account}</p><p>Channel: ${x.channel}</p><p>Time: ${x.time}</p></article>
  `).join("");
};

const randomAccount = () => `ANB${Date.now().toString().slice(-10)}`;

const wireForms = () => {
  const loginForm = document.getElementById("login-form");
  const registerForm = document.getElementById("register-form");
  const accCreate = document.getElementById("account-create-form");
  const accDelete = document.getElementById("account-delete-form");
  const txnForm = document.getElementById("txn-form");
  const cardForm = document.getElementById("card-form");
  const loanForm = document.getElementById("loan-form");
  const insuranceForm = document.getElementById("insurance-form");
  const investForm = document.getElementById("invest-form");
  const supportForm = document.getElementById("support-form");

  loginForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    setStatus("login-status", "Login request accepted. OTP verification in progress.");
    loginForm.reset();
  });

  registerForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    setStatus("register-status", "Registration successful. KYC verification pending.");
    registerForm.reset();
  });

  accCreate?.addEventListener("submit", (e) => {
    e.preventDefault();
    setStatus("account-create-status", `Account opened. Generated A/C: ${randomAccount()}`);
    accCreate.reset();
  });

  accDelete?.addEventListener("submit", (e) => {
    e.preventDefault();
    setStatus("account-delete-status", "Closure request submitted for operations review.", "var(--warn)");
    accDelete.reset();
  });

  txnForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    const fd = new FormData(txnForm);
    state.ledger.push({
      account: String(fd.get("account_no") || "-"),
      type: String(fd.get("txn_type") || "DEPOSIT"),
      amount: Number(fd.get("amount") || 0),
      channel: String(fd.get("channel") || "-"),
      time: nowStamp()
    });
    renderLedger();
    setStatus("txn-status", "Transaction posted successfully.");
    txnForm.reset();
  });

  cardForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    setStatus("card-status", "Card operation request submitted.");
    cardForm.reset();
  });

  loanForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    setStatus("loan-status", "Loan application submitted for underwriting.");
    loanForm.reset();
  });

  insuranceForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    setStatus("insurance-status", "Insurance proposal captured.");
    insuranceForm.reset();
  });

  investForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    setStatus("invest-status", "Investment order recorded in market desk.");
    investForm.reset();
  });

  supportForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    const ticket = `SUP-${Math.floor(Math.random() * 900000 + 100000)}`;
    setStatus("support-status", `Ticket created successfully. ID: ${ticket}`);
    supportForm.reset();
  });
};

const markActiveNav = () => {
  const current = window.location.pathname.split("/").pop() || "bank.html";
  qa(".main-nav a").forEach((a) => {
    const href = a.getAttribute("href") || "";
    if (href === current) a.classList.add("is-active");
  });
};

const hydrateHeader = () => {
  if (!state.db) return;
  const nameEl = document.getElementById("bank-name");
  if (nameEl) nameEl.textContent = state.db.bankName;
};

const init = async () => {
  try {
    const res = await fetch("bank.json", { cache: "no-store" });
    if (!res.ok) throw new Error("Failed to load bank.json");
    state.db = await res.json();

    hydrateHeader();
    markActiveNav();

    fillTextBanner();
    initImageSlider();
    renderStats();
    renderServices();
    renderCompliance();
    renderFaq();
    renderAccounts();
    renderCards();
    renderLoans();
    renderInsurance();
    renderInvestments();
    renderSchemes();
    renderBranches();
    renderSummary();
    renderDashboard();
    renderLedger();
    wireForms();
  } catch (error) {
    console.error(error);
    alert("Could not initialize banking portal data.");
  }
};

init();
