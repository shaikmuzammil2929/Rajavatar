"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import { RoleGridDashboard } from "@/components/RoleGridDashboard";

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

  const tiles = [
    { label: "Dashboard", href: "/employees", icon: "BarChart3", primary: true },
    { label: "Employees", href: "/employees", icon: "Users" },
    { label: "Attendance", href: "/employees/attendance", icon: "CalendarCheck" },
    { label: "Leave Management", href: "/employees/leave", icon: "Umbrella" },
    { label: "Payroll", href: "/employees/payroll", icon: "IndianRupee" },
    { label: "Recruitment", href: "/employees", icon: "UserPlus" },
    { label: "Onboarding", href: "/employees", icon: "UserCheck" },
    { label: "Performance", href: "/reports", icon: "Award" },
    { label: "Training", href: "/tasks", icon: "GraduationCap" },
    { label: "Documents", href: "/documents", icon: "FolderOpen" },
    { label: "Compliance", href: "/reports", icon: "ShieldCheck" },
    { label: "Settings", href: "/more", icon: "Settings" },
  ];

  return (
    <AppShell user={data.user} title="HR Administrator" isHomeDashboard unreadCount={data.unreadNotifications}>
      <RoleGridDashboard roleTitle="HR Administrator" subtitle="People • Attendance • Payroll • Compliance" userName={data.user.name} tiles={tiles} />
    </AppShell>
  );
}
