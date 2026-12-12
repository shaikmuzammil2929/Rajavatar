"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import { formatINR } from "@/lib/format";
import type { AuthenticatedUser } from "@/lib/auth";

export default function FuelEntryPage() {
  const router = useRouter();
  const [user, setUser] = useState<AuthenticatedUser | null>(null);
  const [entries, setEntries] = useState<any[]>([]);
  const [litres, setLitres] = useState("12.5");
  const [amount, setAmount] = useState("1150");
  const [station, setStation] = useState("Indian Oil – Gachibowli");
  const [toast, setToast] = useState("");

  const load = async () => {
    const [meRes, opRes] = await Promise.all([fetch("/api/auth/me"), fetch("/api/operations")]);
    if (meRes.status === 401) return router.push("/login");
    setUser((await meRes.json()).user);
    setEntries((await opRes.json()).fuelEntries || []);
  };

  useEffect(() => {
    load();
  }, []);

  const saveEntry = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/operations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "ADD_FUEL_ENTRY", litres: Number(litres), amount: Number(amount), station }),
    });
    if (res.ok) {
      setToast("Fuel entry saved!");
      await load();
    }
  };

  if (!user) return null;

  return (
    <AppShell user={user} title="Fuel Entry">
      {toast && <div className="mb-3 p-3 rounded-xl bg-emerald-600 text-white text-xs font-bold">{toast}</div>}
      <form onSubmit={saveEntry} className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 space-y-3 mb-4">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Quantity (Litres)</label>
            <input type="number" step="0.1" value={litres} onChange={(e) => setLitres(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Amount (₹)</label>
            <input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
          </div>
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Fuel Station</label>
          <input value={station} onChange={(e) => setStation(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        </div>
        <button type="submit" className="w-full py-2.5 rounded-full bg-[#0755AD] text-white font-bold text-sm cursor-pointer">Save Fuel Entry</button>
      </form>

      <div className="space-y-2">
        {entries.map((f) => (
          <div key={f.id} className="bg-white rounded-2xl p-3 shadow-sm border border-slate-100 flex justify-between text-sm">
            <div>
              <div className="font-bold text-[#08245B]">{f.station}</div>
              <div className="text-xs text-slate-500">{f.date} • {f.litres} L ({f.fuelType})</div>
            </div>
            <div className="font-extrabold text-[#08245B]">{formatINR(f.amount)}</div>
          </div>
        ))}
      </div>
    </AppShell>
  );
}
