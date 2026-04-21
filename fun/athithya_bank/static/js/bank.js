// Athithya Bank portal client helpers
(function () {
  const marquee = document.querySelector('.marquee-content');
  if (!marquee) return;

  marquee.addEventListener('mouseenter', () => {
    marquee.style.animationPlayState = 'paused';
  });

  marquee.addEventListener('mouseleave', () => {
    marquee.style.animationPlayState = 'running';
  });
})();
