"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { Plus, Landmark, ArrowUpRight, ArrowDownLeft } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { formatINR } from "@/lib/format";
import { safeFetchJson } from "@/lib/clientFetch";
import { PageLoading, PageError } from "@/components/PageState";
import type { AuthenticatedUser } from "@/lib/auth";

const COLORS = ["#0755AD", "#EF4444", "#FF8500", "#16A34A", "#7C3AED"];

export default function FinancePage() {
  const router = useRouter();
  const [user, setUser] = useState<AuthenticatedUser | null>(null);
  const [data, setData] = useState<any>(null);
  const [tab, setTab] = useState("Overview");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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

  const { summary, expenseByCategory, transactions, customers, vendors } = data;

  return (
    <AppShell
      user={user}
      title="Finance"
      headerRight={
        <Link
          href="/finance/vouchers"
          className="px-3 py-1.5 rounded-full bg-[#FF8500] text-white text-xs font-bold flex items-center gap-1"
        >
          <Plus className="w-3.5 h-3.5" /> Entry
        </Link>
      }
    >
      {/* Tabs */}
      <div className="grid grid-cols-4 gap-1.5 bg-white p-1.5 rounded-2xl shadow-xs border border-slate-100 mb-4">
        {["Overview", "Income", "Expense", "Payments"].map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`py-2 rounded-xl text-xs font-bold cursor-pointer ${
              tab === t ? "bg-[#0755AD] text-white shadow" : "text-slate-600"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {/* Budget / Spent / Balance Cards */}
      <div className="grid grid-cols-3 gap-2.5 mb-4">
        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-3 text-center">
          <div className="text-[11px] font-semibold text-emerald-700">Total Budget</div>
          <div className="text-sm sm:text-lg font-extrabold text-emerald-900 mt-1">
            {formatINR(summary.totalBudget, true)}
          </div>
        </div>
        <div className="bg-sky-50 border border-sky-200 rounded-2xl p-3 text-center">
          <div className="text-[11px] font-semibold text-[#0755AD]">Spent</div>
          <div className="text-sm sm:text-lg font-extrabold text-[#08245B] mt-1">
            {formatINR(summary.totalSpent, true)}
          </div>
        </div>
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3 text-center">
          <div className="text-[11px] font-semibold text-amber-700">Balance</div>
          <div className="text-sm sm:text-lg font-extrabold text-amber-900 mt-1">
            {formatINR(summary.availableBalance, true)}
          </div>
        </div>
      </div>

      {tab === "Overview" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
          {/* Expense by Category Donut */}
          <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
            <h3 className="font-extrabold text-[#08245B] text-sm mb-3">Expense by Category</h3>
            <div className="flex flex-col sm:flex-row items-center gap-4">
              <div className="relative w-40 h-40 shrink-0">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={expenseByCategory} dataKey="value" nameKey="name" innerRadius={48} outerRadius={70}>
                      {expenseByCategory.map((_: any, i: number) => (
                        <Cell key={i} fill={COLORS[i % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(v: any) => formatINR(Number(v))} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <span className="text-sm font-extrabold text-[#08245B]">{formatINR(summary.totalSpent, true)}</span>
                  <span className="text-[10px] text-slate-500">Total Spend</span>
                </div>
              </div>
              <div className="flex-1 w-full space-y-2">
                {expenseByCategory.map((c: any, i: number) => (
                  <div key={c.name} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                      <span className="font-semibold text-slate-700">{c.name}</span>
                    </div>
                    <span className="font-extrabold text-[#08245B]">{c.pct}%</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Receivables, Payables, Cash & Bank */}
          <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 space-y-2.5">
            <h3 className="font-extrabold text-[#08245B] text-sm">Ledgers & Balances</h3>
            <div className="grid grid-cols-2 gap-2.5">
              <div className="p-3 rounded-xl bg-emerald-50/70 border border-emerald-100">
                <div className="text-[11px] text-slate-600">Receivables ({customers.length})</div>
                <div className="text-base font-extrabold text-emerald-800">{formatINR(summary.receivables, true)}</div>
              </div>
              <div className="p-3 rounded-xl bg-rose-50/70 border border-rose-100">
                <div className="text-[11px] text-slate-600">Payables ({vendors.length})</div>
                <div className="text-base font-extrabold text-rose-800">{formatINR(summary.payables, true)}</div>
              </div>
              <div className="p-3 rounded-xl bg-sky-50/70 border border-sky-100">
                <div className="text-[11px] text-slate-600">Cash Balance</div>
                <div className="text-base font-extrabold text-[#08245B]">{formatINR(summary.cashBalance, true)}</div>
              </div>
              <div className="p-3 rounded-xl bg-purple-50/70 border border-purple-100">
                <div className="text-[11px] text-slate-600">Bank Balance</div>
                <div className="text-base font-extrabold text-purple-900">{formatINR(summary.bankBalance, true)}</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Transactions List */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-extrabold text-[#08245B] text-sm">
            {tab === "Overview" ? "Recent Transactions" : `${tab} Transactions`}
          </h3>
          <Link href="/finance/vouchers" className="text-xs font-bold text-[#0755AD] hover:underline">
            + New Entry
          </Link>
        </div>

        <div className="space-y-2.5">
          {transactions
            .filter((t: any) => {
              if (tab === "Income") return t.type === "RECEIPT";
              if (tab === "Expense") return t.type === "EXPENSE";
              if (tab === "Payments") return t.type === "PAYMENT";
              return true;
            })
            .map((t: any) => (
              <div
                key={t.id}
                className="flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-50 border border-slate-100"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                      t.type === "RECEIPT"
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-sky-100 text-[#0755AD]"
                    }`}
                  >
                    {t.type === "RECEIPT" ? (
                      <ArrowDownLeft className="w-4 h-4" />
                    ) : (
                      <ArrowUpRight className="w-4 h-4" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-[#08245B] truncate">{t.partyName}</div>
                    <div className="text-[11px] text-slate-500 truncate">
                      {t.refNo} • {t.category} • {t.date}
                    </div>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div
                    className={`text-sm font-extrabold ${
                      t.type === "RECEIPT" ? "text-emerald-700" : "text-[#08245B]"
                    }`}
                  >
                    {formatINR(t.amount)}
                  </div>
                  <div className="text-[10px] font-semibold text-slate-500">{t.paymentMethod}</div>
                </div>
              </div>
            ))}
        </div>
      </div>
    </AppShell>
  );
}
