"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { MapPin, Calendar } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { getStatusBadgeClass, humanizeStatus } from "@/lib/format";
import type { AuthenticatedUser } from "@/lib/auth";

export default function SiteVisitsPage() {
  const router = useRouter();
  const [user, setUser] = useState<AuthenticatedUser | null>(null);
  const [visits, setVisits] = useState<any[]>([]);

  useEffect(() => {
    Promise.all([fetch("/api/auth/me"), fetch("/api/operations")]).then(
      async ([meRes, opRes]) => {
        if (meRes.status === 401) return router.push("/login");
        setUser((await meRes.json()).user);
        setVisits((await opRes.json()).siteVisits || []);
      }
    );
  }, [router]);

  if (!user) return null;

  return (
    <AppShell user={user} title="Site Visits">
      <div className="space-y-2.5">
        {visits.map((v) => (
          <div key={v.id} className="bg-white rounded-2xl p-3.5 shadow-sm border border-slate-100 flex items-center justify-between">
            <div>
              <div className="font-extrabold text-[#08245B] text-sm">{v.clientName}</div>
              <div className="flex items-center gap-1 text-xs text-slate-500 mt-0.5"><MapPin className="w-3 h-3" /> {v.location}</div>
              <div className="flex items-center gap-1 text-xs text-slate-500 mt-0.5"><Calendar className="w-3 h-3" /> {v.scheduledAt}</div>
            </div>
            <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${getStatusBadgeClass(v.status)}`}>{humanizeStatus(v.status)}</span>
          </div>
        ))}
      </div>
    </AppShell>
  );
}
