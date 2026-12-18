"use client";

import React, { useEffect, useState } from "react";
import { ShieldCheck, LogOut, Plus, Trash2, Save, CheckCircle2, AlertTriangle, Upload } from "lucide-react";
import { apiFetch, getApiBase } from "@/lib/api";
import { useAppState } from "@/lib/i18n";
import type { PandalSummary, QuoteItem, Restaurant } from "@/types";

interface VerificationLog {
  id: number;
  entity_type: string;
  entity_id: number;
  status: string;
  notes: string | null;
  verified_by: string | null;
  created_at: string;
}

export default function AdminDashboardPage() {
  const { t } = useAppState();
  const [token, setToken] = useState<string>("");
  const [adminUser, setAdminUser] = useState<string>("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");

  const [tab, setTab] = useState<"pandals" | "food" | "quotes" | "logs">("pandals");
  const [pandals, setPandals] = useState<PandalSummary[]>([]);
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [quotes, setQuotes] = useState<QuoteItem[]>([]);
  const [logs, setLogs] = useState<VerificationLog[]>([]);
  const [statusMsg, setStatusMsg] = useState("");

  // Edit Pandal state
  const [editingPandal, setEditingPandal] = useState<PandalSummary | null>(null);
  const [editThemeBn, setEditThemeBn] = useState("");
  const [editThemeEn, setEditThemeEn] = useState("");
  const [editAddressBn, setEditAddressBn] = useState("");
  const [editStatus, setEditStatus] = useState("partially_verified");
  const [editImgUrl, setEditImgUrl] = useState("");
  const [editImgVerified, setEditImgVerified] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  // New Pandal state
  const [newPandal, setNewPandal] = useState({
    slug: "",
    name_bn: "",
    name_en: "",
    committee_name_bn: "",
    committee_name_en: "",
    locality_bn: "",
    locality_en: "",
    address_bn: "",
    address_en: "",
    latitude: "23.2400",
    longitude: "87.8650",
    description_bn: "",
    description_en: "",
  });

  // New Restaurant state
  const [newRest, setNewRest] = useState({
    slug: "",
    name_bn: "",
    name_en: "",
    category_slug: "bengali",
    locality_bn: "",
    locality_en: "",
    address_bn: "",
    address_en: "",
    latitude: "23.2410",
    longitude: "87.8630",
    cuisine_bn: "",
    cuisine_en: "",
  });

  // New Quote state
  const [newQuoteBn, setNewQuoteBn] = useState("");
  const [newQuoteEn, setNewQuoteEn] = useState("");

  const loadData = async (tok: string) => {
    const [p, r, q, l] = await Promise.all([
      apiFetch<PandalSummary[]>("/api/v1/pandals"),
      apiFetch<Restaurant[]>("/api/v1/restaurants"),
      apiFetch<QuoteItem[]>("/api/v1/quotes"),
      apiFetch<VerificationLog[]>("/api/v1/admin/verification-logs", {
        headers: { Authorization: `Bearer ${tok}` },
      }).catch(() => []),
    ]);
    setPandals(p);
    setRestaurants(r);
    setQuotes(q);
    setLogs(l);
  };

  useEffect(() => {
    const saved = sessionStorage.getItem("bdp_admin_token");
    if (saved) {
      apiFetch<{ username: string }>("/api/v1/admin/me", {
        headers: { Authorization: `Bearer ${saved}` },
      })
        .then((me) => {
          setToken(saved);
          setAdminUser(me.username);
          loadData(saved);
        })
        .catch(() => sessionStorage.removeItem("bdp_admin_token"));
    }
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    try {
      const res = await apiFetch<{ token: string; username: string }>("/api/v1/admin/login", {
        method: "POST",
        body: JSON.stringify({ username, password }),
      });
      sessionStorage.setItem("bdp_admin_token", res.token);
      setToken(res.token);
      setAdminUser(res.username);
      await loadData(res.token);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : "Authentication failed");
    }
  };

  const handleLogout = async () => {
    await apiFetch("/api/v1/admin/logout", { method: "POST" }).catch(() => {});
    sessionStorage.removeItem("bdp_admin_token");
    setToken("");
    setAdminUser("");
  };

  const startEditPandal = (p: PandalSummary) => {
    setEditingPandal(p);
    setEditThemeBn(p.theme_2026_bn || "");
    setEditThemeEn(p.theme_2026_en || "");
    setEditAddressBn(p.address_bn);
    setEditStatus(p.verification_status);
    setEditImgUrl(p.primary_image?.image_url || "");
    setEditImgVerified(Boolean(p.primary_image?.verified));
  };

  const savePandalEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPandal) return;
    await apiFetch(`/api/v1/admin/pandals/${editingPandal.id}`, {
      method: "PATCH",
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        theme_2026_bn: editThemeBn,
        theme_2026_en: editThemeEn,
        address_bn: editAddressBn,
        verification_status: editStatus,
        image_url: editImgUrl,
        image_verified: editImgVerified,
      }),
    });
    setEditingPandal(null);
    setStatusMsg(t("প্যান্ডেলের তথ্য আপডেট করা হয়েছে।", "Pandal updated."));
    await loadData(token);
  };

  const createPandal = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiFetch("/api/v1/admin/pandals", {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        ...newPandal,
        latitude: parseFloat(newPandal.latitude),
        longitude: parseFloat(newPandal.longitude),
      }),
    });
    setStatusMsg(t("নতুন প্যান্ডেল যোগ হয়েছে।", "New pandal added."));
    setNewPandal({
      slug: "",
      name_bn: "",
      name_en: "",
      committee_name_bn: "",
      committee_name_en: "",
      locality_bn: "",
      locality_en: "",
      address_bn: "",
      address_en: "",
      latitude: "23.2400",
      longitude: "87.8650",
      description_bn: "",
      description_en: "",
    });
    await loadData(token);
  };

  const deletePandal = async (id: number) => {
    await apiFetch(`/api/v1/admin/pandals/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    setStatusMsg(t("প্যান্ডেল মুছে ফেলা হয়েছে।", "Pandal deleted."));
    await loadData(token);
  };

  const createRestaurant = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiFetch("/api/v1/admin/restaurants", {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        ...newRest,
        latitude: parseFloat(newRest.latitude),
        longitude: parseFloat(newRest.longitude),
      }),
    });
    setStatusMsg(t("নতুন রেস্তোরাঁ যোগ হয়েছে।", "Restaurant added."));
    setNewRest({
      slug: "",
      name_bn: "",
      name_en: "",
      category_slug: "bengali",
      locality_bn: "",
      locality_en: "",
      address_bn: "",
      address_en: "",
      latitude: "23.2410",
      longitude: "87.8630",
      cuisine_bn: "",
      cuisine_en: "",
    });
    await loadData(token);
  };

  const deleteRestaurant = async (id: number) => {
    await apiFetch(`/api/v1/admin/restaurants/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    await loadData(token);
  };

  const createQuote = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiFetch("/api/v1/admin/quotes", {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({ text_bn: newQuoteBn, text_en: newQuoteEn }),
    });
    setNewQuoteBn("");
    setNewQuoteEn("");
    await loadData(token);
  };

  const deleteQuote = async (id: number) => {
    await apiFetch(`/api/v1/admin/quotes/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    await loadData(token);
  };

  if (!token) {
    return (
      <div className="max-w-md mx-auto px-4 py-16">
        <form onSubmit={handleLogin} className="alpana-card rounded-3xl p-8 space-y-5 shadow-xl">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[#781525] text-[#E9C878] flex items-center justify-center">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h1 className="font-editorial text-2xl font-bold text-[#781525]">
                {t("অ্যাডমিন প্যানেল", "Admin Portal")}
              </h1>
              <p className="text-xs text-[#30201C]/70">
                {t("তথ্য যাচাইকরণ ও কনটেন্ট ব্যবস্থাপনা", "Content & Verification Management")}
              </p>
            </div>
          </div>

          {authError && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-300 text-xs text-red-800 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{authError}</span>
            </div>
          )}

          <div className="space-y-3">
            <div>
              <label className="block text-xs font-bold text-[#781525] mb-1">{t("ইউজারনেম", "Username")}</label>
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#D7A441]/60 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#781525] mb-1">{t("পাসওয়ার্ড", "Password")}</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#D7A441]/60 text-sm"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-[#781525] hover:bg-[#420A15] text-white font-bold text-sm transition-colors"
          >
            {t("লগইন করুন", "Sign In")}
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-editorial text-3xl font-bold text-[#781525]">
            {t("অ্যাডমিন ও তথ্য যাচাইকরণ ড্যাশবোর্ড", "Admin & Verification Dashboard")}
          </h1>
          <p className="text-xs text-[#30201C]/75">
            Signed in as <strong>{adminUser}</strong>
          </p>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="px-4 py-2 rounded-xl border border-[#781525]/40 text-[#781525] text-xs font-bold inline-flex items-center gap-1.5 hover:bg-[#FFF1D9]"
        >
          <LogOut className="w-4 h-4" />
          <span>{t("লগআউট", "Sign Out")}</span>
        </button>
      </div>

      {statusMsg && (
        <div className="p-3 rounded-2xl bg-green-50 border border-green-300 text-green-900 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          <span>{statusMsg}</span>
        </div>
      )}

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: "pandals" as const, bn: `প্যান্ডেল (${pandals.length})`, en: `Pandals (${pandals.length})` },
          { id: "food" as const, bn: `ভোজন (${restaurants.length})`, en: `Food (${restaurants.length})` },
          { id: "quotes" as const, bn: `পঙক্তি (${quotes.length})`, en: `Quotes (${quotes.length})` },
          { id: "logs" as const, bn: "যাচাইকরণ লগ", en: "Verification Logs" },
        ].map((tb) => (
          <button
            key={tb.id}
            type="button"
            onClick={() => setTab(tb.id)}
            className={`px-4 py-2 rounded-xl text-xs font-bold ${
              tab === tb.id ? "bg-[#781525] text-white" : "bg-[#FFF1D9] text-[#781525] border border-[#D7A441]/50"
            }`}
          >
            {t(tb.bn, tb.en)}
          </button>
        ))}
      </div>

      {/* PANDALS TAB */}
      {tab === "pandals" && (
        <div className="space-y-6">
          {editingPandal && (
            <form onSubmit={savePandalEdit} className="alpana-card rounded-3xl p-6 space-y-4 border-2 border-[#C8102E]">
              <h2 className="font-editorial text-xl font-bold text-[#781525]">
                Edit: {editingPandal.name_bn} ({editingPandal.name_en})
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="font-bold block mb-1">2026 Theme (Bengali)</label>
                  <input
                    value={editThemeBn}
                    onChange={(e) => setEditThemeBn(e.target.value)}
                    className="w-full p-2.5 rounded-xl bg-white border border-[#D7A441]/50"
                  />
                </div>
                <div>
                  <label className="font-bold block mb-1">2026 Theme (English)</label>
                  <input
                    value={editThemeEn}
                    onChange={(e) => setEditThemeEn(e.target.value)}
                    className="w-full p-2.5 rounded-xl bg-white border border-[#D7A441]/50"
                  />
                </div>
                <div>
                  <label className="font-bold block mb-1">Address (Bengali)</label>
                  <input
                    value={editAddressBn}
                    onChange={(e) => setEditAddressBn(e.target.value)}
                    className="w-full p-2.5 rounded-xl bg-white border border-[#D7A441]/50"
                  />
                </div>
                <div>
                  <label className="font-bold block mb-1">Verification Status</label>
                  <select
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value)}
                    className="w-full p-2.5 rounded-xl bg-white border border-[#D7A441]/50"
                  >
                    <option value="unverified">Unverified</option>
                    <option value="partially_verified">Partially Verified</option>
                    <option value="verified">Verified</option>
                    <option value="archived">Archived</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold block mb-1">Verified Photo URL</label>
                  <input
                    value={editImgUrl}
                    onChange={(e) => setEditImgUrl(e.target.value)}
                    className="w-full p-2.5 rounded-xl bg-white border border-[#D7A441]/50"
                  />
                </div>
                <div>
                  <label className="font-bold block mb-1">Upload Pandal Photo Directly</label>
                  <label className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-[#FFF1D9] border border-[#D7A441] cursor-pointer text-[#781525] font-semibold">
                    <Upload className="w-4 h-4" />
                    <span>{uploadingPhoto ? "Uploading..." : "Choose image file to upload"}</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file || !editingPandal) return;
                        setUploadingPhoto(true);
                        try {
                          const fd = new FormData();
                          fd.append("file", file);
                          const resp = await fetch(`${getApiBase()}/api/v1/admin/pandals/${editingPandal.id}/upload-image`, {
                            method: "POST",
                            headers: { Authorization: `Bearer ${token}` },
                            body: fd,
                          });
                          if (!resp.ok) throw new Error("Upload failed");
                          const data = await resp.json();
                          setEditImgUrl(data.image_url);
                          setEditImgVerified(true);
                          setStatusMsg(t("ছবি সফলভাবে আপলোড হয়েছে।", "Photo uploaded to club."));
                          await loadData(token);
                        } finally {
                          setUploadingPhoto(false);
                        }
                      }}
                    />
                  </label>
                </div>
                <label className="flex items-center gap-2 pt-5 font-bold">
                  <input
                    type="checkbox"
                    checked={editImgVerified}
                    onChange={(e) => setEditImgVerified(e.target.checked)}
                  />
                  <span>Photograph License & Authenticity Verified</span>
                </label>
              </div>
              <div className="flex gap-2">
                <button type="submit" className="px-4 py-2 rounded-xl bg-[#C8102E] text-white text-xs font-bold inline-flex items-center gap-1">
                  <Save className="w-3.5 h-3.5" />
                  <span>Save Changes</span>
                </button>
                <button type="button" onClick={() => setEditingPandal(null)} className="px-4 py-2 rounded-xl border text-xs">
                  Cancel
                </button>
              </div>
            </form>
          )}

          <div className="overflow-x-auto alpana-card rounded-3xl p-4">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b border-[#D7A441]/40 text-[#781525]">
                  <th className="py-2.5 px-2">Name</th>
                  <th className="py-2.5 px-2">Locality</th>
                  <th className="py-2.5 px-2">2026 Theme</th>
                  <th className="py-2.5 px-2">Status</th>
                  <th className="py-2.5 px-2 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {pandals.map((p) => (
                  <tr key={p.id} className="border-b border-[#D7A441]/20 last:border-0">
                    <td className="py-2.5 px-2 font-bold text-[#30201C]">{p.name_bn}</td>
                    <td className="py-2.5 px-2">{p.locality_bn}</td>
                    <td className="py-2.5 px-2 max-w-xs truncate">{p.theme_2026_bn || "—"}</td>
                    <td className="py-2.5 px-2">
                      <span className="px-2 py-0.5 rounded-full bg-white border border-[#D7A441]/50">
                        {p.verification_status}
                      </span>
                    </td>
                    <td className="py-2.5 px-2 text-right space-x-2">
                      <button
                        type="button"
                        onClick={() => startEditPandal(p)}
                        className="px-2.5 py-1 rounded bg-[#781525] text-white"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => deletePandal(p.id)}
                        className="px-2.5 py-1 rounded bg-red-600 text-white"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <form onSubmit={createPandal} className="alpana-card rounded-3xl p-6 space-y-4">
            <h3 className="font-editorial text-lg font-bold text-[#781525] flex items-center gap-1.5">
              <Plus className="w-4 h-4" />
              <span>Add New Pandal</span>
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <input required placeholder="slug (e.g. demo-puja)" value={newPandal.slug} onChange={(e) => setNewPandal({ ...newPandal, slug: e.target.value })} className="p-2.5 rounded-xl bg-white border" />
              <input required placeholder="Name (Bengali)" value={newPandal.name_bn} onChange={(e) => setNewPandal({ ...newPandal, name_bn: e.target.value })} className="p-2.5 rounded-xl bg-white border" />
              <input required placeholder="Name (English)" value={newPandal.name_en} onChange={(e) => setNewPandal({ ...newPandal, name_en: e.target.value })} className="p-2.5 rounded-xl bg-white border" />
              <input required placeholder="Committee (Bengali)" value={newPandal.committee_name_bn} onChange={(e) => setNewPandal({ ...newPandal, committee_name_bn: e.target.value })} className="p-2.5 rounded-xl bg-white border" />
              <input required placeholder="Committee (English)" value={newPandal.committee_name_en} onChange={(e) => setNewPandal({ ...newPandal, committee_name_en: e.target.value })} className="p-2.5 rounded-xl bg-white border" />
              <input required placeholder="Locality (Bengali)" value={newPandal.locality_bn} onChange={(e) => setNewPandal({ ...newPandal, locality_bn: e.target.value })} className="p-2.5 rounded-xl bg-white border" />
              <input required placeholder="Locality (English)" value={newPandal.locality_en} onChange={(e) => setNewPandal({ ...newPandal, locality_en: e.target.value })} className="p-2.5 rounded-xl bg-white border" />
              <input required placeholder="Address (Bengali)" value={newPandal.address_bn} onChange={(e) => setNewPandal({ ...newPandal, address_bn: e.target.value })} className="p-2.5 rounded-xl bg-white border" />
              <input required placeholder="Address (English)" value={newPandal.address_en} onChange={(e) => setNewPandal({ ...newPandal, address_en: e.target.value })} className="p-2.5 rounded-xl bg-white border" />
              <input required placeholder="Latitude" value={newPandal.latitude} onChange={(e) => setNewPandal({ ...newPandal, latitude: e.target.value })} className="p-2.5 rounded-xl bg-white border" />
              <input required placeholder="Longitude" value={newPandal.longitude} onChange={(e) => setNewPandal({ ...newPandal, longitude: e.target.value })} className="p-2.5 rounded-xl bg-white border" />
              <input required placeholder="Description (Bengali)" value={newPandal.description_bn} onChange={(e) => setNewPandal({ ...newPandal, description_bn: e.target.value })} className="p-2.5 rounded-xl bg-white border" />
              <input required placeholder="Description (English)" value={newPandal.description_en} onChange={(e) => setNewPandal({ ...newPandal, description_en: e.target.value })} className="p-2.5 rounded-xl bg-white border" />
            </div>
            <button type="submit" className="px-5 py-2.5 rounded-xl bg-[#781525] text-white text-xs font-bold">
              Create Pandal
            </button>
          </form>
        </div>
      )}

      {/* FOOD TAB */}
      {tab === "food" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {restaurants.map((r) => (
              <div key={r.id} className="alpana-card rounded-2xl p-4 flex items-center justify-between text-xs">
                <div>
                  <p className="font-bold text-sm text-[#781525]">{r.name_bn}</p>
                  <p>{r.category_bn} • {r.locality_bn}</p>
                </div>
                <button type="button" onClick={() => deleteRestaurant(r.id)} className="p-2 text-red-600 hover:bg-red-50 rounded-lg">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

          <form onSubmit={createRestaurant} className="alpana-card rounded-3xl p-6 space-y-4">
            <h3 className="font-editorial text-lg font-bold text-[#781525]">Add Restaurant / Food Spot</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <input required placeholder="slug" value={newRest.slug} onChange={(e) => setNewRest({ ...newRest, slug: e.target.value })} className="p-2.5 rounded-xl bg-white border" />
              <input required placeholder="Name (Bengali)" value={newRest.name_bn} onChange={(e) => setNewRest({ ...newRest, name_bn: e.target.value })} className="p-2.5 rounded-xl bg-white border" />
              <input required placeholder="Name (English)" value={newRest.name_en} onChange={(e) => setNewRest({ ...newRest, name_en: e.target.value })} className="p-2.5 rounded-xl bg-white border" />
              <select value={newRest.category_slug} onChange={(e) => setNewRest({ ...newRest, category_slug: e.target.value })} className="p-2.5 rounded-xl bg-white border">
                <option value="bengali">Bengali</option>
                <option value="sweets">Sweets</option>
                <option value="biryani">Biryani</option>
                <option value="chinese">Chinese</option>
                <option value="cafe">Cafe</option>
                <option value="street_food">Street Food</option>
                <option value="budget">Budget</option>
              </select>
              <input required placeholder="Locality (Bengali)" value={newRest.locality_bn} onChange={(e) => setNewRest({ ...newRest, locality_bn: e.target.value })} className="p-2.5 rounded-xl bg-white border" />
              <input required placeholder="Locality (English)" value={newRest.locality_en} onChange={(e) => setNewRest({ ...newRest, locality_en: e.target.value })} className="p-2.5 rounded-xl bg-white border" />
              <input required placeholder="Address (Bengali)" value={newRest.address_bn} onChange={(e) => setNewRest({ ...newRest, address_bn: e.target.value })} className="p-2.5 rounded-xl bg-white border" />
              <input required placeholder="Address (English)" value={newRest.address_en} onChange={(e) => setNewRest({ ...newRest, address_en: e.target.value })} className="p-2.5 rounded-xl bg-white border" />
              <input required placeholder="Cuisine (Bengali)" value={newRest.cuisine_bn} onChange={(e) => setNewRest({ ...newRest, cuisine_bn: e.target.value })} className="p-2.5 rounded-xl bg-white border" />
              <input required placeholder="Cuisine (English)" value={newRest.cuisine_en} onChange={(e) => setNewRest({ ...newRest, cuisine_en: e.target.value })} className="p-2.5 rounded-xl bg-white border" />
            </div>
            <button type="submit" className="px-5 py-2.5 rounded-xl bg-[#781525] text-white text-xs font-bold">
              Add Food Spot
            </button>
          </form>
        </div>
      )}

      {/* QUOTES TAB */}
      {tab === "quotes" && (
        <div className="space-y-6">
          <div className="space-y-2">
            {quotes.map((q) => (
              <div key={q.id} className="alpana-card rounded-2xl p-4 flex items-center justify-between text-xs">
                <div>
                  <p className="font-bold text-sm text-[#781525]">{q.text_bn}</p>
                  <p className="text-[#30201C]/70">{q.text_en}</p>
                </div>
                <button type="button" onClick={() => deleteQuote(q.id)} className="p-2 text-red-600">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

          <form onSubmit={createQuote} className="alpana-card rounded-3xl p-6 space-y-3 text-xs">
            <h3 className="font-editorial text-lg font-bold text-[#781525]">Add Sharad Quote</h3>
            <input required placeholder="Bengali Quote" value={newQuoteBn} onChange={(e) => setNewQuoteBn(e.target.value)} className="w-full p-2.5 rounded-xl bg-white border" />
            <input required placeholder="English Translation" value={newQuoteEn} onChange={(e) => setNewQuoteEn(e.target.value)} className="w-full p-2.5 rounded-xl bg-white border" />
            <button type="submit" className="px-5 py-2.5 rounded-xl bg-[#781525] text-white font-bold">
              Add Quote
            </button>
          </form>
        </div>
      )}

      {/* LOGS TAB */}
      {tab === "logs" && (
        <div className="alpana-card rounded-3xl p-5 space-y-2 text-xs">
          {logs.map((l) => (
            <div key={l.id} className="flex items-center justify-between py-2 border-b border-[#D7A441]/25 last:border-0">
              <span>
                <strong>{l.entity_type} #{l.entity_id}</strong> → {l.status} ({l.notes})
              </span>
              <span className="text-[#30201C]/65">
                {l.verified_by} • {new Date(l.created_at).toLocaleString()}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
