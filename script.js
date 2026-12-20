/* ============ CẤU HÌNH — sửa nội dung ở đây (nội dung hiện tại là mẫu) ============ */
const CONFIG = {
  handle: '@itsk4to',
  discordInvite: 'https://discord.gg/itsk4toofficial',          // link custom (vanity) — dùng cho nút Tham gia và liên hệ
  discordInviteBackup: 'https://discord.gg/tSqT5YkkzT',         // link dự phòng (vĩnh viễn), dùng khi cần
  tiktokUrl: 'https://www.tiktok.com/@itsk4to',
  contactUrl: 'https://discord.gg/itsk4toofficial', // nơi khách vào Discord để nhắn đặt role / mua hàng
  memberOrderEndpoint: '/.netlify/functions/member-order', // server xác thực thành viên + tính giá + cấp mã xác minh
  zaloPhone: '0356955681',   // khách bấm đặt hàng → sao chép nội dung đơn rồi mở chat Zalo này
  discordHandle: 'katomcvn', // tài khoản Discord của chủ server (role Discord)
  ticketChannelUrl: 'https://discord.com/channels/1504276198111445164/1548018243002961930', // kênh nhận đơn: chỉ mở được khi khách đã ở trong server
  discordUserId: '875320426711117844', // ID số của tài khoản trên → nút mở thẳng hồ sơ để nhắn riêng
  discord: {
    clientId: '1529021110509764709',
    redirectUri: 'https://k4toden.xyz/',
    scopes: 'identify guilds',                    // identify = thông tin user, guilds = kiểm tra thành viên server
    guildId: '1504276198111445164'                // ID server K4TO — dùng kiểm tra thành viên để mở giá thành viên
  },
  stats: ['1.200+ thành viên Discord', 'Giao hàng trong vài phút', 'Nhận dịch vụ mỗi ngày'], // số liệu mẫu, thay bằng số thật
  events: [
    { date: '2026-12-24T20:00:00+07:00', title: 'Game night Giáng Sinh', desc: 'Chơi chung, có quà cho top người chơi.' },
    { date: '2026-12-31T21:00:00+07:00', title: 'Countdown năm mới', desc: 'Voice chung đếm ngược, giveaway lúc 0h.' }
  ],
  shop: {
    discord: { label: 'Discord', items: [
      { name: 'Giới thiệu Role', desc: 'Các role donate giúp hỗ trợ server và nhận quyền lợi tương ứng. Role Custom là role tự thiết kế theo ý bạn.', price: '', isDesc: true },
      { name: 'Role Support', desc: 'Role hỗ trợ thành viên server.', price: 10000, img: 'role-support.png', color: '#b45309', isDonate: true },
      { name: 'Role Premium', desc: 'Role Premium với quyền lợi nâng cao.', price: 50000, img: 'role-premium.png', color: '#22c55e', isDonate: true },
      { name: 'Role Premium+', desc: 'Role Premium+ cao cấp.', price: 100000, img: 'role-2.png', color: '#3b82f6', isDonate: true },
      { name: 'Role Elite', desc: 'Role Elite cao nhất.', price: 150000, img: 'role-elite.png', color: '#a855f7', isDonate: true },
      { name: 'Role Custom', desc: 'Role tùy chỉnh theo yêu cầu của bạn.', price: 5000, unit: '/role', isCustom: true }
    ]},
    delta: window.K4_CATALOG.delta,
    other: { label: 'Khác', items: [
      { name: 'Đặt riêng', desc: 'Cần thứ gì khác? Nhắn mình để báo giá.', price: 'Liên hệ' }
    ]}
  }
};

/* ============ Tiện ích ============ */
const $ = s => document.querySelector(s);
const fmt = new Intl.NumberFormat('vi-VN');
const money = (p, from, unit) => typeof p === 'number' ? `${from ? 'Từ ' : ''}${fmt.format(p)}đ${unit || ''}` : p;
function btn(label, href, cls = 'btn-ghost') {
  const a = document.createElement('a');
  a.className = 'btn ' + cls; a.href = href; a.target = '_blank'; a.rel = 'noopener';
  a.textContent = label;
  return a;
}
function card({ name, desc, price, from, unit, was, tag, img, color, isDesc, isDonate, isCustom }, label) {
  const el = document.createElement('article');
  el.className = 'item spot' + (color ? ' has-glow' : '') + (isDesc ? ' desc-only' : '');
  if (color) el.style.setProperty('--glow', color);
  el.innerHTML = `
    ${img ? `<img class="role-img" src="${img}" alt="">` : ''}
    ${tag ? '<span class="tag"></span>' : ''}
    <h3></h3><p></p>
    ${!isDesc ? `<div class="price-row"><span class="price"></span>${was ? '<s class="was"></s>' : ''}</div>` : ''}
  `;
  if (tag) el.querySelector('.tag').textContent = tag;
  el.querySelector('h3').textContent = name;
  el.querySelector('p').textContent = desc;
  if (!isDesc) {
    el.querySelector('.price').textContent = money(price, from, unit);
    if (was) el.querySelector('.was').textContent = money(was);
    const btnLabel = isDonate ? 'Donate' : (isCustom ? 'Mua Role' : label);
    const orderBtn = document.createElement('button');
    orderBtn.className = 'btn btn-solid';
    orderBtn.type = 'button';
    orderBtn.textContent = btnLabel;
    orderBtn.addEventListener('click', () => openOrder({ name, desc, price, unit, from, isDonate, isCustom, channel: 'discord' }));
    el.appendChild(orderBtn);
  }
  return el;
}

/* ============ Link + tên ============ */
document.querySelectorAll('[data-discord]').forEach(a => { a.href = CONFIG.discordInvite; });
document.querySelectorAll('[data-tiktok]').forEach(a => { a.href = CONFIG.tiktokUrl; });
document.querySelectorAll('[data-handle]').forEach(e => { e.textContent = CONFIG.handle; });

(async () => { // số người online (chỉ chạy khi đã thay link mời thật)
  const code = CONFIG.discordInvite.split('/').pop();
  if (!code || code === 'your-invite') return;
  try {
    const d = await (await fetch(`https://discord.com/api/v9/invites/${code}?with_counts=true`)).json();
    if (d.approximate_presence_count) $('#onlineText').textContent = `${d.approximate_presence_count.toLocaleString('vi-VN')} đang online`;
  } catch (_) {}
})();

