const current = window.location.pathname.split('/').pop() || 'startup.html';
document.querySelectorAll('.main-nav a').forEach((a) => {
  const href = a.getAttribute('href') || '';
  if (href === current) a.classList.add('is-active');
});

const form = document.getElementById('enterprise-form');
if (form && form.dataset.autohandle !== 'false') {
  const status = document.getElementById('form-status');
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (status) status.textContent = 'Request submitted. Enterprise team will contact you within 24 hours.';
    form.reset();
  });
}

const initScrollProgress = () => {
  const bar = document.createElement('div');
  bar.className = 'scroll-progress';
  document.body.appendChild(bar);

  const update = () => {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = docHeight > 0 ? Math.min(scrollTop / docHeight, 1) : 0;
    bar.style.width = `${ratio * 100}%`;
  };

  window.addEventListener('scroll', update, { passive: true });
  update();
};

const initFlyIn = () => {
  const targets = Array.from(document.querySelectorAll(
    '.page-hero .wrap, .section-head, .card, .location-card, .timeline-item, .quote, .data-table, .pricing-estimator, .advisor-box, .jobs-board, .branch-panel, .phase-card, .cta-band .container'
  ));
  if (!targets.length) return;

  const variants = ['fly-left', 'fly-right', 'fly-up'];
  targets.forEach((el, index) => {
    el.classList.add('fly-item', variants[index % variants.length]);
    el.style.setProperty('--fly-delay', `${(index % 6) * 70}ms`);
  });

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.14 });

  targets.forEach((el) => observer.observe(el));
};

const initCounters = () => {
  const counters = Array.from(document.querySelectorAll('.counter'));
  if (!counters.length) return;

  const animateCounter = (el) => {
    const value = Number(el.getAttribute('data-value') || '0');
    const suffix = el.getAttribute('data-suffix') || '';
    const decimals = Number(el.getAttribute('data-decimals') || '0');
    const duration = 1300;
    const start = performance.now();

    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const currentValue = value * eased;
      el.textContent = `${currentValue.toFixed(decimals)}${suffix}`;
      if (progress < 1) requestAnimationFrame(tick);
    };

    requestAnimationFrame(tick);
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      animateCounter(entry.target);
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.5 });

  counters.forEach((el) => observer.observe(el));
};

initScrollProgress();
initFlyIn();
initCounters();
