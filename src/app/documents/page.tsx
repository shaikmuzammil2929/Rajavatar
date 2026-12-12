"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { FileText, Lock } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import type { AuthenticatedUser } from "@/lib/auth";

export default function DocumentsPage() {
  const router = useRouter();
  const [user, setUser] = useState<AuthenticatedUser | null>(null);
  const [docs, setDocs] = useState<any[]>([]);

  useEffect(() => {
    Promise.all([fetch("/api/auth/me"), fetch("/api/operations")]).then(
      async ([meRes, opRes]) => {
        if (meRes.status === 401) return router.push("/login");
        setUser((await meRes.json()).user);
        setDocs((await opRes.json()).documents || []);
      }
    );
  }, [router]);

  if (!user) return null;

  return (
    <AppShell user={user} title="Documents & Files">
      <div className="space-y-2.5">
        {docs.map((d) => (
          <div key={d.id} className="bg-white rounded-2xl p-3.5 shadow-sm border border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-3 min-w-0">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${d.isConfidentialMd ? "bg-rose-50 text-rose-600" : "bg-sky-50 text-[#0755AD]"}`}>
                {d.isConfidentialMd ? <Lock className="w-5 h-5" /> : <FileText className="w-5 h-5" />}
              </div>
              <div className="min-w-0">
                <div className="font-extrabold text-[#08245B] text-sm truncate">{d.title}</div>
                <div className="text-xs text-slate-500">REF: {d.refNo} • {d.category}</div>
              </div>
            </div>
            <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-slate-100 text-slate-700">{d.fileType}</span>
          </div>
        ))}
      </div>
    </AppShell>
  );
}
