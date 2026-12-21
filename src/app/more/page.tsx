"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CheckSquare,
  Users,
  Landmark,
  ShoppingCart,
  Truck,
  FolderOpen,
  FileBarChart,
  User,
  Lock,
  LogOut,
  ChevronRight,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { safeFetchJson } from "@/lib/clientFetch";
import { PageLoading, PageError } from "@/components/PageState";
import type { AuthenticatedUser } from "@/lib/auth";

export default function MorePage() {
  const router = useRouter();
  const [user, setUser] = useState<AuthenticatedUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = async () => {
    setLoading(true);
    setError("");
    const res = await safeFetchJson<{ user: AuthenticatedUser }>("/api/auth/me", () => router.push("/login"));
    if (res.error) setError(res.error);
    if (res.data) setUser(res.data.user);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  if (loading) return <PageLoading text="Loading Modules..." />;
  if (error || !user) {
    return <PageError error={error || "Session expired."} onRetry={load} onBackToLogin={() => router.push("/login")} />;
  }

  const modules = [
    { label: "All Role Screens (172)", href: "/workspace", icon: CheckSquare, show: true },
    { label: "Tasks & Work Management", href: "/tasks", icon: CheckSquare, show: true },
    { label: "Employees & HRMS", href: "/employees", icon: Users, show: user.roleDef.isMd || user.roleDef.permissions.canManageHr },
    { label: "Finance & Accounts", href: "/finance", icon: Landmark, show: user.roleDef.isMd || user.roleDef.permissions.canManageFinance },
    { label: "Procurement & Vendors", href: "/procurement", icon: ShoppingCart, show: user.roleDef.isMd || user.roleDef.permissions.modules.includes("procurement") },
    { label: "Deliveries & Dispatch", href: "/deliveries", icon: Truck, show: user.roleDef.isMd || user.roleDef.permissions.modules.includes("deliveries") },
    { label: "Documents & Files", href: "/documents", icon: FolderOpen, show: true },
    { label: "Reports & Analytics", href: "/reports", icon: FileBarChart, show: user.roleDef.isMd || user.roleDef.permissions.canExportReports },
    { label: "Confidential MD Vault", href: "/documents?tab=CONFIDENTIAL_MD", icon: Lock, show: user.roleDef.permissions.canViewConfidentialMd },
    { label: "My Profile", href: "/profile", icon: User, show: true },
  ].filter((m) => m.show);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
  };

  return (
    <AppShell user={user} title="More & Modules">
      <div className="space-y-2.5 mb-6">
        {modules.map((m) => {
          const Icon = m.icon;
          return (
            <Link
              key={m.label}
              href={m.href}
              className="bg-white rounded-2xl p-3.5 shadow-sm border border-slate-100 flex items-center justify-between hover:border-[#0755AD] transition"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-sky-50 text-[#0755AD] flex items-center justify-center">
                  <Icon className="w-5 h-5" />
                </div>
                <span className="font-bold text-[#08245B] text-sm">{m.label}</span>
              </div>
              <ChevronRight className="w-5 h-5 text-slate-400" />
            </Link>
          );
        })}
      </div>

      <button
        onClick={handleLogout}
        className="w-full py-3 rounded-2xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-sm flex items-center justify-center gap-2 cursor-pointer"
      >
        <LogOut className="w-4 h-4" /> Sign Out of {user.roleDef.name}
      </button>
    </AppShell>
  );
}
