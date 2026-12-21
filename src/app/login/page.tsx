"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Users,
  User,
  Lock,
  Eye,
  EyeOff,
  ChevronDown,
  Search,
  Check,
  LogIn,
  Building2,
  Package,
  TrendingUp,
  X,
  AlertCircle,
  Crown,
  Layers,
  Calculator,
  Truck,
  HardHat,
  Megaphone,
  ClipboardList,
} from "lucide-react";
import { ROLES, RoleDefinition } from "@/lib/roles";

const ROLE_ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  MD_1: Crown,
  MD_2: Crown,
  PROJECT_HEAD: Layers,
  ACCOUNTANT: Calculator,
  DELIVERY_EXEC: Truck,
  SITE_SUPERVISOR: HardHat,
  HR_ADMIN: Users,
  SALES_EXEC: TrendingUp,
  MARKETING_EXEC: Megaphone,
  OFFICE_ASSISTANT: ClipboardList,
};

const TEST_ACCOUNTS: Record<string, string> = {
  MD_1: "md1",
  MD_2: "md2",
  ACCOUNTS_MANAGER: "accounts_mgr",
  ACCOUNTANT: "accountant",
  PROJECT_HEAD: "project_head",
  PROJECT_ENGINEER: "project_eng",
  SITE_SUPERVISOR: "site_sup",
  PROCUREMENT_EXEC: "procurement",
  DELIVERY_EXEC: "delivery",
  HR_ADMIN: "hr_admin",
  SALES_EXEC: "sales",
  MARKETING_EXEC: "marketing",
  OFFICE_ASSISTANT: "office_asst",
  DRIVER: "driver",
  CONTRACTOR: "contractor",
  GENERAL_EMPLOYEE: "employee",
};