/* ============ Render nội dung ============ */
(function events() {
  const box = $('#eventList'), now = Date.now();
  const list = CONFIG.events.map(e => ({ ...e, ts: new Date(e.date).getTime() }))
    .filter(e => e.ts > now - 3 * 3600e3).sort((a, b) => a.ts - b.ts);
  if (!list.length) { box.innerHTML = '<div class="spot empty">Chưa có sự kiện sắp tới. Vào Discord để nhận thông báo sớm nhất.</div>'; return; }
  list.forEach(e => {
    const d = new Date(e.ts);
    const days = Math.floor((new Date(d).setHours(0,0,0,0) - new Date().setHours(0,0,0,0)) / 864e5);
    const el = document.createElement('article');
    el.className = 'event spot';
    el.innerHTML = '<div class="date"><b></b><small></small></div><div><h3></h3><p></p><div class="when"></div></div><span class="count"></span>';
    el.querySelector('b').textContent = d.getDate();
    el.querySelector('small').textContent = `Th${d.getMonth() + 1}`;
    el.querySelector('h3').textContent = e.title;
    el.querySelector('p').textContent = e.desc;
    el.querySelector('.when').textContent = d.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }) + ' • ' + d.toLocaleDateString('vi-VN', { weekday: 'long' });
    const c = el.querySelector('.count');
    c.textContent = days <= 0 ? 'Hôm nay' : days === 1 ? 'Ngày mai' : `Còn ${days} ngày`;
    if (days <= 1) c.classList.add('soon');
    box.appendChild(el);
  });
})();

document.querySelectorAll('[data-stat]').forEach(e => { e.textContent = CONFIG.stats[e.dataset.stat] || ''; });

/* ============ Tab chính + tab nhỏ trong Shop (có link #shop/delta) ============ */
const TABS = ['bio', 'community', 'services', 'shop'];
const nav = $('#site-nav'), stage = $('.stage');
const subEl = $('#subtabs'), shopGrid = $('#shopGrid');
let curSub = Object.keys(CONFIG.shop).find(k => k !== 'discord') || Object.keys(CONFIG.shop)[0], current = null;

Object.entries(CONFIG.shop).forEach(([key, v]) => {
  if (key === 'discord') return; // Discord đã chuyển sang tab Dịch vụ
  const b = document.createElement('button');
  b.className = 'chip'; b.role = 'tab'; b.dataset.sub = key; b.textContent = v.label;
  b.addEventListener('click', () => { location.hash = `#shop/${key}`; });
  subEl.appendChild(b);
});
function renderShop(key, animate) {
  curSub = key;
  subEl.querySelectorAll('.chip').forEach(b => b.setAttribute('aria-selected', b.dataset.sub === key));

  if (key === 'delta') {
    renderDeltaPricing();
  } else {
    shopGrid.className = 'grid';
    shopGrid.replaceChildren(...CONFIG.shop[key].items.map(p => card(p, 'Mua')));
  }

  if (animate) { shopGrid.classList.remove('swap'); void shopGrid.offsetWidth; shopGrid.classList.add('swap'); }
}

function getPrice(base, isMember) {
  return isMember ? base : window.K4_CATALOG.publicPrice(base);
}

function renderDeltaPricing() {
  shopGrid.className = 'pricing-grid';
  const makeCard = (title, subtitle, badge, route, featured) => {
    const div = document.createElement('article');
    div.className = 'pricing-card' + (featured ? ' featured' : '');
    div.innerHTML = `
      ${badge ? `<div class="pricing-badge">${badge}</div>` : ''}
      <div class="pricing-eyebrow">${title}</div>
      <div class="pricing-sub">${subtitle}</div>
      <button class="btn ${featured ? 'btn-solid' : 'btn-ghost'} view-services" type="button">Xem dịch vụ <span aria-hidden="true">↗</span></button>
    `;
    div.querySelector('button').addEventListener('click', () => {
      if (route === 'member' && !window.discordUser) {
        alert('Bạn cần đăng nhập Discord để xem giá dành cho thành viên.');
        startLogin();
        return;
      }
      if (route === 'member' && !window.discordUser.isMember) {
        alert('Giá thành viên chỉ dành cho người đã tham gia server Discord K4TO. Hãy tham gia server rồi đăng nhập lại.');
        return;
      }
      location.hash = `#shop/delta/${route}`;
    });
    return div;
  };

  shopGrid.replaceChildren(
    makeCard('Thành viên Discord', 'Bảng giá ưu đãi dành riêng cho thành viên đã đăng nhập.', 'MEMBER PRICE', 'member', true),
    makeCard('Khách thông thường', 'Xem bảng giá công khai và gửi yêu cầu đặt dịch vụ.', '', 'public', false)
  );

  const owner = document.createElement('div');
  owner.className = 'owner-info';
  owner.innerHTML = `
    <img src="duc-beo.jpg" alt="Đức Béo" onerror="this.style.display='none'">
    <div class="owner-copy"><strong>Đức Béo</strong><span class="owner-role">Phụ trách Shop Delta Force</span>
      <div class="owner-links"><span><b>Zalo</b> 0356955681</span><span><b>Discord</b> nnd6267</span></div>
    </div>`;
  shopGrid.appendChild(owner);
}

