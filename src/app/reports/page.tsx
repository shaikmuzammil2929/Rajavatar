"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import {
  Building2,
  BarChart3,
  ShoppingCart,
  Users,
  TrendingUp,
  CircleDollarSign,
  PieChart as PieIcon,
  Download,
  ChevronRight,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { formatINR } from "@/lib/format";
import { safeFetchJson } from "@/lib/clientFetch";
import { PageLoading, PageError } from "@/components/PageState";
import type { AuthenticatedUser } from "@/lib/auth";

export default function ReportsPage() {
  const router = useRouter();
  const [user, setUser] = useState<AuthenticatedUser | null>(null);
  const [data, setData] = useState<any>(null);
  const [selectedReport, setSelectedReport] = useState<string>("summary");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadData = async () => {
    setLoading(true);
    setError("");
    const goLogin = () => router.push("/login");
    const [meRes, repRes] = await Promise.all([
      safeFetchJson<{ user: AuthenticatedUser }>("/api/auth/me", goLogin),
      safeFetchJson("/api/reports", goLogin),
    ]);
    if (meRes.error || repRes.error) {
      setError(meRes.error || repRes.error || "Failed to load reports.");
      setLoading(false);
      return;
    }
    if (meRes.data) setUser(meRes.data.user);
    if (repRes.data) setData(repRes.data);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  if (loading) return <PageLoading text="Loading Reports..." />;
  if (error || !user || !data) {
    return (
      <PageError
        error={error || "Session expired."}
        onRetry={loadData}
        onBackToLogin={() => router.push("/login")}
      />
    );
  }

  const reportItems = [
    { key: "summary", label: "Project Reports", icon: Building2, color: "text-amber-600 bg-amber-50" },
    { key: "financial", label: "Financial Reports", icon: BarChart3, color: "text-[#0755AD] bg-sky-50" },
    { key: "procurement", label: "Procurement Reports", icon: ShoppingCart, color: "text-blue-600 bg-blue-50" },
    { key: "employees", label: "Employee Reports", icon: Users, color: "text-indigo-600 bg-indigo-50" },
    { key: "progress", label: "Progress Reports", icon: TrendingUp, color: "text-emerald-600 bg-emerald-50" },
    { key: "cost", label: "Cost Analysis", icon: CircleDollarSign, color: "text-orange-600 bg-orange-50" },
    { key: "mis", label: "MIS / Summary Reports", icon: PieIcon, color: "text-purple-600 bg-purple-50" },
  ];

  const chartData = (data.projects || []).map((p: any) => ({
    name: p.name.split(" ")[0],
    Budget: Math.round(p.totalValue / 100000),
    Spent: Math.round(p.spentAmount / 100000),
  }));

  return (
    <AppShell user={user} title="Reports">
      <div className="space-y-2 mb-4">
        {reportItems.map((item) => {
          const Icon = item.icon;
          const active = selectedReport === item.key;
          return (
            <button
              key={item.key}
              onClick={() => setSelectedReport(item.key)}
              className={`w-full bg-white rounded-2xl p-3.5 shadow-sm border flex items-center justify-between transition cursor-pointer ${
                active ? "border-[#0755AD] ring-2 ring-[#0755AD]/15" : "border-slate-100"
              }`}
            >
              <div className="flex items-center gap-3">
                <div className={`w-9 h-9 rounded-xl ${item.color} flex items-center justify-center`}>
                  <Icon className="w-5 h-5" />
                </div>
                <span className="font-extrabold text-[#08245B] text-sm">{item.label}</span>
              </div>
              <ChevronRight className="w-5 h-5 text-slate-400" />
            </button>
          );
        })}
      </div>

      {/* Live Analytics & Export Card */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h3 className="font-extrabold text-[#08245B] text-sm">
              {reportItems.find((r) => r.key === selectedReport)?.label} (₹ in Lakhs)
            </h3>
            <p className="text-xs text-slate-500">Live database aggregation</p>
          </div>
          {user.roleDef.permissions.canExportReports && (
            <a
              href={`/api/reports?type=${selectedReport === "financial" ? "financial" : selectedReport === "procurement" ? "procurement" : "summary"}&format=csv`}
              className="px-3 py-1.5 rounded-full bg-[#0755AD] text-white text-xs font-bold flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" /> CSV
            </a>
          )}
        </div>

        <div className="h-56 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip formatter={(v: any) => `${v} L`} />
              <Bar dataKey="Budget" fill="#0755AD" radius={[6, 6, 0, 0]} />
              <Bar dataKey="Spent" fill="#FF8500" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="mt-3 pt-3 border-t border-slate-100 grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
          {(data.projects || []).map((p: any) => (
            <div key={p.id} className="p-2.5 rounded-xl bg-slate-50">
              <div className="font-bold text-[#08245B] truncate">{p.name}</div>
              <div className="text-slate-600">{formatINR(p.spentAmount, true)} / {formatINR(p.totalValue, true)}</div>
            </div>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
