import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { CONTENT_VERSION, FONT_VERSION, defaultCollections, defaultSettings } from "../lib/defaults.js";

const here = path.dirname(fileURLToPath(import.meta.url));
export const collectionNames = Object.keys(defaultCollections);
const now = () => new Date().toISOString();
const flatten = (row) => ({ ...row.data, id: row.id, position: row.position });

/* ------------------------------------------------------------------ */
/* Local JSON-file adapter — zero setup, used when Supabase is not set */
/* ------------------------------------------------------------------ */
class FileStore {
  driver = "file";
  constructor(dir) {
    this.dir = dir;
    this.file = path.join(dir, "db.json");
    this.state = { settings: {}, items: [], media: [], submissions: [], users: [] };
    this.queue = Promise.resolve();
  }
  async init() {
    await fs.mkdir(path.join(this.dir, "media"), { recursive: true });
    try { this.state = { ...this.state, ...JSON.parse(await fs.readFile(this.file, "utf8")) }; } catch { /* first run */ }
  }
  persist() {
    this.queue = this.queue.then(async () => {
      const tmp = this.file + ".tmp";
      await fs.writeFile(tmp, JSON.stringify(this.state, null, 2));
      await fs.rename(tmp, this.file);
    });
    return this.queue;
  }
  async describe() {
    const started = Date.now();
    await fs.access(this.dir);
    return { driver: "Local JSON file", location: path.relative(process.cwd(), this.file) || this.file, connected: true, latencyMs: Date.now() - started };
  }
  async getSettings() { return { ...this.state.settings }; }
  async setSetting(key, value) { this.state.settings[key] = value; await this.persist(); }

  async listItems(collection) {
    return this.state.items.filter((i) => i.collection === collection).sort((a, b) => a.position - b.position).map(flatten);
  }
  async createItem(collection, data) {
    const existing = this.state.items.filter((i) => i.collection === collection);
    const row = { id: crypto.randomUUID(), collection, position: existing.reduce((m, i) => Math.max(m, i.position), 0) + 1, data, created_at: now(), updated_at: now() };
    this.state.items.push(row);
    await this.persist();
    return flatten(row);
  }
  async updateItem(collection, id, data) {
    const row = this.state.items.find((i) => i.id === id && i.collection === collection);
    if (!row) return null;
    row.data = data; row.updated_at = now();
    await this.persist();
    return flatten(row);
  }
  async deleteItem(collection, id) {
    const before = this.state.items.length;
    this.state.items = this.state.items.filter((i) => !(i.id === id && i.collection === collection));
    await this.persist();
    return this.state.items.length < before;
  }
  async reorderItems(collection, ids) {
    ids.forEach((id, index) => {
      const row = this.state.items.find((i) => i.id === id && i.collection === collection);
      if (row) row.position = index + 1;
    });
    await this.persist();
  }
  async countItems() {
    const counts = Object.fromEntries(collectionNames.map((n) => [n, 0]));
    for (const i of this.state.items) if (i.collection in counts) counts[i.collection] += 1;
    return counts;
  }

  async addMedia({ name, mime, buffer }) {
    const id = crypto.randomUUID();
    await fs.writeFile(path.join(this.dir, "media", id), buffer);
    const meta = { id, name, mime, size: buffer.length, createdAt: now() };
    this.state.media.unshift(meta);
    await this.persist();
    return meta;
  }
  async getMedia(id) {
    const meta = this.state.media.find((m) => m.id === id);
    if (!meta) return null;
    try { return { mime: meta.mime, buffer: await fs.readFile(path.join(this.dir, "media", id)) }; } catch { return null; }
  }
  async listMedia() { return [...this.state.media]; }
  async deleteMedia(id) {
    const before = this.state.media.length;
    this.state.media = this.state.media.filter((m) => m.id !== id);
    await fs.rm(path.join(this.dir, "media", id), { force: true });
    await this.persist();
    return this.state.media.length < before;
  }
  async mediaStats() { return { count: this.state.media.length, bytes: this.state.media.reduce((s, m) => s + m.size, 0) }; }

