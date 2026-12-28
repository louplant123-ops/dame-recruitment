// Shared verifier for the signed Part 1 / permission-to-represent magic links.
//
// Tokens are HS256 JWTs minted by DameDesk (telnyx-server forms.js
// signRegistrationToken). We verify them here with Node's built-in crypto so
// the website stays dependency-free and the secret never reaches the browser.
//
// The secret MUST match the value DameDesk signs with:
//   REGISTRATION_JWT_SECRET (preferred) or JWT_SECRET.
const crypto = require('crypto');

const REGISTRATION_TOKEN_TYPE = 'candidate_registration';

function getSecret() {
  return process.env.REGISTRATION_JWT_SECRET || process.env.JWT_SECRET || process.env.MOBILE_JWT_SECRET;
}

function base64UrlDecode(str) {
  return Buffer.from(String(str).replace(/-/g, '+').replace(/_/g, '/'), 'base64');
}

function base64UrlFromBuffer(buf) {
  return buf.toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

// Returns the decoded payload (e.g. { contactId, type, iat, exp }) or throws.
function verifyRegistrationToken(token) {
  const secret = getSecret();
  if (!secret) throw new Error('REGISTRATION_JWT_SECRET / JWT_SECRET not configured');

  const parts = String(token || '').split('.');
  if (parts.length !== 3) throw new Error('Malformed token');

  const [header, payload, signature] = parts;
  const expected = base64UrlFromBuffer(
    crypto.createHmac('sha256', secret).update(`${header}.${payload}`).digest()
  );

  const sigBuf = Buffer.from(signature);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    throw new Error('Invalid token signature');
  }

  let decoded;
  try {
    decoded = JSON.parse(base64UrlDecode(payload).toString('utf8'));
  } catch (_e) {
    throw new Error('Invalid token payload');
  }

  if (decoded.type !== REGISTRATION_TOKEN_TYPE) throw new Error('Invalid token type');
  if (decoded.exp && Math.floor(Date.now() / 1000) > decoded.exp) throw new Error('Token expired');
  if (!decoded.contactId) throw new Error('Token missing contactId');

  return decoded;
}

// DameDesk checks the token for us when this site has no copy of the secret.
const DAMEDESK_API_URL = process.env.DAMEDESK_API_URL || 'https://damedesk-production.up.railway.app';

// Returns { contactId } for a valid token, or throws. Verifies locally when the
// secret is configured here, otherwise asks DameDesk (which signed it).
async function resolveRegistrationToken(token) {
  if (getSecret()) return { contactId: verifyRegistrationToken(token).contactId };
  const res = await fetch(`${DAMEDESK_API_URL}/forms/registration/resolve?token=${encodeURIComponent(token)}`);
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.contactId) throw new Error(data.error || `Token check failed (${res.status})`);
  return { contactId: data.contactId };
}

function candidatePortalRestriction() {
  return {
    statusCode: 503,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
    body: JSON.stringify({
      success: false,
      code: 'CANDIDATE_SERVICES_UNAVAILABLE',
      error: 'Candidate registration services are temporarily unavailable. Please use the contact details on this website.'
    })
  };
}

module.exports = { verifyRegistrationToken, resolveRegistrationToken, REGISTRATION_TOKEN_TYPE, candidatePortalRestriction };
