"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ShoppingCart,
  Landmark,
  HardHat,
  Building2,
  FileText,
  Users,
  Briefcase,
  LayoutGrid,
  Send,
  Upload,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { safeFetchJson } from "@/lib/clientFetch";
import { PageLoading, PageError } from "@/components/PageState";
import type { AuthenticatedUser } from "@/lib/auth";

const CATEGORIES = [
  { key: "Material Supplier", icon: ShoppingCart },
  { key: "Electrical Supplier", icon: Landmark },
  { key: "Civil Contractor", icon: HardHat },
  { key: "Stationery", icon: FileText },
  { key: "Transport", icon: Briefcase },
  { key: "Material Procurement", icon: Building2 },
];

export default function AssignNewTaskPage() {
  const router = useRouter();
  const [user, setUser] = useState<AuthenticatedUser | null>(null);
  const [projects, setProjects] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [vendors, setVendors] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [category, setCategory] = useState(CATEGORIES[0].key);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [projectId, setProjectId] = useState("");
  const [assignedToId, setAssignedToId] = useState("");
  const [vendorId, setVendorId] = useState("");
  const [priority, setPriority] = useState("HIGH");
  const [dueDate, setDueDate] = useState("18 Dec 2026, 05:00 PM");
  const [remarks, setRemarks] = useState("");
  const [attachmentName, setAttachmentName] = useState("");
  const [toast, setToast] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const load = async () => {
    setLoading(true);
    setError("");
    const goLogin = () => router.push("/login");
    const [meRes, taskRes, procRes] = await Promise.all([
      safeFetchJson<{ user: AuthenticatedUser }>("/api/auth/me", goLogin),
      safeFetchJson<{ projects: any[]; users: any[] }>("/api/tasks", goLogin),
      safeFetchJson<{ vendors: any[] }>("/api/procurement", goLogin),
    ]);
    if (meRes.error || taskRes.error) {
      setError(meRes.error || taskRes.error || "Failed to load form.");
      setLoading(false);
      return;
    }
    if (meRes.data) setUser(meRes.data.user);
    if (taskRes.data) {
      setProjects(taskRes.data.projects || []);
      setUsers(taskRes.data.users || []);
      if (taskRes.data.projects?.[0]) setProjectId(taskRes.data.projects[0].id);
      if (taskRes.data.users?.[0]) setAssignedToId(taskRes.data.users[0].id);
    }
    if (procRes.data?.vendors) {
      setVendors(procRes.data.vendors);
      if (procRes.data.vendors[0]) setVendorId(procRes.data.vendors[0].id);
    }
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const submitTask = async (isDraft: boolean) => {
    if (!title.trim()) {
      setToast("Please enter a Task Title.");
      return;
    }
    setSubmitting(true);
    const fullDesc = [
      `[${category}] ${description}`.trim(),
      remarks.trim() ? `Remarks: ${remarks.trim()}` : "",
      attachmentName ? `Attachment: ${attachmentName}` : "",
      isDraft ? "(Saved as Draft)" : "",
    ]
      .filter(Boolean)
      .join(" • ");

    const res = await fetch("/api/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({
        title: title.trim(),
        description: fullDesc,
        category,
        linkedIndentId: category === "Material Procurement" ? vendorId : null,
        attachmentUrl: attachmentName || null,
        projectId,
        assignedToId,
        priority,
        dueDate,
      }),
    });
    if (res.ok) {
      if (isDraft) {
        setToast("Task saved as draft!");
        setSubmitting(false);
      } else {
        router.push("/tasks/assign");
      }
    } else {
      setSubmitting(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await submitTask(false);
  };

  if (loading) return <PageLoading text="Loading Assign New Task..." />;
  if (error || !user) {
    return <PageError error={error || "Session expired."} onRetry={load} onBackToLogin={() => router.push("/login")} />;
  }

  return (
    <AppShell user={user} title="Add New Task" backHref="/tasks/assign">
      {toast && (
        <div className="mb-3 p-3 rounded-xl bg-emerald-600 text-white text-xs font-bold flex items-center justify-between max-w-3xl mx-auto">
          <span>{toast}</span>
          <button type="button" onClick={() => setToast("")} className="underline ml-2 cursor-pointer">OK</button>
        </div>
      )}
      <form onSubmit={handleSubmit} className="space-y-3.5 max-w-3xl mx-auto">
        {/* 1. Task Category */}
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
          <div className="text-xs font-extrabold text-[#08245B] mb-2.5">1. Task Category *</div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {CATEGORIES.map((c) => {
              const Icon = c.icon;
              const active = category === c.key;
              return (
                <button
                  type="button"
                  key={c.key}
                  onClick={() => setCategory(c.key)}
                  className={`p-2.5 rounded-xl border text-left flex items-center gap-2 text-[11px] font-bold cursor-pointer transition ${
                    active ? "bg-[#EFF6FF] border-[#0755AD] text-[#08245B]" : "bg-white border-slate-200 text-slate-700"
                  }`}
                >
                  <Icon className={`w-4 h-4 shrink-0 ${active ? "text-[#0755AD]" : "text-slate-500"}`} />
                  <span className="leading-tight">{c.key}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 2. Task Details */}
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 space-y-3">
          <div className="text-xs font-extrabold text-[#08245B]">2. Task Details</div>
          <div>
            <label className="block text-[11px] font-bold text-slate-700 mb-1">Task Title *</label>
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Procure Cement & Steel"
              className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-slate-700 mb-1">Description / Work Details *</label>
            <textarea
              required
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Arrange 100 bags of cement and 2 tons of steel..."
              className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm"
            />
          </div>
        </div>

        {/* 3 & 4. Project & Conditional Linked Indent/Vendor */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
            <label className="block text-xs font-extrabold text-[#08245B] mb-2">3. Project / Site *</label>
            <select value={projectId} onChange={(e) => setProjectId(e.target.value)} className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm bg-white">
              {projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </div>
          {category === "Material Procurement" && (
            <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
              <label className="block text-xs font-extrabold text-[#08245B] mb-2">4. Linked Indent / Vendor</label>
              <select value={vendorId} onChange={(e) => setVendorId(e.target.value)} className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm bg-white">
                {vendors.map((v) => <option key={v.id} value={v.id}>{v.name}</option>)}
              </select>
            </div>
          )}
        </div>

        {/* 5 & 6. Assign To & Priority */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
            <label className="block text-xs font-extrabold text-[#08245B] mb-2">5. Assign To *</label>
            <select value={assignedToId} onChange={(e) => setAssignedToId(e.target.value)} className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm bg-white">
              {users.map((u) => <option key={u.id} value={u.id}>{u.name} ({u.designation})</option>)}
            </select>
          </div>
          <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
            <label className="block text-xs font-extrabold text-[#08245B] mb-2">6. Priority *</label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { key: "HIGH", label: "Urgent", cls: "border-rose-300 bg-rose-50 text-rose-700" },
                { key: "MEDIUM", label: "Normal", cls: "border-amber-300 bg-amber-50 text-amber-700" },
                { key: "LOW", label: "Low", cls: "border-sky-300 bg-sky-50 text-[#0755AD]" },
              ].map((p) => (
                <button
                  type="button"
                  key={p.key}
                  onClick={() => setPriority(p.key)}
                  className={`py-2 rounded-xl border text-xs font-bold cursor-pointer ${
                    priority === p.key ? `${p.cls} ring-2 ring-[#0755AD]` : "border-slate-200 bg-white text-slate-600"
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* 7. Due Date */}
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
          <label className="block text-xs font-extrabold text-[#08245B] mb-2">7. Priority / Due Date *</label>
          <input value={dueDate} onChange={(e) => setDueDate(e.target.value)} className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm" />
        </div>

        {/* 8. Instructions / Remarks */}
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
          <label className="block text-xs font-extrabold text-[#08245B] mb-2">8. Instructions / Remarks</label>
          <textarea
            rows={2}
            value={remarks}
            onChange={(e) => setRemarks(e.target.value)}
            placeholder="Collect material and upload receipt."
            className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm"
          />
        </div>

        {/* 9. Attachments */}
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
          <label className="block text-xs font-extrabold text-[#08245B] mb-2">9. Attachments</label>
          <label className="w-full px-4 py-3.5 rounded-xl border border-slate-200 bg-slate-50/70 flex items-center gap-2.5 text-sm font-semibold text-[#0755AD] cursor-pointer hover:border-[#0755AD] transition">
            <Upload className="w-4 h-4 shrink-0" />
            <span className="truncate">{attachmentName || "Upload supporting document"}</span>
            <input
              type="file"
              onChange={(e) => setAttachmentName(e.target.files?.[0]?.name || "")}
              className="hidden"
            />
          </label>
        </div>

        {/* Submit Row: Save Draft & Assign Task */}
        <div className="grid grid-cols-2 gap-3 pt-1">
          <button
            type="button"
            disabled={submitting}
            onClick={() => submitTask(true)}
            className="py-3 rounded-xl bg-white border border-slate-300 text-[#08245B] font-bold text-sm cursor-pointer hover:bg-slate-50"
          >
            Save Draft
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="py-3 rounded-xl bg-[#0755AD] hover:bg-[#08245B] text-white font-bold text-sm shadow-lg flex items-center justify-center gap-2 cursor-pointer"
          >
            <Send className="w-4 h-4" />
            <span>{submitting ? "Adding..." : "Add Task"}</span>
          </button>
        </div>
      </form>
    </AppShell>
  );
}
