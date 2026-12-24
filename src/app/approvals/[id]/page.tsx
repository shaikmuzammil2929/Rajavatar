"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Check, X, MessageSquareWarning, Clock } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { formatINR, getStatusBadgeClass, humanizeStatus } from "@/lib/format";
import type { AuthenticatedUser } from "@/lib/auth";

export default function ApprovalDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [user, setUser] = useState<AuthenticatedUser | null>(null);
  const [approval, setApproval] = useState<any>(null);
  const [requester, setRequester] = useState<any>(null);
  const [linkedEntity, setLinkedEntity] = useState<any>(null);
  const [remarks, setRemarks] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const load = async () => {
    const [meRes, appRes] = await Promise.all([
      fetch("/api/auth/me"),
      fetch(`/api/approvals/${id}`),
    ]);
    if (meRes.status === 401) {
      router.push("/login");
      return;
    }
    const me = await meRes.json();
    const app = await appRes.json();
    setUser(me.user);
    setApproval(app.approval);
    setRequester(app.requester || null);
    setLinkedEntity(app.linkedEntity || null);
  };

  useEffect(() => {
    load();
  }, [id]);

  const act = async (action: "APPROVE" | "REJECT" | "REQUEST_MODIFICATION") => {
    setSubmitting(true);
    const res = await fetch(`/api/approvals/${id}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, remarks }),
    });
    if (res.ok) {
      await load();
      setRemarks("");
    }
    setSubmitting(false);
  };

  if (!user || !approval) {
    return (
      <div className="min-h-screen bg-[#EAF6FF] flex items-center justify-center text-[#08245B] font-bold">
        Loading Approval Details...
      </div>
    );
  }

  const history = JSON.parse(approval.historyJson || "[]") as Array<{
    by: string;
    role: string;
    action: string;
    remarks?: string;
    at: string;
  }>;

  const canAct = user.roleCode === "MD_1" && approval.status === "PENDING";

  return (
    <AppShell user={user} title="Approval Details" backHref="/approvals">
      <div className="bg-white rounded-2xl p-4 sm:p-5 shadow-sm border border-slate-100 mb-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="text-xs font-bold text-[#0755AD]">{approval.refNo} • {humanizeStatus(approval.type)}</div>
            <h2 className="text-lg font-extrabold text-[#08245B] mt-0.5">{approval.title}</h2>
            <p className="text-xs text-slate-600 mt-0.5">{approval.subtitle}</p>
          </div>
          <span className={`px-2.5 py-1 rounded-full text-xs font-bold border ${getStatusBadgeClass(approval.status)}`}>
            {humanizeStatus(approval.status)}
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-4 pt-4 border-t border-slate-100 text-xs">
          <div>
            <div className="text-slate-500">Requested By</div>
            <div className="font-bold text-[#08245B] mt-0.5">
              {requester ? `${requester.name} (${requester.designation})` : "Authorized Employee"}
            </div>
          </div>
          <div>
            <div className="text-slate-500">Project / Site</div>
            <div className="font-bold text-[#08245B] mt-0.5">
              {linkedEntity?.project?.name || approval.projectName || "Company Wide"}
            </div>
          </div>
          <div>
            <div className="text-slate-500">Amount</div>
            <div className="font-extrabold text-[#08245B] text-base">
              {approval.amount > 0 ? formatINR(approval.amount) : "N/A"}
            </div>
          </div>
        </div>

        {linkedEntity && (
          <div className="mt-4 pt-4 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs bg-slate-50 p-3 rounded-xl">
            {linkedEntity.materialName && (
              <div><span className="text-slate-500">Material:</span> <strong className="text-[#08245B]">{linkedEntity.materialName} ({linkedEntity.quantity} {linkedEntity.unit})</strong></div>
            )}
            {linkedEntity.vendorName && (
              <div><span className="text-slate-500">Vendor:</span> <strong className="text-[#08245B]">{linkedEntity.vendorName} {linkedEntity.vendorPhone ? `(${linkedEntity.vendorPhone})` : ""}</strong></div>
            )}
            {linkedEntity.vendor?.name && (
              <div><span className="text-slate-500">Vendor:</span> <strong className="text-[#08245B]">{linkedEntity.vendor.name}</strong></div>
            )}
            {linkedEntity.priority && (
              <div><span className="text-slate-500">Priority:</span> <strong className="text-[#08245B]">{linkedEntity.priority}</strong></div>
            )}
            {linkedEntity.requiredDate && (
              <div><span className="text-slate-500">Required Date:</span> <strong className="text-[#08245B]">{linkedEntity.requiredDate}</strong></div>
            )}
            {linkedEntity.partyName && (
              <div><span className="text-slate-500">Party:</span> <strong className="text-[#08245B]">{linkedEntity.partyName}</strong></div>
            )}
            {(linkedEntity.remarks || approval.remarks) && (
              <div className="sm:col-span-2"><span className="text-slate-500">Remarks:</span> <strong className="text-[#08245B]">{linkedEntity.remarks || approval.remarks}</strong></div>
            )}
            {linkedEntity.attachmentUrl && (
              <div className="sm:col-span-2"><span className="text-slate-500">Attachment:</span> <strong className="text-[#0755AD]">{linkedEntity.attachmentUrl}</strong></div>
            )}
          </div>
        )}
      </div>

      {/* History */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 mb-4">
        <h3 className="font-extrabold text-[#08245B] text-sm mb-3 flex items-center gap-2">
          <Clock className="w-4 h-4 text-[#0755AD]" />
          <span>Approval Audit Trail</span>
        </h3>
        {history.length === 0 ? (
          <p className="text-xs text-slate-500">Submitted and awaiting MD review.</p>
        ) : (
          <div className="space-y-2.5">
            {history.map((h, i) => (
              <div key={i} className="p-2.5 rounded-xl bg-slate-50 text-xs">
                <div className="font-bold text-[#08245B]">
                  {h.by} ({h.role}) — {h.action}
                </div>
                {h.remarks && <div className="text-slate-600 mt-0.5">Remarks: {h.remarks}</div>}
              </div>
            ))}
          </div>
        )}
      </div>

      {canAct && (
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 space-y-3">
          <label className="block text-xs font-bold text-slate-700">Remarks / Notes</label>
          <textarea
            value={remarks}
            onChange={(e) => setRemarks(e.target.value)}
            rows={2}
            placeholder="Add approval or modification remarks..."
            className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
          />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <button
              onClick={() => act("REJECT")}
              disabled={submitting}
              className="py-2.5 rounded-xl bg-rose-600 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <X className="w-4 h-4" /> Reject
            </button>
            <button
              onClick={() => act("REQUEST_MODIFICATION")}
              disabled={submitting}
              className="py-2.5 rounded-xl bg-amber-500 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <MessageSquareWarning className="w-4 h-4" /> Request Modification
            </button>
            <button
              onClick={() => act("APPROVE")}
              disabled={submitting}
              className="py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Check className="w-4 h-4" /> Approve
            </button>
          </div>
        </div>
      )}
    </AppShell>
  );
}
