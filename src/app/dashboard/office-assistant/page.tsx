"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import { RoleGridDashboard } from "@/components/RoleGridDashboard";

export default function OfficeAssistantDashboard() {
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
    { label: "Dashboard", href: "/tasks", icon: "BarChart3", primary: true },
    { label: "My Tasks", href: "/tasks", icon: "CheckSquare" },
    { label: "Visitors", href: "/operations/visitors", icon: "UserCheck" },
    { label: "Office Requests", href: "/operations/requests", icon: "ClipboardList" },
    { label: "Documents", href: "/documents", icon: "FolderOpen" },
    { label: "Supplies & Stock", href: "/procurement/stock", icon: "Package" },
    { label: "Courier & Dispatch", href: "/deliveries", icon: "Truck" },
    { label: "Meeting Support", href: "/operations/visitors", icon: "CalendarCheck" },
    { label: "Announcements", href: "/notifications", icon: "Megaphone" },
    { label: "Contacts", href: "/profile", icon: "Users" },
    { label: "Helpdesk", href: "/operations/requests", icon: "HelpCircle" },
    { label: "Settings", href: "/more", icon: "Settings" },
  ];

  return (
    <AppShell user={data.user} title="Office Assistant" isHomeDashboard unreadCount={data.unreadNotifications}>
      <RoleGridDashboard roleTitle="Office Assistant" subtitle="Office Operations • Support • Coordination" userName={data.user.name} tiles={tiles} />
    </AppShell>
  );
}
