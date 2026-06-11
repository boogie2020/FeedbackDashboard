/**
 * Minimal session auth for the prototype.
 *
 * A single account (no user-management module yet) gates access because the
 * dashboard now shows real review data. On login we issue an HMAC-signed,
 * httpOnly cookie; middleware verifies it on every request.
 *
 * Credentials and the signing secret come from env vars, falling back to the
 * shared test account so the app runs out of the box:
 *   AUTH_USERNAME (default "yamandoh")
 *   AUTH_PASSWORD (default "280923")
 *   AUTH_SECRET   (default dev secret — set a real one in production)
 *
 * Uses Web Crypto only, so the same code runs in both the Node route handlers
 * and the edge middleware.
 */

export const SESSION_COOKIE = "fbd_session";
export const SESSION_MAX_AGE = 60 * 60 * 8; // 8 hours (seconds)

interface SessionPayload {
  u: string; // username
  exp: number; // epoch ms
}

function authSecret(): string {
  return process.env.AUTH_SECRET ?? "dev-only-insecure-secret-change-me";
}

export function getCredentials(): { username: string; password: string } {
  return {
    username: process.env.AUTH_USERNAME ?? "yamandoh",
    password: process.env.AUTH_PASSWORD ?? "280923",
  };
}

export function verifyCredentials(username: string, password: string): boolean {
  const c = getCredentials();
  return username === c.username && password === c.password;
}

const encoder = new TextEncoder();
const decoder = new TextDecoder();

function bytesToB64Url(bytes: Uint8Array): string {
  let s = "";
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function b64UrlToBytes(b64: string): Uint8Array {
  const pad = b64.replace(/-/g, "+").replace(/_/g, "/");
  const s = atob(pad);
  const out = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) out[i] = s.charCodeAt(i);
  return out;
}

async function sign(data: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(authSecret()),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign("HMAC", key, encoder.encode(data));
  return bytesToB64Url(new Uint8Array(sig));
}

/** Create a signed session token for the given username. */
export async function createSessionToken(username: string): Promise<string> {
  const payload: SessionPayload = {
    u: username,
    exp: Date.now() + SESSION_MAX_AGE * 1000,
  };
  const body = bytesToB64Url(encoder.encode(JSON.stringify(payload)));
  const sig = await sign(body);
  return `${body}.${sig}`;
}

/** Verify a session token; returns the username if valid and unexpired. */
export async function verifySessionToken(token: string | undefined): Promise<string | null> {
  if (!token) return null;
  const [body, sig] = token.split(".");
  if (!body || !sig) return null;
  const expected = await sign(body);
  if (expected !== sig) return null;
  try {
    const payload = JSON.parse(decoder.decode(b64UrlToBytes(body))) as SessionPayload;
    if (typeof payload.exp !== "number" || payload.exp < Date.now()) return null;
    return payload.u;
  } catch {
    return null;
  }
}
