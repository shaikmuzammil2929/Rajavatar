"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  FileText,
  CheckSquare,
  Users,
  Truck,
  Wallet,
  CheckCircle2,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { safeFetchJson } from "@/lib/clientFetch";
import { PageLoading, PageError } from "@/components/PageState";

export default function DeliveryDashboard() {
  const router = useRouter();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = async () => {
    setLoading(true);
    setError("");
    const res = await safeFetchJson("/api/dashboard", () => router.push("/login"));
    if (res.error) setError(res.error);
    if (res.data) setData(res.data);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  if (loading) return <PageLoading text="Loading Home..." />;
  if (error || !data) return <PageError error={error || "Session expired."} onRetry={load} onBackToLogin={() => router.push("/login")} />;

  const kpis = [
    { label: "New Indents", value: "4", href: "/workspace/DE/assigned-indents", icon: FileText, grad: "from-blue-600 via-blue-500 to-cyan-400" },
    { label: "Assigned Tasks", value: String(data.tasks?.length || 5), href: "/workspace/DE/assigned-tasks", icon: CheckSquare, grad: "from-emerald-600 via-green-500 to-teal-400" },
    { label: "Vendor Visits", value: "2", href: "/workspace/DE/vendor-confirmation", icon: Users, grad: "from-indigo-600 via-purple-500 to-violet-400" },
    { label: "Dispatches", value: "2", href: "/workspace/DE/dispatch-material", icon: Truck, grad: "from-amber-500 via-orange-500 to-yellow-400" },
    { label: "Payment Pending", value: "1", href: "/workspace/DE/payment-status", icon: Wallet, grad: "from-cyan-600 via-sky-500 to-blue-400" },
    { label: "Completed", value: "8", href: "/workspace/DE/assigned-tasks", icon: CheckCircle2, grad: "from-rose-600 via-pink-500 to-fuchsia-400" },
  ];

  const quickActions = [
    { label: "View Indents", href: "/workspace/DE/assigned-indents", icon: FileText },
    { label: "Confirm Vendor", href: "/workspace/DE/vendor-confirmation", icon: Users },
    { label: "Upload Receipt", href: "/workspace/DE/vendor-confirmation", icon: FileText },
    { label: "Request Payment", href: "/workspace/DE/payment-status", icon: Wallet },
    { label: "Dispatch Material", href: "/workspace/DE/dispatch-material", icon: Truck },
    { label: "Confirm Funds", href: "/workspace/DE/confirm-funds-receipt", icon: Wallet },
  ];

  return (
    <AppShell user={data.user} title="Delivery Executive" isHomeDashboard unreadCount={data.unreadNotifications}>
      <div className="space-y-4 max-w-3xl mx-auto">
        <div className="rounded-2xl bg-gradient-to-r from-[#08245B] via-[#0755AD] to-[#1E40AF] text-white p-4 shadow-md">
          <div className="text-xs text-sky-200">Welcome back</div>
          <div className="text-lg font-extrabold">Delivery Executive</div>
          <div className="text-[11px] text-sky-100 mt-0.5">Material delivery &amp; site dispatch</div>
        </div>

        <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
          {kpis.map((k) => {
            const Icon = k.icon;
            return (
              <Link
                key={k.label}
                href={k.href}
                className={`rounded-2xl p-3 sm:p-3.5 text-white bg-gradient-to-br ${k.grad} shadow-md hover:scale-[1.02] active:scale-95 transition flex flex-col justify-between min-h-[84px]`}
              >
                <div className="flex items-start justify-between gap-1">
                  <span className="text-lg sm:text-xl font-extrabold">{k.value}</span>
                  <div className="p-1.5 bg-white/20 rounded-full border border-white/30">
                    <Icon className="w-3.5 h-3.5 text-white" />
                  </div>
                </div>
                <div className="text-[10px] sm:text-xs font-semibold text-white/95 leading-tight mt-2">{k.label}</div>
              </Link>
            );
          })}
        </div>

        <div>
          <h3 className="font-extrabold text-[#08245B] text-sm mb-2.5">Quick Actions</h3>
          <div className="grid grid-cols-3 gap-2.5">
            {quickActions.map((q) => {
              const Icon = q.icon;
              return (
                <Link
                  key={q.label}
                  href={q.href}
                  className="bg-white rounded-2xl p-3 shadow-xs border border-slate-100 hover:border-[#0755AD] flex flex-col items-center justify-center text-center transition min-h-[80px]"
                >
                  <Icon className="w-5 h-5 text-[#0755AD] mb-1.5" />
                  <span className="text-[11px] font-bold text-[#08245B] leading-tight">{q.label}</span>
                </Link>
              );
            })}
          </div>
        </div>

        <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 space-y-2.5">
          <div>
            <div className="font-extrabold text-[#08245B] text-sm">Company Cash Holding • ₹25,000</div>
            <div className="text-xs text-slate-500 mt-0.5">Transfer history and actual utilisation.</div>
          </div>
          <Link
            href="/workspace/DE/my-cash-holding"
            className="block w-full text-center py-2.5 rounded-full bg-[#0755AD] hover:bg-[#08245B] text-white text-xs font-bold transition"
          >
            My Cash
          </Link>
        </div>
      </div>
    </AppShell>
  );
}
