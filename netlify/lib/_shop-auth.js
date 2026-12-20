// K4Toden shop staff authentication. Credentials and session signatures stay server-side.
const crypto = require('crypto');
const { getStore } = require('@netlify/blobs');

const STORE_NAME = 'k4to-shop-security';
const COOKIE_NAME = 'k4to_shop_session';
const SESSION_SECONDS = 8 * 60 * 60;

function json(statusCode, body, extraHeaders = {}) {
  return {
    statusCode,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'Pragma': 'no-cache',
      'X-Content-Type-Options': 'nosniff',
      ...extraHeaders
    },
    body: JSON.stringify(body)
  };
}
function store() { return getStore(STORE_NAME); }
function secret() {
  const value = process.env.SHOP_AUTH_SECRET;
  if (!value || value.length < 32) throw new Error('SHOP_AUTH_SECRET must be at least 32 characters');
  return value;
}
function b64u(value) {
  return Buffer.from(value).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}
function unb64u(value) {
  return Buffer.from(value.replace(/-/g, '+').replace(/_/g, '/'), 'base64');
}
function sign(value) {
  return b64u(crypto.createHmac('sha256', secret()).update(value).digest());
}
function makeSession(user) {
  const now = Math.floor(Date.now() / 1000);
  const payload = b64u(JSON.stringify({
    v: 1, username: user.username, role: user.role,
    iat: now, exp: now + SESSION_SECONDS,
    sid: crypto.randomBytes(16).toString('hex')
  }));
  return payload + '.' + sign(payload);
}
function cookieHeader(token) {
  return `${COOKIE_NAME}=${token}; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=${SESSION_SECONDS}`;
}
function clearCookieHeader() {
  return `${COOKIE_NAME}=; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=0`;
}
function readCookie(event) {
  const raw = event.headers?.cookie || event.headers?.Cookie || '';
  const match = raw.split(';').map(x => x.trim()).find(x => x.startsWith(COOKIE_NAME + '='));
  return match ? match.slice(COOKIE_NAME.length + 1) : '';
}
function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `scrypt$${salt}$${hash}`;
}
function passwordMatches(password, encoded) {
  if (typeof password !== 'string' || typeof encoded !== 'string') return false;
  const m = /^scrypt\$([a-f0-9]{32})\$([a-f0-9]{128})$/i.exec(encoded);
  if (!m) return false;
  try {
    const actual = crypto.scryptSync(password, m[1], 64);
    const expected = Buffer.from(m[2], 'hex');
    return actual.length === expected.length && crypto.timingSafeEqual(actual, expected);
  } catch (_) { return false; }
}
function normalizeUsername(value) {
  return String(value || '').trim().toLowerCase();
}
function validUsername(value) {
  return /^[a-z0-9][a-z0-9._-]{2,23}$/.test(value);
}
function sameOrigin(event) {
  const origin = event.headers?.origin || event.headers?.Origin || '';
  const allowed = process.env.SHOP_SITE_ORIGIN || process.env.ALLOWED_ORIGIN || 'https://k4toden.xyz';
  return !!origin && origin === allowed;
}
async function getSession(event) {
  const token = readCookie(event);
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  let payload;
  try {
    const expected = Buffer.from(sign(parts[0]));
    const given = Buffer.from(parts[1]);
    if (expected.length !== given.length || !crypto.timingSafeEqual(expected, given)) return null;
    payload = JSON.parse(unb64u(parts[0]).toString('utf8'));
  } catch (_) { return null; }
  const now = Math.floor(Date.now() / 1000);
  if (!payload || payload.v !== 1 || !['admin', 'staff'].includes(payload.role) ||
      typeof payload.username !== 'string' || !Number.isInteger(payload.exp) ||
      payload.exp <= now || payload.iat > now + 60) return null;

  // Check staff status on every request so an administrator can disable access immediately.
  if (payload.role === 'staff') {
    const record = await store().get(`staff/${payload.username}`, { type: 'json', consistency: 'strong' });
    if (!record || record.enabled !== true) return null;
  }
  if (payload.role === 'admin' &&
      normalizeUsername(process.env.SHOP_ADMIN_USERNAME) !== payload.username) return null;
  return { username: payload.username, role: payload.role, expiresAt: payload.exp };
}
function sessionResponse(user) {
  const token = makeSession(user);
  return json(200, { ok: true, user }, { 'Set-Cookie': cookieHeader(token) });
}
module.exports = {
  STORE_NAME, COOKIE_NAME, SESSION_SECONDS, json, store, secret, makeSession,
  cookieHeader, clearCookieHeader, hashPassword, passwordMatches,
  normalizeUsername, validUsername, sameOrigin, getSession, sessionResponse
};
