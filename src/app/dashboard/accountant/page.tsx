"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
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
    { label: "Dashboard", href: "/workspace/ACC/accounts-dashboard", icon: "BarChart3", primary: true },
    { label: "Vouchers", href: "/workspace/ACC/vouchers", icon: "FileText" },
    { label: "Ledger", href: "/workspace/ACC/ledger", icon: "BookOpen" },
    { label: "Receipts", href: "/workspace/ACC/receipts", icon: "Download" },
    { label: "Payments", href: "/workspace/ACC/payments", icon: "IndianRupee" },
    { label: "Expenses", href: "/workspace/ACC/expenditure", icon: "ShoppingCart" },
    { label: "Bank & Cash", href: "/workspace/ACC/bank-cash", icon: "Landmark" },
    { label: "Journal", href: "/workspace/ACC/journal", icon: "FileEdit" },
    { label: "Reconciliation", href: "/workspace/ACC/bank-reconciliation", icon: "RefreshCw" },
    { label: "GST", href: "/workspace/ACC/gst-and-tax-records", icon: "Receipt" },
    { label: "Reports", href: "/workspace/ACC/reports", icon: "FileBarChart" },
    { label: "Settings", href: "/workspace/ACC/settings", icon: "Settings" },
  ];

  return (
    <AppShell user={data.user} title="Accountant" isHomeDashboard unreadCount={data.unreadNotifications}>
      <RoleGridDashboard roleTitle="Accountant" subtitle="Accounts & Bookkeeping" userName={data.user.name} tiles={tiles}>
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 space-y-3">
          <div className="text-xs font-bold text-[#08245B]">Recent Entries</div>
          <div className="space-y-2">
            {(data.recentTransactions || []).slice(0, 3).map((t: any) => (
              <div key={t.id} className="flex justify-between text-xs p-2 rounded-xl bg-slate-50">
                <span className="font-semibold text-slate-700">{t.partyName} ({t.refNo})</span>
                <span className="font-extrabold text-[#08245B]">{formatINR(t.amount)}</span>
              </div>
            ))}
          </div>
          <Link
            href="/workspace/ACC/accounts-dashboard"
            className="block w-full text-center py-2.5 rounded-full bg-[#0755AD] text-white text-xs font-bold shadow-xs hover:bg-[#08245B] transition"
          >
            View Dashboard
          </Link>
        </div>
      </RoleGridDashboard>
    </AppShell>
  );
}
