"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function MemberLoginPage() {
  const router = useRouter();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError("");
    try {
      const response = await fetch("/api/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Sign-in failed.");
      if (result.role === "ADMIN") { router.push("/admin"); } else { router.push("/"); }
      router.refresh();
    } catch (err) { setError(err instanceof Error ? err.message : "Unable to sign in."); }
    finally { setBusy(false); }
  }

  return <main className="admin-auth-shell"><form className="admin-auth-card" onSubmit={submit}>
    <Link className="admin-brand" href="/">HARPOON <span>INNOVATION</span></Link><p className="admin-eyebrow">MEMBER ACCESS</p><h1>Sign in.</h1><p className="admin-muted">Access your Harpoon Innovation account.</p>
    <label>Email address<input type="email" required autoComplete="username" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} /></label>
    <label>Password<input type="password" required autoComplete="current-password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} /></label>
    {error && <p className="admin-error" role="alert">{error}</p>}<button className="admin-primary" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button><p className="admin-muted admin-auth-foot">New member? <Link href="/member/register">Create an account</Link></p>
  </form></main>;
}
