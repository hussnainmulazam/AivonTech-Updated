export interface ApiErrorDetail {
  field?: string;
  message: string;
}

export class ApiError extends Error {
  status: number;
  code: string;
  details?: ApiErrorDetail[] | string | null;

  constructor(
    status: number,
    message: string,
    code = "api_error",
    details?: ApiErrorDetail[] | string | null,
  ) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export interface UserPublic {
  id: string;
  email: string;
  name: string;
  avatar_url?: string | null;
  is_active: boolean;
  is_verified: boolean;
  must_change_password?: boolean;
  role: string;
  created_at: string;
}

export interface AuthResponse {
  user: UserPublic;
  message: string;
}

export interface MessageResponse {
  message: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
}

export interface ContactCreatePayload {
  full_name: string;
  email: string;
  phone?: string;
  company?: string;
  service_needed: string;
  estimated_budget?: string;
  message: string;
  website_hp?: string;
}

export interface ContactRecord {
  id: string;
  user_id?: string | null;
  full_name: string;
  email: string;
  phone?: string | null;
  company?: string | null;
  service_needed: string;
  estimated_budget?: string | null;
  message: string;
  status: "new" | "in_review" | "contacted" | "closed";
  created_at: string;
  updated_at: string;
}

export interface NewsletterSubscriber {
  id: string;
  email: string;
  is_active: boolean;
  subscribed_at: string;
  unsubscribed_at?: string | null;
}

export interface JobPosting {
  id: string;
  title: string;
  company: string;
  category: string;
  department: string;
  location: string;
  type: string;
  employment_type: string;
  salary?: string | null;
  description: string;
  requirements: string[];
  responsibilities: string[];
  deadline?: string | null;
  status: "draft" | "active" | "closed";
  is_active: boolean;
  deleted_at?: string | null;
  applications_count?: number;
  created_at?: string;
  updated_at?: string;
}

export type ApplicationStatus = "pending" | "reviewed" | "shortlisted" | "rejected" | "hired";

export interface JobApplicationRecord {
  id: string;
  job_id?: string | null;
  job_title: string;
  user_id?: string | null;
  first_name: string;
  last_name: string;
  applicant_name: string;
  email: string;
  phone?: string | null;
  portfolio_url?: string | null;
  cover_letter?: string | null;
  resume_filename: string;
  resume_mime_type: string;
  resume_size_bytes: number;
  status: ApplicationStatus;
  admin_notes?: string | null;
  created_at: string;
  updated_at: string;
}

export interface ApiEnvelope<T> {
  success: boolean;
  message: string;
  data: T;
  errors?: ApiErrorDetail[] | string | null;
}

export interface JobCreatePayload {
  title: string;
  company: string;
  location: string;
  type: string;
  salary?: string | null;
  category: string;
  description: string;
  requirements: string[];
  responsibilities?: string[];
  deadline?: string | null;
  status: "draft" | "active" | "closed";
}

export interface AdminOverviewData {
  users_count: number;
  contacts_count: number;
  subscribers_count: number;
  jobs_total: number;
  jobs_by_status: Record<string, number>;
  applications_total: number;
  applications_by_status: Record<string, number>;
  top_jobs: JobPosting[];
}

export interface AdminApplicationsListData {
  items: JobApplicationRecord[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
  status_counts: Record<string, number>;
}

interface ChatMessageRecord {
  id: string;
  session_id: string;
  role: "user" | "bot";
  text: string;
  created_at: string;
}

export interface ChatSource {
  title: string;
  path: string;
}

export interface ChatReplyResponse {
  session_id: string;
  user_message: ChatMessageRecord;
  reply: ChatMessageRecord;
  sources?: ChatSource[];
}

const API_BASE = "/api/v1";
const NON_REFRESHABLE_PATHS = new Set([
  `${API_BASE}/auth/login`,
  `${API_BASE}/auth/admin/login`,
  `${API_BASE}/auth/signup`,
  `${API_BASE}/auth/refresh`,
  `${API_BASE}/auth/logout`,
]);

let refreshPromise: Promise<boolean> | null = null;

async function refreshAccessToken(): Promise<boolean> {
  if (!refreshPromise) {
    refreshPromise = (async () => {
      try {
        const res = await fetch(`${API_BASE}/auth/refresh`, {
          method: "POST",
          credentials: "include",
        });
        return res.ok;
      } catch {
        return false;
      } finally {
        refreshPromise = null;
      }
    })();
  }
  return refreshPromise;
}

async function parseErrorResponse(res: Response): Promise<ApiError> {
  try {
    const data = await res.json();
    if (data?.success === false) {
      const details = data.errors ?? data?.error?.details;
      let msg = data.message || data?.error?.message || "Request failed.";
      if (Array.isArray(details) && details.length > 0 && details[0]?.message) {
        const firstField = details[0]?.field ? `${details[0].field}: ` : "";
        msg = `${firstField}${details[0].message}`;
      }
      return new ApiError(res.status, msg, data?.error?.code || "api_error", details);
    }
    if (data?.error) {
      return new ApiError(
        res.status,
        data.error.message || "Request failed.",
        data.error.code || "api_error",
        data.error.details,
      );
    }
    if (typeof data?.detail === "string") {
      return new ApiError(res.status, data.detail);
    }
  } catch {
    // Response body is not JSON
  }
  return new ApiError(res.status, res.statusText || "Request failed.");
}

async function apiFetch<T>(
  path: string,
  options: RequestInit & { skipAuthRefresh?: boolean } = {},
): Promise<T> {
  const { skipAuthRefresh = false, headers: customHeaders, body, ...rest } = options;
  const url = path.startsWith("/api/") ? path : `${API_BASE}${path}`;

  const headers = new Headers(customHeaders);
  const isFormData = typeof FormData !== "undefined" && body instanceof FormData;
  if (!isFormData && body !== undefined && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  let res = await fetch(url, {
    ...rest,
    headers,
    body,
    credentials: "include",
  });

  if (
    res.status === 401 &&
    !skipAuthRefresh &&
    !NON_REFRESHABLE_PATHS.has(url)
  ) {
    const refreshed = await refreshAccessToken();
    if (refreshed) {
      res = await fetch(url, {
        ...rest,
        headers,
        body,
        credentials: "include",
      });
    }
  }

  if (!res.ok) {
    throw await parseErrorResponse(res);
  }

  if (res.status === 204) {
    return undefined as T;
  }

  return (await res.json()) as T;
}

export const api = {
  auth: {
    signup: (payload: { email: string; name: string; password: string }) =>
      apiFetch<AuthResponse>("/auth/signup", {
        method: "POST",
        body: JSON.stringify(payload),
      }),
    login: (payload: { email: string; password: string }) =>
      apiFetch<AuthResponse>("/auth/login", {
        method: "POST",
        body: JSON.stringify(payload),
      }),
    adminLogin: (payload: { email: string; password: string }) =>
      apiFetch<AuthResponse>("/auth/admin/login", {
        method: "POST",
        body: JSON.stringify(payload),
      }),
    changePassword: (payload: { current_password: string; new_password: string }) =>
      apiFetch<AuthResponse>("/auth/change-password", {
        method: "POST",
        body: JSON.stringify(payload),
      }),
    logout: () =>
      apiFetch<MessageResponse>("/auth/logout", {
        method: "POST",
      }),
    me: () => apiFetch<UserPublic>("/auth/me"),
    session: () =>
      apiFetch<{ authenticated: boolean; user: UserPublic | null }>("/auth/session", {
        skipAuthRefresh: true,
      }),
    verifyEmail: (token: string) =>
      apiFetch<MessageResponse>("/auth/verify-email", {
        method: "POST",
        body: JSON.stringify({ token }),
        skipAuthRefresh: true,
      }),
    resendVerification: (email: string) =>
      apiFetch<MessageResponse>("/auth/resend-verification", {
        method: "POST",
        body: JSON.stringify({ email }),
        skipAuthRefresh: true,
      }),
    forgotPassword: (email: string) =>
      apiFetch<MessageResponse>("/auth/forgot-password", {
        method: "POST",
        body: JSON.stringify({ email }),
        skipAuthRefresh: true,
      }),
    resetPassword: (payload: { token: string; new_password: string }) =>
      apiFetch<MessageResponse>("/auth/reset-password", {
        method: "POST",
        body: JSON.stringify(payload),
        skipAuthRefresh: true,
      }),
    googleLoginUrl: () =>
      process.env.NEXT_PUBLIC_GOOGLE_AUTH_URL || `${API_BASE}/auth/google/login`,
  },
  users: {
    updateMe: (payload: { name?: string; avatar_url?: string }) =>
      apiFetch<UserPublic>("/users/me", {
        method: "PATCH",
        body: JSON.stringify(payload),
      }),
    listAll: (page = 1, pageSize = 20) =>
      apiFetch<PaginatedResponse<UserPublic>>(`/users?page=${page}&page_size=${pageSize}`),
    updateRole: (userId: string, role: "user" | "admin") =>
      apiFetch<UserPublic>(`/users/${userId}/role`, {
        method: "PATCH",
        body: JSON.stringify({ role }),
      }),
  },
  contact: {
    submit: (payload: ContactCreatePayload) =>
      apiFetch<ContactRecord>("/contact", {
        method: "POST",
        body: JSON.stringify(payload),
      }),
    listMine: (page = 1, pageSize = 20) =>
      apiFetch<PaginatedResponse<ContactRecord>>(`/contact/me?page=${page}&page_size=${pageSize}`),
    listAll: (page = 1, pageSize = 20) =>
      apiFetch<PaginatedResponse<ContactRecord>>(`/contact?page=${page}&page_size=${pageSize}`),
    updateStatus: (id: string, status: ContactRecord["status"]) =>
      apiFetch<ContactRecord>(`/contact/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      }),
  },
  newsletter: {
    subscribe: (email: string, website_hp = "") =>
      apiFetch<NewsletterSubscriber>("/newsletter/subscribe", {
        method: "POST",
        body: JSON.stringify({ email, website_hp }),
      }),
    unsubscribe: (email: string) =>
      apiFetch<MessageResponse>("/newsletter/unsubscribe", {
        method: "POST",
        body: JSON.stringify({ email }),
      }),
    listAll: (page = 1, pageSize = 20) =>
      apiFetch<PaginatedResponse<NewsletterSubscriber>>(
        `/newsletter?page=${page}&page_size=${pageSize}&active_only=false`,
      ),
  },
  careers: {
    listJobs: (page = 1, pageSize = 50) =>
      apiFetch<PaginatedResponse<JobPosting>>(`/careers/jobs?page=${page}&page_size=${pageSize}`),
    submitApplication: (formData: FormData) =>
      apiFetch<JobApplicationRecord>("/careers/applications", {
        method: "POST",
        body: formData,
      }),
    listMyApplications: (page = 1, pageSize = 20) =>
      apiFetch<PaginatedResponse<JobApplicationRecord>>(
        `/careers/applications/me?page=${page}&page_size=${pageSize}`,
      ),
    listAllApplications: (page = 1, pageSize = 20) =>
      apiFetch<PaginatedResponse<JobApplicationRecord>>(
        `/careers/applications?page=${page}&page_size=${pageSize}`,
      ),
    updateApplicationStatus: (id: string, status: JobApplicationRecord["status"]) =>
      apiFetch<JobApplicationRecord>(`/careers/applications/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      }),
    resumeDownloadUrl: (id: string) => `${API_BASE}/careers/applications/${id}/resume`,
  },
  admin: {
    overview: () => apiFetch<ApiEnvelope<AdminOverviewData>>("/admin/overview"),
    listJobs: (params: { page?: number; pageSize?: number; search?: string; status?: string; category?: string } = {}) => {
      const sp = new URLSearchParams();
      sp.set("page", String(params.page ?? 1));
      sp.set("page_size", String(params.pageSize ?? 20));
      if (params.search?.trim()) sp.set("search", params.search.trim());
      if (params.status) sp.set("status", params.status);
      if (params.category) sp.set("category", params.category);
      return apiFetch<ApiEnvelope<PaginatedResponse<JobPosting>>>(`/admin/jobs?${sp.toString()}`);
    },
    createJob: (payload: JobCreatePayload) =>
      apiFetch<ApiEnvelope<JobPosting>>("/admin/jobs", {
        method: "POST",
        body: JSON.stringify(payload),
      }),
    updateJob: (id: string, payload: Partial<JobCreatePayload>) =>
      apiFetch<ApiEnvelope<JobPosting>>(`/admin/jobs/${id}`, {
        method: "PATCH",
        body: JSON.stringify(payload),
      }),
    toggleJobStatus: (id: string) =>
      apiFetch<ApiEnvelope<JobPosting>>(`/admin/jobs/${id}/toggle-status`, {
        method: "PATCH",
      }),
    deleteJob: (id: string) =>
      apiFetch<ApiEnvelope<{ id: string; deleted_at: string; preserved_applications: number }>>(
        `/admin/jobs/${id}`,
        { method: "DELETE" },
      ),
    listApplications: (params: {
      page?: number;
      pageSize?: number;
      search?: string;
      jobId?: string;
      status?: string;
      dateFrom?: string;
      dateTo?: string;
      sortBy?: string;
      sortDir?: "asc" | "desc";
    } = {}) => {
      const sp = new URLSearchParams();
      sp.set("page", String(params.page ?? 1));
      sp.set("page_size", String(params.pageSize ?? 15));
      if (params.search?.trim()) sp.set("search", params.search.trim());
      if (params.jobId) sp.set("job_id", params.jobId);
      if (params.status) sp.set("status", params.status);
      if (params.dateFrom) sp.set("date_from", params.dateFrom);
      if (params.dateTo) sp.set("date_to", params.dateTo);
      if (params.sortBy) sp.set("sort_by", params.sortBy);
      if (params.sortDir) sp.set("sort_dir", params.sortDir);
      return apiFetch<ApiEnvelope<AdminApplicationsListData>>(`/admin/applications?${sp.toString()}`);
    },
    getApplication: (id: string) =>
      apiFetch<ApiEnvelope<JobApplicationRecord>>(`/admin/applications/${id}`),
    updateApplication: (
      id: string,
      payload: { status?: JobApplicationRecord["status"]; admin_notes?: string | null },
    ) =>
      apiFetch<ApiEnvelope<JobApplicationRecord>>(`/admin/applications/${id}`, {
        method: "PATCH",
        body: JSON.stringify(payload),
      }),
    exportApplicationsCsvUrl: (params: {
      search?: string;
      jobId?: string;
      status?: string;
      dateFrom?: string;
      dateTo?: string;
    } = {}) => {
      const sp = new URLSearchParams();
      if (params.search?.trim()) sp.set("search", params.search.trim());
      if (params.jobId) sp.set("job_id", params.jobId);
      if (params.status) sp.set("status", params.status);
      if (params.dateFrom) sp.set("date_from", params.dateFrom);
      if (params.dateTo) sp.set("date_to", params.dateTo);
      const q = sp.toString();
      return `${API_BASE}/admin/applications/export${q ? `?${q}` : ""}`;
    },
    resumeUrl: (id: string, inline = false) =>
      `${API_BASE}/admin/applications/${id}/resume${inline ? "?inline=true" : ""}`,
  },
  chat: {
    sendMessage: (payload: { session_id?: string; message: string }) =>
      apiFetch<ChatReplyResponse>("/chat/messages", {
        method: "POST",
        body: JSON.stringify(payload),
      }),
  },
};