export default function LoginPage() {
  const router = useRouter();
  const [selectedRole, setSelectedRole] = useState<RoleDefinition | null>(null);
  const [roleModalOpen, setRoleModalOpen] = useState(false);
  const [roleSearch, setRoleSearch] = useState("");
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [infoNotice, setInfoNotice] = useState("");
  const [forgotOpen, setForgotOpen] = useState(false);
  const [forgotEmail, setForgotEmail] = useState("");

  const DROPDOWN_ROLE_CODES = [
    "MD_1",
    "MD_2",
    "PROJECT_HEAD",
    "ACCOUNTANT",
    "DELIVERY_EXEC",
    "SITE_SUPERVISOR",
    "HR_ADMIN",
    "SALES_EXEC",
    "MARKETING_EXEC",
    "OFFICE_ASSISTANT",
  ];

  const filteredRoles = ROLES.filter(
    (r) =>
      DROPDOWN_ROLE_CODES.includes(r.code) &&
      r.name.toLowerCase().includes(roleSearch.toLowerCase())
  );

  const handleSelectRole = (role: RoleDefinition) => {
    const changed = selectedRole?.code !== role.code;
    setSelectedRole(role);
    setRoleModalOpen(false);
    setError("");
    setInfoNotice("");
    if (changed) {
      setIdentifier("");
      setPassword("");
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setInfoNotice("");

    if (!selectedRole) {
      setError("Please select your User Role first.");
      return;
    }
    if (!identifier.trim() || !password) {
      setError("Please enter Username/Email/Mobile and Password.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          identifier: identifier.trim(),
          password,
          selectedRole: selectedRole.code,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Login failed.");
        setLoading(false);
        return;
      }
      router.push(data.user.defaultRoute || "/dashboard/md");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[100dvh] w-full max-w-full flex flex-col bg-gradient-to-b from-[#6CC0FA] via-[#B8E1FF] to-[#EAF6FF] relative overflow-x-clip">
      {/* Top Construction Header using bright reference hero image */}
      <div className="relative w-full bg-[#B8E1FF] overflow-hidden">
        <div className="max-w-xl mx-auto">
          <img
            src="/images/hero-banner.png"
            alt="Rajavatar Constructions Business 360"
            className="w-full h-auto object-cover block"
          />
        </div>
      </div>

      {/* Curved Blue & Orange Wave */}
      <div className="relative -mt-4 h-7 w-full overflow-hidden shrink-0">
        <svg viewBox="0 0 1440 60" preserveAspectRatio="none" className="w-full h-full">
          <path d="M0,10 Q480,55 1440,5 L1440,60 L0,60 Z" fill="#FF8500" />
          <path d="M0,22 Q520,60 1440,15 L1440,60 L0,60 Z" fill="#08245B" />
        </svg>
      </div>

      {/* Main White Login Card Container */}
      <div className="flex-1 bg-gradient-to-b from-[#08245B] via-[#0755AD]/20 to-[#EAF6FF] px-3 sm:px-6 pb-8">
        <div className="max-w-md mx-auto bg-white rounded-3xl shadow-2xl border border-slate-100 p-5 sm:p-7 -mt-1 relative z-20">
          <div className="flex justify-center mb-3">
            <img
              src="/images/rajavatar-logo.png"
              alt="Rajavatar Constructions"
              className="h-11 w-auto object-contain"
            />
          </div>
          <div className="text-center mb-5">
            <h1 className="text-2xl font-extrabold text-[#08245B]">Login to Your Account</h1>
            <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
              Access your role-based dashboard
            </p>
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs sm:text-sm flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {infoNotice && (
            <div className="mb-4 p-3 rounded-xl bg-sky-50 border border-sky-200 text-[#0755AD] text-xs sm:text-sm">
              {infoNotice}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            {/* Select User Role */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Select User Role <span className="text-rose-500">*</span>
              </label>
              <button
                type="button"
                onClick={() => setRoleModalOpen(true)}
                data-testid="role-selector-trigger"
                className="w-full flex items-center justify-between gap-2 px-3.5 py-3 rounded-xl border border-slate-300 bg-white hover:border-[#0755AD] focus:outline-none focus:ring-2 focus:ring-[#0755AD]/30 text-left transition cursor-pointer"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Users className="w-5 h-5 text-[#08245B] shrink-0" />
                  <span
                    className={`text-sm truncate ${
                      selectedRole ? "font-semibold text-[#08245B]" : "text-slate-400"
                    }`}
                  >
                    {selectedRole ? selectedRole.name : "Choose Your Role"}
                  </span>
                </div>
                <ChevronDown className="w-4 h-4 text-slate-500 shrink-0" />
              </button>
            </div>

            {/* Username / Email / Mobile */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Username / Email / Mobile Number <span className="text-rose-500">*</span>
              </label>
              <div className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl border border-slate-300 focus-within:border-[#0755AD] focus-within:ring-2 focus-within:ring-[#0755AD]/25 bg-white">
                <User className="w-5 h-5 text-slate-500 shrink-0" />
                <input
                  type="text"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="Enter Username, Email or Mobile"
                  className="w-full text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none bg-transparent"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Password <span className="text-rose-500">*</span>
              </label>
              <div className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl border border-slate-300 focus-within:border-[#0755AD] focus-within:ring-2 focus-within:ring-[#0755AD]/25 bg-white">
                <Lock className="w-5 h-5 text-slate-500 shrink-0" />
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter Password"
                  className="w-full text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none bg-transparent"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label="Toggle password visibility"
                  className="text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs">
              <button
                type="button"
                onClick={() => {
                  if (selectedRole) {
                    setIdentifier(TEST_ACCOUNTS[selectedRole.code] || "md1");
                    setPassword("Password@123");
                  } else {
                    setSelectedRole(ROLES[0]);
                    setIdentifier("md1");
                    setPassword("Password@123");
                  }
                }}
                className="text-slate-500 hover:text-[#0755AD] underline cursor-pointer"
              >
                Fill Dev Test Credentials
              </button>
              <button
                type="button"
                onClick={() => setForgotOpen(true)}
                className="font-bold text-[#0755AD] hover:underline cursor-pointer"
              >
                Forgot Password?
              </button>
            </div>

            {/* Orange Login Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-full bg-gradient-to-r from-[#FF9500] to-[#FF6B00] hover:from-[#FF8500] hover:to-[#EA580C] text-white font-bold text-base shadow-lg shadow-orange-500/30 flex items-center justify-center gap-2 active:scale-[0.99] transition disabled:opacity-60 cursor-pointer"
            >
              <LogIn className="w-5 h-5" />
              <span>{loading ? "Signing In..." : "Login"}</span>
            </button>
          </form>

          {/* Divider */}
          <div className="flex items-center gap-3 my-4">
            <div className="flex-1 h-px bg-slate-200" />
            <span className="px-2.5 py-0.5 rounded-full bg-[#EAF6FF] text-xs font-bold text-[#08245B]">
              or
            </span>
            <div className="flex-1 h-px bg-slate-200" />
          </div>

          {/* Google Sign-In */}
          <button
            type="button"
            onClick={() =>
              setInfoNotice(
                "Google Sign-In requires GOOGLE_CLIENT_ID & GOOGLE_CLIENT_SECRET in environment configuration. Use Role + Credentials above."
              )
            }
            className="w-full py-2.5 px-4 rounded-full border border-slate-300 bg-white hover:bg-slate-50 flex items-center justify-center gap-2.5 text-sm font-bold text-[#08245B] transition cursor-pointer"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z" />
              <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z" />
              <path fill="#FBBC05" d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z" />
              <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z" />
            </svg>
            <span>Continue with Google</span>
          </button>
        </div>

        {/* 4 Informational Cards (Projects, Procurement, Employees, Accounts) */}
        <div className="max-w-md mx-auto grid grid-cols-4 gap-2 sm:gap-3 mt-5">
          {[
            { label: "Projects", icon: Building2, color: "text-[#FF8500]" },
            { label: "Procurement", icon: Package, color: "text-[#08245B]" },
            { label: "Employees", icon: Users, color: "text-[#FF8500]" },
            { label: "Accounts", icon: TrendingUp, color: "text-[#FF8500]" },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.label}
                className="bg-white rounded-2xl p-2.5 sm:p-3 shadow-md border border-white flex flex-col items-center justify-center text-center"
              >
                <Icon className={`w-6 h-6 sm:w-7 sm:h-7 ${item.color} mb-1`} />
                <span className="text-[11px] sm:text-xs font-bold text-[#08245B] truncate w-full">
                  {item.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Searchable Role Selection Modal */}
      {roleModalOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/60 backdrop-blur-xs p-0 sm:p-4">
          <div className="w-full sm:max-w-lg bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl max-h-[85vh] flex flex-col overflow-hidden animate-fade-in">
            <div className="bg-gradient-to-r from-[#08245B] to-[#0755AD] text-white px-5 py-4 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold">Select User Role</h2>
                <p className="text-xs text-sky-200">10 Enterprise Roles • Rajavatar Business 360</p>
              </div>
              <button
                type="button"
                onClick={() => setRoleModalOpen(false)}
                className="p-1.5 rounded-full bg-white/15 hover:bg-white/25 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-3 border-b border-slate-100 bg-slate-50">
              <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-white border border-slate-200">
                <Search className="w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  value={roleSearch}
                  onChange={(e) => setRoleSearch(e.target.value)}
                  placeholder="Search Role..."
                  autoFocus
                  className="w-full text-sm focus:outline-none"
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-3 space-y-2">
              {filteredRoles.map((role) => {
                const isSelected = selectedRole?.code === role.code;
                const RoleIcon = ROLE_ICON_MAP[role.code] || Users;
                return (
                  <button
                    key={role.code}
                    type="button"
                    onClick={() => handleSelectRole(role)}
                    className={`w-full flex items-center justify-between gap-3 p-3 rounded-2xl border text-left transition cursor-pointer ${
                      isSelected
                        ? "bg-[#EAF6FF] border-[#0755AD] text-[#08245B] shadow-xs"
                        : "bg-white border-slate-200 hover:bg-slate-50 text-slate-800"
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                          isSelected ? "border-[#0755AD] bg-[#0755AD]" : "border-slate-300"
                        }`}
                      >
                        {isSelected && <span className="w-2 h-2 rounded-full bg-white" />}
                      </span>
                      <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#08245B] to-[#0755AD] text-white flex items-center justify-center shrink-0 shadow-xs">
                        <RoleIcon className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-extrabold text-[#08245B] truncate">{role.name}</div>
                        <div className="text-xs text-slate-500 truncate">{role.subtitle}</div>
                      </div>
                    </div>
                    {isSelected && <Check className="w-4 h-4 text-[#0755AD] shrink-0" />}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Forgot Password Modal */}
      {forgotOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
          <div className="w-full max-w-sm bg-white rounded-3xl p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-lg font-bold text-[#08245B]">Password Recovery</h3>
              <button onClick={() => setForgotOpen(false)} className="p-1 text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-slate-600 mb-4">
              Enter your registered corporate email or mobile number. An OTP reset link will be sent via HR/IT Administrator.
            </p>
            <input
              type="text"
              value={forgotEmail}
              onChange={(e) => setForgotEmail(e.target.value)}
              placeholder="Email or Mobile Number"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm mb-4"
            />
            <button
              type="button"
              onClick={() => {
                setForgotOpen(false);
                setInfoNotice(
                  forgotEmail
                    ? `Password reset request logged for ${forgotEmail}. Contact HR/MD if urgent.`
                    : "Enter a valid email or mobile."
                );
              }}
              className="w-full py-2.5 rounded-full bg-[#0755AD] text-white font-bold text-sm"
            >
              Send Recovery OTP
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
