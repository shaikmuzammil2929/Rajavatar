"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Camera, Plus, X, Upload } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { uploadFileToS3 } from "@/lib/uploadClient";
import type { AuthenticatedUser } from "@/lib/auth";

export default function SiteUpdatesPage() {
  const router = useRouter();
  const [user, setUser] = useState<AuthenticatedUser | null>(null);
  const [updates, setUpdates] = useState<any[]>([]);
  const [projects, setProjects] = useState<any[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [projectId, setProjectId] = useState("");
  const [photoUrl, setPhotoUrl] = useState("");
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  const load = async () => {
    const [meRes, taskRes] = await Promise.all([fetch("/api/auth/me"), fetch("/api/tasks")]);
    if (meRes.status === 401) return router.push("/login");
    setUser((await meRes.json()).user);
    const t = await taskRes.json();
    setUpdates(t.siteUpdates || []);
    setProjects(t.projects || []);
    if (!projectId && t.projects?.[0]) setProjectId(t.projects[0].id);
  };

  useEffect(() => {
    load();
  }, []);

  const addUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch("/api/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ action: "ADD_SITE_UPDATE", projectId, title, description, photoUrl: photoUrl || undefined }),
    });
    setModalOpen(false);
    setTitle("");
    setDescription("");
    setPhotoUrl("");
    await load();
  };

  if (!user) return null;

  return (
    <AppShell user={user} title="Site Updates">
      <div className="space-y-3 mb-5">
        {updates.map((u) => (
          <div key={u.id} className="bg-white rounded-2xl p-3.5 shadow-sm border border-slate-100 flex items-center gap-3.5">
            <img
              src={u.photoUrl && u.photoUrl.startsWith("http") ? u.photoUrl : "/images/project-1.svg"}
              alt={u.title}
              className="w-16 h-16 rounded-xl object-cover shrink-0"
            />
            <div className="min-w-0">
              <div className="font-extrabold text-[#08245B] text-sm">{u.title}</div>
              <div className="text-xs text-slate-600 mt-0.5">{u.description}</div>
              <div className="text-[11px] text-slate-400 mt-1">{u.project?.name} • By {u.user?.name}</div>
            </div>
          </div>
        ))}
      </div>

      {user.roleCode === "SITE_SUPERVISOR" && (
        <button
          onClick={() => setModalOpen(true)}
          className="w-full py-3 rounded-full bg-gradient-to-r from-[#FF9500] to-[#FF6B00] text-white font-bold text-sm shadow-lg flex items-center justify-center gap-2 cursor-pointer"
        >
          <Camera className="w-4 h-4" /> + Add Site Update
        </button>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
          <div className="w-full max-w-md bg-white rounded-3xl p-5 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-extrabold text-[#08245B]">Add Site Update</h3>
              <button onClick={() => setModalOpen(false)}><X className="w-5 h-5 text-slate-400" /></button>
            </div>
            <form onSubmit={addUpdate} className="space-y-3">
              <select value={projectId} onChange={(e) => setProjectId(e.target.value)} className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm">
                {projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
              <input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Location / Floor (e.g., Block A - 5th Floor)" className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm" />
              <textarea required rows={3} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Work progress details..." className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm" />
              <label className="w-full px-3 py-2.5 rounded-xl border border-dashed border-slate-300 flex items-center gap-2 text-xs font-bold text-[#0755AD] cursor-pointer">
                <Upload className="w-4 h-4" />
                <span>{uploadingPhoto ? "Uploading photo to AWS S3..." : photoUrl ? "Site Photo Uploaded (S3)" : "Upload Site Photo (AWS S3)"}</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    setUploadingPhoto(true);
                    try {
                      const res = await uploadFileToS3(file, "site-updates");
                      setPhotoUrl(res.url);
                    } finally {
                      setUploadingPhoto(false);
                    }
                  }}
                />
              </label>
              <button type="submit" disabled={uploadingPhoto} className="w-full py-3 rounded-full bg-[#0755AD] text-white font-bold text-sm cursor-pointer disabled:opacity-60">
                Post Site Update
              </button>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
}
