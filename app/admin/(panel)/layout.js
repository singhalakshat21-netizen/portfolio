"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { api } from "../components/api";
import { NotifyProvider } from "../components/ui";

const nav = [
  { label: "Overview", items: [["/admin", "Dashboard"]] },
  { label: "Content", items: [["/admin/products", "Products"], ["/admin/content/services", "Services"], ["/admin/content/steps", "Process steps"], ["/admin/content/reasons", "Why me"], ["/admin/content/quote", "Quote points"], ["/admin/content/faqs", "FAQ"], ["/admin/content/metrics", "Key numbers"], ["/admin/site", "Site text & contact"]] },
  { label: "Appearance", items: [["/admin/design", "Design & CSS"], ["/admin/media", "Images"]] },
  { label: "Inbox", items: [["/admin/messages", "Messages"]] },
  { label: "Access", ownerOnly: true, items: [["/admin/users", "Accounts"]] },
];

export default function PanelLayout({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState(null);
  const [role, setRole] = useState("editor");
  const [menu, setMenu] = useState(false);

  useEffect(() => {
    api("/me").then((d) => { setUser(d.username); setRole(d.role); }).catch(() => router.replace("/admin/login"));
  }, [router]);
  useEffect(() => setMenu(false), [pathname]);

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/json" }, body: "{}" });
    router.replace("/admin/login");
  }

  if (!user) return <div className="boot">Loading…</div>;

  return (
    <NotifyProvider>
      <div className="shell">
        <header className="topbar">
          <button className="btn ghost menu-btn" onClick={() => setMenu(!menu)} aria-label="Toggle menu">☰</button>
          <strong>Portfolio admin</strong>
        </header>
        <aside className={"sidebar" + (menu ? " open" : "")}>
          <div className="brand"><span>◆</span> Portfolio admin</div>
          <nav>
            {nav.filter((group) => !group.ownerOnly || ["owner", "admin"].includes(role)).map((group) => (
              <div key={group.label}>
                <small>{group.label}</small>
                {group.items.map(([href, label]) => <Link key={href} href={href} className={pathname === href ? "active" : ""}>{label}</Link>)}
              </div>
            ))}
          </nav>
          <div className="sidebar-foot">
            <a href="/" target="_blank" rel="noreferrer">View website ↗</a>
            <span className="muted">Signed in as {user} ({role})</span>
            <button className="btn" onClick={logout}>Sign out</button>
          </div>
        </aside>
        <main className="content">{children}</main>
      </div>
    </NotifyProvider>
  );
}
