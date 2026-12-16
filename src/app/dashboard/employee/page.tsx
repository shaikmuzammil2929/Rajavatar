"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import { EmployeeHomeView } from "@/components/EmployeeHomeView";
import { safeFetchJson } from "@/lib/clientFetch";
import { PageLoading, PageError } from "@/components/PageState";

export default function GeneralEmployeeDashboard() {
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
      <EmployeeHomeView data={data} />
    </AppShell>
  );
}
