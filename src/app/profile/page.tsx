"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut, ShieldCheck } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { formatINR } from "@/lib/format";
import type { AuthenticatedUser } from "@/lib/auth";

export default function ProfilePage() {
  const router = useRouter();
  const [user, setUser] = useState<AuthenticatedUser | null>(null);

  useEffect(() => {
    fetch("/api/auth/me").then(async (r) => {
      if (r.status === 401) router.push("/login");
      else setUser((await r.json()).user);
    });
  }, [router]);

  if (!user) return null;

  const logout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
  };

  return (
    <AppShell user={user} title="My Profile">
      <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 mb-4 flex items-center gap-4">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#08245B] to-[#0755AD] text-white flex items-center justify-center text-xl font-extrabold">
          {user.name.split(" ").map((n) => n[0]).slice(0, 2).join("")}
        </div>
        <div>
          <h2 className="text-lg font-extrabold text-[#08245B]">{user.name}</h2>
          <p className="text-xs font-semibold text-[#0755AD]">{user.roleDef.name}</p>
          <p className="text-xs text-slate-500 mt-0.5">{user.empCode} • {user.department}</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 space-y-3 text-sm mb-4">
        <div className="flex justify-between py-1.5 border-b border-slate-100">
          <span className="text-slate-500">Email</span>
          <span className="font-bold text-[#08245B]">{user.email}</span>
        </div>
        <div className="flex justify-between py-1.5 border-b border-slate-100">
          <span className="text-slate-500">Mobile</span>
          <span className="font-bold text-[#08245B]">{user.mobile}</span>
        </div>
        <div className="flex justify-between py-1.5 border-b border-slate-100">
          <span className="text-slate-500">Monthly Salary</span>
          <span className="font-bold text-emerald-700">{formatINR(user.salaryMonthly)}</span>
        </div>
        <div className="flex items-center gap-2 pt-1 text-xs text-slate-600">
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          <span>Backend RBAC Verified • {user.projectIds.length} Assigned Projects</span>
        </div>
      </div>

      <button
        onClick={logout}
        className="w-full py-3 rounded-2xl bg-rose-600 text-white font-bold text-sm flex items-center justify-center gap-2 cursor-pointer"
      >
        <LogOut className="w-4 h-4" /> Sign Out
      </button>
    </AppShell>
  );
}
