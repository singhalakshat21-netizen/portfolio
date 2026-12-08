import "dotenv/config";
import express from "express";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createStore, getContent, collectionNames } from "./store.js";
import { broadcastContentChange, registerSseClient } from "./events.js";
import { adminConfigured, checkOwnerCredentials, checkSignupCode, clearSessionCookie, createToken, hashPassword, loginLimiter, requireAdmin, requireOwner, setSessionCookie, signupEnabled, usingEphemeralSecret, verifyPassword } from "./auth.js";
import { cleanItem, cleanSetting, ValidationError } from "./validate.js";
import { settingKeys } from "../lib/schema.js";

const here = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const port = Number(process.env.PORT || 4000);
const allowedOrigins = (process.env.FRONTEND_ORIGIN || "http://localhost:3000").split(",").map((origin) => origin.trim());
const store = await createStore();
const startedAt = Date.now();

if (!signupEnabled()) console.warn("[admin] ADMIN_SIGNUP_CODE is not set — the sign-up form is disabled.");
if (!adminConfigured()) console.warn("[admin] ADMIN_USERNAME / ADMIN_PASSWORD are not set — the admin login is disabled.");
if (usingEphemeralSecret) console.warn("[admin] ADMIN_SESSION_SECRET is not set — sessions will end whenever the API restarts.");
if (store.driver === "file") console.warn("[db] Supabase is not configured — using the local file database in server/data.");

app.disable("x-powered-by");
// Image uploads arrive as base64 JSON, so that one route gets a bigger body limit.
app.use("/api/admin/media", express.json({ limit: "7mb" }));
app.use(express.json({ limit: "200kb" }));
app.use((req, res, next) => {
  const origin = req.headers.origin;
  if (!origin || allowedOrigins.includes(origin)) {
    if (origin) res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Vary", "Origin");
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, PATCH, DELETE, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");
    if (req.method === "OPTIONS") return res.sendStatus(204);
    return next();
  }
  return res.status(403).json({ error: "Origin is not allowed." });
});

const wrap = (handler) => async (req, res, next) => {
  try { await handler(req, res); } catch (error) {
    if (error instanceof ValidationError) return res.status(400).json({ error: error.message });
    return next(error);
  }
};

/* ------------------------------- public ------------------------------- */
app.get("/api/health", (_req, res) => res.json({ status: "ok" }));

app.get("/api/events", (req, res) => {
  const cleanup = registerSseClient(res);
  req.on("close", cleanup);
});

app.get("/api/content", wrap(async (_req, res) => {
  await store.ready;
  res.setHeader("Cache-Control", "no-store");
  res.json(await getContent(store));
}));

app.get("/api/media/:id", wrap(async (req, res) => {
  const media = await store.getMedia(req.params.id);
  if (!media) return res.status(404).json({ error: "Not found." });
  res.setHeader("Content-Type", media.mime);
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Cache-Control", "public, max-age=31536000, immutable"); // ids never change content
  res.send(media.buffer);
}));

app.post("/api/contact", wrap(async (req, res) => {
  const name = typeof req.body?.name === "string" ? req.body.name.trim() : "";
  const email = typeof req.body?.email === "string" ? req.body.email.trim() : "";
  const brief = typeof req.body?.brief === "string" ? req.body.brief.trim() : "";

  if (name.length < 2 || name.length > 120) return res.status(400).json({ error: "Name must be between 2 and 120 characters." });
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ error: "Enter a valid email address." });
  if (brief.length < 10 || brief.length > 5000) return res.status(400).json({ error: "Project brief must be between 10 and 5000 characters." });

  try {
    await store.addSubmission({ name, email, brief });
    return res.status(201).json({ message: "Inquiry received." });
  } catch (error) {
    console.error("Saving contact inquiry failed:", error.message);
    return res.status(502).json({ error: "Could not save the inquiry." });
  }
}));

/* -------------------------------- admin ------------------------------- */
app.get("/api/admin/auth-options", (_req, res) => res.json({ signupEnabled: signupEnabled() }));

const cleanEmail = (v) => (typeof v === "string" ? v.trim().toLowerCase() : "");

app.post("/api/admin/login", wrap(async (req, res) => {
  const key = loginLimiter.key(req);
  if (loginLimiter.blocked(key)) return res.status(429).json({ error: "Too many attempts. Try again in 15 minutes." });
  const identifier = typeof req.body?.username === "string" ? req.body.username.trim() : "";
  const password = typeof req.body?.password === "string" ? req.body.password : "";

  let user = null;
  if (checkOwnerCredentials(identifier, password)) user = { id: "owner", name: process.env.ADMIN_USERNAME, role: "owner" };
  else {
    const row = await store.findUserByEmail(identifier.toLowerCase());
    // verifyPassword runs even when the account is missing, so timing does not reveal which emails exist.
    if (verifyPassword(password, row?.passwordHash) && row) user = { id: row.id, name: row.name, role: row.role };
  }
  if (!user) {
    loginLimiter.fail(key);
    return res.status(401).json({ error: "Incorrect username/email or password." });
  }
  loginLimiter.reset(key);
  setSessionCookie(res, createToken(user));
  res.json({ username: user.name, role: user.role });
}));

