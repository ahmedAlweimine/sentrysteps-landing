(() => {
  const root = document.documentElement;
  const themeButton = document.querySelector('.theme-toggle');
  const menuButton = document.querySelector('.menu-toggle');
  const navigation = document.getElementById('navigation');

  function setTheme(theme) {
    root.dataset.theme = theme;
    if (themeButton) {
      themeButton.textContent = theme === 'dark' ? 'Light mode' : 'Dark mode';
      themeButton.setAttribute('aria-label', 'Switch to ' + (theme === 'dark' ? 'light' : 'dark') + ' theme');
    }
  }
  let storedTheme = null;
  try { storedTheme = localStorage.getItem('prooflog-preferred-theme'); } catch (_) {}
  setTheme(storedTheme === 'dark' ? 'dark' : 'light');

  themeButton?.addEventListener('click', () => {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    try { localStorage.setItem('prooflog-preferred-theme', next); } catch (_) {}
  });

  function closeMenu() {
    menuButton?.setAttribute('aria-expanded', 'false');
    navigation?.classList.remove('is-open');
  }
  menuButton?.addEventListener('click', () => {
    const open = menuButton.getAttribute('aria-expanded') !== 'true';
    menuButton.setAttribute('aria-expanded', String(open));
    navigation?.classList.toggle('is-open', open);
  });
  navigation?.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menuButton?.getAttribute('aria-expanded') === 'true') {
      closeMenu();
      menuButton.focus();
    }
  });
  window.matchMedia('(min-width: 1021px)').addEventListener('change', closeMenu);
})();


/* Example shift chart, rendered locally without external tracking or dependencies. */
(() => {
  const canvas = document.getElementById('shift-distance-chart');
  if (!canvas || !canvas.getContext) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const values = [12, 16, 42, 93, 178, 125, 58, 18, null, null, 14, 10];
  const root = document.documentElement;
  const panel = canvas.closest('.analytics-preview');

  function draw() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (w < 1 || h < 1) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const style = getComputedStyle(panel);
    const theme = getComputedStyle(root);
    const color = name => style.getPropertyValue('--analytics-' + name).trim();
    const muted = theme.getPropertyValue('--muted').trim();
    const grid = theme.getPropertyValue('--line').trim();
    const bg = theme.getPropertyValue('--bg').trim();
    const line = root.dataset.theme === 'dark' ? '#8fbbff' : '#245ec1';
    const left = 37, right = w - 9, top = 21, bottom = h - 29;
    const plotWidth = right - left, plotHeight = bottom - top;
    if (plotWidth < 20 || plotHeight < 20) return;
    const x = minute => left + plotWidth * minute / 60;
    const y = meters => bottom - plotHeight * meters / 200;
    ctx.clearRect(0, 0, w, h);
    const band = (a, b, fill) => {
      ctx.fillStyle = fill;
      ctx.fillRect(left, y(b), plotWidth, y(a) - y(b));
    };
    band(0, 20, 'rgba(22,160,120,.14)');
    band(20, 70, 'rgba(229,170,50,.13)');
    band(70, 200, 'rgba(220,86,97,.08)');
    ctx.fillStyle = 'rgba(135,150,168,.22)';
    ctx.fillRect(x(40), top, x(50) - x(40), plotHeight);
    ctx.font = '10.5px system-ui, sans-serif';
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'right';
    for (const tick of [0, 50, 100, 150, 200]) {
      ctx.strokeStyle = grid;
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(left, y(tick)); ctx.lineTo(right, y(tick)); ctx.stroke();
      ctx.fillStyle = muted;
      ctx.fillText(String(tick), left - 6, y(tick));
    }
    ctx.fillStyle = muted;
    ctx.textAlign = 'left';
    ctx.fillText('Meters', 0, 7);
    for (const [threshold, tone] of [[20, 'green'], [70, 'yellow']]) {
      ctx.strokeStyle = color(tone);
      ctx.setLineDash([4, 4]);
      ctx.beginPath(); ctx.moveTo(left, y(threshold)); ctx.lineTo(right, y(threshold)); ctx.stroke();
    }
    ctx.setLineDash([]);
    ctx.strokeStyle = line;
    ctx.lineWidth = 2.4;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.beginPath();
    let previous = false;
    values.forEach((value, i) => {
      if (value === null) { previous = false; return; }
      const px = x(i * 5 + 2.5), py = y(value);
      if (previous) ctx.lineTo(px, py); else ctx.moveTo(px, py);
      previous = true;
    });
    ctx.stroke();
    values.forEach((value, i) => {
      if (value === null) return;
      const tone = value <= 20 ? 'green' : value <= 70 ? 'yellow' : 'red';
      ctx.beginPath();
      ctx.arc(x(i * 5 + 2.5), y(value), 4, 0, Math.PI * 2);
      ctx.fillStyle = color(tone); ctx.fill();
      ctx.strokeStyle = bg; ctx.lineWidth = 1.2; ctx.stroke();
    });
    ctx.fillStyle = muted;
    ctx.textAlign = 'center';
    if (x(50) - x(40) >= 44) ctx.fillText('No data', x(45), top + 13);
    const ticks = w < 415 ? [0, 30, 60] : [0, 15, 30, 45, 60];
    ticks.forEach(t => {
      ctx.textAlign = t === 0 ? 'left' : t === 60 ? 'right' : 'center';
      ctx.fillText(t === 60 ? '9:00 AM' : (t === 0 ? '8:00 AM' : '8:' + String(t).padStart(2, '0')), x(t), bottom + 17);
    });
  }
  if (typeof ResizeObserver !== 'undefined') new ResizeObserver(draw).observe(canvas);
  else window.addEventListener('resize', draw);
  new MutationObserver(draw).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  draw();
})();
