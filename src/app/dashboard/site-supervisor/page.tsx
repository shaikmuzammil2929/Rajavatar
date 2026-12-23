"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ClipboardCheck,
  Building2,
  ShoppingCart,
  FileText,
  CheckSquare,
  Wallet,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { getStatusBadgeClass, humanizeStatus } from "@/lib/format";

export default function SiteSupervisorDashboard() {
  const router = useRouter();
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    fetch("/api/dashboard").then(async (r) => {
      if (r.status === 401) return router.push("/login");
      setData(await r.json());
    });
  }, [router]);

  if (!data) return null;

  const tasks = data.tasks || [];
  const inProgress = tasks.filter((t: any) => t.status === "IN_PROGRESS").length;
  const pending = tasks.filter((t: any) => t.status === "PENDING").length;
  const receiptsPending = (data.receipts || []).filter((r: any) => r.status === "PENDING_VERIFICATION").length;

  const cards = [
    { label: "My Tasks", value: tasks.length, href: "/tasks", grad: "from-[#0755AD] to-[#0284C7]" },
    { label: "In Progress", value: inProgress, href: "/tasks?status=IN_PROGRESS", grad: "from-[#16A34A] to-[#0D9488]" },
    { label: "Pending", value: pending, href: "/tasks?status=PENDING", grad: "from-[#FF8500] to-[#F59E0B]" },
    { label: "Material Receipt", value: receiptsPending, href: "/procurement/receipts", grad: "from-[#7C3AED] to-[#6366F1]" },
    { label: "Site Updates", value: 12, href: "/site-updates", grad: "from-[#06B6D4] to-[#0891B2]" },
    { label: "Team", value: 5, href: "/projects", grad: "from-[#EC4899] to-[#E11D48]" },
  ];

  return (
    <AppShell user={data.user} title="Site Supervisor" isHomeDashboard unreadCount={data.unreadNotifications}>
      <div className="rounded-2xl bg-gradient-to-r from-[#E0F2FE] via-white to-[#BAE6FD] p-4 shadow-sm border border-sky-100 mb-4">
        <p className="text-xs text-slate-600">Good Evening,</p>
        <h2 className="text-xl font-extrabold text-[#08245B]">{data.user.name}</h2>
        <p className="text-xs text-slate-600 mb-2">Site Supervisor</p>
        <span className="inline-block px-3 py-1 rounded-full bg-[#08245B] text-white text-xs font-bold">
          Site: Sindhuja Towers – Block A
        </span>
      </div>

      <div className="grid grid-cols-3 gap-2.5 mb-4">
        {cards.map((c) => (
          <Link key={c.label} href={c.href} className={`rounded-2xl bg-gradient-to-br ${c.grad} text-white p-3.5 shadow-md text-center`}>
            <div className="text-[11px] font-semibold">{c.label}</div>
            <div className="text-2xl font-extrabold mt-1">{c.value}</div>
          </Link>
        ))}
      </div>

      {/* Site Supervisor Quick Actions from PDF / image copy 42 */}
      <div className="mb-4">
        <div className="text-sm font-extrabold text-[#08245B] mb-2.5">Quick Actions</div>
        <div className="grid grid-cols-3 gap-2.5 text-center">
          {[
            { label: "Confirm Material", href: "/workspace/SS/material-receipt-verification", icon: ClipboardCheck },
            { label: "Site Update", href: "/workspace/SS/daily-site-update", icon: Building2 },
            { label: "Raise Indent", href: "/workspace/SS/raise-material-indent", icon: ShoppingCart },
            { label: "Report Issue", href: "/workspace/SS/report-quantity-discrepancy", icon: FileText },
            { label: "Update Task", href: "/tasks", icon: CheckSquare },
            { label: "Request Payment", href: "/workspace/SS/payment-requests", icon: Wallet },
          ].map((q) => {
            const Icon = q.icon;
            return (
              <Link
                key={q.label}
                href={q.href}
                className="bg-white rounded-2xl p-3 shadow-xs border border-slate-100 hover:border-[#0755AD] flex flex-col items-center justify-center transition min-h-[80px]"
              >
                <div className="w-8 h-8 rounded-xl bg-sky-50 text-[#0755AD] flex items-center justify-center mb-1.5">
                  <Icon className="w-4 h-4" />
                </div>
                <span className="text-[11px] font-bold text-[#08245B] leading-tight">{q.label}</span>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Incoming Material Dispatched Card */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 mb-4 space-y-2.5">
        <span className="inline-block px-2.5 py-0.5 rounded-full bg-sky-50 text-[#0755AD] text-[10px] font-bold">
          Dispatched
        </span>
        <div>
          <div className="font-extrabold text-[#08245B] text-sm">Incoming • Cement 100 bags</div>
          <div className="text-xs text-slate-500 mt-0.5">IND-0245 • ETA today</div>
        </div>
        <Link
          href="/workspace/SS/material-receipt-verification"
          className="block w-full text-center py-2.5 rounded-full bg-[#0755AD] hover:bg-[#08245B] text-white text-xs font-bold transition"
        >
          Verify Receipt
        </Link>
      </div>

      <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-extrabold text-[#08245B] text-sm">Today&apos;s Tasks ({tasks.length})</h3>
          <Link href="/tasks" className="text-xs font-bold text-[#0755AD]">View All</Link>
        </div>
        <div className="space-y-2.5">
          {tasks.slice(0, 4).map((t: any) => (
            <Link key={t.id} href="/tasks" className="flex items-center justify-between p-3 rounded-xl bg-slate-50">
              <div>
                <div className="font-bold text-[#08245B] text-sm">{t.title}</div>
                <div className="text-xs text-slate-500">Due: {t.dueDate}</div>
              </div>
              <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${getStatusBadgeClass(t.status)}`}>
                {humanizeStatus(t.status)}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
