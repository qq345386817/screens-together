document.querySelectorAll('[data-language-switch]').forEach(select => {
  select.addEventListener('change', () => {
    const destination = new URL(select.value, window.location.href);
    if (destination.origin === window.location.origin) window.location.assign(destination.href);
  });
});

const topbar = document.querySelector('.topbar');
if (topbar) {
  let ticking = false;
  const syncHeader = () => {
    ticking = false;
    topbar.toggleAttribute('data-scrolled', window.scrollY > 24);
  };
  syncHeader();
  window.addEventListener('scroll', () => {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(syncHeader);
    }
  }, { passive: true });
}
