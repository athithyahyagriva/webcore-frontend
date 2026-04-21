const header = document.querySelector('header');
console.log('JS LOADED');

const form = document.querySelector('form[aria-label="Contact form"]');
const statusEl = document.getElementById('form-status');
const nicheText = document.getElementById('hero-niche-text');
const heroCopy = document.querySelector('.hero-copy');
const graphicsLayer = document.getElementById('hero-graphics');
const siteLoader = document.getElementById('site-loader');
const loaderStartTime = Date.now();
const employeesContainer = document.getElementById('employees-container');
const pricingGrid = document.getElementById('pricing-grid');
const API_BASE = 'https://webcore-backend-lrgu.onrender.com';

const createEmployeeCard = (employee) => {
  const card = document.createElement('article');
  card.className = 'card about-profile-card';
  card.setAttribute('aria-label', `${employee.name} profile card`);

  const photo = document.createElement('img');
  photo.className = 'about-profile-photo';
  photo.src = employee.image;
  photo.alt = employee.imageAlt || `${employee.name} portrait`;
  photo.loading = 'lazy';

  const name = document.createElement('h3');
  name.className = 'about-profile-name';
  name.textContent = employee.name;

  const role = document.createElement('p');
  role.className = 'about-profile-role';
  role.textContent = employee.role;

  card.append(photo, name, role);

  if (employee.description) {
    const description = document.createElement('p');
    description.className = 'about-profile-desc';
    description.textContent = employee.description;
    card.appendChild(description);
  }

  if (Array.isArray(employee.socialLinks) && employee.socialLinks.length) {
    const socialLine = document.createElement('p');
    socialLine.className = 'about-profile-desc';

    employee.socialLinks.forEach((link, index) => {
      const socialAnchor = document.createElement('a');
      socialAnchor.href = link.url;
      socialAnchor.target = '_blank';
      socialAnchor.rel = 'noopener noreferrer';
      socialAnchor.textContent = link.label;
      socialLine.appendChild(socialAnchor);

      if (index < employee.socialLinks.length - 1) {
        socialLine.append(' • ');
      }
    });

    card.appendChild(socialLine);
  }

  return card;
};

const renderEmployees = async () => {
  if (!employeesContainer) {
    console.error('employees-container not found in DOM');
    return;
  }

  try {
    console.log('Fetching employees from API...');
    const response = await fetch(`${API_BASE}/employees`);
    if (!response.ok) throw new Error(`Failed to load employees from API (${response.status})`);

    const data = await response.json();
    console.log('Employees API response:', data);
    const employees = Array.isArray(data) ? data : data?.employees;
    employeesContainer.innerHTML = '';

    if (!Array.isArray(employees)) {
      throw new Error('API response is not an array');
    }

    console.log('Is array:', Array.isArray(employees), 'Count:', employees.length);

    if (employees.length === 0) {
      console.error('Could not render employee cards: API returned 0 employees');
      return;
    }

    employees.forEach((employee) => {
      employeesContainer.appendChild(createEmployeeCard(employee));
    });

    console.log(`Rendered ${employees.length} employee card(s).`);
  } catch (error) {
    console.error('Could not render employee cards:', error);
  }
};

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', renderEmployees);
} else {
  renderEmployees();
}

const createPlanCard = (plan) => {
  const card = document.createElement('article');
  const variant = plan.variant || 'basic';
  card.className = `pricing-card pricing-card-${variant}`;

  const title = document.createElement('h3');
  title.textContent = plan.title || 'Plan';

  const badge = document.createElement('span');
  badge.className = 'pricing-negotiable-badge';
  badge.textContent = 'Negotiable';

  const points = document.createElement('ul');
  points.className = 'pricing-points';
  (Array.isArray(plan.features) ? plan.features : []).forEach((feature) => {
    const item = document.createElement('li');
    item.textContent = feature;
    points.appendChild(item);
  });

  const price = document.createElement('p');
  price.className = 'pricing-range';
  price.textContent = plan.priceText || '';

  card.append(title, badge, points, price);

  if (plan.popular) {
    const wrapper = document.createElement('div');
    wrapper.className = 'pricing-card-wrap';
    const popularBadge = document.createElement('span');
    popularBadge.className = 'pricing-popular-badge';
    popularBadge.textContent = 'Most Popular';
    wrapper.append(popularBadge, card);
    return wrapper;
  }

  return card;
};

