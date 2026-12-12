"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import type { AuthenticatedUser } from "@/lib/auth";

export default function StockSummaryPage() {
  const router = useRouter();
  const [user, setUser] = useState<AuthenticatedUser | null>(null);
  const [materials, setMaterials] = useState<any[]>([]);

  useEffect(() => {
    Promise.all([fetch("/api/auth/me"), fetch("/api/procurement")]).then(
      async ([meRes, procRes]) => {
        if (meRes.status === 401) return router.push("/login");
        setUser((await meRes.json()).user);
        setMaterials((await procRes.json()).materials || []);
      }
    );
  }, [router]);

  if (!user) return null;

  return (
    <AppShell user={user} title="Stock Summary" backHref="/procurement">
      <div className="space-y-2.5">
        {materials.map((m) => {
          const isLow = m.stockQty <= m.reorderLevel;
          return (
            <div key={m.id} className="bg-white rounded-2xl p-3.5 shadow-sm border border-slate-100 flex items-center justify-between">
              <div>
                <div className="font-extrabold text-[#08245B] text-sm">{m.name}</div>
                <div className="text-xs text-slate-500">{m.code} • Reorder at {m.reorderLevel} {m.unit}</div>
              </div>
              <div className="text-right">
                <div className="text-sm font-extrabold text-[#08245B]">{m.stockQty} {m.unit}</div>
                <span className={`inline-block mt-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${isLow ? "bg-amber-100 text-amber-800" : "bg-emerald-100 text-emerald-800"}`}>
                  {isLow ? "Low Stock" : "In Stock"}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </AppShell>
  );
}
