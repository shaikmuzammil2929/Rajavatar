"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search, LayoutGrid, ChevronRight } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import {
  SCREENS_CATALOG,
  ROLE_META,
  mapUserRoleToCatalogRole,
} from "@/lib/screensCatalog";
import { safeFetchJson } from "@/lib/clientFetch";
import { PageLoading, PageError } from "@/components/PageState";
import type { AuthenticatedUser } from "@/lib/auth";

export default function WorkspaceDirectoryPage() {
  const router = useRouter();
  const [user, setUser] = useState<AuthenticatedUser | null>(null);
  const [selectedRole, setSelectedRole] = useState("MD1");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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
      setUser(res.data.user);
      setSelectedRole(mapUserRoleToCatalogRole(res.data.user.roleCode));
    }
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  if (loading) return <PageLoading text="Loading Role Screens..." />;
  if (error || !user) {
    return <PageError error={error || "Session expired."} onRetry={load} onBackToLogin={() => router.push("/login")} />;
  }

  const userCatalogRole = mapUserRoleToCatalogRole(user.roleCode);
  const allowedRoles = user.roleDef.isMd
    ? Object.keys(ROLE_META)
    : [userCatalogRole];

  const screens = SCREENS_CATALOG.filter(
    (s) =>
      s.role === selectedRole &&
      (!search.trim() || s.title.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <AppShell user={user} title="All Role Screens (172)" backHref={user.roleDef.defaultRoute}>
      <div className="mb-3">
        <h2 className="text-lg font-extrabold text-[#08245B]">Rajavatar Business 360 Screens</h2>
        <p className="text-xs text-slate-500">
          {user.roleDef.isMd
            ? "All 172 screens across 7 role panels"
            : `Authorized screens for ${user.roleDef.name}`}
        </p>
      </div>

      {/* Role Switcher Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 mb-3">
        {allowedRoles.map((rKey) => {
          const meta = (ROLE_META as Record<string, { name: string }>)[rKey];
          return (
            <button
              type="button"
              key={rKey}
              onClick={() => setSelectedRole(rKey)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap cursor-pointer ${
                selectedRole === rKey
                  ? "bg-[#0755AD] text-white shadow-sm"
                  : "bg-white text-slate-700 border border-slate-200"
              }`}
            >
              {meta?.name || rKey}
            </button>
          );
        })}
      </div>

      {/* Search */}
      <div className="flex items-center gap-2 bg-white rounded-xl border border-slate-200 px-3.5 py-2.5 mb-4 shadow-xs">
        <Search className="w-4 h-4 text-slate-400 shrink-0" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search screens by name..."
          className="w-full text-xs sm:text-sm focus:outline-none"
        />
      </div>

      {/* Screens Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
        {screens.map((sc) => (
          <Link
            key={`${sc.role}-${sc.slug}`}
            href={`/workspace/${sc.role}/${sc.slug}`}
            className="bg-white rounded-2xl p-3.5 shadow-sm border border-slate-100 hover:border-[#0755AD] flex items-center justify-between gap-2 transition"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-sky-50 text-[#0755AD] flex items-center justify-center shrink-0">
                <LayoutGrid className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="font-extrabold text-[#08245B] text-xs sm:text-sm truncate">{sc.title}</div>
                <div className="text-[10px] text-slate-500">{sc.role} • {sc.active}</div>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
          </Link>
        ))}
      </div>
    </AppShell>
  );
}
