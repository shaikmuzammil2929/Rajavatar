"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Plus, Search, MapPin, ChevronRight, X } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { getStatusBadgeClass, humanizeStatus, formatINR } from "@/lib/format";
import { safeFetchJson } from "@/lib/clientFetch";
import { PageLoading, PageError } from "@/components/PageState";
import type { AuthenticatedUser } from "@/lib/auth";

interface ProjectItem {
  id: string;
  code: string;
  name: string;
  location: string;
  status: string;
  health: string;
  progressPct: number;
  totalValue: number;
  spentAmount: number;
  imageUrl: string | null;
  description?: string | null;
}

const REALISTIC_PROJECT_PHOTOS: Record<string, string> = {
  "Green Valley Villas": "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=400&q=80",
  "ABC Tower Project": "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=400&q=80",
  "Rajavatar Heights": "https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&w=400&q=80",
  "Dhanashree Enclave": "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=400&q=80",
  "Sindhuja Towers": "https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=400&q=80",
  "Amma Venture": "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=400&q=80",
};

function getProjectPhoto(p: ProjectItem): string {
  if (p.imageUrl && p.imageUrl.startsWith("http")) return p.imageUrl;
  return REALISTIC_PROJECT_PHOTOS[p.name] || "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=400&q=80";
}

