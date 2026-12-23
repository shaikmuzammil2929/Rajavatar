"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Users,
  UserPlus,
  CheckSquare,
  FileText,
  Wallet,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";

export default function HrDashboard() {
  const router = useRouter();
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    fetch("/api/dashboard").then(async (r) => {
      if (r.status === 401) return router.push("/login");
      setData(await r.json());
    });
  }, [router]);

  if (!data) return null;

  const kpis = [
    { label: "Employees", value: "16", href: "/workspace/HR/employees", icon: Users, grad: "from-blue-600 via-blue-500 to-cyan-400" },
    { label: "Present Today", value: "14", href: "/workspace/HR/attendance", icon: CheckSquare, grad: "from-emerald-600 via-green-500 to-teal-400" },
    { label: "Absent", value: "2", href: "/workspace/HR/attendance", icon: Users, grad: "from-indigo-600 via-purple-500 to-violet-400" },
    { label: "Leave Requests", value: "3", href: "/workspace/HR/leave-management", icon: CheckSquare, grad: "from-amber-500 via-orange-500 to-yellow-400" },
    { label: "Salary Pending", value: "5", href: "/workspace/HR/payroll", icon: FileText, grad: "from-cyan-600 via-sky-500 to-blue-400" },
    { label: "Office Expenses", value: "2", href: "/workspace/HR/office-expense-request", icon: FileText, grad: "from-rose-600 via-pink-500 to-fuchsia-400" },
  ];

  const quickActions = [
    { label: "Add Employee", href: "/workspace/HR/add-employee", icon: UserPlus },
    { label: "Attendance", href: "/workspace/HR/attendance", icon: CheckSquare },
    { label: "Prepare Payroll", href: "/workspace/HR/prepare-employee-payroll", icon: FileText },
    { label: "Office Request", href: "/workspace/HR/office-expense-request", icon: FileText },
    { label: "Salary Advances", href: "/workspace/HR/salary-advances", icon: Wallet },
    { label: "Manage Leave", href: "/workspace/HR/leave-management", icon: CheckSquare },
  ];

  return (
    <AppShell user={data.user} title="HR Administrator" isHomeDashboard unreadCount={data.unreadNotifications}>
      <div className="space-y-4 max-w-3xl mx-auto">
        <div className="rounded-2xl bg-gradient-to-r from-[#08245B] via-[#0755AD] to-[#1E40AF] text-white p-4 shadow-md">
          <div className="text-xs text-sky-200">Welcome back</div>
          <div className="text-lg font-extrabold">HR Administrator</div>
          <div className="text-[11px] text-sky-100 mt-0.5">People • Attendance • Payroll</div>
        </div>

        <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
          {kpis.map((k) => {
            const Icon = k.icon;
            return (
              <Link
                key={k.label}
                href={k.href}
                className={`rounded-2xl p-3 sm:p-3.5 text-white bg-gradient-to-br ${k.grad} shadow-md hover:scale-[1.02] active:scale-95 transition flex flex-col justify-between min-h-[84px]`}
              >
                <div className="flex items-start justify-between gap-1">
                  <span className="text-lg sm:text-xl font-extrabold">{k.value}</span>
                  <div className="p-1.5 bg-white/20 rounded-full border border-white/30">
                    <Icon className="w-3.5 h-3.5 text-white" />
                  </div>
                </div>
                <div className="text-[10px] sm:text-xs font-semibold text-white/95 leading-tight mt-2">{k.label}</div>
              </Link>
            );
          })}
        </div>

        <div>
          <h3 className="font-extrabold text-[#08245B] text-sm mb-2.5">Quick Actions</h3>
          <div className="grid grid-cols-3 gap-2.5">
            {quickActions.map((q) => {
              const Icon = q.icon;
              return (
                <Link
                  key={q.label}
                  href={q.href}
                  className="bg-white rounded-2xl p-3 shadow-xs border border-slate-100 hover:border-[#0755AD] flex flex-col items-center justify-center text-center transition min-h-[80px]"
                >
                  <Icon className="w-5 h-5 text-[#0755AD] mb-1.5" />
                  <span className="text-[11px] font-bold text-[#08245B] leading-tight">{q.label}</span>
                </Link>
              );
            })}
          </div>
        </div>

        <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 space-y-2.5">
          <span className="inline-block px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700 text-[10px] font-bold">
            Pending MD
          </span>
          <div>
            <div className="font-extrabold text-[#08245B] text-sm">Office Expense Request</div>
            <div className="text-xs text-slate-500 mt-0.5">Stationery • ₹4,500</div>
          </div>
          <Link
            href="/workspace/HR/office-expense-request"
            className="block w-full text-center py-2.5 rounded-full bg-[#0755AD] hover:bg-[#08245B] text-white text-xs font-bold transition"
          >
            View Status
          </Link>
        </div>
      </div>
    </AppShell>
  );
}
