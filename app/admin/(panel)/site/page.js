"use client";

import { useEffect, useState } from "react";
import { api } from "../../components/api";
import { Field, useNotify } from "../../components/ui";
import { generalFields } from "../../../../lib/schema.js";

export default function SitePage() {
  const notify = useNotify();
  const [values, setValues] = useState(null);
  const [saving, setSaving] = useState(false);
  useEffect(() => { api("/settings").then((s) => setValues(s.general)).catch((e) => notify(e.message, "error")); }, [notify]);

  async function save(event) {
    event.preventDefault();
    setSaving(true);
    try {
      const { value } = await api("/settings/general", { method: "PUT", body: { value: values } });
      setValues(value);
      notify("Saved — the website is updated.");
    } catch (error) { notify(error.message, "error"); }
    setSaving(false);
  }

  if (!values) return <p className="muted">Loading…</p>;
  return (
    <form onSubmit={save}>
      <div className="page-head"><div><h1>Site text & contact</h1><p className="muted">Headlines, descriptions, contact details, hero image and SEO. Saved changes show on the website straight away.</p></div><button className="btn primary" disabled={saving}>{saving ? "Saving…" : "Save changes"}</button></div>
      {generalFields.map((group) => (
        <section className="panel" key={group.group}>
          <h2>{group.group}</h2>
          <div className="fields">{group.fields.map((field) => <Field key={field.name} field={field} value={values[field.name]} onChange={(v) => setValues((c) => ({ ...c, [field.name]: v }))} />)}</div>
        </section>
      ))}
    </form>
  );
}
