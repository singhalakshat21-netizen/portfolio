"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { api } from "../../components/api";
import { Field, useNotify } from "../../components/ui";
import { themeFields } from "../../../../lib/schema.js";
import { themeToCss } from "../../../../lib/theme.js";
import { defaultTheme } from "../../../../lib/defaults.js";

const SNIPPETS = [
  ["Round all buttons", ".button { border-radius: 999px; }"],
  ["Bigger hero headline", ".hero h1 { font-size: clamp(48px, 6vw, 80px); }"],
  ["Hide the side chapter rail", ".chapter-rail { display: none; }"],
  ["Hide scroll progress bar", ".progress-track { display: none; }"],
  ["Rounder cards", ".project-card, .why-card, .step-card { border-radius: 18px; }"],
];

export default function DesignPage() {
  const notify = useNotify();
  const [theme, setTheme] = useState(null);
  const [css, setCss] = useState("");
  const [baseCss, setBaseCss] = useState(null);
  const [showBase, setShowBase] = useState(false);
  const [saving, setSaving] = useState(false);
  const [preview, setPreview] = useState(true);
  const frame = useRef(null);

  useEffect(() => {
    api("/settings").then((s) => { setTheme(s.theme); setCss(s.customCss || ""); }).catch((e) => notify(e.message, "error"));
  }, [notify]);

  // Live preview: the iframe is same-origin, so the page can be restyled without saving.
  const applyPreview = useCallback(() => {
    const doc = frame.current?.contentDocument;
    if (!doc || !theme) return;
    const vars = doc.getElementById("theme-variables");
    if (vars) vars.textContent = themeToCss(theme);
    if (theme.fontsUrl && /^https:\/\/fonts\.googleapis\.com\//.test(theme.fontsUrl)) {
      let fontLink = doc.getElementById("preview-fonts");
      if (!fontLink) {
        fontLink = doc.querySelector('link[href^="https://fonts.googleapis.com/css"]') || doc.createElement("link");
        fontLink.id = "preview-fonts";
        fontLink.rel = "stylesheet";
        if (!fontLink.parentNode) doc.head.appendChild(fontLink);
      }
      if (fontLink.href !== theme.fontsUrl) fontLink.href = theme.fontsUrl;
    }
    let custom = doc.getElementById("custom-css");
    if (!custom) { custom = doc.createElement("style"); custom.id = "custom-css"; doc.body.appendChild(custom); }
    custom.textContent = css;
  }, [theme, css]);
  useEffect(applyPreview, [applyPreview]);

  async function loadBase() {
    setShowBase(!showBase);
    if (baseCss === null) api("/base-css").then((d) => setBaseCss(d.css)).catch((e) => notify(e.message, "error"));
  }

  async function save() {
    setSaving(true);
    try {
      const [t] = await Promise.all([api("/settings/theme", { method: "PUT", body: { value: theme } }), api("/settings/customCss", { method: "PUT", body: { value: css } })]);
      setTheme(t.value);
      notify("Saved — the website now uses this design.");
    } catch (error) { notify(error.message, "error"); }
    setSaving(false);
  }

  if (!theme) return <p className="muted">Loading…</p>;
  return (
    <>
      <div className="page-head">
        <div><h1>Design & CSS</h1><p className="muted">Colours, fonts and layout width are applied to the whole website. Custom CSS is loaded after the base stylesheet, so it can override anything.</p></div>
        <div className="actions inline">
          <button type="button" className="btn" onClick={() => setTheme(defaultTheme)}>Reset colours & fonts</button>
          <button type="button" className="btn primary" onClick={save} disabled={saving}>{saving ? "Saving…" : "Save design"}</button>
        </div>
      </div>

      <div className="design-layout">
        <div>
          {themeFields.map((group) => (
            <section className="panel" key={group.group}>
              <h2>{group.group}</h2>
              <div className="fields">{group.fields.map((field) => <Field key={field.name} field={field} value={theme[field.name]} onChange={(v) => setTheme((c) => ({ ...c, [field.name]: v }))} />)}</div>
            </section>
          ))}

          <section className="panel">
            <h2>Custom CSS</h2>
            <p className="muted">Anything you write here is added to every page of the website. Tip: use the variables <code>--orange</code> (accent), <code>--bg</code>, <code>--surface</code>, <code>--text</code>.</p>
            <div className="chips">{SNIPPETS.map(([label, code]) => <button type="button" className="chip" key={label} onClick={() => setCss((c) => (c ? c.replace(/\s*$/, "\n\n") : "") + "/* " + label + " */\n" + code + "\n")}>+ {label}</button>)}</div>
            <textarea className="input code" rows={14} spellCheck={false} value={css} onChange={(e) => setCss(e.target.value)} placeholder={"/* Example */\n.hero h1 { letter-spacing: -1px; }"} />
            <button type="button" className="btn ghost" onClick={loadBase}>{showBase ? "Hide" : "Show"} the base stylesheet (read-only reference)</button>
            {showBase ? <textarea className="input code readonly" rows={18} readOnly value={baseCss ?? "Loading…"} /> : null}
          </section>
        </div>

        <aside className="preview">
          <div className="panel-head"><h2>Live preview</h2><button type="button" className="btn ghost" onClick={() => setPreview(!preview)}>{preview ? "Hide" : "Show"}</button></div>
          {preview ? <iframe ref={frame} title="Website preview" src="/" onLoad={applyPreview} /> : null}
          <p className="muted">Changes show here instantly; press “Save design” to publish them.</p>
        </aside>
      </div>
    </>
  );
}
