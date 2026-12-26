"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import {
  Wallet,
  IndianRupee,
  TrendingUp,
  TrendingDown,
  Landmark,
  FileText,
  CreditCard,
  ArrowDownLeft,
  ArrowUpRight,
  RefreshCw,
  BookOpen,
  BarChart3,
  Users,
  Store,
  ArrowLeftRight,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { formatINR } from "@/lib/format";
import { safeFetchJson } from "@/lib/clientFetch";
import { PageLoading, PageError } from "@/components/PageState";
import type { AuthenticatedUser } from "@/lib/auth";

const COLORS = ["#0755AD", "#FF8500", "#16A34A", "#7C3AED", "#EC4899"];

export default function FinancePage() {
  const router = useRouter();
  const [user, setUser] = useState<AuthenticatedUser | null>(null);
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [period, setPeriod] = useState<"TOTAL" | "MONTH" | "WEEK" | "TODAY">("MONTH");

  const loadData = async () => {
    setLoading(true);
    setError("");
    const goLogin = () => router.push("/login");
    const [meRes, finRes] = await Promise.all([
      safeFetchJson<{ user: AuthenticatedUser }>("/api/auth/me", goLogin),
      safeFetchJson("/api/finance", goLogin),
    ]);
    if (meRes.error || finRes.error) {
      setError(meRes.error || finRes.error || "Failed to load finance data.");
      setLoading(false);
      return;
    }
    if (meRes.data) setUser(meRes.data.user);
    if (finRes.data) setData(finRes.data);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  if (loading) return <PageLoading text="Loading Finance & Accounts..." />;
  if (error || !user || !data) {
    return (
      <PageError
        error={error || "Session expired."}
        onRetry={loadData}
        onBackToLogin={() => router.push("/login")}
      />
    );
  }

  const isMd = user.roleDef.isMd;
  const wfRole = isMd ? (user.roleCode === "MD_2" ? "MD2" : "MD1") : "ACC";

  const quickActions = [
    { label: "Record Income", href: isMd ? `/workspace/${wfRole}/record-client-payment` : "/workspace/ACC/record-client-receipt", icon: IndianRupee, cls: "bg-emerald-50 text-emerald-700" },
    { label: "Add Expense", href: isMd ? `/workspace/${wfRole}/direct-expense-entry` : "/finance/vouchers", icon: FileText, cls: "bg-amber-50 text-amber-700" },
    { label: "Make Payment", href: isMd ? `/workspace/${wfRole}/pending-payments` : "/workspace/ACC/payments", icon: CreditCard, cls: "bg-sky-50 text-[#0755AD]" },
    { label: "Receive Payment", href: isMd ? `/workspace/${wfRole}/client-receipts` : "/workspace/ACC/receipts", icon: ArrowDownLeft, cls: "bg-teal-50 text-teal-700" },
    { label: "Bank Transfer", href: isMd ? `/workspace/${wfRole}/transfer-funds` : "/workspace/ACC/internal-transfers", icon: Landmark, cls: "bg-purple-50 text-purple-700" },
    { label: "Add Voucher", href: isMd ? `/workspace/${wfRole}/voucher-authentication` : "/workspace/ACC/create-voucher", icon: FileText, cls: "bg-rose-50 text-rose-700" },
  ];

  const financialModules = [
    { label: "Receivables", sub: "Client Billing", href: isMd ? `/workspace/${wfRole}/client-receipts` : "/workspace/ACC/receipts", icon: Users, cls: "text-[#0755AD] bg-sky-50" },
    { label: "Payables", sub: "Vendors", href: "/procurement/vendors", icon: Store, cls: "text-amber-600 bg-amber-50" },
    { label: "Expenses", sub: "Cash & Bank Sheets", href: isMd ? `/workspace/${wfRole}/direct-expense-entry` : "/workspace/ACC/expenditure", icon: FileText, cls: "text-orange-600 bg-orange-50" },
    { label: "Payments", sub: "Contractor & Vendor", href: isMd ? `/workspace/${wfRole}/contractor-payments` : "/workspace/ACC/payments", icon: ArrowLeftRight, cls: "text-purple-600 bg-purple-50" },
    { label: "Vouchers", sub: "Journal / Receipt", href: isMd ? `/workspace/${wfRole}/voucher-authentication` : "/workspace/ACC/vouchers", icon: BookOpen, cls: "text-indigo-600 bg-indigo-50" },
    { label: "Bank Reconciliation", sub: "SBI & HDFC", href: isMd ? `/workspace/${wfRole}/unaccounted-bank-entries` : "/workspace/ACC/bank-reconciliation", icon: RefreshCw, cls: "text-sky-600 bg-sky-50" },
    { label: "Salary Advance & Loans", sub: "Advances / Hand Loans", href: isMd ? `/workspace/${wfRole}/loan-hand-loan` : "/workspace/ACC/ledger", icon: Landmark, cls: "text-emerald-600 bg-emerald-50" },
    { label: "Reports", sub: "P&L, Balance Sheet", href: "/reports", icon: BarChart3, cls: "text-rose-600 bg-rose-50" },
  ];
  const { summary, expenseByCategory, transactions } = data;
  const totalInOut = (summary.totalReceipts || 0) + (summary.totalSpent || 0);
  const incomePct = totalInOut > 0 ? Math.round((summary.totalReceipts / totalInOut) * 100) : 50;
  const expensePct = 100 - incomePct;
  const incomeVsExpData = [
    { name: "Income", value: summary.totalReceipts || 1, color: "#16A34A" },
    { name: "Expenses", value: summary.totalSpent || 1, color: "#EC4899" },
  ];

  return (
    <AppShell user={user} title="Finance" backHref={user.roleDef.defaultRoute}>
      {/* Header */}
      <div className="flex items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-xl bg-white shadow-xs border border-slate-100 flex items-center justify-center text-[#0755AD]">
            <Landmark className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-extrabold text-[#08245B]">Finance</h2>
            <p className="text-[11px] text-slate-500">Manage income, expenses, payments and accounts</p>
          </div>
        </div>
        <select
          value={period}
          onChange={(e) => setPeriod(e.target.value as any)}
          className="px-3 py-1.5 rounded-full bg-white border border-slate-200 text-xs font-bold text-[#08245B] cursor-pointer"
        >
          <option value="TOTAL">Total</option>
          <option value="MONTH">This Month</option>
          <option value="WEEK">This Week</option>
          <option value="TODAY">Today</option>
        </select>
      </div>

      {user.roleCode === "MD_2" ? (
        <div className="space-y-3 mb-6">
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl bg-gradient-to-br from-[#16A34A] to-[#0D9488] text-white p-4 shadow-sm">
              <div className="text-xs font-semibold text-emerald-100">Receivables</div>
              <div className="text-xl font-extrabold mt-1">{formatINR(summary.receivables, true)}</div>
            </div>
            <div className="rounded-2xl bg-gradient-to-br from-[#0284C7] to-[#0755AD] text-white p-4 shadow-sm">
              <div className="text-xs font-semibold text-sky-100">Cash in Hand</div>
              <div className="text-xl font-extrabold mt-1">{formatINR(summary.cashBalance, true)}</div>
            </div>
          </div>
          <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
            <div className="text-xs text-slate-500 font-semibold">Cash &amp; Bank Balance</div>
            <div className="text-xl font-extrabold text-[#08245B] mt-1">
              {formatINR(summary.cashBalance + summary.bankBalance, true)}
            </div>
          </div>
        </div>
      ) : (
        <>

      {/* 4 Colorful KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 mb-4">
        <div className="rounded-2xl bg-gradient-to-br from-[#16A34A] to-[#0D9488] text-white p-3.5 shadow-sm flex items-center gap-3">
          <div className="p-2 rounded-xl bg-white/20"><Wallet className="w-4 h-4" /></div>
          <div>
            <div className="text-lg font-extrabold leading-none">{formatINR(summary.receivables, true)}</div>
            <div className="text-[10px] font-semibold mt-1">Total Receivables</div>
          </div>
        </div>
        <div className="rounded-2xl bg-gradient-to-br from-[#0284C7] to-[#0755AD] text-white p-3.5 shadow-sm flex items-center gap-3">
          <div className="p-2 rounded-xl bg-white/20"><IndianRupee className="w-4 h-4" /></div>
          <div>
            <div className="text-lg font-extrabold leading-none">{formatINR(summary.payables, true)}</div>
            <div className="text-[10px] font-semibold mt-1">Total Payables</div>
          </div>
        </div>
        <div className="rounded-2xl bg-gradient-to-br from-[#7C3AED] to-[#6366F1] text-white p-3.5 shadow-sm flex items-center gap-3">
          <div className="p-2 rounded-xl bg-white/20"><TrendingUp className="w-4 h-4" /></div>
          <div>
            <div className="text-lg font-extrabold leading-none">{formatINR(summary.totalReceipts, true)}</div>
            <div className="text-[10px] font-semibold mt-1">Total Income</div>
          </div>
        </div>
        <div className="rounded-2xl bg-gradient-to-br from-[#EC4899] to-[#E11D48] text-white p-3.5 shadow-sm flex items-center gap-3">
          <div className="p-2 rounded-xl bg-white/20"><TrendingDown className="w-4 h-4" /></div>
          <div>
            <div className="text-lg font-extrabold leading-none">{formatINR(summary.totalSpent, true)}</div>
            <div className="text-[10px] font-semibold mt-1">Total Expenses</div>
          </div>
        </div>
      </div>

      {/* Cash & Bank Balance + Income vs Expenses */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5 mb-4">
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-sky-50 text-[#0755AD] flex items-center justify-center">
              <Landmark className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs text-slate-500 font-semibold">Cash & Bank Balance</div>
              <div className="text-xl font-extrabold text-[#08245B]">
                {formatINR(summary.cashBalance + summary.bankBalance, true)}
              </div>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <div className="p-3 rounded-xl bg-emerald-50/70 border border-emerald-100">
              <div className="text-[11px] text-slate-600">Cash Balance</div>
              <div className="text-base font-extrabold text-emerald-800">{formatINR(summary.cashBalance, true)}</div>
            </div>
            <div className="p-3 rounded-xl bg-sky-50/70 border border-sky-100">
              <div className="text-[11px] text-slate-600">Bank Balance</div>
              <div className="text-base font-extrabold text-[#08245B]">{formatINR(summary.bankBalance, true)}</div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
          <h3 className="font-extrabold text-[#08245B] text-sm mb-2">Income vs Expenses</h3>
          <div className="flex items-center gap-4">
            <div className="relative w-32 h-32 shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={incomeVsExpData} dataKey="value" innerRadius={38} outerRadius={56}>
                    {incomeVsExpData.map((d) => <Cell key={d.name} fill={d.color} />)}
                  </Pie>
                  <Tooltip formatter={(v: any) => formatINR(Number(v))} />
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-xs font-extrabold text-[#08245B]">{incomePct}%</span>
                <span className="text-[9px] text-slate-500">Income</span>
              </div>
            </div>
            <div className="flex-1 space-y-2 text-xs">
              <div>
                <div className="flex items-center gap-1.5 font-bold text-slate-700">
                  <span className="w-2.5 h-2.5 rounded-sm bg-emerald-600" /> Income
                </div>
                <div className="font-extrabold text-[#08245B] pl-4">{formatINR(summary.totalReceipts, true)} ({incomePct}%)</div>
              </div>
              <div>
                <div className="flex items-center gap-1.5 font-bold text-slate-700">
                  <span className="w-2.5 h-2.5 rounded-sm bg-pink-600" /> Expenses
                </div>
                <div className="font-extrabold text-[#08245B] pl-4">{formatINR(summary.totalSpent, true)} ({expensePct}%)</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 6 Quick Actions */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 mb-4">
        <h3 className="font-extrabold text-[#08245B] text-sm mb-3">⚡ Quick Actions</h3>
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
          {quickActions.map((q) => {
            const Icon = q.icon;
            return (
              <Link key={q.label} href={q.href} className={`rounded-2xl p-2.5 flex flex-col items-center justify-center text-center ${q.cls}`}>
                <Icon className="w-5 h-5 mb-1" />
                <span className="text-[10px] font-bold text-[#08245B] leading-tight">{q.label}</span>
              </Link>
            );
          })}
        </div>
      </div>

      {/* 8 Financial Modules */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 mb-4">
        <h3 className="font-extrabold text-[#08245B] text-sm mb-3">Financial Modules</h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {financialModules.map((m) => {
            const Icon = m.icon;
            return (
              <Link key={m.label} href={m.href} className="p-2.5 rounded-xl bg-slate-50 hover:bg-[#EAF6FF] border border-slate-100 flex items-center gap-2.5 transition">
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${m.cls}`}>
                  <Icon className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-extrabold text-[#08245B] truncate">{m.label}</div>
                  <div className="text-[10px] text-slate-500 truncate">{m.sub}</div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Recent Transactions & Expense Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-extrabold text-[#08245B] text-sm">Recent Transactions</h3>
            <Link href="/finance/vouchers" className="text-xs font-bold text-[#0755AD]">+ Add Entry</Link>
          </div>
          <div className="space-y-2">
            {transactions.slice(0, 5).map((t: any) => (
              <div key={t.id} className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-50 text-xs">
                <div className="flex items-center gap-2.5 min-w-0">
                  {t.type === "RECEIPT" ? (
                    <ArrowUpRight className="w-4 h-4 text-emerald-600 shrink-0" />
                  ) : (
                    <ArrowDownLeft className="w-4 h-4 text-rose-600 shrink-0" />
                  )}
                  <div className="min-w-0">
                    <div className="font-bold text-[#08245B] truncate">{t.partyName}</div>
                    <div className="text-[10px] text-slate-500">{t.date} • {t.category}</div>
                  </div>
                </div>
                <span className={`font-extrabold shrink-0 ${t.type === "RECEIPT" ? "text-emerald-700" : "text-rose-700"}`}>
                  {t.type === "RECEIPT" ? "+" : "-"}{formatINR(t.amount, true)}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
          <h3 className="font-extrabold text-[#08245B] text-sm mb-3">Expense Breakdown</h3>
          <div className="flex items-center gap-4">
            <div className="relative w-32 h-32 shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={expenseByCategory} dataKey="value" nameKey="name" innerRadius={38} outerRadius={56}>
                    {expenseByCategory.map((_: any, i: number) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v: any) => formatINR(Number(v))} />
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-xs font-extrabold text-[#08245B]">{formatINR(summary.totalSpent, true)}</span>
                <span className="text-[9px] text-slate-500">Expenses</span>
              </div>
            </div>
            <div className="flex-1 space-y-1.5 text-xs">
              {expenseByCategory.map((c: any, i: number) => (
                <div key={c.name} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                    <span className="font-semibold text-slate-700">{c.name}</span>
                  </div>
                  <span className="font-extrabold text-[#08245B]">{c.pct}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
        </>
      )}
    </AppShell>
  );
}