function renderDeltaCatalog(type) {
  const isMember = type === 'member';
  const items = CONFIG.shop.delta.items;
  shopGrid.className = 'delta-catalog';
  const page = document.createElement('div');
  page.className = 'catalog-page';
  page.innerHTML = `
    <div class="catalog-topline">
      <button class="catalog-back" type="button"><span aria-hidden="true">←</span> Quay lại Shop</button>
      <span class="catalog-mode">${isMember ? 'MEMBER ACCESS' : 'PUBLIC SHOP'}</span>
    </div>
    <div class="catalog-heading">
      <span class="catalog-kicker">K4TO DEN / DELTA FORCE</span>
      <h2>Dịch vụ <em>Delta Force</em></h2>
      <p>${isMember ? '🎉 Đặc quyền thành viên Discord: bảng giá ưu đãi dành riêng cho thành viên server. Cảm ơn bạn đã đồng hành cùng cộng đồng K4TO.' : 'Tìm dịch vụ Delta Force bạn cần với thông tin và mức giá minh bạch. Tham gia Discord để nhận ưu đãi riêng dành cho thành viên.'} Chọn dịch vụ, nhấn <strong>Đặt hàng</strong> và gửi yêu cầu — shop sẽ hỗ trợ bạn sớm nhất có thể.</p>
    </div>
    <div class="catalog-list"></div>
  `;
  page.querySelector('.catalog-back').addEventListener('click', () => { location.hash = '#shop/delta'; });
  const list = page.querySelector('.catalog-list');
  items.forEach((it, index) => {
    const price = isMember ? it.price : getPrice(it.price, false);
    const priceText = typeof price === 'number' ? money(price, false, it.unit) : price;
    const row = document.createElement('article');
    row.className = 'catalog-item spot';
    row.innerHTML = `
      <div class="catalog-index">${String(index + 1).padStart(2, '0')}</div>
      <div class="catalog-info"><h3></h3><p></p><span class="catalog-price"></span></div>
      <button class="btn btn-solid catalog-order" type="button">Đặt hàng <span aria-hidden="true">↗</span></button>
    `;
    row.querySelector('h3').textContent = it.name;
    row.querySelector('p').textContent = it.desc || 'Dịch vụ Delta Force';
    row.querySelector('.catalog-price').textContent = priceText;
    row.querySelector('.catalog-order').addEventListener('click', () => {
      if (isMember && !(window.discordUser && window.discordUser.isMember)) {
        alert('Giá thành viên chỉ dành cho thành viên server Discord đã đăng nhập.');
        location.hash = '#shop/delta';
        return;
      }
      openOrder({
        id: it.id,
        name: it.name + (isMember ? ' (Thành viên)' : ''),
        desc: it.desc || '',
        price,
        unit: it.unit,
        from: false,
        isMember,
        channel: 'zalo'
      });
    });
    list.appendChild(row);
  });
  shopGrid.replaceChildren(page);
}

function setMenu(o) {
  document.body.classList.toggle('menu-open', o);
  const b = $('.burger');
  b.setAttribute('aria-expanded', o ? 'true' : 'false');
  b.setAttribute('aria-label', o ? 'Đóng menu' : 'Mở menu');
}
function apply() {
  let [t, s, view] = location.hash.slice(1).split('/');
  const tab = TABS.includes(t) ? t : 'bio';
  if (view === 'member' && !(window.discordUser && window.discordUser.isMember)) {
    if (window.authDone) { location.hash = '#shop/delta'; return; } // đã biết chưa phải thành viên
    view = undefined; // chưa đăng nhập xong: hiện bảng chọn, apply() sẽ chạy lại sau khi xác thực
  }
  if (tab === 'shop') {
    const k = CONFIG.shop[s] ? s : curSub;
    if (k !== curSub || current !== 'shop') renderShop(k, current === 'shop');
    if (k === 'delta' && (view === 'member' || view === 'public')) renderDeltaCatalog(view);
    else if (k === 'delta' && !view && current === 'shop' && k === curSub && shopGrid.querySelector('.catalog-page')) renderDeltaPricing();
  }
  if (tab !== current) {
    document.querySelectorAll('.panel').forEach(p => {
      const on = p.dataset.panel === tab;
      p.hidden = !on; p.classList.remove('active');
      if (on) { void p.offsetWidth; p.classList.add('active'); }
    });
    nav.querySelectorAll('[data-tab]').forEach(b => b.setAttribute('aria-selected', b.dataset.tab === tab));
    document.body.dataset.tab = tab;
    stage.scrollTop = 0; scrollTo(0, 0);
    current = tab;
    if (tab === 'services') renderDiscordRoles();
  }
  setMenu(false);
}
nav.addEventListener('click', e => { const b = e.target.closest('[data-tab]'); if (b) location.hash = '#' + b.dataset.tab; });
nav.addEventListener('keydown', e => {
  if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
  const next = TABS[(TABS.indexOf(current) + (e.key === 'ArrowRight' ? 1 : -1) + TABS.length) % TABS.length];
  location.hash = '#' + next;
  nav.querySelector(`[data-tab="${next}"]`).focus();
});
document.addEventListener('click', e => { const g = e.target.closest('[data-go]'); if (g) location.hash = '#' + g.dataset.go; });
addEventListener('hashchange', apply);
apply();

/* Menu điện thoại */
$('.burger').addEventListener('click', () => setMenu(!document.body.classList.contains('menu-open')));
$('.menu-backdrop').addEventListener('click', () => setMenu(false));
document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });
matchMedia('(min-width:901px)').addEventListener('change', m => { if (m.matches) setMenu(false); });

/* Vào trang: gắn is-in khi animation xong, và dự phòng nếu animation không chạy */
(function appear() {
  const els = [...document.querySelectorAll('.appear, .hero-photo')];
  els.forEach(el => el.addEventListener('animationend', e => { if (e.target === el) el.classList.add('is-in'); }, { once: true }));
  requestAnimationFrame(() => requestAnimationFrame(() => {
    let ok = false;
    try { ok = document.querySelector('.appear').getAnimations().some(x => x.playState === 'running' || x.playState === 'finished'); } catch (_) {}
    if (!ok) els.forEach(el => el.classList.add('is-in'));
  }));
})();

/* ============ Hiệu ứng ============ */
document.addEventListener('pointermove', e => { // ánh sáng + viền theo con trỏ
  const c = e.target.closest && e.target.closest('.spot');
  if (!c) return;
  const r = c.getBoundingClientRect();
  c.style.setProperty('--mx', `${e.clientX - r.left}px`);
  c.style.setProperty('--my', `${e.clientY - r.top}px`);
});

/* ============ Nền sóng (video) ============ */
(function wave() {
  const v = $('#wave');
  const fallback = () => document.documentElement.classList.add('no-video');
  v.addEventListener('error', fallback);
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { v.removeAttribute('autoplay'); v.pause(); }
  else { const p = v.play(); if (p && p.catch) p.catch(() => {}); }
  document.addEventListener('visibilitychange', () => { if (document.hidden) v.pause(); else if (!matchMedia('(prefers-reduced-motion: reduce)').matches) v.play().catch(() => {}); });
})();

