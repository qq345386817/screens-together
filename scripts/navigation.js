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

document.addEventListener('click', event => {
  const link = event.target?.closest?.('a.android-dl');
  if (!link || typeof navigator.sendBeacon !== 'function') return;
  const artifact = (link.getAttribute('href') || '').split('/').pop() || 'ScreensTogether-1.2.4.apk';
  const payload = JSON.stringify({
    artifact,
    locale: document.documentElement.lang || 'en',
    page: window.location.pathname
  });
  navigator.sendBeacon('https://screenstogether-api.luopeike.com/v1/apk-download', payload);
});