const renderPlans = async () => {
  if (!pricingGrid) return;

  try {
    const response = await fetch(`${API_BASE}/plans`);
    if (!response.ok) throw new Error(`Failed to load plans (${response.status})`);
    const plans = await response.json();
    if (!Array.isArray(plans)) throw new Error('Plans response is not an array');

    pricingGrid.innerHTML = '';
    plans.forEach((plan) => {
      pricingGrid.appendChild(createPlanCard(plan));
    });
  } catch (error) {
    console.error('Could not render plan cards:', error);
  }
};

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', renderPlans);
} else {
  renderPlans();
}

const ICONS = {
  briefcase: '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="10" y="22" width="44" height="30" rx="6"/><path d="M24 22v-6a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4v6"/><path d="M10 34h44"/></svg>',
  chart: '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M10 52h44"/><path d="M16 43l10-12 9 7 13-15"/><circle cx="16" cy="43" r="2"/><circle cx="26" cy="31" r="2"/><circle cx="35" cy="38" r="2"/><circle cx="48" cy="23" r="2"/></svg>',
  coins: '<svg viewBox="0 0 64 64" aria-hidden="true"><ellipse cx="24" cy="20" rx="10" ry="4"/><path d="M14 20v10c0 2.2 4.5 4 10 4s10-1.8 10-4V20"/><ellipse cx="42" cy="34" rx="10" ry="4"/><path d="M32 34v10c0 2.2 4.5 4 10 4s10-1.8 10-4V34"/></svg>',
  book: '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M12 16h20a8 8 0 0 1 8 8v28H20a8 8 0 0 0-8 8z"/><path d="M52 16H32a8 8 0 0 0-8 8v28h20a8 8 0 0 1 8 8z"/></svg>',
  cap: '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M8 28l24-10 24 10-24 10z"/><path d="M20 34v9c0 4 7 7 12 7s12-3 12-7v-9"/><path d="M56 30v14"/></svg>',
  pencil: '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M14 50l4-12L42 14l8 8-24 24z"/><path d="M38 18l8 8"/><path d="M14 50l10-2"/></svg>',
  camera: '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="10" y="18" width="44" height="30" rx="6"/><circle cx="32" cy="33" r="10"/><path d="M22 18l3-6h14l3 6"/></svg>',
  play: '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="10" y="14" width="44" height="36" rx="6"/><path d="M28 25l12 8-12 8z"/></svg>',
  sparkle: '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M32 10l4 12 12 4-12 4-4 12-4-12-12-4 12-4z"/><path d="M48 40l2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/></svg>',
  rocket: '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M40 14c6 6 8 14 4 20L30 48l-10-10 14-14c6-4 14-2 20 4z"/><path d="M20 38l-8 10 10-8"/><circle cx="38" cy="26" r="3"/></svg>',
  gear: '<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="8"/><path d="M32 12v8M32 44v8M12 32h8M44 32h8M18 18l6 6M40 40l6 6M46 18l-6 6M24 40l-6 6"/></svg>',
  palette: '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M32 10c12 0 22 8 22 18s-8 10-12 10h-4c-3 0-5 2-5 5 0 6-4 11-11 11-9 0-16-8-16-18S18 10 32 10z"/><circle cx="22" cy="24" r="2"/><circle cx="30" cy="20" r="2"/><circle cx="38" cy="22" r="2"/><circle cx="44" cy="28" r="2"/></svg>',
  brush: '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M44 12l8 8-24 24-10 2 2-10z"/><path d="M20 46c0 4-3 8-8 8 4-2 4-6 4-8s2-4 4-4 4 2 4 4z"/></svg>',
  heart: '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M32 52S12 39 12 24a10 10 0 0 1 18-6l2 3 2-3a10 10 0 0 1 18 6c0 15-20 28-20 28z"/></svg>',
  leaf: '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M50 14C30 14 14 30 14 50c20 0 36-16 36-36z"/><path d="M20 44c10-10 18-14 30-20"/></svg>',
  target: '<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="18"/><circle cx="32" cy="32" r="10"/><circle cx="32" cy="32" r="3"/><path d="M32 6v8M58 32h-8M32 58v-8M6 32h8"/></svg>',
  megaphone: '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M12 34h10l22 10V20L22 30H12z"/><path d="M22 30v14"/><path d="M18 44l4 10"/></svg>',
  clinic: '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="14" y="12" width="36" height="40" rx="6"/><path d="M32 20v16M24 28h16"/></svg>',
  pill: '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="14" y="22" width="36" height="20" rx="10"/><path d="M32 22v20"/></svg>',
  scale: '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M32 14v36M20 22h24M32 22l-8 14h16z"/><path d="M12 24l-6 10h12zM52 24l-6 10h12z"/><path d="M22 50h20"/></svg>',
  gavel: '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M20 18l10 10-6 6-10-10z"/><path d="M34 22l8 8"/><path d="M30 32l16 16"/><path d="M40 50h14"/></svg>',
  user: '<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="22" r="8"/><path d="M16 50c2-10 10-16 16-16s14 6 16 16"/></svg>',
  star: '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M32 10l6 14 16 2-12 10 4 16-14-8-14 8 4-16-12-10 16-2z"/></svg>',
  chat: '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M12 16h40v24H28l-10 8v-8H12z"/></svg>',
  globe: '<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="20"/><path d="M12 32h40M32 12c6 6 9 14 9 20s-3 14-9 20c-6-6-9-14-9-20s3-14 9-20"/></svg>',
  building: '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="16" y="12" width="32" height="40" rx="3"/><path d="M24 20h4M36 20h4M24 28h4M36 28h4M24 36h4M36 36h4M30 52V42h4v10"/></svg>',
  shield: '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M32 10l18 6v14c0 12-7 20-18 24-11-4-18-12-18-24V16z"/><path d="M24 32l6 6 10-12"/></svg>',
  cart: '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M10 14h6l4 24h28l6-18H20"/><circle cx="28" cy="48" r="3"/><circle cx="46" cy="48" r="3"/></svg>',
  tag: '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M14 30l18-18h18v18L32 48z"/><circle cx="42" cy="22" r="2"/></svg>',
  code: '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M24 20l-10 12 10 12M40 20l10 12-10 12M36 14l-8 36"/></svg>',
  cloud: '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M20 46h24a10 10 0 0 0 0-20 14 14 0 0 0-26-4 9 9 0 0 0 2 24z"/></svg>',
  crane: '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M12 52h18M18 52V16h26l8 8M34 24h18M42 24v16l-8 6"/></svg>',
  plane: '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M10 34l44-10-14 12 14 8-44-10z"/></svg>',
  map: '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M10 18l14-6 16 6 14-6v34l-14 6-16-6-14 6z"/><path d="M24 12v34M40 18v34"/></svg>',
  confetti: '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M16 18l4 4M28 14l2 6M40 16l6-2M50 26l4 4M14 34l6 2M26 44l-2 6M38 46l6 2M50 40l-2 6"/></svg>',
  ticket: '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M10 22h44v10a4 4 0 0 0 0 8v10H10V40a4 4 0 0 0 0-8z"/><path d="M30 22v28"/></svg>'
};

