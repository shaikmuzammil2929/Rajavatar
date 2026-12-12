"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, X } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { formatINR, getStatusBadgeClass, humanizeStatus } from "@/lib/format";
import type { AuthenticatedUser } from "@/lib/auth";

export default function PurchaseOrdersPage() {
  const router = useRouter();
  const [user, setUser] = useState<AuthenticatedUser | null>(null);
  const [pos, setPos] = useState<any[]>([]);
  const [projects, setProjects] = useState<any[]>([]);
  const [vendors, setVendors] = useState<any[]>([]);
  const [modalOpen, setModalOpen] = useState(false);

  const [projectId, setProjectId] = useState("");
  const [vendorId, setVendorId] = useState("");
  const [itemDesc, setItemDesc] = useState("Steel (TMT) - 5 MT");
  const [totalAmount, setTotalAmount] = useState("425000");

  const load = async () => {
    const [meRes, procRes] = await Promise.all([fetch("/api/auth/me"), fetch("/api/procurement")]);
    if (meRes.status === 401) return router.push("/login");
    setUser((await meRes.json()).user);
    const p = await procRes.json();
    setPos(p.purchaseOrders || []);
    setProjects(p.projects || []);
    setVendors(p.vendors || []);
    if (!projectId && p.projects?.[0]) setProjectId(p.projects[0].id);
    if (!vendorId && p.vendors?.[0]) setVendorId(p.vendors[0].id);
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/procurement", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "CREATE_PO",
        projectId,
        vendorId,
        totalAmount: Number(totalAmount),
        itemsJson: JSON.stringify([{ item: itemDesc, qty: "1 Lot", rate: Number(totalAmount), amount: Number(totalAmount) }]),
      }),
    });
    if (res.ok) {
      setModalOpen(false);
      await load();
    }
  };

  if (!user) return null;

  return (
    <AppShell
      user={user}
      title="Purchase Orders"
      backHref="/procurement"
      headerRight={
        <button onClick={() => setModalOpen(true)} className="p-1.5 rounded-full bg-[#FF8500] text-white cursor-pointer">
          <Plus className="w-5 h-5" />
        </button>
      }
    >
      <div className="space-y-3">
        {pos.map((po) => (
          <div key={po.id} className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="text-xs font-bold text-[#0755AD]">{po.poNo}</div>
                <div className="font-extrabold text-[#08245B] text-sm mt-0.5">{po.vendor?.name}</div>
                <div className="text-xs text-slate-500 mt-0.5">{po.project?.name} • Expected: {po.expectedDelivery}</div>
              </div>
              <div className="text-right">
                <div className="text-sm font-extrabold text-[#08245B]">{formatINR(po.totalAmount, true)}</div>
                <span className={`inline-block mt-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${getStatusBadgeClass(po.status)}`}>
                  {humanizeStatus(po.status)}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
          <div className="w-full max-w-md bg-white rounded-3xl p-5 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-extrabold text-[#08245B]">Create Purchase Order</h3>
              <button onClick={() => setModalOpen(false)}><X className="w-5 h-5 text-slate-400" /></button>
            </div>
            <form onSubmit={handleCreate} className="space-y-3">
              <select value={projectId} onChange={(e) => setProjectId(e.target.value)} className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm">
                {projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
              <select value={vendorId} onChange={(e) => setVendorId(e.target.value)} className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm">
                {vendors.map((v) => <option key={v.id} value={v.id}>{v.name}</option>)}
              </select>
              <input value={itemDesc} onChange={(e) => setItemDesc(e.target.value)} placeholder="Material Description" className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm" />
              <input type="number" value={totalAmount} onChange={(e) => setTotalAmount(e.target.value)} placeholder="Total Amount (₹)" className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm" />
              <button type="submit" className="w-full py-3 rounded-full bg-[#0755AD] text-white font-bold text-sm cursor-pointer">
                Create PO & Route for Approval
              </button>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
}
