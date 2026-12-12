"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import { RoleGridDashboard } from "@/components/RoleGridDashboard";

export default function DeliveryDashboard() {
  const router = useRouter();
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    fetch("/api/dashboard").then(async (r) => {
      if (r.status === 401) return router.push("/login");
      setData(await r.json());
    });
  }, [router]);

  if (!data) return null;

  const deliveries = data.deliveries || [];
  const delivered = deliveries.filter((d: any) => d.status === "DELIVERED").length;
  const inProgress = deliveries.filter((d: any) => d.status === "IN_PROGRESS").length;
  const pending = deliveries.filter((d: any) => d.status === "PENDING").length;

  const tiles = [
    { label: "Dashboard", href: "/deliveries", icon: "BarChart3", primary: true },
    { label: "My Deliveries", href: "/deliveries", icon: "Truck" },
    { label: "Pickup Orders", href: "/deliveries?tab=PENDING", icon: "Package" },
    { label: "Live Tracking", href: "/deliveries", icon: "MapPin" },
    { label: "Deliveries History", href: "/deliveries?tab=DELIVERED", icon: "History" },
    { label: "POD (Proof)", href: "/deliveries", icon: "FileCheck" },
    { label: "Vehicle & Fuel", href: "/fleet/vehicle", icon: "Fuel" },
    { label: "Issues", href: "/site-updates", icon: "AlertTriangle" },
    { label: "Settings", href: "/more", icon: "Settings" },
  ];

  return (
    <AppShell user={data.user} title="Delivery Executive" isHomeDashboard unreadCount={data.unreadNotifications}>
      <RoleGridDashboard roleTitle="Delivery Executive" subtitle="Material Delivery & Site Dispatch" userName={data.user.name} tiles={tiles}>
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
          <div className="text-xs font-extrabold text-[#08245B] mb-2">Today&apos;s Summary</div>
          <div className="grid grid-cols-4 gap-2 text-center">
            <div className="p-2 rounded-xl bg-sky-50"><div className="text-lg font-extrabold text-[#0755AD]">{deliveries.length}</div><div className="text-[10px]">Assigned</div></div>
            <div className="p-2 rounded-xl bg-emerald-50"><div className="text-lg font-extrabold text-emerald-700">{delivered}</div><div className="text-[10px]">Delivered</div></div>
            <div className="p-2 rounded-xl bg-amber-50"><div className="text-lg font-extrabold text-amber-700">{inProgress}</div><div className="text-[10px]">In Progress</div></div>
            <div className="p-2 rounded-xl bg-rose-50"><div className="text-lg font-extrabold text-rose-700">{pending}</div><div className="text-[10px]">Pending</div></div>
          </div>
        </div>
      </RoleGridDashboard>
    </AppShell>
  );
}
