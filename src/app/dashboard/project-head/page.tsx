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
    { label: "My Projects", href: "/projects", icon: "Building2", primary: true },
    { label: "Raise Indent", href: "/workspace/PH/raise-material-indent", icon: "ShoppingCart" },
    { label: "Material Indents", href: "/workspace/PH/material-indents", icon: "FileText" },
    { label: "Indent Tracking", href: "/workspace/PH/indent-tracking", icon: "Truck" },
    { label: "Confirm Materials", href: "/workspace/PH/verify-material-receipt", icon: "ClipboardCheck" },
    { label: "Contractors", href: "/workspace/PH/contractors", icon: "Users" },
    { label: "Contractor Request", href: "/workspace/PH/contractor-payment-request", icon: "IndianRupee" },
    { label: "Request Payment", href: "/workspace/PH/project-payment-requests", icon: "Wallet" },
    { label: "Assigned Tasks", href: "/tasks", icon: "CheckSquare" },
    { label: "Site Progress", href: "/workspace/PH/update-project-progress", icon: "HardHat" },
    { label: "My Cash", href: "/workspace/PH/my-cash-holding", icon: "Landmark" },
    { label: "Reports", href: "/reports", icon: "FileBarChart" },
  ];

  return (
    <AppShell user={data.user} title="Project Head" isHomeDashboard unreadCount={data.unreadNotifications}>
      <RoleGridDashboard roleTitle="Project Head" subtitle="Multi-Project Execution & Oversight" userName={data.user.name} tiles={tiles} />
    </AppShell>
  );
}
