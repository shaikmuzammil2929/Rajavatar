"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import { formatINR, getStatusBadgeClass, humanizeStatus } from "@/lib/format";
import type { AuthenticatedUser } from "@/lib/auth";

export default function WorkOrdersPage() {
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

  return (
    <AppShell user={user} title="Work Orders">
      <div className="space-y-2.5">
        {orders.map((w) => (
          <div key={w.id} className="bg-white rounded-2xl p-3.5 shadow-sm border border-slate-100 flex items-center justify-between">
            <div>
              <div className="text-xs font-bold text-[#0755AD]">{w.woNo}</div>
              <div className="font-extrabold text-[#08245B] text-sm">{w.title}</div>
              <div className="text-xs text-slate-500">{w.project?.name} • Progress: {w.progressPct}%</div>
            </div>
            <div className="text-right">
              <div className="text-sm font-extrabold text-[#08245B]">{formatINR(w.billValue, true)}</div>
              <span className={`inline-block mt-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${getStatusBadgeClass(w.status)}`}>{humanizeStatus(w.status)}</span>
            </div>
          </div>
        ))}
      </div>
    </AppShell>
  );
}
