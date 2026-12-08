"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowRight, CheckCircle2, Loader2, Lock } from "lucide-react";
import { api, ApiError } from "@/lib/api";
import { Logo } from "@/components/Logo";

function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";

  const [newPassword, setNewPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) {
      setErrorMessage("Missing password reset token.");
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      const res = await api.auth.resetPassword({ token, new_password: newPassword });
      setSuccessMessage(res.message);
    } catch (err) {
      if (err instanceof ApiError) {
        if (Array.isArray(err.details) && err.details.length > 0) {
          setErrorMessage(err.details.map((d) => d.message).join(" "));
        } else {
          setErrorMessage(err.message);
        }
      } else {
        setErrorMessage("Unable to reset password. The link may have expired.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-[80vh] bg-[#F8FAFC] flex items-center justify-center px-6 py-20">
      <div className="w-full max-w-md bg-white border border-slate-200 rounded-[2rem] p-8 md:p-10 shadow-xl">
        <div className="mb-8 text-center">
          <Logo variant="stacked" className="h-14 w-auto mx-auto mb-5" />
          <h1 className="text-3xl font-extrabold text-[#1A365D] tracking-tight">
            Choose a new password
          </h1>
          <p className="text-slate-500 text-sm font-light mt-2">
            Enter a strong password to restore access to your account.
          </p>
        </div>

        {successMessage ? (
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-center space-y-3">
            <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto" />
            <p className="text-sm text-emerald-900 font-medium">{successMessage}</p>
            <Link
              href="/login"
              className="inline-flex items-center gap-2 px-6 py-2.5 bg-[#1A365D] text-white text-sm font-bold rounded-xl"
            >
              Sign in now <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            {errorMessage && (
              <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                {errorMessage}
              </div>
            )}

            <div className="space-y-2">
              <label htmlFor="new-password" className="text-sm font-bold text-[#1A365D] block">
                New Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
                <input
                  id="new-password"
                  type="password"
                  required
                  minLength={8}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Min 8 chars, upper, lower, digit & symbol"
                  className="w-full h-12 bg-[#F8FAFC] border border-slate-200 text-slate-800 rounded-xl pl-11 pr-4 focus:outline-none focus:ring-2 focus:ring-[#00B4D8] focus:border-transparent"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full h-12 bg-[#1A365D] hover:bg-[#0c1f3a] text-white font-bold rounded-xl transition-all flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" /> Updating...
                </>
              ) : (
                <>
                  Update Password <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<div className="min-h-[80vh] bg-[#F8FAFC]" />}>
      <ResetPasswordForm />
    </Suspense>
  );
}