const nicheThemes = [
  { label: 'Businesses', color: '#1f3c88', glow: 'rgba(31, 60, 136, 0.36)', font: '"Syne", "Space Grotesk", sans-serif', weight: '700', spacing: '0.018em', icons: ['briefcase', 'chart', 'coins', 'target', 'megaphone'] },
  { label: 'Schools', color: '#8a4f14', glow: 'rgba(138, 79, 20, 0.35)', font: '"Playfair Display", "Fraunces", serif', weight: '700', spacing: '0.01em', icons: ['book', 'cap', 'pencil', 'star', 'chat'] },
  { label: 'Clinics', color: '#b42349', glow: 'rgba(180, 35, 73, 0.33)', font: '"Manrope", "Space Grotesk", sans-serif', weight: '800', spacing: '0.006em', icons: ['clinic', 'pill', 'heart', 'shield', 'chart'] },
  { label: 'Law Firms', color: '#1c2434', glow: 'rgba(28, 36, 52, 0.34)', font: '"Cormorant Garamond", "Fraunces", serif', weight: '700', spacing: '0.016em', icons: ['scale', 'gavel', 'building', 'shield', 'book'] },
  { label: 'Real Estate', color: '#245f7a', glow: 'rgba(36, 95, 122, 0.34)', font: '"Sora", "Space Grotesk", sans-serif', weight: '700', spacing: '0.01em', icons: ['building', 'chart', 'map', 'target', 'briefcase'] },
  { label: 'Restaurants', color: '#9a3412', glow: 'rgba(154, 52, 18, 0.34)', font: '"Playfair Display", "Fraunces", serif', weight: '700', spacing: '0.012em', icons: ['star', 'chat', 'target', 'tag', 'coins'] },
  { label: 'Gyms', color: '#0f4d40', glow: 'rgba(15, 77, 64, 0.35)', font: '"Manrope", "Space Grotesk", sans-serif', weight: '800', spacing: '0.008em', icons: ['target', 'chart', 'sparkle', 'star', 'megaphone'] },
  { label: 'Coaches', color: '#93460d', glow: 'rgba(147, 70, 13, 0.34)', font: '"Fraunces", serif', weight: '700', spacing: '0.015em', icons: ['target', 'megaphone', 'chart', 'star', 'chat'] },
  { label: 'Startups', color: '#0d6b53', glow: 'rgba(13, 107, 83, 0.33)', font: '"JetBrains Mono", monospace', weight: '600', spacing: '0.004em', icons: ['rocket', 'gear', 'code', 'cloud', 'chart'] },
  { label: 'E-commerce Brands', color: '#1e40af', glow: 'rgba(30, 64, 175, 0.34)', font: '"Sora", "Space Grotesk", sans-serif', weight: '700', spacing: '0.008em', icons: ['cart', 'tag', 'coins', 'chart', 'chat'] },
  { label: 'Creators', color: '#7e22ce', glow: 'rgba(126, 34, 206, 0.34)', font: '"Syne", "Space Grotesk", sans-serif', weight: '700', spacing: '0.018em', icons: ['camera', 'play', 'sparkle', 'star', 'brush'] },
  { label: 'Artists', color: '#9d174d', glow: 'rgba(157, 23, 77, 0.35)', font: '"Cormorant Garamond", "Fraunces", serif', weight: '700', spacing: '0.02em', icons: ['palette', 'brush', 'sparkle', 'star', 'camera'] },
  { label: 'Nonprofits', color: '#0f766e', glow: 'rgba(15, 118, 110, 0.35)', font: '"Manrope", "Space Grotesk", sans-serif', weight: '700', spacing: '0.01em', icons: ['heart', 'leaf', 'globe', 'chat', 'star'] },
  { label: 'Finance Firms', color: '#334155', glow: 'rgba(51, 65, 85, 0.34)', font: '"Sora", "Space Grotesk", sans-serif', weight: '700', spacing: '0.01em', icons: ['coins', 'chart', 'briefcase', 'shield', 'building'] },
  { label: 'SaaS Products', color: '#2563eb', glow: 'rgba(37, 99, 235, 0.34)', font: '"JetBrains Mono", monospace', weight: '600', spacing: '0.004em', icons: ['code', 'cloud', 'rocket', 'gear', 'shield'] },
  { label: 'Construction Teams', color: '#7c2d12', glow: 'rgba(124, 45, 18, 0.35)', font: '"Fraunces", serif', weight: '700', spacing: '0.016em', icons: ['crane', 'building', 'shield', 'target', 'chart'] },
  { label: 'Travel Brands', color: '#0f4f75', glow: 'rgba(15, 79, 117, 0.34)', font: '"Playfair Display", "Fraunces", serif', weight: '700', spacing: '0.012em', icons: ['plane', 'map', 'globe', 'sparkle', 'star'] },
  { label: 'Event Companies', color: '#6d28d9', glow: 'rgba(109, 40, 217, 0.34)', font: '"Syne", "Space Grotesk", sans-serif', weight: '700', spacing: '0.016em', icons: ['ticket', 'confetti', 'star', 'megaphone', 'camera'] },
  { label: 'Personal Brands', color: '#831843', glow: 'rgba(131, 24, 67, 0.34)', font: '"Cormorant Garamond", "Fraunces", serif', weight: '700', spacing: '0.02em', icons: ['user', 'star', 'sparkle', 'chat', 'tag'] },
  { label: 'Enterprises', color: '#1f2937', glow: 'rgba(31, 41, 55, 0.34)', font: '"Manrope", "Space Grotesk", sans-serif', weight: '800', spacing: '0.008em', icons: ['building', 'shield', 'chart', 'globe', 'briefcase'] },
  { label: 'LITERALLY ANYTHING', color: '#111111', glow: 'rgba(17, 17, 17, 0.35)', font: '"Manrope", "Space Grotesk", sans-serif', weight: '800', spacing: '0.045em', icons: [], noAnimation: true, assertive: true }
];

