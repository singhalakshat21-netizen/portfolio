"use client";

import { useEffect, useState } from "react";
import { api, formatDate } from "../../components/api";
import { useNotify } from "../../components/ui";

const emptyForm = { name: "", email: "", password: "", role: "editor" };

export default function UsersPage() {
  const notify = useNotify();
  const [items, setItems] = useState(null);
  const [denied, setDenied] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [show, setShow] = useState(false);
  const [saving, setSaving] = useState(false);
  useEffect(() => {
    api("/users").then((d) => setItems(d.items)).catch((e) => (e.status === 403 ? setDenied(true) : notify(e.message, "error")));
  }, [notify]);

  async function add(event) {
    event.preventDefault();
    setSaving(true);
    try {
      const { item } = await api("/users", { method: "POST", body: form });
      setItems((c) => [...c, item]);
      setForm(emptyForm);
      notify("Account created. Share the email and password with " + item.name + ".");
    } catch (error) { notify(error.message, "error"); }
    setSaving(false);
  }

  async function remove(user) {
    if (!window.confirm("Remove " + user.name + "? They will be signed out and lose access.")) return;
    try { await api("/users/" + user.id, { method: "DELETE" }); setItems((c) => c.filter((u) => u.id !== user.id)); notify("Account removed."); }
    catch (error) { notify(error.message, "error"); }
  }

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  if (denied) return <p className="form-error">Only admins can manage accounts.</p>;
  return (
    <>
      <div className="page-head"><div><h1>Accounts</h1><p className="muted">Add people who can sign in to this admin. <b>Admin</b> can do everything including managing accounts; <b>Editor</b> can edit the website but not accounts. The owner login from <code>.env</code> is not listed and cannot be removed.</p></div></div>

      <section className="panel">
        <h2>Add an account</h2>
        <form onSubmit={add}>
          <div className="fields">
            <div className="field"><label htmlFor="u-name">Full name</label><input id="u-name" className="input" value={form.name} onChange={set("name")} required minLength={2} maxLength={80} autoComplete="off" /></div>
            <div className="field"><label htmlFor="u-email">Email (used to sign in)</label><input id="u-email" className="input" type="email" value={form.email} onChange={set("email")} required autoComplete="off" /></div>
            <div className="field"><label htmlFor="u-pass">Password</label>
              <div className="color-field"><input id="u-pass" className="input" type={show ? "text" : "password"} value={form.password} onChange={set("password")} required minLength={8} placeholder="At least 8 characters" autoComplete="new-password" /><button type="button" className="btn" onClick={() => setShow(!show)}>{show ? "Hide" : "Show"}</button></div></div>
            <div className="field"><label htmlFor="u-role">Role</label><select id="u-role" className="input" value={form.role} onChange={set("role")}><option value="editor">Editor — edit website only</option><option value="admin">Admin — full access + accounts</option></select></div>
          </div>
          <div className="actions"><button className="btn primary" disabled={saving}>{saving ? "Creating…" : "Create account"}</button></div>
        </form>
      </section>

      <section className="panel">
        <h2>All accounts</h2>
        {items === null ? <p className="muted">Loading…</p> : items.length === 0 ? <p className="muted">No accounts yet besides the owner.</p> : (
          <table className="table"><thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Added</th><th /></tr></thead>
            <tbody>{items.map((u) => <tr key={u.id}><td>{u.name}</td><td>{u.email}</td><td>{u.role}</td><td className="muted">{formatDate(u.createdAt)}</td><td><button className="btn danger" onClick={() => remove(u)}>Remove</button></td></tr>)}</tbody></table>
        )}
      </section>
    </>
  );
}
