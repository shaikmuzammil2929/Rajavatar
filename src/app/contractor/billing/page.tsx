"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import { formatINR } from "@/lib/format";
import type { AuthenticatedUser } from "@/lib/auth";

export default function ContractorBillingPage() {
  const router = useRouter();
  const [user, setUser] = useState<AuthenticatedUser | null>(null);
  const [orders, setOrders] = useState<any[]>([]);

  useEffect(() => {
    Promise.all([fetch("/api/auth/me"), fetch("/api/operations")]).then(
      async ([meRes, opRes]) => {
        if (meRes.status === 401) return router.push("/login");
        setUser((await meRes.json()).user);
        setOrders((await opRes.json()).workOrders || []);
      }
    );
  }, [router]);

  if (!user) return null;

  const totalBill = orders.reduce((s, o) => s + o.billValue, 0);
  const totalPaid = orders.reduce((s, o) => s + o.paidAmount, 0);

  return (
    <AppShell user={user} title="Billing & Payments">
      <div className="grid grid-cols-2 gap-3 mb-4">
        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-3.5">
          <div className="text-xs text-emerald-700 font-semibold">Total Billing</div>
          <div className="text-lg font-extrabold text-emerald-900">{formatINR(totalBill, true)}</div>
        </div>
        <div className="bg-purple-50 border border-purple-200 rounded-2xl p-3.5">
          <div className="text-xs text-purple-700 font-semibold">Payments Received</div>
          <div className="text-lg font-extrabold text-purple-900">{formatINR(totalPaid, true)}</div>
        </div>
      </div>

      <div className="space-y-2.5">
        {orders.map((w) => (
          <div key={w.id} className="bg-white rounded-2xl p-3.5 shadow-sm border border-slate-100 flex justify-between">
            <div>
              <div className="font-extrabold text-[#08245B] text-sm">{w.woNo}</div>
              <div className="text-xs text-slate-500">{w.project?.name}</div>
            </div>
            <div className="text-right">
              <div className="text-sm font-extrabold text-[#08245B]">{formatINR(w.billValue, true)}</div>
              <div className="text-xs text-emerald-700">Paid: {formatINR(w.paidAmount, true)}</div>
            </div>
          </div>
        ))}
      </div>
    </AppShell>
  );
}
