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
  const [description, setDescription] = useState("");
  const [expectedPayment, setExpectedPayment] = useState("");

  const load = async () => {
    const [meRes, opRes] = await Promise.all([
      fetch("/api/auth/me", { credentials: "include" }),
      fetch("/api/operations", { credentials: "include" }),
    ]);
    if (meRes.status === 401) return router.push("/login");
    setUser((await meRes.json()).user);
    setRequests((await opRes.json()).officeRequests || []);
  };

  useEffect(() => {
    load();
  }, []);

  const addRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch("/api/employees", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({
        action: "CREATE_OFFICE_EXPENSE",
        itemTitle,
        description,
        expectedPayment: Number(expectedPayment) || 0,
      }),
    });
    setModalOpen(false);
    setItemTitle("");
    setDescription("");
    setExpectedPayment("");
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
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Title *</label>
                <input required value={itemTitle} onChange={(e) => setItemTitle(e.target.value)} placeholder="e.g., A4 Paper & Printer Toner" className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Description *</label>
                <textarea required rows={3} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Enter request details" className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Expected Payment (₹) *</label>
                <input required type="number" min="0" value={expectedPayment} onChange={(e) => setExpectedPayment(e.target.value)} placeholder="e.g., 2500" className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm" />
              </div>
              <button type="submit" className="w-full py-3 rounded-full bg-[#0755AD] text-white font-bold text-sm cursor-pointer">Submit Request</button>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
}
