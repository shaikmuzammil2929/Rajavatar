"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Upload, ChevronRight } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { safeFetchJson } from "@/lib/clientFetch";
import { uploadFileToS3 } from "@/lib/uploadClient";
import { PageLoading, PageError } from "@/components/PageState";
import type { AuthenticatedUser } from "@/lib/auth";

export default function AddProjectPage() {
  const router = useRouter();
  const [user, setUser] = useState<AuthenticatedUser | null>(null);
  const [employees, setEmployees] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [name, setName] = useState("");
  const [location, setLocation] = useState("");
  const [startDate, setStartDate] = useState("");
  const [targetDate, setTargetDate] = useState("");
  const [projectHeadId, setProjectHeadId] = useState("");
  const [siteSupervisorId, setSiteSupervisorId] = useState("");
  const [description, setDescription] = useState("");
  const [docName, setDocName] = useState("");
  const [docUrl, setDocUrl] = useState("");
  const [ownerPhone, setOwnerPhone] = useState("");
  const [projectDp, setProjectDp] = useState("");
  const [projectDpName, setProjectDpName] = useState("");
  const [uploadingDp, setUploadingDp] = useState(false);
  const [uploadingDoc, setUploadingDoc] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const load = async () => {
    setLoading(true);
    setError("");
    const goLogin = () => router.push("/login");
    const [meRes, taskRes] = await Promise.all([
      safeFetchJson<{ user: AuthenticatedUser }>("/api/auth/me", goLogin),
      safeFetchJson<{ users: any[] }>("/api/tasks", goLogin),
    ]);
    if (meRes.error) {
      setError(meRes.error);
      setLoading(false);
      return;
    }
    if (meRes.data) setUser(meRes.data.user);
    if (taskRes.data?.users) setEmployees(taskRes.data.users);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !location.trim()) return;
    setSubmitting(true);
    const res = await fetch("/api/projects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({
        name: name.trim(),
        location: location.trim(),
        startDate: startDate || "01 Feb 2026",
        targetDate: targetDate || "31 Dec 2026",
        projectHeadId: projectHeadId || undefined,
        siteSupervisorId: siteSupervisorId || undefined,
        ownerPhone: ownerPhone.trim() || undefined,
        imageUrl: projectDp || undefined,
        description: docUrl ? `${description} (Doc: ${docUrl})`.trim() : docName ? `${description} (Doc: ${docName})`.trim() : description,
      }),
    });
    if (res.ok) {
      router.push("/projects");
    } else {
      const d = await res.json().catch(() => null);
      setError(d?.error || "Failed to create project.");
      setSubmitting(false);
    }
  };

  if (loading) return <PageLoading text="Loading Add Project..." />;
  if (error || !user) {
    return <PageError error={error || "Session expired."} onRetry={load} onBackToLogin={() => router.push("/login")} />;
  }

  return (
    <AppShell user={user} title="Add Project" backHref="/projects">
      <form onSubmit={handleSubmit} className="space-y-4 max-w-2xl mx-auto">
        <div>
          <label className="block text-xs font-extrabold text-[#08245B] mb-1.5">Project name</label>
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Enter project name"
            className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0755AD]/25"
          />
        </div>

        <div>
          <label className="block text-xs font-extrabold text-[#08245B] mb-1.5">Site address</label>
          <input
            required
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="Enter site address"
            className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0755AD]/25"
          />
        </div>

        <div>
          <label className="block text-xs font-extrabold text-[#08245B] mb-1.5">Start date</label>
          <div className="relative">
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#0755AD]/25"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-extrabold text-[#08245B] mb-1.5">Expected completion</label>
          <div className="relative">
            <input
              type="date"
              value={targetDate}
              onChange={(e) => setTargetDate(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#0755AD]/25"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-extrabold text-[#08245B] mb-1.5">Project head</label>
          <div className="relative">
            <select
              value={projectHeadId}
              onChange={(e) => setProjectHeadId(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white text-sm text-slate-700 appearance-none focus:outline-none focus:ring-2 focus:ring-[#0755AD]/25"
            >
              <option value="">Select employee</option>
              {employees.map((emp) => (
                <option key={emp.id} value={emp.id}>
                  {emp.name} ({emp.designation})
                </option>
              ))}
            </select>
            <ChevronRight className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        </div>

        <div>
          <label className="block text-xs font-extrabold text-[#08245B] mb-1.5">Site supervisor</label>
          <div className="relative">
            <select
              value={siteSupervisorId}
              onChange={(e) => setSiteSupervisorId(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white text-sm text-slate-700 appearance-none focus:outline-none focus:ring-2 focus:ring-[#0755AD]/25"
            >
              <option value="">Select employee</option>
              {employees.map((emp) => (
                <option key={emp.id} value={emp.id}>
                  {emp.name} ({emp.designation})
                </option>
              ))}
            </select>
            <ChevronRight className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        </div>

        <div>
          <label className="block text-xs font-extrabold text-[#08245B] mb-1.5">Description / Remarks</label>
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Enter project details"
            className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0755AD]/25"
          />
        </div>

        <div>
          <label className="block text-xs font-extrabold text-[#08245B] mb-1.5">Project picture (DP)</label>
          <label className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white flex items-center gap-3 text-sm font-semibold text-[#08245B] cursor-pointer hover:border-[#0755AD] transition">
            {projectDp ? (
              <img src={projectDp} alt="Project preview" className="w-10 h-10 rounded-lg object-cover border border-slate-200" />
            ) : (
              <Upload className="w-4 h-4 text-[#0755AD]" />
            )}
            <span className="truncate">
              {uploadingDp ? "Uploading to AWS S3..." : projectDpName || "Upload project picture (DP)"}
            </span>
            <input
              type="file"
              accept="image/*"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                setProjectDpName(file.name);
                setUploadingDp(true);
                try {
                  const uploaded = await uploadFileToS3(file, "projects");
                  setProjectDp(uploaded.url);
                } catch (err: any) {
                  alert(err?.message || "Failed to upload picture to S3");
                } finally {
                  setUploadingDp(false);
                }
              }}
              className="hidden"
            />
          </label>
        </div>

        <div>
          <label className="block text-xs font-extrabold text-[#08245B] mb-1.5">Owner number</label>
          <input
            type="tel"
            value={ownerPhone}
            onChange={(e) => setOwnerPhone(e.target.value)}
            placeholder="Enter owner mobile number"
            className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0755AD]/25"
          />
        </div>

        <div>
          <label className="block text-xs font-extrabold text-[#08245B] mb-1.5">Project documents</label>
          <label className="w-full px-4 py-3.5 rounded-xl border border-slate-200 bg-white flex items-center gap-2.5 text-sm font-semibold text-[#08245B] cursor-pointer hover:border-[#0755AD] transition">
            <Upload className="w-4 h-4 text-[#0755AD]" />
            <span>{uploadingDoc ? "Uploading to AWS S3..." : docName || "Upload file"}</span>
            <input
              type="file"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                setDocName(file.name);
                setUploadingDoc(true);
                try {
                  const uploaded = await uploadFileToS3(file, "project-docs");
                  setDocUrl(uploaded.url);
                } catch (err: any) {
                  alert(err?.message || "Failed to upload document to S3");
                } finally {
                  setUploadingDoc(false);
                }
              }}
              className="hidden"
            />
          </label>
        </div>

        <div className="grid grid-cols-2 gap-3 pt-2">
          <button
            type="button"
            onClick={() => router.push("/projects")}
            className="py-3 rounded-xl bg-white border border-slate-200 text-[#08245B] font-bold text-sm cursor-pointer hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="py-3 rounded-xl bg-[#0755AD] hover:bg-[#08245B] text-white font-bold text-sm shadow-md cursor-pointer disabled:opacity-60"
          >
            {submitting ? "Creating..." : "Create Project"}
          </button>
        </div>
      </form>
    </AppShell>
  );
}
