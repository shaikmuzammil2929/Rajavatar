"use client";

import React from "react";
import Link from "next/link";
import {
  BarChart3,
  FileText,
  IndianRupee,
  Download,
  BookOpen,
  Landmark,
  FileEdit,
  FileBarChart,
  Receipt,
  RefreshCw,
  Wallet,
  Settings,
  Building2,
  HardHat,
  CheckSquare,
  Package,
  ShoppingCart,
  Users,
  Ruler,
  AlertTriangle,
  ClipboardCheck,
  Truck,
  MapPin,
  History,
  FileCheck,
  Fuel,
  CalendarCheck,
  Umbrella,
  UserPlus,
  Award,
  GraduationCap,
  FolderOpen,
  ShieldCheck,
  PhoneCall,
  Target,
  Tag,
  Megaphone,
  Share2,
  Mail,
  Image as ImageIcon,
  UserCheck,
  ClipboardList,
  Wrench,
  Car,
  MessageSquare,
  HelpCircle,
  User,
  Handshake,
  Camera,
  TrendingUp,
} from "lucide-react";

const TILE_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  BarChart3,
  FileText,
  IndianRupee,
  Download,
  BookOpen,
  Landmark,
  FileEdit,
  FileBarChart,
  Receipt,
  RefreshCw,
  Wallet,
  Settings,
  Building2,
  HardHat,
  CheckSquare,
  Package,
  ShoppingCart,
  Users,
  Ruler,
  AlertTriangle,
  ClipboardCheck,
  Truck,
  MapPin,
  History,
  FileCheck,
  Fuel,
  CalendarCheck,
  Umbrella,
  UserPlus,
  Award,
  GraduationCap,
  FolderOpen,
  ShieldCheck,
  PhoneCall,
  Target,
  Tag,
  Megaphone,
  Share2,
  Mail,
  ImageIcon,
  UserCheck,
  ClipboardList,
  Wrench,
  Car,
  MessageSquare,
  HelpCircle,
  User,
  Handshake,
  Camera,
  TrendingUp,
};

export interface RoleTile {
  label: string;
  href: string;
  icon: string;
  primary?: boolean;
}

export function RoleGridDashboard({
  roleTitle,
  subtitle,
  userName,
  tiles,
  children,
}: {
  roleTitle: string;
  subtitle: string;
  userName: string;
  tiles: RoleTile[];
  children?: React.ReactNode;
}) {
  return (
    <div className="space-y-4">
      {/* Role Header Banner matching reference */}
      <div className="rounded-2xl bg-gradient-to-r from-[#E0F2FE] via-white to-[#BAE6FD] p-4 sm:p-5 shadow-sm border border-sky-100 flex items-center justify-between gap-3">
        <div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-[#08245B]">{roleTitle}</h2>
          <p className="text-xs sm:text-sm font-medium text-slate-600 mt-0.5">{subtitle}</p>
          <p className="text-[11px] font-bold text-[#0755AD] mt-1">Welcome, {userName}</p>
        </div>
        <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-gradient-to-br from-[#08245B] to-[#0755AD] text-white flex items-center justify-center shadow-md shrink-0">
          <HardHat className="w-7 h-7 text-[#FF8500]" />
        </div>
      </div>

      {/* 3-column / 4-column Tile Grid */}
      <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5 sm:gap-3">
        {tiles.map((tile) => {
          const Icon = TILE_ICONS[tile.icon] || BarChart3;
          return (
            <Link
              key={tile.label}
              href={tile.href}
              className={`rounded-2xl p-3 sm:p-4 flex flex-col items-center justify-center text-center min-h-[92px] shadow-sm border transition active:scale-[0.98] ${
                tile.primary
                  ? "bg-gradient-to-br from-[#0755AD] to-[#0284C7] text-white border-[#0755AD] shadow-md"
                  : "bg-white text-[#08245B] border-slate-100 hover:border-[#0755AD]"
              }`}
            >
              <Icon
                className={`w-6 h-6 sm:w-7 sm:h-7 mb-1.5 ${
                  tile.primary ? "text-white" : "text-[#08245B]"
                }`}
              />
              <span className="text-[11px] sm:text-xs font-bold leading-tight">
                {tile.label}
              </span>
            </Link>
          );
        })}
      </div>

      {children}
    </div>
  );
}
