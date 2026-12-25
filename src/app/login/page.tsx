"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { User, Lock, Eye, EyeOff, LogIn, AlertCircle } from "lucide-react";
import { ROLES } from "@/lib/roles";

const DEV_TEST_USERNAMES: Record<string, string> = {
  MD_1: "md1",
  MD_2: "md2",
  ACCOUNTANT: "accountant",
  ACCOUNTS_MANAGER: "accounts_mgr",
  PROJECT_HEAD: "project_head",
  PROJECT_ENGINEER: "project_eng",
  SITE_SUPERVISOR: "site_sup",
  DELIVERY_EXEC: "delivery",
  PROCUREMENT_EXEC: "procurement",
  HR_ADMIN: "hr_admin",
  GENERAL_EMPLOYEE: "employee",
};

const LOGIN_ROLE_CODES = [
  "MD_1",
  "MD_2",
  "ACCOUNTANT",
  "PROJECT_HEAD",
  "PROJECT_ENGINEER",
  "SITE_SUPERVISOR",
  "DELIVERY_EXEC",
  "HR_ADMIN",
  "GENERAL_EMPLOYEE",
];

export default function LoginPage() {
  const router = useRouter();
  const [selectedRole, setSelectedRole] = useState("MD_1");
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const availableRoles = ROLES.filter((r) => LOGIN_ROLE_CODES.includes(r.code));

  useEffect(() => {
    const roleObj = ROLES.find((r) => r.code === selectedRole);
    if (roleObj?.defaultRoute) {
      router.prefetch(roleObj.defaultRoute);
    }
  }, [selectedRole, router]);

  const handleRoleChange = (code: string) => {
    setSelectedRole(code);
    setError("");
    setIdentifier("");
    setPassword("");
  };

  const handleFillDevCredentials = () => {
    const uname = DEV_TEST_USERNAMES[selectedRole] || "md1";
    setIdentifier(uname);
    setPassword("Password@123");
    setError("");
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!selectedRole || !identifier.trim() || !password) {
      setError("Please select a role and enter your username and password.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          identifier: identifier.trim(),
          password,
          selectedRole,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Authentication failed.");
        setLoading(false);
        return;
      }
      router.replace(data.user.defaultRoute || "/dashboard/md");
    } catch {
      setError("Connection failed. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div className="h-[100dvh] w-full overflow-hidden flex items-center justify-center bg-gradient-to-br from-[#08245B] via-[#0755AD] to-[#0B3B82] px-4">
      <div className="w-full max-w-sm bg-white rounded-3xl shadow-2xl border border-slate-100 p-6 space-y-4">
        <div className="text-center space-y-1.5">
          <img
            src="/images/rajavatar-logo.png"
            alt="Rajavatar Constructions"
            className="mx-auto h-14 w-auto object-contain"
          />
          <p className="text-xs font-medium text-slate-500">
            Login to your account
          </p>
        </div>

        {error && (
          <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-3">
          <div>
            <label className="block text-xs font-bold text-[#08245B] mb-1">
              Select User Role
            </label>
            <select
              value={selectedRole}
              onChange={(e) => handleRoleChange(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold text-[#08245B] bg-white focus:outline-none focus:border-[#0755AD]"
            >
              {availableRoles.map((r) => (
                <option key={r.code} value={r.code}>
                  {r.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#08245B] mb-1">
              Username / Email / Mobile
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="Enter username, email or mobile"
                autoComplete="username"
                className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#0755AD]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#08245B] mb-1">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                autoComplete="current-password"
                className="w-full pl-9 pr-10 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#0755AD]"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={handleFillDevCredentials}
              className="text-xs font-bold text-[#0755AD] hover:underline cursor-pointer"
            >
              Fill Dev Test Credentials
            </button>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-[#FF9500] to-[#FF6B00] hover:from-[#FF8500] hover:to-[#EA580C] text-white font-bold text-sm shadow-md flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
          >
            <LogIn className="w-4 h-4" />
            <span>{loading ? "Signing in..." : "Login"}</span>
          </button>
        </form>
      </div>
    </div>
  );
}
