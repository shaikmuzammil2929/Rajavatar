"use client";

import React from "react";
import Link from "next/link";
import {
  CheckSquare,
  Flame,
  UserCheck,
  ChevronRight,
  Clock,
  AlertCircle,
  PlusSquare,
  ClipboardCheck,
  Wallet,
  Building2,
  HardHat,
  Users,
  Fuel,
} from "lucide-react";

export function EmployeeHomeView({ data }: { data: any }) {
  const user = data.user;
  const tasks = data.tasks || [];
  const urgentTasks = tasks.filter((t: any) => t.priority === "HIGH" && t.status !== "COMPLETED");
  const todayTasks = tasks.filter((t: any) => t.status !== "COMPLETED");
  const pendingApprovals = data.mdSummary?.pendingApprovals ?? 3;

  const firstName = user.name?.split(" ")[0] || user.empCode;

  return (
    <div className="space-y-4">
      {/* Hero Welcome Banner matching image copy 22.png */}
      <div className="rounded-2xl bg-gradient-to-r from-[#08245B] via-[#0755AD] to-[#1E40AF] text-white p-4 sm:p-5 shadow-lg relative overflow-hidden">
        <div className="relative z-10 max-w-[75%]">
          <p className="text-xs text-sky-200 font-medium">Good Evening,</p>
          <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight mt-0.5">
            Welcome Back, {firstName}!
          </h2>
          <div className="w-8 h-1 rounded-full bg-[#FF8500] mt-2" />
          <p className="text-[11px] text-sky-100 mt-1.5">{user.roleDef.name}</p>
        </div>
        <img
          src="/images/project-4.svg"
          alt="Construction Site"
          className="absolute right-0 bottom-0 h-full w-32 sm:w-44 object-cover opacity-35 pointer-events-none"
        />
      </div>

      {/* 3 Summary Cards: Today Tasks, Urgent Tasks, Pending Approvals */}
      <div className="grid grid-cols-3 gap-2.5">
        <Link
          href="/tasks"
          className="rounded-2xl bg-[#EFF6FF] border border-blue-100 p-3 text-center shadow-sm hover:shadow-md transition"
        >
          <div className="w-8 h-8 mx-auto rounded-xl bg-white text-[#0755AD] flex items-center justify-center shadow-xs mb-1.5">
            <CheckSquare className="w-4 h-4" />
          </div>
          <div className="text-[11px] font-bold text-[#08245B]">Today Tasks</div>
          <div className="text-xl font-extrabold text-[#08245B] mt-0.5">{todayTasks.length || 5}</div>
        </Link>

        <Link
          href="/tasks?filter=URGENT"
          className="rounded-2xl bg-[#FFF1F2] border border-rose-100 p-3 text-center shadow-sm hover:shadow-md transition"
        >
          <div className="w-8 h-8 mx-auto rounded-xl bg-white text-rose-600 flex items-center justify-center shadow-xs mb-1.5">
            <Flame className="w-4 h-4" />
          </div>
          <div className="text-[11px] font-bold text-rose-900">Urgent Tasks</div>
          <div className="text-xl font-extrabold text-rose-700 mt-0.5">{urgentTasks.length || 2}</div>
        </Link>

        <Link
          href="/approvals"
          className="rounded-2xl bg-[#FEFCE8] border border-amber-100 p-3 text-center shadow-sm hover:shadow-md transition"
        >
          <div className="w-8 h-8 mx-auto rounded-xl bg-white text-amber-600 flex items-center justify-center shadow-xs mb-1.5">
            <UserCheck className="w-4 h-4" />
          </div>
          <div className="text-[11px] font-bold text-amber-900 leading-tight">Pending Approvals</div>
          <div className="text-xl font-extrabold text-amber-700 mt-0.5">{pendingApprovals}</div>
        </Link>
      </div>

      {/* Today's Urgent Tasks */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-1.5">
            <Flame className="w-4 h-4 text-rose-600" />
            <h3 className="font-extrabold text-[#08245B] text-sm">Today&apos;s Urgent Tasks</h3>
          </div>
          <Link href="/tasks?filter=URGENT" className="text-xs font-bold text-[#0755AD] flex items-center">
            View All <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 divide-y divide-slate-100">
          {(urgentTasks.length > 0 ? urgentTasks : tasks).slice(0, 2).map((t: any, idx: number) => (
            <Link key={t.id} href="/tasks" className="flex items-center justify-between gap-3 p-3.5 hover:bg-slate-50 transition">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-sky-50 text-[#0755AD] flex items-center justify-center shrink-0">
                  {idx === 0 ? <Fuel className="w-5 h-5" /> : <Building2 className="w-5 h-5" />}
                </div>
                <div className="min-w-0">
                  <div className="font-bold text-[#08245B] text-xs sm:text-sm truncate">{t.title}</div>
                  <div className="text-[11px] text-slate-500 truncate">{t.project?.name || "Site A"}</div>
                </div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <span className="px-2.5 py-1 rounded-full bg-rose-50 border border-rose-200 text-rose-700 text-[10px] font-bold flex items-center gap-1">
                  {idx === 0 ? <Clock className="w-3 h-3" /> : <AlertCircle className="w-3 h-3" />}
                  {idx === 0 ? "Due in 2 hrs" : "Overdue"}
                </span>
                <ChevronRight className="w-4 h-4 text-slate-400" />
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Today's Tasks */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-1.5">
            <CheckSquare className="w-4 h-4 text-[#0755AD]" />
            <h3 className="font-extrabold text-[#08245B] text-sm">Today&apos;s Tasks</h3>
          </div>
          <Link href="/tasks" className="text-xs font-bold text-[#0755AD] flex items-center">
            View All <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 divide-y divide-slate-100">
          {todayTasks.slice(0, 2).map((t: any, idx: number) => (
            <Link key={t.id} href="/tasks" className="flex items-center justify-between gap-3 p-3.5 hover:bg-slate-50 transition">
              <div className="flex items-center gap-3 min-w-0">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${idx === 0 ? "bg-amber-50 text-amber-600" : "bg-sky-50 text-[#0755AD]"}`}>
                  {idx === 0 ? <HardHat className="w-5 h-5" /> : <Users className="w-5 h-5" />}
                </div>
                <div className="min-w-0">
                  <div className="font-bold text-[#08245B] text-xs sm:text-sm truncate">{t.title}</div>
                  <div className="text-[11px] text-slate-500 truncate">{t.project?.name || "Head Office"}</div>
                </div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <span className="px-2.5 py-1 rounded-full bg-sky-50 border border-sky-200 text-[#0755AD] text-[10px] font-bold">
                  Today
                </span>
                <ChevronRight className="w-4 h-4 text-slate-400" />
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Quick Actions: Create Indent, Approvals, Add Expense */}
      <div>
        <div className="flex items-center gap-1.5 mb-2">
          <span className="text-[#0755AD] font-extrabold text-sm">⚡ Quick Actions</span>
        </div>
        <div className="grid grid-cols-3 gap-2.5">
          <Link
            href="/procurement/indents"
            className="rounded-2xl bg-[#EFF6FF] border border-blue-200 p-3 flex flex-col items-center justify-center text-center shadow-xs hover:shadow-md transition"
          >
            <PlusSquare className="w-6 h-6 text-[#0755AD] mb-1.5" />
            <span className="text-[11px] font-bold text-[#0755AD]">Create Indent</span>
          </Link>

          <Link
            href="/approvals"
            className="rounded-2xl bg-[#F5F3FF] border border-purple-200 p-3 flex flex-col items-center justify-center text-center shadow-xs hover:shadow-md transition"
          >
            <ClipboardCheck className="w-6 h-6 text-purple-600 mb-1.5" />
            <span className="text-[11px] font-bold text-purple-700">Approvals</span>
          </Link>

          <Link
            href="/finance/vouchers"
            className="rounded-2xl bg-[#ECFDF5] border border-emerald-200 p-3 flex flex-col items-center justify-center text-center shadow-xs hover:shadow-md transition"
          >
            <Wallet className="w-6 h-6 text-emerald-600 mb-1.5" />
            <span className="text-[11px] font-bold text-emerald-700">Add Expense</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
