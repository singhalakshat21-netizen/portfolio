"use client";

import { useEffect, useState } from "react";
import { api, formatBytes, formatDate, uploadImage } from "../../components/api";
import { useNotify } from "../../components/ui";

export default function MediaPage() {
  const notify = useNotify();
  const [items, setItems] = useState(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => { api("/media").then((d) => setItems(d.items)).catch((e) => notify(e.message, "error")); }, [notify]);

  async function onFiles(event) {
    setBusy(true);
    try {
      for (const file of event.target.files) {
        const item = await uploadImage(file);
        setItems((c) => [item, ...c]);
      }
      notify("Upload complete.");
    } catch (error) { notify(error.message, "error"); }
    setBusy(false);
    event.target.value = "";
  }

  async function remove(item) {
    if (!window.confirm("Delete “" + item.name + "”? Any product or section still using it will show no image.")) return;
    try { await api("/media/" + item.id, { method: "DELETE" }); setItems((c) => c.filter((i) => i.id !== item.id)); notify("Deleted."); }
    catch (error) { notify(error.message, "error"); }
  }

  const copy = (item) => {
    const url = window.location.origin + "/api/media/" + item.id;
    if (!navigator.clipboard?.writeText) return notify("Clipboard not available. Link: " + url, "error");
    navigator.clipboard.writeText(url).then(() => notify("Link copied.")).catch(() => notify("Could not copy link automatically.", "error"));
  };

  return (
    <>
      <div className="page-head"><div><h1>Images</h1><p className="muted">Your image library. Pick images from here when editing products, services or the hero. Large photos are shrunk automatically.</p></div>
        <label className={"btn primary" + (busy ? " disabled" : "")}>{busy ? "Uploading…" : "+ Upload images"}<input type="file" hidden multiple accept="image/png,image/jpeg,image/webp,image/gif" onChange={onFiles} disabled={busy} /></label></div>
      <section className="panel">
        {items === null ? <p className="muted">Loading…</p> : items.length === 0 ? <p className="muted">No images yet.</p> : (
          <div className="media-grid big">
            {items.map((item) => (
              <figure className="media-card" key={item.id}>
                <img src={"/api/media/" + item.id} alt={item.name} loading="lazy" />
                <figcaption><b>{item.name}</b><small>{formatBytes(item.size)} · {formatDate(item.createdAt)}</small>
                  <span className="actions inline"><button className="btn" onClick={() => copy(item)}>Copy link</button><button className="btn danger" onClick={() => remove(item)}>Delete</button></span></figcaption>
              </figure>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
