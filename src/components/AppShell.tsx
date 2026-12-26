"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Home,
  Building2,
  ClipboardCheck,
  FileBarChart,
  CheckSquare,
  ShoppingCart,
  Users,
  Truck,
  Bell,
  ArrowLeft,
  Menu,
  X,
  LogOut,
  FolderOpen,
  Settings,
  Wallet,
  FileSpreadsheet,
  PlusSquare,
  Landmark,
  Eye,
  User,
  FileText,
  BookOpen,
  CalendarCheck,
  IndianRupee,
  MapPin,
  Package,
} from "lucide-react";
import { BrandLogo } from "./BrandLogo";
import type { AuthenticatedUser } from "@/lib/auth";

interface AppShellProps {
  user: AuthenticatedUser;
  title?: string;
  backHref?: string;
  headerRight?: React.ReactNode;
  unreadCount?: number;
  children: React.ReactNode;
  isHomeDashboard?: boolean;
  hangingAction?: { label: string; href?: string; onClick?: () => void };
}

function getRoleBottomNav(user: AuthenticatedUser) {
  switch (user.roleCode) {
    case "MD_1":
      return [
        { label: "Home", href: "/dashboard/md", icon: Home },
        { label: "Add Task", href: "/tasks/assign", icon: PlusSquare },
        { label: "Approvals", href: "/approvals", icon: ClipboardCheck },
        { label: "Projects", href: "/projects", icon: Building2 },
        { label: "Finance", href: "/finance", icon: Landmark },
        { label: "Vendors", href: "/procurement/vendors", icon: Users },
      ];
    case "MD_2":
      return [
        { label: "Home", href: "/dashboard/md", icon: Home },
        { label: "Projects", href: "/projects", icon: Building2 },
        { label: "Finance", href: "/finance", icon: Landmark },
        { label: "Reports", href: "/reports", icon: FileBarChart },
        { label: "Profile", href: "/profile", icon: User },
      ];
    case "ACCOUNTANT":
    case "ACCOUNTS_MANAGER":
      return [
        { label: "Home", href: "/dashboard/accountant", icon: Home },
        { label: "Tasks", href: "/tasks", icon: CheckSquare },
        { label: "Approvals", href: "/approvals", icon: ClipboardCheck },
        { label: "Expenses", href: "/finance", icon: FileText },
      ];
    case "PROJECT_HEAD":
    case "PROJECT_ENGINEER":
      return [
        { label: "Home", href: "/dashboard/project-head", icon: Home },
        { label: "Projects", href: "/projects", icon: Building2 },
        { label: "Indents", href: "/procurement/indents", icon: ShoppingCart },
        { label: "Tasks", href: "/tasks", icon: CheckSquare },
        { label: "Payment Request", href: "/contractor/billing", icon: Wallet },
      ];
    case "SITE_SUPERVISOR":
      return [
        { label: "Home", href: "/dashboard/site-supervisor", icon: Home },
        { label: "My Site", href: "/projects", icon: MapPin },
        { label: "My Tasks", href: "/tasks", icon: CheckSquare },
        { label: "Materials", href: "/procurement/receipts", icon: Package },
        { label: "Indents", href: "/procurement/indents", icon: ShoppingCart },
      ];
    case "DELIVERY_EXEC":
    case "PROCUREMENT_EXEC":
      return [
        { label: "Home", href: "/dashboard/delivery", icon: Home },
        { label: "Tasks", href: "/tasks", icon: CheckSquare },
        { label: "Dispatch", href: "/deliveries", icon: Truck },
        { label: "My Cash", href: "/workspace/DE/my-cash-holding", icon: Wallet },
      ];
    case "HR_ADMIN":
      return [
        { label: "Home", href: "/dashboard/hr", icon: Home },
        { label: "Employees", href: "/employees", icon: Users },
        { label: "Attendance", href: "/employees/attendance", icon: CalendarCheck },
        { label: "Payroll", href: "/employees/payroll", icon: IndianRupee },
        { label: "Expenses", href: "/operations/requests", icon: Wallet },
      ];
    case "GENERAL_EMPLOYEE":
      return [
        { label: "Home", href: "/dashboard/employee", icon: Home },
        { label: "Attendance", href: "/employees/attendance", icon: CalendarCheck },
        { label: "My Projects", href: "/projects", icon: FolderOpen },
        { label: "Meetings", href: "/tasks", icon: CalendarCheck },
      ];
    default:
      return [
        { label: "Home", href: user.roleDef.defaultRoute, icon: Home },
        { label: "Tasks", href: "/tasks", icon: CheckSquare },
        { label: "Approvals", href: "/approvals", icon: ClipboardCheck },
        { label: "Expenses", href: "/finance", icon: Wallet },
      ];
  }
}

