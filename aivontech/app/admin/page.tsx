"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Briefcase,
  CheckCircle2,
  FileText,
  LayoutDashboard,
  Loader2,
  LogOut,
  Mail,
  MessageSquare,
  ShieldCheck,
  Users,
} from "lucide-react";
import { ApplicationsManager } from "@/components/admin/ApplicationsManager";
import { JobsManager } from "@/components/admin/JobsManager";
import { ToastContainer, type ToastItem } from "@/components/admin/ToastBanner";
import { ForcePasswordChangeCard } from "@/components/ForcePasswordChangeCard";
import { Logo } from "@/components/Logo";
import {
  api,
  ApiError,
  type AdminOverviewData,
  type ContactRecord,
  type UserPublic,
} from "@/lib/api";

type AdminTab = "overview" | "jobs" | "applications" | "users";

export default function AdminDashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<UserPublic | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<AdminTab>("overview");

  const [overview, setOverview] = useState<AdminOverviewData | null>(null);
  const [users, setUsers] = useState<UserPublic[]>([]);
  const [contacts, setContacts] = useState<ContactRecord[]>([]);
  const [selectedJobFilter, setSelectedJobFilter] = useState("");
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const toastIdRef = useRef(0);

  const pushToast = useCallback((type: "success" | "error", message: string) => {
    toastIdRef.current += 1;
    const id = toastIdRef.current;
    setToasts((prev) => [...prev, { id, type, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 4500);
  }, []);

  const dismissToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const loadOverviewAndAdminData = useCallback(async () => {
    const [overviewRes, usersRes, contactsRes] = await Promise.all([
      api.admin.overview(),
      api.users.listAll(1, 50),
      api.contact.listAll(1, 50),
    ]);
    setOverview(overviewRes.data);
    setUsers(usersRes.items);
    setContacts(contactsRes.items);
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
          await loadOverviewAndAdminData();
        }
      } catch (err) {
        if (active) {
          if (err instanceof ApiError && err.status !== 401 && err.status !== 403) {
            pushToast("error", err.message);
          }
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
  }, [loadOverviewAndAdminData, pushToast, router]);

  const handleLogout = async () => {
    await api.auth.logout();
    router.push("/admin/login");
    router.refresh();
  };

  const handlePasswordChanged = async (updatedUser: UserPublic) => {
    setUser(updatedUser);
    pushToast("success", "Temporary password updated. Welcome to Admin Console.");
    await loadOverviewAndAdminData();
  };

  const handleJumpToJobApplicants = (jobId: string) => {
    setSelectedJobFilter(jobId);
    setActiveTab("applications");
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

  const appCounts = overview?.applications_by_status ?? {
    pending: 0,
    reviewed: 0,
    shortlisted: 0,
    rejected: 0,
    hired: 0,
  };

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
              href="/careers"
              className="px-4 py-2 rounded-xl border border-slate-200 text-[#1A365D] hover:bg-slate-50 text-sm font-semibold transition-colors"
            >
              Public Careers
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

        {/* KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex items-center gap-4">
            <div className="w-11 h-11 rounded-xl bg-[#00B4D8]/10 flex items-center justify-center">
              <Briefcase className="w-5 h-5 text-[#00B4D8]" />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Job Postings</p>
              <p className="text-2xl font-extrabold text-[#1A365D]">{overview?.jobs_total ?? 0}</p>
              <p className="text-[11px] text-slate-500">
                {overview?.jobs_by_status?.active ?? 0} active · {overview?.jobs_by_status?.draft ?? 0} draft ·{" "}
                {overview?.jobs_by_status?.closed ?? 0} closed
              </p>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex items-center gap-4">
            <div className="w-11 h-11 rounded-xl bg-[#00B4D8]/10 flex items-center justify-center">
              <FileText className="w-5 h-5 text-[#00B4D8]" />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Applications</p>
              <p className="text-2xl font-extrabold text-[#1A365D]">{overview?.applications_total ?? 0}</p>
              <p className="text-[11px] text-slate-500">
                {appCounts.pending ?? 0} pending · {appCounts.shortlisted ?? 0} shortlisted
              </p>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex items-center gap-4">
            <div className="w-11 h-11 rounded-xl bg-[#00B4D8]/10 flex items-center justify-center">
              <MessageSquare className="w-5 h-5 text-[#00B4D8]" />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Inquiries</p>
              <p className="text-2xl font-extrabold text-[#1A365D]">{overview?.contacts_count ?? 0}</p>
              <p className="text-[11px] text-slate-500">
                {overview?.subscribers_count ?? 0} newsletter subscribers
              </p>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex items-center gap-4">
            <div className="w-11 h-11 rounded-xl bg-[#00B4D8]/10 flex items-center justify-center">
              <Users className="w-5 h-5 text-[#00B4D8]" />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Registered Users</p>
              <p className="text-2xl font-extrabold text-[#1A365D]">{overview?.users_count ?? 0}</p>
              <p className="text-[11px] text-slate-500">Role-governed accounts</p>
            </div>
          </div>
        </div>

        {/* Per-Status Applications Breakdown Bar */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-sm flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs font-extrabold uppercase tracking-wider text-[#1A365D]">
            Applications by Stage
          </span>
          <div className="flex flex-wrap gap-2">
            {(
              [
                ["pending", "Pending", "bg-amber-50 text-amber-800 border-amber-200"],
                ["reviewed", "Reviewed", "bg-blue-50 text-blue-800 border-blue-200"],
                ["shortlisted", "Shortlisted", "bg-cyan-50 text-cyan-800 border-cyan-200"],
                ["rejected", "Rejected", "bg-rose-50 text-rose-700 border-rose-200"],
                ["hired", "Hired", "bg-emerald-50 text-emerald-700 border-emerald-200"],
              ] as const
            ).map(([key, label, tone]) => (
              <span
                key={key}
                className={`px-3 py-1 rounded-full border text-xs font-bold ${tone}`}
              >
                {label}: {appCounts[key] ?? 0}
              </span>
            ))}
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex flex-wrap gap-2">
          {(
            [
              ["overview", "Overview & Inquiries", LayoutDashboard],
              ["jobs", "Manage Jobs", Briefcase],
              ["applications", "Applications", FileText],
              ["users", "Users & Roles", Users],
            ] as const
          ).map(([id, label, Icon]) => (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold transition-colors ${
                activeTab === id
                  ? "bg-[#1A365D] text-white shadow-sm"
                  : "bg-white border border-slate-200 text-slate-600 hover:text-[#1A365D]"
              }`}
            >
              <Icon className="w-4 h-4" /> {label}
            </button>
          ))}
        </div>

        {/* Tab Views */}
        {activeTab === "overview" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Per-job Applicant Counts */}
            <div className="bg-white border border-slate-200 rounded-[2rem] p-6 sm:p-8 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-extrabold text-[#1A365D] flex items-center gap-2">
                  <Briefcase className="w-5 h-5 text-[#00B4D8]" /> Applicants per Job
                </h2>
                <button
                  type="button"
                  onClick={() => setActiveTab("jobs")}
                  className="text-xs font-bold text-[#00B4D8] hover:underline"
                >
                  Manage Jobs
                </button>
              </div>
              <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
                {(overview?.top_jobs ?? []).map((job) => (
                  <div
                    key={job.id}
                    className="rounded-xl border border-slate-200 p-4 flex items-center justify-between gap-4"
                  >
                    <div className="min-w-0">
                      <p className="font-bold text-[#1A365D] truncate">{job.title}</p>
                      <p className="text-xs text-slate-500">
                        {job.category} · {job.status} · {job.location}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleJumpToJobApplicants(job.id)}
                      className="shrink-0 px-3 py-1.5 rounded-lg bg-[#00B4D8]/10 hover:bg-[#00B4D8]/20 text-xs font-bold text-[#1A365D]"
                    >
                      {job.applications_count ?? 0} applicants · View
                    </button>
                  </div>
                ))}
                {(overview?.top_jobs ?? []).length === 0 && (
                  <p className="text-sm text-slate-500 font-light">No jobs posted yet.</p>
                )}
              </div>
            </div>

            {/* Inbound Inquiries */}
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
                          try {
                            const updated = await api.contact.updateStatus(c.id, nextStatus);
                            setContacts((prev) => prev.map((item) => (item.id === c.id ? updated : item)));
                            pushToast("success", `Updated inquiry status to ${updated.status}.`);
                          } catch (err) {
                            pushToast(
                              "error",
                              err instanceof ApiError ? err.message : "Failed to update inquiry status.",
                            );
                          }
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
          </div>
        )}

        {activeTab === "jobs" && (
          <JobsManager
            onNotify={pushToast}
            onDataChanged={loadOverviewAndAdminData}
            onViewApplicants={handleJumpToJobApplicants}
          />
        )}

        {activeTab === "applications" && (
          <ApplicationsManager
            jobs={overview?.top_jobs ?? []}
            initialJobFilter={selectedJobFilter}
            onClearInitialJobFilter={() => setSelectedJobFilter("")}
            onNotify={pushToast}
            onDataChanged={loadOverviewAndAdminData}
          />
        )}

        {activeTab === "users" && (
          <div className="bg-white border border-slate-200 rounded-[2rem] p-6 sm:p-8 shadow-sm space-y-4">
            <h2 className="text-lg font-extrabold text-[#1A365D] flex items-center gap-2">
              <Mail className="w-5 h-5 text-[#00B4D8]" /> User Directory & Role Assignment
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
                            try {
                              const updated = await api.users.updateRole(u.id, nextRole);
                              setUsers((prev) => prev.map((item) => (item.id === u.id ? updated : item)));
                              pushToast("success", `Updated role for ${updated.email} to ${updated.role}.`);
                            } catch (err) {
                              pushToast(
                                "error",
                                err instanceof ApiError ? err.message : "Failed to update role.",
                              );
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
        )}
      </div>

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
