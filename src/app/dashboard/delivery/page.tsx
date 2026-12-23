"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  FileText,
  CheckSquare,
  Truck,
  Wallet,
  CreditCard,
  PackageCheck,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { EmployeeHomeView } from "@/components/EmployeeHomeView";
import { safeFetchJson } from "@/lib/clientFetch";
import { PageLoading, PageError } from "@/components/PageState";

export default function DeliveryDashboard() {
  const router = useRouter();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = async () => {
    setLoading(true);
    setError("");
    const res = await safeFetchJson("/api/dashboard", () => router.push("/login"));
    if (res.error) setError(res.error);
    if (res.data) setData(res.data);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  if (loading) return <PageLoading text="Loading Home..." />;
  if (error || !data) return <PageError error={error || "Session expired."} onRetry={load} onBackToLogin={() => router.push("/login")} />;

  return (
    <AppShell user={data.user} title="Rajavatar Business 360" isHomeDashboard unreadCount={data.unreadNotifications}>
      <div className="space-y-4">
        <EmployeeHomeView data={data} />

        {/* Delivery Executive Procurement, Dispatch & Cash Workflows from PDF */}
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-extrabold text-[#08245B] text-sm">Procurement & Dispatch Actions</h3>
            <Link href="/workspace/DE/my-cash-holding" className="text-xs font-bold text-[#0755AD]">
              My Cash: ₹25,000 →
            </Link>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {[
              { label: "Assigned Indents", href: "/workspace/DE/assigned-indents", icon: FileText },
              { label: "Confirm Vendor", href: "/workspace/DE/vendor-confirmation", icon: PackageCheck },
              { label: "Payment Mode", href: "/workspace/DE/purchase-payment-options", icon: CreditCard },
              { label: "Dispatch Material", href: "/workspace/DE/dispatch-material", icon: Truck },
              { label: "Update Tasks", href: "/tasks", icon: CheckSquare },
              { label: "Confirm Funds", href: "/workspace/DE/confirm-funds-received", icon: Wallet },
            ].map((a) => {
              const Icon = a.icon;
              return (
                <Link
                  key={a.label}
                  href={a.href}
                  className="p-2.5 rounded-xl bg-[#EFF6FF] hover:bg-[#0755AD] hover:text-white text-[#08245B] flex flex-col items-center justify-center text-center transition"
                >
                  <Icon className="w-4 h-4 mb-1" />
                  <span className="text-[10px] font-bold leading-tight">{a.label}</span>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
