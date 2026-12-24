"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, X } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { getStatusBadgeClass, humanizeStatus } from "@/lib/format";
import type { AuthenticatedUser } from "@/lib/auth";

export default function OfficeRequestsPage() {
  const router = useRouter();
  const [user, setUser] = useState<AuthenticatedUser | null>(null);
  const [requests, setRequests] = useState<any[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [itemTitle, setItemTitle] = useState("");

  const load = async () => {
    const [meRes, opRes] = await Promise.all([fetch("/api/auth/me"), fetch("/api/operations")]);
    if (meRes.status === 401) return router.push("/login");
    setUser((await meRes.json()).user);
    setRequests((await opRes.json()).officeRequests || []);
  };

  useEffect(() => {
    load();
  }, []);

  const addRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch("/api/operations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "ADD_OFFICE_REQUEST", itemTitle }),
    });
    setModalOpen(false);
    setItemTitle("");
    await load();
  };

  if (!user) return null;

  return (
    <AppShell
      user={user}
      title="Office Expense Requests"
      backHref={user.roleDef.defaultRoute}
      hangingAction={{ label: "Request Expense", onClick: () => setModalOpen(true) }}
      headerRight={
        <button onClick={() => setModalOpen(true)} className="p-1.5 rounded-full bg-[#FF8500] text-white cursor-pointer">
          <Plus className="w-5 h-5" />
        </button>
      }
    >
      <div className="space-y-2.5">
        {requests.map((r) => (
          <div key={r.id} className="bg-white rounded-2xl p-3.5 shadow-sm border border-slate-100 flex items-center justify-between">
            <div>
              <div className="font-extrabold text-[#08245B] text-sm">{r.itemTitle}</div>
              <div className="text-xs text-slate-500">{r.reqNo} • {r.date}</div>
            </div>
            <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${getStatusBadgeClass(r.status)}`}>{humanizeStatus(r.status)}</span>
          </div>
        ))}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
          <div className="w-full max-w-md bg-white rounded-3xl p-5 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-extrabold text-[#08245B]">New Office Request</h3>
              <button onClick={() => setModalOpen(false)}><X className="w-5 h-5 text-slate-400" /></button>
            </div>
            <form onSubmit={addRequest} className="space-y-3">
              <input required value={itemTitle} onChange={(e) => setItemTitle(e.target.value)} placeholder="Item / Service (e.g., A4 Paper - 5 Reams)" className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm" />
              <button type="submit" className="w-full py-3 rounded-full bg-[#0755AD] text-white font-bold text-sm cursor-pointer">Submit Request</button>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
}
