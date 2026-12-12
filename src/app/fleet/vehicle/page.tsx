"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import type { AuthenticatedUser } from "@/lib/auth";

export default function VehiclePage() {
  const router = useRouter();
  const [user, setUser] = useState<AuthenticatedUser | null>(null);

  useEffect(() => {
    fetch("/api/auth/me").then(async (r) => {
      if (r.status === 401) router.push("/login");
      else setUser((await r.json()).user);
    });
  }, [router]);

  if (!user) return null;

  return (
    <AppShell user={user} title="Vehicle Details">
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 mb-4">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-lg font-extrabold text-[#08245B]">TS 09 AB 1234</div>
            <div className="text-xs text-slate-500">Innova Crysta • Assigned Fleet</div>
          </div>
          <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-200">Active</span>
        </div>
        <div className="grid grid-cols-3 gap-2 mt-4 pt-3 border-t border-slate-100 text-center text-xs">
          <div className="p-2 rounded-xl bg-slate-50">
            <div className="text-slate-500">Next Service</div>
            <div className="font-bold text-[#08245B] mt-0.5">05 Feb 2026</div>
          </div>
          <div className="p-2 rounded-xl bg-slate-50">
            <div className="text-slate-500">Odometer</div>
            <div className="font-bold text-[#08245B] mt-0.5">58,420 km</div>
          </div>
          <div className="p-2 rounded-xl bg-slate-50">
            <div className="text-slate-500">Insurance</div>
            <div className="font-bold text-[#08245B] mt-0.5">15 Aug 2026</div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
