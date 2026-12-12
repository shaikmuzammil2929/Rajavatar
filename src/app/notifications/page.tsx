"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Bell } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import type { AuthenticatedUser } from "@/lib/auth";

export default function NotificationsPage() {
  const router = useRouter();
  const [user, setUser] = useState<AuthenticatedUser | null>(null);
  const [notifications, setNotifications] = useState<any[]>([]);

  useEffect(() => {
    fetch("/api/dashboard").then(async (r) => {
      if (r.status === 401) return router.push("/login");
      const d = await r.json();
      setUser(d.user);
      setNotifications(d.notifications || []);
    });
  }, [router]);

  if (!user) return null;

  return (
    <AppShell user={user} title="Notifications">
      <div className="space-y-2.5">
        {notifications.map((n) => (
          <Link
            key={n.id}
            href={n.link || "#"}
            className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 flex items-start gap-3 hover:border-[#0755AD] transition"
          >
            <div className="w-9 h-9 rounded-xl bg-amber-50 text-[#FF8500] flex items-center justify-center shrink-0">
              <Bell className="w-5 h-5" />
            </div>
            <div>
              <div className="font-extrabold text-[#08245B] text-sm">{n.title}</div>
              <div className="text-xs text-slate-600 mt-0.5">{n.message}</div>
            </div>
          </Link>
        ))}
        {notifications.length === 0 && (
          <div className="bg-white rounded-2xl p-8 text-center text-sm text-slate-500">
            All caught up! No unread notifications.
          </div>
        )}
      </div>
    </AppShell>
  );
}
