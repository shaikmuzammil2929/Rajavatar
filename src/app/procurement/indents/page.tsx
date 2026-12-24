"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, X } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { formatINR, getStatusBadgeClass, humanizeStatus } from "@/lib/format";
import type { AuthenticatedUser } from "@/lib/auth";

export default function MaterialIndentsPage() {
  const router = useRouter();
  const [user, setUser] = useState<AuthenticatedUser | null>(null);
  const [indents, setIndents] = useState<any[]>([]);
  const [projects, setProjects] = useState<any[]>([]);
  const [modalOpen, setModalOpen] = useState(false);

  const [projectId, setProjectId] = useState("");
  const [materialName, setMaterialName] = useState("");
  const [quantity, setQuantity] = useState("100");
  const [unit, setUnit] = useState("Bags");
  const [estimatedAmount, setEstimatedAmount] = useState("38000");

  const load = async () => {
    const [meRes, procRes] = await Promise.all([fetch("/api/auth/me"), fetch("/api/procurement")]);
    if (meRes.status === 401) return router.push("/login");
    setUser((await meRes.json()).user);
    const p = await procRes.json();
    setIndents(p.indents || []);
    setProjects(p.projects || []);
    if (!projectId && p.projects?.[0]) setProjectId(p.projects[0].id);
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
        action: "CREATE_INDENT",
        projectId,
        materialName,
        quantity: Number(quantity),
        unit,
        estimatedAmount: Number(estimatedAmount),
      }),
    });
    if (res.ok) {
      setModalOpen(false);
      setMaterialName("");
      await load();
    }
  };

  if (!user) return null;

  return (
    <AppShell
      user={user}
      title="Material Indents"
      backHref="/procurement"
      hangingAction={user.roleCode !== "MD_2" ? { label: "Raise Indent", onClick: () => setModalOpen(true) } : undefined}
      headerRight={
        <button onClick={() => setModalOpen(true)} className="p-1.5 rounded-full bg-[#FF8500] text-white cursor-pointer">
          <Plus className="w-5 h-5" />
        </button>
      }
    >
      <div className="space-y-3">
        {indents.map((ind) => (
          <div key={ind.id} className="bg-white rounded-2xl p-3.5 shadow-sm border border-slate-100">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="text-xs font-bold text-[#0755AD]">{ind.refNo}</div>
                <div className="font-extrabold text-[#08245B] text-sm mt-0.5">{ind.materialName}</div>
                <div className="text-xs text-slate-500 mt-0.5">{ind.project?.name} • Req: {ind.requiredDate}</div>
              </div>
              <div className="text-right">
                <div className="text-sm font-extrabold text-[#08245B]">{formatINR(ind.estimatedAmount)}</div>
                <span className={`inline-block mt-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${getStatusBadgeClass(ind.status)}`}>
                  {humanizeStatus(ind.status)}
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
              <h3 className="text-lg font-extrabold text-[#08245B]">Raise Material Indent</h3>
              <button onClick={() => setModalOpen(false)}><X className="w-5 h-5 text-slate-400" /></button>
            </div>
            <form onSubmit={handleCreate} className="space-y-3">
              <select value={projectId} onChange={(e) => setProjectId(e.target.value)} className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm">
                {projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
              <input required value={materialName} onChange={(e) => setMaterialName(e.target.value)} placeholder="Material (e.g., Cement - 100 Bags)" className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm" />
              <div className="grid grid-cols-2 gap-2">
                <input type="number" value={quantity} onChange={(e) => setQuantity(e.target.value)} placeholder="Qty" className="px-3 py-2.5 rounded-xl border border-slate-300 text-sm" />
                <input value={unit} onChange={(e) => setUnit(e.target.value)} placeholder="Unit" className="px-3 py-2.5 rounded-xl border border-slate-300 text-sm" />
              </div>
              <input type="number" value={estimatedAmount} onChange={(e) => setEstimatedAmount(e.target.value)} placeholder="Est. Amount (₹)" className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm" />
              <button type="submit" className="w-full py-3 rounded-full bg-[#FF8500] text-white font-bold text-sm cursor-pointer">
                Submit for MD Approval
              </button>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
}