  async addSubmission({ name, email, brief }) {
    this.state.submissions.unshift({ id: crypto.randomUUID(), name, email, brief, isRead: false, createdAt: now() });
    await this.persist();
  }
  async listSubmissions(limit = 200) { return this.state.submissions.slice(0, limit); }
  async updateSubmission(id, { isRead }) {
    const row = this.state.submissions.find((s) => s.id === id);
    if (!row) return null;
    row.isRead = Boolean(isRead);
    await this.persist();
    return row;
  }
  async deleteSubmission(id) {
    const before = this.state.submissions.length;
    this.state.submissions = this.state.submissions.filter((s) => s.id !== id);
    await this.persist();
    return this.state.submissions.length < before;
  }
  async submissionStats() { return { total: this.state.submissions.length, unread: this.state.submissions.filter((s) => !s.isRead).length }; }

  async createUser({ name, email, passwordHash, role = "editor" }) {
    const user = { id: crypto.randomUUID(), name, email, passwordHash, role, createdAt: now() };
    this.state.users.push(user);
    await this.persist();
    return user;
  }
  async findUserByEmail(email) { return this.state.users.find((u) => u.email === email) || null; }
  async getUser(id) { return this.state.users.find((u) => u.id === id) || null; }
  async listUsers() { return this.state.users.map(({ passwordHash, ...u }) => u); }
  async deleteUser(id) {
    const before = this.state.users.length;
    this.state.users = this.state.users.filter((u) => u.id !== id);
    await this.persist();
    return this.state.users.length < before;
  }
}

