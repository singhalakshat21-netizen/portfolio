"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { api, formatBytes, formatDate } from "../components/api";
import { collections } from "../../../lib/schema.js";

const duration = (s) => (s < 120 ? s + "s" : s < 7200 ? Math.round(s / 60) + " min" : (s / 3600).toFixed(1) + " h");

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => { api("/dashboard").then(setData).catch((e) => setError(e.message)); }, []);

  if (error) return <p className="form-error">{error}</p>;
  if (!data) return <p className="muted">Loading dashboard…</p>;
  const { database: db, counts, tables, media, submissions, server, recent } = data;

  const warnings = [];
  if (!db.connected) warnings.push("The database is not reachable: " + (db.error || "unknown error"));
  if (db.seedError) warnings.push("Initial content could not be stored: " + db.seedError + " — have you run supabase/schema.sql?");
  if (db.driver === "Local JSON file") warnings.push("You are using the local file database (server/data). That is fine for development, but hosts with temporary disks will lose it — add your Supabase keys for production.");
  if (!server.sessionSecretSet) warnings.push("ADMIN_SESSION_SECRET is not set, so you will be signed out whenever the API restarts.");

  return (
    <>
      <div className="page-head"><div><h1>Dashboard</h1><p className="muted">Everything about your site and database at a glance.</p></div><a className="btn" href="/" target="_blank" rel="noreferrer">View website ↗</a></div>

      {warnings.map((w) => <div className="notice warn" key={w}>{w}</div>)}

      <section className="stat-row">
        <div className="stat"><small>Database</small><b><i className={"dot " + (db.connected ? "ok" : "bad")} />{db.connected ? "Connected" : "Offline"}</b><span>{db.driver}</span></div>
        <div className="stat"><small>Response time</small><b>{db.latencyMs} ms</b><span>{db.location}</span></div>
        <div className="stat"><small>Messages</small><b>{submissions.total}</b><span>{submissions.unread} unread</span></div>
        <div className="stat"><small>Images stored</small><b>{media.count}</b><span>{formatBytes(media.bytes)}</span></div>
      </section>

      <div className="grid-2">
        <section className="panel">
          <h2>Database tables</h2>
          <table className="table"><thead><tr><th>Table</th><th>Rows</th><th>Holds</th></tr></thead>
            <tbody>{tables.map((t) => <tr key={t.name}><td className="mono">{t.name}</td><td>{t.rows}</td><td className="muted">{t.note}</td></tr>)}</tbody></table>
          <h3>Content by type</h3>
          <div className="chips">{Object.entries(counts).map(([name, n]) => <Link key={name} className="chip" href={name === "projects" ? "/admin/products" : "/admin/content/" + name}>{collections[name].label} <b>{n}</b></Link>)}</div>
        </section>

        <section className="panel">
          <h2>Server</h2>
          <dl className="kv">
            <dt>Storage driver</dt><dd>{db.driver}</dd>
            <dt>Location</dt><dd className="mono">{db.location}</dd>
            <dt>Node.js</dt><dd>{server.node}</dd>
            <dt>Environment</dt><dd>{server.env}</dd>
            <dt>API uptime</dt><dd>{duration(server.uptimeSeconds)}</dd>
          </dl>
          <h3>Quick actions</h3>
          <div className="chips"><Link className="chip" href="/admin/products">Add a product</Link><Link className="chip" href="/admin/design">Change colours / CSS</Link><Link className="chip" href="/admin/media">Upload images</Link><Link className="chip" href="/admin/site">Edit text</Link></div>
        </section>
      </div>

      <section className="panel">
        <div className="panel-head"><h2>Latest messages</h2><Link href="/admin/messages" className="muted">View all →</Link></div>
        {recent.length === 0 ? <p className="muted">No inquiries yet. Submissions from the contact form land here.</p> : (
          <ul className="list">{recent.map((m) => <li key={m.id}><div><b>{m.name}</b> <span className="muted">{m.email}</span>{!m.isRead ? <span className="badge">New</span> : null}<p>{m.brief.slice(0, 140)}{m.brief.length > 140 ? "…" : ""}</p></div><small className="muted">{formatDate(m.createdAt)}</small></li>)}</ul>
        )}
      </section>
    </>
  );
}
