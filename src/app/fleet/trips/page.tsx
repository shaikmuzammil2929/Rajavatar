"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import { getStatusBadgeClass, humanizeStatus } from "@/lib/format";
import type { AuthenticatedUser } from "@/lib/auth";

export default function TripsPage() {
  const router = useRouter();
  const [user, setUser] = useState<AuthenticatedUser | null>(null);
  const [trips, setTrips] = useState<any[]>([]);

  useEffect(() => {
    Promise.all([fetch("/api/auth/me"), fetch("/api/operations")]).then(
      async ([meRes, opRes]) => {
        if (meRes.status === 401) return router.push("/login");
        setUser((await meRes.json()).user);
        setTrips((await opRes.json()).trips || []);
      }
    );
  }, [router]);

  if (!user) return null;

  return (
    <AppShell user={user} title="My Trips">
      <div className="space-y-2.5">
        {trips.map((t) => (
          <div key={t.id} className="bg-white rounded-2xl p-3.5 shadow-sm border border-slate-100 flex items-center justify-between">
            <div>
              <div className="font-extrabold text-[#08245B] text-sm">{t.routeTitle}</div>
              <div className="text-xs text-slate-500">{t.date} • {t.timeSlot}</div>
              <div className="text-xs text-[#0755AD] mt-0.5">{t.distanceKm} km • {t.vehicleNo}</div>
            </div>
            <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${getStatusBadgeClass(t.status)}`}>{humanizeStatus(t.status)}</span>
          </div>
        ))}
      </div>
    </AppShell>
  );
}
