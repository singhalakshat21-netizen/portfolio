"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function AuthForm({ mode }) { // mode: "signin" | "signup"
  const router = useRouter();
  const [signupEnabled, setSignupEnabled] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    fetch("/api/admin/me", { credentials: "same-origin" }).then((r) => { if (r.ok) router.replace("/admin"); }).catch(() => {});
    fetch("/api/admin/auth-options").then((r) => r.json()).then((d) => setSignupEnabled(Boolean(d.signupEnabled))).catch(() => setSignupEnabled(false));
  }, [router]);

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const form = new FormData(event.currentTarget);
    const body = Object.fromEntries(form.entries());
    if (mode === "signup" && body.password !== body.confirm) { setError("The two passwords do not match."); setBusy(false); return; }
    try {
      const response = await fetch("/api/admin/" + (mode === "signin" ? "login" : "signup"), {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || "Something went wrong.");
      router.replace("/admin");
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <main className="login-page">
      <form className="login-card" onSubmit={submit} key={mode}>
        <div className="login-mark">◆</div>
        <div className="tabs">
          <Link className={mode === "signin" ? "active" : ""} href="/admin/login">Sign in</Link>
          <Link className={mode === "signup" ? "active" : ""} href="/admin/signup">Create account</Link>
        </div>
        <h1>{mode === "signin" ? "Admin sign in" : "Create your account"}</h1>

        {mode === "signin" ? (
          <>
            <p className="muted">Welcome back. Sign in to manage your portfolio.</p>
            <label>Username or email<input className="input" name="username" autoComplete="username" required autoFocus /></label>
            <label>Password<input className="input" name="password" type="password" autoComplete="current-password" required /></label>
          </>
        ) : signupEnabled === null ? (
          <p className="muted">Checking sign-up availability…</p>
        ) : !signupEnabled ? (
          <p className="notice warn">New accounts are turned off. The site owner can enable them by setting <code>ADMIN_SIGNUP_CODE</code> in the server’s <code>.env</code>.</p>
        ) : (
          <>
            <p className="muted">Create an admin account. You need the access code from the site owner.</p>
            <label>Full name<input className="input" name="name" autoComplete="name" required minLength={2} maxLength={80} autoFocus /></label>
            <label>Email<input className="input" name="email" type="email" autoComplete="email" required /></label>
            <label>Password<input className="input" name="password" type="password" autoComplete="new-password" required minLength={8} placeholder="At least 8 characters" /></label>
            <label>Confirm password<input className="input" name="confirm" type="password" autoComplete="new-password" required minLength={8} /></label>
            <label>Access code<input className="input" name="code" type="password" autoComplete="off" required /></label>
          </>
        )}

        {error ? <p className="form-error" role="alert">{error}</p> : null}
        {mode === "signin" || signupEnabled === true ? <button className="btn primary block" type="submit" disabled={busy}>{busy ? "Please wait…" : mode === "signin" ? "Sign in" : "Create account"}</button> : null}
        <p className="switch-line">{mode === "signin" ? <>No account yet? <Link href="/admin/signup">Create one</Link></> : <>Already have an account? <Link href="/admin/login">Sign in</Link></>}</p>
        <a className="back-link" href="/">← Back to website</a>
      </form>
    </main>
  );
}
