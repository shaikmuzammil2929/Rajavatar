"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Truck, CheckCircle2 } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { getStatusBadgeClass, humanizeStatus } from "@/lib/format";
import type { AuthenticatedUser } from "@/lib/auth";

export default function DeliveriesPage() {
  const router = useRouter();
  const [user, setUser] = useState<AuthenticatedUser | null>(null);
  const [deliveries, setDeliveries] = useState<any[]>([]);
  const [tab, setTab] = useState("ALL");
  const [toast, setToast] = useState("");

  const load = async () => {
    const [meRes, opRes] = await Promise.all([fetch("/api/auth/me"), fetch("/api/operations")]);
    if (meRes.status === 401) return router.push("/login");
    setUser((await meRes.json()).user);
    setDeliveries((await opRes.json()).deliveries || []);
  };

  useEffect(() => {
    load();
  }, []);

  const updateStatus = async (id: string, status: string) => {
    const res = await fetch("/api/operations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "UPDATE_DELIVERY", id, status, receiverName: "Site Supervisor" }),
    });
    if (res.ok) {
      setToast(`Delivery updated to ${humanizeStatus(status)}`);
      await load();
    }
  };

  if (!user) return null;

  const filtered = deliveries.filter((d) => tab === "ALL" || d.status === tab);

  return (
    <AppShell user={user} title="Dispatch & Delivery Orders" backHref={user.roleDef.defaultRoute}>
      {toast && <div className="mb-3 p-3 rounded-xl bg-emerald-600 text-white text-xs font-bold">{toast}</div>}

      <div className="flex items-center gap-2 overflow-x-auto pb-2 mb-3">
        {["ALL", "PENDING", "IN_PROGRESS", "DELIVERED"].map((t) => (
          <button
            type="button"
            key={t}
            onClick={() => setTab(t)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold cursor-pointer ${
              tab === t ? "bg-[#0755AD] text-white" : "bg-white text-slate-700 border border-slate-200"
            }`}
          >
            {humanizeStatus(t)}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {filtered.map((d) => (
          <div key={d.id} className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="text-xs font-bold text-[#0755AD]">{d.delNo} • {d.vehicleNo}</div>
                <div className="font-extrabold text-[#08245B] text-sm mt-0.5">{d.materialSummary}</div>
                <div className="text-xs text-slate-500 mt-0.5">{d.pickupFrom} → {d.deliverTo}</div>
              </div>
              <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${getStatusBadgeClass(d.status)}`}>
                {humanizeStatus(d.status)}
              </span>
            </div>

            {d.status !== "DELIVERED" && (
              <div className="flex flex-wrap gap-2 mt-3 pt-3 border-t border-slate-100">
                {d.status === "PENDING" && (
                  <button
                    type="button"
                    onClick={() => updateStatus(d.id, "IN_PROGRESS")}
                    className="flex-1 py-2 px-3 rounded-xl bg-[#0755AD] text-white text-xs font-bold flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <Truck className="w-4 h-4" /> Confirm Vendor &amp; Dispatch
                  </button>
                )}
                {d.status === "IN_PROGRESS" && (
                  <button
                    type="button"
                    onClick={() => updateStatus(d.id, "DELIVERED")}
                    className="flex-1 py-2 px-3 rounded-xl bg-emerald-600 text-white text-xs font-bold flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <CheckCircle2 className="w-4 h-4" /> Submit POD & Mark Delivered
                  </button>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </AppShell>
  );
}
