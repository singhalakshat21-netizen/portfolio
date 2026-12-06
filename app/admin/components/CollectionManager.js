"use client";

import { useEffect, useState } from "react";
import { api } from "./api";
import { Field, useNotify } from "./ui";
import { collections } from "../../../lib/schema.js";

const blank = (def) => Object.fromEntries(def.fields.map((f) => [f.name, f.type === "list" ? [] : f.type === "bool" ? false : f.type === "select" ? f.options[0].value : ""]));

export default function CollectionManager({ name }) {
  const def = collections[name];
  const notify = useNotify();
  const [items, setItems] = useState(null);
  const [selected, setSelected] = useState(null); // item id, "new" or null
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setItems(null); setSelected(null); setForm(null);
    api("/collections/" + name).then((d) => setItems(d.items)).catch((e) => notify(e.message, "error"));
  }, [name, notify]);

  function open(item) {
    setSelected(item.id);
    setForm(Object.fromEntries(def.fields.map((f) => [f.name, item[f.name] ?? blank(def)[f.name]])));
  }
  function create() { setSelected("new"); setForm(blank(def)); }

  async function save(event) {
    event.preventDefault();
    setSaving(true);
    try {
      if (selected === "new") {
        const { item } = await api("/collections/" + name, { method: "POST", body: form });
        setItems((c) => [...c, item]); setSelected(item.id);
      } else {
        const { item } = await api("/collections/" + name + "/" + selected, { method: "PUT", body: form });
        setItems((c) => c.map((i) => (i.id === item.id ? item : i)));
      }
      notify("Saved — the website is updated.");
    } catch (error) { notify(error.message, "error"); }
    setSaving(false);
  }

  async function remove() {
    if (!window.confirm("Delete this " + def.singular + "? This cannot be undone.")) return;
    try {
      await api("/collections/" + name + "/" + selected, { method: "DELETE" });
      setItems((c) => c.filter((i) => i.id !== selected)); setSelected(null); setForm(null);
      notify("Deleted.");
    } catch (error) { notify(error.message, "error"); }
  }

  async function move(index, delta) {
    const next = [...items];
    const target = index + delta;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    setItems(next);
    try { await api("/collections/" + name + "/reorder", { method: "POST", body: { ids: next.map((i) => i.id) } }); }
    catch (error) { notify(error.message, "error"); }
  }

  return (
    <>
      <div className="page-head">
        <div><h1>{def.label}</h1><p className="muted">{def.help || "Add, edit, reorder or remove entries. Changes appear on the website immediately."}</p></div>
        <button className="btn primary" onClick={create}>+ Add {def.singular}</button>
      </div>
      <div className="split">
        <section className="panel list-panel">
          {items === null ? <p className="muted">Loading…</p> : items.length === 0 ? <p className="muted">Nothing here yet. Add your first {def.singular}.</p> : (
            <ul className="items">
              {items.map((item, index) => (
                <li key={item.id} className={selected === item.id ? "active" : ""}>
                  <button className="item-main" onClick={() => open(item)}>
                    {def.imageField ? <span className="thumb">{item[def.imageField] ? <img src={item[def.imageField]} alt="" /> : "—"}</span> : null}
                    <span><b>{item[def.titleField] || "Untitled"}</b>{def.subtitleField ? <small>{item[def.subtitleField]}</small> : null}</span>
                  </button>
                  <span className="order">
                    <button aria-label="Move up" disabled={index === 0} onClick={() => move(index, -1)}>↑</button>
                    <button aria-label="Move down" disabled={index === items.length - 1} onClick={() => move(index, 1)}>↓</button>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
        <section className="panel editor-panel">
          {form ? (
            <form onSubmit={save}>
              <div className="panel-head"><h2>{selected === "new" ? "New " + def.singular : "Edit " + def.singular}</h2></div>
              <div className="fields">{def.fields.map((field) => <Field key={field.name} field={field} value={form[field.name]} onChange={(v) => setForm((f) => ({ ...f, [field.name]: v }))} />)}</div>
              <div className="actions">
                <button className="btn primary" type="submit" disabled={saving}>{saving ? "Saving…" : selected === "new" ? "Create" : "Save changes"}</button>
                {selected !== "new" ? <button type="button" className="btn danger" onClick={remove}>Delete</button> : null}
              </div>
            </form>
          ) : <p className="muted empty">Select an entry to edit it, or add a new one.</p>}
        </section>
      </div>
    </>
  );
}