app.post("/api/admin/signup", wrap(async (req, res) => {
  if (!signupEnabled()) return res.status(503).json({ error: "Sign-up is turned off. Ask the site owner to set ADMIN_SIGNUP_CODE." });
  const key = loginLimiter.key(req);
  if (loginLimiter.blocked(key)) return res.status(429).json({ error: "Too many attempts. Try again in 15 minutes." });
  const name = typeof req.body?.name === "string" ? req.body.name.trim() : "";
  const email = cleanEmail(req.body?.email);
  const password = typeof req.body?.password === "string" ? req.body.password : "";

  if (!checkSignupCode(typeof req.body?.code === "string" ? req.body.code : "")) {
    loginLimiter.fail(key);
    return res.status(403).json({ error: "That access code is not valid." });
  }
  if (name.length < 2 || name.length > 80) return res.status(400).json({ error: "Enter your name (2–80 characters)." });
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ error: "Enter a valid email address." });
  if (password.length < 8 || password.length > 200) return res.status(400).json({ error: "Password must be at least 8 characters." });
  if (email === String(process.env.ADMIN_USERNAME || "").toLowerCase() || await store.findUserByEmail(email)) return res.status(409).json({ error: "An account with that email already exists." });

  const user = await store.createUser({ name, email, passwordHash: hashPassword(password) });
  setSessionCookie(res, createToken({ id: user.id, name: user.name, role: user.role }));
  res.status(201).json({ username: user.name, role: user.role });
}));

app.post("/api/admin/logout", (_req, res) => { clearSessionCookie(res); res.json({ ok: true }); });

app.use("/api/admin", requireAdmin(store), (_req, res, next) => { res.setHeader("Cache-Control", "no-store"); next(); });

app.get("/api/admin/me", (req, res) => res.json({ username: req.admin.username, role: req.admin.role }));

app.get("/api/admin/users", requireOwner, wrap(async (_req, res) => res.json({ items: await store.listUsers() })));
app.post("/api/admin/users", requireOwner, wrap(async (req, res) => {
  const name = typeof req.body?.name === "string" ? req.body.name.trim() : "";
  const email = cleanEmail(req.body?.email);
  const password = typeof req.body?.password === "string" ? req.body.password : "";
  const role = req.body?.role === "admin" ? "admin" : "editor";
  if (name.length < 2 || name.length > 80) return res.status(400).json({ error: "Enter the person's name (2–80 characters)." });
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ error: "Enter a valid email address." });
  if (password.length < 8 || password.length > 200) return res.status(400).json({ error: "Password must be at least 8 characters." });
  if (email === String(process.env.ADMIN_USERNAME || "").toLowerCase() || await store.findUserByEmail(email)) return res.status(409).json({ error: "An account with that email already exists." });
  const { passwordHash, ...user } = await store.createUser({ name, email, passwordHash: hashPassword(password), role });
  res.status(201).json({ item: user });
}));
app.delete("/api/admin/users/:id", requireOwner, wrap(async (req, res) => {
  if (!(await store.deleteUser(req.params.id))) return res.status(404).json({ error: "User not found." });
  res.json({ ok: true });
}));

app.get("/api/admin/dashboard", wrap(async (_req, res) => {
  await store.ready;
  const [database, counts, media, submissions, settings, recent] = await Promise.all([
    store.describe(), store.countItems(), store.mediaStats(), store.submissionStats(), store.getSettings(), store.listSubmissions(5),
  ]);
  const contentRows = Object.values(counts).reduce((a, b) => a + b, 0);
  const seedError = await store.ready;
  res.json({
    database: { ...database, seedError: seedError?.message || null },
    counts,
    tables: [
      { name: "content_items", rows: contentRows, note: "products, services, quote, FAQ…" },
      { name: "site_settings", rows: Object.keys(settings).filter((k) => !k.startsWith("_")).length, note: "text, theme, custom CSS" },
      { name: "media", rows: media.count, note: media.bytes + " bytes" },
      { name: "contact_submissions", rows: submissions.total, note: submissions.unread + " unread" },
    ],
    media, submissions,
    server: { node: process.version, uptimeSeconds: Math.round((Date.now() - startedAt) / 1000), env: process.env.NODE_ENV || "development", sessionSecretSet: !usingEphemeralSecret },
    recent,
  });
}));

app.get("/api/admin/settings", wrap(async (_req, res) => {
  const content = await getContent(store);
  res.json(content.settings);
}));

