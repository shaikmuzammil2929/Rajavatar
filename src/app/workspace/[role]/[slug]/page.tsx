"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  Search,
  ChevronRight,
  Upload,
  CheckCircle2,
  AlertTriangle,
  Building2,
  Wallet,
  FileText,
  Users,
  ShoppingCart,
  Landmark,
  Truck,
  ClipboardCheck,
  CalendarCheck,
  BarChart3,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import {
  getScreenByRoleAndSlug,
  getScreensForRole,
  mapUserRoleToCatalogRole,
} from "@/lib/screensCatalog";
import { safeFetchJson } from "@/lib/clientFetch";
import { PageLoading, PageError } from "@/components/PageState";
import type { AuthenticatedUser } from "@/lib/auth";

const TILE_ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  projects: Building2,
  building: Building2,
  finance: Landmark,
  bank: Landmark,
  banking: Landmark,
  expenses: Wallet,
  wallet: Wallet,
  payments: Wallet,
  receipts: FileText,
  vouchers: FileText,
  documents: FileText,
  approvals: ClipboardCheck,
  vendors: Users,
  users: Users,
  clients: Users,
  materials: ShoppingCart,
  indents: ShoppingCart,
  truck: Truck,
  payroll: CalendarCheck,
  reports: BarChart3,
  tasks: CheckCircle2,
};

function resolveTileTarget(role: string, label: string): string {
  const roleScreens = getScreensForRole(role);
  const clean = label.toLowerCase().trim();
  const exact = roleScreens.find((s) => s.title.toLowerCase() === clean);
  if (exact) return `/workspace/${role}/${exact.slug}`;
  const partial = roleScreens.find(
    (s) => s.title.toLowerCase().includes(clean) || clean.includes(s.title.toLowerCase())
  );
  if (partial) return `/workspace/${role}/${partial.slug}`;
  if (clean.includes("expense")) return "/finance/vouchers";
  if (clean.includes("indent")) return "/procurement/indents";
  if (clean.includes("vendor")) return "/procurement/vendors";
  if (clean.includes("project")) return "/projects";
  if (clean.includes("approval")) return "/approvals";
  if (clean.includes("report")) return "/reports";
  return `/workspace`;
}