/* ============ K4TO MUSIC PLAYER ============ */
(() => {
  const audio = document.getElementById('bgMusic');
  const player = document.getElementById('musicPlayer');
  const playBtn = document.getElementById('musicBtn');
  const closeBtn = document.getElementById('musicClose');
  const select = document.getElementById('musicSelect');
  const fileInput = document.getElementById('musicFile');
  const volume = document.getElementById('musicVolume');
  const label = document.getElementById('musicTrackLabel');
  if (!audio || !player || !playBtn) return;

  let currentObjectUrl = null;
  let activeTrack = 'site';
  let userPaused = false;   // người dùng chủ động bấm tạm dừng → không tự phát lại
  let autoStarted = false;  // chỉ tự phát một lần ở lần tương tác đầu tiên
  let switchToken = 0;
  audio.volume = 0.55;
  const paintPlay = () => {
    playBtn.textContent = audio.paused ? '▶' : 'Ⅱ';
  };
  const play = () => audio.play().then(paintPlay).catch(paintPlay);
  playBtn.addEventListener('click', () => {
    if (audio.paused) { userPaused = false; play(); }
    else { userPaused = true; audio.pause(); }
  });
  audio.addEventListener('play', paintPlay);
  audio.addEventListener('pause', paintPlay);
  closeBtn.addEventListener('click', () => player.classList.remove('is-open'));
  volume.addEventListener('input', () => { audio.volume = Number(volume.value); });

  function releaseLocalFile() {
    if (currentObjectUrl) { URL.revokeObjectURL(currentObjectUrl); currentObjectUrl = null; }
  }

  function switchTrack(track, src, trackLabel) {
    const token = ++switchToken;
    // Mỗi lần đổi theme, bài nhạc của theme đích phát lại từ đầu.
    audio.pause();
    releaseLocalFile();
    activeTrack = track;
    label.textContent = trackLabel;
    select.value = track === 'gold-theme' ? 'gold-theme' : 'site';
    audio.src = src;
    audio.load();

    const restartAndPlay = () => {
      if (token !== switchToken) return;
      try { audio.currentTime = 0; } catch (_) {}
      if (!userPaused) play(); // tôn trọng việc người dùng đã tạm dừng
    };
    if (audio.readyState >= 1) restartAndPlay();
    else audio.addEventListener('loadedmetadata', restartAndPlay, { once: true });
  }

  function activateThemeTrack() {
    if (activeTrack === 'gold-theme') return;
    switchTrack('gold-theme', 'delta-subrosa-theme.mp3', 'Delta Force — DAWN');
  }

  function restorePreviousTrack() {
    if (activeTrack !== 'gold-theme') return;
    switchTrack('site', 'music.mp3', 'Delta Force — BEYOND THE STARS');
  }

  // API dùng chung với nút đổi giao diện để màu sắc và nhạc luôn đồng bộ.
  window.K4TOMusicTheme = {
    activate: activateThemeTrack,
    restore: restorePreviousTrack
  };

  select.addEventListener('change', () => {
    const requested = select.value;
    if (requested === 'gold-theme') {
      if (window.K4TOTheme) window.K4TOTheme.setGoldMode(true);
      else select.value = activeTrack;
      return;
    }
    // Chọn nhạc thường sẽ đưa giao diện về chế độ mặc định trước
    // (việc này tự chuyển về music.mp3 nếu đang ở Gold).
    const wasGold = window.K4TOTheme && window.K4TOTheme.isGoldMode();
    if (wasGold) window.K4TOTheme.setGoldMode(false);
    if (requested === 'local') {
      select.value = 'local';
      fileInput.click();
      return;
    }
    select.value = 'site';
    if (wasGold) return; // restorePreviousTrack đã tải và phát music.mp3
    if (activeTrack !== 'site') {
      switchToken++;
      releaseLocalFile();
      audio.src = 'music.mp3'; activeTrack = 'site';
      label.textContent = 'Delta Force — BEYOND THE STARS';
    }
    userPaused = false;
    play();
  });

  fileInput.addEventListener('change', () => {
    const file = fileInput.files && fileInput.files[0];
    const back = () => { select.value = activeTrack === 'local' ? 'local' : (activeTrack === 'gold-theme' ? 'gold-theme' : 'site'); };
    if (!file || !file.type.startsWith('audio/')) { back(); return; }
    switchToken++;
    releaseLocalFile();
    currentObjectUrl = URL.createObjectURL(file);
    audio.src = currentObjectUrl; activeTrack = 'local';
    label.textContent = file.name.length > 28 ? file.name.slice(0, 25) + '…' : file.name;
    select.value = 'local';
    userPaused = false;
    play();
  });
  document.getElementById('musicPrev').addEventListener('click', () => { audio.currentTime = 0; userPaused = false; play(); });
  document.getElementById('musicNext').addEventListener('click', () => {
    if (activeTrack === 'site') { select.value = 'local'; fileInput.click(); }
    else { audio.currentTime = 0; userPaused = false; play(); }
  });

  // Kéo thả trình phát và nút mở nhạc; lưu vị trí trên thiết bị.
  const makeDraggable = (element, handle, storageKey) => {
    if (!element || !handle) return;
    const clampPosition = () => {
      const r = element.getBoundingClientRect();
      const x = Math.max(8, Math.min(innerWidth - r.width - 8, r.left));
      const y = Math.max(8, Math.min(innerHeight - r.height - 8, r.top));
      element.style.left = `${x}px`; element.style.top = `${y}px`;
      element.style.right = 'auto'; element.style.bottom = 'auto';
    };
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) || 'null');
      if (saved && Number.isFinite(saved.x) && Number.isFinite(saved.y)) {
        element.style.left = `${Math.max(8, Math.min(innerWidth - element.offsetWidth - 8, saved.x))}px`;
        element.style.top = `${Math.max(8, Math.min(innerHeight - element.offsetHeight - 8, saved.y))}px`;
        element.style.right = 'auto'; element.style.bottom = 'auto';
      }
    } catch (_) {}
    let pointerId = null, dx = 0, dy = 0;
    handle.addEventListener('pointerdown', e => {
      if (e.target.closest('button')) return;
      pointerId = e.pointerId;
      const r = element.getBoundingClientRect(); dx = e.clientX - r.left; dy = e.clientY - r.top;
      handle.setPointerCapture(pointerId); element.classList.add('is-dragging');
    });
    handle.addEventListener('pointermove', e => {
      if (pointerId !== e.pointerId) return;
      const x = Math.max(8, Math.min(innerWidth - element.offsetWidth - 8, e.clientX - dx));
      const y = Math.max(8, Math.min(innerHeight - element.offsetHeight - 8, e.clientY - dy));
      element.style.left = `${x}px`; element.style.top = `${y}px`;
      element.style.right = 'auto'; element.style.bottom = 'auto';
    });
    const stop = e => {
      if (pointerId !== e.pointerId) return;
      pointerId = null; element.classList.remove('is-dragging');
      const r = element.getBoundingClientRect();
      try { localStorage.setItem(storageKey, JSON.stringify({x:r.left,y:r.top})); } catch (_) {}
    };
    handle.addEventListener('pointerup', stop); handle.addEventListener('pointercancel', stop);
    window.addEventListener('resize', clampPosition);
  };
  makeDraggable(player, document.getElementById('musicDragHandle'), 'k4to-music-position');

  // Không tự phát khi vừa mở website.
  // Lần tương tác đầu tiên với một nút/liên kết bất kỳ (ngoài Music Player) sẽ bắt đầu nhạc.
  // Sau đó nhạc chỉ do Music Player điều khiển, nên bấm tạm dừng sẽ không bị bật lại.
  document.addEventListener('click', event => {
    const control = event.target.closest('button, [role="button"], a');
    if (!control || control.closest('#musicPlayer')) return;
    if (autoStarted || userPaused) return;
    autoStarted = true;
    if (audio.paused) play();
  }, true);

  paintPlay();
  // Original Mode + music.mp3 là trạng thái mặc định; chờ người dùng nhấn nút.
})();

