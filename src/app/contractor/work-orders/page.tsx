"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Users, Phone, FileCheck, IndianRupee, Plus, X, Edit3 } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { formatINR, getStatusBadgeClass, humanizeStatus } from "@/lib/format";
import { PageLoading, PageError } from "@/components/PageState";
import type { AuthenticatedUser } from "@/lib/auth";

export default function ContractorsPage() {
  const router = useRouter();
  const [user, setUser] = useState<AuthenticatedUser | null>(null);
  const [contractors, setContractors] = useState<any[]>([]);
  const [projects, setProjects] = useState<any[]>([]);
  const [payments, setPayments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");

  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [category, setCategory] = useState("Civil Works");
  const [projectId, setProjectId] = useState("");
  const [agreementStatus, setAgreementStatus] = useState("SIGNED");
  const [totalContractValue, setTotalContractValue] = useState("");

  const [selectedContractor, setSelectedContractor] = useState<any | null>(null);
  const [payModal, setPayModal] = useState<{ contractor: any; mode: "INITIAL" | "INITIATE" | "REQUEST" } | null>(null);
  const [payAmount, setPayAmount] = useState("");
  const [payRemarks, setPayRemarks] = useState("");
  const [paymentMode, setPaymentMode] = useState("BANK");
  const [sourceAccount, setSourceAccount] = useState("HDFC Bank");
  const [submitting, setSubmitting] = useState(false);

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const [meRes, ctRes] = await Promise.all([
        fetch("/api/auth/me", { credentials: "include" }),
        fetch("/api/contractors", { credentials: "include" }),
      ]);
      if (meRes.status === 401) {
        router.push("/login");
        return;
      }
      const me = await meRes.json();
      const ct = await ctRes.json();
      setUser(me.user);
      setContractors(ct.contractors || []);
      setProjects(ct.projects || []);
      setPayments(ct.payments || []);
      if (!projectId && ct.projects?.[0]) setProjectId(ct.projects[0].id);
    } catch {
      setError("Failed to load contractors.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const openAdd = () => {
    setEditingId(null);
    setName("");
    setPhone("");
    setCategory("Civil Works");
    setAgreementStatus("SIGNED");
    setTotalContractValue("");
    setFormOpen(true);
  };

  const openEdit = (c: any) => {
    setEditingId(c.id);
    setName(c.name);
    setPhone(c.phone);
    setCategory(c.category || "Civil Works");
    setProjectId(c.projectId || projects[0]?.id || "");
    setAgreementStatus(c.agreementStatus || "SIGNED");
    setTotalContractValue(String(c.totalContractValue || 0));
    setFormOpen(true);
  };

  const saveContractor = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    const res = await fetch("/api/contractors", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({
        action: editingId ? "UPDATE_CONTRACTOR" : "CREATE_CONTRACTOR",
        id: editingId,
        name,
        phone,
        category,
        projectId,
        agreementStatus,
        totalContractValue: Number(totalContractValue) || 0,
      }),
    });
    if (res.ok) {
      setFormOpen(false);
      setToast(editingId ? "Contractor updated." : "Contractor added.");
      await load();
    }
    setSubmitting(false);
  };

  const submitPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!payModal) return;
    setSubmitting(true);
    const res = await fetch("/api/contractors", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({
        action: payModal.mode === "REQUEST" ? "PAYMENT_REQUEST" : "INITIATE_PAYMENT",
        isInitialPayment: payModal.mode === "INITIAL",
        contractorId: payModal.contractor.id,
        contractorName: payModal.contractor.name,
        projectId: payModal.contractor.projectId,
        amount: Number(payAmount),
        paymentMethod: paymentMode,
        bankAccountName: sourceAccount,
        remarks: payRemarks,
      }),
    });
    if (res.ok) {
      setPayModal(null);
      setPayAmount("");
      setPayRemarks("");
      setToast(payModal.mode === "REQUEST" ? "Payment request sent to MD!" : "Contractor payment recorded!");
      await load();
    }
    setSubmitting(false);
  };

  if (loading) return <PageLoading text="Loading Contractors..." />;
  if (error || !user) return <PageError error={error || "Session expired."} onRetry={load} onBackToLogin={() => router.push("/login")} />;

  const isMd1 = user.roleCode === "MD_1";
  const canEdit = isMd1;

  return (
    <AppShell
      user={user}
      title="Contractors"
      backHref={user.roleDef.defaultRoute}
      hangingAction={canEdit ? { label: "Add Contractor", onClick: openAdd } : undefined}
    >
      {toast && (
        <div className="mb-3 p-3 rounded-xl bg-emerald-600 text-white text-xs font-bold flex items-center justify-between">
          <span>{toast}</span>
          <button type="button" onClick={() => setToast("")} className="underline ml-2 cursor-pointer">OK</button>
        </div>
      )}

      <div className="flex items-center justify-between mb-3">
        <div>
          <h2 className="text-lg font-extrabold text-[#08245B]">Contractors</h2>
          <p className="text-xs text-slate-500">Agreements • Work Orders • Payment History</p>
        </div>
        {canEdit && (
          <button
            type="button"
            onClick={openAdd}
            className="px-3.5 py-2 rounded-full bg-[#0755AD] text-white text-xs font-bold flex items-center gap-1 cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Add Contractor
          </button>
        )}
      </div>

      <div className="space-y-3 mb-6">
        {contractors.map((c) => {
          const proj = projects.find((p) => p.id === c.projectId);
          return (
            <div key={c.id} className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-xs font-bold text-[#0755AD]">{c.code} • {c.category}</div>
                  <div className="font-extrabold text-[#08245B] text-base">{c.name}</div>
                  <div className="text-xs text-slate-500 flex items-center gap-2 mt-0.5">
                    <span className="flex items-center gap-1"><Phone className="w-3 h-3" /> {c.phone}</span>
                    <span>•</span>
                    <span>{proj?.name || "All Sites"}</span>
                  </div>
                </div>
                <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${getStatusBadgeClass(c.agreementStatus)}`}>
                  MOU: {humanizeStatus(c.agreementStatus)}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2 text-xs bg-slate-50 p-2.5 rounded-xl">
                <div>
                  <div className="text-slate-500">Contract Value</div>
                  <div className="font-extrabold text-[#08245B]">{formatINR(c.totalContractValue)}</div>
                </div>
                <div>
                  <div className="text-slate-500">Paid</div>
                  <div className="font-extrabold text-emerald-700">{formatINR(c.paidAmount)}</div>
                </div>
                <div>
                  <div className="text-slate-500">Outstanding</div>
                  <div className="font-extrabold text-rose-700">{formatINR(c.outstandingBalance)}</div>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setSelectedContractor(c)}
                  className="px-3 py-1.5 rounded-xl border border-[#0755AD]/40 text-[#0755AD] text-xs font-bold cursor-pointer flex items-center gap-1"
                >
                  <FileCheck className="w-3.5 h-3.5" /> View Agreement
                </button>
                {canEdit && (
                  <>
                    <button
                      type="button"
                      onClick={() => openEdit(c)}
                      className="px-3 py-1.5 rounded-xl border border-slate-300 text-slate-700 text-xs font-bold cursor-pointer flex items-center gap-1"
                    >
                      <Edit3 className="w-3.5 h-3.5" /> Edit Contractor
                    </button>
                    <button
                      type="button"
                      onClick={() => setPayModal({ contractor: c, mode: "INITIATE" })}
                      className="px-3 py-1.5 rounded-xl bg-[#0755AD] text-white text-xs font-bold cursor-pointer flex items-center gap-1"
                    >
                      <IndianRupee className="w-3.5 h-3.5" /> Initiate Payment
                    </button>
                  </>
                )}
                {user.roleCode !== "MD_2" && !canEdit && (
                  <button
                    type="button"
                    onClick={() => setPayModal({ contractor: c, mode: "REQUEST" })}
                    className="px-3 py-1.5 rounded-xl bg-[#0755AD] text-white text-xs font-bold cursor-pointer"
                  >
                    Create Payment Request
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Payment History */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
        <h3 className="font-extrabold text-[#08245B] text-sm mb-2.5 flex items-center gap-2">
          <Users className="w-4 h-4 text-[#0755AD]" /> Payment History ({payments.length})
        </h3>
        {payments.length === 0 ? (
          <p className="text-xs text-slate-500">No contractor payments recorded yet.</p>
        ) : (
          <div className="space-y-2">
            {payments.map((p) => (
              <div key={p.id} className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 text-xs">
                <div>
                  <div className="font-bold text-[#08245B]">{p.partyName} • {p.refNo}</div>
                  <div className="text-slate-500">{p.date} • {p.project?.name || "Site"}</div>
                </div>
                <div className="text-right">
                  <div className="font-extrabold text-[#08245B]">{formatINR(p.amount)}</div>
                  <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold border ${getStatusBadgeClass(p.status)}`}>
                    {humanizeStatus(p.status)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add / Edit Contractor Modal */}
      {formOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <form onSubmit={saveContractor} className="bg-white rounded-2xl max-w-md w-full p-5 shadow-2xl space-y-3">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <h3 className="font-extrabold text-[#08245B] text-base">{editingId ? "Edit Contractor" : "Add Contractor"}</h3>
              <button type="button" onClick={() => setFormOpen(false)} className="cursor-pointer"><X className="w-5 h-5 text-slate-500" /></button>
            </div>
            <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Contractor Name *" className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm" />
            <input required value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Phone Number *" className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm" />
            <div className="grid grid-cols-2 gap-2">
              <select value={category} onChange={(e) => setCategory(e.target.value)} className="px-3 py-2.5 rounded-xl border border-slate-300 text-sm bg-white">
                <option>Civil Works</option>
                <option>Electrical Works</option>
                <option>Plumbing Works</option>
                <option>Carpentry &amp; Interiors</option>
              </select>
              <select value={agreementStatus} onChange={(e) => setAgreementStatus(e.target.value)} className="px-3 py-2.5 rounded-xl border border-slate-300 text-sm bg-white">
                <option value="SIGNED">Agreement Signed</option>
                <option value="PENDING">Agreement Pending</option>
              </select>
            </div>
            <select value={projectId} onChange={(e) => setProjectId(e.target.value)} className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm bg-white">
              {projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
            <input type="number" value={totalContractValue} onChange={(e) => setTotalContractValue(e.target.value)} placeholder="Total Contract Value (₹)" className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm" />
            <button type="submit" disabled={submitting} className="w-full py-2.5 rounded-xl bg-[#0755AD] text-white text-sm font-bold cursor-pointer">
              {submitting ? "Saving..." : editingId ? "Save Contractor" : "Add Contractor"}
            </button>
          </form>
        </div>
      )}

      {/* View / Review Agreement Modal */}
      {selectedContractor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-5 shadow-2xl space-y-3 text-xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <h3 className="font-extrabold text-[#08245B] text-base">Agreement &amp; Contractor Details</h3>
              <button type="button" onClick={() => setSelectedContractor(null)} className="cursor-pointer"><X className="w-5 h-5 text-slate-500" /></button>
            </div>
            <div><strong>Contractor:</strong> {selectedContractor.name} ({selectedContractor.code})</div>
            <div><strong>Phone:</strong> {selectedContractor.phone}</div>
            <div><strong>Category:</strong> {selectedContractor.category}</div>
            <div><strong>MOU / Agreement Status:</strong> {selectedContractor.agreementStatus}</div>
            <div><strong>Total Contract Value:</strong> {formatINR(selectedContractor.totalContractValue)}</div>
            <div><strong>Paid:</strong> {formatINR(selectedContractor.paidAmount)} • <strong>Outstanding:</strong> {formatINR(selectedContractor.outstandingBalance)}</div>
            <button type="button" onClick={() => setSelectedContractor(null)} className="w-full py-2.5 rounded-xl bg-[#0755AD] text-white font-bold cursor-pointer">Close</button>
          </div>
        </div>
      )}

      {/* Payment Modal */}
      {payModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <form onSubmit={submitPayment} className="bg-white rounded-2xl max-w-md w-full p-5 shadow-2xl space-y-3">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <h3 className="font-extrabold text-[#08245B] text-base">
                {payModal.mode === "INITIAL" ? "Initial Payment" : payModal.mode === "INITIATE" ? "Initiate Payment" : "Create Payment Request"}
              </h3>
              <button type="button" onClick={() => setPayModal(null)} className="cursor-pointer"><X className="w-5 h-5 text-slate-500" /></button>
            </div>
            <div className="text-xs font-bold text-slate-600">{payModal.contractor.name}</div>
            <input required type="number" min="1" value={payAmount} onChange={(e) => setPayAmount(e.target.value)} placeholder="Amount (₹) *" className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm" />
            {payModal.mode === "INITIATE" && (
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">Payment Mode</label>
                  <select value={paymentMode} onChange={(e) => setPaymentMode(e.target.value)} className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm bg-white">
                    <option value="BANK">Online / Bank</option>
                    <option value="CASH">Cash</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">Account</label>
                  <select value={sourceAccount} onChange={(e) => setSourceAccount(e.target.value)} className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm bg-white">
                    <option value="HDFC Bank">HDFC Bank</option>
                    <option value="ICICI Bank">ICICI Bank</option>
                    <option value="Company Cash">Company Cash</option>
                    <option value="MD Cash Holding">MD Cash Holding</option>
                  </select>
                </div>
              </div>
            )}
            <textarea rows={2} value={payRemarks} onChange={(e) => setPayRemarks(e.target.value)} placeholder="Milestone / Remarks" className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm" />
            <button type="submit" disabled={submitting} className="w-full py-2.5 rounded-xl bg-[#0755AD] text-white text-sm font-bold cursor-pointer">
              {submitting ? "Submitting..." : "Submit"}
            </button>
          </form>
        </div>
      )}
    </AppShell>
  );
}