app.put("/api/admin/settings/:key", wrap(async (req, res) => {
  if (!settingKeys.includes(req.params.key)) return res.status(404).json({ error: "Unknown setting." });
  const value = cleanSetting(req.params.key, req.body?.value);
  await store.setSetting(req.params.key, value);
  broadcastContentChange("setting", req.params.key);
  res.json({ value });
}));

app.get("/api/admin/base-css", wrap(async (_req, res) => {
  try { res.json({ css: await fs.readFile(path.join(here, "..", "app", "(site)", "globals.css"), "utf8") }); }
  catch { res.json({ css: "/* The base stylesheet is not available next to the API on this server. */" }); }
}));

app.use("/api/admin/collections/:name", (req, res, next) => collectionNames.includes(req.params.name) ? next() : res.status(404).json({ error: "Unknown collection." }));
app.get("/api/admin/collections/:name", wrap(async (req, res) => res.json({ items: await store.listItems(req.params.name) })));
app.post("/api/admin/collections/:name", wrap(async (req, res) => {
  const item = await store.createItem(req.params.name, cleanItem(req.params.name, req.body));
  broadcastContentChange("collection", req.params.name);
  res.status(201).json({ item });
}));
app.post("/api/admin/collections/:name/reorder", wrap(async (req, res) => {
  const ids = Array.isArray(req.body?.ids) ? req.body.ids.filter((id) => typeof id === "string") : [];
  await store.reorderItems(req.params.name, ids);
  broadcastContentChange("collection", req.params.name);
  res.json({ items: await store.listItems(req.params.name) });
}));
app.put("/api/admin/collections/:name/:id", wrap(async (req, res) => {
  const item = await store.updateItem(req.params.name, req.params.id, cleanItem(req.params.name, req.body));
  if (!item) return res.status(404).json({ error: "Item not found." });
  broadcastContentChange("collection", req.params.name);
  res.json({ item });
}));
app.delete("/api/admin/collections/:name/:id", wrap(async (req, res) => {
  if (!(await store.deleteItem(req.params.name, req.params.id))) return res.status(404).json({ error: "Item not found." });
  broadcastContentChange("collection", req.params.name);
  res.json({ ok: true });
}));

const MAGIC = {
  "image/png": (b) => b.subarray(0, 4).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47])),
  "image/jpeg": (b) => b[0] === 0xff && b[1] === 0xd8,
  "image/gif": (b) => b.subarray(0, 3).toString() === "GIF",
  "image/webp": (b) => b.subarray(0, 4).toString() === "RIFF" && b.subarray(8, 12).toString() === "WEBP",
};
app.get("/api/admin/media", wrap(async (_req, res) => res.json({ items: await store.listMedia() })));
app.post("/api/admin/media", wrap(async (req, res) => {
  const match = /^data:(image\/(?:png|jpeg|webp|gif));base64,([A-Za-z0-9+/=]+)$/.exec(typeof req.body?.dataUrl === "string" ? req.body.dataUrl : "");
  if (!match) return res.status(400).json({ error: "Upload a PNG, JPEG, WebP or GIF image." });
  const buffer = Buffer.from(match[2], "base64");
  if (buffer.length > 5 * 1024 * 1024) return res.status(413).json({ error: "Images must be under 5 MB." });
  if (!MAGIC[match[1]](buffer)) return res.status(400).json({ error: "The file content does not match its image type." });
  const name = String(req.body?.name || "image").replace(/[^\w.\- ]/g, "").slice(0, 100) || "image";
  const item = await store.addMedia({ name, mime: match[1], buffer });
  broadcastContentChange("media", item.id);
  res.status(201).json({ item });
}));
app.delete("/api/admin/media/:id", wrap(async (req, res) => {
  if (!(await store.deleteMedia(req.params.id))) return res.status(404).json({ error: "Image not found." });
  broadcastContentChange("media", req.params.id);
  res.json({ ok: true });
}));

app.get("/api/admin/submissions", wrap(async (_req, res) => res.json({ items: await store.listSubmissions() })));
app.patch("/api/admin/submissions/:id", wrap(async (req, res) => {
  const item = await store.updateSubmission(req.params.id, { isRead: req.body?.isRead });
  if (!item) return res.status(404).json({ error: "Message not found." });
  res.json({ item });
}));
app.delete("/api/admin/submissions/:id", wrap(async (req, res) => {
  if (!(await store.deleteSubmission(req.params.id))) return res.status(404).json({ error: "Message not found." });
  res.json({ ok: true });
}));

app.use((error, _req, res, _next) => {
  if (error instanceof SyntaxError && "body" in error) return res.status(400).json({ error: "Request body must be valid JSON." });
  if (error?.type === "entity.too.large") return res.status(413).json({ error: "Request is too large." });
  console.error(error);
  return res.status(500).json({ error: "Unexpected server error." });
});

app.listen(port, () => console.log("Express API listening on port " + port));
