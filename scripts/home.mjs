import { find, attr, insert, route, escape, setAttr, walk, read, text } from './site.mjs';

const e = escape;
const store = 'https://apps.apple.com/app/id6673916351';
const cppMap = {
  'text-sign': { ppid: 'fa23215e-1e91-4897-81dc-dedc583e997d', slug: 'marquee' },
  'video-wall': { ppid: 'c364cd38-bd40-40ca-9f38-796fdd2067b8', slug: 'exhibition' },
  'mac': { ppid: '1a4bde9f-4032-4c21-a7b8-c76140e4208f', slug: 'multiscreen' }
};
const platformCppList = [
  { id: 'signage', ppid: '658dc4e2-7815-4766-923c-df938e065c6b', slug: 'signage' },
  { id: 'calibration', ppid: '4c2db724-749b-45a1-ab71-8276d5feaff7', slug: 'calibration' },
  { id: 'presentation', ppid: '9931f7d3-5bd9-4f00-867e-383e6dae93d7', slug: 'presentation' }
];
const captures = JSON.parse(read('images/mac-screenshots.json'));
const action = (label, slot = 'home', lang = 'en') => `<a class="button primary" href="${store}?ct=web_${encodeURIComponent(lang)}_${encodeURIComponent(slot)}&mt=8"><img class="store-icon" src="/images/app-store-icon.svg" width="22" height="22" alt="">${e(label)}</a>`;
export const ANDROID_APK_URL = 'https://dl.screens-together.luopeike.com/ScreensTogether-1.2.5.apk';
export const androidAction = (label, extraClass = '') => `<a class="button android-dl${extraClass}" href="${ANDROID_APK_URL}"><svg class="store-icon" viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M17.6 9.48l1.84-3.18c.16-.31.04-.69-.26-.85a.637.637 0 0 0-.83.22l-1.88 3.24a11.463 11.463 0 0 0-8.94 0L5.65 5.67a.643.643 0 0 0-.87-.2c-.28.18-.37.54-.22.83L6.4 9.48A10.78 10.78 0 0 0 1 18h22a10.78 10.78 0 0 0-5.4-8.52zM7 15.25a1.25 1.25 0 1 1 0-2.5 1.25 1.25 0 0 1 0 2.5zm10 0a1.25 1.25 0 1 1 0-2.5 1.25 1.25 0 0 1 0 2.5z"/></svg>${e(label)}</a>`;

const BENEFIT_ICONS = [
  '<span class="benefit-icon" aria-hidden="true"><svg viewBox="0 0 20 20" fill="none"><rect x="2.5" y="4" width="15" height="12" rx="2.5" stroke="currentColor" stroke-width="1.6"/><path d="M6 10h8M11.5 7.5 14 10l-2.5 2.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg></span>',
  '<span class="benefit-icon" aria-hidden="true"><svg viewBox="0 0 20 20" fill="none"><path d="M4.2 8.4a8.2 8.2 0 0 1 11.6 0M6.8 11a4.6 4.6 0 0 1 6.4 0" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><circle cx="10" cy="14" r="1.5" fill="currentColor"/></svg></span>',
  '<span class="benefit-icon" aria-hidden="true"><svg viewBox="0 0 20 20" fill="none"><rect x="2.5" y="4.5" width="4.8" height="11" rx="1.4" stroke="currentColor" stroke-width="1.5"/><rect x="9" y="6.5" width="8.5" height="9" rx="1.5" stroke="currentColor" stroke-width="1.5"/></svg></span>'
];