/* ============ GIAO DIỆN DELTA FORCE VÀNG–ĐEN ============ */
(() => {
  const button = document.getElementById('themeSwitch');
  if (!button) return;
  const root = document.documentElement;
  const themeMeta = document.querySelector('meta[name="theme-color"]');
  const positionKey = 'k4to-theme-switch-position';
  let goldMode = false;
  root.classList.remove('theme-gold');
  button.classList.remove('is-gold');
  button.setAttribute('aria-pressed', 'false');
  let pointerId = null, downX = 0, downY = 0, offsetX = 0, offsetY = 0;
  let dragged = false, suppressClick = false;

  function setGoldMode(enabled) {
    enabled = Boolean(enabled);
    if (enabled === goldMode) return;
    goldMode = enabled;
    root.classList.toggle('theme-gold', goldMode);
    button.classList.toggle('is-gold', goldMode);
    button.title = goldMode ? 'Gold Mode · Nhấn tâm đĩa để mở nhạc · Nhấn ngoài tâm để đổi lại' : 'Original Mode · Nhấn tâm đĩa để mở nhạc · Nhấn ngoài tâm để đổi giao diện';
    button.setAttribute('aria-pressed', String(goldMode));
    button.setAttribute('aria-label', goldMode ? 'Trở về Original Mode; nhấn tâm đĩa để mở menu âm thanh' : 'Đổi sang Gold Mode; nhấn tâm đĩa để mở menu âm thanh');
    if (themeMeta) themeMeta.content = goldMode ? '#090703' : '#000000';
    if (goldMode) {
      if (window.K4TOMusicTheme) window.K4TOMusicTheme.activate();
    } else if (window.K4TOMusicTheme) {
      window.K4TOMusicTheme.restore();
    }
  }

  button.setAttribute('aria-label', 'Đổi sang giao diện vàng đen; nhấn tâm đĩa để mở menu âm thanh');
  button.title = 'Nhấn đĩa để đổi giao diện · Nhấn tâm đĩa để mở nhạc';

  window.K4TOTheme = {
    setGoldMode,
    toggle: () => setGoldMode(!goldMode),
    isGoldMode: () => goldMode
  };

  // Mặc định đặt phía trên khu vực bản quyền; người dùng có thể kéo đi bất kỳ vị trí nào.
  try {
    const saved = JSON.parse(localStorage.getItem(positionKey) || 'null');
    if (saved && Number.isFinite(saved.x) && Number.isFinite(saved.y)) {
      const x = Math.max(8, Math.min(innerWidth - button.offsetWidth - 8, saved.x));
      const y = Math.max(8, Math.min(innerHeight - button.offsetHeight - 8, saved.y));
      button.style.left = `${x}px`; button.style.top = `${y}px`;
      button.style.right = 'auto'; button.style.bottom = 'auto';
    }
  } catch (_) {}

  const isDiscCenter = e => {
    if (!Number.isFinite(e.clientX) || !Number.isFinite(e.clientY)) return false;
    const r = button.getBoundingClientRect();
    return Math.hypot(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2)) <= 15;
  };

  button.addEventListener('pointerdown', e => {
    if (isDiscCenter(e)) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    pointerId = e.pointerId; dragged = false;
    downX = e.clientX; downY = e.clientY;
    const r = button.getBoundingClientRect(); offsetX = e.clientX - r.left; offsetY = e.clientY - r.top;
    button.setPointerCapture(pointerId);
    button.classList.add('is-dragging');
  });
  button.addEventListener('pointermove', e => {
    if (pointerId !== e.pointerId) return;
    if (Math.hypot(e.clientX - downX, e.clientY - downY) > 5) dragged = true;
    if (!dragged) return;
    const x = Math.max(8, Math.min(innerWidth - button.offsetWidth - 8, e.clientX - offsetX));
    const y = Math.max(8, Math.min(innerHeight - button.offsetHeight - 8, e.clientY - offsetY));
    button.style.left = `${x}px`; button.style.top = `${y}px`;
    button.style.right = 'auto'; button.style.bottom = 'auto';
  });
  const finishDrag = e => {
    if (pointerId !== e.pointerId) return;
    pointerId = null; button.classList.remove('is-dragging');
    if (dragged) {
      const r = button.getBoundingClientRect();
      try { localStorage.setItem(positionKey, JSON.stringify({x:r.left,y:r.top})); } catch (_) {}
      suppressClick = true;
      window.setTimeout(() => { suppressClick = false; }, 0);
    }
  };
  button.addEventListener('pointerup', finishDrag);
  button.addEventListener('pointercancel', finishDrag);
  const musicPlayer = document.getElementById('musicPlayer');
  const openMusicMenu = e => {
    e.preventDefault();
    if (musicPlayer) musicPlayer.classList.toggle('is-open');
  };
  button.addEventListener('click', e => {
    if (suppressClick) { e.preventDefault(); return; }
    if (isDiscCenter(e)) { openMusicMenu(e); return; }
    setGoldMode(!goldMode);
  });
  button.addEventListener('keydown', e => {
    if (e.shiftKey && (e.key === 'F10' || e.key === 'Enter')) openMusicMenu(e);
  });
  window.addEventListener('resize', () => {
    if (!button.style.left || !button.style.top) return;
    const r = button.getBoundingClientRect();
    const x = Math.max(8, Math.min(innerWidth - r.width - 8, r.left));
    const y = Math.max(8, Math.min(innerHeight - r.height - 8, r.top));
    button.style.left = `${x}px`; button.style.top = `${y}px`;
  });
})();

