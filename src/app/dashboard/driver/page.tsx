"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import { RoleGridDashboard } from "@/components/RoleGridDashboard";

export default function DriverDashboard() {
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
    { label: "Dashboard", href: "/fleet/trips", icon: "BarChart3", primary: true },
    { label: "My Trips", href: "/fleet/trips", icon: "MapPin" },
    { label: "Vehicle", href: "/fleet/vehicle", icon: "Car" },
    { label: "Fuel Entry", href: "/fleet/fuel", icon: "Fuel" },
    { label: "Maintenance", href: "/fleet/vehicle", icon: "Wrench" },
    { label: "Documents", href: "/documents", icon: "FileText" },
    { label: "Attendance", href: "/employees/attendance", icon: "CalendarCheck" },
    { label: "Requests", href: "/employees/leave", icon: "ClipboardList" },
    { label: "Messages", href: "/notifications", icon: "MessageSquare" },
    { label: "Help & Support", href: "/more", icon: "HelpCircle" },
    { label: "Profile", href: "/profile", icon: "User" },
    { label: "Settings", href: "/more", icon: "Settings" },
  ];

  return (
    <AppShell user={data.user} title="Driver" isHomeDashboard unreadCount={data.unreadNotifications}>
      <RoleGridDashboard roleTitle="Driver" subtitle="Vehicle Operations • Trip • Fuel • Maintenance" userName={data.user.name} tiles={tiles}>
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 flex items-center justify-between">
          <div>
            <div className="text-xs text-slate-500">Assigned Vehicle</div>
            <div className="font-extrabold text-[#08245B] text-sm">TS 09 AB 1234 • Innova Crysta</div>
          </div>
          <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold">Fuel: 78%</span>
        </div>
      </RoleGridDashboard>
    </AppShell>
  );
}
