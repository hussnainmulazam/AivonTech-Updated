"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Briefcase,
  CheckCircle2,
  Loader2,
  LogOut,
  Mail,
  MessageSquare,
  ShieldCheck,
  Users,
} from "lucide-react";
import { ForcePasswordChangeCard } from "@/components/ForcePasswordChangeCard";
import { Logo } from "@/components/Logo";
import {
  api,
  ApiError,
  type ContactRecord,
  type JobApplicationRecord,
  type NewsletterSubscriber,
  type UserPublic,
} from "@/lib/api";

export default function AdminDashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<UserPublic | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const [users, setUsers] = useState<UserPublic[]>([]);
  const [contacts, setContacts] = useState<ContactRecord[]>([]);
  const [applications, setApplications] = useState<JobApplicationRecord[]>([]);
  const [subscribers, setSubscribers] = useState<NewsletterSubscriber[]>([]);

  const loadAdminDatasets = useCallback(async () => {
    const [usersRes, contactsRes, appsRes, subsRes] = await Promise.all([
      api.users.listAll(1, 50),
      api.contact.listAll(1, 50),
      api.careers.listAllApplications(1, 50),
      api.newsletter.listAll(1, 50),
    ]);
    setUsers(usersRes.items);
    setContacts(contactsRes.items);
    setApplications(appsRes.items);
    setSubscribers(subsRes.items);
  }, []);

  useEffect(() => {
    let active = true;

    async function init() {
      try {
        const me = await api.auth.me();
        if (!active) return;

        if (me.role !== "admin") {
          router.replace("/dashboard");
          return;
        }

        setUser(me);
        if (!me.must_change_password) {
          await loadAdminDatasets();
        }
      } catch {
        if (active) {
          router.replace("/admin/login?next=/admin");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    init();
    return () => {
      active = false;
    };
  }, [loadAdminDatasets, router]);

  const handleLogout = async () => {
    await api.auth.logout();
    router.push("/admin/login");
    router.refresh();
  };

  const handlePasswordChanged = async (updatedUser: UserPublic) => {
    setUser(updatedUser);
    setFeedback("Temporary password replaced successfully.");
    setErrorMsg(null);
    await loadAdminDatasets();
  };

  if (loading || !user) {
    return (
      <div className="min-h-[75vh] bg-[#F8FAFC] pt-28 flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-[#00B4D8] animate-spin" />
      </div>
    );
  }

  if (user.must_change_password) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] pt-28 pb-20 px-4 sm:px-6 lg:px-8">
        <ForcePasswordChangeCard
          user={user}
          onPasswordChanged={handlePasswordChanged}
          onLogout={handleLogout}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] pt-28 pb-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Admin Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-white border border-slate-200 rounded-[2rem] p-6 sm:p-8 shadow-sm">
          <div className="flex items-center gap-4 min-w-0">
            <div className="w-14 h-14 shrink-0 rounded-2xl bg-[#1A365D]/5 border border-slate-200 flex items-center justify-center p-2.5">
              <Logo variant="icon" className="w-full h-full" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-extrabold text-[#1A365D] truncate">
                  AIvontech Admin Console
                </h1>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider bg-[#00B4D8]/10 text-[#00B4D8]">
                  <ShieldCheck className="w-3.5 h-3.5" /> {user.role}
                </span>
              </div>
              <p className="text-sm text-slate-500 truncate">{user.email}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-200">
              <CheckCircle2 className="w-4 h-4" /> Protected Session
            </span>
            <Link
              href="/dashboard"
              className="px-4 py-2 rounded-xl border border-slate-200 text-[#1A365D] hover:bg-slate-50 text-sm font-semibold transition-colors"
            >
              Client View
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 text-sm font-semibold transition-colors"
            >
              <LogOut className="w-4 h-4" /> Sign out
            </button>
          </div>
        </div>

        {feedback && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
            {feedback}
          </div>
        )}
        {errorMsg && (
          <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {errorMsg}
          </div>
        )}

        {/* KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex items-center gap-4">
            <div className="w-11 h-11 rounded-xl bg-[#00B4D8]/10 flex items-center justify-center">
              <Users className="w-5 h-5 text-[#00B4D8]" />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Users</p>
              <p className="text-2xl font-extrabold text-[#1A365D]">{users.length}</p>
            </div>
          </div>
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex items-center gap-4">
            <div className="w-11 h-11 rounded-xl bg-[#00B4D8]/10 flex items-center justify-center">
              <MessageSquare className="w-5 h-5 text-[#00B4D8]" />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Inquiries</p>
              <p className="text-2xl font-extrabold text-[#1A365D]">{contacts.length}</p>
            </div>
          </div>
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex items-center gap-4">
            <div className="w-11 h-11 rounded-xl bg-[#00B4D8]/10 flex items-center justify-center">
              <Briefcase className="w-5 h-5 text-[#00B4D8]" />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Applications</p>
              <p className="text-2xl font-extrabold text-[#1A365D]">{applications.length}</p>
            </div>
          </div>
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex items-center gap-4">
            <div className="w-11 h-11 rounded-xl bg-[#00B4D8]/10 flex items-center justify-center">
              <Mail className="w-5 h-5 text-[#00B4D8]" />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Subscribers</p>
              <p className="text-2xl font-extrabold text-[#1A365D]">{subscribers.length}</p>
            </div>
          </div>
        </div>

        {/* Users & Role Governance */}
        <div className="bg-white border border-slate-200 rounded-[2rem] p-6 sm:p-8 shadow-sm space-y-4">
          <h2 className="text-lg font-extrabold text-[#1A365D] flex items-center gap-2">
            <Users className="w-5 h-5 text-[#00B4D8]" /> User Directory & Role Assignment
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs uppercase tracking-wider text-slate-400">
                  <th className="py-3 pr-4">Name</th>
                  <th className="py-3 pr-4">Email</th>
                  <th className="py-3 pr-4">Verified</th>
                  <th className="py-3 pr-4">Role</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map((u) => (
                  <tr key={u.id}>
                    <td className="py-3 pr-4 font-semibold text-[#1A365D]">{u.name}</td>
                    <td className="py-3 pr-4 text-slate-600 break-all">{u.email}</td>
                    <td className="py-3 pr-4">
                      <span
                        className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                          u.is_verified ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"
                        }`}
                      >
                        {u.is_verified ? "verified" : "pending"}
                      </span>
                    </td>
                    <td className="py-3 pr-4">
                      <select
                        aria-label={`Role for ${u.email}`}
                        disabled={u.id === user.id}
                        value={u.role === "admin" ? "admin" : "user"}
                        onChange={async (e) => {
                          const nextRole = e.target.value as "user" | "admin";
                          setErrorMsg(null);
                          try {
                            const updated = await api.users.updateRole(u.id, nextRole);
                            setUsers((prev) => prev.map((item) => (item.id === u.id ? updated : item)));
                            setFeedback(`Updated role for ${updated.email} to ${updated.role}.`);
                          } catch (err) {
                            setErrorMsg(err instanceof ApiError ? err.message : "Failed to update role.");
                          }
                        }}
                        className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold disabled:opacity-60"
                      >
                        <option value="user">user</option>
                        <option value="admin">admin</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Inquiries & Candidate Applications */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white border border-slate-200 rounded-[2rem] p-6 sm:p-8 shadow-sm space-y-4">
            <h2 className="text-lg font-extrabold text-[#1A365D] flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-[#00B4D8]" /> Inbound Inquiries ({contacts.length})
            </h2>
            <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
              {contacts.map((c) => (
                <div key={c.id} className="rounded-xl border border-slate-200 p-4 text-sm space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-bold text-[#1A365D] break-all">
                      {c.full_name} ({c.email})
                    </span>
                    <select
                      aria-label={`Status for inquiry from ${c.full_name}`}
                      value={c.status}
                      onChange={async (e) => {
                        const nextStatus = e.target.value as ContactRecord["status"];
                        const updated = await api.contact.updateStatus(c.id, nextStatus);
                        setContacts((prev) => prev.map((item) => (item.id === c.id ? updated : item)));
                      }}
                      className="rounded-lg border border-slate-200 px-2 py-1 text-xs font-semibold"
                    >
                      <option value="new">new</option>
                      <option value="in_review">in_review</option>
                      <option value="contacted">contacted</option>
                      <option value="closed">closed</option>
                    </select>
                  </div>
                  <p className="text-xs text-slate-600">
                    {c.service_needed} — {c.message}
                  </p>
                </div>
              ))}
              {contacts.length === 0 && (
                <p className="text-sm text-slate-500 font-light">No inquiries found.</p>
              )}
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-[2rem] p-6 sm:p-8 shadow-sm space-y-4">
            <h2 className="text-lg font-extrabold text-[#1A365D] flex items-center gap-2">
              <Briefcase className="w-5 h-5 text-[#00B4D8]" /> Candidate Applications ({applications.length})
            </h2>
            <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
              {applications.map((app) => (
                <div key={app.id} className="rounded-xl border border-slate-200 p-4 text-sm space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-bold text-[#1A365D] break-all">
                      {app.first_name} {app.last_name} ({app.email})
                    </span>
                    <select
                      aria-label={`Status for application from ${app.first_name} ${app.last_name}`}
                      value={app.status}
                      onChange={async (e) => {
                        const nextStatus = e.target.value as JobApplicationRecord["status"];
                        const updated = await api.careers.updateApplicationStatus(app.id, nextStatus);
                        setApplications((prev) =>
                          prev.map((item) => (item.id === app.id ? updated : item)),
                        );
                      }}
                      className="rounded-lg border border-slate-200 px-2 py-1 text-xs font-semibold"
                    >
                      <option value="submitted">submitted</option>
                      <option value="reviewing">reviewing</option>
                      <option value="interview">interview</option>
                      <option value="rejected">rejected</option>
                      <option value="offered">offered</option>
                    </select>
                  </div>
                  <a
                    href={api.careers.resumeDownloadUrl(app.id)}
                    className="text-xs font-bold text-[#00B4D8] hover:underline"
                  >
                    Download Resume ({app.resume_filename})
                  </a>
                </div>
              ))}
              {applications.length === 0 && (
                <p className="text-sm text-slate-500 font-light">No applications found.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
