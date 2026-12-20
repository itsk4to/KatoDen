const {
  json, store, hashPassword, passwordMatches, normalizeUsername,
  validUsername, sameOrigin, getSession, sessionResponse, clearCookieHeader
} = require('../lib/_shop-auth');

async function readBody(event) {
  if (!event.body || event.body.length > 12000) return null;
  try { return JSON.parse(event.body); } catch (_) { return null; }
}
async function listStaff() {
  const db = store();
  const { blobs = [] } = await db.list({ prefix: 'staff/' });
  const users = [];
  for (const blob of blobs) {
    const record = await db.get(blob.key, { type: 'json', consistency: 'strong' });
    if (record) users.push({
      username: record.username,
      enabled: record.enabled === true,
      createdAt: record.createdAt || null,
      updatedAt: record.updatedAt || null
    });
  }
  return users.sort((a, b) => a.username.localeCompare(b.username));
}

exports.handler = async (event) => {
  if (event.httpMethod === 'GET') {
    let session;
    try { session = await getSession(event); } catch (_) { return json(503, { error: 'storage' }); }
    if (!session) return json(401, { error: 'unauthorized' });
    if ((event.queryStringParameters || {}).action === 'staff') {
      if (session.role !== 'admin') return json(403, { error: 'forbidden' });
      try { return json(200, { user: session, staff: await listStaff() }); }
      catch (_) { return json(503, { error: 'storage' }); }
    }
    return json(200, { user: session });
  }

  if (event.httpMethod !== 'POST') return json(405, { error: 'method' });
  if (!sameOrigin(event)) return json(403, { error: 'origin' });
  const data = await readBody(event);
  if (!data || typeof data.action !== 'string') return json(400, { error: 'payload' });

  if (data.action === 'login') {
    const username = normalizeUsername(data.username);
    const password = typeof data.password === 'string' ? data.password : '';
    if (!validUsername(username) || password.length < 1 || password.length > 128) {
      return json(401, { error: 'credentials' });
    }

    const adminName = normalizeUsername(process.env.SHOP_ADMIN_USERNAME);
    if (adminName && username === adminName &&
        passwordMatches(password, process.env.SHOP_ADMIN_PASSWORD_HASH)) {
      return sessionResponse({ username: adminName, role: 'admin' });
    }

    try {
      const account = await store().get(`staff/${username}`, { type: 'json', consistency: 'strong' });
      if (account && account.enabled === true && passwordMatches(password, account.passwordHash)) {
        return sessionResponse({ username, role: 'staff' });
      }
    } catch (_) { return json(503, { error: 'storage' }); }
    return json(401, { error: 'credentials' });
  }

  if (data.action === 'logout') {
    return json(200, { ok: true }, { 'Set-Cookie': clearCookieHeader() });
  }

  let session;
  try { session = await getSession(event); } catch (_) { return json(503, { error: 'storage' }); }
  if (!session) return json(401, { error: 'unauthorized' });
  if (session.role !== 'admin') return json(403, { error: 'forbidden' });

  if (data.action === 'save-staff') {
    const username = normalizeUsername(data.username);
    const password = typeof data.password === 'string' ? data.password : '';
    if (!validUsername(username)) return json(400, { error: 'username' });
    if (username === normalizeUsername(process.env.SHOP_ADMIN_USERNAME)) return json(400, { error: 'reserved' });
    if (password.length < 12 || password.length > 128) return json(400, { error: 'password' });
    const now = new Date().toISOString();
    const db = store();
    let previous = null;
    try { previous = await db.get(`staff/${username}`, { type: 'json', consistency: 'strong' }); }
    catch (_) { return json(503, { error: 'storage' }); }
    try {
      await db.setJSON(`staff/${username}`, {
        username,
        passwordHash: hashPassword(password),
        enabled: true,
        createdAt: previous?.createdAt || now,
        updatedAt: now,
        updatedBy: session.username
      });
      return json(200, { ok: true, username });
    } catch (_) { return json(503, { error: 'storage' }); }
  }

  if (data.action === 'disable-staff') {
    const username = normalizeUsername(data.username);
    if (!validUsername(username)) return json(400, { error: 'username' });
    const db = store();
    try {
      const previous = await db.get(`staff/${username}`, { type: 'json', consistency: 'strong' });
      if (!previous) return json(404, { error: 'not-found' });
      await db.setJSON(`staff/${username}`, {
        ...previous, enabled: false, updatedAt: new Date().toISOString(),
        updatedBy: session.username
      });
      return json(200, { ok: true, username });
    } catch (_) { return json(503, { error: 'storage' }); }
  }

  return json(400, { error: 'action' });
};
