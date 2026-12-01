"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function MemberRegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError("");
    try {
      const response = await fetch("/api/auth/register", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Registration failed.");
      router.push("/"); router.refresh();
    } catch (err) { setError(err instanceof Error ? err.message : "Could not create account."); }
    finally { setBusy(false); }
  }

  return <main className="admin-auth-shell"><form className="admin-auth-card" onSubmit={submit}>
    <Link className="admin-brand" href="/">HARPOON <span>INNOVATION</span></Link><p className="admin-eyebrow">MEMBER REGISTRATION</p><h1>Create your account.</h1><p className="admin-muted">Register to become a Harpoon Innovation member.</p>
    <label>Full name<input required maxLength={100} autoComplete="name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} /></label>
    <label>Email address<input type="email" required autoComplete="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} /></label>
    <label>Password<input type="password" required minLength={12} autoComplete="new-password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} /><small>Use at least 12 characters.</small></label>
    {error && <p className="admin-error" role="alert">{error}</p>}<button className="admin-primary" disabled={busy}>{busy ? "Creating account…" : "Create member account"}</button><Link className="admin-back" href="/">← Back to website</Link>
  </form></main>;
}
