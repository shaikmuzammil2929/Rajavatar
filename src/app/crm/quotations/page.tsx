"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import { formatINR, getStatusBadgeClass, humanizeStatus } from "@/lib/format";
import type { AuthenticatedUser } from "@/lib/auth";

export default function QuotationsPage() {
  const router = useRouter();
  const [user, setUser] = useState<AuthenticatedUser | null>(null);
  const [quotations, setQuotations] = useState<any[]>([]);

  useEffect(() => {
    Promise.all([fetch("/api/auth/me"), fetch("/api/operations")]).then(
      async ([meRes, opRes]) => {
        if (meRes.status === 401) return router.push("/login");
        setUser((await meRes.json()).user);
        setQuotations((await opRes.json()).quotations || []);
      }
    );
  }, [router]);

  if (!user) return null;

  return (
    <AppShell user={user} title="Quotations">
      <div className="space-y-2.5">
        {quotations.map((q) => (
          <div key={q.id} className="bg-white rounded-2xl p-3.5 shadow-sm border border-slate-100 flex items-center justify-between">
            <div>
              <div className="text-xs font-bold text-[#0755AD]">{q.qtnNo}</div>
              <div className="font-extrabold text-[#08245B] text-sm">{q.clientName}</div>
              <div className="text-xs text-slate-500">Valid until: {q.validUntil}</div>
            </div>
            <div className="text-right">
              <div className="text-sm font-extrabold text-[#08245B]">{formatINR(q.amount, true)}</div>
              <span className={`inline-block mt-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${getStatusBadgeClass(q.status)}`}>{humanizeStatus(q.status)}</span>
            </div>
          </div>
        ))}
      </div>
    </AppShell>
  );
}
