"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import { RoleGridDashboard } from "@/components/RoleGridDashboard";

export default function MarketingDashboard() {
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
    { label: "Dashboard", href: "/marketing/campaigns", icon: "BarChart3", primary: true },
    { label: "Campaigns", href: "/marketing/campaigns", icon: "Megaphone" },
    { label: "Leads", href: "/crm/leads", icon: "Users" },
    { label: "Activities", href: "/tasks", icon: "CalendarCheck" },
    { label: "Social Media", href: "/marketing/campaigns", icon: "Share2" },
    { label: "Communications", href: "/notifications", icon: "Mail" },
    { label: "Brand & Promotions", href: "/marketing/campaigns", icon: "TrendingUp" },
    { label: "Targets", href: "/reports", icon: "Target" },
    { label: "Reports", href: "/reports", icon: "FileBarChart" },
    { label: "Marketing Assets", href: "/documents", icon: "ImageIcon" },
    { label: "Content Library", href: "/documents", icon: "FileText" },
    { label: "Settings", href: "/more", icon: "Settings" },
  ];

  return (
    <AppShell user={data.user} title="Marketing Executive" isHomeDashboard unreadCount={data.unreadNotifications}>
      <RoleGridDashboard roleTitle="Marketing Executive" subtitle="Digital Marketing • Promotions • Leads" userName={data.user.name} tiles={tiles} />
    </AppShell>
  );
}