export function AppShell({
  user,
  title,
  backHref,
  headerRight,
  unreadCount = 3,
  children,
  isHomeDashboard = false,
  hangingAction,
}: AppShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  };

  const bottomNavItems = getRoleBottomNav(user);
  const isProjectRole = user.roleCode === "PROJECT_HEAD" || user.roleCode === "PROJECT_ENGINEER";
  const isDeliveryExec = user.roleCode === "DELIVERY_EXEC" || user.roleCode === "PROCUREMENT_EXEC";

  const desktopLinks = [
    { label: "Dashboard", href: user.roleDef.defaultRoute, icon: Home, show: true },
    { label: user.roleDef.isMd ? "Add Task" : "Tasks", href: user.roleDef.isMd ? "/tasks/assign" : "/tasks", icon: user.roleDef.isMd ? PlusSquare : CheckSquare, show: user.roleCode !== "MD_2" },
    { label: "Approvals", href: "/approvals", icon: ClipboardCheck, show: true },
    { label: "Projects", href: "/projects", icon: Building2, show: user.roleDef.isMd || user.roleDef.permissions.modules.includes("projects") },
    { label: user.roleDef.isMd ? "Finance" : "Expenses & Finance", href: "/finance", icon: Landmark, show: user.roleDef.isMd || user.roleDef.permissions.canManageFinance || isProjectRole },
    { label: "Vendors", href: "/procurement/vendors", icon: Users, show: user.roleDef.isMd && !isProjectRole },
    { label: "Contractors", href: "/contractor/work-orders", icon: Users, show: user.roleDef.isMd && !isProjectRole },
    { label: "Procurement", href: "/procurement", icon: ShoppingCart, show: (user.roleDef.isMd || user.roleDef.permissions.modules.includes("procurement")) && !isDeliveryExec && !isProjectRole },
    { label: "Dispatch", href: "/deliveries", icon: Truck, show: isDeliveryExec },
    { label: "Employees / HR", href: "/employees", icon: Users, show: user.roleDef.isMd || user.roleDef.permissions.canManageHr },
    { label: "Reports", href: "/reports", icon: FileBarChart, show: (user.roleDef.isMd || user.roleDef.permissions.canExportReports) && !isProjectRole },
    { label: "Documents", href: "/documents", icon: FolderOpen, show: true },
    { label: "Profile & Settings", href: "/profile", icon: Settings, show: true },
  ].filter((l) => l.show);

  const initials = user.name
    .split(" ")
    .map((n) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const isMd2Viewer = user.roleCode === "MD_2";

  return (
    <div className="h-[100dvh] w-full max-w-[100vw] flex bg-[#EAF6FF] overflow-hidden">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-gradient-to-b from-[#08245B] via-[#08245B] to-[#0755AD] text-white shadow-xl z-40">
        <div className="p-4 border-b border-white/10 flex items-center justify-between">
          <BrandLogo compact light />
        </div>

        <div className="px-4 py-3 border-b border-white/10 bg-white/5">
          <div className="text-xs text-sky-200 font-medium flex items-center justify-between">
            <span>{user.roleDef.name}</span>
            {isMd2Viewer && (
              <span className="px-1.5 py-0.5 rounded bg-amber-400/20 text-amber-200 text-[9px] font-bold">
                VIEW ONLY
              </span>
            )}
          </div>
          <div className="text-sm font-bold truncate">{user.name}</div>
          <div className="text-[11px] text-sky-300">{user.empCode}</div>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-1">
          {desktopLinks.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href + "/"));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-transform active:scale-[0.99] ${
                  active
                    ? "bg-[#FF8500] text-white shadow-md"
                    : "text-sky-100 hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-3 border-t border-white/10">
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-white/10 hover:bg-rose-600/80 text-sm font-semibold transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Mobile Drawer Overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs" onClick={() => setSidebarOpen(false)} />
          <div className="relative w-72 max-w-[82vw] bg-gradient-to-b from-[#08245B] to-[#0755AD] text-white h-full flex flex-col shadow-2xl z-10">
            <div className="p-4 flex items-center justify-between border-b border-white/10">
              <BrandLogo compact light />
              <button type="button" onClick={() => setSidebarOpen(false)} className="p-1.5 rounded-lg bg-white/10">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="px-4 py-3 bg-white/5 border-b border-white/10">
              <div className="text-xs text-sky-200">{user.roleDef.name}</div>
              <div className="font-bold">{user.name}</div>
              <div className="text-xs text-sky-300">{user.empCode} • {user.designation}</div>
            </div>
            <nav className="flex-1 overflow-y-auto p-3 space-y-1">
              {desktopLinks.map((item) => {
                const Icon = item.icon;
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setSidebarOpen(false)}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium ${
                      active ? "bg-[#FF8500] text-white" : "text-sky-100 hover:bg-white/10"
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
            <div className="p-3 border-t border-white/10">
              <button
                type="button"
                onClick={handleLogout}
                className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-rose-600/90 text-white text-sm font-semibold"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 lg:pl-64 flex flex-col h-[100dvh] w-full max-w-[100vw] overflow-hidden">
        {/* Fixed Top Header (flex-locked, zero scroll jitter) */}
        <header
          className="shrink-0 z-30 bg-gradient-to-r from-[#08245B] to-[#0755AD] text-white shadow-md"
        >
          <div className="flex items-center justify-between px-3 sm:px-6 h-14">
            <div className="flex items-center gap-2.5 min-w-0">
              {isHomeDashboard ? (
                <button
                  type="button"
                  onClick={() => setSidebarOpen(true)}
                  aria-label="Open menu"
                  className="lg:hidden p-1.5 rounded-lg hover:bg-white/10 active:scale-95 transition cursor-pointer"
                >
                  <Menu className="w-5 h-5" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => (backHref ? router.push(backHref) : router.back())}
                  aria-label="Go back"
                  className="p-1.5 rounded-lg hover:bg-white/10 active:scale-95 transition cursor-pointer"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>
              )}

              {isHomeDashboard ? (
                <div className="flex items-center gap-2 lg:hidden">
                  <BrandLogo compact light />
                </div>
              ) : null}

              <h1 className={`font-bold text-base sm:text-lg truncate ${isHomeDashboard ? "hidden lg:block" : "block"}`}>
                {title || user.roleDef.shortTitle}
              </h1>
            </div>

            <div className="flex items-center gap-2 sm:gap-3 shrink-0">
              {isMd2Viewer && (
                <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-400/20 border border-amber-300/30 text-amber-200 text-[11px] font-bold">
                  <Eye className="w-3.5 h-3.5" /> View Only
                </span>
              )}
              {headerRight}
              <Link
                href="/notifications"
                className="relative p-2 rounded-full hover:bg-white/10 transition"
                aria-label="Notifications"
              >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-[#FF8500] text-[10px] font-bold flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </Link>
              <Link
                href="/profile"
                className="flex items-center gap-2 pl-1 pr-2 py-1 rounded-full bg-white/10 hover:bg-white/20 transition"
              >
                <div className="w-7 h-7 rounded-full bg-gradient-to-br from-[#FF8500] to-amber-600 flex items-center justify-center text-xs font-bold text-white shadow">
                  {initials}
                </div>
                <span className="hidden sm:inline text-xs font-semibold max-w-[120px] truncate">
                  {user.name}
                </span>
              </Link>
            </div>
          </div>
        </header>

        {/* Page Body (smooth internal scroll between locked header & footer) */}
        <main className="flex-1 min-h-0 min-w-0 w-full overflow-y-auto overflow-x-clip overscroll-y-contain touch-pan-y relative">
          <div className={`w-full max-w-7xl mx-auto px-3 sm:px-6 pt-3 ${hangingAction ? "pb-20" : "pb-6"} lg:pb-8 animate-fade-in`}>
            {children}
          </div>

          {/* Global Hanging Action Button */}
          {hangingAction && user.roleCode !== "MD_2" && (
            hangingAction.href ? (
              <Link
                href={hangingAction.href}
                className="fixed right-4 bottom-20 lg:bottom-8 lg:right-8 z-30 inline-flex items-center gap-2 px-4 py-3 rounded-full bg-gradient-to-r from-[#FF9500] to-[#FF6B00] hover:from-[#FF8500] hover:to-[#EA580C] text-white text-xs sm:text-sm font-extrabold shadow-xl shadow-orange-500/35 active:scale-95 transition"
              >
                <PlusSquare className="w-4 h-4" />
                <span>{hangingAction.label}</span>
              </Link>
            ) : (
              <button
                type="button"
                onClick={hangingAction.onClick}
                className="fixed right-4 bottom-20 lg:bottom-8 lg:right-8 z-30 inline-flex items-center gap-2 px-4 py-3 rounded-full bg-gradient-to-r from-[#FF9500] to-[#FF6B00] hover:from-[#FF8500] hover:to-[#EA580C] text-white text-xs sm:text-sm font-extrabold shadow-xl shadow-orange-500/35 active:scale-95 transition cursor-pointer"
              >
                <PlusSquare className="w-4 h-4" />
                <span>{hangingAction.label}</span>
              </button>
            )
          )}
        </main>

        {/* Role-Specific Mobile Bottom Navigation (flex-locked at bottom, zero scroll jitter) */}
        <nav
          aria-label="Mobile Bottom Navigation"
          className="lg:hidden shrink-0 w-full max-w-[100vw] z-40 bg-white border-t border-slate-200 shadow-[0_-4px_16px_rgba(8,36,91,0.08)] safe-bottom"
        >
          <div
            className="grid h-16"
            style={{ gridTemplateColumns: `repeat(${bottomNavItems.length}, minmax(0, 1fr))` }}
          >
            {bottomNavItems.map((item) => {
              const Icon = item.icon;
              const active =
                pathname === item.href ||
                (item.href === user.roleDef.defaultRoute && pathname.startsWith("/dashboard")) ||
                (item.href !== "/" && !item.href.startsWith("/dashboard") && pathname.startsWith(item.href + "/"));
              return (
                <Link
                  key={item.label}
                  href={item.href}
                  className={`flex flex-col items-center justify-center gap-0.5 text-[10px] sm:text-[11px] font-bold transition-colors relative px-0.5 ${
                    active ? "text-[#0755AD]" : "text-slate-600 hover:text-[#0755AD]"
                  }`}
                >
                  <Icon className={`w-5 h-5 ${active ? "text-[#FF8500]" : "text-[#0755AD]"}`} />
                  <span className="truncate max-w-full">{item.label}</span>
                  {active && (
                    <span className="absolute bottom-1 w-7 h-0.5 rounded-full bg-[#FF8500]" />
                  )}
                </Link>
              );
            })}
          </div>
        </nav>
      </div>
    </div>
  );
}
