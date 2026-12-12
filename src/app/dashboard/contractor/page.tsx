"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import { RoleGridDashboard } from "@/components/RoleGridDashboard";

export default function ContractorDashboard() {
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
    { label: "Dashboard", href: "/contractor/work-orders", icon: "BarChart3", primary: true },
    { label: "Work Orders", href: "/contractor/work-orders", icon: "ClipboardList" },
    { label: "Projects", href: "/projects", icon: "Building2" },
    { label: "Subcontracts", href: "/contractor/work-orders", icon: "Handshake" },
    { label: "Resources", href: "/tasks", icon: "Users" },
    { label: "Material Requests", href: "/procurement/indents", icon: "ShoppingCart" },
    { label: "Site Updates", href: "/site-updates", icon: "Camera" },
    { label: "Progress", href: "/projects", icon: "TrendingUp" },
    { label: "Billing & Payments", href: "/contractor/billing", icon: "IndianRupee" },
    { label: "Documents", href: "/documents", icon: "FolderOpen" },
    { label: "Compliance", href: "/documents", icon: "ShieldCheck" },
    { label: "Settings", href: "/more", icon: "Settings" },
  ];

  return (
    <AppShell user={data.user} title="Contractor" isHomeDashboard unreadCount={data.unreadNotifications}>
      <RoleGridDashboard roleTitle="Contractor" subtitle="Projects • Work Orders • Teams • Billing" userName={data.user.name} tiles={tiles} />
    </AppShell>
  );
}
