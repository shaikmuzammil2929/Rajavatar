"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import { RoleGridDashboard } from "@/components/RoleGridDashboard";

export default function ProcurementDashboard() {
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
    { label: "Dashboard", href: "/procurement", icon: "BarChart3", primary: true },
    { label: "Purchase Requests", href: "/procurement/indents", icon: "FileText" },
    { label: "Purchase Orders", href: "/procurement/purchase-orders", icon: "ShoppingCart" },
    { label: "Vendors", href: "/procurement/vendors", icon: "Users" },
    { label: "Materials & Stock", href: "/procurement/stock", icon: "Package" },
    { label: "Rate Comparison", href: "/procurement/purchase-orders", icon: "TrendingUp" },
    { label: "Deliveries", href: "/deliveries", icon: "Truck" },
    { label: "Bills & Payments", href: "/procurement/receipts", icon: "IndianRupee" },
    { label: "Reports", href: "/reports", icon: "FileBarChart" },
    { label: "Approvals", href: "/approvals", icon: "ClipboardCheck" },
    { label: "Issues", href: "/site-updates", icon: "AlertTriangle" },
    { label: "Settings", href: "/more", icon: "Settings" },
  ];

  return (
    <AppShell user={data.user} title="Procurement Executive" isHomeDashboard unreadCount={data.unreadNotifications}>
      <RoleGridDashboard roleTitle="Procurement Executive" subtitle="Purchase • Vendors • Materials" userName={data.user.name} tiles={tiles} />
    </AppShell>
  );
}
