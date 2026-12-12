"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import {
  Building2,
  ClipboardCheck,
  IndianRupee,
  Users,
  Landmark,
  ArrowUpRight,
  Lock,
  TrendingUp,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { formatINR } from "@/lib/format";
import type { AuthenticatedUser } from "@/lib/auth";

interface DashboardData {
  user: AuthenticatedUser;
  unreadNotifications: number;
  mdSummary: {
    totalProjects: number;
    ongoingProjects: number;
    completedProjects: number;
    onHoldProjects: number;
    pendingApprovals: number;
    totalProjectValue: number;
    totalSpent: number;
    monthSpend: number;
    receivables: number;
    payables: number;
    cashBalance: number;
    bankBalance: number;
    totalEmployees: number;
    activeEmployees: number;
    onLeaveEmployees: number;
    avgProgress: number;
    healthBreakdown: { name: string; value: number; pct: number; color: string }[];
  };
}

export default function MdDashboardPage() {
  const router = useRouter();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDashboard = () => {
    setLoading(true);
    setError("");
    fetch("/api/dashboard", { credentials: "include" })
      .then(async (r) => {
        if (r.status === 401) {
          await fetch("/api/auth/logout", { method: "POST" });
          router.push("/login");
          return null;
        }
        const d = await r.json();
        if (!r.ok) {
          setError(d.error || "Failed to load MD Dashboard.");
          return null;
        }
        return d;
      })
      .then((d) => {
        if (d) {
          if (!d.user?.roleDef?.isMd) {
            router.replace(d.user?.roleDef?.defaultRoute || "/login");
            return;
          }
          setData(d);
        }
        setLoading(false);
      })
      .catch(() => {
        setError("Network error while loading dashboard.");
        setLoading(false);
      });
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#EAF6FF] flex items-center justify-center">
        <div className="animate-pulse text-[#08245B] font-bold">Loading MD Command Dashboard...</div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen bg-[#EAF6FF] flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl p-6 shadow-md max-w-sm w-full text-center space-y-3">
          <div className="text-rose-600 font-extrabold text-base">Unable to Load Dashboard</div>
          <p className="text-xs text-slate-600">{error || "Session or server error."}</p>
          <div className="flex gap-2 justify-center">
            <button
              onClick={loadDashboard}
              className="px-4 py-2 rounded-full bg-[#0755AD] text-white text-xs font-bold cursor-pointer"
            >
              Retry
            </button>
            <button
              onClick={async () => {
                await fetch("/api/auth/logout", { method: "POST" });
                router.push("/login");
              }}
              className="px-4 py-2 rounded-full bg-slate-200 text-slate-800 text-xs font-bold cursor-pointer"
            >
              Back to Login
            </button>
          </div>
        </div>
      </div>
    );
  }

  const { user, mdSummary, unreadNotifications } = data;

  const topCards = [
    {
      label: "Total Projects",
      value: String(mdSummary.totalProjects),
      href: "/projects",
      gradient: "from-[#0755AD] to-[#0284C7]",
    },
    {
      label: "Ongoing",
      value: String(mdSummary.ongoingProjects),
      href: "/projects?status=ONGOING",
      gradient: "from-[#0D9488] to-[#16A34A]",
    },
    {
      label: "Completed",
      value: String(mdSummary.completedProjects),
      href: "/projects?status=COMPLETED",
      gradient: "from-[#7C3AED] to-[#6366F1]",
    },
    {
      label: "Approvals",
      value: String(mdSummary.pendingApprovals),
      href: "/approvals",
      gradient: "from-[#FF8500] to-[#F59E0B]",
    },
    {
      label: "Project Value",
      value: formatINR(mdSummary.totalProjectValue, true),
      href: "/finance",
      gradient: "from-[#06B6D4] to-[#0891B2]",
    },
    {
      label: "This Month Spend",
      value: formatINR(mdSummary.monthSpend, true),
      href: "/finance?tab=Expense",
      gradient: "from-[#EC4899] to-[#E11D48]",
    },
  ];

  return (
    <AppShell user={user} title="MD Dashboard" unreadCount={unreadNotifications} isHomeDashboard>
      {/* Hero Banner matching reference */}
      <div className="rounded-2xl bg-gradient-to-r from-[#08245B] via-[#0755AD] to-[#1E40AF] text-white p-4 sm:p-5 shadow-lg mb-4 relative overflow-hidden">
        <div className="relative z-10 flex items-center justify-between gap-3">
          <div>
            <p className="text-xs sm:text-sm text-sky-200 font-medium">Good Evening,</p>
            <h2 className="text-lg sm:text-2xl font-extrabold tracking-tight">{user.roleDef.name}</h2>
            <p className="text-xs text-sky-100 mt-0.5">{user.name} • Company-Wide Command</p>
          </div>
          <Link
            href="/approvals"
            className="px-3 py-1.5 rounded-full bg-[#FF8500] hover:bg-amber-600 text-xs font-bold shadow flex items-center gap-1 shrink-0"
          >
            <span>{mdSummary.pendingApprovals} Pending</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* 6 Colourful Summary Cards (3x2 on mobile, 6-col on xl) */}
      <div className="grid grid-cols-3 lg:grid-cols-6 gap-2.5 sm:gap-3.5 mb-4">
        {topCards.map((card) => (
          <Link
            key={card.label}
            href={card.href}
            className={`rounded-2xl bg-gradient-to-br ${card.gradient} text-white p-3 sm:p-4 shadow-md hover:shadow-lg active:scale-[0.98] transition flex flex-col justify-between min-h-[88px]`}
          >
            <span className="text-xl sm:text-2xl font-extrabold leading-none truncate">
              {card.value}
            </span>
            <span className="text-[11px] sm:text-xs font-semibold text-white/95 mt-2 leading-tight">
              {card.label}
            </span>
          </Link>
        ))}
      </div>

      {/* Secondary Financial & Workforce Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3.5 mb-4">
        <Link href="/finance?view=receivables" className="bg-white rounded-2xl p-3.5 shadow-sm border border-slate-100 hover:border-[#0755AD] transition">
          <div className="flex items-center justify-between text-xs text-slate-500 font-semibold">
            <span>Receivables</span>
            <TrendingUp className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-base sm:text-lg font-extrabold text-emerald-700 mt-1">
            {formatINR(mdSummary.receivables, true)}
          </div>
        </Link>

        <Link href="/finance?view=payables" className="bg-white rounded-2xl p-3.5 shadow-sm border border-slate-100 hover:border-[#0755AD] transition">
          <div className="flex items-center justify-between text-xs text-slate-500 font-semibold">
            <span>Vendor Payables</span>
            <IndianRupee className="w-4 h-4 text-rose-600" />
          </div>
          <div className="text-base sm:text-lg font-extrabold text-rose-700 mt-1">
            {formatINR(mdSummary.payables, true)}
          </div>
        </Link>

        <Link href="/finance" className="bg-white rounded-2xl p-3.5 shadow-sm border border-slate-100 hover:border-[#0755AD] transition">
          <div className="flex items-center justify-between text-xs text-slate-500 font-semibold">
            <span>Cash & Bank</span>
            <Landmark className="w-4 h-4 text-[#0755AD]" />
          </div>
          <div className="text-base sm:text-lg font-extrabold text-[#08245B] mt-1">
            {formatINR(mdSummary.cashBalance + mdSummary.bankBalance, true)}
          </div>
        </Link>

        <Link href="/employees" className="bg-white rounded-2xl p-3.5 shadow-sm border border-slate-100 hover:border-[#0755AD] transition">
          <div className="flex items-center justify-between text-xs text-slate-500 font-semibold">
            <span>Employees Active</span>
            <Users className="w-4 h-4 text-[#FF8500]" />
          </div>
          <div className="text-base sm:text-lg font-extrabold text-[#08245B] mt-1">
            {mdSummary.activeEmployees} / {mdSummary.totalEmployees}
          </div>
        </Link>
      </div>

      {/* Project Progress Donut Chart + Quick Module Access */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white rounded-2xl p-4 sm:p-5 shadow-sm border border-slate-100">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-extrabold text-[#08245B] text-base">Project Progress</h3>
            <Link href="/projects" className="text-xs font-bold text-[#0755AD] hover:underline">
              View Projects →
            </Link>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-4">
            <div className="relative w-44 h-44 shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={mdSummary.healthBreakdown}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={52}
                    outerRadius={76}
                    paddingAngle={3}
                  >
                    {mdSummary.healthBreakdown.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-2xl font-extrabold text-[#08245B]">{mdSummary.avgProgress}%</span>
                <span className="text-[11px] font-semibold text-slate-500">Overall</span>
              </div>
            </div>

            <div className="flex-1 w-full space-y-2.5">
              {mdSummary.healthBreakdown.map((item) => (
                <Link
                  key={item.name}
                  href={`/projects?health=${item.name.toUpperCase().replace(" ", "_")}`}
                  className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 hover:bg-[#EAF6FF] transition"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                    <span className="text-sm font-bold text-slate-800">{item.name}</span>
                  </div>
                  <span className="text-sm font-extrabold text-[#08245B]">{item.pct}%</span>
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* Executive Command Shortcuts */}
        <div className="bg-white rounded-2xl p-4 sm:p-5 shadow-sm border border-slate-100">
          <h3 className="font-extrabold text-[#08245B] text-base mb-3">MD Command Modules</h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {[
              { label: "Approval Centre", href: "/approvals", icon: ClipboardCheck, badge: `${mdSummary.pendingApprovals} Pending` },
              { label: "Finance & Accounts", href: "/finance", icon: Landmark, badge: "Double-Entry" },
              { label: "Procurement", href: "/procurement", icon: Building2, badge: "PO & Indents" },
              { label: "Employees & HR", href: "/employees", icon: Users, badge: `${mdSummary.totalEmployees} Staff` },
              { label: "Reports & MIS", href: "/reports", icon: TrendingUp, badge: "Export CSV" },
              { label: "Confidential MD", href: "/documents?tab=CONFIDENTIAL_MD", icon: Lock, badge: "MD Only" },
            ].map((m) => {
              const Icon = m.icon;
              return (
                <Link
                  key={m.label}
                  href={m.href}
                  className="p-3 rounded-xl border border-slate-200 hover:border-[#0755AD] hover:bg-[#EAF6FF]/60 transition flex flex-col gap-1.5"
                >
                  <Icon className="w-5 h-5 text-[#0755AD]" />
                  <div className="text-xs font-bold text-[#08245B]">{m.label}</div>
                  <div className="text-[10px] font-semibold text-slate-500">{m.badge}</div>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
