"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Briefcase,
  Edit3,
  Loader2,
  Plus,
  Search,
  Trash2,
  Users,
  X,
} from "lucide-react";
import {
  api,
  ApiError,
  type JobCreatePayload,
  type JobPosting,
} from "@/lib/api";

interface Props {
  onNotify: (type: "success" | "error", message: string) => void;
  onDataChanged: () => void;
  onViewApplicants: (jobId: string, jobTitle: string) => void;
}

interface JobFormState {
  title: string;
  company: string;
  location: string;
  type: string;
  salary: string;
  category: string;
  description: string;
  requirementsText: string;
  responsibilitiesText: string;
  deadline: string;
  status: "draft" | "active" | "closed";
}

const INITIAL_FORM: JobFormState = {
  title: "",
  company: "AivonTech",
  location: "Remote",
  type: "Full-Time",
  salary: "",
  category: "Engineering",
  description: "",
  requirementsText: "",
  responsibilitiesText: "",
  deadline: "",
  status: "active",
};

export function JobsManager({ onNotify, onDataChanged, onViewApplicants }: Props) {
  const [jobs, setJobs] = useState<JobPosting[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingJob, setEditingJob] = useState<JobPosting | null>(null);
  const [form, setForm] = useState<JobFormState>(INITIAL_FORM);
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const [confirmDeleteJob, setConfirmDeleteJob] = useState<JobPosting | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchJobs = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.admin.listJobs({
        page,
        pageSize: 10,
        search,
        status: statusFilter || undefined,
      });
      setJobs(res.data.items);
      setTotal(res.data.total);
      setTotalPages(res.data.total_pages);
    } catch (err) {
      onNotify("error", err instanceof ApiError ? err.message : "Failed to load jobs.");
    } finally {
      setLoading(false);
    }
  }, [onNotify, page, search, statusFilter]);

  useEffect(() => {
    fetchJobs();
  }, [fetchJobs]);

  const openCreateModal = () => {
    setEditingJob(null);
    setForm(INITIAL_FORM);
    setFormError(null);
    setModalOpen(true);
  };

  const openEditModal = (job: JobPosting) => {
    setEditingJob(job);
    setForm({
      title: job.title,
      company: job.company || "AivonTech",
      location: job.location,
      type: job.type || job.employment_type,
      salary: job.salary || "",
      category: job.category || job.department,
      description: job.description,
      requirementsText: (job.requirements || []).join("\n"),
      responsibilitiesText: (job.responsibilities || []).join("\n"),
      deadline: job.deadline ? job.deadline.slice(0, 10) : "",
      status: job.status || (job.is_active ? "active" : "closed"),
    });
    setFormError(null);
    setModalOpen(true);
  };

  const handleSaveJob = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (form.title.trim().length < 2) {
      setFormError("Job title must be at least 2 characters.");
      return;
    }
    if (form.description.trim().length < 10) {
      setFormError("Job description must be at least 10 characters.");
      return;
    }

    const reqs = form.requirementsText
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);
    const resps = form.responsibilitiesText
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);

    const payload: JobCreatePayload = {
      title: form.title.trim(),
      company: form.company.trim() || "AivonTech",
      location: form.location.trim(),
      type: form.type.trim(),
      salary: form.salary.trim() || null,
      category: form.category.trim(),
      description: form.description.trim(),
      requirements: reqs,
      responsibilities: resps,
      deadline: form.deadline ? new Date(`${form.deadline}T23:59:59Z`).toISOString() : null,
      status: form.status,
    };

    setSaving(true);
    try {
      if (editingJob) {
        const res = await api.admin.updateJob(editingJob.id, payload);
        setJobs((prev) => prev.map((j) => (j.id === editingJob.id ? res.data : j)));
        onNotify("success", res.message);
      } else {
        const res = await api.admin.createJob(payload);
        onNotify("success", res.message);
        await fetchJobs();
      }
      setModalOpen(false);
      onDataChanged();
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : "Failed to save job posting.";
      setFormError(msg);
      onNotify("error", msg);
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (job: JobPosting) => {
    setTogglingId(job.id);
    try {
      const res = await api.admin.toggleJobStatus(job.id);
      setJobs((prev) => prev.map((item) => (item.id === job.id ? res.data : item)));
      onNotify("success", res.message);
      onDataChanged();
    } catch (err) {
      onNotify("error", err instanceof ApiError ? err.message : "Could not toggle job status.");
    } finally {
      setTogglingId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!confirmDeleteJob) return;
    setDeleting(true);
    try {
      const res = await api.admin.deleteJob(confirmDeleteJob.id);
      setJobs((prev) => prev.filter((item) => item.id !== confirmDeleteJob.id));
      setTotal((prev) => Math.max(0, prev - 1));
      setConfirmDeleteJob(null);
      onNotify("success", res.message);
      onDataChanged();
    } catch (err) {
      onNotify("error", err instanceof ApiError ? err.message : "Failed to delete job.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="bg-white border border-slate-200 rounded-[2rem] p-6 sm:p-8 shadow-sm space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-[#1A365D] flex items-center gap-2">
            <Briefcase className="w-5 h-5 text-[#00B4D8]" /> Job Postings ({total})
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Active jobs appear live on the public /careers page immediately.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#1A365D] hover:bg-[#0c1f3a] text-white text-sm font-bold shadow-sm transition-colors"
        >
          <Plus className="w-4 h-4" /> Post a Job
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setPage(1);
              setSearch(e.target.value);
            }}
            placeholder="Search by title, company, location, category..."
            className="w-full h-10 rounded-xl border border-slate-200 bg-[#F8FAFC] pl-10 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-[#00B4D8]"
          />
        </div>
        <select
          aria-label="Filter jobs by status"
          value={statusFilter}
          onChange={(e) => {
            setPage(1);
            setStatusFilter(e.target.value);
          }}
          className="h-10 rounded-xl border border-slate-200 bg-[#F8FAFC] px-3 text-sm font-semibold text-[#1A365D]"
        >
          <option value="">All Statuses</option>
          <option value="active">Active</option>
          <option value="draft">Draft</option>
          <option value="closed">Closed</option>
        </select>
      </div>

      {/* Jobs Table */}
      {loading ? (
        <div className="py-12 flex items-center justify-center gap-2 text-slate-500 text-sm">
          <Loader2 className="w-5 h-5 text-[#00B4D8] animate-spin" /> Loading jobs...
        </div>
      ) : jobs.length === 0 ? (
        <div className="py-12 text-center border border-dashed border-slate-200 rounded-2xl space-y-2">
          <p className="font-bold text-[#1A365D]">No job postings match your view</p>
          <p className="text-sm text-slate-500">Create a new opening or clear filters above.</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs uppercase tracking-wider text-slate-400">
                <th className="py-3 pr-4">Job Title</th>
                <th className="py-3 pr-4">Category</th>
                <th className="py-3 pr-4">Location / Type</th>
                <th className="py-3 pr-4">Salary</th>
                <th className="py-3 pr-4">Applicants</th>
                <th className="py-3 pr-4">Status</th>
                <th className="py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {jobs.map((job) => (
                <tr key={job.id} className="hover:bg-slate-50/70">
                  <td className="py-3.5 pr-4">
                    <div className="font-bold text-[#1A365D]">{job.title}</div>
                    <div className="text-xs text-slate-500">{job.company}</div>
                  </td>
                  <td className="py-3.5 pr-4 text-slate-600">{job.category || job.department}</td>
                  <td className="py-3.5 pr-4 text-slate-600">
                    <div>{job.location}</div>
                    <div className="text-xs text-slate-400">{job.type || job.employment_type}</div>
                  </td>
                  <td className="py-3.5 pr-4 text-slate-600 text-xs">
                    {job.salary || "Not specified"}
                  </td>
                  <td className="py-3.5 pr-4">
                    <button
                      type="button"
                      onClick={() => onViewApplicants(job.id, job.title)}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#00B4D8]/10 text-[#1A365D] hover:bg-[#00B4D8]/20 text-xs font-bold transition-colors"
                    >
                      <Users className="w-3.5 h-3.5 text-[#00B4D8]" />
                      {job.applications_count ?? 0} · View applicants
                    </button>
                  </td>
                  <td className="py-3.5 pr-4">
                    <button
                      type="button"
                      disabled={togglingId === job.id}
                      onClick={() => handleToggleStatus(job)}
                      title="Click to toggle Active / Closed"
                      className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider transition-colors disabled:opacity-60 ${
                        job.status === "active"
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100"
                          : job.status === "draft"
                            ? "bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100"
                            : "bg-slate-100 text-slate-600 border border-slate-200 hover:bg-slate-200"
                      }`}
                    >
                      {togglingId === job.id ? "..." : job.status}
                    </button>
                  </td>
                  <td className="py-3.5 text-right whitespace-nowrap space-x-2">
                    <button
                      type="button"
                      onClick={() => openEditModal(job)}
                      aria-label={`Edit ${job.title}`}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-[#1A365D] hover:bg-slate-100"
                    >
                      <Edit3 className="w-3.5 h-3.5" /> Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteJob(job)}
                      aria-label={`Delete ${job.title}`}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-rose-200 text-xs font-semibold text-rose-700 hover:bg-rose-50"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Delete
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

      {/* Create / Edit Job Modal */}
      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[110] bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="bg-white rounded-[2rem] border border-slate-200 max-w-2xl w-full max-h-[90vh] flex flex-col overflow-hidden shadow-2xl">
            <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-xl font-extrabold text-[#1A365D]">
                {editingJob ? `Edit Job: ${editingJob.title}` : "Post a New Job"}
              </h3>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setModalOpen(false)}
                className="p-2 rounded-full hover:bg-slate-100 text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveJob} className="p-6 overflow-y-auto space-y-4">
              {formError && (
                <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                  {formError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold uppercase text-slate-500">Title *</label>
                  <input
                    required
                    minLength={2}
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    placeholder="Senior AI Engineer"
                    className="w-full h-10 rounded-xl border border-slate-200 px-3 text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold uppercase text-slate-500">Company *</label>
                  <input
                    required
                    minLength={2}
                    value={form.company}
                    onChange={(e) => setForm({ ...form, company: e.target.value })}
                    className="w-full h-10 rounded-xl border border-slate-200 px-3 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold uppercase text-slate-500">Location *</label>
                  <input
                    required
                    minLength={2}
                    value={form.location}
                    onChange={(e) => setForm({ ...form, location: e.target.value })}
                    placeholder="Remote / Okara"
                    className="w-full h-10 rounded-xl border border-slate-200 px-3 text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold uppercase text-slate-500">Type *</label>
                  <select
                    value={form.type}
                    onChange={(e) => setForm({ ...form, type: e.target.value })}
                    className="w-full h-10 rounded-xl border border-slate-200 px-3 text-sm"
                  >
                    <option value="Full-Time">Full-Time</option>
                    <option value="Part-Time">Part-Time</option>
                    <option value="Contract">Contract</option>
                    <option value="Internship">Internship</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold uppercase text-slate-500">Category *</label>
                  <input
                    required
                    minLength={2}
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    placeholder="Engineering"
                    className="w-full h-10 rounded-xl border border-slate-200 px-3 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold uppercase text-slate-500">Salary Range</label>
                  <input
                    value={form.salary}
                    onChange={(e) => setForm({ ...form, salary: e.target.value })}
                    placeholder="$100k - $140k / Competitive"
                    className="w-full h-10 rounded-xl border border-slate-200 px-3 text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold uppercase text-slate-500">Deadline</label>
                  <input
                    type="date"
                    value={form.deadline}
                    onChange={(e) => setForm({ ...form, deadline: e.target.value })}
                    className="w-full h-10 rounded-xl border border-slate-200 px-3 text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold uppercase text-slate-500">Status *</label>
                  <select
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value as JobFormState["status"] })}
                    className="w-full h-10 rounded-xl border border-slate-200 px-3 text-sm font-semibold"
                  >
                    <option value="active">active</option>
                    <option value="draft">draft</option>
                    <option value="closed">closed</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold uppercase text-slate-500">Description *</label>
                <textarea
                  required
                  minLength={10}
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Describe the role scope, impact, and engineering stack..."
                  className="w-full rounded-xl border border-slate-200 p-3 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold uppercase text-slate-500">
                    Requirements (one per line)
                  </label>
                  <textarea
                    rows={4}
                    value={form.requirementsText}
                    onChange={(e) => setForm({ ...form, requirementsText: e.target.value })}
                    placeholder={"Python & FastAPI experience\nPostgreSQL schema design"}
                    className="w-full rounded-xl border border-slate-200 p-3 text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold uppercase text-slate-500">
                    Responsibilities (one per line)
                  </label>
                  <textarea
                    rows={4}
                    value={form.responsibilitiesText}
                    onChange={(e) => setForm({ ...form, responsibilitiesText: e.target.value })}
                    placeholder={"Design scalable APIs\nMentor junior engineers"}
                    className="w-full rounded-xl border border-slate-200 p-3 text-sm"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => setModalOpen(false)}
                  className="px-5 h-10 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-6 h-10 rounded-xl bg-[#1A365D] hover:bg-[#0c1f3a] text-white text-sm font-bold flex items-center gap-2 disabled:opacity-60"
                >
                  {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                  {saving ? "Saving..." : editingJob ? "Save Changes" : "Publish Job"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Soft Delete Confirmation Modal */}
      {confirmDeleteJob && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[110] bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="bg-white rounded-3xl border border-slate-200 max-w-md w-full p-6 space-y-5 shadow-2xl">
            <h3 className="text-lg font-extrabold text-[#1A365D]">Delete Job Posting?</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              This will soft-delete <span className="font-bold text-[#1A365D]">{confirmDeleteJob.title}</span> and
              remove it from both the admin list and public careers page. Existing candidate applications will
              remain safely archived in the Applications tab.
            </p>
            <div className="flex justify-end gap-3">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setConfirmDeleteJob(null)}
                className="px-4 h-10 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={handleConfirmDelete}
                className="px-5 h-10 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-bold flex items-center gap-2 disabled:opacity-60"
              >
                {deleting && <Loader2 className="w-4 h-4 animate-spin" />}
                {deleting ? "Deleting..." : "Confirm Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