const glyphSlots = [
  { x: 16, y: 24, dx: -34, dy: -24 },
  { x: 30, y: 17, dx: -22, dy: -34 },
  { x: 44, y: 20, dx: -14, dy: -30 },
  { x: 58, y: 17, dx: 12, dy: -34 },
  { x: 72, y: 23, dx: 26, dy: -20 },
  { x: 20, y: 42, dx: -38, dy: 14 },
  { x: 40, y: 47, dx: -12, dy: 18 },
  { x: 60, y: 47, dx: 12, dy: 20 },
  { x: 80, y: 42, dx: 34, dy: 14 }
];

let nicheIndex = 0;
let rotationStep = 3;
const assertiveTheme = nicheThemes.find((theme) => theme.assertive);
const regularThemes = nicheThemes.filter((theme) => !theme.assertive);

const rand = (min, max) => Math.random() * (max - min) + min;

const renderGraphics = (theme) => {
  if (!graphicsLayer) return;
  graphicsLayer.innerHTML = '';

  for (let i = 0; i < glyphSlots.length; i += 1) {
    const slot = glyphSlots[i];
    const type = theme.icons[i % theme.icons.length];
    const glyph = document.createElement('span');
    glyph.className = 'niche-glyph';
    glyph.innerHTML = ICONS[type] || ICONS.sparkle;
    glyph.style.color = theme.color;
    glyph.style.setProperty('--x', `${slot.x + rand(-2.2, 2.2)}%`);
    glyph.style.setProperty('--y', `${slot.y + rand(-1.8, 1.8)}%`);
    glyph.style.setProperty('--dx', `${slot.dx + rand(-14, 14)}px`);
    glyph.style.setProperty('--dy', `${slot.dy + rand(-14, 14)}px`);
    glyph.style.setProperty('--rot', `${rand(-18, 18)}deg`);
    glyph.style.setProperty('--size', `${rand(38, 64).toFixed(0)}px`);
    glyph.style.setProperty('--dur', `${rand(1.9, 2.8).toFixed(2)}s`);
    glyph.style.setProperty('--delay', `${(i * 0.045).toFixed(2)}s`);
    graphicsLayer.appendChild(glyph);
  }
};

