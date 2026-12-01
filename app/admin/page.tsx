"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Check, Clock3, Edit3, LogOut, Plus, RefreshCw, ShieldCheck, Trash2, Users, X } from "lucide-react";

type Member = { id: string; name: string; email: string; isActive: boolean; createdAt: string };
type Review = { id: string; name: string; role: string; rating: number; message: string; status: "PENDING" | "APPROVED" | "REJECTED"; createdAt: string };
type Stats = { members: number; activeMembers: number; pendingReviews: number; approvedReviews: number };

async function api<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, { ...init, headers: { "Content-Type": "application/json", ...init?.headers } });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || "Request failed.");
  return data as T;
}

export default function AdminPage() {
  const router = useRouter();
  const [tab, setTab] = useState<"overview" | "members" | "reviews">("overview");
  const [stats, setStats] = useState<Stats>({ members: 0, activeMembers: 0, pendingReviews: 0, approvedReviews: 0 });
  const [members, setMembers] = useState<Member[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [editing, setEditing] = useState<Member | null>(null);
  const [memberForm, setMemberForm] = useState({ name: "", email: "", password: "" });

  const load = useCallback(async () => {
    setBusy(true); setError("");
    try {
      const overview = await api<{ stats: Stats }>("/api/admin/overview");
      setStats(overview.stats);
      const [memberData, reviewData] = await Promise.all([
        api<{ members: Member[] }>("/api/admin/members"),
        api<{ reviews: Review[] }>("/api/admin/reviews")
      ]);
      setMembers(memberData.members); setReviews(reviewData.reviews);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unable to load admin data.";
      if (message === "Unauthorized.") router.replace("/admin/login");
      else setError(message);
    } finally { setBusy(false); }
  }, [router]);

  useEffect(() => { void load(); }, [load]);

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.replace("/admin/login");
    router.refresh();
  }

  function openCreate() {
    setEditing(null); setMemberForm({ name: "", email: "", password: "" }); setNotice("");
  }

  function openEdit(member: Member) {
    setEditing(member); setMemberForm({ name: member.name, email: member.email, password: "" }); setNotice("");
  }

  async function saveMember(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(""); setNotice("");
    try {
      if (editing) {
        const payload: Record<string, string> = { name: memberForm.name, email: memberForm.email };
        if (memberForm.password) payload.password = memberForm.password;
        await api("/api/admin/members/" + editing.id, { method: "PATCH", body: JSON.stringify(payload) });
        setNotice("Member details updated.");
      } else {
        await api("/api/admin/members", { method: "POST", body: JSON.stringify(memberForm) });
        setNotice("Member account created.");
      }
      setMemberForm({ name: "", email: "", password: "" }); setEditing(null); await load();
    } catch (err) { setError(err instanceof Error ? err.message : "Could not save member."); }
  }

  async function deleteMember(member: Member) {
    if (!window.confirm("Permanently delete the member account for " + member.email + "?")) return;
    try { await api("/api/admin/members/" + member.id, { method: "DELETE" }); setNotice("Member deleted."); await load(); }
    catch (err) { setError(err instanceof Error ? err.message : "Could not delete member."); }
  }

  async function setMemberActive(member: Member, isActive: boolean) {
    try { await api("/api/admin/members/" + member.id, { method: "PATCH", body: JSON.stringify({ isActive }) }); await load(); }
    catch (err) { setError(err instanceof Error ? err.message : "Could not update member."); }
  }

  async function updateReview(review: Review, status: Review["status"]) {
    try { await api("/api/admin/reviews/" + review.id, { method: "PATCH", body: JSON.stringify({ status }) }); setNotice("Review status updated."); await load(); }
    catch (err) { setError(err instanceof Error ? err.message : "Could not update review."); }
  }

  async function deleteReview(review: Review) {
    if (!window.confirm("Permanently delete this review?")) return;
    try { await api("/api/admin/reviews/" + review.id, { method: "DELETE" }); setNotice("Review deleted."); await load(); }
    catch (err) { setError(err instanceof Error ? err.message : "Could not delete review."); }
  }

  return <main className="admin-shell">
    <aside className="admin-sidebar"><Link href="/" className="admin-brand">HARPOON <span>INNOVATION</span></Link><p className="admin-sidebar-label">WORKSPACE</p>
      <button className={tab === "overview" ? "admin-nav active" : "admin-nav"} onClick={() => setTab("overview")}><ShieldCheck size={17} /> Overview</button>
      <button className={tab === "members" ? "admin-nav active" : "admin-nav"} onClick={() => setTab("members")}><Users size={17} /> Members <span>{stats.members}</span></button>
      <button className={tab === "reviews" ? "admin-nav active" : "admin-nav"} onClick={() => setTab("reviews")}><Check size={17} /> Reviews <span>{stats.pendingReviews}</span></button>
      <div className="admin-sidebar-bottom"><span>ADMIN CONSOLE</span><button onClick={logout}><LogOut size={16} /> Sign out</button></div>
    </aside>
    <section className="admin-main">
      <header className="admin-topbar"><div><p className="admin-eyebrow">HARPOON INNOVATION / ADMIN</p><h1>{tab === "overview" ? "Dashboard" : tab === "members" ? "Member management" : "Review moderation"}</h1></div><button className="admin-ghost" onClick={() => void load()} disabled={busy}><RefreshCw size={15} /> Refresh</button></header>
      {error && <p className="admin-error admin-alert">{error}</p>}{notice && <p className="admin-success">{notice}</p>}
      {tab === "overview" && <><div className="admin-stat-grid">
        <article><span>Total members</span><strong>{stats.members}</strong><small>{stats.activeMembers} active accounts</small></article>
        <article><span>Pending reviews</span><strong>{stats.pendingReviews}</strong><small>Waiting for moderation</small></article>
        <article><span>Published reviews</span><strong>{stats.approvedReviews}</strong><small>Visible on the website</small></article>
      </div><div className="admin-panel"><div className="admin-panel-head"><div><h2>Recent members</h2><p>Latest member registrations</p></div><button className="admin-text-button" onClick={() => setTab("members")}>Manage members →</button></div>
        {members.slice(0, 5).map(member => <div className="admin-list-row" key={member.id}><div className="admin-avatar">{member.name.slice(0, 1).toUpperCase()}</div><div className="admin-row-main"><strong>{member.name}</strong><span>{member.email}</span></div><span className={member.isActive ? "admin-status active" : "admin-status"}>{member.isActive ? "Active" : "Suspended"}</span></div>)}
        {!members.length && <p className="admin-empty">No member accounts yet.</p>}
      </div><div className="admin-panel"><div className="admin-panel-head"><div><h2>Latest reviews</h2><p>Review submissions and moderation status</p></div><button className="admin-text-button" onClick={() => setTab("reviews")}>Moderate reviews →</button></div>
        {reviews.slice(0, 5).map(review => <div className="admin-review-row" key={review.id}><div><strong>{review.name}</strong><span>{"★".repeat(review.rating)} · {review.message.slice(0, 100)}{review.message.length > 100 ? "…" : ""}</span></div><span className={"admin-status " + review.status.toLowerCase()}>{review.status}</span></div>)}
        {!reviews.length && <p className="admin-empty">No reviews submitted yet.</p>}
      </div></>}
      {tab === "members" && <><div className="admin-panel"><div className="admin-panel-head"><div><h2>{editing ? "Edit member" : "Register a member"}</h2><p>{editing ? "Update account information or set a new password." : "Create a member login for your team or collaborator."}</p></div>{editing && <button className="admin-ghost" onClick={openCreate}><X size={15} /> Cancel edit</button>}</div>
        <form className="admin-member-form" onSubmit={saveMember}><label>Full name<input required maxLength={100} value={memberForm.name} onChange={e => setMemberForm({ ...memberForm, name: e.target.value })} /></label><label>Email address<input required type="email" value={memberForm.email} onChange={e => setMemberForm({ ...memberForm, email: e.target.value })} /></label><label>{editing ? "New password (optional)" : "Temporary password"}<input type="password" minLength={12} required={!editing} autoComplete="new-password" value={memberForm.password} onChange={e => setMemberForm({ ...memberForm, password: e.target.value })} placeholder="At least 12 characters" /></label><button className="admin-primary"><Plus size={16} /> {editing ? "Save changes" : "Create member"}</button></form>
      </div><div className="admin-panel"><div className="admin-panel-head"><div><h2>All members</h2><p>{members.length} registered account(s)</p></div></div>
        <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Member</th><th>Status</th><th>Joined</th><th>Actions</th></tr></thead><tbody>{members.map(member => <tr key={member.id}><td><strong>{member.name}</strong><span>{member.email}</span></td><td><span className={member.isActive ? "admin-status active" : "admin-status"}>{member.isActive ? "Active" : "Suspended"}</span></td><td>{new Date(member.createdAt).toLocaleDateString()}</td><td><div className="admin-actions"><button title="Edit member" onClick={() => openEdit(member)}><Edit3 size={15} /></button><button title={member.isActive ? "Suspend member" : "Activate member"} onClick={() => void setMemberActive(member, !member.isActive)}>{member.isActive ? <X size={15} /> : <Check size={15} />}</button><button title="Delete member" className="danger" onClick={() => void deleteMember(member)}><Trash2 size={15} /></button></div></td></tr>)}</tbody></table></div>
      </div></>}
      {tab === "reviews" && <div className="admin-panel"><div className="admin-panel-head"><div><h2>Submitted reviews</h2><p>Approve reviews to publish them on the public website.</p></div></div>
        {reviews.map(review => <article className="admin-review-card" key={review.id}><div className="admin-review-head"><div><strong>{review.name}</strong><span>{review.role || "Client"} · {new Date(review.createdAt).toLocaleString()}</span></div><span className={"admin-status " + review.status.toLowerCase()}>{review.status}</span></div><p className="admin-review-stars">{"★".repeat(review.rating)}{"☆".repeat(5 - review.rating)}</p><p className="admin-review-message">{review.message}</p><div className="admin-review-actions">{review.status !== "APPROVED" && <button className="admin-approve" onClick={() => void updateReview(review, "APPROVED")}><Check size={14} /> Approve & publish</button>}{review.status !== "REJECTED" && <button className="admin-ghost" onClick={() => void updateReview(review, "REJECTED")}><X size={14} /> Reject</button>}{review.status !== "PENDING" && <button className="admin-ghost" onClick={() => void updateReview(review, "PENDING")}><Clock3 size={14} /> Mark pending</button>}<button className="admin-ghost danger-text" onClick={() => void deleteReview(review)}><Trash2 size={14} /> Delete</button></div></article>)}
        {!reviews.length && <p className="admin-empty">No reviews submitted yet.</p>}
      </div>}
    </section>
  </main>;
}
