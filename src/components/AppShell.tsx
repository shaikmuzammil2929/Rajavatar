"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Home,
  Building2,
  ClipboardCheck,
  FileBarChart,
  LayoutGrid,
  CheckSquare,
  Landmark,
  Receipt,
  Camera,
  PackageCheck,
  User,
  FileText,
  ShoppingCart,
  Users,
  Truck,
  Package,
  History,
  CalendarCheck,
  IndianRupee,
  MapPin,
  FileSpreadsheet,
  Megaphone,
  UserCheck,
  ClipboardList,
  Car,
  Fuel,
  Umbrella,
  Bell,
  ArrowLeft,
  Menu,
  X,
  LogOut,
  Shield,
  FolderOpen,
  Settings,
} from "lucide-react";
import { BrandLogo } from "./BrandLogo";
import type { AuthenticatedUser } from "@/lib/auth";

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Home,
  Building2,
  ClipboardCheck,
  FileBarChart,
  LayoutGrid,
  CheckSquare,
  Landmark,
  Receipt,
  Camera,
  PackageCheck,
  User,
  FileText,
  ShoppingCart,
  Users,
  Truck,
  Package,
  History,
  CalendarCheck,
  IndianRupee,
  MapPin,
  FileSpreadsheet,
  Megaphone,
  UserCheck,
  ClipboardList,
  Car,
  Fuel,
  Umbrella,
};

interface AppShellProps {
  user: AuthenticatedUser;
  title?: string;
  backHref?: string;
  headerRight?: React.ReactNode;
  unreadCount?: number;
  children: React.ReactNode;
  isHomeDashboard?: boolean;
}

export function AppShell({
  user,
  title,
  backHref,
  headerRight,
  unreadCount = 3,
  children,
  isHomeDashboard = false,
}: AppShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  };

  const navItems = user.roleDef.bottomNav;

  const desktopLinks = [
    { label: "Dashboard", href: user.roleDef.defaultRoute, icon: Home, show: true },
    { label: "Projects", href: "/projects", icon: Building2, show: user.roleDef.isMd || user.roleDef.permissions.modules.includes("projects") },
    { label: "Approvals", href: "/approvals", icon: ClipboardCheck, show: user.roleDef.isMd || user.roleDef.permissions.modules.includes("approvals") },
    { label: "Tasks", href: "/tasks", icon: CheckSquare, show: true },
    { label: "Finance & Accounts", href: "/finance", icon: Landmark, show: user.roleDef.isMd || user.roleDef.permissions.canManageFinance },
    { label: "Procurement", href: "/procurement", icon: ShoppingCart, show: user.roleDef.isMd || user.roleDef.permissions.modules.includes("procurement") },
    { label: "Deliveries", href: "/deliveries", icon: Truck, show: user.roleDef.isMd || user.roleDef.permissions.modules.includes("deliveries") },
    { label: "Employees & HR", href: "/employees", icon: Users, show: user.roleDef.isMd || user.roleDef.permissions.canManageHr },
    { label: "CRM & Sales", href: "/crm/leads", icon: FileSpreadsheet, show: user.roleDef.isMd || user.roleDef.permissions.modules.includes("crm") },
    { label: "Reports", href: "/reports", icon: FileBarChart, show: user.roleDef.isMd || user.roleDef.permissions.canExportReports },
    { label: "Documents", href: "/documents", icon: FolderOpen, show: true },
    { label: "More / Settings", href: "/more", icon: Settings, show: true },
  ].filter((l) => l.show);

  return (
    <div className="min-h-screen flex bg-[#EAF6FF] overflow-x-hidden">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-gradient-to-b from-[#08245B] via-[#08245B] to-[#0755AD] text-white shadow-xl z-40">
        <div className="p-4 border-b border-white/10 flex items-center justify-between">
          <BrandLogo compact light />
        </div>

        <div className="px-4 py-3 border-b border-white/10 bg-white/5">
          <div className="text-xs text-sky-200 font-medium">{user.roleDef.name}</div>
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
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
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
              <button onClick={() => setSidebarOpen(false)} className="p-1.5 rounded-lg bg-white/10">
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
      <div className="flex-1 lg:pl-64 flex flex-col min-h-screen w-full max-w-full">
        {/* Top Header */}
        <header className="sticky top-0 z-30 bg-gradient-to-r from-[#08245B] to-[#0755AD] text-white shadow-md">
          <div className="flex items-center justify-between px-3 sm:px-6 h-14">
            <div className="flex items-center gap-2.5 min-w-0">
              {isHomeDashboard ? (
                <button
                  onClick={() => setSidebarOpen(true)}
                  aria-label="Open menu"
                  className="lg:hidden p-1.5 rounded-lg hover:bg-white/10 active:scale-95 transition"
                >
                  <Menu className="w-5 h-5" />
                </button>
              ) : (
                <button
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
                  {user.name
                    .split(" ")
                    .map((n) => n[0])
                    .slice(0, 2)
                    .join("")}
                </div>
                <span className="hidden sm:inline text-xs font-semibold max-w-[120px] truncate">
                  {user.name}
                </span>
              </Link>
            </div>
          </div>
        </header>

        {/* Page Body */}
        <main className="flex-1 w-full max-w-7xl mx-auto px-3 sm:px-6 pt-3 pb-24 lg:pb-8 animate-fade-in">
          {children}
        </main>

        {/* Mobile Sticky Bottom Navigation */}
        <nav
          aria-label="Mobile Bottom Navigation"
          className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white border-t border-slate-200 shadow-[0_-4px_16px_rgba(8,36,91,0.08)] safe-bottom"
        >
          <div className="grid grid-cols-5 h-16">
            {navItems.map((item) => {
              const Icon = ICON_MAP[item.icon] || Shield;
              const baseHref = item.href.split("?")[0];
              const active =
                pathname === baseHref ||
                (baseHref !== "/" && !baseHref.startsWith("/dashboard") && pathname.startsWith(baseHref + "/"));
              return (
                <Link
                  key={item.label}
                  href={item.href}
                  className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold transition-colors ${
                    active ? "text-[#FF8500]" : "text-slate-600 hover:text-[#0755AD]"
                  }`}
                >
                  <Icon className={`w-5 h-5 ${active ? "text-[#FF8500]" : "text-[#0755AD]"}`} />
                  <span className="truncate max-w-[68px]">{item.label}</span>
                </Link>
              );
            })}
          </div>
        </nav>
      </div>
    </div>
  );
}