const applyTheme = (theme) => {
  if (!nicheText || !heroCopy) return;
  nicheText.textContent = theme.label;
  nicheText.style.color = theme.color;
  nicheText.style.fontFamily = theme.font;
  nicheText.style.fontWeight = theme.weight;
  nicheText.style.letterSpacing = theme.spacing;
  nicheText.style.textDecorationColor = theme.color;
  nicheText.style.textShadow = theme.assertive
    ? 'none'
    : `0 0 30px ${theme.glow}, 0 7px 24px rgba(12, 16, 32, 0.12)`;
  nicheText.classList.toggle('no-anim', Boolean(theme.noAnimation));
  nicheText.classList.toggle('is-assertive', Boolean(theme.assertive));
  heroCopy.style.setProperty('--niche-accent', theme.color);
  heroCopy.style.setProperty('--niche-glow', theme.glow);

  if (theme.noAnimation) {
    if (graphicsLayer) graphicsLayer.innerHTML = '';
  } else {
    renderGraphics(theme);
  }
};

const nextNiche = () => {
  if (!nicheText) return;
  rotationStep += 1;
  const showAssertive = rotationStep % 4 === 0;
  const nextTheme = showAssertive && assertiveTheme
    ? assertiveTheme
    : regularThemes[(nicheIndex + 1) % regularThemes.length];

  if (nextTheme.noAnimation) {
    nicheText.classList.remove('is-leaving', 'is-entering');
    applyTheme(nextTheme);
    return;
  }

  nicheText.classList.remove('no-anim');
  nicheText.classList.remove('is-entering');
  nicheText.classList.add('is-leaving');

  window.setTimeout(() => {
    nicheIndex = (nicheIndex + 1) % regularThemes.length;
    const theme = regularThemes[nicheIndex];
    nicheText.classList.remove('is-leaving');
    applyTheme(theme);
    nicheText.classList.add('is-entering');
    window.setTimeout(() => nicheText.classList.remove('is-entering'), 360);
  }, 220);
};

