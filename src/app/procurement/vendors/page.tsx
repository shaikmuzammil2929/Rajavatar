"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import {
  Users,
  ShoppingCart,
  CreditCard,
  FileText,
  Clock,
  Plus,
  Package,
  IndianRupee,
  BarChart3,
  X,
  Calendar,
  CheckCircle2,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { formatINR, getStatusBadgeClass, humanizeStatus } from "@/lib/format";
import { safeFetchJson } from "@/lib/clientFetch";
import { PageLoading, PageError } from "@/components/PageState";
import type { AuthenticatedUser } from "@/lib/auth";

const PURCHASE_BREAKDOWN = [
  { name: "Materials", value: 56, color: "#16A34A" },
  { name: "Services", value: 24, color: "#0755AD" },
  { name: "Equipment", value: 12, color: "#FF8500" },
  { name: "Others", value: 8, color: "#7C3AED" },
];

export default function VendorsPage() {
  const router = useRouter();
  const [user, setUser] = useState<AuthenticatedUser | null>(null);
  const [vendors, setVendors] = useState<any[]>([]);
  const [pos, setPos] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [name, setName] = useState("");
  const [categories, setCategories] = useState("Cement, Steel");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [selectedVendor, setSelectedVendor] = useState<any | null>(null);

  const load = async () => {
    setLoading(true);
    setError("");
    const goLogin = () => router.push("/login");
    const [meRes, procRes] = await Promise.all([
      safeFetchJson<{ user: AuthenticatedUser }>("/api/auth/me", goLogin),
      safeFetchJson<{ vendors: any[]; purchaseOrders: any[] }>("/api/procurement", goLogin),
    ]);
    if (meRes.error || procRes.error) {
      setError(meRes.error || procRes.error || "Failed to load vendors.");
      setLoading(false);
      return;
    }
    if (meRes.data) setUser(meRes.data.user);
    if (procRes.data) {
      setVendors(procRes.data.vendors || []);
      setPos(procRes.data.purchaseOrders || []);
    }
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/procurement", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ action: "CREATE_VENDOR", name, categories, phone, address }),
    });
    if (res.ok) {
      setModalOpen(false);
      setName("");
      setPhone("");
      setAddress("");
      await load();
    }
  };

  if (loading) return <PageLoading text="Loading Vendor Management..." />;
  if (error || !user) {
    return <PageError error={error || "Session expired."} onRetry={load} onBackToLogin={() => router.push("/login")} />;
  }

  const totalPurchases = vendors.reduce((s, v) => s + (v.totalPurchases || 0), 0);
  const totalPayments = vendors.reduce((s, v) => s + (v.totalPayments || 0), 0);
  const totalDue = vendors.reduce((s, v) => s + (v.outstandingBalance || 0), 0);
  const dueVendorsCount = vendors.filter((v) => v.outstandingBalance > 0).length;
  const canEdit = user.roleCode !== "MD_2";

  return (
    <AppShell
      user={user}
      title="Vendor Management"
      backHref="/dashboard/md"
      hangingAction={canEdit ? { label: "Add Vendor", onClick: () => setModalOpen(true) } : undefined}
    >
      {/* Header Strip */}
      <div className="flex items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-white shadow-xs border border-slate-100 flex items-center justify-center text-[#0755AD] shrink-0">
            <Users className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h2 className="text-lg font-extrabold text-[#08245B] truncate">Vendor Management</h2>
            <p className="text-[11px] text-slate-500 truncate">Manage vendors, purchases, payments and dues</p>
          </div>
        </div>
        {canEdit && (
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="px-3.5 py-2 rounded-full bg-gradient-to-r from-[#FF9500] to-[#FF6B00] text-white text-xs font-bold shadow-md flex items-center gap-1 shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Add Vendor
          </button>
        )}
      </div>

      {/* 5 Colorful KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 mb-4">
        <div className="rounded-2xl bg-gradient-to-br from-[#0284C7] to-[#0755AD] text-white p-3 shadow-sm flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-white/20"><Users className="w-4 h-4" /></div>
          <div>
            <div className="text-lg font-extrabold leading-none">{vendors.length}</div>
            <div className="text-[10px] font-semibold mt-1">Total Vendors</div>
          </div>
        </div>
        <div className="rounded-2xl bg-gradient-to-br from-[#16A34A] to-[#0D9488] text-white p-3 shadow-sm flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-white/20"><ShoppingCart className="w-4 h-4" /></div>
          <div>
            <div className="text-lg font-extrabold leading-none">{formatINR(totalPurchases, true)}</div>
            <div className="text-[10px] font-semibold mt-1">Total Purchases</div>
          </div>
        </div>
        <div className="rounded-2xl bg-gradient-to-br from-[#7C3AED] to-[#6366F1] text-white p-3 shadow-sm flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-white/20"><CreditCard className="w-4 h-4" /></div>
          <div>
            <div className="text-lg font-extrabold leading-none">{formatINR(totalPayments, true)}</div>
            <div className="text-[10px] font-semibold mt-1">Total Payments</div>
          </div>
        </div>
        <div className="rounded-2xl bg-gradient-to-br from-[#FF8500] to-[#EA580C] text-white p-3 shadow-sm flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-white/20"><FileText className="w-4 h-4" /></div>
          <div>
            <div className="text-lg font-extrabold leading-none">{formatINR(totalDue, true)}</div>
            <div className="text-[10px] font-semibold mt-1">Total Due</div>
          </div>
        </div>
        <div className="col-span-2 sm:col-span-1 rounded-2xl bg-gradient-to-br from-[#EC4899] to-[#E11D48] text-white p-3 shadow-sm flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-white/20"><Clock className="w-4 h-4" /></div>
          <div>
            <div className="text-lg font-extrabold leading-none">{dueVendorsCount}</div>
            <div className="text-[10px] font-semibold mt-1">Due Vendors</div>
          </div>
        </div>
      </div>

      {/* Purchase Summary Donut + Vendor Dues Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5 mb-4">
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
          <h3 className="font-extrabold text-[#08245B] text-sm mb-2 flex items-center gap-1.5">
            <ShoppingCart className="w-4 h-4 text-[#0755AD]" /> Purchase Summary
          </h3>
          <div className="flex items-center gap-4">
            <div className="relative w-32 h-32 shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={PURCHASE_BREAKDOWN} dataKey="value" innerRadius={38} outerRadius={56}>
                    {PURCHASE_BREAKDOWN.map((b) => <Cell key={b.name} fill={b.color} />)}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-xs font-extrabold text-[#08245B]">{formatINR(totalPurchases, true)}</span>
                <span className="text-[9px] text-slate-500">Purchases</span>
              </div>
            </div>
            <div className="flex-1 space-y-1.5 text-xs">
              {PURCHASE_BREAKDOWN.map((b) => (
                <div key={b.name} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: b.color }} />
                    <span className="font-semibold text-slate-700">{b.name}</span>
                  </div>
                  <span className="font-extrabold text-[#08245B]">{b.value}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
          <h3 className="font-extrabold text-[#08245B] text-sm mb-2.5 flex items-center gap-1.5">
            <BarChart3 className="w-4 h-4 text-[#0755AD]" /> Vendor Dues Overview
          </h3>
          <div className="space-y-2 text-xs">
            <div className="flex items-center justify-between p-2 rounded-xl bg-rose-50/60">
              <span className="flex items-center gap-2 font-semibold text-slate-700"><Clock className="w-3.5 h-3.5 text-rose-600" /> Overdue Amount</span>
              <span className="font-extrabold text-rose-700">{formatINR(totalDue * 0.55, true)} ({Math.max(1, dueVendorsCount - 2)})</span>
            </div>
            <div className="flex items-center justify-between p-2 rounded-xl bg-amber-50/60">
              <span className="flex items-center gap-2 font-semibold text-slate-700"><Calendar className="w-3.5 h-3.5 text-amber-600" /> Due in 7 Days</span>
              <span className="font-extrabold text-amber-700">{formatINR(totalDue * 0.3, true)} (2)</span>
            </div>
            <div className="flex items-center justify-between p-2 rounded-xl bg-sky-50/60">
              <span className="flex items-center gap-2 font-semibold text-slate-700"><Calendar className="w-3.5 h-3.5 text-[#0755AD]" /> Due in 30 Days</span>
              <span className="font-extrabold text-[#0755AD]">{formatINR(totalDue * 0.15, true)} (1)</span>
            </div>
            <div className="flex items-center justify-between p-2 rounded-xl bg-emerald-50/60">
              <span className="flex items-center gap-2 font-semibold text-slate-700"><CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Cleared Payments</span>
              <span className="font-extrabold text-emerald-700">{formatINR(totalPayments, true)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* 6 Quick Shortcut Tiles */}
      <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 mb-4">
        {[
          { label: "Vendors List", href: "#vendors-list", icon: Users, cls: "bg-sky-50 text-[#0755AD]" },
          { label: "Create Purchase", href: "/procurement/purchase-orders", icon: ShoppingCart, cls: "bg-orange-50 text-[#FF8500]" },
          { label: "Purchase Orders", href: "/procurement/purchase-orders", icon: FileText, cls: "bg-purple-50 text-purple-600" },
          { label: "Material Receipts", href: "/procurement/receipts", icon: Package, cls: "bg-emerald-50 text-emerald-600" },
          { label: "Payments & Dues", href: "/finance/vouchers", icon: IndianRupee, cls: "bg-cyan-50 text-cyan-700" },
          { label: "Vendor Statements", href: "/reports", icon: BarChart3, cls: "bg-rose-50 text-rose-600" },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <Link key={t.label} href={t.href} className={`rounded-2xl p-2.5 flex flex-col items-center justify-center text-center shadow-xs border border-slate-100 ${t.cls}`}>
              <Icon className="w-5 h-5 mb-1" />
              <span className="text-[10px] font-bold text-[#08245B] leading-tight">{t.label}</span>
            </Link>
          );
        })}
      </div>

      {/* Recent Purchases */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 mb-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-extrabold text-[#08245B] text-sm">Recent Purchases</h3>
          <Link href="/procurement/purchase-orders" className="text-xs font-bold text-[#0755AD]">View All →</Link>
        </div>
        <div className="space-y-2">
          {pos.slice(0, 4).map((po) => (
            <div key={po.id} className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-50 text-xs">
              <div className="min-w-0">
                <div className="font-extrabold text-[#08245B] truncate">{po.poNo} • {po.vendor?.name}</div>
                <div className="text-[11px] text-slate-500 truncate">{po.project?.name} • {po.orderDate}</div>
              </div>
              <div className="text-right shrink-0">
                <div className="font-extrabold text-[#08245B]">{formatINR(po.totalAmount, true)}</div>
                <span className={`inline-block mt-0.5 px-2 py-0.5 rounded-full text-[9px] font-bold border ${getStatusBadgeClass(po.status)}`}>
                  {humanizeStatus(po.status)}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Top Vendors & Due Amount by Vendor */}
      <div id="vendors-list" className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
          <h3 className="font-extrabold text-[#08245B] text-sm mb-3">Top Vendors</h3>
          <div className="space-y-2.5">
            {vendors.map((v) => (
              <div key={v.id} className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-50">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-8 h-8 rounded-full bg-sky-100 text-[#0755AD] font-extrabold text-xs flex items-center justify-center shrink-0">
                    {v.name.split(" ").map((n: string) => n[0]).slice(0, 2).join("")}
                  </div>
                  <div className="min-w-0">
                    <div className="font-bold text-[#08245B] text-xs truncate">{v.name}</div>
                    <div className="text-[10px] text-slate-500 truncate">{v.categories}</div>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <div className="text-right">
                    <div className="text-xs font-extrabold text-[#08245B]">{formatINR(v.totalPurchases, true)}</div>
                    <div className="text-[10px] font-bold text-rose-600">Due: {formatINR(v.outstandingBalance, true)}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedVendor(v)}
                    className="px-2.5 py-1 rounded-full bg-[#0755AD] text-white text-[10px] font-bold cursor-pointer"
                  >
                    View
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
          <h3 className="font-extrabold text-[#08245B] text-sm mb-3">Due Amount by Vendor</h3>
          <div className="space-y-2.5">
            {vendors.filter((v) => v.outstandingBalance > 0).map((v) => (
              <div key={v.id} className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 text-xs">
                <span className="font-bold text-[#08245B] truncate">{v.name}</span>
                <span className="font-extrabold text-rose-600 shrink-0">{formatINR(v.outstandingBalance, true)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {modalOpen && canEdit && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
          <div className="w-full max-w-md bg-white rounded-3xl p-5 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-extrabold text-[#08245B]">Add Vendor</h3>
              <button type="button" onClick={() => setModalOpen(false)}><X className="w-5 h-5 text-slate-400" /></button>
            </div>
            <form onSubmit={handleAdd} className="space-y-3">
              <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Vendor Name *" className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm" />
              <input value={categories} onChange={(e) => setCategories(e.target.value)} placeholder="Materials Supplied" className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm" />
              <input required value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Phone Number *" className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm" />
              <textarea rows={2} value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Vendor Address *" className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm" />
              <button type="submit" className="w-full py-3 rounded-full bg-[#0755AD] text-white font-bold text-sm cursor-pointer">
                Save Vendor
              </button>
            </form>
          </div>
        </div>
      )}

      {selectedVendor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
          <div className="w-full max-w-md bg-white rounded-3xl p-5 shadow-2xl space-y-3 max-h-[85dvh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <h3 className="text-base font-extrabold text-[#08245B]">{selectedVendor.name} — History</h3>
              <button type="button" onClick={() => setSelectedVendor(null)}><X className="w-5 h-5 text-slate-400 cursor-pointer" /></button>
            </div>
            <div className="text-xs text-slate-600 space-y-1 bg-slate-50 p-3 rounded-xl">
              <div><strong>Code:</strong> {selectedVendor.code} • <strong>Materials:</strong> {selectedVendor.categories}</div>
              <div><strong>Phone:</strong> {selectedVendor.phone}</div>
              {selectedVendor.address && <div><strong>Address:</strong> {selectedVendor.address}</div>}
              <div className="grid grid-cols-3 gap-2 pt-2">
                <div><span className="text-slate-400">Purchases</span><div className="font-extrabold text-[#08245B]">{formatINR(selectedVendor.totalPurchases)}</div></div>
                <div><span className="text-slate-400">Paid</span><div className="font-extrabold text-emerald-700">{formatINR(selectedVendor.totalPayments)}</div></div>
                <div><span className="text-slate-400">Due</span><div className="font-extrabold text-rose-700">{formatINR(selectedVendor.outstandingBalance)}</div></div>
              </div>
            </div>
            <div className="text-xs font-extrabold text-[#08245B]">Purchase Orders</div>
            <div className="space-y-2">
              {pos.filter((p) => p.vendorId === selectedVendor.id).length === 0 ? (
                <p className="text-xs text-slate-500">No purchase orders recorded for this vendor.</p>
              ) : (
                pos.filter((p) => p.vendorId === selectedVendor.id).map((p) => (
                  <div key={p.id} className="p-2.5 rounded-xl bg-slate-50 flex justify-between text-xs">
                    <div>
                      <div className="font-bold text-[#08245B]">{p.poNo}</div>
                      <div className="text-slate-500">{p.project?.name} • {p.orderDate}</div>
                    </div>
                    <div className="text-right font-extrabold text-[#08245B]">{formatINR(p.totalAmount)}</div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
