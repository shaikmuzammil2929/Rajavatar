"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import { RoleGridDashboard } from "@/components/RoleGridDashboard";
import { formatINR } from "@/lib/format";

export default function AccountsManagerDashboard() {
  const router = useRouter();
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    fetch("/api/dashboard").then(async (r) => {
      if (r.status === 401) return router.push("/login");
      setData(await r.json());
    });
  }, [router]);

  if (!data) return null;

  const tiles = [
    { label: "Dashboard", href: "/finance", icon: "BarChart3", primary: true },
    { label: "Vouchers", href: "/finance/vouchers", icon: "FileText" },
    { label: "Payments", href: "/finance?tab=Payments", icon: "IndianRupee" },
    { label: "Receipts", href: "/finance?tab=Income", icon: "Download" },
    { label: "Ledgers", href: "/finance", icon: "BookOpen" },
    { label: "Bank & Cash", href: "/finance", icon: "Landmark" },
    { label: "Journal", href: "/finance/vouchers", icon: "FileEdit" },
    { label: "Reports", href: "/reports", icon: "FileBarChart" },
    { label: "GST", href: "/reports", icon: "Receipt" },
    { label: "Reconciliation", href: "/finance", icon: "RefreshCw" },
    { label: "Advances", href: "/finance/vouchers", icon: "Wallet" },
    { label: "Settings", href: "/more", icon: "Settings" },
  ];

  return (
    <AppShell user={data.user} title="Accounts & Finance" isHomeDashboard unreadCount={data.unreadNotifications}>
      <RoleGridDashboard
        roleTitle="Accounts & Finance"
        subtitle="Company Financial Management"
        userName={data.user.name}
        tiles={tiles}
      >
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-3">
            <div className="text-[11px] text-emerald-700 font-semibold">Receivables</div>
            <div className="text-base font-extrabold text-emerald-900">{formatINR(data.mdSummary.receivables, true)}</div>
          </div>
          <div className="bg-rose-50 border border-rose-200 rounded-2xl p-3">
            <div className="text-[11px] text-rose-700 font-semibold">Payables</div>
            <div className="text-base font-extrabold text-rose-900">{formatINR(data.mdSummary.payables, true)}</div>
          </div>
          <div className="bg-sky-50 border border-sky-200 rounded-2xl p-3">
            <div className="text-[11px] text-[#0755AD] font-semibold">Cash Balance</div>
            <div className="text-base font-extrabold text-[#08245B]">{formatINR(data.mdSummary.cashBalance, true)}</div>
          </div>
          <div className="bg-purple-50 border border-purple-200 rounded-2xl p-3">
            <div className="text-[11px] text-purple-700 font-semibold">Bank Balance</div>
            <div className="text-base font-extrabold text-purple-900">{formatINR(data.mdSummary.bankBalance, true)}</div>
          </div>
        </div>
      </RoleGridDashboard>
    </AppShell>
  );
}
