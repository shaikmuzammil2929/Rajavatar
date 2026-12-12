"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, Plus, X } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { formatINR, getStatusBadgeClass } from "@/lib/format";
import type { AuthenticatedUser } from "@/lib/auth";

export default function VendorsPage() {
  const router = useRouter();
  const [user, setUser] = useState<AuthenticatedUser | null>(null);
  const [vendors, setVendors] = useState<any[]>([]);
  const [q, setQ] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [name, setName] = useState("");
  const [categories, setCategories] = useState("Cement, Steel");
  const [phone, setPhone] = useState("");

  const load = async () => {
    const [meRes, procRes] = await Promise.all([fetch("/api/auth/me"), fetch("/api/procurement")]);
    if (meRes.status === 401) return router.push("/login");
    setUser((await meRes.json()).user);
    setVendors((await procRes.json()).vendors || []);
  };

  useEffect(() => {
    load();
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/procurement", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "CREATE_VENDOR", name, categories, phone }),
    });
    if (res.ok) {
      setModalOpen(false);
      setName("");
      setPhone("");
      await load();
    }
  };

  if (!user) return null;

  const filtered = vendors.filter(
    (v) =>
      v.name.toLowerCase().includes(q.toLowerCase()) ||
      v.categories.toLowerCase().includes(q.toLowerCase())
  );

  return (
    <AppShell
      user={user}
      title="Vendors"
      backHref="/procurement"
      headerRight={
        <button onClick={() => setModalOpen(true)} className="p-1.5 rounded-full bg-[#FF8500] text-white cursor-pointer">
          <Plus className="w-5 h-5" />
        </button>
      }
    >
      <div className="flex items-center gap-2 bg-white rounded-xl border border-slate-200 px-3.5 py-2.5 mb-3">
        <Search className="w-4 h-4 text-slate-400" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search Vendor by Name / Material..."
          className="w-full text-sm focus:outline-none"
        />
      </div>

      <div className="space-y-2.5">
        {filtered.map((v) => (
          <div key={v.id} className="bg-white rounded-2xl p-3.5 shadow-sm border border-slate-100 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="font-extrabold text-[#08245B] text-sm truncate">{v.name}</div>
              <div className="text-xs text-slate-500 truncate">{v.categories} • {v.code}</div>
              <div className="text-[11px] text-slate-500 mt-0.5">Outstanding: <strong className="text-rose-700">{formatINR(v.outstandingBalance, true)}</strong></div>
            </div>
            <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${getStatusBadgeClass(v.status)}`}>
              {v.status}
            </span>
          </div>
        ))}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
          <div className="w-full max-w-md bg-white rounded-3xl p-5 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-extrabold text-[#08245B]">Add Vendor</h3>
              <button onClick={() => setModalOpen(false)}><X className="w-5 h-5 text-slate-400" /></button>
            </div>
            <form onSubmit={handleAdd} className="space-y-3">
              <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Vendor Name *" className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm" />
              <input value={categories} onChange={(e) => setCategories(e.target.value)} placeholder="Materials Supplied" className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm" />
              <input required value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Phone Number *" className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm" />
              <button type="submit" className="w-full py-3 rounded-full bg-[#0755AD] text-white font-bold text-sm cursor-pointer">
                Save Vendor
              </button>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
}