const STEP_SVGS = [
  `<svg class="step-svg" viewBox="0 0 148 56" fill="none" aria-hidden="true"><rect x="2" y="6" width="66" height="44" rx="9" fill="#f2f9fa" stroke="#c9d9dc"/><text x="14" y="34" fill="#087f8c" font-size="14" font-weight="800" font-family="system-ui, sans-serif">Aa</text><rect x="36" y="23" width="24" height="4.5" rx="2" fill="#087f8c" fill-opacity="0.35"/><rect x="36" y="31" width="16" height="4" rx="2" fill="#087f8c" fill-opacity="0.18"/><rect x="78" y="6" width="66" height="44" rx="9" fill="#0b222d"/><polygon points="106,20 106,36 120,28" fill="#ffc75a"/></svg>`,
  `<svg class="step-svg" viewBox="0 0 148 56" fill="none" aria-hidden="true"><rect x="6" y="8" width="26" height="40" rx="5" fill="#f2f9fa" stroke="#087f8c" stroke-width="1.5"/><rect x="46" y="14" width="56" height="34" rx="6" fill="#27d3c6" fill-opacity="0.16" stroke="#087f8c" stroke-width="1.5"/><rect x="116" y="10" width="26" height="38" rx="5" fill="#f2f9fa" stroke="#087f8c" stroke-width="1.5"/><path d="M32 28h14M102 28h14" stroke="#087f8c" stroke-width="1.5" stroke-dasharray="3 3"/><circle cx="19" cy="28" r="3" fill="#27d3c6"/><circle cx="74" cy="31" r="3.5" fill="#087f8c"/><circle cx="129" cy="29" r="3" fill="#ffc75a"/></svg>`,
  `<svg class="step-svg" viewBox="0 0 148 56" fill="none" aria-hidden="true"><rect x="6" y="8" width="38" height="28" rx="5" fill="#087f8c" fill-opacity="0.16" stroke="#087f8c" stroke-width="1.4"/><rect x="55" y="8" width="38" height="28" rx="5" fill="#27d3c6" fill-opacity="0.22" stroke="#087f8c" stroke-width="1.4"/><rect x="104" y="8" width="38" height="28" rx="5" fill="#ffc75a" fill-opacity="0.28" stroke="#087f8c" stroke-width="1.4"/><rect x="6" y="44" width="136" height="4" rx="2" fill="#d9e7ea"/><rect x="6" y="44" width="90" height="4" rx="2" fill="#087f8c"/><circle cx="96" cy="46" r="4.5" fill="#ffc75a" stroke="#0b222d" stroke-width="1.4"/></svg>`
];

const CASE_SVGS = [
  `<div class="case-visual" aria-hidden="true"><svg class="case-svg" viewBox="0 0 132 48" fill="none"><rect x="4" y="4" width="26" height="40" rx="5" fill="#07171f" stroke="#27d3c6" stroke-width="1.4"/><rect x="38" y="10" width="90" height="34" rx="6" fill="#07171f" stroke="#27d3c6" stroke-width="1.4"/><path d="M10 25h14M46 25h74" stroke="#27d3c6" stroke-width="3.5" stroke-linecap="round"/><path d="M52 33h44" stroke="#ffc75a" stroke-opacity="0.7" stroke-width="2" stroke-linecap="round"/></svg></div>`,
  `<div class="case-visual" aria-hidden="true"><svg class="case-svg" viewBox="0 0 132 48" fill="none"><rect x="4" y="8" width="36" height="32" rx="5" fill="#07171f" stroke="#087f8c" stroke-width="1.4"/><rect x="48" y="8" width="36" height="32" rx="5" fill="#07171f" stroke="#087f8c" stroke-width="1.4"/><rect x="92" y="8" width="36" height="32" rx="5" fill="#07171f" stroke="#087f8c" stroke-width="1.4"/><circle cx="76" cy="18" r="6" fill="#ffc75a"/><path d="M6 31c18-6 36-4 58 0s38 4 62-2v9H6v-7Z" fill="#27d3c6" fill-opacity="0.5"/></svg></div>`,
  `<div class="case-visual" aria-hidden="true"><svg class="case-svg" viewBox="0 0 132 48" fill="none"><rect x="4" y="6" width="52" height="36" rx="6" fill="#ffffff" stroke="#b8cdd2" stroke-width="1.4"/><rect x="10" y="14" width="14" height="20" rx="2" fill="#087f8c" fill-opacity="0.2"/><rect x="28" y="14" width="22" height="8" rx="2" fill="#087f8c" fill-opacity="0.28"/><rect x="28" y="25" width="22" height="9" rx="2" fill="#ffc75a" fill-opacity="0.5"/><rect x="64" y="8" width="28" height="32" rx="5" fill="#07171f" stroke="#27d3c6" stroke-width="1.4"/><rect x="98" y="8" width="28" height="32" rx="5" fill="#07171f" stroke="#27d3c6" stroke-width="1.4"/></svg></div>`
];

