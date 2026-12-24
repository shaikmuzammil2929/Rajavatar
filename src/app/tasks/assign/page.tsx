"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Plus,
  Search,
  CheckCircle2,
  Clock,
  AlertTriangle,
  RefreshCw,
  ShoppingCart,
  Landmark,
  HardHat,
  FileText,
  Building2,
  User,
  Calendar,
  MessageSquare,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { getStatusBadgeClass, humanizeStatus } from "@/lib/format";
import { safeFetchJson } from "@/lib/clientFetch";
import { PageLoading, PageError } from "@/components/PageState";
import type { AuthenticatedUser } from "@/lib/auth";

export default function AssignTasksPage() {
  const router = useRouter();
  const [user, setUser] = useState<AuthenticatedUser | null>(null);
  const [tasks, setTasks] = useState<any[]>([]);
  const [tab, setTab] = useState("ALL");
  const [cat, setCat] = useState("ALL");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = async () => {
    setLoading(true);
    setError("");
    const goLogin = () => router.push("/login");
    const [meRes, taskRes] = await Promise.all([
      safeFetchJson<{ user: AuthenticatedUser }>("/api/auth/me", goLogin),
      safeFetchJson<{ tasks: any[] }>("/api/tasks", goLogin),
    ]);
    if (meRes.error || taskRes.error) {
      setError(meRes.error || taskRes.error || "Failed to load assigned tasks.");
      setLoading(false);
      return;
    }
    if (meRes.data) setUser(meRes.data.user);
    if (taskRes.data) setTasks(taskRes.data.tasks || []);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  if (loading) return <PageLoading text="Loading Assign Tasks..." />;
  if (error || !user) {
    return <PageError error={error || "Session expired."} onRetry={load} onBackToLogin={() => router.push("/login")} />;
  }

  const inProgress = tasks.filter((t) => t.status === "PROCESSING" || t.status === "IN_PROGRESS").length;
  const completed = tasks.filter((t) => t.status === "COMPLETED").length;
  const pendingCount = tasks.filter((t) => t.status === "PENDING").length;
  const canAssign = user.roleCode !== "MD_2";

  const [viewingTask, setViewingTask] = useState<any | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editStatus, setEditStatus] = useState("PENDING");
  const [editPriority, setEditPriority] = useState("MEDIUM");
  const [editDueDate, setEditDueDate] = useState("");
  const [savingEdit, setSavingEdit] = useState(false);

  const openViewTask = (t: any) => {
    setViewingTask(t);
    setEditTitle(t.title);
    setEditStatus(t.status);
    setEditPriority(t.priority || "MEDIUM");
    setEditDueDate(t.dueDate || "");
  };

  const handleSaveTaskEdit = async () => {
    if (!viewingTask) return;
    setSavingEdit(true);
    const res = await fetch("/api/tasks", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({
        id: viewingTask.id,
        title: editTitle,
        status: editStatus,
        priority: editPriority,
        dueDate: editDueDate,
      }),
    });
    if (res.ok) {
      await load();
      setViewingTask(null);
    }
    setSavingEdit(false);
  };

  const isOverdue = (t: any) => {
    if (t.status === "COMPLETED") return false;
    const d = (t.dueDate || "").toLowerCase();
    return d.includes("overdue") || d.includes("yesterday");
  };

  const filtered = tasks.filter((t) => {
    const matchSearch =
      !search.trim() ||
      t.title.toLowerCase().includes(search.toLowerCase()) ||
      (t.project?.name || "").toLowerCase().includes(search.toLowerCase()) ||
      (t.assignedTo?.name || "").toLowerCase().includes(search.toLowerCase());
    if (!matchSearch) return false;
    if (tab === "TODAY") return (t.dueDate || "").toLowerCase().includes("today");
    if (tab === "URGENT") return t.priority === "HIGH" || t.priority === "URGENT";
    if (tab === "OVERDUE") return isOverdue(t) || t.status === "PENDING";
    if (tab === "DONE") return t.status === "COMPLETED";
    if (cat !== "ALL") return (t.category || t.description || "").toLowerCase().includes(cat.toLowerCase());
    return true;
  });

  return (
    <AppShell
      user={user}
      title="Add Task"
      backHref="/dashboard/md"
      hangingAction={canAssign ? { label: "Add New Task", href: "/tasks/assign/new" } : undefined}
    >
      {/* Header Strip */}
      <div className="flex items-center justify-between gap-2 mb-3">
        <div>
          <h2 className="text-lg font-extrabold text-[#08245B]">Add Task</h2>
          <p className="text-[11px] text-slate-500">Create • Assign • View • Update Status</p>
        </div>
        {canAssign && (
          <Link
            href="/tasks/assign/new"
            className="px-3.5 py-2 rounded-full bg-gradient-to-r from-[#FF9500] to-[#FF6B00] text-white text-xs font-bold shadow-md flex items-center gap-1 shrink-0"
          >
            <Plus className="w-4 h-4" /> Add New Task
          </Link>
        )}
      </div>

      {/* 4 Colorful KPI Cards */}
      <div className="grid grid-cols-4 gap-2 mb-3">
        <div className="rounded-2xl bg-gradient-to-br from-[#0284C7] to-[#0755AD] text-white p-2.5 sm:p-3 shadow-sm">
          <div className="text-lg font-extrabold leading-none">{tasks.length}</div>
          <div className="text-[10px] font-semibold mt-1">Total Tasks</div>
        </div>
        <div className="rounded-2xl bg-gradient-to-br from-[#16A34A] to-[#0D9488] text-white p-2.5 sm:p-3 shadow-sm">
          <div className="text-lg font-extrabold leading-none">{inProgress}</div>
          <div className="text-[10px] font-semibold mt-1">Processing</div>
        </div>
        <div className="rounded-2xl bg-gradient-to-br from-[#7C3AED] to-[#6366F1] text-white p-2.5 sm:p-3 shadow-sm">
          <div className="text-lg font-extrabold leading-none">{completed}</div>
          <div className="text-[10px] font-semibold mt-1">Completed</div>
        </div>
        <div className="rounded-2xl bg-gradient-to-br from-[#FF8500] to-[#F59E0B] text-white p-2.5 sm:p-3 shadow-sm">
          <div className="text-lg font-extrabold leading-none">{pendingCount}</div>
          <div className="text-[10px] font-semibold mt-1">Pending</div>
        </div>
      </div>

      {/* Task Filters: All, Today, Urgent, Overdue, Done */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 mb-2">
        {[
          { key: "ALL", label: "All" },
          { key: "TODAY", label: "Today" },
          { key: "URGENT", label: "Urgent" },
          { key: "OVERDUE", label: "Overdue" },
          { key: "DONE", label: "Done" },
        ].map((m) => (
          <button
            type="button"
            key={m.key}
            onClick={() => setTab(m.key)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap cursor-pointer ${
              tab === m.key ? "bg-[#0755AD] text-white shadow-sm" : "bg-white text-[#08245B] border border-slate-200"
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>

      {/* Search */}
      <div className="flex items-center gap-2 bg-white rounded-xl border border-slate-200 px-3.5 py-2.5 mb-3 shadow-xs">
        <Search className="w-4 h-4 text-slate-400 shrink-0" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by task title, category, project or employee"
          className="w-full text-xs sm:text-sm focus:outline-none"
        />
      </div>

      {/* Category Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 mb-3">
        {[
          { key: "ALL", label: `All (${tasks.length})` },
          { key: "Material Procurement", label: "Material Procurement" },
          { key: "Material Supplier", label: "Material Supplier" },
          { key: "Electrical Supplier", label: "Electrical Supplier" },
          { key: "Civil Contractor", label: "Civil Contractor" },
          { key: "Stationery", label: "Stationery" },
          { key: "Transport", label: "Transport" },
        ].map((c) => (
          <button
            type="button"
            key={c.key}
            onClick={() => setCat(c.key)}
            className={`px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap cursor-pointer ${
              cat === c.key ? "bg-[#0755AD] text-white" : "bg-white text-slate-700 border border-slate-200"
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      {/* Task Cards */}
      <div className="space-y-3">
        {filtered.map((t) => {
          const borderAccent =
            t.status === "COMPLETED" ? "border-l-emerald-500" : t.status === "PROCESSING" || t.status === "IN_PROGRESS" ? "border-l-[#0755AD]" : "border-l-[#FF8500]";
          const statusLabel = t.status === "IN_PROGRESS" || t.status === "PROCESSING" ? "Processing" : humanizeStatus(t.status);
          return (
            <div key={t.id} className={`bg-white rounded-2xl p-3.5 shadow-sm border border-slate-100 border-l-4 ${borderAccent}`}>
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-sky-50 text-[#0755AD] flex items-center justify-center shrink-0">
                    {t.title.toLowerCase().includes("bank") ? <Landmark className="w-5 h-5" /> : <ShoppingCart className="w-5 h-5" />}
                  </div>
                  <div className="min-w-0 space-y-0.5">
                    <h3 className="font-extrabold text-[#08245B] text-sm truncate">{t.title}</h3>
                    <div className="flex items-center gap-1 text-[11px] text-slate-600">
                      <Building2 className="w-3 h-3 text-slate-400" /> Project: {t.project?.name || "General"}
                    </div>
                    <div className="flex items-center gap-1 text-[11px] text-slate-600">
                      <User className="w-3 h-3 text-slate-400" /> Assigned to: {t.assignedTo?.name} ({t.assignedTo?.designation})
                    </div>
                    <div className="flex items-center gap-1 text-[11px] text-slate-500">
                      <Calendar className="w-3 h-3 text-slate-400" /> Due by: {t.dueDate}
                    </div>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${getStatusBadgeClass(t.status)}`}>
                    {statusLabel}
                  </span>
                  <div className="text-xs font-extrabold text-emerald-700 mt-2">{t.progressPct}%</div>
                  <div className="w-16 h-1.5 rounded-full bg-slate-100 overflow-hidden mt-1">
                    <div className="h-full bg-emerald-600 rounded-full" style={{ width: `${t.progressPct}%` }} />
                  </div>
                </div>
              </div>
              <div className="mt-2.5 pt-2 border-t border-slate-100 flex items-center justify-between gap-2 text-[11px] text-slate-500">
                <span className="flex items-center gap-1 truncate">
                  <MessageSquare className="w-3 h-3 text-[#0755AD]" /> {t.description || "Task active and tracked."}
                </span>
                <button
                  type="button"
                  onClick={() => openViewTask(t)}
                  className="px-3 py-1 rounded-full bg-[#EFF6FF] hover:bg-[#0755AD] hover:text-white text-[#0755AD] text-xs font-bold shrink-0 cursor-pointer transition"
                >
                  View Task
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* View / Edit Task Modal */}
      {viewingTask && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-5 shadow-2xl space-y-3">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
              <h3 className="font-extrabold text-[#08245B] text-base">View Task Details</h3>
              <button type="button" onClick={() => setViewingTask(null)} className="text-xs font-bold text-slate-500 cursor-pointer">
                Close
              </button>
            </div>
            <div className="space-y-2.5 text-xs">
              <div>
                <label className="block font-bold text-slate-600 mb-1">Task Title</label>
                <input
                  disabled={!canAssign}
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-bold text-slate-600 mb-1">Status</label>
                  <select
                    disabled={!canAssign}
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
                  >
                    <option value="PENDING">Pending</option>
                    <option value="PROCESSING">Processing</option>
                    <option value="COMPLETED">Completed</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-600 mb-1">Priority</label>
                  <select
                    disabled={!canAssign}
                    value={editPriority}
                    onChange={(e) => setEditPriority(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
                  >
                    <option value="HIGH">Urgent</option>
                    <option value="MEDIUM">Normal</option>
                    <option value="LOW">Low</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block font-bold text-slate-600 mb-1">Due Date &amp; Time</label>
                <input
                  disabled={!canAssign}
                  value={editDueDate}
                  onChange={(e) => setEditDueDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div className="p-2.5 rounded-xl bg-slate-50 text-slate-600">
                <div><strong>Assigned to:</strong> {viewingTask.assignedTo?.name}</div>
                <div><strong>Project:</strong> {viewingTask.project?.name}</div>
                {viewingTask.attachmentUrl && <div><strong>Attachment:</strong> {viewingTask.attachmentUrl}</div>}
                {viewingTask.description && <div className="mt-1">{viewingTask.description}</div>}
              </div>
            </div>
            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={() => setViewingTask(null)}
                className="flex-1 py-2.5 rounded-xl border border-slate-300 text-xs font-bold text-[#08245B] cursor-pointer"
              >
                Close
              </button>
              {canAssign && (
                <button
                  type="button"
                  disabled={savingEdit}
                  onClick={handleSaveTaskEdit}
                  className="flex-1 py-2.5 rounded-xl bg-[#0755AD] text-white text-xs font-bold cursor-pointer"
                >
                  {savingEdit ? "Saving..." : "Save Changes"}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
