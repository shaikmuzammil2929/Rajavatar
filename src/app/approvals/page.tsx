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
  AlertTriangle,
  Pencil,
  Eye,
  ShoppingCart,
  Wallet,
  FileText,
  HardHat,
  Zap,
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

  // Create Indent Modal (for non-MD)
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

  const handleAction = async (id: string, action: "APPROVE" | "REJECT" | "REQUEST_MODIFICATION") => {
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

  const isMd = user.roleDef.isMd;
  const canAct = user.roleDef.permissions.canApprove && user.roleCode !== "MD_2";

  // MD View matching image copy 30.png
  if (isMd) {
    const pendingList = approvals.filter((a) => a.status === "PENDING");
    const urgentCount = pendingList.filter((a) => a.amount >= 100000).length;
    const overdueCount = Math.max(0, pendingList.length - urgentCount);

    const filteredMd = approvals.filter((a) => {
      const matchSearch =
        !search.trim() ||
        a.refNo.toLowerCase().includes(search.toLowerCase()) ||
        a.title.toLowerCase().includes(search.toLowerCase()) ||
        a.subtitle.toLowerCase().includes(search.toLowerCase()) ||
        (a.projectName || "").toLowerCase().includes(search.toLowerCase());
      if (!matchSearch) return false;
      if (tab === "ALL") return true;
      if (tab === "URGENT") return a.amount >= 100000 && a.status === "PENDING";
      if (tab === "PENDING") return a.status === "PENDING";
      if (tab === "APPROVED") return a.status === "APPROVED";
      return true;
    });

    const getTypeIcon = (type: string) => {
      if (type === "MATERIAL_INDENT") return { Icon: ShoppingCart, cls: "bg-sky-50 text-[#0755AD]", border: "border-l-[#0755AD]" };
      if (type === "PAYMENT_APPROVAL") return { Icon: Wallet, cls: "bg-amber-50 text-[#FF8500]", border: "border-l-[#FF8500]" };
      if (type === "PURCHASE_ORDER") return { Icon: FileText, cls: "bg-purple-50 text-purple-600", border: "border-l-purple-500" };
      return { Icon: HardHat, cls: "bg-emerald-50 text-emerald-600", border: "border-l-emerald-500" };
    };

    return (
      <AppShell user={user} title="Approvals" backHref="/dashboard/md">
        {toast && (
          <div className="mb-3 p-3 rounded-xl bg-[#08245B] text-white text-xs font-semibold flex items-center justify-between">
            <span>{toast}</span>
            <button type="button" onClick={() => setToast("")} className="ml-2 underline cursor-pointer">Dismiss</button>
          </div>
        )}

        {/* Header */}
        <div className="flex items-center gap-2.5 mb-3">
          <div className="w-10 h-10 rounded-xl bg-white shadow-xs border border-slate-100 flex items-center justify-center text-[#0755AD]">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-extrabold text-[#08245B]">Approvals</h2>
            <p className="text-[11px] text-slate-500">
              {canAct ? "Review, approve or reject requests" : "Executive View-Only Mode (MD 2)"}
            </p>
          </div>
        </div>

        {/* 4 Colorful KPI Cards */}
        <div className="grid grid-cols-4 gap-2 mb-3">
          <div className="rounded-2xl bg-gradient-to-br from-[#7C3AED] to-[#6366F1] text-white p-2.5 sm:p-3 shadow-sm">
            <div className="text-lg font-extrabold leading-none">{approvals.length}</div>
            <div className="text-[10px] font-semibold mt-1">Total Requests</div>
          </div>
          <div className="rounded-2xl bg-gradient-to-br from-[#16A34A] to-[#0D9488] text-white p-2.5 sm:p-3 shadow-sm">
            <div className="text-lg font-extrabold leading-none">{urgentCount}</div>
            <div className="text-[10px] font-semibold mt-1">Urgent</div>
          </div>
          <div className="rounded-2xl bg-gradient-to-br from-[#FF8500] to-[#F59E0B] text-white p-2.5 sm:p-3 shadow-sm">
            <div className="text-lg font-extrabold leading-none">{overdueCount}</div>
            <div className="text-[10px] font-semibold mt-1">Pending</div>
          </div>
          <div className="rounded-2xl bg-gradient-to-br from-[#0284C7] to-[#0755AD] text-white p-2.5 sm:p-3 shadow-sm">
            <div className="text-lg font-extrabold leading-none">{approvals.filter((a) => a.status === "APPROVED").length}</div>
            <div className="text-[10px] font-semibold mt-1">Approved</div>
          </div>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 mb-3">
          {[
            { key: "ALL", label: `All (${approvals.length})` },
            { key: "URGENT", label: `Urgent (${urgentCount})` },
            { key: "PENDING", label: `Pending (${pendingList.length})` },
            { key: "APPROVED", label: `Approved (${approvals.filter((a) => a.status === "APPROVED").length})` },
          ].map((t) => (
            <button
              type="button"
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap cursor-pointer ${
                tab === t.key ? "bg-[#0755AD] text-white shadow-sm" : "bg-white text-slate-700 border border-slate-200"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="flex items-center gap-2 bg-white rounded-xl border border-slate-200 px-3.5 py-2.5 mb-4 shadow-xs">
          <Search className="w-4 h-4 text-slate-400 shrink-0" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by request title, project or ref..."
            className="w-full text-xs sm:text-sm focus:outline-none"
          />
        </div>

        {/* Approval Cards */}
        <div className="space-y-3">
          {filteredMd.map((a) => {
            const { Icon, cls, border } = getTypeIcon(a.type);
            const isUrgent = a.amount >= 100000;
            return (
              <div key={a.id} className={`bg-white rounded-2xl p-3.5 shadow-sm border border-slate-100 border-l-4 ${border}`}>
                <div className="flex items-start justify-between gap-2.5">
                  <div className="flex items-start gap-3 min-w-0">
                    <div className={`w-10 h-10 rounded-xl ${cls} flex items-center justify-center shrink-0`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-extrabold text-[#08245B] text-sm truncate">{a.title}</h3>
                      <div className="text-[11px] font-bold text-[#0755AD]">{a.refNo} • {a.projectName || "General"}</div>
                      <div className="text-[11px] text-slate-500 truncate mt-0.5">{a.subtitle}</div>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${isUrgent ? "bg-rose-50 text-rose-600" : "bg-sky-50 text-[#0755AD]"}`}>
                      {isUrgent && <Zap className="w-3 h-3" />}
                      {humanizeStatus(a.status)}
                    </span>
                    <div className="text-sm font-extrabold text-[#08245B] mt-1">
                      {a.amount > 0 ? formatINR(a.amount) : "—"}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 mt-3 pt-2.5 border-t border-slate-100">
                  {canAct && a.status === "PENDING" && (
                    <>
                      <button
                        type="button"
                        disabled={actingId === a.id}
                        onClick={() => handleAction(a.id, "APPROVE")}
                        className="px-3 py-1.5 rounded-full border border-emerald-500 text-emerald-700 hover:bg-emerald-600 hover:text-white text-[11px] font-bold flex items-center gap-1 cursor-pointer transition"
                      >
                        <Check className="w-3.5 h-3.5" /> Approve
                      </button>
                      <button
                        type="button"
                        disabled={actingId === a.id}
                        onClick={() => handleAction(a.id, "REJECT")}
                        className="px-3 py-1.5 rounded-full border border-rose-400 text-rose-600 hover:bg-rose-600 hover:text-white text-[11px] font-bold flex items-center gap-1 cursor-pointer transition"
                      >
                        <X className="w-3.5 h-3.5" /> Reject
                      </button>
                      <button
                        type="button"
                        disabled={actingId === a.id}
                        onClick={() => handleAction(a.id, "REQUEST_MODIFICATION")}
                        className="px-3 py-1.5 rounded-full border border-[#0755AD] text-[#0755AD] hover:bg-[#0755AD] hover:text-white text-[11px] font-bold flex items-center gap-1 cursor-pointer transition"
                      >
                        <Pencil className="w-3.5 h-3.5" /> Modify
                      </button>
                    </>
                  )}
                  <Link
                    href={`/approvals/${a.id}`}
                    className="ml-auto px-3 py-1.5 rounded-full bg-slate-100 hover:bg-slate-200 text-[#08245B] text-[11px] font-bold flex items-center gap-1"
                  >
                    <Eye className="w-3.5 h-3.5" /> View Details
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </AppShell>
    );
  }

  // Non-MD / Delivery Executive View matching image copy 23.png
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

  return (
    <AppShell user={user} title="Approvals">
      {toast && (
        <div className="mb-3 p-3 rounded-xl bg-[#08245B] text-white text-xs font-semibold flex items-center justify-between">
          <span>{toast}</span>
          <button type="button" onClick={() => setToast("")} className="ml-2 underline cursor-pointer">
            Dismiss
          </button>
        </div>
      )}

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

      <div className="flex items-center gap-2 overflow-x-auto pb-2 mb-3">
        <button type="button" onClick={() => setTab("ALL")} className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap cursor-pointer ${tab === "ALL" ? "bg-[#0755AD] text-white shadow-sm" : "bg-white text-slate-700 border border-slate-200"}`}>
          All
        </button>
        <button type="button" onClick={() => setTab("APPROVED")} className={`px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap flex items-center gap-1 cursor-pointer ${tab === "APPROVED" ? "bg-emerald-600 text-white" : "bg-white text-slate-700 border border-slate-200"}`}>
          <CheckCircle2 className={`w-3.5 h-3.5 ${tab === "APPROVED" ? "text-white" : "text-emerald-600"}`} /> Approved
        </button>
        <button type="button" onClick={() => setTab("REJECTED")} className={`px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap flex items-center gap-1 cursor-pointer ${tab === "REJECTED" ? "bg-rose-600 text-white" : "bg-white text-slate-700 border border-slate-200"}`}>
          <XCircle className={`w-3.5 h-3.5 ${tab === "REJECTED" ? "text-white" : "text-rose-600"}`} /> Rejected
        </button>
        <button type="button" onClick={() => setTab("PENDING")} className={`px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap flex items-center gap-1 cursor-pointer ${tab === "PENDING" ? "bg-amber-500 text-white" : "bg-white text-slate-700 border border-slate-200"}`}>
          <Clock className={`w-3.5 h-3.5 ${tab === "PENDING" ? "text-white" : "text-amber-500"}`} /> Under Review
        </button>
      </div>

      <div className="space-y-3 pb-16">
        {filtered.map((a) => {
          const borderAccent =
            a.status === "APPROVED" ? "border-l-emerald-500" : a.status === "REJECTED" ? "border-l-rose-500" : "border-l-amber-400";
          const statusPill =
            a.status === "APPROVED"
              ? { label: "Approved", cls: "bg-emerald-50 text-emerald-700 border-emerald-200", Icon: CheckCircle2 }
              : a.status === "REJECTED"
              ? { label: "Rejected", cls: "bg-rose-50 text-rose-700 border-rose-200", Icon: XCircle }
              : { label: "Under Review", cls: "bg-amber-50 text-amber-700 border-amber-200", Icon: Clock };
          const StatusIcon = statusPill.Icon;

          return (
            <div key={a.id} className={`bg-white rounded-2xl p-3.5 shadow-sm border border-slate-100 border-l-4 ${borderAccent}`}>
              <Link href={`/approvals/${a.id}`} className="flex items-center justify-between gap-3">
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2.5 py-0.5 rounded-md bg-sky-50 text-[#0755AD] text-[11px] font-extrabold">{a.refNo}</span>
                    <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border flex items-center gap-1 ${statusPill.cls}`}>
                      <StatusIcon className="w-3 h-3" /> {statusPill.label}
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
            </div>
          );
        })}
      </div>

      <button
        type="button"
        onClick={() => setIndentOpen(true)}
        className="fixed bottom-20 right-4 lg:bottom-8 lg:right-8 z-30 px-4 py-3 rounded-full bg-[#0755AD] hover:bg-[#08245B] text-white text-xs sm:text-sm font-bold shadow-xl flex items-center gap-1.5 active:scale-95 transition cursor-pointer"
      >
        <Plus className="w-4 h-4" />
        <span>Create Indent</span>
      </button>

      {indentOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
          <div className="w-full max-w-md bg-white rounded-3xl p-5 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-extrabold text-[#08245B]">Create Material Indent</h3>
              <button type="button" onClick={() => setIndentOpen(false)}><X className="w-5 h-5 text-slate-400" /></button>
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