const PLATFORM_SVGS = [
  `<span class="platform-icon" aria-hidden="true"><svg class="platform-svg" viewBox="0 0 32 32" fill="none"><rect x="3" y="6" width="10" height="20" rx="2.5" stroke="currentColor" stroke-width="1.7"/><rect x="16" y="10" width="13" height="16" rx="2.5" stroke="currentColor" stroke-width="1.7"/><circle cx="8" cy="22.5" r="1" fill="currentColor"/></svg></span>`,
  `<span class="platform-icon" aria-hidden="true"><svg class="platform-svg" viewBox="0 0 32 32" fill="none"><rect x="4" y="6" width="24" height="16" rx="2.8" stroke="currentColor" stroke-width="1.7"/><path d="M11 26h10M16 22v4" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><rect x="7.5" y="9.5" width="7" height="9" rx="1.4" fill="currentColor" fill-opacity="0.18"/><rect x="17" y="9.5" width="7.5" height="9" rx="1.4" fill="#27d3c6" fill-opacity="0.5"/></svg></span>`,
  `<span class="platform-icon" aria-hidden="true"><svg class="platform-svg" viewBox="0 0 32 32" fill="none"><rect x="3" y="6" width="26" height="16" rx="2.8" stroke="currentColor" stroke-width="1.7"/><rect x="10" y="25" width="12" height="2.8" rx="1.4" fill="currentColor" fill-opacity="0.35"/><path d="M13.5 11.5 19.5 14l-6 2.5v-5Z" fill="currentColor"/></svg></span>`
];

const STYLE_KEYS = ['classic', 'neon', 'rainbow', 'led', 'pulse'];

