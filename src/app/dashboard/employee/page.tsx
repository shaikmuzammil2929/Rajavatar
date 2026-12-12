"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import { RoleGridDashboard } from "@/components/RoleGridDashboard";

export default function GeneralEmployeeDashboard() {
  const router = useRouter();
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    fetch("/api/dashboard").then(async (r) => {
      if (r.status === 401) return router.push("/login");
      setData(await r.json());
    });
  }, [router]);

  if (!data) return null;

  const tiles = [
    { label: "Dashboard", href: "/tasks", icon: "BarChart3", primary: true },
    { label: "Attendance", href: "/employees/attendance", icon: "CalendarCheck" },
    { label: "My Tasks", href: "/tasks", icon: "CheckSquare" },
    { label: "Work Schedule", href: "/tasks", icon: "ClipboardList" },
    { label: "Site Details", href: "/projects", icon: "MapPin" },
    { label: "Leave Request", href: "/employees/leave", icon: "Umbrella" },
    { label: "Salary & Payslip", href: "/employees/payroll", icon: "IndianRupee" },
    { label: "Documents", href: "/documents", icon: "FolderOpen" },
    { label: "Announcements", href: "/notifications", icon: "Megaphone" },
    { label: "Help & Support", href: "/more", icon: "HelpCircle" },
    { label: "Profile", href: "/profile", icon: "User" },
    { label: "Settings", href: "/more", icon: "Settings" },
  ];

  return (
    <AppShell user={data.user} title="General Employee" isHomeDashboard unreadCount={data.unreadNotifications}>
      <RoleGridDashboard roleTitle="General Employee" subtitle="Work • Attendance • Tasks • Payroll" userName={data.user.name} tiles={tiles}>
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 flex items-center justify-between">
          <div>
            <div className="text-xs text-slate-500">Today&apos;s Status</div>
            <div className="font-extrabold text-[#08245B] text-sm">{data.user.empCode} • {data.user.name}</div>
          </div>
          <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-200">Present</span>
        </div>
      </RoleGridDashboard>
    </AppShell>
  );
}
