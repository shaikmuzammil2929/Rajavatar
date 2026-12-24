"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ClipboardCheck,
  ShieldCheck,
  CalendarClock,
  Calendar,
  Clock,
  MapPin,
  ChevronRight,
  HardHat,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { safeFetchJson } from "@/lib/clientFetch";
import { PageLoading, PageError } from "@/components/PageState";

const PROJECT_THUMBS = [
  "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=300&q=80",
  "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=300&q=80",
  "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=300&q=80",
];

export default function GeneralEmployeeDashboard() {
  const router = useRouter();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [joinedMeeting, setJoinedMeeting] = useState(false);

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

  const user = data.user;
  const projects = data.projects || [];
  const tasks = data.tasks || [];
  const urgentCount = tasks.filter((t: any) => t.priority === "HIGH" && t.status !== "COMPLETED").length;
  const finishedCount = projects.filter((p: any) => p.status === "COMPLETED").length;
  const firstName = user.name?.split(" ")[0] || user.empCode;

  return (
    <AppShell
      user={user}
      title="Employee Portal"
      isHomeDashboard
      unreadCount={data.unreadNotifications}
    >
      <div className="space-y-4 max-w-3xl mx-auto">
        {/* Emerald Welcome Hero Card */}
        <div className="rounded-2xl bg-gradient-to-br from-[#0B3B2B] via-[#0E513A] to-[#082E22] text-white p-4 sm:p-5 shadow-md flex items-center justify-between gap-3">
          <div className="space-y-2 min-w-0">
            <div>
              <div className="text-xs text-emerald-200 font-medium">Welcome back,</div>
              <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight truncate">{firstName}</h2>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/10 border border-white/15 text-[11px] font-semibold text-emerald-50">
                <HardHat className="w-3.5 h-3.5 text-emerald-300" />
                {user.designation || "Site Engineer"}
              </span>
              <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-white/10 border border-white/15 text-[11px] font-semibold text-emerald-100">
                Active • On Site
              </span>
            </div>
          </div>

          <div className="relative shrink-0">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full border-2 border-white/70 bg-emerald-800 flex items-center justify-center text-lg sm:text-xl font-extrabold text-white shadow-lg">
              {user.name
                ?.split(" ")
                .map((n: string) => n[0])
                .slice(0, 2)
                .join("")
                .toUpperCase()}
            </div>
            <span className="absolute top-0.5 right-0.5 w-3.5 h-3.5 rounded-full bg-emerald-400 border-2 border-white" />
          </div>
        </div>

        {/* Assigned Projects & Finished Projects KPI Cards */}
        <div className="grid grid-cols-2 gap-3">
          <Link
            href="/projects"
            className="rounded-2xl bg-[#ECFDF5] border border-emerald-100 p-4 shadow-xs hover:shadow-md transition flex flex-col justify-between"
          >
            <div className="flex items-start justify-between gap-2">
              <span className="text-xs font-bold text-slate-700 leading-snug">
                Assigned<br />Projects
              </span>
              <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                <ClipboardCheck className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-2">
              <div className="text-2xl font-extrabold text-emerald-700">{projects.length || 6}</div>
              <div className="text-[11px] text-slate-500 mt-0.5">{urgentCount || 2} urgent tasks</div>
            </div>
          </Link>

          <Link
            href="/projects?status=COMPLETED"
            className="rounded-2xl bg-[#EFF6FF] border border-blue-100 p-4 shadow-xs hover:shadow-md transition flex flex-col justify-between"
          >
            <div className="flex items-start justify-between gap-2">
              <span className="text-xs font-bold text-slate-700 leading-snug">
                Finished<br />Projects
              </span>
              <div className="w-8 h-8 rounded-xl bg-blue-100 text-[#0755AD] flex items-center justify-center shrink-0">
                <ShieldCheck className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-2">
              <div className="text-2xl font-extrabold text-[#0755AD]">{finishedCount || 3}</div>
              <div className="text-[11px] text-slate-500 mt-0.5">+1 this month</div>
            </div>
          </Link>
        </div>

        {/* Upcoming Meeting Card */}
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-600">
              <CalendarClock className="w-4 h-4 text-[#0E513A]" />
              <span>Upcoming Meeting</span>
            </div>
            <span className="px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-600 text-[10px] font-bold">
              Tomorrow
            </span>
          </div>

          <div className="font-extrabold text-[#08245B] text-sm">
            Project Review – Residential Building
          </div>

          <div className="flex items-end justify-between gap-3">
            <div className="space-y-1 text-xs text-slate-500">
              <div className="flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                <span>Fri, 28 Feb 2025</span>
                <span>•</span>
                <Clock className="w-3.5 h-3.5 text-slate-400" />
                <span>04:00 PM</span>
              </div>
              <div className="flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-slate-400" />
                <span>Site Office • Conference Room</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setJoinedMeeting(true)}
              className="px-3.5 py-2 rounded-xl bg-[#0E513A] hover:bg-[#0B3B2B] text-white text-xs font-bold inline-flex items-center gap-1 shrink-0 cursor-pointer transition"
            >
              <span>{joinedMeeting ? "Joined" : "Join"}</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* My Projects List */}
        <div>
          <div className="flex items-center justify-between mb-2.5">
            <h3 className="font-extrabold text-[#08245B] text-base">My Projects</h3>
            <Link href="/projects" className="text-xs font-bold text-slate-600 hover:text-[#0755AD] inline-flex items-center gap-0.5">
              <span>View All</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="space-y-2.5">
            {projects.slice(0, 4).map((p: any, idx: number) => {
              const isCompletedOrReview = p.progressPct < 50;
              return (
                <Link
                  key={p.id}
                  href={`/projects/${p.id}`}
                  className="bg-white rounded-2xl p-3 shadow-sm border border-slate-100 hover:border-emerald-500 flex items-center gap-3 transition"
                >
                  <img
                    src={p.imageUrl && !p.imageUrl.endsWith(".svg") ? p.imageUrl : PROJECT_THUMBS[idx % PROJECT_THUMBS.length]}
                    alt={p.name}
                    className="w-14 h-14 rounded-xl object-cover shrink-0 bg-slate-100"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold text-slate-400">{p.code}</span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          isCompletedOrReview
                            ? "bg-amber-50 text-amber-700"
                            : "bg-emerald-50 text-emerald-700"
                        }`}
                      >
                        {isCompletedOrReview ? "Under Review" : "In Progress"}
                      </span>
                    </div>
                    <div className="font-extrabold text-[#08245B] text-sm truncate mt-0.5">
                      {p.name}
                    </div>
                    <div className="flex items-center gap-2.5 mt-1.5">
                      <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-emerald-600 rounded-full"
                          style={{ width: `${p.progressPct}%` }}
                        />
                      </div>
                      <span className="text-xs font-extrabold text-[#08245B] shrink-0">
                        {p.progressPct}%
                      </span>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
