"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Plus,
  Search,
  MapPin,
  User,
  Calendar,
  Building2,
  PlayCircle,
  CheckCircle2,
  X,
} from "lucide-react";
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
  startDate: string;
  targetDate: string;
  imageUrl: string | null;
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
      credentials: "include",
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
    return <PageError error={error || "Session expired."} onRetry={loadData} onBackToLogin={() => router.push("/login")} />;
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

  const canCreate = (user.roleDef.isMd && user.roleCode !== "MD_2") || user.roleDef.permissions.canCreateProjects;

  return (
    <AppShell
      user={user}
      title="Projects"
      backHref={user.roleDef.defaultRoute}
      hangingAction={canCreate ? { label: "Add Project", href: "/projects/new" } : undefined}
    >
      {/* Top Header Strip */}
      <div className="flex items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-xl bg-white shadow-xs border border-slate-100 flex items-center justify-center text-[#0755AD]">
            <Building2 className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-extrabold text-[#08245B]">Projects</h2>
            <p className="text-[11px] text-slate-500">Manage and track all your projects</p>
          </div>
        </div>
        {canCreate && (
          <Link
            href="/projects/new"
            className="px-3.5 py-2 rounded-full bg-gradient-to-r from-[#FF9500] to-[#FF6B00] text-white text-xs font-bold shadow-md flex items-center gap-1 cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Add Project
          </Link>
        )}
      </div>

      {/* 4 Summary Cards */}
      <div className="grid grid-cols-4 gap-2 mb-3">
        <div className="rounded-2xl bg-gradient-to-br from-[#08245B] to-[#0755AD] text-white p-2.5 sm:p-3 shadow-sm">
          <div className="text-[10px] font-semibold text-sky-200">Total Projects</div>
          <div className="text-xl font-extrabold mt-0.5">{counts.ALL}</div>
        </div>
        <div className="rounded-2xl bg-white border border-slate-100 p-2.5 sm:p-3 shadow-xs">
          <div className="flex items-center gap-1 text-[10px] font-semibold text-slate-500">
            <PlayCircle className="w-3 h-3 text-emerald-600" /> Ongoing
          </div>
          <div className="text-xl font-extrabold text-[#08245B] mt-0.5">{counts.ONGOING}</div>
        </div>
        <div className="rounded-2xl bg-white border border-slate-100 p-2.5 sm:p-3 shadow-xs">
          <div className="flex items-center gap-1 text-[10px] font-semibold text-slate-500">
            <CheckCircle2 className="w-3 h-3 text-[#0755AD]" /> Completed
          </div>
          <div className="text-xl font-extrabold text-[#08245B] mt-0.5">{counts.COMPLETED}</div>
        </div>
        <div className="rounded-2xl bg-white border border-slate-100 p-2.5 sm:p-3 shadow-xs">
          <div className="flex items-center gap-1 text-[10px] font-semibold text-slate-500">
            <Calendar className="w-3 h-3 text-[#FF8500]" /> On Hold
          </div>
          <div className="text-xl font-extrabold text-[#FF8500] mt-0.5">{counts.ON_HOLD}</div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 mb-3">
        {[
          { key: "ALL", label: `All Projects (${counts.ALL})` },
          { key: "ONGOING", label: `Ongoing (${counts.ONGOING})` },
          { key: "COMPLETED", label: `Completed (${counts.COMPLETED})` },
          { key: "ON_HOLD", label: `On Hold (${counts.ON_HOLD})` },
        ].map((t) => (
          <button
            type="button"
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap cursor-pointer ${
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
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by project name, client or location"
          className="w-full text-xs sm:text-sm focus:outline-none"
        />
      </div>

      {/* Project Cards matching image copy 29.png */}
      <div className="space-y-3">
        {filtered.map((p) => {
          const accent =
            p.status === "COMPLETED"
              ? "border-l-[#0755AD]"
              : p.status === "ON_HOLD"
              ? "border-l-[#FF8500]"
              : "border-l-emerald-500";
          return (
            <div
              key={p.id}
              className={`bg-white rounded-2xl p-3.5 shadow-sm border border-slate-100 border-l-4 ${accent}`}
            >
              <div className="flex items-start gap-3">
                <img
                  src={getProjectPhoto(p)}
                  alt={p.name}
                  className="w-20 h-20 rounded-xl object-cover shrink-0 bg-sky-50"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-extrabold text-[#08245B] text-sm sm:text-base truncate">
                      {p.name}
                    </h3>
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border shrink-0 ${getStatusBadgeClass(p.status)}`}>
                      {humanizeStatus(p.status)}
                    </span>
                  </div>

                  <div className="space-y-0.5 mt-1 text-[11px] text-slate-600">
                    <div className="flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#0755AD]" /> {p.location}
                    </div>
                    <div className="flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5 text-slate-400" /> Code: {p.code}
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" /> {p.startDate} – {p.targetDate}
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 text-[11px] font-bold text-[#08245B]">
                  <span>Value: {formatINR(p.totalValue, true)}</span>
                  <span className="text-emerald-700">{p.progressPct}%</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-20 h-2 rounded-full bg-slate-100 overflow-hidden hidden sm:block">
                    <div className="h-full bg-emerald-600 rounded-full" style={{ width: `${p.progressPct}%` }} />
                  </div>
                  <Link
                    href={`/projects/${p.id}`}
                    className="px-3 py-1 rounded-full border border-[#0755AD] text-[#0755AD] hover:bg-[#0755AD] hover:text-white text-[11px] font-bold transition"
                  >
                    View Details →
                  </Link>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {modalOpen && canCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
          <div className="w-full max-w-md bg-white rounded-3xl p-5 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-extrabold text-[#08245B]">Add New Project</h3>
              <button type="button" onClick={() => setModalOpen(false)}><X className="w-5 h-5 text-slate-400" /></button>
            </div>
            <form onSubmit={handleCreateProject} className="space-y-3.5">
              <input required value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="Project Name *" className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm" />
              <input required value={newLoc} onChange={(e) => setNewLoc(e.target.value)} placeholder="Location *" className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm" />
              <input type="number" value={newValue} onChange={(e) => setNewValue(e.target.value)} placeholder="Project Value (INR)" className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm" />
              <button type="submit" disabled={submitting} className="w-full py-3 rounded-full bg-gradient-to-r from-[#FF9500] to-[#FF6B00] text-white font-bold text-sm shadow-md cursor-pointer">
                {submitting ? "Creating..." : "Create Project"}
              </button>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
}
