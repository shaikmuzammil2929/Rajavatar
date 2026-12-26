"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  MapPin,
  FileText,
  ShoppingCart,
  Camera,
  FileBarChart,
  Layers,
  Pause,
  Play,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { formatINR, getStatusBadgeClass, humanizeStatus } from "@/lib/format";
import { safeFetchJson } from "@/lib/clientFetch";
import { PageLoading, PageError } from "@/components/PageState";
import type { AuthenticatedUser } from "@/lib/auth";

export default function ProjectDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [user, setUser] = useState<AuthenticatedUser | null>(null);
  const [project, setProject] = useState<any>(null);
  const [tab, setTab] = useState("Overview");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [togglingPause, setTogglingPause] = useState(false);

  const load = async () => {
    setLoading(true);
    setError("");
    const goLogin = () => router.push("/login");
    const [meRes, prjRes] = await Promise.all([
      safeFetchJson<{ user: AuthenticatedUser }>("/api/auth/me", goLogin),
      safeFetchJson<{ project: any }>(`/api/projects/${id}`, goLogin),
    ]);
    if (meRes.error || prjRes.error) {
      setError(meRes.error || prjRes.error || "Failed to load project details.");
      setLoading(false);
      return;
    }
    if (meRes.data) setUser(meRes.data.user);
    if (prjRes.data) setProject(prjRes.data.project);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, [id]);

  if (loading) return <PageLoading text="Loading Project Details..." />;
  if (error || !user || !project) {
    return <PageError error={error || "Project not found."} onRetry={load} onBackToLogin={() => router.push("/login")} />;
  }

  const canManageProject = user.roleCode === "MD_1" || user.roleDef.permissions.canCreateProjects;
  const isPaused = project.status === "ON_HOLD";

  const togglePauseProject = async () => {
    setTogglingPause(true);
    try {
      const nextStatus = isPaused ? "ONGOING" : "ON_HOLD";
      const res = await fetch(`/api/projects/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ status: nextStatus }),
      });
      if (res.ok) {
        await load();
      }
    } finally {
      setTogglingPause(false);
    }
  };

  return (
    <AppShell user={user} title="Project Details" backHref="/projects">
      {/* Top Project Card */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 mb-3 flex items-center gap-3.5">
        <img
          src={
            (project.imageUrl && project.imageUrl.startsWith("http")
              ? project.imageUrl
              : ({
                  "Green Valley Villas": "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=400&q=80",
                  "ABC Tower Project": "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=400&q=80",
                  "Rajavatar Heights": "https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&w=400&q=80",
                  "Dhanashree Enclave": "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=400&q=80",
                  "Sindhuja Towers": "https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=400&q=80",
                  "Amma Venture": "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=400&q=80",
                } as Record<string, string>)[project.name]) || "/images/project-1.svg"
          }
          alt={project.name}
          className="w-20 h-20 rounded-xl object-cover shrink-0 shadow-sm"
        />
        <div className="min-w-0 flex-1">
          <h2 className="text-lg font-extrabold text-[#08245B] truncate">{project.name}</h2>
          <div className="flex items-center gap-1 text-xs text-slate-600 mt-0.5">
            <MapPin className="w-3.5 h-3.5 text-[#0755AD]" />
            <span>{project.location}</span>
          </div>
          <div className="flex flex-wrap items-center gap-2 mt-2">
            <span
              className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${getStatusBadgeClass(
                project.status
              )}`}
            >
              {humanizeStatus(project.status)}
            </span>
            {canManageProject && (
              <button
                type="button"
                disabled={togglingPause}
                onClick={togglePauseProject}
                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold border cursor-pointer transition ${
                  isPaused
                    ? "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100"
                    : "bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100"
                }`}
              >
                {isPaused ? <Play className="w-3 h-3" /> : <Pause className="w-3 h-3" />}
                {togglingPause ? "Updating..." : isPaused ? "Resume Project" : "Pause Project"}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-2 mb-3">
        {["Overview", "Progress", "Cost", "Team", "Docs"].map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap cursor-pointer ${
              tab === t
                ? "bg-[#0755AD] text-white"
                : "bg-white text-slate-700 border border-slate-200"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === "Overview" && (
        <div className="space-y-3">
          <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
              Project Report
            </div>
            <div className="grid grid-cols-2 gap-4 pb-3 border-b border-slate-100">
              <div>
                <div className="text-xs text-slate-500">Expenses</div>
                <div className="text-lg font-extrabold text-[#0755AD]">
                  {formatINR(project.spentAmount, true)}
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500">Receivables</div>
                <div className="text-lg font-extrabold text-emerald-700">
                  {formatINR(Math.max(0, (project.totalValue || 0) - (project.spentAmount || 0)), true)}
                </div>
              </div>
            </div>

            <div className="py-3 border-b border-slate-100">
              <div className="flex items-center justify-between text-xs font-bold text-[#08245B] mb-1.5">
                <span>Progress</span>
                <span>{project.progressPct}%</span>
              </div>
              <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden">
                <div
                  className="h-full rounded-full bg-emerald-600"
                  style={{ width: `${project.progressPct}%` }}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 pt-3 text-xs">
              <div>
                <div className="text-slate-500">Start Date</div>
                <div className="font-bold text-[#08245B] mt-0.5">{project.startDate}</div>
              </div>
              <div>
                <div className="text-slate-500">Target Date</div>
                <div className="font-bold text-[#08245B] mt-0.5">{project.targetDate}</div>
              </div>
            </div>
          </div>

          {/* 4 Clickable Shortcuts */}
          <div className="grid grid-cols-4 gap-2.5">
            {[
              { label: "Indents", href: `/procurement/indents?projectId=${project.id}`, icon: FileText, color: "text-amber-600 bg-amber-50" },
              { label: "POs", href: `/procurement/purchase-orders?projectId=${project.id}`, icon: ShoppingCart, color: "text-sky-600 bg-sky-50" },
              { label: "Site Updates", href: `/site-updates?projectId=${project.id}`, icon: Camera, color: "text-purple-600 bg-purple-50" },
              { label: "Reports", href: `/reports?projectId=${project.id}`, icon: FileBarChart, color: "text-emerald-600 bg-emerald-50" },
            ].map((s) => {
              const Icon = s.icon;
              return (
                <Link
                  key={s.label}
                  href={s.href}
                  className="bg-white rounded-2xl p-3 shadow-sm border border-slate-100 flex flex-col items-center justify-center text-center hover:border-[#0755AD] transition"
                >
                  <div className={`w-9 h-9 rounded-xl ${s.color} flex items-center justify-center mb-1.5`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-[11px] font-bold text-[#08245B]">{s.label}</span>
                </Link>
              );
            })}
          </div>
        </div>
      )}

      {tab === "Progress" && (
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 space-y-3">
          <div className="flex items-center gap-2 font-extrabold text-[#08245B] text-sm">
            <Layers className="w-4 h-4 text-[#0755AD]" />
            <span>Building / Block / Floor / Work Categories</span>
          </div>
          {(project.units || []).map((u: any) => (
            <div key={u.id} className="p-3 rounded-xl bg-slate-50 border border-slate-100">
              <div className="flex items-center justify-between text-xs font-bold text-[#08245B]">
                <span>{u.blockName} • {u.floorName} • {u.unitName}</span>
                <span>{u.progressPct}%</span>
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5 mb-1.5">{u.workCategory}</div>
              <div className="h-2 rounded-full bg-slate-200 overflow-hidden">
                <div className="h-full bg-emerald-600 rounded-full" style={{ width: `${u.progressPct}%` }} />
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === "Cost" && (
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 space-y-3">
          <h3 className="font-extrabold text-[#08245B] text-sm">Project Cost Summary</h3>
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="p-3 rounded-xl bg-emerald-50">
              <div className="text-[11px] text-slate-600">Budget</div>
              <div className="font-extrabold text-emerald-700 text-sm">{formatINR(project.totalValue, true)}</div>
            </div>
            <div className="p-3 rounded-xl bg-sky-50">
              <div className="text-[11px] text-slate-600">Spent</div>
              <div className="font-extrabold text-[#0755AD] text-sm">{formatINR(project.spentAmount, true)}</div>
            </div>
            <div className="p-3 rounded-xl bg-amber-50">
              <div className="text-[11px] text-slate-600">Balance</div>
              <div className="font-extrabold text-amber-700 text-sm">{formatINR(project.totalValue - project.spentAmount, true)}</div>
            </div>
          </div>
        </div>
      )}

      {tab === "Team" && (
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 space-y-2.5">
          {(project.members || []).slice(0, 10).map((m: any) => (
            <div key={m.id} className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50">
              <div>
                <div className="text-sm font-bold text-[#08245B]">{m.user.name}</div>
                <div className="text-xs text-slate-500">{m.user.empCode} • {m.user.designation}</div>
              </div>
              <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-sky-100 text-[#0755AD]">
                {m.roleInProject}
              </span>
            </div>
          ))}
        </div>
      )}

      {tab === "Docs" && (
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 space-y-2">
          {(project.documents || []).map((d: any) => (
            <div key={d.id} className="flex items-center justify-between p-3 rounded-xl bg-slate-50">
              <div>
                <div className="text-sm font-bold text-[#08245B]">{d.title}</div>
                <div className="text-xs text-slate-500">REF: {d.refNo}</div>
              </div>
              <span className="text-xs font-bold text-[#0755AD]">{d.fileType}</span>
            </div>
          ))}
        </div>
      )}
    </AppShell>
  );
}
