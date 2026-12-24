"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Users,
  CalendarCheck,
  Umbrella,
  IndianRupee,
  Wallet,
  BarChart3,
  ChevronRight,
  Search,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { getStatusBadgeClass, humanizeStatus } from "@/lib/format";
import { safeFetchJson } from "@/lib/clientFetch";
import { PageLoading, PageError } from "@/components/PageState";
import type { AuthenticatedUser } from "@/lib/auth";

export default function EmployeesPage() {
  const router = useRouter();
  const [user, setUser] = useState<AuthenticatedUser | null>(null);
  const [employees, setEmployees] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadData = async () => {
    setLoading(true);
    setError("");
    const goLogin = () => router.push("/login");
    const [meRes, empRes] = await Promise.all([
      safeFetchJson<{ user: AuthenticatedUser }>("/api/auth/me", goLogin),
      safeFetchJson<{ employees: any[] }>("/api/employees", goLogin),
    ]);
    if (meRes.error || empRes.error) {
      setError(meRes.error || empRes.error || "Failed to load employees.");
      setLoading(false);
      return;
    }
    if (meRes.data) setUser(meRes.data.user);
    if (empRes.data) setEmployees(empRes.data.employees || []);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  if (loading) return <PageLoading text="Loading Employees..." />;
  if (error || !user) {
    return (
      <PageError
        error={error || "Session expired."}
        onRetry={loadData}
        onBackToLogin={() => router.push("/login")}
      />
    );
  }

  const activeCount = employees.filter((e) => e.status === "ACTIVE").length;
  const leaveCount = employees.filter((e) => e.status === "ON_LEAVE").length;
  const inactiveCount = employees.filter((e) => e.status === "INACTIVE" || e.status === "SUSPENDED").length;

  const filtered = employees.filter(
    (e) =>
      e.name.toLowerCase().includes(search.toLowerCase()) ||
      e.empCode.toLowerCase().includes(search.toLowerCase()) ||
      e.designation.toLowerCase().includes(search.toLowerCase())
  );

  const canAddEmp = user.roleCode === "HR_ADMIN" || user.roleCode === "MD_1";

  return (
    <AppShell
      user={user}
      title="Employees"
      hangingAction={canAddEmp ? { label: "Add Employee", href: "/workspace/HR/add-employee" } : undefined}
    >
      {/* 4 Summary Cards matching reference */}
      <div className="grid grid-cols-4 gap-2 mb-4">
        <div className="bg-sky-50 border border-sky-200 rounded-2xl p-2.5 text-center">
          <div className="text-lg sm:text-2xl font-extrabold text-[#0755AD]">{employees.length}</div>
          <div className="text-[10px] font-bold text-slate-600">Total</div>
        </div>
        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-2.5 text-center">
          <div className="text-lg sm:text-2xl font-extrabold text-emerald-700">{activeCount}</div>
          <div className="text-[10px] font-bold text-slate-600">Active</div>
        </div>
        <div className="bg-rose-50 border border-rose-200 rounded-2xl p-2.5 text-center">
          <div className="text-lg sm:text-2xl font-extrabold text-rose-700">{leaveCount}</div>
          <div className="text-[10px] font-bold text-slate-600">On Leave</div>
        </div>
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-2.5 text-center">
          <div className="text-lg sm:text-2xl font-extrabold text-amber-700">{inactiveCount}</div>
          <div className="text-[10px] font-bold text-slate-600">Inactive</div>
        </div>
      </div>

      {/* 6 HR Menu Cards matching reference */}
      <div className="space-y-2 mb-5">
        {[
          { label: "Employee Master", href: "#directory", icon: Users, color: "text-[#0755AD] bg-sky-50" },
          { label: "Attendance", href: "/employees/attendance", icon: CalendarCheck, color: "text-purple-600 bg-purple-50" },
          { label: "Leave Management", href: "/employees/leave", icon: Umbrella, color: "text-amber-600 bg-amber-50" },
          { label: "Payroll", href: "/employees/payroll", icon: IndianRupee, color: "text-emerald-600 bg-emerald-50" },
          { label: "Advance / Claims", href: "/finance/vouchers", icon: Wallet, color: "text-indigo-600 bg-indigo-50" },
          { label: "Performance", href: "/reports", icon: BarChart3, color: "text-orange-600 bg-orange-50" },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.label}
              href={item.href}
              className="bg-white rounded-2xl p-3.5 shadow-sm border border-slate-100 hover:border-[#0755AD] flex items-center justify-between transition"
            >
              <div className="flex items-center gap-3">
                <div className={`w-9 h-9 rounded-xl ${item.color} flex items-center justify-center`}>
                  <Icon className="w-5 h-5" />
                </div>
                <span className="font-extrabold text-[#08245B] text-sm">{item.label}</span>
              </div>
              <ChevronRight className="w-5 h-5 text-slate-400" />
            </Link>
          );
        })}
      </div>

      {/* Employee Directory */}
      <div id="directory" className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
        <h3 className="font-extrabold text-[#08245B] text-sm mb-3">Employee Directory</h3>
        <div className="flex items-center gap-2 bg-slate-50 rounded-xl border border-slate-200 px-3 py-2 mb-3">
          <Search className="w-4 h-4 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by Name / ID / Designation..."
            className="w-full text-sm bg-transparent focus:outline-none"
          />
        </div>
        <div className="space-y-2">
          {filtered.map((e) => (
            <div key={e.id} className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50">
              <div>
                <div className="text-sm font-bold text-[#08245B]">{e.name}</div>
                <div className="text-xs text-slate-500">{e.empCode} • {e.designation}</div>
              </div>
              <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${getStatusBadgeClass(e.status)}`}>
                {humanizeStatus(e.status)}
              </span>
            </div>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
