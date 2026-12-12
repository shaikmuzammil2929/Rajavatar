"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, X } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { getStatusBadgeClass, humanizeStatus } from "@/lib/format";
import type { AuthenticatedUser } from "@/lib/auth";

export default function VisitorsPage() {
  const router = useRouter();
  const [user, setUser] = useState<AuthenticatedUser | null>(null);
  const [visitors, setVisitors] = useState<any[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [name, setName] = useState("");
  const [company, setCompany] = useState("");

  const load = async () => {
    const [meRes, opRes] = await Promise.all([fetch("/api/auth/me"), fetch("/api/operations")]);
    if (meRes.status === 401) return router.push("/login");
    setUser((await meRes.json()).user);
    setVisitors((await opRes.json()).visitors || []);
  };

  useEffect(() => {
    load();
  }, []);

  const addVisitor = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch("/api/operations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "ADD_VISITOR", name, company }),
    });
    setModalOpen(false);
    setName("");
    setCompany("");
    await load();
  };

  if (!user) return null;

  return (
    <AppShell
      user={user}
      title="Visitor Management"
      headerRight={
        <button onClick={() => setModalOpen(true)} className="p-1.5 rounded-full bg-[#FF8500] text-white cursor-pointer">
          <Plus className="w-5 h-5" />
        </button>
      }
    >
      <div className="space-y-2.5">
        {visitors.map((v) => (
          <div key={v.id} className="bg-white rounded-2xl p-3.5 shadow-sm border border-slate-100 flex items-center justify-between">
            <div>
              <div className="font-extrabold text-[#08245B] text-sm">{v.name}</div>
              <div className="text-xs text-slate-500">{v.company} • {v.checkInTime}</div>
            </div>
            <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${getStatusBadgeClass(v.status)}`}>{humanizeStatus(v.status)}</span>
          </div>
        ))}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
          <div className="w-full max-w-md bg-white rounded-3xl p-5 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-extrabold text-[#08245B]">Check-in Visitor</h3>
              <button onClick={() => setModalOpen(false)}><X className="w-5 h-5 text-slate-400" /></button>
            </div>
            <form onSubmit={addVisitor} className="space-y-3">
              <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Visitor Name *" className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm" />
              <input required value={company} onChange={(e) => setCompany(e.target.value)} placeholder="Company / Purpose *" className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm" />
              <button type="submit" className="w-full py-3 rounded-full bg-[#0755AD] text-white font-bold text-sm cursor-pointer">Check In</button>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
}