/* ------------------------------------------------------------------ */
/* Supabase adapter (PostgREST over fetch; service-role key, server only) */
/* ------------------------------------------------------------------ */
class SupabaseStore {
  driver = "supabase";
  constructor(url, key) {
    this.url = url.replace(/\/$/, "");
    this.key = key;
  }
  async init() {}
  async rest(pathAndQuery, { method = "GET", body, headers = {}, raw = false } = {}) {
    const response = await fetch(this.url + "/rest/v1/" + pathAndQuery, {
      method,
      headers: { apikey: this.key, Authorization: "Bearer " + this.key, "Content-Type": "application/json", ...headers },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    if (!response.ok) throw new Error("Supabase " + method + " " + pathAndQuery.split("?")[0] + " failed (" + response.status + "): " + (await response.text()).slice(0, 300));
    if (raw) return response;
    const text = await response.text();
    return text ? JSON.parse(text) : null;
  }
  async count(table, filter = "") {
    const response = await this.rest(table + "?select=id&limit=1" + filter, { headers: { Prefer: "count=exact" }, raw: true });
    return Number((response.headers.get("content-range") || "*/0").split("/")[1]) || 0;
  }
  async describe() {
    const started = Date.now();
    let host = "";
    try { host = new URL(this.url).hostname; } catch { /* ignore */ }
    try {
      await this.rest("site_settings?select=key&limit=1");
      return { driver: "Supabase Postgres", location: host, connected: true, latencyMs: Date.now() - started };
    } catch (error) {
      return { driver: "Supabase Postgres", location: host, connected: false, latencyMs: Date.now() - started, error: error.message };
    }
  }
  async getSettings() {
    const rows = await this.rest("site_settings?select=key,value");
    return Object.fromEntries(rows.map((r) => [r.key, r.value]));
  }
  async setSetting(key, value) {
    await this.rest("site_settings?on_conflict=key", { method: "POST", headers: { Prefer: "resolution=merge-duplicates,return=minimal" }, body: { key, value, updated_at: now() } });
  }

  async listItems(collection) {
    const rows = await this.rest("content_items?select=id,position,data&collection=eq." + encodeURIComponent(collection) + "&order=position.asc");
    return rows.map(flatten);
  }
  async createItem(collection, data) {
    const last = await this.rest("content_items?select=position&collection=eq." + encodeURIComponent(collection) + "&order=position.desc&limit=1");
    const rows = await this.rest("content_items", { method: "POST", headers: { Prefer: "return=representation" }, body: { collection, position: (last[0]?.position || 0) + 1, data } });
    return flatten(rows[0]);
  }
  async updateItem(collection, id, data) {
    const rows = await this.rest("content_items?id=eq." + encodeURIComponent(id) + "&collection=eq." + encodeURIComponent(collection), { method: "PATCH", headers: { Prefer: "return=representation" }, body: { data, updated_at: now() } });
    return rows[0] ? flatten(rows[0]) : null;
  }
  async deleteItem(collection, id) {
    const rows = await this.rest("content_items?id=eq." + encodeURIComponent(id) + "&collection=eq." + encodeURIComponent(collection), { method: "DELETE", headers: { Prefer: "return=representation" } });
    return rows.length > 0;
  }
  async reorderItems(collection, ids) {
    await Promise.all(ids.map((id, index) => this.rest("content_items?id=eq." + encodeURIComponent(id) + "&collection=eq." + encodeURIComponent(collection), { method: "PATCH", headers: { Prefer: "return=minimal" }, body: { position: index + 1 } })));
  }
  async countItems() {
    const counts = await Promise.all(collectionNames.map((n) => this.count("content_items", "&collection=eq." + n)));
    return Object.fromEntries(collectionNames.map((n, i) => [n, counts[i]]));
  }

  async addMedia({ name, mime, buffer }) {
    const rows = await this.rest("media", { method: "POST", headers: { Prefer: "return=representation" }, body: { name, mime, size: buffer.length, data: buffer.toString("base64") } });
    const r = rows[0];
    return { id: r.id, name: r.name, mime: r.mime, size: r.size, createdAt: r.created_at };
  }
  async getMedia(id) {
    const rows = await this.rest("media?select=mime,data&id=eq." + encodeURIComponent(id));
    return rows[0] ? { mime: rows[0].mime, buffer: Buffer.from(rows[0].data, "base64") } : null;
  }
  async listMedia() {
    const rows = await this.rest("media?select=id,name,mime,size,created_at&order=created_at.desc");
    return rows.map((r) => ({ id: r.id, name: r.name, mime: r.mime, size: r.size, createdAt: r.created_at }));
  }
  async deleteMedia(id) {
    const rows = await this.rest("media?id=eq." + encodeURIComponent(id), { method: "DELETE", headers: { Prefer: "return=representation" } });
    return rows.length > 0;
  }
  async mediaStats() {
    const rows = await this.rest("media?select=size");
    return { count: rows.length, bytes: rows.reduce((s, r) => s + r.size, 0) };
  }

  static toUser(r) { return { id: r.id, name: r.name, email: r.email, passwordHash: r.password_hash, role: r.role, createdAt: r.created_at }; }
  async createUser({ name, email, passwordHash, role = "editor" }) {
    const rows = await this.rest("admin_users", { method: "POST", headers: { Prefer: "return=representation" }, body: { name, email, password_hash: passwordHash, role } });
    return SupabaseStore.toUser(rows[0]);
  }
  async findUserByEmail(email) {
    const rows = await this.rest("admin_users?select=*&email=eq." + encodeURIComponent(email));
    return rows[0] ? SupabaseStore.toUser(rows[0]) : null;
  }
  async getUser(id) {
    const rows = await this.rest("admin_users?select=*&id=eq." + encodeURIComponent(id));
    return rows[0] ? SupabaseStore.toUser(rows[0]) : null;
  }
  async listUsers() {
    return (await this.rest("admin_users?select=id,name,email,role,created_at&order=created_at.asc")).map((r) => ({ id: r.id, name: r.name, email: r.email, role: r.role, createdAt: r.created_at }));
  }
  async deleteUser(id) {
    const rows = await this.rest("admin_users?id=eq." + encodeURIComponent(id), { method: "DELETE", headers: { Prefer: "return=representation" } });
    return rows.length > 0;
  }

  static toSubmission(r) { return { id: r.id, name: r.name, email: r.email, brief: r.project_brief, isRead: r.is_read, createdAt: r.created_at }; }
  async addSubmission({ name, email, brief }) {
    await this.rest("contact_submissions", { method: "POST", headers: { Prefer: "return=minimal" }, body: { name, email, project_brief: brief } });
  }
  async listSubmissions(limit = 200) {
    return (await this.rest("contact_submissions?select=*&order=created_at.desc&limit=" + limit)).map(SupabaseStore.toSubmission);
  }
  async updateSubmission(id, { isRead }) {
    const rows = await this.rest("contact_submissions?id=eq." + encodeURIComponent(id), { method: "PATCH", headers: { Prefer: "return=representation" }, body: { is_read: Boolean(isRead) } });
    return rows[0] ? SupabaseStore.toSubmission(rows[0]) : null;
  }
  async deleteSubmission(id) {
    const rows = await this.rest("contact_submissions?id=eq." + encodeURIComponent(id), { method: "DELETE", headers: { Prefer: "return=representation" } });
    return rows.length > 0;
  }
  async submissionStats() {
    const [total, unread] = await Promise.all([this.count("contact_submissions"), this.count("contact_submissions", "&is_read=eq.false")]);
    return { total, unread };
  }
}

/* ------------------------------------------------------------------ */
export async function createStore() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const store = url && key && !/your-project|your-service-role/.test(url + key)
    ? new SupabaseStore(url, key)
    : new FileStore(process.env.DATA_DIR || path.join(here, "data"));
  await store.init();
  store.ready = seed(store).then(() => null, (error) => { console.error("Could not seed the database:", error.message); return error; });
  return store;
}

// First run, or when the built-in content has been revised (CONTENT_VERSION): replace the
// editable content with the built-in copy. Images, messages and accounts are never touched.
async function seed(store) {
  const settings = await store.getSettings();
  if ((settings._contentVersion || 0) >= CONTENT_VERSION) {
    // Content is current; only roll out new default fonts if they changed.
    if ((settings._fontVersion || 0) < FONT_VERSION) {
      const { fontDisplay, fontBody, fontMono, fontsUrl } = defaultSettings.theme;
      await store.setSetting("theme", { ...defaultSettings.theme, ...(settings.theme || {}), fontDisplay, fontBody, fontMono, fontsUrl });
      await store.setSetting("_fontVersion", FONT_VERSION);
    }
    return;
  }
  const obsolete = ["pricing", "testimonials"]; // collections from the first template
  for (const name of [...collectionNames, ...obsolete]) {
    for (const item of await store.listItems(name)) await store.deleteItem(name, item.id);
  }
  for (const [name, items] of Object.entries(defaultCollections)) for (const item of items) await store.createItem(name, item);
  await store.setSetting("general", defaultSettings.general);
  await store.setSetting("theme", defaultSettings.theme);
  if (!("customCss" in settings)) await store.setSetting("customCss", "");
  await store.setSetting("_contentVersion", CONTENT_VERSION);
  await store.setSetting("_fontVersion", FONT_VERSION);
}

export async function getContent(store) {
  const [settings, ...lists] = await Promise.all([store.getSettings(), ...collectionNames.map((n) => store.listItems(n))]);
  return {
    settings: {
      general: { ...defaultSettings.general, ...(settings.general || {}) },
      theme: { ...defaultSettings.theme, ...(settings.theme || {}) },
      customCss: settings.customCss || "",
    },
    collections: Object.fromEntries(collectionNames.map((n, i) => [n, lists[i]])),
  };
}
