"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Search,
  SlidersHorizontal,
  CheckCircle2,
  XCircle,
  Clock,
  Building2,
  Calendar,
  ChevronRight,
  Plus,
  Check,
  X,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { formatINR, humanizeStatus } from "@/lib/format";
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
  const [projects, setProjects] = useState<any[]>([]);
  const [tab, setTab] = useState("ALL");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actingId, setActingId] = useState<string | null>(null);
  const [toast, setToast] = useState("");

  // Create Indent Modal
  const [indentOpen, setIndentOpen] = useState(false);
  const [projectId, setProjectId] = useState("");
  const [materialName, setMaterialName] = useState("");
  const [quantity, setQuantity] = useState("100");
  const [unit, setUnit] = useState("Bags");
  const [estimatedAmount, setEstimatedAmount] = useState("38000");

  const loadData = async () => {
    setLoading(true);
    setError("");
    const goLogin = () => router.push("/login");
    const [meRes, appRes, prjRes] = await Promise.all([
      safeFetchJson<{ user: AuthenticatedUser }>("/api/auth/me", goLogin),
      safeFetchJson<{ approvals: ApprovalItem[] }>("/api/approvals?status=ALL", goLogin),
      safeFetchJson<{ projects: any[] }>("/api/projects", goLogin),
    ]);
    if (meRes.error || appRes.error) {
      setError(meRes.error || appRes.error || "Failed to load approvals.");
      setLoading(false);
      return;
    }
    if (meRes.data) setUser(meRes.data.user);
    if (appRes.data) setApprovals(appRes.data.approvals || []);
    if (prjRes.data?.projects) {
      setProjects(prjRes.data.projects);
      if (!projectId && prjRes.data.projects[0]) setProjectId(prjRes.data.projects[0].id);
    }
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
      credentials: "include",
      body: JSON.stringify({ action }),
    });
    const d = await res.json();
    if (res.ok) {
      setToast(
        d.approval.status === "PENDING"
          ? `Approved by ${user?.roleDef.name}. Awaits second MD signature.`
          : `${d.approval.refNo} marked as ${humanizeStatus(d.approval.status)}.`
      );
      await loadData();
    } else {
      setToast(d.error || "Action failed");
    }
    setActingId(null);
  };

  const handleCreateIndent = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/procurement", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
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
      setIndentOpen(false);
      setMaterialName("");
      setToast("Material Indent created and sent for MD Approval!");
      await loadData();
    }
  };

  if (loading) return <PageLoading text="Loading Approvals..." />;
  if (error || !user) {
    return (
      <PageError
        error={error || "Session expired."}
        onRetry={loadData}
        onBackToLogin={() => router.push("/login")}
      />
    );
  }

  const filtered = approvals.filter((a) => {
    const matchTab = tab === "ALL" || a.status === tab;
    const matchSearch =
      !search.trim() ||
      a.refNo.toLowerCase().includes(search.toLowerCase()) ||
      a.title.toLowerCase().includes(search.toLowerCase()) ||
      a.subtitle.toLowerCase().includes(search.toLowerCase()) ||
      (a.projectName || "").toLowerCase().includes(search.toLowerCase());
    return matchTab && matchSearch;
  });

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

      {/* Search Bar matching image copy 23.png */}
      <div className="flex items-center gap-2 mb-3">
        <div className="flex-1 flex items-center gap-2 bg-white rounded-xl border border-slate-200 px-3 py-2.5 shadow-xs">
          <Search className="w-4 h-4 text-slate-400 shrink-0" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search Indent (ID, Material, Project)..."
            className="w-full text-xs sm:text-sm focus:outline-none"
          />
        </div>
        <button
          type="button"
          onClick={() => setTab("ALL")}
          className="p-2.5 rounded-xl bg-white border border-slate-200 text-[#08245B] shadow-xs cursor-pointer"
        >
          <SlidersHorizontal className="w-4 h-4" />
        </button>
      </div>

      {/* Filter Pills: All, Approved, Rejected, Under Review */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 mb-3">
        <button
          onClick={() => setTab("ALL")}
          className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap cursor-pointer ${
            tab === "ALL" ? "bg-[#0755AD] text-white shadow-sm" : "bg-white text-slate-700 border border-slate-200"
          }`}
        >
          All
        </button>
        <button
          onClick={() => setTab("APPROVED")}
          className={`px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap flex items-center gap-1 cursor-pointer ${
            tab === "APPROVED" ? "bg-emerald-600 text-white" : "bg-white text-slate-700 border border-slate-200"
          }`}
        >
          <CheckCircle2 className={`w-3.5 h-3.5 ${tab === "APPROVED" ? "text-white" : "text-emerald-600"}`} /> Approved
        </button>
        <button
          onClick={() => setTab("REJECTED")}
          className={`px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap flex items-center gap-1 cursor-pointer ${
            tab === "REJECTED" ? "bg-rose-600 text-white" : "bg-white text-slate-700 border border-slate-200"
          }`}
        >
          <XCircle className={`w-3.5 h-3.5 ${tab === "REJECTED" ? "text-white" : "text-rose-600"}`} /> Rejected
        </button>
        <button
          onClick={() => setTab("PENDING")}
          className={`px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap flex items-center gap-1 cursor-pointer ${
            tab === "PENDING" ? "bg-amber-500 text-white" : "bg-white text-slate-700 border border-slate-200"
          }`}
        >
          <Clock className={`w-3.5 h-3.5 ${tab === "PENDING" ? "text-white" : "text-amber-500"}`} /> Under Review
        </button>
      </div>

      {/* Approval / Indent Cards matching image copy 23.png */}
      <div className="space-y-3 pb-16">
        {filtered.map((a) => {
          const borderAccent =
            a.status === "APPROVED"
              ? "border-l-emerald-500"
              : a.status === "REJECTED"
              ? "border-l-rose-500"
              : "border-l-amber-400";

          const statusPill =
            a.status === "APPROVED"
              ? { label: "Approved", cls: "bg-emerald-50 text-emerald-700 border-emerald-200", Icon: CheckCircle2 }
              : a.status === "REJECTED"
              ? { label: "Rejected", cls: "bg-rose-50 text-rose-700 border-rose-200", Icon: XCircle }
              : { label: "Under Review", cls: "bg-amber-50 text-amber-700 border-amber-200", Icon: Clock };

          const StatusIcon = statusPill.Icon;

          return (
            <div
              key={a.id}
              className={`bg-white rounded-2xl p-3.5 shadow-sm border border-slate-100 border-l-4 ${borderAccent}`}
            >
              <Link href={`/approvals/${a.id}`} className="flex items-center justify-between gap-3">
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2.5 py-0.5 rounded-md bg-sky-50 text-[#0755AD] text-[11px] font-extrabold">
                      {a.refNo}
                    </span>
                    <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border flex items-center gap-1 ${statusPill.cls}`}>
                      <StatusIcon className="w-3 h-3" />
                      {statusPill.label}
                    </span>
                  </div>

                  <h3 className="font-extrabold text-[#08245B] text-sm truncate pt-0.5">
                    {a.title} {a.amount > 0 ? `• ${formatINR(a.amount)}` : ""}
                  </h3>

                  <div className="flex items-center gap-1.5 text-xs text-slate-600">
                    <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="truncate">Project: {a.projectName || a.subtitle}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-slate-500">
                    <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span>Requested: {new Date(a.createdAt).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })}</span>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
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
            No approvals match your current filter.
          </div>
        )}
      </div>

      {/* Floating + Create Indent Button matching image copy 23.png */}
      <button
        type="button"
        onClick={() => setIndentOpen(true)}
        className="fixed bottom-20 right-4 lg:bottom-8 lg:right-8 z-30 px-4 py-3 rounded-full bg-[#0755AD] hover:bg-[#08245B] text-white text-xs sm:text-sm font-bold shadow-xl flex items-center gap-1.5 active:scale-95 transition cursor-pointer"
      >
        <Plus className="w-4 h-4" />
        <span>Create Indent</span>
      </button>

      {/* Create Indent Modal */}
      {indentOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
          <div className="w-full max-w-md bg-white rounded-3xl p-5 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-extrabold text-[#08245B]">Create Material Indent</h3>
              <button onClick={() => setIndentOpen(false)}><X className="w-5 h-5 text-slate-400" /></button>
            </div>
            <form onSubmit={handleCreateIndent} className="space-y-3">
              <select value={projectId} onChange={(e) => setProjectId(e.target.value)} className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm">
                {projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
              <input required value={materialName} onChange={(e) => setMaterialName(e.target.value)} placeholder="Material (e.g., Cement - 200 Bags)" className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm" />
              <div className="grid grid-cols-2 gap-2">
                <input type="number" value={quantity} onChange={(e) => setQuantity(e.target.value)} placeholder="Qty" className="px-3 py-2.5 rounded-xl border border-slate-300 text-sm" />
                <input value={unit} onChange={(e) => setUnit(e.target.value)} placeholder="Unit" className="px-3 py-2.5 rounded-xl border border-slate-300 text-sm" />
              </div>
              <input type="number" value={estimatedAmount} onChange={(e) => setEstimatedAmount(e.target.value)} placeholder="Est. Amount (₹)" className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm" />
              <button type="submit" className="w-full py-3 rounded-full bg-[#0755AD] text-white font-bold text-sm cursor-pointer">
                Submit Indent
              </button>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
}
