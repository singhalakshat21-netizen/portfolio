import crypto from "node:crypto";

const COOKIE = "admin_session";
const MAX_AGE_SECONDS = 60 * 60 * 12;
const secret = process.env.ADMIN_SESSION_SECRET || crypto.randomBytes(32).toString("hex");
export const usingEphemeralSecret = !process.env.ADMIN_SESSION_SECRET;

const sha = (value) => crypto.createHash("sha256").update(String(value)).digest();
const safeEqual = (a, b) => crypto.timingSafeEqual(sha(a), sha(b));
const sign = (payload) => crypto.createHmac("sha256", secret).update(payload).digest("base64url");

export function adminConfigured() {
  // The placeholder from .env.example must never work as a real password.
  return Boolean(process.env.ADMIN_USERNAME && process.env.ADMIN_PASSWORD) && process.env.ADMIN_PASSWORD !== "change-this-to-a-long-password";
}

// The account from .env is the owner. It always works and cannot be deleted.
export function checkOwnerCredentials(username, password) {
  if (!adminConfigured()) return false;
  // Both comparisons always run so timing does not reveal which one was wrong.
  const userOk = safeEqual(username ?? "", process.env.ADMIN_USERNAME);
  const passOk = safeEqual(password ?? "", process.env.ADMIN_PASSWORD);
  return userOk && passOk;
}

export function hashPassword(password) {
  const salt = crypto.randomBytes(16);
  return "scrypt$" + salt.toString("base64") + "$" + crypto.scryptSync(password, salt, 64).toString("base64");
}

const DUMMY_HASH = hashPassword("not-a-real-password");
export function verifyPassword(password, stored) {
  const [scheme, saltB64, hashB64] = String(stored || DUMMY_HASH).split("$");
  if (scheme !== "scrypt") return false;
  const expected = Buffer.from(hashB64, "base64");
  const actual = crypto.scryptSync(password, Buffer.from(saltB64, "base64"), expected.length);
  return crypto.timingSafeEqual(actual, expected) && Boolean(stored);
}

export function signupEnabled() { return Boolean(process.env.ADMIN_SIGNUP_CODE) && process.env.ADMIN_SIGNUP_CODE !== "choose-a-secret-access-code"; }
export const checkSignupCode = (code) => signupEnabled() && safeEqual(code ?? "", process.env.ADMIN_SIGNUP_CODE);

// user: { id, name, role }. The .env owner has id "owner".
export function createToken(user, now = Date.now()) {
  const payload = Buffer.from(JSON.stringify({ id: user.id, u: user.name, r: user.role, exp: now + MAX_AGE_SECONDS * 1000 })).toString("base64url");
  return payload + "." + sign(payload);
}

export function verifyToken(token, now = Date.now()) {
  if (typeof token !== "string") return null;
  const [payload, signature] = token.split(".");
  if (!payload || !signature) return null;
  const expected = sign(payload);
  if (signature.length !== expected.length || !crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected))) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString());
    if (typeof data.exp !== "number" || data.exp < now) return null;
    if (data.id === "owner" && (!adminConfigured() || !safeEqual(data.u, process.env.ADMIN_USERNAME))) return null;
    return { id: data.id, username: data.u, role: data.r };
  } catch {
    return null;
  }
}

function readCookie(req, name) {
  const header = req.headers.cookie || "";
  for (const part of header.split(";")) {
    const index = part.indexOf("=");
    if (index > 0 && part.slice(0, index).trim() === name) return decodeURIComponent(part.slice(index + 1).trim());
  }
  return null;
}

export function setSessionCookie(res, token) {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  res.setHeader("Set-Cookie", COOKIE + "=" + token + "; Path=/; HttpOnly; SameSite=Lax; Max-Age=" + MAX_AGE_SECONDS + secure);
}

export function clearSessionCookie(res) {
  res.setHeader("Set-Cookie", COOKIE + "=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0");
}

export const requireAdmin = (store) => async (req, res, next) => {
  const session = verifyToken(readCookie(req, COOKIE));
  if (!session) return res.status(401).json({ error: "Please sign in." });
  // Accounts created through sign-up stop working the moment they are deleted.
  if (session.id !== "owner" && !(await store.getUser(session.id))) return res.status(401).json({ error: "Please sign in." });
  req.admin = session;
  // Writes must be JSON: a cross-site <form> cannot send that without a CORS preflight.
  if (!["GET", "HEAD", "DELETE"].includes(req.method) && !req.is("application/json")) {
    return res.status(415).json({ error: "Content-Type must be application/json." });
  }
  return next();
};

// Owner (the .env login) and "admin" accounts can manage other accounts; "editor" accounts cannot.
export function requireOwner(req, res, next) {
  return ["owner", "admin"].includes(req.admin?.role) ? next() : res.status(403).json({ error: "Only admins can manage accounts." });
}

// Allow 5 failed sign-ins per IP every 15 minutes.
const attempts = new Map();
const WINDOW = 15 * 60 * 1000;
const LIMIT = 5;
export const loginLimiter = {
  key: (req) => String(req.headers["x-forwarded-for"] || req.socket.remoteAddress || "unknown").split(",")[0].trim(),
  blocked(key, now = Date.now()) {
    const entry = attempts.get(key);
    if (!entry || now - entry.start > WINDOW) return false;
    return entry.count >= LIMIT;
  },
  fail(key, now = Date.now()) {
    const entry = attempts.get(key);
    if (!entry || now - entry.start > WINDOW) attempts.set(key, { start: now, count: 1 });
    else entry.count += 1;
  },
  reset(key) { attempts.delete(key); },
};
