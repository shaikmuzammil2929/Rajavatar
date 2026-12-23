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

function isAllowedForMd2(label: string): boolean {
  const clean = label.toLowerCase().trim();
  return (
    clean.startsWith("view ") ||
    clean.startsWith("open ") ||
    clean.startsWith("track ") ||
    clean === "pdf" ||
    clean === "excel" ||
    clean === "csv" ||
    clean === "edit profile" ||
    clean === "change password" ||
    clean === "logout" ||
    clean === "sign out" ||
    clean === "cancel" ||
    clean === "close"
  );
}

function resolveTileTarget(role: string, label: string, currentSlug?: string): string {
  const roleScreens = getScreensForRole(role);
  const clean = label.toLowerCase().trim().replace(/^(view|open|track)\s+/i, "");

  if (clean === "add project" || clean === "edit project") {
    return `/workspace/${role}/add-project`;
  }
  if (clean === "project" && role === "MD1") {
    return `/workspace/${role}/project-workspace`;
  }
  if (clean === "indents" && currentSlug === "project-workspace" && role === "MD1") {
    return `/workspace/${role}/approvals`;
  }
  if (clean === "update progress" && role === "SS") {
    return `/workspace/${role}/daily-site-update`;
  }
  if (clean === "indent" && role === "DE") {
    return `/workspace/${role}/indent-details`;
  }
  if (clean === "start procurement" && role === "DE") {
    return `/workspace/${role}/vendor-confirmation`;
  }
  if (clean === "update status" && role === "DE") {
    return `/workspace/${role}/vendor-confirmation`;
  }
  if (clean === "add employee" && role === "HR") {
    return `/workspace/${role}/add-employee`;
  }
  if ((clean === "prepare payroll" || clean === "prepare") && role === "HR") {
    return `/workspace/${role}/prepare-employee-payroll`;
  }
  if ((clean === "salary slip" || clean === "slip" || clean === "payroll") && role === "HR" && currentSlug === "payroll") {
    return `/workspace/${role}/salary-slip`;
  }
  if ((clean === "report" || clean === "download report") && role === "HR" && currentSlug === "payroll") {
    return `/workspace/${role}/hr-reports`;
  }
  if ((clean === "hr reports" || clean === "reports") && role === "HR") {
    return `/workspace/${role}/hr-reports`;
  }
  if (clean === "add vendor") {
    return `/workspace/${role}/add-vendor`;
  }
  if (clean === "ledger" && currentSlug === "vendors") {
    return `/workspace/${role}/vendor-ledger`;
  }
  if (clean === "assign new task" || (clean === "reassign" && currentSlug === "assign-tasks")) {
    return `/workspace/${role}/assign-new-task`;
  }
  if (clean === "task" && currentSlug === "assign-tasks") return "/tasks";
  if (clean === "updates" && currentSlug === "assign-tasks") return "/tasks";
  if ((clean === "view" || clean === "indent details") && currentSlug === "approvals" && role === "MD1") {
    return `/workspace/${role}/indent-details`;
  }
  if (clean === "attachment" && currentSlug === "indent-details") return "/documents";
  if (clean === "record client payment" || clean === "record receipt" || clean === "client receipt" || (clean === "record payment" && currentSlug === "client-ledger")) {
    const rcp = roleScreens.find((s) => s.slug === "record-client-payment" || s.slug === "record-client-receipt");
    if (rcp) return `/workspace/${role}/${rcp.slug}`;
  }
  if (clean === "client receipts") {
    const crs = roleScreens.find((s) => s.slug === "client-receipts" || s.slug === "receipts");
    if (crs) return `/workspace/${role}/${crs.slug}`;
  }
  if (clean === "ledger" && currentSlug === "client-receipts") {
    return `/workspace/${role}/client-ledger`;
  }
  if (clean === "receipt" && currentSlug === "client-ledger") {
    return `/workspace/ACC/payment-acknowledgement`;
  }
  if (clean === "add cost") {
    const ac = roleScreens.find((s) => s.slug === "add-additional-cost");
    if (ac) return `/workspace/${role}/${ac.slug}`;
  }
  if (clean === "cash expenditure") return "/workspace/ACC/cash-expenditure-sheet";
  if (clean === "bank expenditure") return "/workspace/ACC/bank-expenditure-sheet";
  if (clean === "salary advances") return `/workspace/${role}/salary-advance`;
  if (clean === "loans / hand loans") return `/workspace/${role}/loan-hand-loan`;
  if (clean === "receivables" && currentSlug === "loan-hand-loan") return `/workspace/${role}/loan-receivables`;
  if (clean === "bank reconciliation") return `/workspace/${role}/unaccounted-bank-entries`;
  if (clean === "vouchers") return `/workspace/${role}/voucher-authentication`;
  if (clean === "pending" && currentSlug === "finance") return `/workspace/${role}/pending-payments`;
  if (clean === "transfer funds") return `/workspace/${role}/transfer-funds`;
  if (clean === "history" && currentSlug === "salary-advance") return "/employees/payroll";
  if (clean === "raise indent" || clean === "raise new indent" || clean === "raise material indent") {
    const ri = roleScreens.find((s) => s.slug === "raise-material-indent");
    if (ri) return `/workspace/${role}/${ri.slug}`;
  }
  if (clean === "unregistered vendor") {
    const uv = roleScreens.find((s) => s.slug === "unregistered-vendor");
    if (uv) return `/workspace/${role}/${uv.slug}`;
  }
  if (clean === "track indent" || clean === "track status" || clean === "dispatch") {
    const it = roleScreens.find((s) => s.slug === "indent-tracking");
    if (it) return `/workspace/${role}/${it.slug}`;
  }
  if (clean === "confirm materials" || clean === "confirm receipt" || clean === "verify receipt") {
    const vr = roleScreens.find((s) => s.slug === "verify-material-receipt" || s.slug === "material-receipt-verification");
    if (vr) return `/workspace/${role}/${vr.slug}`;
  }
  if (clean === "issue" || clean === "report discrepancy") {
    const rd = roleScreens.find((s) => s.slug === "report-quantity-discrepancy" || s.slug === "material-receipt");
    if (rd) return `/workspace/${role}/${rd.slug}`;
  }
  if (clean === "request payment" || clean === "contractor request") {
    const cp = roleScreens.find((s) => s.slug === "contractor-payment-request" || s.slug === "payment-requests");
    if (cp) return `/workspace/${role}/${cp.slug}`;
  }
  if (clean === "update work" || clean === "update project" || (clean === "update" && currentSlug === "my-projects")) {
    const up = roleScreens.find((s) => s.slug === "update-project-progress");
    if (up) return `/workspace/${role}/${up.slug}`;
  }
  if (clean === "contractor" || clean === "agreement") {
    const ct = roleScreens.find((s) => s.slug === "contractors");
    if (ct) return `/workspace/${role}/${ct.slug}`;
  }
  if (clean === "project" && role === "PH") {
    const pw = roleScreens.find((s) => s.slug === "project-workspace");
    if (pw) return `/workspace/${role}/${pw.slug}`;
  }

  if (clean === "create voucher" || clean === "prepare voucher") {
    const cv = roleScreens.find((s) => s.slug === "create-voucher");
    if (cv) return `/workspace/${role}/${cv.slug}`;
    return "/finance/vouchers";
  }
  if (clean === "voucher" || clean === "voucher detail") {
    const vd = roleScreens.find((s) => s.slug === "voucher-detail");
    if (vd) return `/workspace/${role}/${vd.slug}`;
    return "/finance/vouchers";
  }
  if (clean === "dashboard" || clean === "accounts dashboard") {
    const ad = roleScreens.find((s) => s.slug === "accounts-dashboard");
    if (ad) return `/workspace/${role}/${ad.slug}`;
  }
  if (clean === "prepare receipt" || clean === "record receipt") {
    const rr = roleScreens.find((s) => s.slug === "record-client-receipt");
    if (rr) return `/workspace/${role}/${rr.slug}`;
  }
  if (clean === "import statement") {
    const ib = roleScreens.find((s) => s.slug === "import-bank-statement");
    if (ib) return `/workspace/${role}/${ib.slug}`;
  }
  if (clean === "update ledger") {
    const lg = roleScreens.find((s) => s.slug === "ledger");
    if (lg) return `/workspace/${role}/${lg.slug}`;
  }
  if (clean === "update records") {
    const ur = roleScreens.find((s) => s.slug === "update-payment-records");
    if (ur) return `/workspace/${role}/${ur.slug}`;
  }
  if (clean === "reconciliation" || clean === "bank reconciliation") {
    const br = roleScreens.find((s) => s.slug === "bank-reconciliation");
    if (br) return `/workspace/${role}/${br.slug}`;
  }
  if (clean === "statement") {
    const il = roleScreens.find((s) => s.slug === "individual-ledger");
    if (il) return `/workspace/${role}/${il.slug}`;
  }

  if (clean === "project" || clean === "project details") {
    const pd = roleScreens.find((s) => s.slug === "project-details");
    if (pd) return `/workspace/${role}/${pd.slug}`;
    return "/projects";
  }
  if (clean === "reports" || clean === "report") {
    const rp = roleScreens.find((s) => s.slug === "reports");
    if (rp) return `/workspace/${role}/${rp.slug}`;
    return "/reports";
  }
  if (clean === "documents" || clean === "document") return "/documents";
  if (clean === "progress") return "/projects";
  if (clean === "site updates" || clean === "site update") return "/site-updates";
  if (clean === "expenses" || clean === "expense") {
    const ex = roleScreens.find((s) => s.slug === "expenditure");
    if (ex) return `/workspace/${role}/${ex.slug}`;
    return "/finance";
  }
  if (clean === "materials" || clean === "material") return "/procurement/stock";
  if (clean === "contractors" || clean === "contractor") return "/contractor/work-orders";
  if (clean === "details") {
    if (role === "ACC" && (currentSlug === "vouchers" || currentSlug === "approvals")) {
      return `/workspace/${role}/voucher-detail`;
    }
    if (currentSlug === "project-details") return "/site-updates";
    if (currentSlug === "approval-history") return "/approvals";
    return "/projects";
  }
  if (clean === "evidence") return "/approvals";
  if (clean === "financial summary") return "/reports?type=financial";
  if (clean === "project expenses") return "/reports?type=projects";
  if (clean === "employee activity") return "/reports?type=employees";
  if (clean === "vendor dues") return "/reports?type=vendors";
  if (clean === "client balances") return "/reports?type=clients";
  if (clean === "procurement" && currentSlug === "reports") return "/reports?type=procurement";
  if (clean === "employee directory") return "/workspace/HR/employees";
  if (clean === "attendance" && role === "HR") return "/workspace/HR/attendance";
  if (clean === "leave" && role === "HR") return "/workspace/HR/leave-management";
  if (clean === "payroll" && role === "HR") return "/workspace/HR/payroll";
  if (clean === "salary advances" && role === "HR") return "/workspace/HR/salary-advances";
  if (clean === "office expenses" && role === "HR") return "/workspace/HR/office-expense-request";
  if (clean === "activity" && role === "HR") return "/reports?type=employees";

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
  const [dateRange, setDateRange] = useState("This Month");
  const [profileModal, setProfileModal] = useState<"edit" | "password" | null>(null);
  const [profileName, setProfileName] = useState("");
  const [profileEmail, setProfileEmail] = useState("");
  const [profileMobile, setProfileMobile] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [modalError, setModalError] = useState("");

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

  const handleAction = async (actionLabel: string, cardTitle?: string) => {
    const clean = actionLabel.toLowerCase().trim();

    if (isReadOnlyMd2 && !isAllowedForMd2(actionLabel)) {
      setToast("Managing Director 2 has read-only access.");
      return;
    }
    if (clean === "cancel" || clean === "close") {
      router.back();
      return;
    }
    if (clean === "logout" || clean === "sign out") {
      await fetch("/api/auth/logout", { method: "POST" });
      router.push("/login");
      return;
    }
    if (clean === "pdf" || clean === "download pdf" || clean === "print voucher" || clean === "print receipt" || clean === "print slip" || clean === "print") {
      window.print();
      setToast("Print / Save as PDF dialog opened.");
      return;
    }
    if (clean === "call vendor") {
      setToast("Vendor contact dialer ready (+91 98480 12345).");
      return;
    }
    if (
      (clean === "add project" && slug !== "add-project") ||
      clean === "edit project" ||
      (clean === "update progress" && role === "SS") ||
      clean === "start procurement" ||
      clean === "update status" ||
      clean === "add employee" ||
      clean === "prepare payroll" ||
      (clean === "prepare" && role === "HR") ||
      (clean === "download report" && role === "HR") ||
      (clean === "add vendor" && slug !== "add-vendor") ||
      clean === "assign new task" ||
      clean === "reassign" ||
      clean === "create voucher" ||
      clean === "prepare voucher" ||
      clean === "prepare receipt" ||
      clean === "update records" ||
      clean === "update ledger" ||
      clean === "raise new indent" ||
      clean === "track status" ||
      clean === "track indent" ||
      clean === "verify receipt" ||
      clean === "confirm receipt" ||
      clean === "report discrepancy" ||
      clean === "request payment" ||
      clean === "update work" ||
      clean === "update" ||
      clean === "record client payment" ||
      clean === "record receipt" ||
      (clean === "record payment" && slug === "client-ledger") ||
      (clean === "add cost" && slug !== "add-additional-cost") ||
      (clean === "transfer funds" && slug === "internal-transfers")
    ) {
      router.push(resolveTileTarget(role, actionLabel, slug));
      return;
    }
    if (clean === "excel" || clean === "csv") {
      const link = document.createElement("a");
      link.href = "/api/reports?type=financial&format=csv";
      link.download = "rajavatar-financial-report.csv";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setToast("Financial summary Excel (CSV) downloaded.");
      return;
    }
    if (clean === "edit profile") {
      setProfileName(user.name);
      setProfileEmail(user.email);
      setProfileMobile(user.mobile);
      setModalError("");
      setProfileModal("edit");
      return;
    }
    if (clean === "change password") {
      setCurrentPassword("");
      setNewPassword("");
      setModalError("");
      setProfileModal("password");
      return;
    }
    // Navigate if it's a pure view/navigation button
    if (clean === "view" || clean.startsWith("view ") || clean.startsWith("open ") || clean.startsWith("track ")) {
      if (role === "MD1" && slug === "approvals" && clean === "view" && cardTitle) {
        const ct = cardTitle.toLowerCase();
        if (ct.includes("contractor")) {
          router.push("/workspace/MD1/contractor-payment-detail");
          return;
        }
        if (ct.includes("voucher")) {
          router.push("/workspace/MD1/voucher-authentication");
          return;
        }
      }
      const target = resolveTileTarget(role, actionLabel, slug);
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
            const [, title, sub, lines, btns, badge, accentColor] = block;
            if (
              search.trim() &&
              !String(title).toLowerCase().includes(search.toLowerCase()) &&
              !String(sub || "").toLowerCase().includes(search.toLowerCase())
            ) {
              return null;
            }
            const visibleBtns = Array.isArray(btns)
              ? (isReadOnlyMd2 ? btns.filter(isAllowedForMd2) : btns)
              : [];
            const isDateRangeCard = String(title).toLowerCase().includes("select date range");
            const badgeTone = badge?.[1];
            const badgeCls =
              badgeTone === "red"
                ? "bg-rose-50 text-rose-700"
                : badgeTone === "orange"
                ? "bg-amber-50 text-amber-700"
                : badgeTone === "green"
                ? "bg-emerald-50 text-emerald-700"
                : "bg-sky-50 text-[#0755AD]";
            return (
              <div
                key={idx}
                className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 space-y-2.5"
                style={accentColor ? { borderLeftWidth: "4px", borderLeftColor: accentColor } : undefined}
              >
                <div className="min-w-0 space-y-1">
                  {badge && (
                    <span className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold ${badgeCls}`}>
                      {badge[0]}
                    </span>
                  )}
                  <div className="font-extrabold text-[#08245B] text-sm">{title}</div>
                  {sub && !isDateRangeCard && <div className="text-xs text-slate-500">{sub}</div>}
                  {isDateRangeCard && (
                    <select
                      value={dateRange}
                      onChange={(e) => {
                        setDateRange(e.target.value);
                        setToast(`Report period updated to ${e.target.value}.`);
                      }}
                      className="mt-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-[#08245B] bg-slate-50"
                    >
                      <option value="This Month">This Month</option>
                      <option value="Last Month">Last Month</option>
                      <option value="This Quarter">This Quarter</option>
                      <option value="FY 2025-26">FY 2025-26</option>
                    </select>
                  )}
                </div>
                {Array.isArray(lines) && lines.length > 0 && (
                  <div className="space-y-0.5 text-xs text-slate-600">
                    {lines.map((ln: string, li: number) => (
                      <div key={li}>{ln}</div>
                    ))}
                  </div>
                )}
                {visibleBtns.length > 0 && (
                  <div className={`grid gap-2 pt-1 ${visibleBtns.length > 1 ? "grid-cols-2" : "grid-cols-1"}`}>
                    {visibleBtns.map((b: string, bi: number) => {
                      const isPrimary = bi === visibleBtns.length - 1;
                      return (
                        <button
                          type="button"
                          key={b}
                          disabled={submitting}
                          onClick={() => handleAction(b, String(title))}
                          className={`py-2.5 px-3 rounded-xl text-xs font-bold transition cursor-pointer flex items-center justify-center gap-1 ${
                            isPrimary
                              ? "bg-[#0755AD] hover:bg-[#08245B] text-white"
                              : "bg-white border border-[#0755AD]/40 hover:border-[#0755AD] text-[#0755AD]"
                          }`}
                        >
                          <span>{b}</span>
                        </button>
                      );
                    })}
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
                ) : kind === "select" ? (
                  <select
                    disabled={isReadOnlyMd2}
                    value={fields[label] ?? placeholder}
                    onChange={(e) => {
                      const val = e.target.value;
                      setFields((prev) => ({ ...prev, [label]: val }));
                      if (slug === "raise-material-indent" && label.toLowerCase() === "vendor" && val === "Unregistered Vendor") {
                        router.push(`/workspace/${role}/unregistered-vendor`);
                      }
                    }}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm bg-white text-[#08245B]"
                  >
                    <option value={placeholder}>{placeholder}</option>
                    {label.toLowerCase().includes("voucher type") && (
                      <>
                        <option value="Journal Voucher">Journal Voucher</option>
                        <option value="Receipt Voucher">Receipt Voucher</option>
                        <option value="Payment Voucher">Payment Voucher</option>
                      </>
                    )}
                    {(label.toLowerCase().includes("date range") ||
                      label.toLowerCase().includes("reporting period") ||
                      label.toLowerCase() === "period") && (
                      <>
                        <option value="Last Month">Last Month</option>
                        <option value="This Quarter">This Quarter</option>
                        <option value="Last Quarter">Last Quarter</option>
                        <option value="FY 2025-26">FY 2025-26</option>
                        <option value="All Time">All Time</option>
                      </>
                    )}
                    {label.toLowerCase().includes("employee / month") && (
                      <>
                        <option value="Ramesh • December 2026">Ramesh • December 2026</option>
                        <option value="Suresh • December 2026">Suresh • December 2026</option>
                        <option value="Karthik • December 2026">Karthik • December 2026</option>
                      </>
                    )}
                    {label.toLowerCase().includes("designation") && (
                      <>
                        <option value="Site Engineer • Engineering">Site Engineer • Engineering</option>
                        <option value="Site Supervisor • Operations">Site Supervisor • Operations</option>
                        <option value="Accountant • Finance">Accountant • Finance</option>
                        <option value="Driver • Logistics">Driver • Logistics</option>
                      </>
                    )}
                    {label.toLowerCase().includes("role / assigned project") && (
                      <>
                        <option value="Site Supervisor • Sindhuja Towers">Site Supervisor • Sindhuja Towers</option>
                        <option value="Project Engineer • Amma Venture">Project Engineer • Amma Venture</option>
                        <option value="Delivery Executive • Head Office">Delivery Executive • Head Office</option>
                      </>
                    )}
                    {label.toLowerCase().includes("joining date") && (
                      <>
                        <option value="21 Dec 2026">21 Dec 2026</option>
                        <option value="01 Jan 2027">01 Jan 2027</option>
                      </>
                    )}
                    {label.toLowerCase() === "category" && (
                      <>
                        <option value="Electrical Supplier">Electrical Supplier</option>
                        <option value="Civil Contractor">Civil Contractor</option>
                        <option value="Equipment Rental">Equipment Rental</option>
                        <option value="Transport & Logistics">Transport &amp; Logistics</option>
                      </>
                    )}
                    {label.toLowerCase() === "vendor" && (
                      <>
                        <option value="Balaji Steel Corporation">Balaji Steel Corporation (registered)</option>
                        <option value="Ravi Electricals">Ravi Electricals (registered)</option>
                        <option value="Unregistered Vendor">Unregistered Vendor</option>
                      </>
                    )}
                    {label.toLowerCase().includes("receipt status") && (
                      <>
                        <option value="Material Received • Quantities Incorrect">Material Received • Quantities Incorrect</option>
                        <option value="Partial Delivery">Partial Delivery</option>
                      </>
                    )}
                    {label.toLowerCase().includes("project") && (
                      <>
                        <option value="Amma Venture">Amma Venture</option>
                        <option value="Dhanashree Enclave">Dhanashree Enclave</option>
                        <option value="Green Valley Villas">Green Valley Villas</option>
                      </>
                    )}
                    {label.toLowerCase().includes("payment status") && (
                      <>
                        <option value="Paid • Cash">Paid • Cash</option>
                        <option value="Pay Later">Pay Later</option>
                      </>
                    )}
                    {label.toLowerCase().includes("client") && (
                      <>
                        <option value="P. Reddy • Flat 302">P. Reddy • Flat 302</option>
                        <option value="S. Verma • Flat 204">S. Verma • Flat 204</option>
                      </>
                    )}
                    {label.toLowerCase().includes("payment date") && (
                      <>
                        <option value="22 Dec 2026">22 Dec 2026</option>
                        <option value="23 Dec 2026">23 Dec 2026</option>
                        <option value="24 Dec 2026">24 Dec 2026</option>
                      </>
                    )}
                    {label.toLowerCase().includes("payment mode") && (
                      <>
                        <option value="Online • SBI">Online • SBI</option>
                        <option value="Cash • MD Cash">Cash • MD Cash</option>
                        <option value="Cheque • HDFC">Cheque • HDFC</option>
                      </>
                    )}
                  </select>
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
            const btns = block[1] as string[];
            const visibleBtns = isReadOnlyMd2 ? btns.filter(isAllowedForMd2) : btns;
            if (visibleBtns.length === 0) return null;
            return (
              <div key={idx} className={`grid gap-2.5 pt-2 ${visibleBtns.length === 3 ? "grid-cols-3" : visibleBtns.length > 1 ? "grid-cols-2" : "grid-cols-1"}`}>
                {visibleBtns.map((b, bi) => {
                  const isLogout = b.toLowerCase() === "logout" || b.toLowerCase() === "sign out";
                  const isPrimary = bi === visibleBtns.length - 1;
                  return (
                    <button
                      type="button"
                      key={b}
                      disabled={submitting}
                      onClick={() => handleAction(b)}
                      className={`py-3 rounded-full text-sm font-bold cursor-pointer transition ${
                        isLogout
                          ? "bg-rose-600 text-white shadow-md"
                          : isPrimary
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

      {profileModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-extrabold text-[#08245B] text-base">
                {profileModal === "edit" ? "Edit Profile" : "Change Password"}
              </h3>
              <button
                type="button"
                onClick={() => setProfileModal(null)}
                className="text-xs font-bold text-slate-500 hover:text-slate-800 cursor-pointer"
              >
                Close
              </button>
            </div>

            {modalError && (
              <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
                {modalError}
              </div>
            )}

            {profileModal === "edit" ? (
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-bold text-[#08245B] mb-1">Full Name</label>
                  <input
                    type="text"
                    value={profileName}
                    onChange={(e) => setProfileName(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#08245B] mb-1">Email</label>
                  <input
                    type="email"
                    value={profileEmail}
                    onChange={(e) => setProfileEmail(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#08245B] mb-1">Mobile</label>
                  <input
                    type="tel"
                    value={profileMobile}
                    onChange={(e) => setProfileMobile(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-bold text-[#08245B] mb-1">Current Password</label>
                  <input
                    type="password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="Enter current password"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#08245B] mb-1">New Password</label>
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
              </div>
            )}

            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={() => setProfileModal(null)}
                className="flex-1 py-2.5 rounded-xl border border-slate-300 text-xs font-bold text-[#08245B] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={async () => {
                  setSubmitting(true);
                  setModalError("");
                  try {
                    const payload =
                      profileModal === "edit"
                        ? { name: profileName, email: profileEmail, mobile: profileMobile }
                        : { currentPassword, newPassword };
                    const res = await fetch("/api/auth/me", {
                      method: "PATCH",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify(payload),
                    });
                    const data = await res.json();
                    if (!res.ok) {
                      setModalError(data.error || "Update failed");
                    } else {
                      if (data.user) setUser(data.user);
                      setProfileModal(null);
                      setToast(data.message || "Updated successfully.");
                    }
                  } catch {
                    setModalError("Network error.");
                  } finally {
                    setSubmitting(false);
                  }
                }}
                className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-[#FF9500] to-[#FF6B00] text-white text-xs font-bold cursor-pointer"
              >
                {submitting ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
