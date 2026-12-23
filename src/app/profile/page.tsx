"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut, ShieldCheck, UserCog, KeyRound } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { formatINR } from "@/lib/format";
import type { AuthenticatedUser } from "@/lib/auth";

export default function ProfilePage() {
  const router = useRouter();
  const [user, setUser] = useState<AuthenticatedUser | null>(null);
  const [modal, setModal] = useState<"edit" | "password" | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [mobile, setMobile] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/auth/me").then(async (r) => {
      if (r.status === 401) router.push("/login");
      else setUser((await r.json()).user);
    });
  }, [router]);

  if (!user) return null;

  const logout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
  };

  const openEdit = () => {
    setName(user.name);
    setEmail(user.email);
    setMobile(user.mobile);
    setError("");
    setModal("edit");
  };

  const openPassword = () => {
    setCurrentPassword("");
    setNewPassword("");
    setError("");
    setModal("password");
  };

  const submitModal = async () => {
    setSaving(true);
    setError("");
    try {
      const payload =
        modal === "edit"
          ? { name, email, mobile }
          : { currentPassword, newPassword };
      const res = await fetch("/api/auth/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Update failed");
      } else {
        if (data.user) setUser(data.user);
        setModal(null);
        setMessage(data.message || "Updated successfully.");
      }
    } catch {
      setError("Network error.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <AppShell user={user} title="Profile">
      {message && (
        <div className="mb-3 p-3 rounded-xl bg-emerald-600 text-white text-xs font-bold flex items-center justify-between">
          <span>{message}</span>
          <button type="button" onClick={() => setMessage("")} className="underline ml-2 cursor-pointer">
            OK
          </button>
        </div>
      )}

      <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 mb-4 flex items-center gap-4">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#08245B] to-[#0755AD] text-white flex items-center justify-center text-xl font-extrabold">
          {user.name.split(" ").map((n) => n[0]).slice(0, 2).join("")}
        </div>
        <div>
          <h2 className="text-lg font-extrabold text-[#08245B]">{user.name}</h2>
          <p className="text-xs font-semibold text-[#0755AD]">{user.roleDef.name}</p>
          <p className="text-xs text-slate-500 mt-0.5">{user.empCode} • {user.department}</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 space-y-3 text-sm mb-4">
        <div className="flex justify-between py-1.5 border-b border-slate-100">
          <span className="text-slate-500">Email</span>
          <span className="font-bold text-[#08245B]">{user.email}</span>
        </div>
        <div className="flex justify-between py-1.5 border-b border-slate-100">
          <span className="text-slate-500">Mobile</span>
          <span className="font-bold text-[#08245B]">{user.mobile}</span>
        </div>
        <div className="flex justify-between py-1.5 border-b border-slate-100">
          <span className="text-slate-500">Monthly Salary</span>
          <span className="font-bold text-emerald-700">{formatINR(user.salaryMonthly)}</span>
        </div>
        <div className="flex items-center gap-2 pt-1 text-xs text-slate-600">
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          <span>Backend RBAC Verified • {user.projectIds.length} Assigned Projects</span>
        </div>
      </div>

      <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 mb-3 flex items-center justify-between">
        <div>
          <div className="font-extrabold text-[#08245B] text-sm">Account preferences</div>
          <div className="text-xs text-slate-500">Update name, email & mobile</div>
        </div>
        <button
          type="button"
          onClick={openEdit}
          className="px-3.5 py-2 rounded-full bg-[#EFF6FF] hover:bg-[#0755AD] hover:text-white text-[#0755AD] text-xs font-bold flex items-center gap-1.5 cursor-pointer transition"
        >
          <UserCog className="w-3.5 h-3.5" />
          Edit Profile
        </button>
      </div>

      <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 mb-4 flex items-center justify-between">
        <div>
          <div className="font-extrabold text-[#08245B] text-sm">Security</div>
          <div className="text-xs text-slate-500">Change password & session controls</div>
        </div>
        <button
          type="button"
          onClick={openPassword}
          className="px-3.5 py-2 rounded-full bg-[#EFF6FF] hover:bg-[#0755AD] hover:text-white text-[#0755AD] text-xs font-bold flex items-center gap-1.5 cursor-pointer transition"
        >
          <KeyRound className="w-3.5 h-3.5" />
          Change Password
        </button>
      </div>

      <button
        type="button"
        onClick={logout}
        className="w-full py-3 rounded-2xl bg-rose-600 text-white font-bold text-sm flex items-center justify-center gap-2 cursor-pointer shadow-md"
      >
        <LogOut className="w-4 h-4" /> Logout
      </button>

      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-extrabold text-[#08245B] text-base">
                {modal === "edit" ? "Edit Profile" : "Change Password"}
              </h3>
              <button
                type="button"
                onClick={() => setModal(null)}
                className="text-xs font-bold text-slate-500 cursor-pointer"
              >
                Close
              </button>
            </div>
            {error && (
              <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
                {error}
              </div>
            )}
            {modal === "edit" ? (
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-bold text-[#08245B] mb-1">Full Name</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#08245B] mb-1">Email</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#08245B] mb-1">Mobile</label>
                  <input
                    type="tel"
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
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
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#08245B] mb-1">New Password</label>
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
              </div>
            )}
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setModal(null)}
                className="flex-1 py-2.5 rounded-xl border border-slate-300 text-xs font-bold text-[#08245B] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={submitModal}
                className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-[#FF9500] to-[#FF6B00] text-white text-xs font-bold cursor-pointer"
              >
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
