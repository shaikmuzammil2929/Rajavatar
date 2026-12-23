"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import {
  Building2,
  HardHat,
  CheckCircle2,
  ClipboardCheck,
  IndianRupee,
  TrendingUp,
  Users,
  Landmark,
  ArrowUpRight,
  Lock,
  X,
  Check,
  FileText,
  Wallet,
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
  projects: any[];
}

interface KpiCard {
  id: string;
  label: string;
  value: string;
  href: string;
  gradient: string;
  shadow: string;
  icon: React.ComponentType<{ className?: string }>;
  details: string;
}

export default function MdDashboardPage() {
  const router = useRouter();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedCard, setSelectedCard] = useState<KpiCard | null>(null);
  const [approvalsModalOpen, setApprovalsModalOpen] = useState(false);
  const [pendingApprovalsList, setPendingApprovalsList] = useState<any[]>([]);
  const [actingId, setActingId] = useState<string | null>(null);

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

  const openApprovalsPopup = async () => {
    setApprovalsModalOpen(true);
    const res = await fetch("/api/approvals?status=PENDING", { credentials: "include" });
    if (res.ok) {
      const d = await res.json();
      setPendingApprovalsList(d.approvals || []);
    }
  };

  const handleQuickApprove = async (id: string, action: "APPROVE" | "REJECT") => {
    setActingId(id);
    const res = await fetch(`/api/approvals/${id}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action }),
    });
    if (res.ok) {
      await openApprovalsPopup();
      loadDashboard();
    }
    setActingId(null);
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

  const topCards: KpiCard[] = [
    {
      id: "total",
      label: "Total Projects",
      value: String(mdSummary.totalProjects),
      href: "/projects",
      gradient: "from-blue-600 via-blue-500 to-cyan-400",
      shadow: "shadow-blue-500/30",
      icon: Building2,
      details: `Total ${mdSummary.totalProjects} active, completed & on-hold sites across Hyderabad.`,
    },
    {
      id: "ongoing",
      label: "Ongoing",
      value: String(mdSummary.ongoingProjects),
      href: "/projects?status=ONGOING",
      gradient: "from-emerald-600 via-green-500 to-teal-400",
      shadow: "shadow-emerald-500/30",
      icon: HardHat,
      details: `${mdSummary.ongoingProjects} sites currently under active construction with ${mdSummary.avgProgress}% average progress.`,
    },
    {
      id: "completed",
      label: "Completed",
      value: String(mdSummary.completedProjects),
      href: "/projects?status=COMPLETED",
      gradient: "from-indigo-600 via-purple-500 to-violet-400",
      shadow: "shadow-purple-500/30",
      icon: CheckCircle2,
      details: `${mdSummary.completedProjects} project(s) 100% completed and handed over.`,
    },
    {
      id: "approvals",
      label: "Approvals",
      value: String(mdSummary.pendingApprovals),
      href: "/approvals",
      gradient: "from-amber-500 via-orange-500 to-yellow-400",
      shadow: "shadow-orange-500/30",
      icon: ClipboardCheck,
      details: `${mdSummary.pendingApprovals} vendor bills, purchase orders & material indents awaiting MD approval.`,
    },
    {
      id: "value",
      label: "Project Value",
      value: formatINR(mdSummary.totalProjectValue, true),
      href: "/finance",
      gradient: "from-cyan-600 via-sky-500 to-blue-400",
      shadow: "shadow-cyan-500/30",
      icon: IndianRupee,
      details: `Combined valuation of ${formatINR(mdSummary.totalProjectValue, true)} across all registered Rajavatar Constructions projects.`,
    },
    {
      id: "spend",
      label: "This Month Spend",
      value: formatINR(mdSummary.monthSpend, true),
      href: "/finance?tab=Expense",
      gradient: "from-rose-600 via-pink-500 to-fuchsia-400",
      shadow: "shadow-pink-500/30",
      icon: TrendingUp,
      details: `Total verified expenditure of ${formatINR(mdSummary.monthSpend, true)} including materials, labour, and subcontractors.`,
    },
  ];

  return (
    <AppShell user={user} title="MD Dashboard" unreadCount={unreadNotifications} isHomeDashboard>
      {user.roleCode === "MD_1" ? (
        <div className="space-y-4 max-w-3xl mx-auto">
          {/* MD 1 Hero Card matching PDF / reference */}
          <div className="rounded-2xl bg-gradient-to-r from-[#08245B] via-[#0755AD] to-[#1E40AF] text-white p-4 sm:p-5 shadow-md">
            <div className="text-xs text-sky-200 font-medium">Welcome back</div>
            <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight mt-0.5">Managing Director 1</h2>
            <p className="text-xs text-sky-100 mt-1">Company-wide command &amp; approvals</p>
          </div>

          {/* 6 Glossy KPI Cards (3x2 grid) */}
          <div className="grid grid-cols-3 gap-2.5 sm:gap-3.5">
            {topCards.map((card) => {
              const IconComponent = card.icon;
              const displayLabel = card.id === "spend" ? "Month Spend" : card.label;
              return (
                <button
                  key={card.id}
                  type="button"
                  onClick={() => (card.id === "approvals" ? openApprovalsPopup() : setSelectedCard(card))}
                  className={`relative overflow-hidden rounded-2xl p-3 sm:p-4 text-white text-left bg-gradient-to-br ${card.gradient} shadow-md ${card.shadow} cursor-pointer active:scale-95 transition flex flex-col justify-between min-h-[84px]`}
                >
                  <div className="flex items-start justify-between gap-1 w-full">
                    <span className="text-[14px] min-[375px]:text-[16px] sm:text-xl font-extrabold tracking-tight whitespace-nowrap">
                      {card.value}
                    </span>
                    <div className="p-1.5 bg-white/20 rounded-full border border-white/30 shrink-0">
                      <IconComponent className="w-3.5 h-3.5 text-white" />
                    </div>
                  </div>
                  <span className="mt-2 text-[10px] sm:text-xs font-semibold text-white/95 leading-tight w-full">
                    {displayLabel}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Quick Actions (3x2 white rounded cards) */}
          <div>
            <h3 className="font-extrabold text-[#08245B] text-sm sm:text-base mb-2.5">Quick Actions</h3>
            <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
              {[
                { label: "Direct Expense", href: "/workspace/MD1/direct-expense-entry", icon: FileText },
                { label: "Transfer Funds", href: "/workspace/MD1/transfer-funds", icon: Wallet },
                { label: "Client Receipt", href: "/workspace/MD1/record-client-payment", icon: FileText },
                { label: "Contractor Pay", href: "/workspace/MD1/contractor-payments", icon: Wallet },
                { label: "Salary Advance", href: "/workspace/MD1/salary-advance", icon: FileText },
                { label: "Hand Loan", href: "/workspace/MD1/loan-hand-loan", icon: Wallet },
              ].map((q) => {
                const Icon = q.icon;
                return (
                  <Link
                    key={q.label}
                    href={q.href}
                    className="bg-white rounded-2xl p-3 shadow-xs border border-slate-100 hover:border-[#0755AD] flex flex-col items-center justify-center text-center transition min-h-[78px]"
                  >
                    <Icon className="w-5 h-5 text-[#0755AD] mb-1.5" />
                    <span className="text-[11px] sm:text-xs font-bold text-[#08245B] leading-tight">
                      {q.label}
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>

          {/* Cash & Bank Summary Card */}
          <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 space-y-2.5">
            <div>
              <div className="text-sm sm:text-base font-extrabold text-[#08245B]">
                Cash &amp; Bank {formatINR(mdSummary.cashBalance + mdSummary.bankBalance, true)}
              </div>
              <div className="text-xs text-slate-500 mt-0.5">
                Receivables {formatINR(mdSummary.receivables, true)} • Vendor dues {formatINR(mdSummary.payables, true)}
              </div>
            </div>
            <Link
              href="/workspace/MD1/finance"
              className="block w-full text-center py-2.5 rounded-full bg-[#0755AD] hover:bg-[#08245B] text-white text-xs sm:text-sm font-bold transition"
            >
              View Finance
            </Link>
          </div>
        </div>
      ) : (
        <>
      {/* Hero Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-[#08245B] via-[#0755AD] to-[#1E40AF] text-white p-4 sm:p-5 shadow-lg mb-4 relative overflow-hidden">
        <div className="absolute -right-8 -top-8 w-36 h-36 bg-white/10 rounded-full blur-2xl pointer-events-none" />
        <div className="relative z-10 flex items-center justify-between gap-3">
          <div>
            <p className="text-xs sm:text-sm text-sky-200 font-medium">Good Evening,</p>
            <h2 className="text-lg sm:text-2xl font-extrabold tracking-tight">{user.roleDef.name}</h2>
            <p className="text-xs text-sky-100 mt-0.5">{user.name} • Company-Wide Command</p>
          </div>
          {user.roleCode !== "MD_2" && (
            <button
              type="button"
              onClick={openApprovalsPopup}
              className="px-3.5 py-2 rounded-full bg-gradient-to-r from-[#FF9500] to-[#FF6B00] hover:from-[#FF8500] hover:to-[#EA580C] text-xs font-bold shadow-lg shadow-orange-500/30 flex items-center gap-1 shrink-0 active:scale-95 transition cursor-pointer"
            >
              <span>{mdSummary.pendingApprovals} Pending</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* 6 Glossy Animated KPI Cards — full number & label visibility on all mobile widths */}
      <div className="grid grid-cols-3 lg:grid-cols-6 gap-2 sm:gap-3.5 mb-4">
        {topCards.map((card) => {
          const IconComponent = card.icon;
          return (
            <button
              key={card.id}
              type="button"
              onClick={() => (card.id === "approvals" ? openApprovalsPopup() : setSelectedCard(card))}
              className={`relative overflow-hidden rounded-2xl p-2.5 sm:p-4 text-white text-left bg-gradient-to-br ${card.gradient} shadow-lg ${card.shadow} cursor-pointer transform transition-all duration-300 hover:scale-[1.03] active:scale-95 group flex flex-col justify-between min-h-[86px]`}
            >
              {/* Glossy Shine Overlay */}
              <div className="absolute -top-10 -right-10 w-24 h-24 bg-white/20 rounded-full blur-xl group-hover:scale-150 transition-transform duration-500 pointer-events-none" />

              <div className="flex items-start justify-between gap-1 w-full relative z-10">
                <span className="text-[13px] min-[375px]:text-[15px] sm:text-xl font-extrabold tracking-tight drop-shadow-sm whitespace-nowrap">
                  {card.value}
                </span>
                <div className="p-1 sm:p-1.5 bg-white/20 backdrop-blur-md rounded-lg sm:rounded-xl border border-white/30 shrink-0">
                  <IconComponent className="w-3 h-3 sm:w-4 sm:h-4 text-white" />
                </div>
              </div>

              <span className="mt-2 text-[10px] sm:text-xs font-semibold text-white/95 leading-tight w-full relative z-10">
                {card.label}
              </span>
            </button>
          );
        })}
      </div>

      {/* Secondary Financial & Workforce Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3.5 mb-4">
        <Link href="/finance?view=receivables" className="bg-white rounded-2xl p-3.5 shadow-sm border border-slate-100 hover:border-[#0755AD] hover:shadow-md transition">
          <div className="flex items-center justify-between text-xs text-slate-500 font-semibold">
            <span>Receivables</span>
            <TrendingUp className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-base sm:text-lg font-extrabold text-emerald-700 mt-1">
            {formatINR(mdSummary.receivables, true)}
          </div>
        </Link>

        <Link href="/finance?view=payables" className="bg-white rounded-2xl p-3.5 shadow-sm border border-slate-100 hover:border-[#0755AD] hover:shadow-md transition">
          <div className="flex items-center justify-between text-xs text-slate-500 font-semibold">
            <span>Vendor Payables</span>
            <IndianRupee className="w-4 h-4 text-rose-600" />
          </div>
          <div className="text-base sm:text-lg font-extrabold text-rose-700 mt-1">
            {formatINR(mdSummary.payables, true)}
          </div>
        </Link>

        <Link href="/finance" className="bg-white rounded-2xl p-3.5 shadow-sm border border-slate-100 hover:border-[#0755AD] hover:shadow-md transition">
          <div className="flex items-center justify-between text-xs text-slate-500 font-semibold">
            <span>Cash & Bank</span>
            <Landmark className="w-4 h-4 text-[#0755AD]" />
          </div>
          <div className="text-base sm:text-lg font-extrabold text-[#08245B] mt-1">
            {formatINR(mdSummary.cashBalance + mdSummary.bankBalance, true)}
          </div>
        </Link>

        <Link href="/employees" className="bg-white rounded-2xl p-3.5 shadow-sm border border-slate-100 hover:border-[#0755AD] hover:shadow-md transition">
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

        {/* Quick Actions matching PDF */}
        <div className="bg-white rounded-2xl p-4 sm:p-5 shadow-sm border border-slate-100">
          <h3 className="font-extrabold text-[#08245B] text-base mb-3">Quick Actions</h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {(user.roleCode === "MD_2"
              ? [
                  { label: "View Approvals", href: "/approvals", icon: ClipboardCheck, badge: "Read-Only" },
                  { label: "Project Progress", href: "/projects", icon: Building2, badge: `${mdSummary.totalProjects} Sites` },
                  { label: "Finance Summary", href: "/finance", icon: Landmark, badge: "Accounts" },
                  { label: "Client Receivables", href: "/workspace/MD2/finance", icon: TrendingUp, badge: formatINR(mdSummary.receivables, true) },
                  { label: "Vendor Payables", href: "/procurement/vendors", icon: Users, badge: formatINR(mdSummary.payables, true) },
                  { label: "Reports & MIS", href: "/reports", icon: Lock, badge: "Export PDF/CSV" },
                ]
              : [
                  { label: "Direct Expense", href: "/workspace/MD1/direct-expense-entry", icon: IndianRupee, badge: "Personal / Project" },
                  { label: "Transfer Funds", href: "/workspace/MD1/transfer-funds", icon: Landmark, badge: "Internal Transfer" },
                  { label: "Client Receipt", href: "/workspace/MD1/record-client-payment", icon: TrendingUp, badge: "Client Payment" },
                  { label: "Contractor Pay", href: "/workspace/MD1/contractor-payments", icon: HardHat, badge: "MOU & Milestone" },
                  { label: "Salary Advance", href: "/workspace/MD1/salary-advance", icon: Users, badge: "Employee Advance" },
                  { label: "Hand Loan", href: "/workspace/MD1/loan-hand-loan", icon: Building2, badge: "Loan Receivable" },
                ]
            ).map((m) => {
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
        </>
      )}

      {/* KPI Card Interactive Popup Modal */}
      {selectedCard && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-fade-in">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-3">
                <div className={`p-2.5 rounded-xl text-white bg-gradient-to-br ${selectedCard.gradient}`}>
                  <selectedCard.icon className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-sm">{selectedCard.label}</h3>
                  <p className="text-lg font-extrabold text-[#0755AD]">{selectedCard.value}</p>
                </div>
              </div>
              <button
                onClick={() => setSelectedCard(null)}
                className="p-1.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="mt-4 text-sm text-slate-600 leading-relaxed">{selectedCard.details}</p>
            <div className="mt-5 grid grid-cols-2 gap-2.5">
              <button
                onClick={() => setSelectedCard(null)}
                className="py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs cursor-pointer"
              >
                Close
              </button>
              <Link
                href={selectedCard.href}
                className="py-2.5 rounded-xl bg-[#0755AD] hover:bg-[#08245B] text-white font-semibold text-xs text-center shadow-md"
              >
                Open Full View →
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Pending Approvals Quick-Action Modal */}
      {approvalsModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-sm p-4 animate-fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full p-5 shadow-2xl max-h-[82vh] flex flex-col">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-3">
              <div>
                <h3 className="font-extrabold text-[#08245B] text-base">Pending MD Approvals</h3>
                <p className="text-xs text-slate-500">Quick Approve or Reject requests</p>
              </div>
              <button
                onClick={() => setApprovalsModalOpen(false)}
                className="p-1.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto space-y-2.5 pr-1">
              {pendingApprovalsList.map((a) => (
                <div key={a.id} className="p-3 rounded-2xl bg-slate-50 border border-slate-100">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-xs font-extrabold text-[#08245B] truncate">{a.title}</div>
                      <div className="text-[11px] text-slate-500 truncate">{a.subtitle}</div>
                    </div>
                    {a.amount > 0 && (
                      <span className="text-xs font-extrabold text-[#0755AD] shrink-0">
                        {formatINR(a.amount)}
                      </span>
                    )}
                  </div>
                  <div className="grid grid-cols-2 gap-2 mt-2.5">
                    <button
                      disabled={actingId === a.id}
                      onClick={() => handleQuickApprove(a.id, "REJECT")}
                      className="py-1.5 rounded-xl bg-rose-600 text-white text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" /> Reject
                    </button>
                    <button
                      disabled={actingId === a.id}
                      onClick={() => handleQuickApprove(a.id, "APPROVE")}
                      className="py-1.5 rounded-xl bg-emerald-600 text-white text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5" /> Approve
                    </button>
                  </div>
                </div>
              ))}
              {pendingApprovalsList.length === 0 && (
                <div className="text-center py-6 text-xs text-slate-500">No pending approvals.</div>
              )}
            </div>

            <Link
              href="/approvals"
              className="mt-4 w-full py-2.5 rounded-xl bg-[#0755AD] text-white font-bold text-xs text-center shadow"
            >
              Open Approval Centre →
            </Link>
          </div>
        </div>
      )}
    </AppShell>
  );
}
