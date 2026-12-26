"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Send } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { getStatusBadgeClass, humanizeStatus } from "@/lib/format";
import type { AuthenticatedUser } from "@/lib/auth";

export default function LeavePage() {
  const router = useRouter();
  const [user, setUser] = useState<AuthenticatedUser | null>(null);
  const [leaves, setLeaves] = useState<any[]>([]);
  const [tab, setTab] = useState("APPLY");
  const [leaveType, setLeaveType] = useState("Casual Leave");
  const [fromDate, setFromDate] = useState("22 Jan 2026");
  const [toDate, setToDate] = useState("23 Jan 2026");
  const [reason, setReason] = useState("");
  const [toast, setToast] = useState("");

  const load = async () => {
    const [meRes, empRes] = await Promise.all([
      fetch("/api/auth/me", { credentials: "include" }),
      fetch("/api/employees", { credentials: "include" }),
    ]);
    if (meRes.status === 401) return router.push("/login");
    const me = await meRes.json();
    setUser(me.user);
    setLeaves((await empRes.json()).leaves || []);
    if (me.user?.roleCode === "HR_ADMIN" || me.user?.roleCode === "MD_1") {
      setTab((prev) => (prev === "APPLY" ? "REQUESTS" : prev));
    }
  };

  useEffect(() => {
    load();
  }, []);

  const submitLeave = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/employees", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "APPLY_LEAVE", leaveType, fromDate, toDate, days: 2, reason }),
    });
    if (res.ok) {
      setToast("Leave request submitted for MD/HR approval!");
      setReason("");
      setTab("REQUESTS");
      await load();
    }
  };

  const reviewLeave = async (leaveId: string, decision: "APPROVED" | "REJECTED") => {
    const res = await fetch("/api/employees", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ action: "REVIEW_LEAVE", leaveId, decision }),
    });
    if (res.ok) {
      setToast(`Leave request ${decision.toLowerCase()}!`);
      await load();
    }
  };

  if (!user) return null;

  const canManageLeave = user.roleCode === "HR_ADMIN" || user.roleCode === "MD_1";

  return (
    <AppShell user={user} title={canManageLeave ? "Leave Management" : "Leave Request"} backHref="/employees">
      {toast && <div className="mb-3 p-3 rounded-xl bg-emerald-600 text-white text-xs font-bold">{toast}</div>}

      <div className="grid grid-cols-2 gap-2 bg-white p-1.5 rounded-2xl border border-slate-100 mb-4">
        <button type="button" onClick={() => setTab("APPLY")} className={`py-2 rounded-xl text-xs font-bold cursor-pointer ${tab === "APPLY" ? "bg-[#0755AD] text-white" : "text-slate-600"}`}>
          Apply Leave
        </button>
        <button type="button" onClick={() => setTab("REQUESTS")} className={`py-2 rounded-xl text-xs font-bold cursor-pointer ${tab === "REQUESTS" ? "bg-[#0755AD] text-white" : "text-slate-600"}`}>
          {canManageLeave ? `Employee Leaves (${leaves.length})` : `My Requests (${leaves.length})`}
        </button>
      </div>

      {tab === "APPLY" ? (
        <form onSubmit={submitLeave} className="bg-white rounded-2xl p-4 sm:p-5 shadow-sm border border-slate-100 space-y-3.5 max-w-lg">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Leave Type *</label>
            <select value={leaveType} onChange={(e) => setLeaveType(e.target.value)} className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm bg-white">
              <option>Casual Leave</option>
              <option>Sick Leave</option>
              <option>Earned Leave</option>
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">From Date *</label>
              <input value={fromDate} onChange={(e) => setFromDate(e.target.value)} className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">To Date *</label>
              <input value={toDate} onChange={(e) => setToDate(e.target.value)} className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Reason *</label>
            <textarea required rows={3} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Personal work at home." className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm" />
          </div>
          <button type="submit" className="w-full py-3 rounded-full bg-[#0755AD] text-white font-bold text-sm flex items-center justify-center gap-2 cursor-pointer">
            <Send className="w-4 h-4" /> Submit Request
          </button>
        </form>
      ) : (
        <div className="space-y-2.5">
          {leaves.map((l) => (
            <div key={l.id} className="bg-white rounded-2xl p-3.5 shadow-sm border border-slate-100 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="font-extrabold text-[#08245B] text-sm">{l.user?.name} — {l.leaveType}</div>
                  <div className="text-xs text-slate-500">{l.fromDate} – {l.toDate} ({l.days} Days)</div>
                  <div className="text-xs text-slate-600 mt-0.5">{l.reason}</div>
                </div>
                <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border shrink-0 ${getStatusBadgeClass(l.status)}`}>
                  {humanizeStatus(l.status)}
                </span>
              </div>
              {canManageLeave && l.status === "PENDING" && (
                <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => reviewLeave(l.id, "APPROVED")}
                    className="flex-1 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold cursor-pointer"
                  >
                    Approve Leave
                  </button>
                  <button
                    type="button"
                    onClick={() => reviewLeave(l.id, "REJECTED")}
                    className="flex-1 py-2 rounded-xl bg-rose-50 text-rose-700 border border-rose-200 text-xs font-bold cursor-pointer"
                  >
                    Reject
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </AppShell>
  );
}