/* PC cursor aura — disabled on touch devices and reduced-motion preference. */
(() => {
  const aura = document.getElementById('cursorAura');
  if (!aura || !matchMedia('(hover: hover) and (pointer: fine)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  let raf = 0, x = 0, y = 0;
  document.addEventListener('pointermove', e => {
    x = e.clientX; y = e.clientY;
    if (raf) return;
    raf = requestAnimationFrame(() => {
      aura.style.transform = `translate3d(${x - 110}px, ${y - 110}px, 0)`;
      aura.classList.add('is-visible'); raf = 0;
    });
  }, { passive: true });
  document.addEventListener('pointerleave', () => aura.classList.remove('is-visible'));
})();

/* ============ Discord OAuth2 Login (Implicit Grant) ============ */
const DISCORD = CONFIG.discord || {};
const TOKEN_KEY = 'k4to_discord_token';
const USER_KEY = 'k4to_discord_user';

function getRedirectUri() {
  return DISCORD.redirectUri || (location.origin + location.pathname);
}

function getAuthUrl() {
  const state = (crypto.getRandomValues ? Array.from(crypto.getRandomValues(new Uint8Array(16)), b => b.toString(16).padStart(2, '0')).join('') : Math.random().toString(36).slice(2) + Date.now().toString(36));
  try {
    sessionStorage.setItem('k4to_oauth_state', state);
    sessionStorage.setItem('k4to_return_hash', location.hash.startsWith('#access_token') ? '' : location.hash);
  } catch (_) {}
  const params = new URLSearchParams({
    client_id: DISCORD.clientId,
    redirect_uri: getRedirectUri(),
    response_type: 'token',
    scope: DISCORD.scopes || 'identify',
    state
  });
  return `https://discord.com/api/oauth2/authorize?${params}`;
}

function saveToken(token, expiresIn) {
  const data = { token, expires: Date.now() + (expiresIn || 604800) * 1000 };
  try { localStorage.setItem(TOKEN_KEY, JSON.stringify(data)); } catch (_) {}
}

function getStoredToken() {
  try {
    const raw = localStorage.getItem(TOKEN_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw);
    if (data.expires && Date.now() > data.expires - 60000) {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
      return null;
    }
    return data.token;
  } catch { return null; }
}

async function fetchDiscordUser(token) {
  const res = await fetch('https://discord.com/api/users/@me', {
    headers: { Authorization: `Bearer ${token}` }
  });
  if (!res.ok) throw new Error('Failed to fetch user');
  return await res.json();
}

async function checkIsMember(token) {
  if (!DISCORD.guildId) return false;
  try {
    const res = await fetch('https://discord.com/api/users/@me/guilds', {
      headers: { Authorization: `Bearer ${token}` }
    });
    if (!res.ok) return false;
    const guilds = await res.json();
    return guilds.some(g => g.id === DISCORD.guildId);
  } catch { return false; }
}

function updateLoginUI(user) {
  const btn = document.getElementById('discordLogin');
  if (!btn) return;
  if (user) {
    const avatar = user.avatar
      ? `https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.png?size=32`
      : `https://cdn.discordapp.com/embed/avatars/${parseInt(user.discriminator || '0') % 5}.png`;
    const img = document.createElement('img');
    img.src = avatar; img.alt = '';
    img.style.cssText = 'width:22px;height:22px;border-radius:50%;margin-right:6px;vertical-align:middle';
    btn.replaceChildren(img, document.createTextNode(' ' + (user.global_name || user.username || '')));
    btn.onclick = logout;
    btn.title = 'Đăng xuất';
  } else {
    btn.textContent = 'Đăng nhập Discord';
    btn.onclick = startLogin;
    btn.title = '';
  }
}

function startLogin() {
  if (!DISCORD.clientId || DISCORD.clientId === 'YOUR_DISCORD_CLIENT_ID') {
    alert('Chưa cấu hình Discord Client ID.\nMở script.js và điền CONFIG.discord.clientId');
    return;
  }
  location.href = getAuthUrl();
}

function logout() {
  try { localStorage.removeItem(TOKEN_KEY); localStorage.removeItem(USER_KEY); } catch (_) {}
  updateLoginUI(null);
  location.reload();
}

async function handleAuth() {
  let freshToken = null;
  // Token từ Implicit Grant nằm ở URL hash; chỉ nhận khi `state` khớp với lúc bắt đầu đăng nhập.
  const hash = location.hash.slice(1);
  if (hash.includes('access_token=')) {
    const params = new URLSearchParams(hash);
    let expected = null, back = '';
    try { expected = sessionStorage.getItem('k4to_oauth_state'); back = sessionStorage.getItem('k4to_return_hash') || ''; } catch (_) {}
    if (params.get('access_token') && expected && params.get('state') === expected) {
      freshToken = params.get('access_token');
      saveToken(freshToken, parseInt(params.get('expires_in') || '604800', 10));
    } else {
      console.warn('Discord OAuth: state không khớp, bỏ qua token.');
    }
    try { sessionStorage.removeItem('k4to_oauth_state'); sessionStorage.removeItem('k4to_return_hash'); } catch (_) {}
    history.replaceState(null, '', location.pathname + location.search + back);
  }

  const token = freshToken || getStoredToken();
  if (!token) { updateLoginUI(null); finishAuth(); return; }

  try {
    // Luôn lấy lại thông tin và trạng thái thành viên để không dùng dữ liệu cũ trong localStorage.
    const user = await fetchDiscordUser(token);
    user.isMember = await checkIsMember(token);
    window.discordUser = user;
    updateLoginUI(user);
  } catch (e) {
    console.warn('Discord auth failed', e);
    try { localStorage.removeItem(TOKEN_KEY); localStorage.removeItem(USER_KEY); } catch (_) {}
    updateLoginUI(null);
  }
  finishAuth();
}

function finishAuth() {
  window.authDone = true;
  apply(); // dựng lại trang thành viên / bảng giá sau khi biết trạng thái đăng nhập
}

handleAuth();

function renderDiscordRoles() {
  const grid = $('#discordRolesGrid');
  if (!grid) return;
  const items = (CONFIG.shop.discord && CONFIG.shop.discord.items) || [];
  grid.replaceChildren(...items.map(p => card(p, p.isDonate ? 'Donate' : (p.isCustom ? 'Mua Role' : 'Mua'))));
}

/* ============ Hệ thống đặt hàng + Webhook ============ */
const orderModal = document.getElementById('orderModal');
const orderForm = document.getElementById('orderForm');
const orderTitle = document.getElementById('orderTitle');
const orderDesc = document.getElementById('orderDesc');
const orderPrice = document.getElementById('orderPrice');
const orderStatus = document.getElementById('orderStatus');
let currentOrder = null;

function openOrder(item) {
  if (!orderModal) return;
  currentOrder = item;
  orderTitle.textContent = item.isDonate ? 'Donate Role' : 'Đặt hàng';
  orderDesc.textContent = item.name + (item.desc ? ' — ' + item.desc : '');
  const priceText = typeof item.price === 'number'
    ? money(item.price, item.from, item.unit)
    : (item.price || 'Liên hệ');
  orderPrice.textContent = 'Giá: ' + priceText;
  orderStatus.textContent = '';
  orderStatus.className = 'order-status';
  const prev = document.getElementById('orderPreview');
  if (prev) { prev.hidden = true; prev.value = ''; }
  orderForm.reset();
  const nameInput = orderForm.querySelector('[name="name"]');
  if (nameInput && window.discordUser) {
    nameInput.value = window.discordUser.global_name || window.discordUser.username || '';
  }
  const profBtn = document.getElementById('orderProfileBtn');
  if (profBtn) profBtn.hidden = !(item.channel === 'discord' && CONFIG.discordUserId);
  const go = orderForm.querySelector('[type="submit"]');
  if (go) go.textContent = item.channel === 'discord' ? 'Nhắn Discord để đặt hàng' : 'Nhắn Zalo để đặt hàng';
  orderModal.hidden = false;
  document.body.style.overflow = 'hidden';
}

function closeOrder() {
  if (orderModal) orderModal.hidden = true;
  document.body.style.overflow = '';
  currentOrder = null;
}

document.querySelector('.order-close')?.addEventListener('click', closeOrder);
document.querySelector('.order-backdrop')?.addEventListener('click', closeOrder);
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeOrder(); });

