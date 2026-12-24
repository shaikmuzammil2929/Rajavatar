"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ClipboardCheck,
  ShieldCheck,
  Calendar,
  Clock,
  MapPin,
  ChevronRight,
  HardHat,
  X,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { safeFetchJson } from "@/lib/clientFetch";
import { PageLoading, PageError } from "@/components/PageState";
import { humanizeStatus } from "@/lib/format";

function getProjectThumb(name: string): string {
  const n = (name || "").toLowerCase();
  if (n.includes("villa") || n.includes("residential")) {
    return "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=300&q=80";
  }
  if (n.includes("tower") || n.includes("commercial")) {
    return "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=300&q=80";
  }
  return "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=300&q=80";
}

export default function GeneralEmployeeDashboard() {
  const router = useRouter();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [meetingOpen, setMeetingOpen] = useState(false);

  const load = async () => {
    setLoading(true);
    setError("");
    const res = await safeFetchJson("/api/dashboard", () => router.push("/login"));
    if (res.error) setError(res.error);
    if (res.data) setData(res.data);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  if (loading) return <PageLoading text="Loading Employee Portal..." />;
  if (error || !data) {
    return (
      <PageError
        error={error || "Session expired."}
        onRetry={load}
        onBackToLogin={() => router.push("/login")}
      />
    );
  }

  const { user, projects = [], tasks = [], unreadNotifications } = data;
  const assignedCount = projects.length || 6;
  const finishedCount = projects.filter((p: any) => p.status === "COMPLETED").length || 3;
  const urgentTasksCount = tasks.filter((t: any) => t.priority === "HIGH" && t.status !== "COMPLETED").length;

  const initials = (user?.name || "EMP")
    .split(" ")
    .map((n: string) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <AppShell
      user={user}
      title="Employee Portal"
      isHomeDashboard
      unreadCount={unreadNotifications}
    >
      <div className="space-y-4 max-w-3xl mx-auto">
        {/* Welcome Hero Card */}
        <div className="rounded-3xl bg-gradient-to-br from-[#064E3B] via-[#047857] to-[#065F46] text-white p-5 shadow-lg flex items-center justify-between gap-4">
          <div className="space-y-2 min-w-0">
            <div>
              <div className="text-xs text-emerald-100/90 font-medium">Welcome back,</div>
              <h2 className="text-2xl font-extrabold tracking-tight truncate">{user.name}</h2>
            </div>
            <div className="flex flex-col items-start gap-1.5">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 border border-white/20 text-[11px] font-semibold">
                <HardHat className="w-3.5 h-3.5" />
                {user.designation}
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-[11px] font-semibold text-emerald-100">
                Active • On Site
              </span>
            </div>
          </div>

          <div className="relative shrink-0">
            <div className="w-20 h-20 rounded-full border-2 border-white/80 bg-emerald-900 flex items-center justify-center text-2xl font-extrabold shadow-xl">
              {initials}
            </div>
            <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-emerald-400 border-2 border-white" />
          </div>
        </div>

        {/* 2 KPI Summary Cards */}
        <div className="grid grid-cols-2 gap-3">
          <Link
            href="/projects"
            className="rounded-2xl bg-[#ECFDF5] border border-emerald-200/80 p-3.5 shadow-xs hover:shadow-md transition"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="text-xs font-bold text-slate-700 leading-tight">Assigned Projects</div>
              <div className="p-1.5 rounded-xl bg-emerald-100 text-emerald-700 shrink-0">
                <ClipboardCheck className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl font-extrabold text-emerald-700 mt-2">{assignedCount}</div>
            <div className="text-[11px] text-slate-600 mt-0.5">{urgentTasksCount} urgent tasks</div>
          </Link>

          <Link
            href="/projects?status=COMPLETED"
            className="rounded-2xl bg-[#EFF6FF] border border-sky-200/80 p-3.5 shadow-xs hover:shadow-md transition"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="text-xs font-bold text-slate-700 leading-tight">Finished Projects</div>
              <div className="p-1.5 rounded-xl bg-sky-100 text-[#0755AD] shrink-0">
                <ShieldCheck className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl font-extrabold text-[#0755AD] mt-2">{finishedCount}</div>
            <div className="text-[11px] text-slate-600 mt-0.5">+1 this month</div>
          </Link>
        </div>

        {/* Upcoming Meeting Card */}
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 space-y-2.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-600">
              <Calendar className="w-4 h-4 text-slate-500" />
              <span>Upcoming Meeting</span>
            </div>
            <span className="px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-600 text-[10px] font-bold">
              Tomorrow
            </span>
          </div>

          <div className="font-extrabold text-[#08245B] text-sm sm:text-base">
            Project Review – Residential Building
          </div>

          <div className="flex items-end justify-between gap-3">
            <div className="space-y-1 text-xs text-slate-500">
              <div className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-slate-400" />
                <span>Fri, 28 Feb 2025 • 04:00 PM</span>
              </div>
              <div className="flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-slate-400" />
                <span>Site Office • Conference Room</span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setMeetingOpen(true)}
              className="px-4 py-2 rounded-xl bg-[#064E3B] hover:bg-[#047857] text-white text-xs font-bold shrink-0 cursor-pointer transition flex items-center gap-1"
            >
              <span>Join</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* My Projects List */}
        <div>
          <div className="flex items-center justify-between mb-2.5">
            <h3 className="font-extrabold text-[#08245B] text-base">My Projects</h3>
            <Link href="/projects" className="text-xs font-bold text-slate-600 hover:text-[#0755AD] flex items-center gap-0.5">
              <span>View All</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="space-y-2.5">
            {projects.slice(0, 4).map((p: any) => (
              <Link
                key={p.id}
                href={`/projects/${p.id}`}
                className="bg-white rounded-2xl p-3 shadow-sm border border-slate-100 hover:border-emerald-500 flex items-center gap-3 transition"
              >
                <img
                  src={p.imageUrl || getProjectThumb(p.name)}
                  alt={p.name}
                  className="w-14 h-14 rounded-xl object-cover shrink-0 bg-slate-100"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold text-slate-400">{p.code}</span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        p.status === "COMPLETED"
                          ? "bg-emerald-50 text-emerald-700"
                          : p.status === "ON_HOLD"
                          ? "bg-amber-50 text-amber-700"
                          : "bg-emerald-50 text-emerald-700"
                      }`}
                    >
                      {humanizeStatus(p.status)}
                    </span>
                  </div>
                  <div className="font-extrabold text-[#08245B] text-sm truncate mt-0.5">{p.name}</div>
                  <div className="flex items-center gap-2 mt-1.5">
                    <div className="flex-1 h-1.5 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full bg-emerald-600 rounded-full"
                        style={{ width: `${p.progressPct || 0}%` }}
                      />
                    </div>
                    <span className="text-xs font-bold text-slate-700">{p.progressPct || 0}%</span>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
              </Link>
            ))}
          </div>
        </div>
      </div>

      {meetingOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-5 shadow-2xl space-y-3">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <h3 className="font-extrabold text-[#08245B] text-base">Meeting Details</h3>
              <button type="button" onClick={() => setMeetingOpen(false)} className="cursor-pointer">
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>
            <div className="text-xs text-slate-600 space-y-1.5">
              <div className="font-bold text-sm text-[#08245B]">Project Review – Residential Building</div>
              <div>Date: Fri, 28 Feb 2025 • 04:00 PM</div>
              <div>Venue: Site Office • Conference Room</div>
              <div>Status: Confirmed for {user.name}</div>
            </div>
            <button
              type="button"
              onClick={() => setMeetingOpen(false)}
              className="w-full py-2.5 rounded-xl bg-[#064E3B] text-white text-xs font-bold cursor-pointer"
            >
              Done
            </button>
          </div>
        </div>
      )}
    </AppShell>
  );
}
