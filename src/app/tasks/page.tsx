"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  SlidersHorizontal,
  Layers,
  Calendar,
  Flame,
  Clock,
  CheckCircle2,
  Pencil,
  ChevronRight,
  Building2,
  User,
  X,
  Upload,
  Plus,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { safeFetchJson } from "@/lib/clientFetch";
import { uploadFileToS3 } from "@/lib/uploadClient";
import { PageLoading, PageError } from "@/components/PageState";
import type { AuthenticatedUser } from "@/lib/auth";

function getTaskThumb(title: string): string {
  const t = title.toLowerCase();
  if (t.includes("cement")) return "https://images.unsplash.com/photo-1589939705384-5185137a7f0f?auto=format&fit=crop&w=300&q=80";
  if (t.includes("steel")) return "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=300&q=80";
  if (t.includes("brick")) return "https://images.unsplash.com/photo-1590075865003-e48277faa558?auto=format&fit=crop&w=300&q=80";
  return "https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&w=300&q=80";
}

export default function TasksPage() {
  const router = useRouter();
  const [user, setUser] = useState<AuthenticatedUser | null>(null);
  const [tasks, setTasks] = useState<any[]>([]);
  const [projects, setProjects] = useState<any[]>([]);
  const [chip, setChip] = useState("ALL");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Update Task Status Modal State (matching image copy 25.png)
  const [activeTask, setActiveTask] = useState<any | null>(null);
  const [selectedStatus, setSelectedStatus] = useState<"COMPLETED" | "POSTPONED">("COMPLETED");
  const [statusNotes, setStatusNotes] = useState("");
  const [proofFiles, setProofFiles] = useState<string[]>([]);
  const [uploadingProof, setUploadingProof] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState("");

  // Add Task Modal
  const [addOpen, setAddOpen] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newProjectId, setNewProjectId] = useState("");

  const load = async () => {
    setLoading(true);
    setError("");
    const goLogin = () => router.push("/login");
    const [meRes, taskRes] = await Promise.all([
      safeFetchJson<{ user: AuthenticatedUser }>("/api/auth/me", goLogin),
      safeFetchJson<{ tasks: any[]; projects: any[] }>("/api/tasks", goLogin),
    ]);
    if (meRes.error || taskRes.error) {
      setError(meRes.error || taskRes.error || "Failed to load tasks.");
      setLoading(false);
      return;
    }
    if (meRes.data) setUser(meRes.data.user);
    if (taskRes.data) {
      setTasks(taskRes.data.tasks || []);
      setProjects(taskRes.data.projects || []);
      if (!newProjectId && taskRes.data.projects?.[0]) setNewProjectId(taskRes.data.projects[0].id);
    }
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const handleFilePick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setUploadingProof(true);
    try {
      const uploadedUrls: string[] = [];
      for (const f of files) {
        const res = await uploadFileToS3(f, "task-proofs");
        uploadedUrls.push(res.url);
      }
      setProofFiles((prev) => [...prev, ...uploadedUrls]);
    } catch (err: any) {
      setToast(err?.message || "Failed to upload proof to AWS S3.");
    } finally {
      setUploadingProof(false);
    }
  };

  const handleUpdateStatus = async () => {
    if (!activeTask) return;
    setSubmitting(true);
    try {
      const nextStatus = selectedStatus === "COMPLETED" ? "COMPLETED" : "PENDING";
      const nextProgress = nextStatus === "COMPLETED" ? 100 : 30;
      const res = await fetch("/api/tasks", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          id: activeTask.id,
          status: nextStatus,
          progressPct: nextProgress,
          remarks: statusNotes.trim() || undefined,
          attachmentUrl: proofFiles[0] || undefined,
        }),
      });
      if (res.ok) {
        // Immediately reflect status update in UI and close modal
        setTasks((prev) =>
          prev.map((t) =>
            t.id === activeTask.id ? { ...t, status: nextStatus, progressPct: nextProgress } : t
          )
        );
        setToast(`${activeTask.taskCode} updated to ${selectedStatus === "COMPLETED" ? "Completed" : "Postponed"}!`);
        setActiveTask(null);
        setProofFiles([]);
        setStatusNotes("");
      } else {
        const d = await res.json().catch(() => null);
        setToast(d?.error || "Failed to update task status.");
      }
    } catch {
      setToast("Network error while updating status.");
    } finally {
      setSubmitting(false);
    }
  };

  const createTask = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch("/api/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ title: newTitle, projectId: newProjectId }),
    });
    setAddOpen(false);
    setNewTitle("");
    await load();
  };

  if (loading) return <PageLoading text="Loading Tasks..." />;
  if (error || !user) {
    return <PageError error={error || "Session expired."} onRetry={load} onBackToLogin={() => router.push("/login")} />;
  }

  const filterChips = [
    { key: "ALL", label: "All", icon: Layers },
    { key: "TODAY", label: "Today", icon: Calendar },
    { key: "URGENT", label: "Urgent", icon: Flame },
    { key: "OVERDUE", label: "Overdue", icon: Clock },
    { key: "COMPLETED", label: "Completed", icon: CheckCircle2 },
  ];

  const filtered = tasks.filter((t) => {
    const matchSearch =
      !search.trim() ||
      t.title.toLowerCase().includes(search.toLowerCase()) ||
      (t.project?.name || "").toLowerCase().includes(search.toLowerCase()) ||
      (t.assignedTo?.name || "").toLowerCase().includes(search.toLowerCase());
    if (!matchSearch) return false;
    if (chip === "ALL") return true;
    if (chip === "TODAY") return t.dueDate?.toLowerCase().includes("today") || t.status === "IN_PROGRESS";
    if (chip === "URGENT") return t.priority === "HIGH" && t.status !== "COMPLETED";
    if (chip === "OVERDUE") return t.status === "PENDING";
    if (chip === "COMPLETED") return t.status === "COMPLETED";
    return true;
  });

  return (
    <AppShell
      user={user}
      title="Tasks"
      headerRight={
        <button
          onClick={() => setAddOpen(true)}
          aria-label="Add Task"
          className="p-1.5 rounded-full bg-[#FF8500] text-white cursor-pointer"
        >
          <Plus className="w-5 h-5" />
        </button>
      }
    >
      {toast && (
        <div className="mb-3 p-3 rounded-xl bg-emerald-600 text-white text-xs font-bold flex items-center justify-between">
          <span>{toast}</span>
          <button type="button" onClick={() => setToast("")} className="underline ml-2 cursor-pointer">OK</button>
        </div>
      )}
      {/* Search Bar */}
      <div className="flex items-center gap-2 mb-3">
        <div className="flex-1 flex items-center gap-2 bg-white rounded-xl border border-slate-200 px-3 py-2.5 shadow-xs">
          <Search className="w-4 h-4 text-slate-400 shrink-0" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search Tasks (Title, Project, Assigned To)..."
            className="w-full text-xs sm:text-sm focus:outline-none"
          />
        </div>
        <button
          type="button"
          onClick={() => setChip("ALL")}
          className="p-2.5 rounded-xl bg-white border border-slate-200 text-[#08245B] shadow-xs cursor-pointer"
        >
          <SlidersHorizontal className="w-4 h-4" />
        </button>
      </div>

      {/* 5 Horizontal Filter Chips */}
      <div className="grid grid-cols-5 gap-1.5 mb-4">
        {filterChips.map((c) => {
          const Icon = c.icon;
          const active = chip === c.key;
          return (
            <button
              key={c.key}
              onClick={() => setChip(c.key)}
              className={`py-2 px-1 rounded-xl border flex flex-col items-center justify-center gap-1 text-[10px] font-bold transition cursor-pointer ${
                active
                  ? "bg-[#0755AD] text-white border-[#0755AD] shadow-sm"
                  : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span className="truncate max-w-full">{c.label}</span>
            </button>
          );
        })}
      </div>

      {/* Task Cards matching image copy 24.png */}
      <div className="space-y-3">
        {filtered.map((task, idx) => {
          const taskCode = `TAS-${String(245 - idx).padStart(4, "0")}`;
          const isCompleted = task.status === "COMPLETED";
          const isHigh = task.priority === "HIGH";
          const accent = isCompleted
            ? "border-l-emerald-500"
            : isHigh
            ? "border-l-rose-500"
            : "border-l-amber-400";

          return (
            <div
              key={task.id}
              className={`bg-white rounded-2xl p-3.5 shadow-sm border border-slate-100 border-l-4 ${accent}`}
            >
              {/* Top Badges Row */}
              <div className="flex items-center justify-between gap-2 mb-2">
                <div className="flex items-center gap-1.5">
                  <span className="px-2 py-0.5 rounded-md bg-sky-50 text-[#0755AD] text-[10px] font-extrabold">
                    {taskCode}
                  </span>
                  {isHigh && !isCompleted && (
                    <span className="px-2 py-0.5 rounded-full bg-rose-50 text-rose-600 text-[10px] font-bold flex items-center gap-0.5">
                      <Flame className="w-3 h-3" /> Urgent
                    </span>
                  )}
                </div>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                    isCompleted
                      ? "bg-emerald-50 text-emerald-700"
                      : task.status === "IN_PROGRESS"
                      ? "bg-amber-50 text-amber-700"
                      : "bg-purple-50 text-purple-700"
                  }`}
                >
                  {isCompleted ? "Completed" : task.status === "IN_PROGRESS" ? "In Progress" : "Upcoming"}
                </span>
              </div>

              {/* Body + Right Thumbnail & Update Status Button */}
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0 flex-1 space-y-1">
                  <h3 className="font-extrabold text-[#08245B] text-sm leading-snug">{task.title}</h3>
                  <div className="flex items-center gap-1.5 text-[11px] text-slate-600">
                    <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="truncate">Project: {task.project?.name || "ABC Tower"}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-[11px] text-slate-600">
                    <User className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="truncate">Assigned To: {task.assignedTo?.name || user.name}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-[11px] text-slate-600">
                    <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span>Due Date: {task.dueDate}</span>
                  </div>
                </div>

                <div className="flex flex-col items-end gap-2 shrink-0">
                  <div className="flex items-center gap-1">
                    <img
                      src={getTaskThumb(task.title)}
                      alt={task.title}
                      className="w-16 h-12 rounded-xl object-cover shadow-xs border border-slate-100"
                    />
                    <ChevronRight className="w-4 h-4 text-slate-400" />
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTask({ ...task, taskCode });
                      setSelectedStatus("COMPLETED");
                      setProofFiles([getTaskThumb(task.title)]);
                    }}
                    className="px-3 py-1.5 rounded-full bg-[#0755AD] hover:bg-[#08245B] text-white text-[11px] font-bold flex items-center gap-1 shadow-xs active:scale-95 transition cursor-pointer"
                  >
                    <Pencil className="w-3 h-3" />
                    <span>Update Status</span>
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Update Task Status Modal (matching image copy 25.png) */}
      {activeTask && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-xs">
          <div className="bg-white rounded-t-3xl sm:rounded-3xl w-full sm:max-w-md p-5 shadow-2xl animate-fade-in">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-lg font-extrabold text-[#08245B]">Update Task Status</h3>
              <button
                onClick={() => setActiveTask(null)}
                className="p-1.5 rounded-full bg-slate-100 text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Task Summary Card */}
            <div className="p-3 rounded-2xl bg-[#EFF6FF] border border-blue-100 flex items-center gap-3 mb-4">
              <img
                src={getTaskThumb(activeTask.title)}
                alt={activeTask.title}
                className="w-16 h-12 rounded-xl object-cover shrink-0"
              />
              <div className="min-w-0">
                <div className="font-extrabold text-[#08245B] text-sm truncate">{activeTask.title}</div>
                <div className="text-[11px] text-slate-600">Task ID: {activeTask.taskCode}</div>
                <div className="text-[11px] text-slate-600">Project: {activeTask.project?.name || "ABC Tower"}</div>
              </div>
            </div>

            {/* Select Status */}
            <div className="mb-4">
              <div className="text-xs font-extrabold text-[#08245B] mb-2">Select Status</div>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setSelectedStatus("COMPLETED")}
                  className={`p-3 rounded-2xl border-2 flex items-center justify-between cursor-pointer transition ${
                    selectedStatus === "COMPLETED"
                      ? "border-emerald-500 bg-emerald-50/70 text-emerald-800"
                      : "border-slate-200 bg-white text-slate-700"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span className="text-xs font-bold">Completed</span>
                  </div>
                  <span
                    className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                      selectedStatus === "COMPLETED" ? "border-emerald-600 bg-emerald-600" : "border-slate-300"
                    }`}
                  >
                    {selectedStatus === "COMPLETED" && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedStatus("POSTPONED")}
                  className={`p-3 rounded-2xl border-2 flex items-center justify-between cursor-pointer transition ${
                    selectedStatus === "POSTPONED"
                      ? "border-purple-500 bg-purple-50/70 text-purple-800"
                      : "border-slate-200 bg-slate-50 text-slate-700"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-purple-600" />
                    <span className="text-xs font-bold">Postponed</span>
                  </div>
                  <span
                    className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                      selectedStatus === "POSTPONED" ? "border-purple-600 bg-purple-600" : "border-slate-300"
                    }`}
                  >
                    {selectedStatus === "POSTPONED" && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                  </span>
                </button>
              </div>
            </div>

            {/* Description / Notes */}
            <div className="mb-4">
              <label className="block text-xs font-bold text-slate-800 mb-1.5">Description</label>
              <textarea
                rows={2}
                value={statusNotes}
                onChange={(e) => setStatusNotes(e.target.value)}
                placeholder="Enter progress notes or remarks..."
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-[#0755AD]/25"
              />
            </div>

            {/* Upload Proof */}
            <div className="mb-5">
              <div className="text-xs font-bold text-slate-800 mb-1.5">
                Upload Proof <span className="text-rose-600">(Required)</span>
              </div>
              <label className="block border-2 border-dashed border-slate-300 rounded-2xl p-4 text-center cursor-pointer hover:border-[#0755AD] transition mb-3">
                <Upload className="w-6 h-6 text-[#0755AD] mx-auto mb-1" />
                <div className="text-xs font-bold text-[#0755AD]">
                  {uploadingProof ? "Uploading to AWS S3..." : "Upload Photo / Document"}
                </div>
                <div className="text-[10px] text-slate-500 mt-0.5">
                  Add site photos, bill, or proof (JPG, PNG, PDF - Max 10 MB)
                </div>
                <input type="file" multiple accept="image/*,.pdf" onChange={handleFilePick} className="hidden" />
              </label>

              <div className="flex items-center gap-2 flex-wrap">
                {proofFiles.map((src, i) => (
                  <div key={i} className="relative w-16 h-16 rounded-xl overflow-hidden border border-slate-200">
                    <img src={src} alt="Proof" className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => setProofFiles((prev) => prev.filter((_, idx) => idx !== i))}
                      className="absolute top-0.5 right-0.5 w-4 h-4 rounded-full bg-rose-600 text-white text-[10px] flex items-center justify-center"
                    >
                      ×
                    </button>
                  </div>
                ))}
                <label className="w-16 h-16 rounded-xl border border-blue-200 bg-[#EFF6FF] flex flex-col items-center justify-center text-[#0755AD] cursor-pointer">
                  <Plus className="w-4 h-4" />
                  <span className="text-[9px] font-bold">Add More</span>
                  <input type="file" multiple accept="image/*,.pdf" onChange={handleFilePick} className="hidden" />
                </label>
              </div>
            </div>

            <button
              type="button"
              disabled={submitting}
              onClick={handleUpdateStatus}
              className="w-full py-3 rounded-xl bg-[#0755AD] hover:bg-[#08245B] text-white font-bold text-sm shadow-md cursor-pointer"
            >
              {submitting ? "Updating..." : "Update Status"}
            </button>
          </div>
        </div>
      )}

      {/* Add Task Modal */}
      {addOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
          <div className="w-full max-w-md bg-white rounded-3xl p-5 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-extrabold text-[#08245B]">Add Task</h3>
              <button onClick={() => setAddOpen(false)}><X className="w-5 h-5 text-slate-400" /></button>
            </div>
            <form onSubmit={createTask} className="space-y-3">
              <input required value={newTitle} onChange={(e) => setNewTitle(e.target.value)} placeholder="Task Title *" className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm" />
              <select value={newProjectId} onChange={(e) => setNewProjectId(e.target.value)} className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm">
                {projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
              <button type="submit" className="w-full py-3 rounded-full bg-[#0755AD] text-white font-bold text-sm cursor-pointer">
                Save Task
              </button>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
}
