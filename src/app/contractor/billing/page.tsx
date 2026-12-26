"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, X } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { formatINR } from "@/lib/format";
import type { AuthenticatedUser } from "@/lib/auth";

export default function ContractorBillingPage() {
  const router = useRouter();
  const [user, setUser] = useState<AuthenticatedUser | null>(null);
  const [orders, setOrders] = useState<any[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [estimatedAmount, setEstimatedAmount] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState("");

  const load = async () => {
    const [meRes, opRes] = await Promise.all([
      fetch("/api/auth/me", { credentials: "include" }),
      fetch("/api/operations", { credentials: "include" }),
    ]);
    if (meRes.status === 401) return router.push("/login");
    setUser((await meRes.json()).user);
    setOrders((await opRes.json()).workOrders || []);
  };

  useEffect(() => {
    load();
  }, [router]);

  const submitPaymentRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/contractors", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          action: "PAYMENT_REQUEST",
          contractorName: title.trim() || "Project Payment Request",
          amount: Number(estimatedAmount) || 0,
          remarks: description.trim(),
        }),
      });
      if (res.ok) {
        setModalOpen(false);
        setTitle("");
        setDescription("");
        setEstimatedAmount("");
        setToast("Payment request submitted for MD approval!");
        await load();
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (!user) return null;

  const totalBill = orders.reduce((s, o) => s + o.billValue, 0);
  const totalPaid = orders.reduce((s, o) => s + o.paidAmount, 0);

  return (
    <AppShell
      user={user}
      title="Payment Requests & Billing"
      backHref={user.roleDef.defaultRoute}
      hangingAction={{ label: "Request Payment", onClick: () => setModalOpen(true) }}
      headerRight={
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          aria-label="Create Payment Request"
          className="p-1.5 rounded-full bg-[#FF8500] text-white cursor-pointer"
        >
          <Plus className="w-5 h-5" />
        </button>
      }
    >
      {toast && (
        <div className="mb-3 p-3 rounded-xl bg-emerald-600 text-white text-xs font-bold flex items-center justify-between">
          <span>{toast}</span>
          <button type="button" onClick={() => setToast("")} className="underline ml-2 cursor-pointer">OK</button>
        </div>
      )}

      <div className="grid grid-cols-2 gap-3 mb-4">
        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-3.5">
          <div className="text-xs text-emerald-700 font-semibold">Total Billing</div>
          <div className="text-lg font-extrabold text-emerald-900">{formatINR(totalBill, true)}</div>
        </div>
        <div className="bg-purple-50 border border-purple-200 rounded-2xl p-3.5">
          <div className="text-xs text-purple-700 font-semibold">Payments Received</div>
          <div className="text-lg font-extrabold text-purple-900">{formatINR(totalPaid, true)}</div>
        </div>
      </div>

      <div className="space-y-2.5">
        {orders.map((w) => (
          <div key={w.id} className="bg-white rounded-2xl p-3.5 shadow-sm border border-slate-100 flex justify-between">
            <div>
              <div className="font-extrabold text-[#08245B] text-sm">{w.woNo}</div>
              <div className="text-xs text-slate-500">{w.project?.name}</div>
            </div>
            <div className="text-right">
              <div className="text-sm font-extrabold text-[#08245B]">{formatINR(w.billValue, true)}</div>
              <div className="text-xs text-emerald-700">Paid: {formatINR(w.paidAmount, true)}</div>
            </div>
          </div>
        ))}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
          <div className="w-full max-w-md bg-white rounded-3xl p-5 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-extrabold text-[#08245B]">Create Payment Request</h3>
              <button type="button" onClick={() => setModalOpen(false)} className="cursor-pointer">
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>
            <form onSubmit={submitPaymentRequest} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Title *</label>
                <input
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Slab Casting Milestone Payment"
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Description *</label>
                <textarea
                  required
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Work completed & payment details"
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Estimated Amount (₹) *</label>
                <input
                  required
                  type="number"
                  min="1"
                  value={estimatedAmount}
                  onChange={(e) => setEstimatedAmount(e.target.value)}
                  placeholder="e.g., 50000"
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 rounded-full bg-[#0755AD] text-white font-bold text-sm cursor-pointer disabled:opacity-60"
              >
                {submitting ? "Submitting..." : "Submit Payment Request"}
              </button>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
}
