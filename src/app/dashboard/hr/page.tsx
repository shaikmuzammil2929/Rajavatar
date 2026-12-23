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
    { label: "Employees", href: "/employees", icon: "Users", primary: true },
    { label: "Add Employee", href: "/workspace/HR/add-employee", icon: "UserPlus" },
    { label: "Attendance", href: "/employees/attendance", icon: "CalendarCheck" },
    { label: "Leave Requests", href: "/employees/leave", icon: "Umbrella" },
    { label: "Payroll", href: "/employees/payroll", icon: "IndianRupee" },
    { label: "Prepare Payroll", href: "/workspace/HR/prepare-payroll", icon: "FileText" },
    { label: "Office Expense", href: "/workspace/HR/office-expense-request", icon: "Wallet" },
    { label: "Salary Advances", href: "/workspace/HR/salary-advances", icon: "IndianRupee" },
    { label: "My Cash", href: "/workspace/HR/my-cash-holding", icon: "Landmark" },
    { label: "Tasks", href: "/tasks", icon: "CheckSquare" },
    { label: "HR Reports", href: "/workspace/HR/hr-reports", icon: "FileBarChart" },
    { label: "Settings", href: "/profile", icon: "Settings" },
  ];

  return (
    <AppShell user={data.user} title="HR Administrator" isHomeDashboard unreadCount={data.unreadNotifications}>
      <RoleGridDashboard roleTitle="HR Administrator" subtitle="People • Attendance • Payroll • Compliance" userName={data.user.name} tiles={tiles} />
    </AppShell>
  );
}
