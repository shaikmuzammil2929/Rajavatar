"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import { RoleGridDashboard } from "@/components/RoleGridDashboard";

export default function SalesDashboard() {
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
    { label: "Dashboard", href: "/crm/leads", icon: "BarChart3", primary: true },
    { label: "Leads", href: "/crm/leads", icon: "Users" },
    { label: "Site Visits", href: "/crm/visits", icon: "MapPin" },
    { label: "Quotations", href: "/crm/quotations", icon: "FileText" },
    { label: "Follow-ups", href: "/tasks", icon: "PhoneCall" },
    { label: "Sales Orders", href: "/crm/quotations", icon: "ShoppingCart" },
    { label: "Clients", href: "/crm/leads", icon: "Handshake" },
    { label: "Targets", href: "/reports", icon: "Target" },
    { label: "Reports", href: "/reports", icon: "FileBarChart" },
    { label: "Products / Services", href: "/projects", icon: "Building2" },
    { label: "Price List", href: "/crm/quotations", icon: "Tag" },
    { label: "Settings", href: "/more", icon: "Settings" },
  ];

  return (
    <AppShell user={data.user} title="Sales Executive" isHomeDashboard unreadCount={data.unreadNotifications}>
      <RoleGridDashboard roleTitle="Sales Executive" subtitle="Leads • Visits • Quotations • Sales" userName={data.user.name} tiles={tiles} />
    </AppShell>
  );
}
