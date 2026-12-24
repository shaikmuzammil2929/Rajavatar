"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Building2, X, AlertCircle } from "lucide-react";

interface GoogleAccountOption {
  id: string;
  name: string;
  email: string;
  roleCode: string;
  designation: string;
}

export default function LoginPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [chooserOpen, setChooserOpen] = useState(false);
  const [accounts, setAccounts] = useState<GoogleAccountOption[]>([]);
  const [error, setError] = useState("");

  const handleContinueWithGoogle = async () => {
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/google");
      const data = await res.json();
      if (!res.ok || !Array.isArray(data.accounts) || data.accounts.length === 0) {
        setError("No active Google-linked accounts available.");
        setLoading(false);
        return;
      }
      setAccounts(data.accounts);
      setChooserOpen(true);
    } catch {
      setError("Unable to connect to Google sign-in service.");
    } finally {
      setLoading(false);
    }
  };

  const handlePickAccount = async (acc: GoogleAccountOption) => {
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/google", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: acc.email, roleCode: acc.roleCode }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Google authentication failed.");
        setLoading(false);
        return;
      }
      router.push(data.user.defaultRoute || "/dashboard/md");
      router.refresh();
    } catch {
      setError("Authentication failed. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div className="h-[100dvh] w-full overflow-hidden flex items-center justify-center bg-gradient-to-br from-[#08245B] via-[#0755AD] to-[#0B3B82] px-4">
      <div className="w-full max-w-sm bg-white rounded-3xl shadow-2xl border border-slate-100 p-7 text-center space-y-6">
        <div className="mx-auto w-14 h-14 rounded-2xl bg-[#08245B] text-[#FF8500] flex items-center justify-center shadow-md">
          <Building2 className="w-8 h-8" />
        </div>

        <div className="space-y-1.5">
          <h1 className="text-xl font-extrabold text-[#08245B] tracking-tight">
            Raja Avatar Construction
          </h1>
          <p className="text-sm font-medium text-slate-500">
            Login to your account
          </p>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-2 text-left">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <button
          type="button"
          onClick={handleContinueWithGoogle}
          disabled={loading}
          className="w-full py-3.5 px-4 rounded-xl bg-white border border-slate-300 hover:bg-slate-50 text-slate-800 font-bold text-sm shadow-xs flex items-center justify-center gap-3 cursor-pointer transition-colors disabled:opacity-60"
        >
          <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="#4285F4"
              d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.37 24 12 24Z"
            />
            <path
              fill="#FBBC05"
              d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
            />
            <path
              fill="#EA4335"
              d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.37 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
            />
          </svg>
          <span>{loading ? "Signing in..." : "Continue with Google"}</span>
        </button>
      </div>

      {chooserOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full max-h-[80dvh] flex flex-col shadow-2xl overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
              <div className="font-bold text-[#08245B] text-sm">Choose a Google Account</div>
              <button
                type="button"
                onClick={() => setChooserOpen(false)}
                className="p-1 rounded-lg hover:bg-slate-100 text-slate-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="overflow-y-auto divide-y divide-slate-100">
              {accounts.map((acc) => (
                <button
                  key={acc.id}
                  type="button"
                  disabled={loading}
                  onClick={() => handlePickAccount(acc)}
                  className="w-full px-4 py-3 text-left hover:bg-sky-50 flex items-center gap-3 cursor-pointer transition-colors"
                >
                  <div className="w-9 h-9 rounded-full bg-[#0755AD] text-white flex items-center justify-center text-xs font-bold shrink-0">
                    {acc.name
                      .split(" ")
                      .map((n) => n[0])
                      .slice(0, 2)
                      .join("")}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="font-bold text-sm text-[#08245B] truncate">{acc.name}</div>
                    <div className="text-xs text-slate-500 truncate">{acc.email}</div>
                    <div className="text-[11px] font-semibold text-[#0755AD] truncate">{acc.designation}</div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
