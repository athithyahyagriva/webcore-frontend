const byId = (id) => document.getElementById(id);

const state = {
  data: null,
  activeIndustry: 0
};

const renderTicker = () => {
  const track = byId("market-track");
  if (!track || !state.data?.ticker) return;
  const items = [...state.data.ticker, ...state.data.ticker];
  track.innerHTML = items.map((item) => `<span>${item}</span>`).join("");
};

const renderHeroMeta = () => {
  const wrap = byId("hero-meta");
  if (!wrap || !state.data?.heroMeta) return;
  wrap.innerHTML = state.data.heroMeta
    .map((entry) => `<article class="meta-item"><strong>${entry.value}</strong><span>${entry.label}</span></article>`)
    .join("");
};

const renderCommandCenter = () => {
  const grid = byId("command-grid");
  if (!grid || !state.data?.commandCenter) return;
  grid.innerHTML = state.data.commandCenter
    .map((entry) => `<article class="command-card"><p>${entry.label}</p><strong>${entry.value}</strong></article>`)
    .join("");
};

const renderTrust = () => {
  const grid = byId("trust-grid");
  if (!grid || !state.data?.trustLogos) return;
  grid.innerHTML = state.data.trustLogos.map((name) => `<article class="trust-item">${name}</article>`).join("");
};

const renderKpis = () => {
  const grid = byId("kpi-grid");
  if (!grid || !state.data?.kpis) return;
  grid.innerHTML = state.data.kpis
    .map((item) => `<article class="kpi-card"><strong>${item.value}</strong><p>${item.label}</p></article>`)
    .join("");
};

const renderSolutions = () => {
  const grid = byId("solutions-grid");
  if (!grid || !state.data?.solutions) return;
  grid.innerHTML = state.data.solutions
    .map(
      (item) => `
        <article class="solution-card">
          <h3>${item.title}</h3>
          <p>${item.description}</p>
          <div class="solution-tags">${item.tags.map((tag) => `<span>${tag}</span>`).join("")}</div>
        </article>
      `
    )
    .join("");
};

const renderBlueprint = () => {
  const grid = byId("blueprint-grid");
  if (!grid || !state.data?.blueprint) return;
  grid.innerHTML = state.data.blueprint
    .map(
      (item) => `
        <article class="blueprint-card">
          <h3>${item.title}</h3>
          <p>${item.description}</p>
          <small>${item.stage}</small>
        </article>
      `
    )
    .join("");
};

const renderIndustryPanel = () => {
  const panel = byId("industry-panel");
  if (!panel || !state.data?.industries?.length) return;
  const industry = state.data.industries[state.activeIndustry];
  panel.innerHTML = `
    <h3>${industry.title}</h3>
    <p>${industry.description}</p>
    <ul class="industry-points">${industry.points.map((point) => `<li>${point}</li>`).join("")}</ul>
  `;
};

const renderIndustryTabs = () => {
  const tabs = byId("industry-tabs");
  if (!tabs || !state.data?.industries) return;

  tabs.innerHTML = state.data.industries
    .map(
      (industry, idx) =>
        `<button class="industry-tab ${idx === state.activeIndustry ? "is-active" : ""}" data-index="${idx}">${industry.name}</button>`
    )
    .join("");

  tabs.addEventListener("click", (event) => {
    const target = event.target;
    if (!(target instanceof HTMLButtonElement)) return;
    const nextIndex = Number(target.dataset.index || 0);
    if (nextIndex === state.activeIndustry) return;

    state.activeIndustry = nextIndex;
    renderIndustryTabs();
    renderIndustryPanel();
  });

  renderIndustryPanel();
};

const renderPresence = () => {
  const grid = byId("presence-grid");
  if (!grid || !state.data?.presence) return;
  grid.innerHTML = state.data.presence
    .map(
      (item) => `
        <article class="presence-card">
          <h3>${item.city}</h3>
          <p>${item.detail}</p>
          <p><strong>${item.focus}</strong></p>
        </article>
      `
    )
    .join("");
};

const renderStories = () => {
  const grid = byId("story-grid");
  if (!grid || !state.data?.stories) return;
  grid.innerHTML = state.data.stories
    .map(
      (story) => `
        <article class="story-card">
          <h3>${story.title}</h3>
          <p>${story.description}</p>
          <div class="story-meta">${story.meta}</div>
        </article>
      `
    )
    .join("");
};

const renderAwards = () => {
  const grid = byId("awards-grid");
  if (!grid || !state.data?.awards) return;
  grid.innerHTML = state.data.awards
    .map(
      (item) => `
        <article class="award-card">
          <h3>${item.title}</h3>
          <p>${item.description}</p>
        </article>
      `
    )
    .join("");
};

const renderCareers = () => {
  const panel = byId("career-openings");
  if (!panel || !state.data?.openings) return;
  panel.innerHTML = `
    <h3>Current Openings</h3>
    <p>Be part of high-scale engineering and product teams building category-defining enterprise systems.</p>
    <div class="career-list">
      ${state.data.openings
        .map((opening) => `<article class="opening-item"><h4>${opening.role}</h4><p>${opening.mode}</p></article>`)
        .join("")}
    </div>
  `;
};

const renderContactPoints = () => {
  const wrap = byId("contact-points");
  if (!wrap || !state.data?.contactPoints) return;
  wrap.innerHTML = state.data.contactPoints
    .map((item) => `<article class="contact-point"><strong>${item.label}</strong><span>${item.value}</span></article>`)
    .join("");
};

const wireForm = () => {
  const form = byId("contact-form");
  const status = byId("form-status");
  if (!form || !status) return;

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    status.textContent = "Request submitted. Enterprise strategy team will contact you within 24 hours.";
    form.reset();
  });
};

const wireReveal = () => {
  const targets = Array.from(document.querySelectorAll("[data-reveal]"));
  if (!targets.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.14 }
  );

  targets.forEach((target) => observer.observe(target));
};

const init = async () => {
  try {
    const res = await fetch("startup-data.json", { cache: "no-store" });
    if (!res.ok) throw new Error("startup-data.json not found");
    state.data = await res.json();

    renderTicker();
    renderHeroMeta();
    renderCommandCenter();
    renderTrust();
    renderKpis();
    renderSolutions();
    renderBlueprint();
    renderIndustryTabs();
    renderPresence();
    renderStories();
    renderAwards();
    renderCareers();
    renderContactPoints();
    wireForm();
    wireReveal();
  } catch (error) {
    console.error(error);
  }
};

init();
