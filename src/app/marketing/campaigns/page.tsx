"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import { formatINR, getStatusBadgeClass, humanizeStatus } from "@/lib/format";
import type { AuthenticatedUser } from "@/lib/auth";

export default function CampaignsPage() {
  const router = useRouter();
  const [user, setUser] = useState<AuthenticatedUser | null>(null);
  const [campaigns, setCampaigns] = useState<any[]>([]);

  useEffect(() => {
    Promise.all([fetch("/api/auth/me"), fetch("/api/operations")]).then(
      async ([meRes, opRes]) => {
        if (meRes.status === 401) return router.push("/login");
        setUser((await meRes.json()).user);
        setCampaigns((await opRes.json()).campaigns || []);
      }
    );
  }, [router]);

  if (!user) return null;

  return (
    <AppShell user={user} title="Campaigns">
      <div className="space-y-3">
        {campaigns.map((c) => (
          <div key={c.id} className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 flex items-center justify-between">
            <div>
              <div className="font-extrabold text-[#08245B] text-sm">{c.name}</div>
              <div className="text-xs text-slate-500">{c.channels} • {c.startDate} – {c.endDate}</div>
              <div className="text-xs text-[#0755AD] mt-1 font-semibold">
                {c.leadsCount} Leads • {c.conversions} Conversions • Budget: {formatINR(c.budget)}
              </div>
            </div>
            <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${getStatusBadgeClass(c.status)}`}>{humanizeStatus(c.status)}</span>
          </div>
        ))}
      </div>
    </AppShell>
  );
}