export default function ProjectsPage() {
  const router = useRouter();
  const [user, setUser] = useState<AuthenticatedUser | null>(null);
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [tab, setTab] = useState("ALL");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [activeProject, setActiveProject] = useState<ProjectItem | null>(null);

  const [newName, setNewName] = useState("");
  const [newLoc, setNewLoc] = useState("");
  const [newValue, setNewValue] = useState("50000000");
  const [submitting, setSubmitting] = useState(false);

  const loadData = async () => {
    setLoading(true);
    setError("");
    const goLogin = () => router.push("/login");
    const [meRes, prjRes] = await Promise.all([
      safeFetchJson<{ user: AuthenticatedUser }>("/api/auth/me", goLogin),
      safeFetchJson<{ projects: ProjectItem[] }>("/api/projects", goLogin),
    ]);
    if (meRes.error || prjRes.error) {
      setError(meRes.error || prjRes.error || "Failed to load projects.");
      setLoading(false);
      return;
    }
    if (meRes.data) setUser(meRes.data.user);
    if (prjRes.data) setProjects(prjRes.data.projects || []);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newLoc.trim()) return;
    setSubmitting(true);
    const res = await fetch("/api/projects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: newName,
        location: newLoc,
        totalValue: Number(newValue),
      }),
    });
    if (res.ok) {
      setNewName("");
      setNewLoc("");
      setModalOpen(false);
      await loadData();
    }
    setSubmitting(false);
  };

  if (loading) return <PageLoading text="Loading Projects..." />;
  if (error || !user) {
    return (
      <PageError
        error={error || "Session expired."}
        onRetry={loadData}
        onBackToLogin={() => router.push("/login")}
      />
    );
  }

  const filtered = projects.filter((p) => {
    const matchTab = tab === "ALL" || p.status === tab;
    const matchSearch =
      !search.trim() ||
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.location.toLowerCase().includes(search.toLowerCase());
    return matchTab && matchSearch;
  });

  const counts = {
    ALL: projects.length,
    ONGOING: projects.filter((p) => p.status === "ONGOING").length,
    COMPLETED: projects.filter((p) => p.status === "COMPLETED").length,
    ON_HOLD: projects.filter((p) => p.status === "ON_HOLD").length,
  };

  return (
    <AppShell
      user={user}
      title="Projects"
      headerRight={
        (user.roleDef.isMd || user.roleDef.permissions.canCreateProjects) && (
          <button
            onClick={() => setModalOpen(true)}
            aria-label="Add Project"
            className="p-1.5 rounded-full bg-[#FF8500] hover:bg-amber-600 text-white shadow cursor-pointer"
          >
            <Plus className="w-5 h-5" />
          </button>
        )
      }
    >
      {/* Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 mb-3">
        {[
          { key: "ALL", label: `All (${counts.ALL})` },
          { key: "ONGOING", label: `Ongoing (${counts.ONGOING})` },
          { key: "COMPLETED", label: `Completed (${counts.COMPLETED})` },
          { key: "ON_HOLD", label: `On Hold (${counts.ON_HOLD})` },
        ].map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition cursor-pointer ${
              tab === t.key
                ? "bg-[#0755AD] text-white shadow-sm"
                : "bg-white text-slate-700 border border-slate-200 hover:bg-slate-50"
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
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by Project Name or Location..."
          className="w-full text-sm focus:outline-none"
        />
      </div>

      {/* Project Cards with Realistic Architectural Photos */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {filtered.map((p) => (
          <div
            key={p.id}
            onClick={() => setActiveProject(p)}
            className="bg-white rounded-2xl p-3 shadow-md hover:shadow-xl border border-slate-100 hover:border-[#0755AD]/40 transition-all duration-300 flex items-center gap-3.5 cursor-pointer group"
          >
            <div className="w-20 h-20 rounded-xl overflow-hidden shrink-0 shadow-inner bg-sky-50">
              <img
                src={getProjectPhoto(p)}
                alt={p.name}
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
              />
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-extrabold text-[#08245B] text-sm sm:text-base truncate">
                  {p.name}
                </h3>
                <ChevronRight className="w-4 h-4 text-slate-400 group-hover:translate-x-1 transition-transform shrink-0 mt-0.5" />
              </div>
              <div className="flex items-center gap-1.5 text-xs text-slate-500 mt-0.5">
                <MapPin className="w-3.5 h-3.5 text-[#0755AD]" />
                <span className="truncate">{p.location}</span>
                <span>•</span>
                <span className="font-semibold text-[#08245B]">{formatINR(p.totalValue, true)}</span>
              </div>

              <div className="mt-2.5 flex items-center gap-2.5">
                <div className="flex-1 h-2 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-all duration-700"
                    style={{ width: `${p.progressPct}%` }}
                  />
                </div>
                <span className="text-xs font-extrabold text-[#08245B] w-9 text-right">
                  {p.progressPct}%
                </span>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${getStatusBadgeClass(
                    p.status
                  )}`}
                >
                  {humanizeStatus(p.status)}
                </span>
              </div>
            </div>
          </div>
        ))}

        {filtered.length === 0 && (
          <div className="col-span-full bg-white rounded-2xl p-8 text-center text-slate-500 text-sm">
            No projects match your current filter.
          </div>
        )}
      </div>

      {/* Project Overview Popup Modal */}
      {activeProject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in">
          <div className="bg-white rounded-3xl max-w-sm w-full overflow-hidden shadow-2xl">
            <div className="relative">
              <img
                src={getProjectPhoto(activeProject)}
                alt={activeProject.name}
                className="w-full h-44 object-cover"
              />
              <button
                onClick={() => setActiveProject(null)}
                className="absolute top-3 right-3 p-1.5 rounded-full bg-black/50 text-white hover:bg-black/70 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5">
              <div className="flex justify-between items-start gap-2">
                <div>
                  <h3 className="text-lg font-extrabold text-[#08245B]">{activeProject.name}</h3>
                  <p className="text-xs text-slate-500">
                    {activeProject.location} • Budget: {formatINR(activeProject.totalValue, true)}
                  </p>
                </div>
                <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full border ${getStatusBadgeClass(activeProject.status)}`}>
                  {humanizeStatus(activeProject.status)}
                </span>
              </div>

              <div className="mt-4">
                <div className="flex justify-between text-xs font-semibold mb-1.5">
                  <span>Completion Progress</span>
                  <span className="font-extrabold text-[#08245B]">{activeProject.progressPct}%</span>
                </div>
                <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full"
                    style={{ width: `${activeProject.progressPct}%` }}
                  />
                </div>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-2.5">
                <button
                  onClick={() => setActiveProject(null)}
                  className="py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
                >
                  Close
                </button>
                <Link
                  href={`/projects/${activeProject.id}`}
                  className="py-2.5 rounded-xl bg-[#0755AD] hover:bg-[#08245B] text-white text-xs font-bold text-center shadow-md"
                >
                  Full Project Details →
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Project Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
          <div className="w-full max-w-md bg-white rounded-3xl p-5 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-extrabold text-[#08245B]">Add New Project</h3>
              <button onClick={() => setModalOpen(false)} className="p-1 text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreateProject} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Project Name *</label>
                <input
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g., Rajavatar Grandiose"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Location *</label>
                <input
                  required
                  value={newLoc}
                  onChange={(e) => setNewLoc(e.target.value)}
                  placeholder="e.g., Jubilee Hills, Hyderabad"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Project Value (INR)</label>
                <input
                  type="number"
                  value={newValue}
                  onChange={(e) => setNewValue(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 rounded-full bg-gradient-to-r from-[#FF9500] to-[#FF6B00] text-white font-bold text-sm shadow-md cursor-pointer"
              >
                {submitting ? "Creating..." : "Create Project"}
              </button>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
}
