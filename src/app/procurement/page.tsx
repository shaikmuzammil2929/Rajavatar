"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  FileText,
  ShoppingCart,
  Users,
  Package,
  Layers,
  ChevronRight,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { safeFetchJson } from "@/lib/clientFetch";
import { PageLoading, PageError } from "@/components/PageState";
import type { AuthenticatedUser } from "@/lib/auth";

export default function ProcurementPage() {
  const router = useRouter();
  const [user, setUser] = useState<AuthenticatedUser | null>(null);
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadData = async () => {
    setLoading(true);
    setError("");
    const goLogin = () => router.push("/login");
    const [meRes, procRes] = await Promise.all([
      safeFetchJson<{ user: AuthenticatedUser }>("/api/auth/me", goLogin),
      safeFetchJson("/api/procurement", goLogin),
    ]);
    if (meRes.error || procRes.error) {
      setError(meRes.error || procRes.error || "Failed to load procurement.");
      setLoading(false);
      return;
    }
    if (meRes.data) setUser(meRes.data.user);
    if (procRes.data) setData(procRes.data);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  if (loading) return <PageLoading text="Loading Procurement..." />;
  if (error || !user || !data) {
    return (
      <PageError
        error={error || "Session expired."}
        onRetry={loadData}
        onBackToLogin={() => router.push("/login")}
      />
    );
  }

  const pendingCount =
    (data.indents || []).filter((i: any) => i.status === "PENDING_MD").length +
    (data.purchaseOrders || []).filter((p: any) => p.status === "PENDING_APPROVAL").length;

  return (
    <AppShell user={user} title="Procurement">
      {/* 3 Colourful Summary Cards matching reference */}
      <div className="grid grid-cols-3 gap-2.5 mb-4">
        <Link
          href="/procurement/purchase-orders"
          className="rounded-2xl bg-gradient-to-br from-[#0755AD] to-[#0284C7] text-white p-3.5 shadow-md"
        >
          <div className="text-2xl font-extrabold">{(data.purchaseOrders || []).length}</div>
          <div className="text-[11px] font-semibold mt-1">Purchase Orders</div>
        </Link>
        <Link
          href="/approvals"
          className="rounded-2xl bg-gradient-to-br from-[#FF8500] to-[#F59E0B] text-white p-3.5 shadow-md"
        >
          <div className="text-2xl font-extrabold">{pendingCount}</div>
          <div className="text-[11px] font-semibold mt-1">Pending Approvals</div>
        </Link>
        <Link
          href="/procurement/vendors"
          className="rounded-2xl bg-gradient-to-br from-[#7C3AED] to-[#6366F1] text-white p-3.5 shadow-md"
        >
          <div className="text-2xl font-extrabold">{(data.vendors || []).length}</div>
          <div className="text-[11px] font-semibold mt-1">Vendors</div>
        </Link>
      </div>

      {/* 5 Clickable Module Cards */}
      <div className="space-y-2.5">
        {[
          { label: "Material Indents", href: "/procurement/indents", icon: FileText, color: "text-teal-600 bg-teal-50", count: `${(data.indents || []).length} Requests` },
          { label: "Purchase Orders", href: "/procurement/purchase-orders", icon: ShoppingCart, color: "text-[#FF8500] bg-orange-50", count: `${(data.purchaseOrders || []).length} Orders` },
          { label: "Vendors", href: "/procurement/vendors", icon: Users, color: "text-purple-600 bg-purple-50", count: `${(data.vendors || []).length} Active` },
          { label: "Material Receipts", href: "/procurement/receipts", icon: Package, color: "text-amber-600 bg-amber-50", count: `${(data.receipts || []).filter((r: any) => r.status === "PENDING_VERIFICATION").length} Pending` },
          { label: "Stock Summary", href: "/procurement/stock", icon: Layers, color: "text-emerald-600 bg-emerald-50", count: `${(data.materials || []).length} Items` },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.label}
              href={item.href}
              className="bg-white rounded-2xl p-3.5 shadow-sm border border-slate-100 hover:border-[#0755AD] flex items-center justify-between transition"
            >
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-xl ${item.color} flex items-center justify-center`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <div className="font-extrabold text-[#08245B] text-sm">{item.label}</div>
                  <div className="text-xs text-slate-500">{item.count}</div>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-slate-400" />
            </Link>
          );
        })}
      </div>
    </AppShell>
  );
}
