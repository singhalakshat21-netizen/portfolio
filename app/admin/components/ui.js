"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { api, formatBytes, uploadImage } from "./api";

/* ---------- notifications ---------- */
export const NotifyContext = createContext(() => {});
export const useNotify = () => useContext(NotifyContext);

export function NotifyProvider({ children }) {
  const [toast, setToast] = useState(null);
  const timer = useRef(null);
  const notify = useCallback((message, kind = "ok") => {
    setToast({ message, kind });
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setToast(null), 4200);
  }, []);
  return (
    <NotifyContext.Provider value={notify}>
      {children}
      {toast ? <div className={"toast " + toast.kind} role="status">{toast.message}</div> : null}
    </NotifyContext.Provider>
  );
}

/* ---------- media library modal + image field ---------- */
export function MediaPicker({ onPick, onClose }) {
  const notify = useNotify();
  const [items, setItems] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => { api("/media").then((d) => setItems(d.items)).catch((e) => notify(e.message, "error")); }, [notify]);

  async function onFiles(event) {
    setBusy(true);
    try {
      for (const file of event.target.files) {
        const item = await uploadImage(file);
        setItems((current) => [item, ...(current || [])]);
      }
    } catch (error) { notify(error.message, "error"); }
    setBusy(false);
    event.target.value = "";
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" role="dialog" aria-label="Media library" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head"><h3>Choose an image</h3><button className="btn ghost" type="button" onClick={onClose}>Close</button></div>
        <label className={"btn primary upload-btn" + (busy ? " disabled" : "")}>{busy ? "Uploading…" : "Upload new image"}<input type="file" accept="image/png,image/jpeg,image/webp,image/gif" multiple hidden onChange={onFiles} disabled={busy} /></label>
        {items === null ? <p className="muted">Loading…</p> : items.length === 0 ? <p className="muted">No images yet — upload your first one.</p> : (
          <div className="media-grid">
            {items.map((item) => (
              <button type="button" key={item.id} className="media-tile" onClick={() => onPick("/api/media/" + item.id)}>
                <img src={"/api/media/" + item.id} alt={item.name} loading="lazy" />
                <span>{item.name}<small>{formatBytes(item.size)}</small></span>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export function ImageField({ value, onChange }) {
  const [open, setOpen] = useState(false);
  const [urlDraft, setUrlDraft] = useState(() => (value && !value.startsWith("/api/media/") ? value : ""));

  useEffect(() => {
    setUrlDraft(value && !value.startsWith("/api/media/") ? value : "");
  }, [value]);

  return (
    <div className="image-field">
      <div className="image-preview">{value ? <img src={value} alt="" /> : <span>No image</span>}</div>
      <div className="image-actions">
        <button type="button" className="btn" onClick={() => setOpen(true)}>{value ? "Change image" : "Choose / upload"}</button>
        {value ? <button type="button" className="btn ghost" onClick={() => { setUrlDraft(""); onChange(""); }}>Remove</button> : null}
        <input
          className="input"
          placeholder="…or paste an https:// image link"
          value={urlDraft}
          onChange={(e) => {
            const next = e.target.value;
            setUrlDraft(next);
            onChange(next);
          }}
        />
      </div>
      {open ? <MediaPicker onClose={() => setOpen(false)} onPick={(url) => { setUrlDraft(""); onChange(url); setOpen(false); }} /> : null}
    </div>
  );
}

/* ---------- generic field renderer driven by lib/schema.js ---------- */
const POPULAR_FONTS = ["Manrope", "IBM Plex Sans", "Bricolage Grotesque", "Work Sans", "Fraunces", "Nunito", "Red Hat Display", "Instrument Sans", "Spline Sans Mono", "Inter", "Poppins", "Playfair Display", "DM Sans", "Space Grotesk", "Lora", "JetBrains Mono", "Montserrat"];

export function Field({ field, value, onChange }) {
  const id = "f-" + field.name;
  let control;
  switch (field.type) {
    case "textarea":
      control = <textarea id={id} className="input" rows={4} value={value ?? ""} maxLength={field.max} placeholder={field.placeholder} onChange={(e) => onChange(e.target.value)} />;
      break;
    case "list":
      control = <textarea id={id} className="input" rows={Math.max(3, (value || []).length + 1)} value={(value || []).join("\n")} placeholder="One per line" onChange={(e) => onChange(e.target.value.split("\n"))} />;
      break;
    case "bool":
      control = <label className="switch"><input id={id} type="checkbox" checked={Boolean(value)} onChange={(e) => onChange(e.target.checked)} /><span>{value ? "Yes" : "No"}</span></label>;
      break;
    case "select":
      control = <select id={id} className="input" value={value ?? field.options[0].value} onChange={(e) => onChange(e.target.value)}>{field.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</select>;
      break;
    case "image":
      control = <ImageField value={value} onChange={onChange} />;
      break;
    case "color":
      control = (
        <div className="color-field">
          <input type="color" aria-label={field.label + " picker"} value={/^#[0-9a-f]{6}$/i.test(value || "") ? value : "#000000"} onChange={(e) => onChange(e.target.value)} />
          <input id={id} className="input mono" value={value ?? ""} onChange={(e) => onChange(e.target.value)} spellCheck={false} />
        </div>
      );
      break;
    case "font":
      control = <><input id={id} className="input" list="font-options" value={value ?? ""} onChange={(e) => onChange(e.target.value)} /><datalist id="font-options">{POPULAR_FONTS.map((f) => <option key={f} value={f} />)}</datalist></>;
      break;
    default:
      control = <input id={id} className="input" type="text" value={value ?? ""} maxLength={field.max} placeholder={field.placeholder} onChange={(e) => onChange(e.target.value)} />;
  }
  return <div className={"field" + (field.type === "textarea" || field.type === "list" || field.type === "image" ? " wide" : "")}><label htmlFor={id}>{field.label}{field.required ? <i> *</i> : null}</label>{control}</div>;
}