// Đơn hàng không đi qua webhook: sao chép nội dung đơn rồi mở Zalo / Discord để trao đổi trực tiếp.
function readOrderForm() {
  const fd = new FormData(orderForm);
  const name = (fd.get('name') || '').toString().trim().slice(0, 100);
  const qty = Math.min(99, Math.max(1, parseInt(fd.get('qty') || '1', 10) || 1));
  const note = (fd.get('note') || '').toString().trim().slice(0, 500);
  const qtyInput = orderForm.querySelector('[name="qty"]');
  if (qtyInput) qtyInput.value = qty;
  return { name, qty, note };
}

function buildOrderMessage(f, verified) {
  const o = currentOrder;
  const who = o.channel === 'discord' ? 'K4TO' : 'Đức Béo';
  let priceLine;
  if (verified) {
    priceLine = 'Giá thành viên: ' + money(verified.unit, false, o.unit) + (verified.qty > 1 ? ' (tổng ' + money(verified.total) + ')' : '');
  } else {
    const unitPrice = typeof o.price === 'number';
    const priceStr = unitPrice ? money(o.price, o.from, o.unit) : (o.price || 'Liên hệ');
    priceLine = (o.channel === 'zalo' ? 'Giá khách thường: ' : 'Giá: ') + priceStr
      + (unitPrice && f.qty > 1 && !o.from ? ' (tổng ' + money(o.price * f.qty) + ')' : '');
  }
  return [
    o.isDonate ? `Xin chào ${who}, mình muốn donate role:` : `Xin chào ${who}, mình muốn đặt:`,
    'Sản phẩm: ' + o.name,
    'Số lượng: ' + f.qty,
    priceLine,
    f.name ? 'Tên / Discord: ' + f.name : '',
    f.note ? 'Ghi chú: ' + f.note : '',
    verified ? 'Mã xác minh thành viên: ' + verified.code : '',
    verified ? 'Kiểm tra mã tại: ' + location.origin + '/verify.html' : ''
  ].filter(Boolean).join('\n');
}

// Đơn giá thành viên: server xác thực token Discord, kiểm tra đang ở trong server, tự tính giá và ký mã.
async function requestMemberCode(qty) {
  const token = getStoredToken();
  if (!token || !currentOrder.id) throw new Error('login');
  let res;
  try {
    res = await fetch(CONFIG.memberOrderEndpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token, itemId: currentOrder.id, qty })
    });
  } catch (_) { throw new Error('network'); }
  if (res.status === 401) throw new Error('login');
  if (res.status === 403) throw new Error('not-member');
  if (!res.ok) throw new Error('server');
  return res.json();
}

const MEMBER_ERRORS = {
  'login': 'Phiên đăng nhập Discord đã hết hạn. Hãy đăng nhập lại để đặt giá thành viên.',
  'not-member': 'Tài khoản Discord này chưa ở trong server K4TO nên không dùng được giá thành viên.',
  'network': 'Không kết nối được máy chủ xác minh. Thử lại sau ít phút.',
  'server': 'Máy chủ xác minh đang lỗi. Thử lại sau hoặc nhắn trực tiếp cho shop.'
};

