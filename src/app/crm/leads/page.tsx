"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Phone, X } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { getStatusBadgeClass, humanizeStatus, formatINR } from "@/lib/format";
import type { AuthenticatedUser } from "@/lib/auth";

export default function LeadsPage() {
  const router = useRouter();
  const [user, setUser] = useState<AuthenticatedUser | null>(null);
  const [leads, setLeads] = useState<any[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [companyOrName, setCompanyOrName] = useState("");
  const [contactPerson, setContactPerson] = useState("");
  const [phone, setPhone] = useState("");

  const load = async () => {
    const [meRes, opRes] = await Promise.all([fetch("/api/auth/me"), fetch("/api/operations")]);
    if (meRes.status === 401) return router.push("/login");
    setUser((await meRes.json()).user);
    setLeads((await opRes.json()).leads || []);
  };

  useEffect(() => {
    load();
  }, []);

  const addLead = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch("/api/operations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "CREATE_LEAD", companyOrName, contactPerson, phone }),
    });
    setModalOpen(false);
    setCompanyOrName("");
    setContactPerson("");
    setPhone("");
    await load();
  };

  if (!user) return null;

  return (
    <AppShell
      user={user}
      title="Leads & CRM"
      headerRight={
        <button onClick={() => setModalOpen(true)} className="p-1.5 rounded-full bg-[#FF8500] text-white cursor-pointer">
          <Plus className="w-5 h-5" />
        </button>
      }
    >
      <div className="space-y-2.5">
        {leads.map((l) => (
          <div key={l.id} className="bg-white rounded-2xl p-3.5 shadow-sm border border-slate-100 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="font-extrabold text-[#08245B] text-sm truncate">{l.companyOrName}</div>
              <div className="text-xs text-slate-500">{l.requirement} • Est: {formatINR(l.estimatedValue, true)}</div>
              <div className="flex items-center gap-1 text-xs text-[#0755AD] mt-1">
                <Phone className="w-3 h-3" /> {l.phone}
              </div>
            </div>
            <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${getStatusBadgeClass(l.status)}`}>
              {humanizeStatus(l.status)}
            </span>
          </div>
        ))}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
          <div className="w-full max-w-md bg-white rounded-3xl p-5 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-extrabold text-[#08245B]">Add New Lead</h3>
              <button onClick={() => setModalOpen(false)}><X className="w-5 h-5 text-slate-400" /></button>
            </div>
            <form onSubmit={addLead} className="space-y-3">
              <input required value={companyOrName} onChange={(e) => setCompanyOrName(e.target.value)} placeholder="Company / Client Name *" className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm" />
              <input required value={contactPerson} onChange={(e) => setContactPerson(e.target.value)} placeholder="Contact Person *" className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm" />
              <input required value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Mobile Number *" className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm" />
              <button type="submit" className="w-full py-3 rounded-full bg-[#0755AD] text-white font-bold text-sm cursor-pointer">Save Lead</button>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
}
