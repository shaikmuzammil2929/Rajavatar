"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import type { AuthenticatedUser } from "@/lib/auth";

export default function FinanceVouchersPage() {
  const router = useRouter();
  const [user, setUser] = useState<AuthenticatedUser | null>(null);
  const [type, setType] = useState("PAYMENT");
  const [partyName, setPartyName] = useState("Sri Sai Materials");
  const [category, setCategory] = useState("Materials");
  const [amount, setAmount] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("BANK");
  const [remarks, setRemarks] = useState("");
  const [submitForApproval, setSubmitForApproval] = useState(true);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    fetch("/api/auth/me").then(async (r) => {
      if (r.status === 401) router.push("/login");
      else setUser((await r.json()).user);
    });
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/finance", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type,
        partyName,
        category,
        amount: Number(amount),
        paymentMethod,
        remarks,
        submitForApproval,
      }),
    });
    const d = await res.json();
    if (res.ok) {
      setMsg(`Saved ${d.transaction.refNo} successfully!`);
      setAmount("");
      setRemarks("");
    } else {
      setMsg(d.error || "Failed to save");
    }
  };

  if (!user) return null;

  return (
    <AppShell user={user} title="Payment & Expense Entry" backHref="/finance">
      {msg && (
        <div className="mb-3 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold">
          {msg}
        </div>
      )}
      <form onSubmit={handleSubmit} className="bg-white rounded-2xl p-4 sm:p-6 shadow-sm border border-slate-100 space-y-4 max-w-xl">
        <div className="grid grid-cols-3 gap-2">
          {["PAYMENT", "EXPENSE", "RECEIPT"].map((t) => (
            <button
              type="button"
              key={t}
              onClick={() => setType(t)}
              className={`py-2 rounded-xl text-xs font-bold cursor-pointer ${
                type === t ? "bg-[#0755AD] text-white" : "bg-slate-100 text-slate-700"
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Party / Vendor / Customer *</label>
          <input
            required
            value={partyName}
            onChange={(e) => setPartyName(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Category *</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
            >
              <option>Materials</option>
              <option>Labour</option>
              <option>Subcontract</option>
              <option>Equipment</option>
              <option>Site Expenses</option>
              <option>Customer Receipt</option>
              <option>Others</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Amount (₹) *</label>
            <input
              required
              type="number"
              min="1"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="e.g., 65000"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Payment Method *</label>
          <div className="grid grid-cols-4 gap-2">
            {["CASH", "BANK", "CHEQUE", "UPI"].map((m) => (
              <button
                type="button"
                key={m}
                onClick={() => setPaymentMethod(m)}
                className={`py-2 rounded-xl text-xs font-bold cursor-pointer ${
                  paymentMethod === m ? "bg-[#0755AD] text-white" : "bg-slate-100 text-slate-700"
                }`}
              >
                {m}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Remarks</label>
          <textarea
            rows={2}
            value={remarks}
            onChange={(e) => setRemarks(e.target.value)}
            placeholder="Payment against Invoice / Site expense details"
            className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
          />
        </div>

        <label className="flex items-center gap-2 text-xs font-semibold text-slate-700">
          <input
            type="checkbox"
            checked={submitForApproval}
            onChange={(e) => setSubmitForApproval(e.target.checked)}
          />
          <span>Submit for MD Approval (Does not mark as paid until disbursed)</span>
        </label>

        <button
          type="submit"
          className="w-full py-3 rounded-full bg-[#0755AD] hover:bg-[#08245B] text-white font-bold text-sm cursor-pointer"
        >
          Submit Transaction
        </button>
      </form>
    </AppShell>
  );
}
