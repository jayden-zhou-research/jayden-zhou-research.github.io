(() => {
  const atmosphere = document.querySelector('.hero-atmosphere');
  const hero = atmosphere.parentElement;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');

  hero.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse' || motion.matches) return;
    const { left, top, width, height } = hero.getBoundingClientRect();
    atmosphere.style.setProperty('--beam-x', `${(event.clientX - left) / width * 100}%`);
    atmosphere.style.setProperty('--beam-y', `${(event.clientY - top) / height * 100}%`);
  }, { passive: true });

  document.querySelector('.research-shortcuts').addEventListener('click', event => {
    const shortcut = event.target.closest('[data-research-topic]');
    if (!shortcut || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    document.querySelector(`#tagFilter [data-tag="${shortcut.dataset.researchTopic}"]`)?.click();
  });
})();
