/* K4Toden 1.1.0 — FX layer. Không phụ thuộc thư viện; tự tắt khi reduced-motion / màn hình cảm ứng (tuỳ hiệu ứng). */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const root = document.documentElement;
  const $ = s => document.querySelector(s);
  try { sessionStorage.setItem('k4fx', '1'); } catch (_) {}

  /* Trạng thái nhạc → class is-playing (đĩa quay, equalizer chạy) */
  const audio = $('#bgMusic');
  if (audio) {
    const sync = () => root.classList.toggle('is-playing', !audio.paused);
    ['play', 'pause', 'ended', 'emptied'].forEach(ev => audio.addEventListener(ev, sync));
    sync();
  }
  if (reduce) return;

  /* Thanh trượt dưới tab */
  (() => {
    const nav = $('#site-nav'); if (!nav) return;
    const ink = document.createElement('div'); ink.className = 'nav-ink'; nav.appendChild(ink);
    let first = true;
    const place = () => {
      const b = nav.querySelector('[aria-selected="true"]');
      if (!b || !b.offsetWidth) { ink.style.opacity = 0; return; }
      if (first) { ink.style.transition = 'none'; }
      ink.style.opacity = 1;
      ink.style.width = b.offsetWidth + 'px';
      ink.style.transform = `translateX(${b.offsetLeft}px)`;
      if (first) { void ink.offsetWidth; ink.style.transition = ''; first = false; }
    };
    new MutationObserver(place).observe(nav, { attributes: true, attributeFilter: ['aria-selected'], subtree: true });
    addEventListener('resize', place);
    (document.fonts && document.fonts.ready || Promise.resolve()).then(place);
    setTimeout(place, 900); place();
  })();

  /* Đếm số ở thanh số liệu (vd "1.200+ thành viên") */
  (() => {
    const els = [...document.querySelectorAll('[data-stat]')];
    const nf = new Intl.NumberFormat('vi-VN');
    const run = el => {
      const m = el.textContent.match(/^(\s*)(\d[\d.,]*)(.*)$/s);
      if (!m) return;
      const target = parseInt(m[2].replace(/[.,]/g, ''), 10);
      if (!Number.isFinite(target) || target < 2) return;
      el.classList.add('fx-counting');
      const t0 = performance.now(), dur = 1400;
      const tick = now => {
        const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 4);
        el.textContent = m[1] + nf.format(Math.round(target * e)) + m[3];
        if (k < 1) requestAnimationFrame(tick); else el.textContent = m[1] + m[2] + m[3];
      };
      requestAnimationFrame(tick);
    };
    if (!('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { io.unobserve(e.target); run(e.target); } }), { threshold: .6 });
    els.forEach(el => io.observe(el));
  })();

  /* Sóng lan khi đổi theme Original ↔ Gold */
  (() => {
    let was = root.classList.contains('theme-gold');
    new MutationObserver(() => {
      const now = root.classList.contains('theme-gold');
      if (now === was) return; was = now;
      const d = $('#themeSwitch'), r = d ? d.getBoundingClientRect() : { left: innerWidth / 2, top: innerHeight / 2, width: 0, height: 0 };
      const x = r.left + r.width / 2, y = r.top + r.height / 2;
      const w = document.createElement('div'); w.className = 'fx-wipe';
      w.style.background = now
        ? 'radial-gradient(circle at ' + x + 'px ' + y + 'px,rgba(255,226,150,.55),rgba(232,184,75,.28) 40%,rgba(0,0,0,0) 70%)'
        : 'radial-gradient(circle at ' + x + 'px ' + y + 'px,rgba(235,240,250,.45),rgba(160,170,190,.2) 40%,rgba(0,0,0,0) 70%)';
      document.body.appendChild(w);
      const a = w.animate([
        { clipPath: `circle(0px at ${x}px ${y}px)`, opacity: 1 },
        { clipPath: `circle(${Math.hypot(innerWidth, innerHeight)}px at ${x}px ${y}px)`, opacity: 0 }
      ], { duration: 900, easing: 'cubic-bezier(.2,.75,.25,1)' });
      a.onfinish = () => w.remove();
    }).observe(root, { attributes: true, attributeFilter: ['class'] });
  })();

  /* Ripple khi bấm nút */
  document.addEventListener('pointerdown', e => {
    const b = e.target.closest && e.target.closest('.btn, #site-nav button, .chip, .catalog-back');
    if (!b || b.disabled) return;
    const r = b.getBoundingClientRect(), s = Math.max(r.width, r.height) * 2.2;
    const sp = document.createElement('span'); sp.className = 'fx-ripple';
    sp.style.cssText = `width:${s}px;height:${s}px;left:${e.clientX - r.left - s / 2}px;top:${e.clientY - r.top - s / 2}px`;
    b.appendChild(sp); setTimeout(() => sp.remove(), 700);
  }, { passive: true });

  if (!fine) { particles(); return; }

  /* Tilt 3D cho thẻ + magnetic cho nút + parallax nền */
  const TILT = '.item, .pricing-card, .catalog-item';
  const MAG = '.hero-actions .btn, .catalog-order, .view-services, .item > .btn';
  let tCard = null, tMag = null;
  const clear = el => { el.style.transform = ''; el.style.translate = ''; el.classList.remove('fx-tilting', 'fx-mag'); };
  document.addEventListener('pointermove', e => {
    const t = e.target.closest ? e.target : null; if (!t) return;
    const mag = t.closest(MAG), card = t.closest(TILT);
    if (tMag && tMag !== mag) { clear(tMag); tMag = null; }
    if (tCard && tCard !== card) { clear(tCard); tCard = null; }
    if (mag) {
      const r = mag.getBoundingClientRect();
      mag.classList.add('fx-mag'); tMag = mag;
      mag.style.translate = `${((e.clientX - r.left) / r.width - .5) * 10}px ${((e.clientY - r.top) / r.height - .5) * 8}px`;
    }
    if (card) {
      const r = card.getBoundingClientRect(), px = (e.clientX - r.left) / r.width - .5, py = (e.clientY - r.top) / r.height - .5;
      card.classList.add('fx-tilting'); tCard = card;
      card.style.transform = `perspective(900px) rotateX(${(-py * 7).toFixed(2)}deg) rotateY(${(px * 9).toFixed(2)}deg) translateY(-5px)`;
    }
    root.style.setProperty('--fx-px', `${(-(e.clientX / innerWidth - .5) * 18).toFixed(1)}px`);
    root.style.setProperty('--fx-py', `${(-(e.clientY / innerHeight - .5) * 12).toFixed(1)}px`);
  }, { passive: true });
  root.addEventListener('pointerleave', () => {
    if (tMag) { clear(tMag); tMag = null; }
    if (tCard) { clear(tCard); tCard = null; }
  });
  particles();

  /* Hạt sáng nền (canvas). Màu đổi theo theme; tránh con trỏ; dừng khi tab ẩn. */
  function particles() {
    const cv = document.createElement('canvas'); cv.id = 'fxParticles'; cv.setAttribute('aria-hidden', 'true');
    const hp = $('.hero-photo'); (hp && hp.parentNode ? hp.parentNode.insertBefore(cv, hp.nextSibling) : document.body.appendChild(cv));
    const ctx = cv.getContext('2d'); if (!ctx) return;
    let W = 0, H = 0, dpr = 1, P = [], mx = -999, my = -999, raf = 0;
    const make = init => ({
      x: Math.random() * W, y: init ? Math.random() * H : H + 10,
      r: .6 + Math.random() * 1.8, vy: .12 + Math.random() * .38, vx: (Math.random() - .5) * .18,
      a: .15 + Math.random() * .45, ph: Math.random() * 6.28
    });
    const size = () => {
      dpr = Math.min(1.5, devicePixelRatio || 1);
      W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.round(Math.min(46, Math.max(14, W / 32)));
      while (P.length < n) P.push(make(true)); P.length = n;
    };
    addEventListener('resize', size); size();
    if (fine) document.addEventListener('pointermove', e => { mx = e.clientX; my = e.clientY; }, { passive: true });
    const frame = t => {
      ctx.clearRect(0, 0, W, H);
      const gold = root.classList.contains('theme-gold');
      const rgb = gold ? '255,208,110' : '225,232,245';
      ctx.globalCompositeOperation = 'lighter';
      for (const p of P) {
        p.y -= p.vy; p.x += p.vx + Math.sin(t / 2200 + p.ph) * .12;
        const dx = p.x - mx, dy = p.y - my, d2 = dx * dx + dy * dy;
        if (d2 < 11000) { const f = (1 - d2 / 11000) * 1.6, d = Math.sqrt(d2) || 1; p.x += dx / d * f; p.y += dy / d * f; }
        if (p.y < -10 || p.x < -10 || p.x > W + 10) Object.assign(p, make(false), { x: Math.random() * W });
        const tw = .6 + .4 * Math.sin(t / 700 + p.ph);
        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 5);
        g.addColorStop(0, `rgba(${rgb},${(p.a * tw).toFixed(3)})`); g.addColorStop(1, `rgba(${rgb},0)`);
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 5, 0, 6.2832); ctx.fill();
      }
      raf = requestAnimationFrame(frame);
    };
    const start = () => { if (!raf) raf = requestAnimationFrame(frame); };
    const stop = () => { cancelAnimationFrame(raf); raf = 0; };
    document.addEventListener('visibilitychange', () => document.hidden ? stop() : start());
    start();
  }
})();
