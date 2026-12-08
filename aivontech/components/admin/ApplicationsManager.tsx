"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Download,
  ExternalLink,
  Eye,
  FileText,
  Loader2,
  RefreshCw,
  Search,
  X,
} from "lucide-react";
import {
  api,
  ApiError,
  type ApplicationStatus,
  type JobApplicationRecord,
  type JobPosting,
} from "@/lib/api";

interface Props {
  jobs: JobPosting[];
  initialJobFilter?: string;
  onClearInitialJobFilter?: () => void;
  onNotify: (type: "success" | "error", message: string) => void;
  onDataChanged: () => void;
}

const APP_STATUS_OPTIONS: { value: ApplicationStatus; label: string }[] = [
  { value: "pending", label: "Pending" },
  { value: "reviewed", label: "Reviewed" },
  { value: "shortlisted", label: "Shortlisted" },
  { value: "rejected", label: "Rejected" },
  { value: "hired", label: "Hired" },
];

export function ApplicationsManager({
  jobs,
  initialJobFilter = "",
  onClearInitialJobFilter,
  onNotify,
  onDataChanged,
}: Props) {
  const [applications, setApplications] = useState<JobApplicationRecord[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [jobId, setJobId] = useState(initialJobFilter);
  const [statusFilter, setStatusFilter] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [sortBy, setSortBy] = useState("created_at");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");

  const [selectedApp, setSelectedApp] = useState<JobApplicationRecord | null>(null);
  const [detailStatus, setDetailStatus] = useState<ApplicationStatus>("pending");
  const [detailNotes, setDetailNotes] = useState("");
  const [savingDetail, setSavingDetail] = useState(false);
  const [showResumePreview, setShowResumePreview] = useState(false);

  useEffect(() => {
    setJobId(initialJobFilter);
    setPage(1);
  }, [initialJobFilter]);

  const fetchApplications = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.admin.listApplications({
        page,
        pageSize: 15,
        search,
        jobId: jobId || undefined,
        status: statusFilter || undefined,
        dateFrom: dateFrom || undefined,
        dateTo: dateTo || undefined,
        sortBy,
        sortDir,
      });
      setApplications(res.data.items);
      setTotal(res.data.total);
      setTotalPages(res.data.total_pages);
    } catch (err) {
      onNotify("error", err instanceof ApiError ? err.message : "Failed to load applications.");
    } finally {
      setLoading(false);
    }
  }, [dateFrom, dateTo, jobId, onNotify, page, search, sortBy, sortDir, statusFilter]);

  useEffect(() => {
    fetchApplications();
  }, [fetchApplications]);

  const openDetailModal = (app: JobApplicationRecord) => {
    setSelectedApp(app);
    setDetailStatus(app.status);
    setDetailNotes(app.admin_notes || "");
    setShowResumePreview(app.resume_mime_type === "application/pdf");
  };

  const handleQuickStatusChange = async (app: JobApplicationRecord, nextStatus: ApplicationStatus) => {
    try {
      const res = await api.admin.updateApplication(app.id, { status: nextStatus });
      setApplications((prev) => prev.map((item) => (item.id === app.id ? res.data : item)));
      onNotify("success", res.message);
      onDataChanged();
    } catch (err) {
      onNotify("error", err instanceof ApiError ? err.message : "Failed to update application status.");
    }
  };

  const handleSaveDetail = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedApp) return;
    setSavingDetail(true);
    try {
      const res = await api.admin.updateApplication(selectedApp.id, {
        status: detailStatus,
        admin_notes: detailNotes.trim(),
      });
      setApplications((prev) => prev.map((item) => (item.id === selectedApp.id ? res.data : item)));
      setSelectedApp(res.data);
      onNotify("success", res.message);
      onDataChanged();
    } catch (err) {
      onNotify("error", err instanceof ApiError ? err.message : "Failed to save application notes.");
    } finally {
      setSavingDetail(false);
    }
  };

  const exportUrl = api.admin.exportApplicationsCsvUrl({
    search,
    jobId: jobId || undefined,
    status: statusFilter || undefined,
    dateFrom: dateFrom || undefined,
    dateTo: dateTo || undefined,
  });

  return (
    <div className="bg-white border border-slate-200 rounded-[2rem] p-6 sm:p-8 shadow-sm space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-[#1A365D] flex items-center gap-2">
            <FileText className="w-5 h-5 text-[#00B4D8]" /> Candidate Applications ({total})
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Review resumes, filter candidates, update hiring stage, and export to CSV.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={fetchApplications}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-[#1A365D] hover:bg-slate-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} /> Refresh
          </button>
          <a
            href={exportUrl}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1A365D] hover:bg-[#0c1f3a] text-white text-xs font-bold transition-colors"
          >
            <Download className="w-3.5 h-3.5" /> Export CSV
          </a>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
        <div className="relative lg:col-span-2">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setPage(1);
              setSearch(e.target.value);
            }}
            placeholder="Search name, email, phone, job..."
            className="w-full h-10 rounded-xl border border-slate-200 bg-[#F8FAFC] pl-10 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-[#00B4D8]"
          />
        </div>

        <select
          aria-label="Filter by job"
          value={jobId}
          onChange={(e) => {
            setPage(1);
            setJobId(e.target.value);
            if (!e.target.value) onClearInitialJobFilter?.();
          }}
          className="h-10 rounded-xl border border-slate-200 bg-[#F8FAFC] px-3 text-sm font-semibold text-[#1A365D]"
        >
          <option value="">All Jobs</option>
          {jobs.map((j) => (
            <option key={j.id} value={j.id}>
              {j.title}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by status"
          value={statusFilter}
          onChange={(e) => {
            setPage(1);
            setStatusFilter(e.target.value);
          }}
          className="h-10 rounded-xl border border-slate-200 bg-[#F8FAFC] px-3 text-sm font-semibold text-[#1A365D]"
        >
          <option value="">All Statuses</option>
          {APP_STATUS_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>

        <input
          type="date"
          aria-label="Applied from date"
          value={dateFrom}
          onChange={(e) => {
            setPage(1);
            setDateFrom(e.target.value);
          }}
          className="h-10 rounded-xl border border-slate-200 bg-[#F8FAFC] px-3 text-xs text-slate-700"
        />

        <div className="flex gap-2">
          <input
            type="date"
            aria-label="Applied to date"
            value={dateTo}
            onChange={(e) => {
              setPage(1);
              setDateTo(e.target.value);
            }}
            className="flex-1 min-w-0 h-10 rounded-xl border border-slate-200 bg-[#F8FAFC] px-2 text-xs text-slate-700"
          />
          <select
            aria-label="Sort applications"
            value={`${sortBy}:${sortDir}`}
            onChange={(e) => {
              const [field, dir] = e.target.value.split(":");
              setSortBy(field);
              setSortDir(dir as "asc" | "desc");
            }}
            className="h-10 rounded-xl border border-slate-200 bg-[#F8FAFC] px-2 text-xs font-semibold text-[#1A365D]"
          >
            <option value="created_at:desc">Newest</option>
            <option value="created_at:asc">Oldest</option>
            <option value="first_name:asc">Name A-Z</option>
            <option value="status:asc">Status</option>
          </select>
        </div>
      </div>

      {(search || jobId || statusFilter || dateFrom || dateTo) && (
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="text-slate-500 font-medium">Active filters applied</span>
          <button
            type="button"
            onClick={() => {
              setSearch("");
              setJobId("");
              setStatusFilter("");
              setDateFrom("");
              setDateTo("");
              setPage(1);
              onClearInitialJobFilter?.();
            }}
            className="text-[#00B4D8] font-bold hover:underline"
          >
            Clear all filters
          </button>
        </div>
      )}

      {/* Table */}
      {loading ? (
        <div className="py-12 flex items-center justify-center gap-2 text-slate-500 text-sm">
          <Loader2 className="w-5 h-5 text-[#00B4D8] animate-spin" /> Loading applications...
        </div>
      ) : applications.length === 0 ? (
        <div className="py-12 text-center border border-dashed border-slate-200 rounded-2xl space-y-2">
          <p className="font-bold text-[#1A365D]">No candidate applications found</p>
          <p className="text-sm text-slate-500">
            Submitted applications from /careers appear here automatically.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs uppercase tracking-wider text-slate-400">
                <th className="py-3 pr-4">Applicant Name</th>
                <th className="py-3 pr-4">Email</th>
                <th className="py-3 pr-4">Phone</th>
                <th className="py-3 pr-4">Job Title</th>
                <th className="py-3 pr-4">Applied Date</th>
                <th className="py-3 pr-4">Status</th>
                <th className="py-3 pr-4">Resume</th>
                <th className="py-3 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {applications.map((app) => (
                <tr key={app.id} className="hover:bg-slate-50/70">
                  <td className="py-3.5 pr-4 font-bold text-[#1A365D]">{app.applicant_name}</td>
                  <td className="py-3.5 pr-4 text-slate-600 break-all">{app.email}</td>
                  <td className="py-3.5 pr-4 text-slate-600 text-xs">{app.phone || "—"}</td>
                  <td className="py-3.5 pr-4 font-medium text-[#1A365D]">{app.job_title}</td>
                  <td className="py-3.5 pr-4 text-xs text-slate-500 whitespace-nowrap">
                    {new Date(app.created_at).toLocaleDateString()}
                  </td>
                  <td className="py-3.5 pr-4">
                    <select
                      aria-label={`Status for ${app.applicant_name}`}
                      value={app.status}
                      onChange={(e) =>
                        handleQuickStatusChange(app, e.target.value as ApplicationStatus)
                      }
                      className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-bold text-[#1A365D]"
                    >
                      {APP_STATUS_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="py-3.5 pr-4 whitespace-nowrap">
                    <a
                      href={api.admin.resumeUrl(app.id, false)}
                      className="inline-flex items-center gap-1 text-xs font-bold text-[#00B4D8] hover:underline"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span className="max-w-[140px] truncate">{app.resume_filename}</span>
                    </a>
                  </td>
                  <td className="py-3.5 text-right">
                    <button
                      type="button"
                      onClick={() => openDetailModal(app)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-[#1A365D] hover:bg-slate-100"
                    >
                      <Eye className="w-3.5 h-3.5" /> Review
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-between pt-2 text-xs text-slate-500">
          <span>
            Page {page} of {totalPages}
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="px-3 py-1.5 rounded-lg border border-slate-200 font-semibold disabled:opacity-50"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="px-3 py-1.5 rounded-lg border border-slate-200 font-semibold disabled:opacity-50"
            >
              Next
            </button>
          </div>
        </div>
      )}

      {/* Detail Review Modal */}
      {selectedApp && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[110] bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="bg-white rounded-[2rem] border border-slate-200 max-w-4xl w-full max-h-[92vh] flex flex-col overflow-hidden shadow-2xl">
            <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="text-xl font-extrabold text-[#1A365D]">
                  {selectedApp.applicant_name}
                </h3>
                <p className="text-xs text-slate-500">
                  Applied for <span className="font-semibold text-[#1A365D]">{selectedApp.job_title}</span> on{" "}
                  {new Date(selectedApp.created_at).toLocaleString()}
                </p>
              </div>
              <button
                type="button"
                aria-label="Close application detail"
                onClick={() => setSelectedApp(null)}
                className="p-2 rounded-full hover:bg-slate-100 text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 rounded-2xl bg-[#F8FAFC] border border-slate-200 p-4 text-sm">
                <div>
                  <span className="text-xs font-bold uppercase text-slate-400 block">Email</span>
                  <a href={`mailto:${selectedApp.email}`} className="font-semibold text-[#00B4D8] break-all">
                    {selectedApp.email}
                  </a>
                </div>
                <div>
                  <span className="text-xs font-bold uppercase text-slate-400 block">Phone</span>
                  <span className="font-semibold text-[#1A365D]">{selectedApp.phone || "Not provided"}</span>
                </div>
                <div>
                  <span className="text-xs font-bold uppercase text-slate-400 block">Portfolio</span>
                  {selectedApp.portfolio_url ? (
                    <a
                      href={selectedApp.portfolio_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-semibold text-[#00B4D8] hover:underline"
                    >
                      Open link <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  ) : (
                    <span className="text-slate-500">None</span>
                  )}
                </div>
                <div>
                  <span className="text-xs font-bold uppercase text-slate-400 block">Resume</span>
                  <span className="font-semibold text-[#1A365D] text-xs break-all">
                    {selectedApp.resume_filename} ({Math.max(1, Math.round(selectedApp.resume_size_bytes / 1024))} KB)
                  </span>
                </div>
              </div>

              {selectedApp.cover_letter && (
                <div className="space-y-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Cover Letter
                  </h4>
                  <p className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700 whitespace-pre-line">
                    {selectedApp.cover_letter}
                  </p>
                </div>
              )}

              {/* Resume Preview & Download */}
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Resume Document
                  </h4>
                  <div className="flex items-center gap-2">
                    {selectedApp.resume_mime_type === "application/pdf" && (
                      <button
                        type="button"
                        onClick={() => setShowResumePreview((p) => !p)}
                        className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-[#1A365D] hover:bg-slate-50"
                      >
                        {showResumePreview ? "Hide Preview" : "Preview PDF"}
                      </button>
                    )}
                    <a
                      href={api.admin.resumeUrl(selectedApp.id, true)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-[#1A365D] hover:bg-slate-50"
                    >
                      <ExternalLink className="w-3.5 h-3.5" /> Open in Tab
                    </a>
                    <a
                      href={api.admin.resumeUrl(selectedApp.id, false)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#00B4D8] text-white text-xs font-bold"
                    >
                      <Download className="w-3.5 h-3.5" /> Download
                    </a>
                  </div>
                </div>

                {showResumePreview && selectedApp.resume_mime_type === "application/pdf" && (
                  <iframe
                    src={api.admin.resumeUrl(selectedApp.id, true)}
                    title={`Resume preview for ${selectedApp.applicant_name}`}
                    className="w-full h-80 rounded-2xl border border-slate-200 bg-slate-100"
                  />
                )}
              </div>

              {/* Status & Admin Notes Form */}
              <form onSubmit={handleSaveDetail} className="space-y-4 border-t border-slate-100 pt-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold uppercase text-slate-500">Review Status</label>
                    <select
                      value={detailStatus}
                      onChange={(e) => setDetailStatus(e.target.value as ApplicationStatus)}
                      className="w-full h-10 rounded-xl border border-slate-200 px-3 text-sm font-bold text-[#1A365D]"
                    >
                      {APP_STATUS_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="sm:col-span-2 space-y-1">
                    <label className="text-xs font-bold uppercase text-slate-500">Admin Notes</label>
                    <textarea
                      rows={3}
                      value={detailNotes}
                      onChange={(e) => setDetailNotes(e.target.value)}
                      placeholder="Interview feedback, technical strengths, next steps..."
                      className="w-full rounded-xl border border-slate-200 p-3 text-sm"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setSelectedApp(null)}
                    className="px-4 h-10 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600"
                  >
                    Close
                  </button>
                  <button
                    type="submit"
                    disabled={savingDetail}
                    className="px-6 h-10 rounded-xl bg-[#1A365D] hover:bg-[#0c1f3a] text-white text-sm font-bold flex items-center gap-2 disabled:opacity-60"
                  >
                    {savingDetail && <Loader2 className="w-4 h-4 animate-spin" />}
                    {savingDetail ? "Saving..." : "Save Review"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
