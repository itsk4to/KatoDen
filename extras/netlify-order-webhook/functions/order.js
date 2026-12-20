// Netlify Function: nhận đơn hàng từ website và chuyển vào Discord webhook.
// Biến môi trường cần đặt trong Netlify (Site settings → Environment variables):
//   DISCORD_WEBHOOK_URL  — URL webhook MỚI (không đưa vào code)
//   DISCORD_GUILD_ID     — ID server Discord, dùng để xác minh thành viên (giá thành viên)
//   ALLOWED_ORIGIN       — (tuỳ chọn) ví dụ https://k4toden.xyz ; để trống = chỉ chặn khác origin khi có header Origin
const MAX = { product: 150, name: 100, note: 500, text: 80 };
const clip = (v, n) => String(v == null ? '' : v).replace(/[@`]/g, m => (m === '@' ? '@\u200b' : "'")).slice(0, n);

const json = (status, body) => ({
  statusCode: status,
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(body)
});

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') return json(405, { error: 'method' });

  const origin = event.headers.origin || event.headers.Origin;
  const allowed = process.env.ALLOWED_ORIGIN;
  if (allowed && origin && origin !== allowed) return json(403, { error: 'origin' });

  const webhook = process.env.DISCORD_WEBHOOK_URL;
  if (!webhook) return json(500, { error: 'not-configured' });

  let data;
  try { data = JSON.parse(event.body || '{}'); } catch { return json(400, { error: 'json' }); }
  const { token, order } = data;
  if (!token || typeof token !== 'string' || !order || typeof order !== 'object') return json(400, { error: 'payload' });

  // Xác minh người đặt bằng chính token Discord (không tin ID do trình duyệt gửi lên).
  let user;
  try {
    const r = await fetch('https://discord.com/api/users/@me', { headers: { Authorization: `Bearer ${token}` } });
    if (!r.ok) return json(401, { error: 'auth' });
    user = await r.json();
  } catch { return json(502, { error: 'discord' }); }

  let memberVerified = false;
  if (order.isMember) {
    const guildId = process.env.DISCORD_GUILD_ID;
    if (!guildId) return json(500, { error: 'guild-not-configured' });
    try {
      const r = await fetch('https://discord.com/api/users/@me/guilds', { headers: { Authorization: `Bearer ${token}` } });
      if (!r.ok) return json(401, { error: 'auth' });
      const guilds = await r.json();
      memberVerified = Array.isArray(guilds) && guilds.some(g => g.id === guildId);
    } catch { return json(502, { error: 'discord' }); }
    if (!memberVerified) return json(403, { error: 'not-member' });
  }

  const qty = Math.min(99, Math.max(1, parseInt(order.qty, 10) || 1));
  const isDonate = !!order.isDonate;
  const unit = Number.isFinite(order.price) && order.price >= 0 ? order.price : null;
  const total = unit !== null ? new Intl.NumberFormat('vi-VN').format(unit * qty) + 'đ' : 'Liên hệ';

  const fields = [
    { name: 'Sản phẩm', value: clip(order.product, MAX.product) || '—', inline: true },
    { name: 'Số lượng', value: String(qty), inline: true },
    { name: 'Đơn giá (hiển thị)', value: clip(order.priceText, MAX.text) || 'Liên hệ', inline: true },
    { name: 'Tổng', value: total, inline: true },
    { name: 'Khách', value: clip(order.name, MAX.name) || 'Không rõ', inline: false },
    { name: 'Discord', value: `${clip(user.global_name || user.username, MAX.name)} (ID ${user.id})`, inline: false }
  ];
  if (order.isMember) fields.push({ name: 'Giá thành viên', value: '✅ Đã xác minh trong server', inline: true });
  const note = clip(order.note, MAX.note);
  if (note) fields.push({ name: 'Ghi chú', value: note });

  const payload = {
    username: 'K4TO Shop',
    allowed_mentions: { parse: [] },
    embeds: [{
      title: isDonate ? '💖 Donate Role mới' : '🛒 Đơn hàng mới',
      color: isDonate ? 0x22c55e : 0x5865f2,
      fields,
      timestamp: new Date().toISOString(),
      footer: { text: 'K4TO Den Shop' }
    }]
  };

  try {
    const r = await fetch(webhook, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
    if (!r.ok) return json(502, { error: 'webhook' });
  } catch { return json(502, { error: 'webhook' }); }
  return json(200, { ok: true });
};
