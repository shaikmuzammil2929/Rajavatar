"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { getStatusBadgeClass, humanizeStatus } from "@/lib/format";
import type { AuthenticatedUser } from "@/lib/auth";

export default function MaterialReceiptsPage() {
  const router = useRouter();
  const [user, setUser] = useState<AuthenticatedUser | null>(null);
  const [receipts, setReceipts] = useState<any[]>([]);
  const [tab, setTab] = useState("PENDING_VERIFICATION");
  const [toast, setToast] = useState("");

  const load = async () => {
    const [meRes, procRes] = await Promise.all([fetch("/api/auth/me"), fetch("/api/procurement")]);
    if (meRes.status === 401) return router.push("/login");
    setUser((await meRes.json()).user);
    setReceipts((await procRes.json()).receipts || []);
  };

  useEffect(() => {
    load();
  }, []);

  const verifyReceipt = async (r: any) => {
    const res = await fetch("/api/procurement", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "VERIFY_RECEIPT",
        receiptId: r.id,
        receivedQty: r.receivedQty,
      }),
    });
    if (res.ok) {
      setToast(`${r.grnNo} verified! Inventory stock updated.`);
      await load();
    }
  };

  if (!user) return null;

  const filtered = receipts.filter((r) =>
    tab === "PENDING_VERIFICATION"
      ? r.status === "PENDING_VERIFICATION"
      : r.status !== "PENDING_VERIFICATION"
  );

  return (
    <AppShell user={user} title="Material Receipt" backHref="/procurement">
      {toast && (
        <div className="mb-3 p-3 rounded-xl bg-emerald-600 text-white text-xs font-bold">{toast}</div>
      )}

      <div className="grid grid-cols-2 gap-2 bg-white p-1.5 rounded-2xl border border-slate-100 mb-4">
        <button
          onClick={() => setTab("PENDING_VERIFICATION")}
          className={`py-2 rounded-xl text-xs font-bold cursor-pointer ${
            tab === "PENDING_VERIFICATION" ? "bg-[#0755AD] text-white" : "text-slate-600"
          }`}
        >
          Pending Verification ({receipts.filter((r) => r.status === "PENDING_VERIFICATION").length})
        </button>
        <button
          onClick={() => setTab("VERIFIED")}
          className={`py-2 rounded-xl text-xs font-bold cursor-pointer ${
            tab === "VERIFIED" ? "bg-[#0755AD] text-white" : "text-slate-600"
          }`}
        >
          Verified ({receipts.filter((r) => r.status !== "PENDING_VERIFICATION").length})
        </button>
      </div>

      <div className="space-y-3">
        {filtered.map((r) => (
          <div key={r.id} className="bg-white rounded-2xl p-3.5 shadow-sm border border-slate-100 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="font-extrabold text-[#08245B] text-sm">{r.materialName}</div>
              <div className="text-xs text-slate-500">PO: {r.po?.poNo} • Vendor: {r.vendor?.name}</div>
              <div className="text-xs mt-0.5">
                Received: <strong className={r.receivedQty < r.orderedQty ? "text-rose-600" : "text-emerald-700"}>
                  {r.receivedQty} {r.unit} {r.receivedQty < r.orderedQty ? `(Short by ${r.orderedQty - r.receivedQty})` : ""}
                </strong>
              </div>
            </div>
            {r.status === "PENDING_VERIFICATION" ? (
              <button
                onClick={() => verifyReceipt(r)}
                className="px-3.5 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 hover:bg-emerald-600 hover:text-white text-xs font-bold flex items-center gap-1 shrink-0 cursor-pointer transition"
              >
                <CheckCircle2 className="w-4 h-4" /> Verify
              </button>
            ) : (
              <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold border ${getStatusBadgeClass(r.status)}`}>
                {humanizeStatus(r.status)}
              </span>
            )}
          </div>
        ))}
      </div>
    </AppShell>
  );
}