if (nicheText && nicheThemes.length) {
  applyTheme(regularThemes[0] || nicheThemes[0]);
  window.setInterval(nextNiche, 1850);
}

const revealTargets = document.querySelectorAll('[data-reveal]');
if (revealTargets.length) {
  const staggerGroups = [
    '.why-list li',
    '.build-option-card',
    '.footer-grid > div'
  ];

  staggerGroups.forEach((selector) => {
    const items = document.querySelectorAll(selector);
    items.forEach((el, idx) => {
      el.setAttribute('data-reveal', '');
      el.style.setProperty('--reveal-delay', `${Math.min(idx * 0.07, 0.42)}s`);
    });
  });

  const sectionHeads = document.querySelectorAll('.section-head');
  sectionHeads.forEach((head) => {
    const titleBlock = head.querySelector(':scope > div');
    const sideText = head.querySelector(':scope > p');
    if (titleBlock) titleBlock.setAttribute('data-reveal', '');
    if (sideText) sideText.setAttribute('data-reveal', '');
  });

  const allRevealTargets = document.querySelectorAll('[data-reveal]');

  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );

  allRevealTargets.forEach((el) => revealObserver.observe(el));
}

const onScroll = () => {
  if (!header) return;
  header.classList.toggle('is-scrolled', window.scrollY > 12);
};

window.addEventListener('scroll', onScroll, { passive: true });

const smoothLinks = document.querySelectorAll('a[href^="#"]');

