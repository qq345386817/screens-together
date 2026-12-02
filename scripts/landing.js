(() => {
  const root = document.documentElement;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  root.classList.add('js-ready');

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

  const state = {
    mode: 'text',
    preset: 'three',
    style: 'neon',
    message: (input?.value || input?.dataset.defaultValue || 'SCREENS TOGETHER').trim() || 'SCREENS TOGETHER',
    speed: Number(speedInput?.value || speedInput?.dataset.defaultValue || 120),
    gap: Number(gapInput?.value || gapInput?.dataset.defaultValue || 18),
    compensate: compInput ? compInput.checked : true,
    playing: !reducedMotion,
    selected: 0,
    phase: 0,
    videoTime: 2.6,
    visible: true
  };

  let metrics = [];
  let totalSpan = 800;
  let maxH = 220;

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
    readout.textContent = `${meta.label} · ${meta.orient} · X ${startPct}% – ${endPct}%`;
  }

  function measure() {
    const wallRect = wall.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const activeItems = [];
    const metaList = presetMeta[state.preset];

    devices.forEach((dev, i) => {
      const meta = metaList[i];
      dev.hidden = !meta.active;
      if (tags[i]) tags[i].textContent = meta.label;
      if (!meta.active) return;
      const screen = dev.querySelector('.sim-screen');
      const rect = screen.getBoundingClientRect();
      if (rect.width < 4 || rect.height < 4) return;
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
    });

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
      if (state.compensate) {
        item.vx = item.physX - minPhysX;
      } else {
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
      requestAnimationFrame(() => {
        measure();
        renderFrame();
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

  devices.forEach((dev, idx) => {
    dev.addEventListener('click', () => {
      state.selected = idx;
      devices.forEach((d, i) => d.classList.toggle('is-selected', i === idx));
      updateReadout();
    });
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
    if (speedOut) speedOut.textContent = `${state.speed} pt/s`;
  });

  gapInput?.addEventListener('input', () => {
    state.gap = Number(gapInput.value);
    wall.style.setProperty('--demo-gap', `${state.gap}px`);
    if (gapOut) gapOut.textContent = `${state.gap} px`;
    measure();
    renderFrame();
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
      measure();
      renderFrame();
    }).observe(wall);
  }
  window.addEventListener('resize', () => {
    measure();
    renderFrame();
  }, { passive: true });

  syncPlayUI();
  stage.classList.add('is-canvas-live');
  measure();
  renderFrame();

  let last = performance.now();
  function loop(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (state.playing && state.visible) {
      state.phase += state.speed * dt;
      state.videoTime += dt * (state.speed / 120);
      renderFrame();
    }
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();
