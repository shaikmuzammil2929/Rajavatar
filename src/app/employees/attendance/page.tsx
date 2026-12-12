"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { getStatusBadgeClass, humanizeStatus } from "@/lib/format";
import type { AuthenticatedUser } from "@/lib/auth";

export default function AttendancePage() {
  const router = useRouter();
  const [user, setUser] = useState<AuthenticatedUser | null>(null);
  const [attendance, setAttendance] = useState<any[]>([]);
  const [toast, setToast] = useState("");

  const load = async () => {
    const [meRes, empRes] = await Promise.all([fetch("/api/auth/me"), fetch("/api/employees")]);
    if (meRes.status === 401) return router.push("/login");
    setUser((await meRes.json()).user);
    setAttendance((await empRes.json()).attendance || []);
  };

  useEffect(() => {
    load();
  }, []);

  const markToday = async () => {
    const res = await fetch("/api/employees", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "MARK_ATTENDANCE", status: "PRESENT" }),
    });
    if (res.ok) {
      setToast("Today's attendance marked as Present!");
      await load();
    }
  };

  if (!user) return null;

  return (
    <AppShell user={user} title="Attendance" backHref="/employees">
      {toast && <div className="mb-3 p-3 rounded-xl bg-emerald-600 text-white text-xs font-bold">{toast}</div>}

      <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 mb-4 flex items-center justify-between">
        <div>
          <div className="text-xs text-slate-500">Today&apos;s Check-In</div>
          <div className="text-base font-extrabold text-[#08245B]">{user.name}</div>
        </div>
        <button
          onClick={markToday}
          className="px-4 py-2 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
        >
          <CheckCircle2 className="w-4 h-4" /> Mark Present
        </button>
      </div>

      <div className="space-y-2.5">
        {attendance.map((a) => (
          <div key={a.id} className="bg-white rounded-2xl p-3.5 shadow-sm border border-slate-100 flex items-center justify-between">
            <div>
              <div className="font-extrabold text-[#08245B] text-sm">{a.user?.name || user.name}</div>
              <div className="text-xs text-slate-500">{a.date} • {a.checkIn || "09:00 AM"} – {a.checkOut || "06:00 PM"}</div>
            </div>
            <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${getStatusBadgeClass(a.status)}`}>
              {humanizeStatus(a.status)}
            </span>
          </div>
        ))}
      </div>
    </AppShell>
  );
}
