"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import { RoleGridDashboard } from "@/components/RoleGridDashboard";
import { formatINR } from "@/lib/format";

export default function AccountantDashboard() {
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
    { label: "Ledger", href: "/finance", icon: "BookOpen" },
    { label: "Receipts", href: "/finance?tab=Income", icon: "Download" },
    { label: "Payments", href: "/finance?tab=Payments", icon: "IndianRupee" },
    { label: "Expenses", href: "/finance?tab=Expense", icon: "ShoppingCart" },
    { label: "Bank & Cash", href: "/finance", icon: "Landmark" },
    { label: "Journal", href: "/finance/vouchers", icon: "FileEdit" },
    { label: "Reconciliation", href: "/finance", icon: "RefreshCw" },
    { label: "GST", href: "/reports", icon: "Receipt" },
    { label: "Reports", href: "/reports", icon: "FileBarChart" },
    { label: "Settings", href: "/more", icon: "Settings" },
  ];

  return (
    <AppShell user={data.user} title="Accountant" isHomeDashboard unreadCount={data.unreadNotifications}>
      <RoleGridDashboard roleTitle="Accountant" subtitle="Accounts & Bookkeeping" userName={data.user.name} tiles={tiles}>
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
          <div className="text-xs font-bold text-[#08245B] mb-2">Recent Entries</div>
          <div className="space-y-2">
            {(data.recentTransactions || []).slice(0, 3).map((t: any) => (
              <div key={t.id} className="flex justify-between text-xs p-2 rounded-xl bg-slate-50">
                <span className="font-semibold text-slate-700">{t.partyName} ({t.refNo})</span>
                <span className="font-extrabold text-[#08245B]">{formatINR(t.amount)}</span>
              </div>
            ))}
          </div>
        </div>
      </RoleGridDashboard>
    </AppShell>
  );
}
