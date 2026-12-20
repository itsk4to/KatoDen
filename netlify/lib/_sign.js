// Ký / kiểm tra mã xác minh đơn thành viên. Cần ORDER_SECRET ở server.
const crypto = require('crypto');

const b64u = buf => Buffer.from(buf).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
const fromB64u = str => Buffer.from(str.replace(/-/g, '+').replace(/_/g, '/'), 'base64');

function secret() {
  const s = process.env.ORDER_SECRET;
  if (!s || s.length < 32) throw new Error('ORDER_SECRET missing or too short');
  return s;
}
const mac = payloadB64 => b64u(crypto.createHmac('sha256', secret()).update(payloadB64).digest()).slice(0, 22);

// New v2 codes include a random nonce so two identical orders issued in the same second
// still receive different one-time codes.
function issue(fields) {
  if (!Array.isArray(fields) || fields.length !== 6) throw new Error('Invalid fields');
  const [userId, username, itemId, qty, unit, ts] = fields;
  if (!/^\d{15,22}$/.test(String(userId)) || typeof username !== 'string' ||
      typeof itemId !== 'string' || !Number.isInteger(qty) || qty < 1 || qty > 99 ||
      !Number.isSafeInteger(unit) || unit <= 0 || !Number.isInteger(ts)) {
    throw new Error('Invalid order payload');
  }
  const nonce = crypto.randomBytes(12).toString('hex');
  const payloadB64 = b64u(JSON.stringify([2, ...fields, nonce]));
  return 'K4M.' + payloadB64 + '.' + mac(payloadB64);
}
function parse(code) {
  const m = /^K4M\.([A-Za-z0-9_-]+)\.([A-Za-z0-9_-]{22})$/.exec(String(code || '').trim());
  if (!m) return null;
  const expected = Buffer.from(mac(m[1]));
  const given = Buffer.from(m[2]);
  if (expected.length !== given.length || !crypto.timingSafeEqual(expected, given)) return null;
  try {
    const payload = JSON.parse(fromB64u(m[1]).toString('utf8'));
    if (!Array.isArray(payload)) return null;
    let v, userId, username, itemId, qty, unit, ts;
    if (payload.length === 8 && payload[0] === 2) {
      [v, userId, username, itemId, qty, unit, ts] = payload;
      const nonce = payload[7];
      if (typeof nonce !== 'string' || !/^[a-f0-9]{24}$/.test(nonce)) return null;
    } else if (payload.length === 7 && payload[0] === 1) {
      // Backward compatibility for unexpired K4M codes issued by version 1.2.0.
      [v, userId, username, itemId, qty, unit, ts] = payload;
    } else return null;

    if (v !== 1 && v !== 2) return null;
    if (typeof userId !== 'string' || !/^\d{15,22}$/.test(userId) ||
        typeof username !== 'string' || username.length < 1 || username.length > 32 ||
        typeof itemId !== 'string' || itemId.length < 1 || itemId.length > 80 ||
        !Number.isInteger(qty) || qty < 1 || qty > 99 ||
        !Number.isSafeInteger(unit) || unit <= 0 || !Number.isInteger(ts)) return null;
    return { userId, username, itemId, qty, unit, ts, version: v };
  } catch { return null; }
}
module.exports = { issue, parse };