export function renderHome(doc, locale, words, home, guide) {
  const main = find(doc, 'main');
  const header = find(main, 'header');
  const footer = find(main, 'footer');
  const lead = home.intro;
  const help = route(locale, 'help.html');
  const imageLocale = locale === 'en-US' ? 'en' : locale;
  const capture = captures[imageLocale];
  const demo = home.demo;
  const roleBadges = home.roleBadges || ['', '', ''];
  const macCallouts = home.macCallouts || [];

  setAttr(main, 'class', 'page landing');
  main.childNodes = [header, footer];
  const presets = demo.presets || [demo.defaultMessage];
  insert(main, `
    <svg class="liquid-glass-defs" aria-hidden="true" width="0" height="0" focusable="false">
      <defs>
        <filter id="st-liquid-glass" x="-12%" y="-12%" width="124%" height="124%" color-interpolation-filters="sRGB">
          <feImage result="map" preserveAspectRatio="none" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Cdefs%3E%3ClinearGradient id='rg' x1='0' y1='0' x2='1' y2='0'%3E%3Cstop offset='0%25' stop-color='%23ff8080'/%3E%3Cstop offset='12%25' stop-color='%23808080'/%3E%3Cstop offset='88%25' stop-color='%23808080'/%3E%3Cstop offset='100%25' stop-color='%23008080'/%3E%3C/linearGradient%3E%3ClinearGradient id='gg' x1='0' y1='0' x2='0' y2='1'%3E%3Cstop offset='0%25' stop-color='%2380ff80'/%3E%3Cstop offset='18%25' stop-color='%23808080'/%3E%3Cstop offset='82%25' stop-color='%23808080'/%3E%3Cstop offset='100%25' stop-color='%23800080'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='100' height='100' rx='36' fill='%23808080'/%3E%3Crect width='100' height='100' rx='36' fill='url(%23rg)' opacity='0.9'/%3E%3Crect width='100' height='100' rx='36' fill='url(%23gg)' style='mix-blend-mode:screen' opacity='0.55'/%3E%3C/svg%3E"/>
          <feDisplacementMap in="SourceGraphic" in2="map" scale="10" xChannelSelector="R" yChannelSelector="G"/>
        </filter>
      </defs>
    </svg>
    <div class="scroll-progress" aria-hidden="true"><span></span></div>
    <div class="ambient-backdrop" aria-hidden="true">
      <div class="ambient-glow ambient-glow--teal"></div>
      <div class="ambient-glow ambient-glow--warm"></div>
    </div>

    <section class="hero" id="main-content" tabindex="-1" aria-labelledby="product-title">
      <div class="hero-grid">
        <div class="hero-copy">
          <p class="eyebrow hero-eyebrow">${e(home.platformBadge || 'iPhone · iPad · Mac · Apple TV')}</p>
          <h1 id="product-title">Screens Together</h1>
          <p class="tagline">${e(home.tagline)}<span class="tagline-wave" aria-hidden="true"><i></i></span></p>
          <p class="lead">${e(lead)}</p>
          <div class="actions">${action(words.storeLabel, 'hero', imageLocale)}${androidAction(words.androidLabel)}<a class="button secondary" href="#live-demo">${e(home.tryDemo || home.setup)}<span aria-hidden="true"> ↓</span></a></div>
          <ul class="benefits">${home.facts.map((item, idx) => `<li>${BENEFIT_ICONS[idx] || ''}<span>${e(item)}</span></li>`).join('')}</ul>
        </div>
        <figure class="hero-stage">
          <div class="hero-frame">
            <img class="hero-art" src="/images/shared-canvas.jpg" width="1536" height="1024" fetchpriority="high" alt="">
            <div class="hero-slice-hud" aria-hidden="true">
              <span class="slice-pill">${e(demo.screens[0] || '01 · Host')}</span>
              <span class="slice-pill slice-pill--wide">${e(demo.screens[1] || '02 · Landscape')}</span>
              <span class="slice-pill">${e(demo.screens[2] || '03 · Display')}</span>
            </div>
          </div>
          <figcaption class="image-note">${e(home.illustration)}</figcaption>
        </figure>
      </div>
    </section>

    <section class="section band band--studio" id="live-demo" aria-labelledby="demo-title" data-demo-root="">
      <div class="section-heading section-heading--centered" data-reveal="">
        <p class="eyebrow">${e(demo.eyebrow)}</p>
        <h2 id="demo-title">${e(demo.title)}</h2>
        <p class="section-intro">${e(demo.subtitle)}</p>
      </div>

      <div class="demo-shell" data-reveal="" style="--reveal-delay:90ms">
        <div class="demo-toolbar">
          <div class="segmented" role="group" aria-label="${e(demo.eyebrow)}">
            <button type="button" class="seg-btn is-active" data-demo-mode="text" aria-pressed="true">${e(demo.modeText)}</button>
            <button type="button" class="seg-btn" data-demo-mode="video" aria-pressed="false">${e(demo.modeVideo)}</button>
          </div>
          <div class="segmented" role="group" aria-label="${e(demo.layoutLabel)}">
            <button type="button" class="seg-btn" data-demo-preset="two" aria-pressed="false">${e(demo.layoutDuo)}</button>
            <button type="button" class="seg-btn is-active" data-demo-preset="three" aria-pressed="true">${e(demo.layoutMixed)}</button>
            <button type="button" class="seg-btn" data-demo-preset="mac" aria-pressed="false">${e(demo.layoutMac)}</button>
          </div>
          <button type="button" class="play-toggle" data-demo-play="" data-label-play="${e(demo.playLabel)}" data-label-pause="${e(demo.pauseLabel)}" aria-pressed="false">
            <span class="play-icon-stack" aria-hidden="true">
              <svg class="play-icon play-icon--play" viewBox="0 0 16 16" fill="currentColor"><path d="M4.2 2.8a.75.75 0 0 1 1.13-.65l8.2 4.95a.75.75 0 0 1 0 1.28l-8.2 4.95a.75.75 0 0 1-1.13-.65V2.8Z"/></svg>
              <svg class="play-icon play-icon--pause" viewBox="0 0 16 16" fill="currentColor"><rect x="3.5" y="2.5" width="3.2" height="11" rx="1"/><rect x="9.3" y="2.5" width="3.2" height="11" rx="1"/></svg>
            </span>
            <span class="play-dot" aria-hidden="true"></span>
            <span data-demo-play-text="">${e(demo.pauseLabel)}</span>
          </button>
        </div>

        <div class="demo-stage" data-demo-stage="" data-mode="text" data-preset="three" data-style="neon">
          <div class="demo-wall" data-demo-wall="">
            ${['a', 'b', 'c'].map((slot, idx) => `
              <button type="button" class="sim-device sim-device--${slot}${idx === 0 ? ' is-selected' : ''}" data-sim-device="${idx}"
                data-orientation="${e(idx === 1 ? demo.landscape : demo.portrait)}"
                data-window-label="${e(demo.windowLabel.replace('{n}', String(idx + 1)))}"
                data-window-role="${e(demo.displayNode)}">
                <span class="sim-screen">
                  <canvas class="sim-canvas" data-sim-canvas="" aria-hidden="true"></canvas>
                  <span class="sim-fallback" aria-hidden="true"><span>${e(demo.defaultMessage)}</span></span>
                </span>
                <span class="sim-tag" data-sim-tag="">${e(demo.screens[idx] || `0${idx + 1}`)}</span>
              </button>
            `).join('')}
          </div>
          <p class="demo-readout" data-demo-readout="">${e(demo.hint)}</p>
        </div>

        <div class="demo-controls">
          <div class="demo-control demo-control--message" data-demo-text-only="">
            <label for="demo-message">${e(demo.messageLabel)}</label>
            <div class="demo-input-wrap">
              <input id="demo-message" type="text" maxlength="96" placeholder="${e(demo.defaultMessage)}" data-default-value="${e(demo.defaultMessage)}" data-demo-input="">
              <button type="button" class="copy-micro-btn" data-demo-copy="" aria-label="Copy message" title="Copy">
                <svg class="copy-icon copy-icon--copy" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="7" y="7" width="9.5" height="9.5" rx="2"/><path d="M13 7V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2"/></svg>
                <svg class="copy-icon copy-icon--check" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m4.5 10.5 3.6 3.6 7.4-8.2"/></svg>
              </button>
            </div>
            <div class="preset-chips" role="group" aria-label="${e(demo.messageLabel)}">
              ${presets.map((textVal, idx) => `<button type="button" class="preset-chip${idx === 0 ? ' is-active' : ''}" data-demo-msg-preset="${e(textVal)}" aria-pressed="${idx === 0 ? 'true' : 'false'}">${e(textVal)}</button>`).join('')}
            </div>
          </div>
          <div class="demo-control" data-demo-text-only="">
            <span class="control-label">${e(demo.styleTitle)}</span>
            <div class="style-pills" role="group" aria-label="${e(demo.styleTitle)}">
              ${STYLE_KEYS.map((key, idx) => `<button type="button" class="pill-btn${key === 'neon' ? ' is-active' : ''}" data-demo-style="${key}" aria-pressed="${key === 'neon' ? 'true' : 'false'}">${e(demo.styleLabels[idx] || key)}</button>`).join('')}
            </div>
          </div>
          <div class="demo-control demo-control--sliders">
            <div class="slider-group">
              <div class="slider-head">
                <label for="demo-speed">${e(demo.speedLabel)}</label>
                <output for="demo-speed" data-demo-speed-out="">120 pt/s</output>
              </div>
              <input id="demo-speed" type="range" min="40" max="240" step="10" data-default-value="120" data-demo-speed="">
            </div>
            <div class="slider-group">
              <div class="slider-head">
                <label for="demo-gap">${e(demo.gapLabel)}</label>
                <output for="demo-gap" data-demo-gap-out="">18 px</output>
              </div>
              <input id="demo-gap" type="range" min="0" max="42" step="2" data-default-value="18" data-demo-gap="">
            </div>
            <label class="toggle-chip">
              <input type="checkbox" checked="" data-demo-comp="">
              <span class="toggle-track" aria-hidden="true"></span>
              <span>${e(demo.compLabel)}</span>
            </label>
          </div>
        </div>
      </div>
      <p class="demo-footnote">${e(demo.note)}</p>
    </section>

    <section class="section workflow" id="how-it-works" aria-labelledby="workflow-title">
      <div class="section-heading" data-reveal="">
        <p class="eyebrow">01 — 03</p>
        <h2 id="workflow-title">${e(home.workflow)}</h2>
      </div>
      <ol class="steps">${home.steps.map(([title, body], index) => `<li class="step-card" data-reveal="" style="--reveal-delay:${index * 90}ms"><div class="step-top"><span class="step-number" aria-hidden="true">0${index + 1}</span>${STEP_SVGS[index] || ''}</div><h3>${e(title)}</h3><p>${e(body)}</p></li>`).join('')}</ol>
      <a class="text-link" href="${help}#setup">${e(words.setupTitle)} <span aria-hidden="true">→</span></a>
    </section>

    ${guide ? `<section class="section band band--tint use-cases" id="use-cases" aria-labelledby="cases-title">
      <div class="section-heading" data-reveal="">
        <h2 id="cases-title">${e(guide.casesTitle)}</h2>
        <p class="section-intro">${e(guide.casesIntro)}</p>
      </div>
      <div class="case-list">${guide.cases.map((item, index) => {
        const cpp = cppMap[item.id];
        const cppUrl = cpp ? `${store}?ppid=${cpp.ppid}&ct=web_${encodeURIComponent(imageLocale)}_${cpp.slug}&mt=8` : null;
        const storeLink = cppUrl && guide.storeCaseLabel
          ? `<a class="text-link case-store-link" data-cpp-link="${e(item.id)}" href="${e(cppUrl)}">${e(guide.storeCaseLabel)} <span aria-hidden="true">↗</span></a>`
          : '';
        return `<article class="case-card" data-reveal="" style="--reveal-delay:${index * 90}ms">${CASE_SVGS[index] || ''}<h3>${e(item.title)}</h3><p>${e(item.overview)}</p><div class="case-links"><a class="text-link" href="${help}#${e(item.id)}">${e(item.linkLabel)} <span aria-hidden="true">→</span></a>${storeLink}</div></article>`;
      }).join('')}</div>
    </section>` : ''}

    <section class="section mac-story${guide ? '' : ' band band--tint'}" aria-labelledby="mac-title">
      <div class="mac-layout">
        <div class="section-heading" data-reveal="">
          <p class="eyebrow">macOS</p>
          <h2 id="mac-title">${e(home.macHeading)}</h2>
          <p>${e(home.macIntro)}</p>
          ${macCallouts.length ? `<ul class="mac-callouts">${macCallouts.map(item => `<li>${e(item)}</li>`).join('')}</ul>` : ''}
          <a class="text-link" href="${help}#mac">${e(home.roleLinks[1])} <span aria-hidden="true">→</span></a>
        </div>
        <figure class="product-shot" data-reveal="" style="--reveal-delay:110ms">
          <div class="shot-plinth">
            <img src="/${capture.file}?v=${capture.sha256.slice(0,12)}" alt="${e(home.screenshot)}" width="${capture.width}" height="${capture.height}" loading="lazy" decoding="async">
          </div>
          <figcaption>${e(home.screenshot)}</figcaption>
        </figure>
      </div>
    </section>

    <section class="section band band--tint" id="platforms" aria-labelledby="platform-title">
      <div class="section-heading" data-reveal="">
        <h2 id="platform-title">${e(words.platformTitle)}</h2>
      </div>
      <div class="platforms">${['iPhone / iPad', 'Mac', 'Apple TV'].map((name, index) => {
        const pCpp = platformCppList[index];
        const pCppUrl = pCpp ? `${store}?ppid=${pCpp.ppid}&ct=web_${encodeURIComponent(imageLocale)}_${pCpp.slug}&mt=8` : null;
        const pStoreLink = pCppUrl && guide?.storeCaseLabel
          ? `<a class="text-link case-store-link" data-cpp-link="${e(pCpp.id)}" href="${e(pCppUrl)}">${e(guide.storeCaseLabel)} <span aria-hidden="true">↗</span></a>`
          : '';
        return `<article class="platform-card" data-reveal="" style="--reveal-delay:${index * 90}ms"><div class="platform-head">${PLATFORM_SVGS[index] || ''}${roleBadges[index] ? `<span class="role-badge">${e(roleBadges[index])}</span>` : ''}</div><h3>${name}</h3><p>${e(home.roles[index])}</p><div class="case-links"><a class="text-link" href="${help}#${['setup','mac','apple-tv'][index]}">${e(home.roleLinks[index])} <span aria-hidden="true">→</span></a>${pStoreLink}</div></article>`;
      }).join('')}</div>
    </section>

    <section class="section home-faq" id="questions" aria-labelledby="faq-title">
      <div class="faq-intro" data-reveal="">
        <h2 id="faq-title">${e(home.faqHeading)}</h2>
        <a class="text-link" href="${help}#questions">${e(words.faqTitle)} <span aria-hidden="true">→</span></a>
      </div>
      <div class="questions" data-reveal="" style="--reveal-delay:90ms">${[words.faq[1], words.faq[0], words.faq[4]].map(([question, answer]) => `<details><summary>${e(question)}</summary><p>${e(answer)}</p></details>`).join('')}</div>
    </section>

    <section class="section band band--cta closing">
      <div class="closing-card" data-reveal="">
        <div class="closing-copy">
          <h2>${e(home.closing)}</h2>
          <p>${e(home.closingText)}</p>
        </div>
        <div class="closing-cta">
          <div class="closing-buttons">${action(words.storeLabel, 'closing', imageLocale)}${androidAction(words.androidLabel)}</div>
          <p class="availability">${e(home.free)}</p>
        </div>
      </div>
    </section>
  `, 1);
}

