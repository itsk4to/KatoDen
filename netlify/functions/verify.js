// POST { action: "inspect"|"consume", code } — staff login required.
const crypto = require('crypto');
const catalog = require('../../catalog.js');
const { parse } = require('../lib/_sign.js');
const { json, store, getSession, sameOrigin } = require('../lib/_shop-auth');

const MAX_AGE_SEC = 24 * 60 * 60;
function codeKey(code) {
  return 'used/' + crypto.createHash('sha256').update(code).digest('hex');
}
function safeInfo(info) {
  const item = catalog.findItem(info.itemId);
  return {
    user: { id: info.userId, username: info.username },
    item: { id: info.itemId, name: item ? item.name : '(sản phẩm không còn trong bảng giá)' },
    qty: info.qty, unit: info.unit, total: info.unit * info.qty,
    priceNowMatches: !!item && item.price === info.unit,
    issuedAt: new Date(info.ts * 1000).toISOString(),
    ageMinutes: Math.max(0, Math.round((Date.now() / 1000 - info.ts) / 60))
  };
}

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') return json(405, { error: 'method' });
  if (!sameOrigin(event)) return json(403, { error: 'origin' });

  let session;
  try { session = await getSession(event); } catch (_) { return json(503, { error: 'storage' }); }
  if (!session) return json(401, { error: 'unauthorized' });

  let body;
  try { body = JSON.parse(event.body || '{}'); } catch (_) { return json(400, { error: 'json' }); }
  const action = body.action;
  const code = typeof body.code === 'string' ? body.code.trim() : '';
  if (!['inspect', 'consume'].includes(action) || code.length > 2000) return json(400, { error: 'payload' });

  let info;
  try { info = parse(code); } catch (_) { return json(503, { error: 'not-configured' }); }
  if (!info) return json(200, { valid: false, state: 'invalid' });

  const now = Math.floor(Date.now() / 1000);
  const age = now - info.ts;
  const details = safeInfo(info);
  if (age < -300) return json(200, { valid: false, state: 'invalid', reason: 'future' });
  if (age > MAX_AGE_SEC) return json(200, { valid: false, state: 'expired', details });

  const item = catalog.findItem(info.itemId);
  if (!item) return json(200, { valid: false, state: 'invalid', reason: 'item-missing', details });

  const db = store();
  const key = codeKey(code);
  try {
    if (action === 'inspect') {
      const used = await db.get(key, { type: 'json', consistency: 'strong' });
      if (used) return json(200, { valid: false, state: 'used', details, usedAt: used.consumedAt, usedBy: used.consumedBy });
      return json(200, { valid: true, state: 'unused', canConsume: true, details });
    }

    // Atomic create-if-absent: among simultaneous staff requests, only one can consume this code.
    const result = await db.setJSON(key, {
      consumedAt: new Date().toISOString(),
      consumedBy: session.username,
      role: session.role,
      discordId: info.userId,
      itemId: info.itemId,
      qty: info.qty,
      unit: info.unit,
      total: info.unit * info.qty
    }, { onlyIfNew: true });
    if (result.modified) {
      return json(200, { valid: true, state: 'consumed', details, consumedAt: new Date().toISOString(), consumedBy: session.username });
    }
    const used = await db.get(key, { type: 'json', consistency: 'strong' });
    return json(200, {
      valid: false, state: 'used', details,
      usedAt: used?.consumedAt || null,
      usedBy: used?.consumedBy || null
    });
  } catch (_) {
    // Fail closed: if persistent storage is unavailable, never authorize the member price.
    return json(503, { error: 'storage' });
  }
};
