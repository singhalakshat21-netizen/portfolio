"use client";

import { useEffect, useState } from "react";
import { api, formatDate } from "../../components/api";
import { useNotify } from "../../components/ui";

export default function MessagesPage() {
  const notify = useNotify();
  const [items, setItems] = useState(null);
  useEffect(() => { api("/submissions").then((d) => setItems(d.items)).catch((e) => notify(e.message, "error")); }, [notify]);

  async function toggle(item) {
    try { const { item: next } = await api("/submissions/" + item.id, { method: "PATCH", body: { isRead: !item.isRead } }); setItems((c) => c.map((i) => (i.id === next.id ? next : i))); }
    catch (error) { notify(error.message, "error"); }
  }
  async function remove(item) {
    if (!window.confirm("Delete this message?")) return;
    try { await api("/submissions/" + item.id, { method: "DELETE" }); setItems((c) => c.filter((i) => i.id !== item.id)); }
    catch (error) { notify(error.message, "error"); }
  }

  return (
    <>
      <div className="page-head"><div><h1>Messages</h1><p className="muted">Inquiries sent through the contact form.</p></div></div>
      {items === null ? <p className="muted">Loading…</p> : items.length === 0 ? <section className="panel"><p className="muted">No messages yet.</p></section> : items.map((m) => (
        <article className={"panel message" + (m.isRead ? "" : " unread")} key={m.id}>
          <div className="panel-head"><div><b>{m.name}</b> <a href={"mailto:" + m.email}>{m.email}</a>{!m.isRead ? <span className="badge">New</span> : null}</div><small className="muted">{formatDate(m.createdAt)}</small></div>
          <p className="pre">{m.brief}</p>
          <div className="actions inline"><a className="btn primary" href={"mailto:" + m.email + "?subject=Re: your project inquiry"}>Reply</a><button className="btn" onClick={() => toggle(m)}>Mark as {m.isRead ? "unread" : "read"}</button><button className="btn danger" onClick={() => remove(m)}>Delete</button></div>
        </article>
      ))}
    </>
  );
}