export function enhanceShared(doc, locale, page, home, navigationSource, landingSource) {
  const header = find(doc, 'header');
  const brand = find(header, 'a', 'class', 'brand');
  for (const child of brand.childNodes.filter(node => node.nodeName === '#text')) child.value = 'Screens Together';
  const icon = find(brand, 'img');
  setAttr(icon, 'src', '/favicon/android-chrome-192x192.png');
  setAttr(icon, 'width', '36'); setAttr(icon, 'height', '36');
  for (const link of walk(header).filter(node => node.tagName === 'a' && attr(node, 'class') === 'active')) setAttr(link, 'aria-current', 'page');
  const select = find(header, 'select');
  select.attrs = select.attrs.filter(item => item.name !== 'onchange');
  setAttr(select, 'data-language-switch', '');
  const footer = find(doc, 'footer');
  footer.childNodes = footer.childNodes.filter(node => attr(node, 'class') !== 'language-links');
  const currentPath = route(locale, page);
  const options = walk(select).filter(node => node.tagName === 'option');
  insert(footer, `<nav class="language-links" aria-label="${e(attr(select, 'aria-label'))}">${options.map(option => {
    const href = attr(option, 'value');
    return `<a href="${e(href)}"${href === currentPath ? ' aria-current="page"' : ''}>${e(text(option))}</a>`;
  }).join('')}</nav>`, 0);
  const body = find(doc, 'body');
  if (!find(body, 'a', 'class', 'skip-link')) insert(body, `<a class="skip-link" href="#main-content">${e(home.skip)}</a>`, 0);
  const panel = find(doc, 'section', 'class', 'article-panel');
  if (panel) { setAttr(panel, 'id', 'main-content'); setAttr(panel, 'tabindex', '-1'); }
  const navigation = walk(body).find(node => node.tagName === 'script' && attr(node, 'src')?.split('?')[0] === '/scripts/navigation.js');
  if (navigation) setAttr(navigation, 'src', navigationSource);
  else insert(body, `<script src="${navigationSource}" defer></script>`);
  for (const stale of walk(body).filter(node => node.tagName === 'script' && attr(node, 'src')?.split('?')[0] === '/scripts/home-demo.js')) {
    if (stale.parentNode) stale.parentNode.childNodes = stale.parentNode.childNodes.filter(node => node !== stale);
  }
  const existingLanding = walk(body).find(node => node.tagName === 'script' && attr(node, 'src')?.split('?')[0] === '/scripts/landing.js');
  if (page === 'index.html' && landingSource) {
    if (existingLanding) setAttr(existingLanding, 'src', landingSource);
    else insert(body, `<script src="${landingSource}" defer></script>`);
  } else if (existingLanding && existingLanding.parentNode) {
    existingLanding.parentNode.childNodes = existingLanding.parentNode.childNodes.filter(node => node !== existingLanding);
  }
  const theme = find(doc, 'meta', 'name', 'theme-color');
  if (theme) setAttr(theme, 'content', '#ffffff');
  for (const node of walk(footer).filter(node => node.nodeName === '#text' && node.value.includes('ScreensTogether'))) node.value = node.value.replaceAll('ScreensTogether', 'Screens Together');
}
