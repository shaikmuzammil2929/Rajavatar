"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Search,
  Upload,
  AlertTriangle,
  Building2,
  Landmark,
  Wallet,
  FileText,
  ClipboardCheck,
  Users,
  ShoppingCart,
  Truck,
  CalendarCheck,
  BarChart3,
  CheckCircle2,
  LayoutGrid,
} from "lucide-react";
import type { ScreenSpec } from "@/data/screensManifest";
import { SCREENS_CATALOG, getScreensForRole } from "@/lib/screensCatalog";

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

interface ScreenShellProps {
  spec: ScreenSpec;
  children?: React.ReactNode;
}

export default function ScreenShell({ spec, children }: ScreenShellProps) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState(0);
  const [fields, setFields] = useState<Record<string, string>>({});
  const [toast, setToast] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const prevPage = spec.pageNumber > 1 ? spec.pageNumber - 1 : null;
  const nextPage = spec.pageNumber < 175 ? spec.pageNumber + 1 : null;
  const formatSlug = (n: number) => `/screens/screen-${String(n).padStart(3, "0")}`;

  const catalogScreen =
    spec.catalogIndex !== null && spec.catalogIndex >= 0
      ? SCREENS_CATALOG[spec.catalogIndex]
      : null;

  const resolveTileRoute = (role: string, label: string): string => {
    const clean = label.toLowerCase().trim();
    const match = getScreensForRole(role).find(
      (s) => s.title.toLowerCase() === clean || s.title.toLowerCase().includes(clean)
    );
    if (match) {
      const idx = SCREENS_CATALOG.findIndex((s) => s.role === match.role && s.slug === match.slug);
      if (idx >= 0) {
        return formatSlug(idx + 4);
      }
    }
    return "/screens";
  };

  const handleAction = async (actionLabel: string) => {
    const clean = actionLabel.toLowerCase();
    if (clean === "cancel" || clean === "close") {
      router.back();
      return;
    }
    if (clean.startsWith("view ") || clean.startsWith("open ") || clean.startsWith("track ")) {
      if (catalogScreen) {
        router.push(resolveTileRoute(catalogScreen.role, actionLabel.replace(/^(view|open|track)\s+/i, "")));
      }
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/workflows", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          screenTitle: spec.title,
          role: catalogScreen?.role || spec.category,
          fields,
          actionLabel,
        }),
      });
      if (res.status === 401) {
        setToast(`${actionLabel} previewed (Sign in to save to database).`);
      } else {
        const d = await res.json().catch(() => null);
        setToast(d?.message || `${actionLabel} completed.`);
      }
    } catch {
      setToast(`${actionLabel} recorded.`);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[100dvh] w-full max-w-full bg-[#EAF6FF] text-slate-900 flex flex-col overflow-x-clip">
      {/* Royal Blue Header — zero fake battery, Wi-Fi, or signal indicators */}
      <header className="sticky top-0 z-30 bg-gradient-to-r from-[#08245B] to-[#0755AD] text-white shadow-md">
        <div className="max-w-5xl mx-auto px-3 sm:px-6 h-14 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() => router.back()}
              aria-label="Go back"
              className="p-1.5 rounded-lg hover:bg-white/10 cursor-pointer shrink-0"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <p className="text-[10px] font-semibold text-sky-200 leading-none">
                Screen {spec.pageNumber} of 175 • {spec.category}
              </p>
              <h1 className="text-sm sm:text-base font-extrabold truncate mt-0.5">{spec.title}</h1>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <Link
              href="/screens"
              className="px-2.5 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-[11px] font-bold flex items-center gap-1"
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Index</span>
            </Link>
            {prevPage && (
              <Link
                href={formatSlug(prevPage)}
                aria-label="Previous screen"
                className="p-1.5 rounded-lg bg-white/15 hover:bg-white/25"
              >
                <ChevronLeft className="w-4 h-4" />
              </Link>
            )}
            {nextPage && (
              <Link
                href={formatSlug(nextPage)}
                aria-label="Next screen"
                className="p-1.5 rounded-lg bg-[#FF8500] hover:bg-amber-600 text-white"
              >
                <ChevronRight className="w-4 h-4" />
              </Link>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 w-full max-w-3xl mx-auto px-3 sm:px-6 py-4 space-y-3.5 touch-pan-y">
        {toast && (
          <div className="p-3 rounded-xl bg-emerald-600 text-white text-xs font-bold flex items-center justify-between">
            <span>{toast}</span>
            <button type="button" onClick={() => setToast("")} className="underline ml-2 cursor-pointer">
              OK
            </button>
          </div>
        )}

        {children ? (
          children
        ) : catalogScreen ? (
          (catalogScreen.content as any[]).map((block, idx) => {
            const type = block[0];

            if (type === "hero") {
              return (
                <div
                  key={idx}
                  className="rounded-2xl bg-gradient-to-r from-[#08245B] via-[#0755AD] to-[#1E40AF] text-white p-4 shadow-md"
                >
                  <div className="text-xs text-sky-200">{spec.category}</div>
                  <div className="text-lg font-extrabold">Rajavatar Business 360</div>
                  <div className="text-[11px] text-sky-100 mt-0.5">{spec.title}</div>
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
              return (
                <div key={idx} className="grid grid-cols-3 gap-2.5">
                  {items.map(([val, lbl, iconKey], i) => {
                    const Icon = TILE_ICON_MAP[iconKey] || Building2;
                    return (
                      <Link
                        key={i}
                        href={resolveTileRoute(catalogScreen.role, lbl)}
                        className="bg-white rounded-2xl p-3 shadow-xs border border-slate-100 hover:border-[#0755AD] transition"
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-[13px] min-[375px]:text-[15px] sm:text-lg font-extrabold text-[#08245B] whitespace-nowrap">
                            {val}
                          </span>
                          <Icon className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#0755AD] shrink-0" />
                        </div>
                        <div className="text-[10px] font-semibold text-slate-500 mt-1 leading-tight">{lbl}</div>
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
                        href={resolveTileRoute(catalogScreen.role, lbl)}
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
                <div
                  key={idx}
                  className="flex items-center gap-2 bg-white rounded-xl border border-slate-200 px-3.5 py-2.5 shadow-xs"
                >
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
                  {Array.isArray(btns) && btns.length > 0 && (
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
                <div
                  key={idx}
                  className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 divide-y divide-slate-100 text-xs"
                >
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
          })
        ) : (
          <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 space-y-3">
            <div className="font-extrabold text-[#08245B] text-base">{spec.title}</div>
            <p className="text-xs text-slate-600 leading-relaxed">
              This screen is part of the Rajavatar Business 360 {spec.category} workflow. Use the links below to open the live interactive screen.
            </p>
            <div className="flex flex-wrap gap-2">
              <Link
                href={spec.title.includes("Splash") ? "/" : "/login"}
                className="px-4 py-2 rounded-full bg-[#0755AD] text-white text-xs font-bold"
              >
                Open Live {spec.title}
              </Link>
              <Link
                href="/screens"
                className="px-4 py-2 rounded-full bg-slate-100 text-[#08245B] text-xs font-bold"
              >
                Browse Screen Directory
              </Link>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
