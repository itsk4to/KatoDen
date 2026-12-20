// Cấp mã xác minh cho đơn GIÁ THÀNH VIÊN.
// Server tự: (1) xác thực token Discord, (2) kiểm tra người đó đang ở trong server, (3) tính giá từ catalog.js.
// Trình duyệt chỉ gửi token + id sản phẩm + số lượng — không gửi giá.
// Biến môi trường (Netlify → Site settings → Environment variables):
//   ORDER_SECRET   (bắt buộc) chuỗi ngẫu nhiên dài, ví dụ tạo bằng: openssl rand -hex 32
//   DISCORD_GUILD_ID (tuỳ chọn) mặc định là server K4TO
//   ALLOWED_ORIGIN   (tuỳ chọn) ví dụ https://k4toden.xyz
const catalog = require('../../catalog.js');
const { issue } = require('../lib/_sign.js');

const GUILD_ID = process.env.DISCORD_GUILD_ID || '1504276198111445164';
const json = (status, body) => ({ statusCode: status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }, body: JSON.stringify(body) });

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') return json(405, { error: 'method' });
  const origin = event.headers.origin || event.headers.Origin;
  const allowedOrigin = process.env.SHOP_SITE_ORIGIN || process.env.ALLOWED_ORIGIN;
  if (allowedOrigin && origin !== allowedOrigin) return json(403, { error: 'origin' });

  let data;
  try { data = JSON.parse(event.body || '{}'); } catch { return json(400, { error: 'json' }); }
  const { token, itemId } = data;
  if (typeof token !== 'string' || token.length < 10 || token.length > 4096 ||
      typeof itemId !== 'string' || itemId.length > 80) return json(400, { error: 'payload' });

  const item = catalog.findItem(itemId);
  if (!item || typeof item.price !== 'number') return json(404, { error: 'item' });
  const qty = Number(data.qty);
  if (!Number.isInteger(qty) || qty < 1 || qty > 99) return json(400, { error: 'quantity' });

  let user, guilds;
  try {
    const headers = { Authorization: `Bearer ${token}` };
    const [u, g] = await Promise.all([
      fetch('https://discord.com/api/users/@me', { headers }),
      fetch('https://discord.com/api/users/@me/guilds', { headers })
    ]);
    if (!u.ok || !g.ok) return json(401, { error: 'auth' });
    user = await u.json(); guilds = await g.json();
  } catch { return json(502, { error: 'discord' }); }

  if (!Array.isArray(guilds) || !guilds.some(x => x.id === GUILD_ID)) return json(403, { error: 'not-member' });

  let code;
  try {
    const name = String(user.username || '').slice(0, 32);
    code = issue([String(user.id), name, item.id, qty, item.price, Math.floor(Date.now() / 1000)]);
  } catch { return json(500, { error: 'not-configured' }); }

  return json(200, { code, unit: item.price, total: item.price * qty, qty, itemName: item.name, username: user.username });
};
