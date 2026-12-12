"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import { RoleGridDashboard } from "@/components/RoleGridDashboard";

export default function ProjectHeadDashboard() {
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
    { label: "Dashboard", href: "/projects", icon: "BarChart3", primary: true },
    { label: "Projects", href: "/projects", icon: "Building2" },
    { label: "Site Progress", href: "/site-updates", icon: "HardHat" },
    { label: "Tasks", href: "/tasks", icon: "CheckSquare" },
    { label: "Materials", href: "/procurement/stock", icon: "Package" },
    { label: "Procurement", href: "/procurement", icon: "ShoppingCart" },
    { label: "Workforce", href: "/employees", icon: "Users" },
    { label: "Drawings", href: "/documents", icon: "Ruler" },
    { label: "Reports", href: "/reports", icon: "FileBarChart" },
    { label: "Issues / RFIs", href: "/site-updates", icon: "AlertTriangle" },
    { label: "Approvals", href: "/approvals", icon: "ClipboardCheck" },
    { label: "Settings", href: "/more", icon: "Settings" },
  ];

  return (
    <AppShell user={data.user} title="Project Head" isHomeDashboard unreadCount={data.unreadNotifications}>
      <RoleGridDashboard roleTitle="Project Head" subtitle="Multi-Project Execution & Oversight" userName={data.user.name} tiles={tiles} />
    </AppShell>
  );
}