smoothLinks.forEach((link) => {
  link.addEventListener('click', (event) => {
    const targetId = link.getAttribute('href');
    if (!targetId || targetId.length < 2) return;
    const target = document.querySelector(targetId);
    if (!target) return;
    event.preventDefault();
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
});

const navPanelToggle = document.getElementById('nav-panel-toggle');
const navPanel = document.getElementById('nav-panel');
const topMenu = document.querySelector('.menu');

if (navPanelToggle && navPanel && topMenu) {
  navPanel.innerHTML = Array.from(topMenu.querySelectorAll('a'))
    .map((link) => `<a href="${link.getAttribute('href') || '#'}">${link.textContent?.trim() || ''}</a>`)
    .join('');

  const closeTopNavPanel = () => {
    navPanel.classList.remove('is-open');
    navPanelToggle.setAttribute('aria-expanded', 'false');
  };

  navPanelToggle.addEventListener('click', (event) => {
    event.stopPropagation();
    const isOpen = navPanel.classList.toggle('is-open');
    navPanelToggle.setAttribute('aria-expanded', String(isOpen));
  });

  navPanel.addEventListener('click', (event) => {
    const target = event.target;
    if (target instanceof HTMLAnchorElement) {
      closeTopNavPanel();
    }
  });

  document.addEventListener('click', (event) => {
    const target = event.target;
    if (!(target instanceof Node)) return;
    if (!navPanel.contains(target) && !navPanelToggle.contains(target)) {
      closeTopNavPanel();
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeTopNavPanel();
  });
}

if (form && statusEl) {
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    statusEl.textContent = 'Thanks! I will reply soon.';
    statusEl.style.marginTop = '12px';
    form.reset();
  });
}

const orbitCards = document.querySelectorAll('.orbit-seat .orbit-card');

if (orbitCards.length) {
  const setRevealSide = (card) => {
    const rect = card.getBoundingClientRect();
    const cardCenterX = rect.left + (rect.width / 2);
    const viewportCenterX = window.innerWidth / 2;
    const isRightHalf = cardCenterX >= viewportCenterX;

    card.classList.toggle('reveal-right', isRightHalf);
    card.classList.toggle('reveal-left', !isRightHalf);
  };

  orbitCards.forEach((card) => {
    card.addEventListener('mouseenter', () => setRevealSide(card));
    card.addEventListener('focus', () => setRevealSide(card));
  });
}





const contactOptionCard = document.querySelector('.build-option-contact[data-card-link]');
const pricingContactCta = document.getElementById('pricing-contact-cta');

if (contactOptionCard) {
  const openContactCardLink = () => {
    const link = contactOptionCard.getAttribute('data-card-link');
    if (!link) return;
    window.location.href = link;
  };

  contactOptionCard.addEventListener('click', (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    if (target.closest('.contact-channel-btn')) return;
    openContactCardLink();
  });

  contactOptionCard.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    openContactCardLink();
  });
}

if (pricingContactCta && contactOptionCard) {
  pricingContactCta.addEventListener('click', (event) => {
    event.preventDefault();
    const contactSection = document.getElementById('contact');
    if (contactSection) {
      const targetTop = contactSection.getBoundingClientRect().top + window.scrollY - 48;
      window.scrollTo({ top: targetTop, behavior: 'smooth' });
    }

    window.setTimeout(() => {
      contactOptionCard.classList.remove('is-highlighted');
      void contactOptionCard.offsetWidth;
      contactOptionCard.classList.add('is-highlighted');
    }, 420);
  });

  contactOptionCard.addEventListener('animationend', () => {
    contactOptionCard.classList.remove('is-highlighted');
  });
}

const requestOptionTrigger = document.getElementById('request-option-trigger');
const requestSection = document.getElementById('request-website');
const requestShell = document.querySelector('.request-shell');
const requestToggle = document.getElementById('request-toggle');

if (requestOptionTrigger && requestSection && requestShell && requestToggle) {
  let isOpen = false;
  let isPinnedOpen = false;

  const syncRequestState = () => {
    requestShell.classList.toggle('is-open', isOpen);
    requestOptionTrigger.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    requestToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
  };

  const openAndScrollToRequest = () => {
    isPinnedOpen = true;
    isOpen = true;
    syncRequestState();
    const targetTop = requestSection.getBoundingClientRect().top + window.scrollY - 48;
    window.scrollTo({ top: targetTop, behavior: 'smooth' });
  };

  requestOptionTrigger.addEventListener('click', openAndScrollToRequest);

  requestOptionTrigger.addEventListener('mouseenter', () => {
    if (isPinnedOpen) return;
    isOpen = true;
    syncRequestState();
  });

  requestOptionTrigger.addEventListener('mouseleave', () => {
    if (isPinnedOpen) return;
    isOpen = false;
    syncRequestState();
  });

  requestToggle.addEventListener('mouseenter', () => {
    isOpen = true;
    syncRequestState();
  });

  requestShell.addEventListener('mouseleave', () => {
    if (isPinnedOpen) return;
    isOpen = false;
    syncRequestState();
  });

  requestToggle.addEventListener('click', () => {
    if (isPinnedOpen) {
      isPinnedOpen = false;
      isOpen = false;
    } else {
      isPinnedOpen = true;
      isOpen = true;
    }
    syncRequestState();
  });

  syncRequestState();
}

