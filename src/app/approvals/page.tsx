"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  FileText,
  ShoppingCart,
  Store,
  CalendarOff,
  IndianRupee,
  Check,
  X,
  ChevronRight,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { formatINR, getStatusBadgeClass, humanizeStatus } from "@/lib/format";
import { safeFetchJson } from "@/lib/clientFetch";
import { PageLoading, PageError } from "@/components/PageState";
import type { AuthenticatedUser } from "@/lib/auth";

interface ApprovalItem {
  id: string;
  refNo: string;
  type: string;
  title: string;
  subtitle: string;
  projectName: string | null;
  amount: number;
  policy: string;
  md1Status: string;
  md2Status: string;
  status: string;
  createdAt: string;
}

export default function ApprovalsPage() {
  const router = useRouter();
  const [user, setUser] = useState<AuthenticatedUser | null>(null);
  const [approvals, setApprovals] = useState<ApprovalItem[]>([]);
  const [tab, setTab] = useState("PENDING");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actingId, setActingId] = useState<string | null>(null);
  const [toast, setToast] = useState("");

  const loadData = async () => {
    setLoading(true);
    setError("");
    const goLogin = () => router.push("/login");
    const [meRes, appRes] = await Promise.all([
      safeFetchJson<{ user: AuthenticatedUser }>("/api/auth/me", goLogin),
      safeFetchJson<{ approvals: ApprovalItem[] }>("/api/approvals?status=ALL", goLogin),
    ]);
    if (meRes.error || appRes.error) {
      setError(meRes.error || appRes.error || "Failed to load approvals.");
      setLoading(false);
      return;
    }
    if (meRes.data) setUser(meRes.data.user);
    if (appRes.data) setApprovals(appRes.data.approvals || []);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleAction = async (id: string, action: "APPROVE" | "REJECT") => {
    setActingId(id);
    const res = await fetch(`/api/approvals/${id}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action }),
    });
    const d = await res.json();
    if (res.ok) {
      setToast(
        d.approval.status === "PENDING"
          ? `Approved by ${user?.roleDef.name}. Awaits second MD signature (Dual-MD Policy).`
          : `${d.approval.refNo} marked as ${humanizeStatus(d.approval.status)}.`
      );
      await loadData();
    } else {
      setToast(d.error || "Action failed");
    }
    setActingId(null);
  };

  if (loading) return <PageLoading text="Loading Approval Centre..." />;
  if (error || !user) {
    return (
      <PageError
        error={error || "Session expired."}
        onRetry={loadData}
        onBackToLogin={() => router.push("/login")}
      />
    );
  }

  const filtered = approvals.filter((a) => a.status === tab);
  const pendingCount = approvals.filter((a) => a.status === "PENDING").length;

  const getIcon = (type: string) => {
    if (type === "MATERIAL_INDENT") return { Icon: FileText, bg: "bg-amber-50 text-amber-600" };
    if (type === "PURCHASE_ORDER") return { Icon: ShoppingCart, bg: "bg-sky-50 text-[#0755AD]" };
    if (type === "VENDOR_APPROVAL") return { Icon: Store, bg: "bg-emerald-50 text-emerald-600" };
    if (type === "LEAVE_REQUEST") return { Icon: CalendarOff, bg: "bg-purple-50 text-purple-600" };
    return { Icon: IndianRupee, bg: "bg-rose-50 text-rose-600" };
  };

  const canAct = user.roleDef.isMd || user.roleDef.permissions.canApprove;

  return (
    <AppShell user={user} title="Approvals">
      {toast && (
        <div className="mb-3 p-3 rounded-xl bg-[#08245B] text-white text-xs font-semibold flex items-center justify-between">
          <span>{toast}</span>
          <button onClick={() => setToast("")} className="ml-2 underline cursor-pointer">
            Dismiss
          </button>
        </div>
      )}

      {/* Tabs matching reference */}
      <div className="grid grid-cols-3 gap-2 bg-white p-1.5 rounded-2xl shadow-xs border border-slate-100 mb-4">
        {[
          { key: "PENDING", label: `Pending (${pendingCount})` },
          { key: "APPROVED", label: "Approved" },
          { key: "REJECTED", label: "Rejected" },
        ].map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
              tab === t.key ? "bg-[#0755AD] text-white shadow" : "text-slate-600 hover:bg-slate-50"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Approval Cards */}
      <div className="space-y-3">
        {filtered.map((a) => {
          const { Icon, bg } = getIcon(a.type);
          return (
            <div
              key={a.id}
              className="bg-white rounded-2xl p-3.5 shadow-sm border border-slate-100 hover:border-[#0755AD]/50 transition"
            >
              <Link href={`/approvals/${a.id}`} className="flex items-start gap-3">
                <div className={`w-10 h-10 rounded-xl ${bg} flex items-center justify-center shrink-0`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-extrabold text-[#08245B] text-sm truncate">{a.title}</h3>
                    <span className="text-sm font-extrabold text-[#08245B] shrink-0">
                      {a.amount > 0 ? formatINR(a.amount) : ""}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 truncate mt-0.5">{a.subtitle}</p>
                  <div className="flex items-center gap-2 mt-1.5">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${getStatusBadgeClass(a.status)}`}>
                      {humanizeStatus(a.status)}
                    </span>
                    <span className="text-[10px] font-semibold text-slate-500">
                      Policy: {a.policy === "DUAL_MD" ? "Dual MD" : "Single MD"}
                    </span>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400 shrink-0 mt-1" />
              </Link>

              {canAct && a.status === "PENDING" && (
                <div className="grid grid-cols-2 gap-2.5 mt-3 pt-3 border-t border-slate-100">
                  <button
                    onClick={() => handleAction(a.id, "REJECT")}
                    disabled={actingId === a.id}
                    className="py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                    <span>Reject</span>
                  </button>
                  <button
                    onClick={() => handleAction(a.id, "APPROVE")}
                    disabled={actingId === a.id}
                    className="py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Check className="w-4 h-4" />
                    <span>Approve</span>
                  </button>
                </div>
              )}
            </div>
          );
        })}

        {filtered.length === 0 && (
          <div className="bg-white rounded-2xl p-8 text-center text-slate-500 text-sm">
            No {humanizeStatus(tab).toLowerCase()} approvals found.
          </div>
        )}
      </div>
    </AppShell>
  );
}
