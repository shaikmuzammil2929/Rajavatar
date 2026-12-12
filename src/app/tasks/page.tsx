"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, CheckCircle2, X } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { getStatusBadgeClass, humanizeStatus } from "@/lib/format";
import { safeFetchJson } from "@/lib/clientFetch";
import { PageLoading, PageError } from "@/components/PageState";
import type { AuthenticatedUser } from "@/lib/auth";

export default function TasksPage() {
  const router = useRouter();
  const [user, setUser] = useState<AuthenticatedUser | null>(null);
  const [tasks, setTasks] = useState<any[]>([]);
  const [projects, setProjects] = useState<any[]>([]);
  const [tab, setTab] = useState("ALL");
  const [modalOpen, setModalOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [projectId, setProjectId] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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
      if (!projectId && taskRes.data.projects?.[0]) setProjectId(taskRes.data.projects[0].id);
    }
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const toggleComplete = async (task: any) => {
    const nextStatus = task.status === "COMPLETED" ? "IN_PROGRESS" : "COMPLETED";
    await fetch("/api/tasks", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: task.id,
        status: nextStatus,
        progressPct: nextStatus === "COMPLETED" ? 100 : 50,
      }),
    });
    await load();
  };

  const createTask = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch("/api/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, projectId }),
    });
    setModalOpen(false);
    setTitle("");
    await load();
  };

  if (loading) return <PageLoading text="Loading Tasks..." />;
  if (error || !user) {
    return (
      <PageError
        error={error || "Session expired."}
        onRetry={load}
        onBackToLogin={() => router.push("/login")}
      />
    );
  }

  const filtered = tasks.filter((t) => tab === "ALL" || t.status === tab);

  return (
    <AppShell
      user={user}
      title="My Tasks"
      headerRight={
        <button onClick={() => setModalOpen(true)} className="p-1.5 rounded-full bg-[#FF8500] text-white cursor-pointer">
          <Plus className="w-5 h-5" />
        </button>
      }
    >
      <div className="flex items-center gap-2 overflow-x-auto pb-2 mb-3">
        {[
          { key: "ALL", label: `All (${tasks.length})` },
          { key: "IN_PROGRESS", label: "In Progress" },
          { key: "PENDING", label: "Pending" },
          { key: "COMPLETED", label: "Completed" },
        ].map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap cursor-pointer ${
              tab === t.key ? "bg-[#0755AD] text-white" : "bg-white text-slate-700 border border-slate-200"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="space-y-2.5">
        {filtered.map((task) => (
          <div key={task.id} className="bg-white rounded-2xl p-3.5 shadow-sm border border-slate-100 flex items-center justify-between gap-3">
            <div className="flex items-start gap-3 min-w-0">
              <button
                onClick={() => toggleComplete(task)}
                aria-label="Toggle task completion"
                className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 cursor-pointer ${
                  task.status === "COMPLETED"
                    ? "bg-emerald-600 border-emerald-600 text-white"
                    : "border-slate-300 text-transparent hover:border-[#0755AD]"
                }`}
              >
                <CheckCircle2 className="w-4 h-4" />
              </button>
              <div className="min-w-0">
                <div className={`font-extrabold text-sm ${task.status === "COMPLETED" ? "line-through text-slate-400" : "text-[#08245B]"}`}>
                  {task.title}
                </div>
                <div className="text-xs text-slate-500 mt-0.5">
                  {task.project?.name} • {task.blockInfo} • Due: {task.dueDate}
                </div>
              </div>
            </div>
            <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border shrink-0 ${getStatusBadgeClass(task.status)}`}>
              {humanizeStatus(task.status)}
            </span>
          </div>
        ))}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
          <div className="w-full max-w-md bg-white rounded-3xl p-5 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-extrabold text-[#08245B]">Add Task</h3>
              <button onClick={() => setModalOpen(false)}><X className="w-5 h-5 text-slate-400" /></button>
            </div>
            <form onSubmit={createTask} className="space-y-3">
              <input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Task Title *" className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm" />
              <select value={projectId} onChange={(e) => setProjectId(e.target.value)} className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm">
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