async function sendOrder(via) {
  if (!currentOrder) return;
  if (!orderForm.reportValidity()) return;
  const channel = currentOrder.channel === 'discord' ? 'discord' : 'zalo';
  const where = channel === 'discord' ? 'Discord' : 'Zalo';
  const f = readOrderForm();
  const submitBtn = orderForm.querySelector('[type="submit"]');

  // Mở sẵn tab trong thao tác bấm của người dùng (tránh bị chặn popup khi phải chờ server xác minh).
  const tab = window.open('', '_blank');
  if (tab) { try { tab.opener = null; } catch (_) {} }

  let verified = null;
  if (currentOrder.isMember) {
    orderStatus.textContent = 'Đang xác minh thành viên...';
    orderStatus.className = 'order-status';
    if (submitBtn) submitBtn.disabled = true;
    try {
      verified = await requestMemberCode(f.qty);
    } catch (err) {
      if (tab) tab.close();
      orderStatus.textContent = MEMBER_ERRORS[err.message] || MEMBER_ERRORS.server;
      orderStatus.className = 'order-status err';
      if (submitBtn) submitBtn.disabled = false;
      return;
    }
    if (submitBtn) submitBtn.disabled = false;
  }

  const text = buildOrderMessage(f, verified);
  const url = via === 'profile' ? 'https://discord.com/users/' + CONFIG.discordUserId
    : (channel === 'discord'
        ? ((window.discordUser && window.discordUser.isMember && CONFIG.ticketChannelUrl) || CONFIG.contactUrl)
        : 'https://zalo.me/' + CONFIG.zaloPhone);
  const inServer = !!(window.discordUser && window.discordUser.isMember);
  let copied = false;
  try {
    if (navigator.clipboard && window.isSecureContext) { await navigator.clipboard.writeText(text); copied = true; }
  } catch (_) {}
  if (tab) tab.location.href = url; else window.open(url, '_blank', 'noopener,noreferrer');
  const prev = document.getElementById('orderPreview');
  const hint = via === 'profile'
    ? ' Bấm "Nhắn tin" trên hồ sơ ' + CONFIG.discordHandle + ' rồi dán vào nhé!'
    : channel === 'discord'
    ? (inServer ? ' Dán nội dung vào kênh nhận đơn vừa mở nhé!'
                : ' Vào server rồi nhắn cho ' + CONFIG.discordHandle + ' hoặc mở ticket nhé!')
    : ' Dán vào Zalo để gửi cho shop nhé!';
  if (copied) {
    orderStatus.textContent = (verified ? 'Đã xác minh thành viên. ' : '') + 'Đã sao chép nội dung đơn.' + hint;
    orderStatus.className = 'order-status ok';
    if (prev) prev.hidden = true;
  } else {
    orderStatus.textContent = 'Không tự sao chép được — hãy chép nội dung bên dưới rồi dán vào ' + where + '.';
    orderStatus.className = 'order-status err';
    if (prev) { prev.value = text; prev.hidden = false; prev.select(); }
  }
}

orderForm?.addEventListener('submit', e => { e.preventDefault(); sendOrder(); });
document.getElementById('orderProfileBtn')?.addEventListener('click', () => sendOrder('profile'));

// ===== K4TO site-wide motion: reveal on entry + pointer-aware card glow =====
(function siteWideMotion(){
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (reduceMotion) return;

  const revealSelector = '.sheet,.item,.pricing-card,.catalog-item,.events > *, .catalog-heading,.catalog-topline,.catalog-list > *, .subtabs > *, .footer-inner > *, .footer-bottom';
  let revealObserver;
  if ('IntersectionObserver' in window) {
    revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        revealObserver.unobserve(entry.target);
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -28px 0px' });
  }

  function prepareReveals(root=document){
    if (!revealObserver) return;
    root.querySelectorAll(revealSelector).forEach((el,index) => {
      if (el.dataset.motionReady) return;
      if (el.closest('[hidden]')) return;
      el.dataset.motionReady = '1';
      el.classList.add('motion-reveal');
      el.style.setProperty('--motion-delay', Math.min(index % 6, 5) * 55 + 'ms');
      revealObserver.observe(el);
    });
  }

  function refreshVisiblePanels(){
    document.querySelectorAll('.panel.active:not([hidden]), .catalog-page').forEach(prepareReveals);
    prepareReveals(document.querySelector('.site-footer') || document);
  }
  prepareReveals();
  requestAnimationFrame(refreshVisiblePanels);
  window.addEventListener('hashchange', () => setTimeout(refreshVisiblePanels, 60));
  document.addEventListener('click', event => {
    if (event.target.closest('[data-tab],[data-go],.catalog-back,[data-shop-tab]')) setTimeout(refreshVisiblePanels, 80);
  });
  const contentRoot = document.querySelector('.stage');
  if (contentRoot && 'MutationObserver' in window) {
    new MutationObserver(() => requestAnimationFrame(refreshVisiblePanels)).observe(contentRoot,{childList:true,subtree:true});
  }

  if (finePointer) {
    let frame = 0, lastX = 0, lastY = 0;
    document.addEventListener('pointermove', event => {
      lastX = event.clientX; lastY = event.clientY;
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        document.querySelectorAll('.spot:hover,.catalog-item:hover').forEach(card => {
          const rect = card.getBoundingClientRect();
          card.style.setProperty('--pointer-x', (lastX - rect.left) + 'px');
          card.style.setProperty('--pointer-y', (lastY - rect.top) + 'px');
        });
      });
    }, {passive:true});
  }
})();


/* K4Toden 1.0.5 — global scroll progress */
(() => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const bar = document.createElement('div');
  bar.id = 'k4toScrollProgress';
  bar.setAttribute('aria-hidden','true');
  document.body.appendChild(bar);
  let scheduled = false;
  const update = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = max > 0 ? window.scrollY / max : 0;
    bar.style.width = `${Math.max(0, Math.min(1, ratio)) * 100}%`;
    scheduled = false;
  };
  window.addEventListener('scroll', () => {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(update);
  }, {passive:true});
  window.addEventListener('resize', update, {passive:true});
  update();
})();