const requestForm = document.querySelector('.request-form');
const requestFeedback = document.getElementById('request-feedback');
const submitOverlay = document.getElementById('submit-overlay');
const contactPreferenceBoxes = document.querySelectorAll('input[name="contact_preferences"]');
const contactDetailFields = document.querySelectorAll('.contact-detail-field');
const planRadios = document.querySelectorAll('input[name="selected_plan"]');
const planPanels = document.querySelectorAll('.plan-option-panel');

const REQUEST_STORAGE_KEY = 'webcoreWebsiteRequests';

const getStoredRequests = () => {
  try {
    const raw = localStorage.getItem(REQUEST_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    return [];
  }
};

const saveStoredRequests = (requests) => {
  localStorage.setItem(REQUEST_STORAGE_KEY, JSON.stringify(requests));
};

const syncContactDetailFields = () => {
  if (!contactPreferenceBoxes.length || !contactDetailFields.length) return;

  const selectedChannels = new Set(
    Array.from(contactPreferenceBoxes)
      .filter((checkbox) => checkbox.checked)
      .map((checkbox) => checkbox.value),
  );

  contactDetailFields.forEach((field) => {
    const channel = field.getAttribute('data-channel');
    const input = field.querySelector('input');
    const isSelected = channel ? selectedChannels.has(channel) : false;

    field.classList.toggle('is-hidden', !isSelected);
    if (input) {
      input.required = isSelected;
      if (!isSelected) input.value = '';
    }
  });
};

contactPreferenceBoxes.forEach((checkbox) => {
  checkbox.addEventListener('change', syncContactDetailFields);
});

syncContactDetailFields();

const syncPlanPanels = () => {
  if (!planRadios.length || !planPanels.length) return;

  const selectedPlanRadio = Array.from(planRadios).find((radio) => radio.checked);
  const selectedPlan = selectedPlanRadio ? selectedPlanRadio.value : 'BASIC';

  planPanels.forEach((panel) => {
    const panelPlan = panel.getAttribute('data-plan-panel');
    panel.classList.toggle('is-hidden', panelPlan !== selectedPlan);
  });
};

planRadios.forEach((radio) => {
  radio.addEventListener('change', syncPlanPanels);
});

syncPlanPanels();

if (requestForm) {
  requestForm.addEventListener('submit', (event) => {
    event.preventDefault();

    const formData = new FormData(requestForm);
    const payload = {};
    for (const key of formData.keys()) {
      const values = formData.getAll(key);
      payload[key] = values.length > 1 ? values : values[0];
    }
    payload.submitted_at = new Date().toLocaleString();

    const allRequests = getStoredRequests();
    allRequests.push(payload);
    saveStoredRequests(allRequests);

    if (submitOverlay) {
      submitOverlay.classList.add('is-active');
      submitOverlay.classList.remove('is-success');
      submitOverlay.setAttribute('aria-hidden', 'false');
    }

    if (requestFeedback) {
      requestFeedback.textContent = '';
      requestFeedback.classList.remove('is-error');
    }

    window.setTimeout(() => {
      if (submitOverlay) submitOverlay.classList.add('is-success');
    }, 900);

    window.setTimeout(() => {
      if (submitOverlay) {
        submitOverlay.classList.remove('is-active', 'is-success');
        submitOverlay.setAttribute('aria-hidden', 'true');
      }
      if (requestFeedback) {
        requestFeedback.textContent = 'Request submitted successfully. We will contact you soon.';
        requestFeedback.classList.add('is-success');
      }
      requestForm.reset();
      syncContactDetailFields();
      syncPlanPanels();
    }, 2600);
  });
}

const hideSiteLoader = () => {
  if (!siteLoader || siteLoader.dataset.closed === 'true') return;
  siteLoader.dataset.closed = 'true';
  siteLoader.classList.add('is-hidden');
  document.body.classList.remove('is-loading');

  window.setTimeout(() => {
    siteLoader.remove();
  }, 700);
};

if (siteLoader) {
  const minLoaderDuration = 2600;

  window.addEventListener('load', () => {
    const elapsed = Date.now() - loaderStartTime;
    const waitTime = Math.max(0, minLoaderDuration - elapsed);
    window.setTimeout(hideSiteLoader, waitTime);
  });

  window.setTimeout(hideSiteLoader, 6500);
}
