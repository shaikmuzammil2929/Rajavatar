"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import { formatINR, getStatusBadgeClass } from "@/lib/format";
import type { AuthenticatedUser } from "@/lib/auth";

export default function PayrollPage() {
  const router = useRouter();
  const [user, setUser] = useState<AuthenticatedUser | null>(null);
  const [payroll, setPayroll] = useState<any[]>([]);

  useEffect(() => {
    Promise.all([fetch("/api/auth/me"), fetch("/api/employees")]).then(
      async ([meRes, empRes]) => {
        if (meRes.status === 401) return router.push("/login");
        setUser((await meRes.json()).user);
        setPayroll((await empRes.json()).payroll || []);
      }
    );
  }, [router]);

  if (!user) return null;

  const canPrepare = user.roleCode === "HR_ADMIN" || user.roleCode === "MD_1";

  return (
    <AppShell
      user={user}
      title="Salary & Payslips"
      backHref="/employees"
      hangingAction={canPrepare ? { label: "Prepare Payroll", href: "/workspace/HR/prepare-employee-payroll" } : undefined}
    >
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 mb-4 flex items-center justify-between">
        <div>
          <div className="text-xs text-slate-500">Monthly Base Salary</div>
          <div className="text-2xl font-extrabold text-emerald-700">{formatINR(user.salaryMonthly)}</div>
        </div>
        <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-200">
          Active Payroll
        </span>
      </div>

      <div className="space-y-2.5">
        {payroll.map((p) => (
          <div key={p.id} className="bg-white rounded-2xl p-3.5 shadow-sm border border-slate-100 flex items-center justify-between">
            <div>
              <div className="font-extrabold text-[#08245B] text-sm">{p.month} {p.year} — {p.user?.name}</div>
              <div className="text-xs text-slate-500">Basic: {formatINR(p.basicPay)} • Allowances: {formatINR(p.allowances)}</div>
            </div>
            <div className="text-right">
              <div className="text-sm font-extrabold text-[#08245B]">{formatINR(p.netPay)}</div>
              <span className={`inline-block mt-0.5 px-2 py-0.5 rounded-full text-[10px] font-bold border ${getStatusBadgeClass(p.status)}`}>
                {p.status}
              </span>
            </div>
          </div>
        ))}
      </div>
    </AppShell>
  );
}