export default function DynamicScreenPage() {
  const { role, slug } = useParams<{ role: string; slug: string }>();
  const router = useRouter();
  const [user, setUser] = useState<AuthenticatedUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState(0);
  const [fields, setFields] = useState<Record<string, string>>({});
  const [toast, setToast] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const load = async () => {
    setLoading(true);
    setError("");
    const res = await safeFetchJson<{ user: AuthenticatedUser }>("/api/auth/me", () => router.push("/login"));
    if (res.error) {
      setError(res.error);
      setLoading(false);
      return;
    }
    if (res.data) {
      const u = res.data.user;
      const myCatalogRole = mapUserRoleToCatalogRole(u.roleCode);
      if (!u.roleDef.isMd && role !== myCatalogRole) {
        router.replace(`/workspace/${myCatalogRole}/home`);
        return;
      }
      setUser(u);
    }
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, [role, slug]);

  if (loading) return <PageLoading text="Loading Screen..." />;
  if (error || !user) {
    return <PageError error={error || "Session expired."} onRetry={load} onBackToLogin={() => router.push("/login")} />;
  }

  const screen = getScreenByRoleAndSlug(role, slug);
  if (!screen) {
    return (
      <AppShell user={user} title="Screen Not Found" backHref="/workspace">
        <div className="bg-white rounded-2xl p-6 text-center space-y-3">
          <div className="font-extrabold text-[#08245B]">Screen not found</div>
          <Link href="/workspace" className="inline-block px-4 py-2 rounded-full bg-[#0755AD] text-white text-xs font-bold">
            Browse All Screens
          </Link>
        </div>
      </AppShell>
    );
  }

  const isReadOnlyMd2 = user.roleCode === "MD_2";

  const handleAction = async (actionLabel: string) => {
    if (isReadOnlyMd2) {
      setToast("Managing Director 2 has read-only access.");
      return;
    }
    const clean = actionLabel.toLowerCase();
    if (clean === "cancel" || clean === "close") {
      router.back();
      return;
    }
    // Navigate if it's a pure view/navigation button
    if (clean.startsWith("view ") || clean.startsWith("open ") || clean.startsWith("track ")) {
      const target = resolveTileTarget(role, actionLabel.replace(/^(view|open|track)\s+/i, ""));
      router.push(target);
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/workflows", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          screenTitle: screen.title,
          role,
          fields,
          actionLabel,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setToast(data.message || `${actionLabel} completed.`);
      } else {
        setToast(data.error || "Action failed.");
      }
    } catch {
      setToast("Network error.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AppShell
      user={user}
      title={screen.title}
      backHref={user.roleDef.defaultRoute}
      isHomeDashboard={screen.home}
    >
      {toast && (
        <div className="mb-3 p-3 rounded-xl bg-emerald-600 text-white text-xs font-bold flex items-center justify-between">
          <span>{toast}</span>
          <button type="button" onClick={() => setToast("")} className="underline ml-2 cursor-pointer">
            OK
          </button>
        </div>
      )}

      <div className="space-y-3.5 max-w-3xl mx-auto">
        {(screen.content as any[]).map((block, idx) => {
          const type = block[0];

          if (type === "hero") {
            return (
              <div key={idx} className="rounded-2xl bg-gradient-to-r from-[#08245B] via-[#0755AD] to-[#1E40AF] text-white p-4 shadow-md">
                <div className="text-xs text-sky-200">{role} Panel</div>
                <div className="text-lg font-extrabold">{user.name}</div>
                <div className="text-[11px] text-sky-100 mt-0.5">{user.roleDef.name}</div>
              </div>
            );
          }

          if (type === "notice") {
            const [, title, desc, tone] = block;
            const cls =
              tone === "red"
                ? "bg-rose-50 border-rose-200 text-rose-800"
                : tone === "orange"
                ? "bg-amber-50 border-amber-200 text-amber-800"
                : "bg-sky-50 border-sky-200 text-[#08245B]";
            return (
              <div key={idx} className={`rounded-2xl p-3.5 border flex items-start gap-2.5 ${cls}`}>
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <div>
                  <div className="font-extrabold text-xs">{title}</div>
                  <div className="text-xs mt-0.5">{desc}</div>
                </div>
              </div>
            );
          }

          if (type === "metric") {
            const items = block[1] as [string, string, string][];
            const GRADS = [
              "from-blue-600 via-blue-500 to-cyan-400",
              "from-emerald-600 via-green-500 to-teal-400",
              "from-indigo-600 via-purple-500 to-violet-400",
              "from-amber-500 via-orange-500 to-yellow-400",
              "from-cyan-600 via-sky-500 to-blue-400",
              "from-rose-600 via-pink-500 to-fuchsia-400",
            ];
            return (
              <div key={idx} className="grid grid-cols-3 gap-2 sm:gap-3">
                {items.map(([val, lbl, iconKey], i) => {
                  const Icon = TILE_ICON_MAP[iconKey] || Building2;
                  return (
                    <Link
                      key={i}
                      href={resolveTileTarget(role, lbl)}
                      className={`rounded-2xl p-2.5 sm:p-3.5 text-white bg-gradient-to-br ${GRADS[i % GRADS.length]} shadow-md hover:scale-[1.02] active:scale-95 transition flex flex-col justify-between min-h-[82px]`}
                    >
                      <div className="flex items-start justify-between gap-1">
                        <span className="text-[13px] min-[375px]:text-[15px] sm:text-lg font-extrabold whitespace-nowrap">
                          {val}
                        </span>
                        <div className="p-1 bg-white/20 rounded-lg shrink-0">
                          <Icon className="w-3.5 h-3.5 text-white" />
                        </div>
                      </div>
                      <div className="text-[10px] font-semibold text-white/95 mt-1.5 leading-tight">{lbl}</div>
                    </Link>
                  );
                })}
              </div>
            );
          }

          if (type === "section") {
            return (
              <div key={idx} className="font-extrabold text-[#08245B] text-sm pt-1">
                {block[1]}
              </div>
            );
          }

          if (type === "tiles") {
            const items = block[1] as [string, string][];
            return (
              <div key={idx} className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
                {items.map(([lbl, iconKey]) => {
                  const Icon = TILE_ICON_MAP[iconKey] || FileText;
                  return (
                    <Link
                      key={lbl}
                      href={resolveTileTarget(role, lbl)}
                      className="bg-white rounded-2xl p-3 shadow-xs border border-slate-100 hover:border-[#0755AD] flex flex-col items-center justify-center text-center transition"
                    >
                      <div className="w-9 h-9 rounded-xl bg-sky-50 text-[#0755AD] flex items-center justify-center mb-1.5">
                        <Icon className="w-4 h-4" />
                      </div>
                      <span className="text-[11px] font-bold text-[#08245B] leading-tight">{lbl}</span>
                    </Link>
                  );
                })}
              </div>
            );
          }

          if (type === "search") {
            return (
              <div key={idx} className="flex items-center gap-2 bg-white rounded-xl border border-slate-200 px-3.5 py-2.5 shadow-xs">
                <Search className="w-4 h-4 text-slate-400 shrink-0" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={block[1]}
                  className="w-full text-xs sm:text-sm focus:outline-none"
                />
              </div>
            );
          }

          if (type === "filter") {
            const opts = block[1] as string[];
            return (
              <div key={idx} className="flex items-center gap-2 overflow-x-auto pb-1">
                {opts.map((opt, oi) => (
                  <button
                    type="button"
                    key={opt}
                    onClick={() => setActiveFilter(oi)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap cursor-pointer ${
                      activeFilter === oi
                        ? "bg-[#0755AD] text-white"
                        : "bg-white text-slate-700 border border-slate-200"
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            );
          }

          if (type === "card") {
            const [, title, sub, lines, btns, badge] = block;
            if (
              search.trim() &&
              !String(title).toLowerCase().includes(search.toLowerCase()) &&
              !String(sub || "").toLowerCase().includes(search.toLowerCase())
            ) {
              return null;
            }
            return (
              <div key={idx} className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="font-extrabold text-[#08245B] text-sm">{title}</div>
                    {sub && <div className="text-xs text-slate-500 mt-0.5">{sub}</div>}
                  </div>
                  {badge && (
                    <span className="px-2.5 py-0.5 rounded-full bg-sky-50 text-[#0755AD] text-[10px] font-bold shrink-0">
                      {badge[0]}
                    </span>
                  )}
                </div>
                {Array.isArray(lines) && lines.length > 0 && (
                  <div className="space-y-0.5 text-xs text-slate-600">
                    {lines.map((ln: string, li: number) => (
                      <div key={li}>{ln}</div>
                    ))}
                  </div>
                )}
                {Array.isArray(btns) && btns.length > 0 && !isReadOnlyMd2 && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {btns.map((b: string) => (
                      <button
                        type="button"
                        key={b}
                        disabled={submitting}
                        onClick={() => handleAction(b)}
                        className="px-3 py-1.5 rounded-full bg-[#EFF6FF] hover:bg-[#0755AD] hover:text-white text-[#0755AD] text-xs font-bold transition cursor-pointer flex items-center gap-1"
                      >
                        <span>{b}</span>
                        <ChevronRight className="w-3 h-3" />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            );
          }

          if (type === "key") {
            const pairs = block[1] as [string, string][];
            return (
              <div key={idx} className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 divide-y divide-slate-100 text-xs">
                {pairs.map(([k, v]) => (
                  <div key={k} className="flex items-center justify-between py-2 gap-3">
                    <span className="text-slate-500">{k}</span>
                    <span className="font-bold text-[#08245B] text-right">{v}</span>
                  </div>
                ))}
              </div>
            );
          }

          if (type === "field") {
            const [, label, placeholder, kind] = block;
            return (
              <div key={idx} className="bg-white rounded-2xl p-3.5 shadow-xs border border-slate-100">
                <label className="block text-xs font-bold text-[#08245B] mb-1.5">{label}</label>
                {kind === "memo" ? (
                  <textarea
                    rows={2}
                    disabled={isReadOnlyMd2}
                    value={fields[label] ?? ""}
                    onChange={(e) => setFields((prev) => ({ ...prev, [label]: e.target.value }))}
                    placeholder={placeholder}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                ) : kind === "upload" ? (
                  <label className="flex items-center justify-center gap-2 border-2 border-dashed border-slate-300 rounded-xl p-3 text-xs font-bold text-[#0755AD] cursor-pointer">
                    <Upload className="w-4 h-4" />
                    <span>{fields[label] || placeholder}</span>
                    <input
                      type="file"
                      disabled={isReadOnlyMd2}
                      onChange={(e) =>
                        setFields((prev) => ({
                          ...prev,
                          [label]: e.target.files?.[0]?.name || "File attached",
                        }))
                      }
                      className="hidden"
                    />
                  </label>
                ) : (
                  <input
                    type="text"
                    disabled={isReadOnlyMd2}
                    value={fields[label] ?? ""}
                    onChange={(e) => setFields((prev) => ({ ...prev, [label]: e.target.value }))}
                    placeholder={placeholder}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                )}
              </div>
            );
          }

          if (type === "actions") {
            if (isReadOnlyMd2) return null;
            const btns = block[1] as string[];
            return (
              <div key={idx} className={`grid gap-2.5 pt-2 ${btns.length > 1 ? "grid-cols-2" : "grid-cols-1"}`}>
                {btns.map((b, bi) => {
                  const isPrimary = bi === btns.length - 1;
                  return (
                    <button
                      type="button"
                      key={b}
                      disabled={submitting}
                      onClick={() => handleAction(b)}
                      className={`py-3 rounded-full text-sm font-bold cursor-pointer transition ${
                        isPrimary
                          ? "bg-gradient-to-r from-[#FF9500] to-[#FF6B00] text-white shadow-md"
                          : "bg-white border border-slate-300 text-[#08245B]"
                      }`}
                    >
                      {submitting && isPrimary ? "Submitting..." : b}
                    </button>
                  );
                })}
              </div>
            );
          }

          return null;
        })}
      </div>
    </AppShell>
  );
}
