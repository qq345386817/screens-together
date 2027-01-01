(() => {
  const root = document.documentElement;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  root.classList.add('js-ready');

  /* 0. Bézier Easing solver (gre/bezier-easing: spline table + Newton-Raphson + bisection fallback) */
  function createBezierEasing(x1, y1, x2, y2) {
    if (x1 === y1 && x2 === y2) return x => x;
    const A = (a1, a2) => 1.0 - 3.0 * a2 + 3.0 * a1;
    const B = (a1, a2) => 3.0 * a2 - 6.0 * a1;
    const C = a1 => 3.0 * a1;
    const calc = (t, a1, a2) => ((A(a1, a2) * t + B(a1, a2)) * t + C(a1)) * t;
    const slope = (t, a1, a2) => 3.0 * A(a1, a2) * t * t + 2.0 * B(a1, a2) * t + C(a1);

    const kSize = 11;
    const kStep = 1.0 / (kSize - 1.0);
    const samples = new Float32Array(kSize);
    for (let i = 0; i < kSize; i++) samples[i] = calc(i * kStep, x1, x2);

    function binarySubdivide(aX, aA, aB) {
      let currentX = 0;
      let currentT = 0;
      for (let i = 0; i < 10; i++) {
        currentT = aA + (aB - aA) * 0.5;
        currentX = calc(currentT, x1, x2) - aX;
        if (currentX > 0.0) aB = currentT;
        else aA = currentT;
        if (Math.abs(currentX) <= 0.0000001) break;
      }
      return currentT;
    }

    function newtonRaphson(aX, guessT) {
      for (let i = 0; i < 4; i++) {
        const s = slope(guessT, x1, x2);
        if (s === 0.0) return guessT;
        guessT -= (calc(guessT, x1, x2) - aX) / s;
      }
      return guessT;
    }

    function getTForX(aX) {
      let intervalStart = 0.0;
      let idx = 1;
      const last = kSize - 1;
      for (; idx !== last && samples[idx] <= aX; idx++) intervalStart += kStep;
      idx--;
      const denom = samples[idx + 1] - samples[idx];
      const dist = denom ? (aX - samples[idx]) / denom : 0;
      const guessT = intervalStart + dist * kStep;
      const initialSlope = slope(guessT, x1, x2);
      if (initialSlope >= 0.001) return newtonRaphson(aX, guessT);
      if (initialSlope === 0.0) return guessT;
      return binarySubdivide(aX, intervalStart, intervalStart + kStep);
    }

    return x => {
      if (x <= 0) return 0;
      if (x >= 1) return 1;
      return calc(getTForX(x), y1, y2);
    };
  }

  const easeLayout = createBezierEasing(0.22, 1, 0.36, 1);

  /* 0b. NumberFlow-style per-digit rolling reel */
  function createNumberReel(container, suffix = '', initialValue = 0) {
    if (!container) return { set() {} };
    container.textContent = '';
    const wrap = document.createElement('span');
    wrap.className = 'nf-wrap';
    const digitsEl = document.createElement('span');
    digitsEl.className = 'nf-digits';
    wrap.appendChild(digitsEl);
    if (suffix) {
      const suffixEl = document.createElement('span');
      suffixEl.className = 'nf-suffix';
      suffixEl.textContent = suffix;
      wrap.appendChild(suffixEl);
    }
    container.appendChild(wrap);

    let lastValue = NaN;
    let lastStr = '';

    function render(value, force = false) {
      const rounded = Math.round(value);
      const str = String(rounded);
      if (!force && str === lastStr) return;
      const dir = Number.isNaN(lastValue) || rounded === lastValue ? 0 : (rounded > lastValue ? 1 : -1);
      const oldChars = lastStr.split('');
      const newChars = str.split('');
      const prevLen = oldChars.length;
      const nextLen = newChars.length;

      digitsEl.innerHTML = '';
      for (let i = 0; i < nextLen; i++) {
        const ch = newChars[i];
        const prevIdx = prevLen - (nextLen - i);
        const prevCh = prevIdx >= 0 ? oldChars[prevIdx] : '';
        const col = document.createElement('span');
        col.className = 'nf-col';

        const curr = document.createElement('span');
        curr.className = 'nf-digit';
        curr.textContent = ch;

        if (!reducedMotion && dir !== 0 && prevCh !== ch) {
          if (prevCh) {
            const old = document.createElement('span');
            old.className = 'nf-prev ' + (dir > 0 ? 'is-exit-up' : 'is-exit-down');
            old.textContent = prevCh;
            col.appendChild(old);
            old.addEventListener('animationend', () => old.remove(), { once: true });
          }
          curr.classList.add(dir > 0 ? 'is-enter-up' : 'is-enter-down');
        }
        col.appendChild(curr);
        digitsEl.appendChild(col);
      }
      lastValue = rounded;
      lastStr = str;
    }

    render(initialValue, true);
    return { set: render };
  }

  /* 0c. React Bits SEO-safe staggered token entrance for hero tagline */
  const tagline = document.querySelector('.tagline');
  if (tagline && !reducedMotion) {
    const textNode = [...tagline.childNodes].find(n => n.nodeType === Node.TEXT_NODE && n.nodeValue.trim());
    if (textNode) {
      const raw = textNode.nodeValue;
      tagline.setAttribute('aria-label', raw.trim());
      const docLang = document.documentElement.lang || 'en';
      const isCJK = /^(zh|ja|ko)/i.test(docLang);
      let tokens = [];
      if (typeof Intl !== 'undefined' && Intl.Segmenter) {
        const seg = new Intl.Segmenter(docLang, { granularity: isCJK ? 'grapheme' : 'word' });
        tokens = [...seg.segment(raw)].map(s => s.segment);
      } else {
        tokens = isCJK ? [...raw] : raw.split(/(\s+)/);
      }
      const maxTokens = 26;
      if (tokens.length <= maxTokens) {
        const frag = document.createDocumentFragment();
        let idx = 0;
        for (const tok of tokens) {
          if (/^\s+$/.test(tok)) {
            frag.appendChild(document.createTextNode(tok));
          } else {
            const span = document.createElement('span');
            span.className = 'rb-token';
            span.setAttribute('aria-hidden', 'true');
            span.style.setProperty('--token-i', String(idx++));
            span.textContent = tok;
            frag.appendChild(span);
          }
        }
        textNode.replaceWith(frag);
      }
    }
  }

  /* 1. Scroll-driven ambient glow, page progress rail, and kinetic section pacing */
  const landing = document.querySelector('.landing');
  const demoShell = document.querySelector('.demo-shell');
  const shotPlinth = document.querySelector('.shot-plinth');
  if (landing && !reducedMotion) {
    let ticking = false;
    const updateScroll = () => {
      ticking = false;
      const vh = Math.max(1, window.innerHeight);
      const max = Math.max(1, vh * 1.4);
      const p = Math.min(1, Math.max(0, window.scrollY / max));
      landing.style.setProperty('--scroll-p', p.toFixed(4));

      const docScroll = Math.max(1, document.documentElement.scrollHeight - vh);
      const pageP = Math.min(1, Math.max(0, window.scrollY / docScroll));
      landing.style.setProperty('--page-p', pageP.toFixed(4));

      if (demoShell) {
        const rect = demoShell.getBoundingClientRect();
        const enter = Math.min(1, Math.max(0, (vh - rect.top) / (vh * 0.65)));
        demoShell.style.setProperty('--demo-enter', enter.toFixed(4));
      }
      if (shotPlinth) {
        const rect = shotPlinth.getBoundingClientRect();
        const enter = Math.min(1, Math.max(0, (vh - rect.top) / (vh * 0.8)));
        shotPlinth.style.setProperty('--shot-enter', enter.toFixed(4));
      }
    };
    updateScroll();
    window.addEventListener('scroll', () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(updateScroll);
      }
    }, { passive: true });
    window.addEventListener('resize', () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(updateScroll);
      }
    }, { passive: true });
  }

  /* 2. Staggered scroll reveal */
  const reveals = [...document.querySelectorAll('[data-reveal]')];
  if (reveals.length) {
    if (reducedMotion || !('IntersectionObserver' in window)) {
      reveals.forEach(el => el.classList.add('is-visible'));
    } else {
      const io = new IntersectionObserver(entries => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        }
      }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });
      reveals.forEach(el => io.observe(el));
    }
  }

  /* 2b. Motion-style smooth WAAPI FAQ accordion */
  if (!reducedMotion) {
    document.querySelectorAll('.questions details').forEach(details => {
      const summary = details.querySelector('summary');
      const body = details.querySelector('p');
      if (!summary || !body) return;
      let anim = null;
      summary.addEventListener('click', event => {
        event.preventDefault();
        if (anim) anim.cancel();
        if (!details.open) {
          details.open = true;
          const fullH = body.scrollHeight;
          anim = body.animate(
            [
              { height: '0px', opacity: 0, paddingBottom: '0px', overflow: 'hidden' },
              { height: `${fullH}px`, opacity: 1, paddingBottom: '20px', overflow: 'hidden' }
            ],
            { duration: 280, easing: 'cubic-bezier(0.25, 1, 0.5, 1)' }
          );
          anim.onfinish = () => { anim = null; };
        } else {
          const startH = body.scrollHeight;
          anim = body.animate(
            [
              { height: `${startH}px`, opacity: 1, paddingBottom: '20px', overflow: 'hidden' },
              { height: '0px', opacity: 0, paddingBottom: '0px', overflow: 'hidden' }
            ],
            { duration: 220, easing: 'cubic-bezier(0.25, 1, 0.5, 1)' }
          );
          anim.onfinish = () => {
            details.open = false;
            anim = null;
          };
        }
      });
    });
  }

  /* 3. Interactive Multi-Screen Shared Canvas Simulator */
  const demo = document.querySelector('[data-demo-root]');
  if (!demo) return;

  const stage = demo.querySelector('[data-demo-stage]');
  const wall = demo.querySelector('[data-demo-wall]');
  const devices = [...demo.querySelectorAll('[data-sim-device]')];
  const canvases = devices.map(d => d.querySelector('[data-sim-canvas]'));
  const tags = devices.map(d => d.querySelector('[data-sim-tag]'));
  const readout = demo.querySelector('[data-demo-readout]');
  const input = demo.querySelector('[data-demo-input]');
  const copyBtn = demo.querySelector('[data-demo-copy]');
  const speedInput = demo.querySelector('[data-demo-speed]');
  const speedOut = demo.querySelector('[data-demo-speed-out]');
  const gapInput = demo.querySelector('[data-demo-gap]');
  const gapOut = demo.querySelector('[data-demo-gap-out]');
  const compInput = demo.querySelector('[data-demo-comp]');
  const playBtn = demo.querySelector('[data-demo-play]');
  const playText = demo.querySelector('[data-demo-play-text]');
  const modeButtons = [...demo.querySelectorAll('[data-demo-mode]')];
  const presetButtons = [...demo.querySelectorAll('[data-demo-preset]')];
  const styleButtons = [...demo.querySelectorAll('[data-demo-style]')];
  const msgPresetButtons = [...demo.querySelectorAll('[data-demo-msg-preset]')];
  const textOnlyBlocks = [...demo.querySelectorAll('[data-demo-text-only]')];

  const screenMeta = devices.map((device, index) => ({
    label: tags[index].textContent.trim(),
    orient: device.dataset.orientation,
    active: true
  }));
  const presetMeta = {
    two: screenMeta.map((screen, index) => ({ ...screen, active: index < 2 })),
    three: screenMeta,
    mac: devices.map(device => ({
      label: device.dataset.windowLabel,
      orient: device.dataset.windowRole,
      active: true
    }))
  };

  if (input && !input.value && input.dataset.defaultValue) input.value = input.dataset.defaultValue;
  if (speedInput && speedInput.dataset.defaultValue) speedInput.value = speedInput.dataset.defaultValue;
  if (gapInput && gapInput.dataset.defaultValue) gapInput.value = gapInput.dataset.defaultValue;

  const initialSpeed = Number(speedInput?.value || speedInput?.dataset.defaultValue || 120);
  const initialGap = Number(gapInput?.value || gapInput?.dataset.defaultValue || 18);

  const state = {
    mode: 'text',
    preset: 'three',
    style: 'neon',
    message: (input?.value || input?.dataset.defaultValue || 'SCREENS TOGETHER').trim() || 'SCREENS TOGETHER',
    speed: initialSpeed,
    renderSpeed: initialSpeed,
    gap: initialGap,
    renderGap: initialGap,
    compensate: compInput ? compInput.checked : true,
    playing: !reducedMotion,
    selected: 0,
    order: devices.map((_, i) => i),
    phase: 0,
    videoTime: 2.6,
    visible: true
  };

  // Smooth Bézier parameter tweens
  const tweenState = {
    speed: { from: initialSpeed, to: initialSpeed, start: 0, active: false, duration: 240 },
    gap: { from: initialGap, to: initialGap, start: 0, active: false, duration: 260 }
  };
  function startTween(key, target) {
    const current = key === 'speed' ? state.renderSpeed : state.renderGap;
    if (reducedMotion || Math.abs(target - current) < 0.01) {
      if (key === 'speed') state.renderSpeed = target;
      else {
        state.renderGap = target;
        wall.style.setProperty('--demo-gap', `${target}px`);
      }
      tweenState[key].active = false;
      return;
    }
    tweenState[key] = { from: current, to: target, start: performance.now(), active: true, duration: 260 };
  }

  // NumberFlow reels
  const speedReel = createNumberReel(speedOut, ' pt/s', state.speed);
  const gapReel = createNumberReel(gapOut, ' px', state.gap);
  let readoutReels = null;

  function ensureReadoutReels() {
    if (!readout) return null;
    if (readoutReels) return readoutReels;
    readout.textContent = '';
    const prefixEl = document.createElement('span');
    const startEl = document.createElement('span');
    const dashEl = document.createElement('span');
    dashEl.textContent = ' – ';
    const endEl = document.createElement('span');
    readout.append(prefixEl, startEl, dashEl, endEl);
    readoutReels = {
      prefixEl,
      start: createNumberReel(startEl, '%', 0),
      end: createNumberReel(endEl, '%', 100)
    };
    return readoutReels;
  }

  // Motion-style sliding segmented indicator pills
  const segControllers = [];
  demo.querySelectorAll('.segmented').forEach(group => {
    const indicator = document.createElement('span');
    indicator.className = 'seg-indicator';
    indicator.setAttribute('aria-hidden', 'true');
    group.prepend(indicator);
    group.classList.add('has-indicator');

    const update = (immediate = false) => {
      const active = group.querySelector('.seg-btn.is-active');
      if (!active) return;
      const gRect = group.getBoundingClientRect();
      const bRect = active.getBoundingClientRect();
      if (bRect.width === 0) return;
      if (immediate) indicator.style.transition = 'none';
      indicator.style.width = `${bRect.width}px`;
      indicator.style.height = `${bRect.height}px`;
      indicator.style.transform = `translate3d(${bRect.left - gRect.left}px, ${bRect.top - gRect.top}px, 0)`;
      indicator.classList.add('is-ready');
      if (immediate) {
        void indicator.offsetWidth;
        indicator.style.transition = '';
      }
    };
    segControllers.push(update);
  });

  function syncSegIndicators(immediate = false) {
    segControllers.forEach(fn => fn(immediate));
  }

  let metrics = [];
  let totalSpan = 800;
  let maxH = 220;
  let flipActiveUntil = 0;

  function syncPlayUI() {
    if (!playBtn || !playText) return;
    playBtn.setAttribute('aria-pressed', String(!state.playing));
    playBtn.classList.toggle('is-paused', !state.playing);
    playText.textContent = state.playing
      ? (playBtn.dataset.labelPause || 'Pause')
      : (playBtn.dataset.labelPlay || 'Play');
  }

  function updateReadout() {
    if (!readout || !metrics.length) return;
    const item = metrics.find(m => m.index === state.selected) || metrics[0];
    if (!item) return;
    const startPct = Math.round((item.vx / Math.max(1, totalSpan)) * 100);
    const endPct = Math.round(((item.vx + item.w) / Math.max(1, totalSpan)) * 100);
    const meta = presetMeta[state.preset][item.index];
    const reels = ensureReadoutReels();
    if (!reels) return;
    reels.prefixEl.textContent = `${meta.label} · ${meta.orient} · X `;
    reels.start.set(startPct);
    reels.end.set(endPct);
  }

  function measure() {
    const wallRect = wall.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const activeItems = [];
    const metaList = presetMeta[state.preset];

    for (const i of state.order) {
      const dev = devices[i];
      const meta = metaList[i];
      dev.hidden = !meta.active;
      if (tags[i]) tags[i].textContent = meta.label;
      if (!meta.active) continue;
      const screen = dev.querySelector('.sim-screen');
      const rect = screen.getBoundingClientRect();
      if (rect.width < 4 || rect.height < 4) continue;
      const canvas = canvases[i];
      const cw = Math.round(rect.width * dpr);
      const ch = Math.round(rect.height * dpr);
      if (canvas.width !== cw || canvas.height !== ch) {
        canvas.width = cw;
        canvas.height = ch;
      }
      activeItems.push({
        index: i,
        canvas,
        ctx: canvas.getContext('2d'),
        dpr,
        w: rect.width,
        h: rect.height,
        physX: rect.left - wallRect.left,
        physY: rect.top - wallRect.top
      });
    }

    if (!activeItems.length) {
      metrics = [];
      return;
    }

    const minPhysX = Math.min(...activeItems.map(a => a.physX));
    const minPhysY = Math.min(...activeItems.map(a => a.physY));
    const maxPhysBottom = Math.max(...activeItems.map(a => a.physY + a.h));
    maxH = Math.max(1, maxPhysBottom - minPhysY);

    let cursor = 0;
    activeItems.forEach(item => {
      if (state.compensate) item.vx = item.physX - minPhysX;
      else {
        item.vx = cursor;
        cursor += item.w;
      }
      item.vy = item.physY - minPhysY;
    });

    totalSpan = state.compensate
      ? Math.max(...activeItems.map(a => a.vx + a.w))
      : cursor;

    metrics = activeItems;
    if (!metrics.some(m => m.index === state.selected)) {
      state.selected = metrics[0].index;
      devices.forEach((d, idx) => d.classList.toggle('is-selected', idx === state.selected));
    }
    updateReadout();
  }

  /* Motion FLIP layout transition helper */
  function runWallFlip(mutateFn, skipEl = null) {
    if (reducedMotion) {
      mutateFn();
      measure();
      renderFrame();
      return;
    }
    const first = new Map();
    devices.forEach(dev => {
      if (!dev.hidden) first.set(dev, dev.getBoundingClientRect());
    });
    mutateFn();
    const last = new Map();
    devices.forEach(dev => {
      if (!dev.hidden) last.set(dev, dev.getBoundingClientRect());
    });

    devices.forEach(dev => {
      if (dev === skipEl || dev.hidden) return;
      const f = first.get(dev);
      const l = last.get(dev);
      if (!f || !l) {
        dev.animate(
          [
            { opacity: 0, transform: 'scale(0.92) translateY(8px)' },
            { opacity: 1, transform: 'none' }
          ],
          { duration: 320, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
        );
        return;
      }
      const dx = f.left - l.left;
      const dy = f.top - l.top;
      const sx = l.width > 0 ? f.width / l.width : 1;
      const sy = l.height > 0 ? f.height / l.height : 1;
      if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5 && Math.abs(sx - 1) < 0.01 && Math.abs(sy - 1) < 0.01) return;
      dev.animate(
        [
          { transformOrigin: 'top left', transform: `translate3d(${dx}px, ${dy}px, 0) scale(${sx}, ${sy})` },
          { transformOrigin: 'top left', transform: 'none' }
        ],
        { duration: 380, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
      );
    });

    flipActiveUntil = performance.now() + 420;
    measure();
    renderFrame();
  }

  function drawTextScene(ctx, item, t) {
    const { w, h, vx, vy } = item;
    ctx.clearRect(0, 0, w, h);

    const bg = ctx.createLinearGradient(0, 0, 0, h);
    if (state.style === 'neon') {
      bg.addColorStop(0, '#041219');
      bg.addColorStop(1, '#08202c');
    } else if (state.style === 'led') {
      bg.addColorStop(0, '#090c10');
      bg.addColorStop(1, '#10151c');
    } else if (state.style === 'pulse') {
      bg.addColorStop(0, '#091821');
      bg.addColorStop(1, '#0d2530');
    } else {
      bg.addColorStop(0, '#06131a');
      bg.addColorStop(1, '#0b1e28');
    }
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = 'rgba(39, 211, 198, 0.08)';
    ctx.lineWidth = 1;
    const centerY = maxH * 0.5 - vy;
    ctx.beginPath();
    ctx.moveTo(0, centerY);
    ctx.lineTo(w, centerY);
    ctx.stroke();

    const fontSize = Math.max(28, Math.min(72, maxH * 0.34));
    const fontFamily = '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif';
    ctx.font = `800 ${fontSize}px ${fontFamily}`;
    ctx.textBaseline = 'middle';

    const spacer = '     ·     ';
    const phrase = (state.message || 'SCREENS TOGETHER') + spacer;
    const phraseW = Math.max(120, ctx.measureText(phrase).width);
    const offset = ((state.phase % phraseW) + phraseW) % phraseW;

    ctx.save();
    ctx.translate(-vx, -vy);

    const drawCopies = () => {
      let x = -offset;
      while (x < totalSpan + phraseW) {
        ctx.fillText(phrase, x, maxH * 0.52);
        x += phraseW;
      }
    };

    if (state.style === 'classic') {
      ctx.fillStyle = '#f6fbfc';
      drawCopies();
    } else if (state.style === 'neon') {
      ctx.shadowColor = '#27d3c6';
      ctx.shadowBlur = 22;
      ctx.fillStyle = '#5bf2e6';
      drawCopies();
      ctx.shadowBlur = 6;
      ctx.fillStyle = '#e7fffe';
      drawCopies();
    } else if (state.style === 'rainbow') {
      const grad = ctx.createLinearGradient(0, 0, totalSpan, 0);
      const shift = (t * 0.14) % 1;
      const stops = ['#27d3c6', '#ffc75a', '#ff7a6b', '#a88bfa', '#38bdf8', '#27d3c6'];
      stops.forEach((col, idx) => {
        const pos = ((idx / (stops.length - 1)) + shift) % 1;
        grad.addColorStop(pos, col);
      });
      ctx.fillStyle = grad;
      ctx.shadowColor = 'rgba(39, 211, 198, 0.25)';
      ctx.shadowBlur = 12;
      drawCopies();
    } else if (state.style === 'led') {
      ctx.fillStyle = '#ffc75a';
      ctx.shadowColor = 'rgba(255, 199, 90, 0.55)';
      ctx.shadowBlur = 10;
      drawCopies();
    } else if (state.style === 'pulse') {
      const pulse = 0.55 + 0.45 * Math.sin(t * 4.2);
      ctx.shadowColor = `rgba(39, 211, 198, ${(0.25 + pulse * 0.65).toFixed(2)})`;
      ctx.shadowBlur = 10 + pulse * 22;
      ctx.fillStyle = pulse > 0.72 ? '#ffe199' : '#d6fbf8';
      drawCopies();
    }
    ctx.restore();

    if (state.style === 'led') {
      ctx.fillStyle = 'rgba(7, 10, 14, 0.48)';
      for (let gx = 0; gx < w; gx += 5) ctx.fillRect(gx, 0, 1.4, h);
      for (let gy = 0; gy < h; gy += 5) ctx.fillRect(0, gy, w, 1.4);
    }
  }

  function drawVideoScene(ctx, item, t) {
    const { w, h, vx, vy } = item;
    ctx.clearRect(0, 0, w, h);
    ctx.save();
    ctx.translate(-vx, -vy);

    const W = totalSpan;
    const H = maxH;

    const sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, '#0a2a3b');
    sky.addColorStop(0.46, '#0d6e7b');
    sky.addColorStop(0.62, '#27c5bd');
    sky.addColorStop(1, '#08202c');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    const sunX = W * (0.64 + Math.sin(t * 0.32) * 0.14);
    const sunY = H * (0.34 + Math.cos(t * 0.45) * 0.04);
    const sunR = Math.min(W, H) * 0.14;

    const halo = ctx.createRadialGradient(sunX, sunY, sunR * 0.3, sunX, sunY, sunR * 4.2);
    halo.addColorStop(0, 'rgba(255, 199, 90, 0.55)');
    halo.addColorStop(0.4, 'rgba(255, 199, 90, 0.16)');
    halo.addColorStop(1, 'rgba(255, 199, 90, 0)');
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, W, H);

    ctx.beginPath();
    ctx.arc(sunX, sunY, sunR, 0, Math.PI * 2);
    ctx.fillStyle = '#ffc75a';
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(0, H * 0.62);
    ctx.quadraticCurveTo(W * 0.16, H * 0.36, W * 0.36, H * 0.58);
    ctx.quadraticCurveTo(W * 0.52, H * 0.62, W * 0.72, H * 0.56);
    ctx.quadraticCurveTo(W * 0.88, H * 0.46, W, H * 0.58);
    ctx.lineTo(W, H);
    ctx.lineTo(0, H);
    ctx.closePath();
    ctx.fillStyle = '#0e4856';
    ctx.fill();

    const seaY = H * 0.58;
    const sea = ctx.createLinearGradient(0, seaY, 0, H);
    sea.addColorStop(0, '#0a7a88');
    sea.addColorStop(0.45, '#094e5f');
    sea.addColorStop(1, '#06202d');
    ctx.fillStyle = sea;
    ctx.fillRect(0, seaY, W, H - seaY);

    for (let i = 0; i < 8; i++) {
      const ry = seaY + 6 + i * ((H - seaY) / 8.5);
      const rw = sunR * (1.7 - i * 0.12) + Math.sin(t * 2.6 + i * 1.1) * 10;
      ctx.fillStyle = `rgba(255, 207, 108, ${(0.42 - i * 0.04).toFixed(2)})`;
      ctx.beginPath();
      ctx.roundRect(sunX - rw * 0.5, ry, rw, 3.2, 2);
      ctx.fill();
    }

    const waves = [
      { y: H * 0.68, amp: 9, freq: 0.012, speed: 1.5, color: 'rgba(39, 211, 198, 0.32)' },
      { y: H * 0.78, amp: 12, freq: 0.009, speed: -1.1, color: 'rgba(13, 128, 141, 0.55)' },
      { y: H * 0.88, amp: 10, freq: 0.015, speed: 2.0, color: 'rgba(7, 37, 49, 0.85)' }
    ];
    for (const wv of waves) {
      ctx.beginPath();
      ctx.moveTo(0, H);
      for (let x = 0; x <= W; x += 12) {
        const y = wv.y + Math.sin(x * wv.freq + t * wv.speed) * wv.amp;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(W, H);
      ctx.closePath();
      ctx.fillStyle = wv.color;
      ctx.fill();
    }

    const sweepX = ((t * 150) % (W + 180)) - 90;
    const sweep = ctx.createLinearGradient(sweepX - 50, 0, sweepX + 50, 0);
    sweep.addColorStop(0, 'rgba(255,255,255,0)');
    sweep.addColorStop(0.5, 'rgba(255,255,255,0.12)');
    sweep.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = sweep;
    ctx.fillRect(sweepX - 50, 0, 100, H);

    for (let i = 0; i < 9; i++) {
      const mx = ((i * 113 + t * (18 + (i % 3) * 9)) % (W + 40)) - 20;
      const my = H * (0.18 + ((i * 19) % 34) / 100) + Math.sin(t * 1.6 + i) * 6;
      const mr = 1.6 + (i % 3) * 0.9;
      ctx.beginPath();
      ctx.arc(mx, my, mr, 0, Math.PI * 2);
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 226, 154, 0.34)' : 'rgba(130, 244, 236, 0.28)';
      ctx.fill();
    }

    const progress = (t % 12) / 12;
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    ctx.fillRect(14, H - 10, W - 28, 3);
    ctx.fillStyle = '#27d3c6';
    ctx.fillRect(14, H - 10, (W - 28) * progress, 3);

    ctx.restore();
  }

  function renderFrame() {
    for (const item of metrics) {
      const { ctx, dpr } = item;
      ctx.save();
      ctx.scale(dpr, dpr);
      if (state.mode === 'text') drawTextScene(ctx, item, state.videoTime);
      else drawVideoScene(ctx, item, state.videoTime);
      ctx.restore();
    }
  }

  modeButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      state.mode = btn.dataset.demoMode;
      stage.dataset.mode = state.mode;
      modeButtons.forEach(b => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      textOnlyBlocks.forEach(el => { el.hidden = state.mode !== 'text'; });
      syncSegIndicators();
      renderFrame();
    });
  });

  presetButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      state.preset = btn.dataset.demoPreset;
      stage.dataset.preset = state.preset;
      presetButtons.forEach(b => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      syncSegIndicators();
      runWallFlip(() => {
        state.order.forEach(i => wall.appendChild(devices[i]));
        devices.forEach((dev, i) => { dev.hidden = !presetMeta[state.preset][i].active; });
      });
    });
  });

  styleButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      state.style = btn.dataset.demoStyle;
      stage.dataset.style = state.style;
      styleButtons.forEach(b => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      renderFrame();
    });
  });

  /* dnd-kit-style pointer drag-to-reorder on .demo-wall screens */
  let drag = null;
  let suppressClickUntil = 0;

  devices.forEach((dev, idx) => {
    dev.addEventListener('click', () => {
      if (performance.now() < suppressClickUntil) return;
      state.selected = idx;
      devices.forEach((d, i) => d.classList.toggle('is-selected', i === idx));
      updateReadout();
    });

    dev.addEventListener('pointerdown', event => {
      if (event.button !== 0 || dev.hidden) return;
      const activeCount = state.order.filter(i => !devices[i].hidden).length;
      if (activeCount < 2) return;
      drag = {
        dev,
        idx,
        pointerId: event.pointerId,
        startX: event.clientX,
        lastX: event.clientX,
        active: false
      };
      dev.setPointerCapture?.(event.pointerId);
    });

    dev.addEventListener('pointermove', event => {
      if (!drag || drag.dev !== dev || drag.pointerId !== event.pointerId) return;
      const dx = event.clientX - drag.startX;
      if (!drag.active && Math.abs(dx) < 6) return;
      if (!drag.active) {
        drag.active = true;
        dev.classList.add('is-dragging');
        state.selected = idx;
        devices.forEach((d, i) => d.classList.toggle('is-selected', i === idx));
      }
      event.preventDefault();
      const dragRect = dev.getBoundingClientRect();
      const dragCenterX = dragRect.left + dragRect.width * 0.5;
      dev.style.transform = `translate3d(${dx}px, -6px, 0) scale(1.03)`;

      // Check if we crossed a visible neighbor's center
      const visibleOrder = state.order.filter(i => !devices[i].hidden);
      const posInVisible = visibleOrder.indexOf(idx);
      let swapped = false;
      let targetIdx = -1;

      if (posInVisible > 0) {
        const leftIdx = visibleOrder[posInVisible - 1];
        const lRect = devices[leftIdx].getBoundingClientRect();
        if (dragCenterX < lRect.left + lRect.width * 0.55) {
          targetIdx = leftIdx;
          swapped = true;
        }
      }
      if (!swapped && posInVisible < visibleOrder.length - 1) {
        const rightIdx = visibleOrder[posInVisible + 1];
        const rRect = devices[rightIdx].getBoundingClientRect();
        if (dragCenterX > rRect.left + rRect.width * 0.45) {
          targetIdx = rightIdx;
          swapped = true;
        }
      }

      if (swapped && targetIdx !== -1) {
        const beforeRect = dev.getBoundingClientRect();
        runWallFlip(() => {
          const a = state.order.indexOf(idx);
          const b = state.order.indexOf(targetIdx);
          [state.order[a], state.order[b]] = [state.order[b], state.order[a]];
          state.order.forEach(i => wall.appendChild(devices[i]));
        }, dev);
        const afterRect = dev.getBoundingClientRect();
        drag.startX += afterRect.left - beforeRect.left;
        dev.style.transform = `translate3d(${event.clientX - drag.startX}px, -6px, 0) scale(1.03)`;
      }
      measure();
      renderFrame();
    });

    const endDrag = event => {
      if (!drag || drag.dev !== dev || drag.pointerId !== event.pointerId) return;
      const wasDragging = drag.active;
      dev.releasePointerCapture?.(event.pointerId);
      drag = null;
      if (!wasDragging) return;
      suppressClickUntil = performance.now() + 80;
      const currentTransform = dev.style.transform || 'none';
      dev.classList.remove('is-dragging');
      dev.style.transform = '';
      if (!reducedMotion) {
        dev.animate(
          [
            { transform: currentTransform },
            { transform: 'none' }
          ],
          { duration: 300, easing: 'cubic-bezier(0.34, 1.32, 0.64, 1)' }
        );
      }
      flipActiveUntil = performance.now() + 340;
      measure();
      renderFrame();
    };

    dev.addEventListener('pointerup', endDrag);
    dev.addEventListener('pointercancel', endDrag);
  });

  input?.addEventListener('input', () => {
    state.message = input.value.trim() || 'SCREENS TOGETHER';
    msgPresetButtons.forEach(b => {
      const active = b.dataset.demoMsgPreset === input.value;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-pressed', String(active));
    });
    renderFrame();
  });

  /* Magic UI copy-to-clipboard micro-interaction */
  let copyTimer = null;
  copyBtn?.addEventListener('click', async () => {
    const value = (input?.value || state.message || '').trim();
    if (!value) return;
    let copied = false;
    try {
      await navigator.clipboard.writeText(value);
      copied = true;
    } catch {
      const helper = document.createElement('textarea');
      helper.value = value;
      helper.setAttribute('readonly', '');
      helper.style.position = 'fixed';
      helper.style.opacity = '0';
      document.body.appendChild(helper);
      helper.select();
      try { copied = document.execCommand('copy'); } catch { copied = false; }
      helper.remove();
    }
    if (!copied) return;
    copyBtn.classList.add('is-copied');
    copyBtn.setAttribute('aria-label', 'Copied');
    clearTimeout(copyTimer);
    copyTimer = setTimeout(() => {
      copyBtn.classList.remove('is-copied');
      copyBtn.setAttribute('aria-label', 'Copy message');
    }, 1800);
  });

  msgPresetButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const value = btn.dataset.demoMsgPreset || 'SCREENS TOGETHER';
      state.message = value;
      if (input) input.value = value;
      msgPresetButtons.forEach(b => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      renderFrame();
    });
  });

  speedInput?.addEventListener('input', () => {
    state.speed = Number(speedInput.value);
    startTween('speed', state.speed);
    speedReel.set(state.speed);
  });

  gapInput?.addEventListener('input', () => {
    state.gap = Number(gapInput.value);
    startTween('gap', state.gap);
    gapReel.set(state.gap);
  });

  compInput?.addEventListener('change', () => {
    state.compensate = compInput.checked;
    measure();
    renderFrame();
  });

  playBtn?.addEventListener('click', () => {
    state.playing = !state.playing;
    syncPlayUI();
  });

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(entries => {
      state.visible = entries[0].isIntersecting;
    }, { threshold: 0.01 }).observe(demo);
  }

  if ('ResizeObserver' in window) {
    new ResizeObserver(() => {
      syncSegIndicators(true);
      measure();
      renderFrame();
    }).observe(wall);
  }
  window.addEventListener('resize', () => {
    syncSegIndicators(true);
    measure();
    renderFrame();
  }, { passive: true });

  syncPlayUI();
  stage.classList.add('is-canvas-live');
  measure();
  renderFrame();
  requestAnimationFrame(() => syncSegIndicators(true));

  let last = performance.now();
  function loop(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    let needsMeasure = now < flipActiveUntil;
    let needsRender = needsMeasure;

    for (const key of ['speed', 'gap']) {
      const tw = tweenState[key];
      if (!tw.active) continue;
      const t = Math.min(1, (now - tw.start) / tw.duration);
      const val = tw.from + (tw.to - tw.from) * easeLayout(t);
      if (key === 'speed') state.renderSpeed = val;
      else {
        state.renderGap = val;
        wall.style.setProperty('--demo-gap', `${val.toFixed(2)}px`);
        needsMeasure = true;
      }
      needsRender = true;
      if (t >= 1) tw.active = false;
    }

    if (needsMeasure) measure();
    if (state.playing && state.visible) {
      state.phase += state.renderSpeed * dt;
      state.videoTime += dt * (state.renderSpeed / 120);
      needsRender = true;
    }
    if (needsRender) renderFrame();
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();
