"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  ShieldCheck,
  LogOut,
  Plus,
  Trash2,
  Save,
  CheckCircle2,
  AlertTriangle,
  Upload,
  KeyRound,
  Lock,
  Search,
  Landmark,
  Utensils,
  Camera,
  Sparkles,
  Edit3,
  Briefcase,
} from "lucide-react";
import { apiFetch, getApiBase } from "@/lib/api";
import { useAppState } from "@/lib/i18n";
import { MaaDurgaEmblem } from "@/components/Motifs";
import type { GalleryItem, PandalSummary, QuoteItem, Restaurant, TouristPlace } from "@/types";

interface VerificationLog {
  id: number;
  entity_type: string;
  entity_id: number;
  status: string;
  notes: string | null;
  verified_by: string | null;
  created_at: string;
}

interface CrmItem {
  id: string;
  status?: string;
  verification_status?: string;
  moderation_status?: string;
  name?: string;
  business_name?: string;
  title?: string;
  submitter_name?: string;
  category?: string;
  phone?: string;
  email?: string;
  locality?: string;
  package_id?: string;
  enquiry_type?: string;
  message?: string;
  created_at?: string;
}

interface CrmOverview {
  enquiries: CrmItem[];
  business_submissions: CrmItem[];
  career_submissions: CrmItem[];
  community_submissions: CrmItem[];
}

type AdminTab = "pandals" | "places" | "food" | "gallery" | "crm" | "quotes" | "security";

export default function AdminDashboardPage() {
  const { t } = useAppState();
  const [token, setToken] = useState<string>("");
  const [adminUser, setAdminUser] = useState<string>("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");

  const [tab, setTab] = useState<AdminTab>("pandals");
  const [filterText, setFilterText] = useState("");
  const [pandals, setPandals] = useState<PandalSummary[]>([]);
  const [places, setPlaces] = useState<TouristPlace[]>([]);
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [gallery, setGallery] = useState<GalleryItem[]>([]);
  const [quotes, setQuotes] = useState<QuoteItem[]>([]);
  const [logs, setLogs] = useState<VerificationLog[]>([]);
  const [crmOverview, setCrmOverview] = useState<CrmOverview>({
    enquiries: [],
    business_submissions: [],
    career_submissions: [],
    community_submissions: [],
  });
  const [statusMsg, setStatusMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  // Edit Pandal state
  const [editingPandal, setEditingPandal] = useState<PandalSummary | null>(null);
  const [editThemeBn, setEditThemeBn] = useState("");
  const [editThemeEn, setEditThemeEn] = useState("");
  const [editAddressBn, setEditAddressBn] = useState("");
  const [editDescBn, setEditDescBn] = useState("");
  const [editStatus, setEditStatus] = useState("partially_verified");
  const [editImgUrl, setEditImgUrl] = useState("");
  const [editImgVerified, setEditImgVerified] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  // Edit Place state
  const [editingPlace, setEditingPlace] = useState<TouristPlace | null>(null);
  const [editPlaceNameBn, setEditPlaceNameBn] = useState("");
  const [editPlaceDescBn, setEditPlaceDescBn] = useState("");
  const [editPlaceImgUrl, setEditPlaceImgUrl] = useState("");
  const [uploadingPlacePhoto, setUploadingPlacePhoto] = useState(false);

  // Edit Food state
  const [editingRest, setEditingRest] = useState<Restaurant | null>(null);
  const [editRestHoursBn, setEditRestHoursBn] = useState("");
  const [editRestPrice, setEditRestPrice] = useState("");
  const [editRestCuisineBn, setEditRestCuisineBn] = useState("");
  const [editRestImgUrl, setEditRestImgUrl] = useState("");
  const [uploadingRestPhoto, setUploadingRestPhoto] = useState(false);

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

  // New Tourist Place / Temple state
  const [newPlace, setNewPlace] = useState({
    slug: "",
    place_group: "temple_thakurbari",
    name_bn: "",
    name_en: "",
    category_bn: "ঐতিহাসিক মন্দির",
    category_en: "Historic Temple",
    established_bn: "",
    established_en: "",
    locality_bn: "",
    locality_en: "",
    latitude: "23.2410",
    longitude: "87.8610",
    description_bn: "",
    description_en: "",
    image_url: "",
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

  // New Gallery upload state
  const [galTitleBn, setGalTitleBn] = useState("");
  const [galTitleEn, setGalTitleEn] = useState("");
  const [galCatBn, setGalCatBn] = useState("মণ্ডপ ও উৎসব");
  const [galCatEn, setGalCatEn] = useState("Pandals & Festival");
  const [galFile, setGalFile] = useState<File | null>(null);
  const [uploadingGallery, setUploadingGallery] = useState(false);

  // Quotes state
  const [newQuoteBn, setNewQuoteBn] = useState("");
  const [newQuoteEn, setNewQuoteEn] = useState("");

  // Owner Security Credentials Change state
  const [currentPw, setCurrentPw] = useState("");
  const [newOwnerUsername, setNewOwnerUsername] = useState("");
  const [newOwnerPassword, setNewOwnerPassword] = useState("");
  const [confirmOwnerPassword, setConfirmOwnerPassword] = useState("");

  const notify = (msg: string) => {
    setErrorMsg("");
    setStatusMsg(msg);
    setTimeout(() => setStatusMsg(""), 4000);
  };

  const notifyErr = (msg: string) => {
    setStatusMsg("");
    setErrorMsg(msg);
  };

  const loadData = async (tok: string) => {
    const [p, tp, r, g, q, l, crm] = await Promise.all([
      apiFetch<PandalSummary[]>("/api/v1/pandals"),
      apiFetch<TouristPlace[]>("/api/v1/tourist-places"),
      apiFetch<Restaurant[]>("/api/v1/restaurants"),
      apiFetch<GalleryItem[]>("/api/v1/gallery"),
      apiFetch<QuoteItem[]>("/api/v1/quotes"),
      apiFetch<VerificationLog[]>("/api/v1/admin/verification-logs", {
        headers: { Authorization: `Bearer ${tok}` },
      }).catch(() => []),
      apiFetch<CrmOverview>("/api/v1/admin/crm-overview", {
        headers: { Authorization: `Bearer ${tok}` },
      }).catch(() => ({
        enquiries: [],
        business_submissions: [],
        career_submissions: [],
        community_submissions: [],
      })),
    ]);
    setPandals(p);
    setPlaces(tp);
    setRestaurants(r);
    setGallery(g);
    setQuotes(q);
    setLogs(l);
    setCrmOverview(crm);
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
          setNewOwnerUsername(me.username);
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
      setNewOwnerUsername(res.username);
      setPassword("");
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

  const handleChangeCredentials = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newOwnerPassword !== confirmOwnerPassword) {
      notifyErr(t("নতুন পাসওয়ার্ড দুবার মেলেনি।", "New passwords do not match."));
      return;
    }
    try {
      const res = await apiFetch<{ token: string; username: string }>("/api/v1/admin/change-credentials", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          current_password: currentPw,
          new_username: newOwnerUsername.trim(),
          new_password: newOwnerPassword,
        }),
      });
      sessionStorage.setItem("bdp_admin_token", res.token);
      setToken(res.token);
      setAdminUser(res.username);
      setCurrentPw("");
      setNewOwnerPassword("");
      setConfirmOwnerPassword("");
      notify(t(`অ্যাডমিন লগইন তথ্য সফলভাবে আপডেট হয়েছে (${res.username})।`, `Owner credentials updated (${res.username}).`));
      await loadData(res.token);
    } catch (err) {
      notifyErr(err instanceof Error ? err.message : "Failed to update credentials");
    }
  };

  const startEditPandal = (p: PandalSummary) => {
    setEditingPandal(p);
    setEditThemeBn(p.theme_2026_bn || "");
    setEditThemeEn(p.theme_2026_en || "");
    setEditAddressBn(p.address_bn);
    setEditDescBn(p.description_bn);
    setEditStatus(p.verification_status);
    setEditImgUrl(p.primary_image?.image_url || "");
    setEditImgVerified(Boolean(p.primary_image?.verified));
  };

  const savePandalEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPandal) return;
    try {
      await apiFetch(`/api/v1/admin/pandals/${editingPandal.id}`, {
        method: "PATCH",
        headers: { Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          theme_2026_bn: editThemeBn,
          theme_2026_en: editThemeEn,
          address_bn: editAddressBn,
          description_bn: editDescBn,
          verification_status: editStatus,
          image_url: editImgUrl,
          image_verified: editImgVerified,
        }),
      });
      setEditingPandal(null);
      notify(t("প্যান্ডেলের তথ্য আপডেট করা হয়েছে।", "Pandal updated."));
      await loadData(token);
    } catch (err) {
      notifyErr(err instanceof Error ? err.message : "Update failed");
    }
  };

  const createPandal = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch("/api/v1/admin/pandals", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          ...newPandal,
          latitude: parseFloat(newPandal.latitude),
          longitude: parseFloat(newPandal.longitude),
        }),
      });
      notify(t("নতুন প্যান্ডেল যোগ হয়েছে।", "New pandal added."));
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
    } catch (err) {
      notifyErr(err instanceof Error ? err.message : "Failed to create pandal");
    }
  };

  const deletePandal = async (id: number) => {
    await apiFetch(`/api/v1/admin/pandals/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    notify(t("প্যান্ডেল মুছে ফেলা হয়েছে।", "Pandal deleted."));
    await loadData(token);
  };

  const startEditPlace = (tp: TouristPlace) => {
    setEditingPlace(tp);
    setEditPlaceNameBn(tp.name_bn);
    setEditPlaceDescBn(tp.description_bn);
    setEditPlaceImgUrl(tp.image_url || "");
  };

  const savePlaceEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPlace) return;
    await apiFetch(`/api/v1/admin/places/${editingPlace.slug}`, {
      method: "PATCH",
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        name_bn: editPlaceNameBn,
        description_bn: editPlaceDescBn,
        image_url: editPlaceImgUrl || null,
      }),
    });
    setEditingPlace(null);
    notify(t("মন্দির / ভ্রমণ স্থান আপডেট হয়েছে।", "Temple / travel place updated."));
    await loadData(token);
  };

  const createPlace = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch("/api/v1/admin/places", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          ...newPlace,
          latitude: parseFloat(newPlace.latitude),
          longitude: parseFloat(newPlace.longitude),
          image_url: newPlace.image_url || null,
        }),
      });
      notify(t("নতুন মন্দির / ভ্রমণ স্থান যোগ হয়েছে।", "New place added."));
      setNewPlace({
        slug: "",
        place_group: "temple_thakurbari",
        name_bn: "",
        name_en: "",
        category_bn: "ঐতিহাসিক মন্দির",
        category_en: "Historic Temple",
        established_bn: "",
        established_en: "",
        locality_bn: "",
        locality_en: "",
        latitude: "23.2410",
        longitude: "87.8610",
        description_bn: "",
        description_en: "",
        image_url: "",
      });
      await loadData(token);
    } catch (err) {
      notifyErr(err instanceof Error ? err.message : "Failed to add place");
    }
  };

  const deletePlace = async (slug: string) => {
    await apiFetch(`/api/v1/admin/places/${slug}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    notify(t("স্থান মুছে ফেলা হয়েছে।", "Place deleted."));
    await loadData(token);
  };

  const startEditRest = (r: Restaurant) => {
    setEditingRest(r);
    setEditRestHoursBn(r.opening_hours_bn || "");
    setEditRestPrice(r.price_range || "");
    setEditRestCuisineBn(r.cuisine_bn);
    setEditRestImgUrl(r.image_url || "");
  };

  const saveRestEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingRest) return;
    await apiFetch(`/api/v1/admin/restaurants/${editingRest.id}`, {
      method: "PATCH",
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        opening_hours_bn: editRestHoursBn,
        price_range: editRestPrice,
        cuisine_bn: editRestCuisineBn,
        image_url: editRestImgUrl || null,
      }),
    });
    setEditingRest(null);
    notify(t("রেস্তোরাঁ / ক্যাফে আপডেট হয়েছে।", "Food spot updated."));
    await loadData(token);
  };

  const createRestaurant = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch("/api/v1/admin/restaurants", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          ...newRest,
          latitude: parseFloat(newRest.latitude),
          longitude: parseFloat(newRest.longitude),
        }),
      });
      notify(t("নতুন রেস্তোরাঁ / ক্যাফে যোগ হয়েছে।", "Restaurant added."));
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
    } catch (err) {
      notifyErr(err instanceof Error ? err.message : "Failed to add restaurant");
    }
  };

  const deleteRestaurant = async (id: number) => {
    await apiFetch(`/api/v1/admin/restaurants/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    notify(t("রেস্তোরাঁ মুছে ফেলা হয়েছে।", "Restaurant deleted."));
    await loadData(token);
  };

  const uploadGalleryPhoto = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!galFile) return;
    setUploadingGallery(true);
    try {
      const fd = new FormData();
      fd.append("file", galFile);
      fd.append("title_bn", galTitleBn);
      fd.append("title_en", galTitleEn);
      fd.append("category", galCatBn);
      fd.append("category_en", galCatEn);
      const resp = await fetch(`${getApiBase()}/api/v1/admin/gallery/upload-image`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: fd,
      });
      if (!resp.ok) throw new Error("Upload failed");
      setGalTitleBn("");
      setGalTitleEn("");
      setGalFile(null);
      notify(t("গ্যালারিতে নতুন ছবি আপলোড হয়েছে।", "Photo added to gallery."));
      await loadData(token);
    } catch (err) {
      notifyErr(err instanceof Error ? err.message : "Gallery upload failed");
    } finally {
      setUploadingGallery(false);
    }
  };

  const deleteGalleryPhoto = async (id: number) => {
    await apiFetch(`/api/v1/admin/gallery/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    notify(t("গ্যালারি থেকে ছবি মুছে ফেলা হয়েছে।", "Gallery photo removed."));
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
    notify(t("নতুন শারদ পঙক্তি যুক্ত হয়েছে।", "Quote added."));
    await loadData(token);
  };

  const deleteQuote = async (id: number) => {
    await apiFetch(`/api/v1/admin/quotes/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    notify(t("পঙক্তি মুছে ফেলা হয়েছে।", "Quote deleted."));
    await loadData(token);
  };

  const updateCrmStatus = async (endpoint: string, payload: Record<string, string>, message: string) => {
    try {
      await apiFetch(endpoint, {
        method: "PATCH",
        headers: { Authorization: `Bearer ${token}` },
        body: JSON.stringify(payload),
      });
      notify(message);
      await loadData(token);
    } catch (err) {
      notifyErr(err instanceof Error ? err.message : "Failed to update CRM status");
    }
  };

  const filteredPandals = useMemo(() => {
    if (!filterText.trim()) return pandals;
    const ql = filterText.toLowerCase();
    return pandals.filter((p) => `${p.name_bn} ${p.name_en} ${p.locality_bn}`.toLowerCase().includes(ql));
  }, [pandals, filterText]);

  const filteredPlaces = useMemo(() => {
    if (!filterText.trim()) return places;
    const ql = filterText.toLowerCase();
    return places.filter((p) => `${p.name_bn} ${p.name_en} ${p.locality_bn}`.toLowerCase().includes(ql));
  }, [places, filterText]);

  const filteredRests = useMemo(() => {
    if (!filterText.trim()) return restaurants;
    const ql = filterText.toLowerCase();
    return restaurants.filter((r) => `${r.name_bn} ${r.name_en} ${r.category_bn}`.toLowerCase().includes(ql));
  }, [restaurants, filterText]);

  // PRIVATE OWNER LOGIN GATE
  if (!token) {
    return (
      <div className="min-h-[75vh] flex items-center justify-center px-4 py-14">
        <form
          onSubmit={handleLogin}
          className="w-full max-w-md burgundy-modal-surface rounded-[28px] p-8 space-y-6 text-[#FFF7E8]"
        >
          <div className="flex items-center gap-3.5">
            <MaaDurgaEmblem className="w-12 h-12 shrink-0" />
            <div>
              <span className="text-[10px] font-bold uppercase tracking-widest text-[#E9C878] inline-flex items-center gap-1">
                <Lock className="w-3 h-3" />
                {t("শুধুমাত্র স্বত্বাধিকারী প্রবেশ", "Owner-Only Secure Access")}
              </span>
              <h1 className="font-editorial text-2xl font-bold text-[#FFF7E8]">
                {t("অ্যাডমিন ও সাইট আপডেট প্যানেল", "Owner Management Studio")}
              </h1>
            </div>
          </div>

          <p className="text-xs text-[#FFF1D9]/80 leading-relaxed">
            {t(
              "এখান থেকে আপনি প্যান্ডেল, থিম, ছবি, মন্দির, ভ্রমণ স্থান, ক্যাফে এবং নিজের পাসওয়ার্ড যেকোনো সময় নিরাপদে আপডেট করতে পারবেন।",
              "Sign in with your private username and password to manage pandals, photos, temples, travel spots, food places, and gallery anytime."
            )}
          </p>

          {authError && (
            <div className="p-3 rounded-xl bg-red-950/80 border border-red-400/60 text-xs text-red-200 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 text-red-300" />
              <span>{authError}</span>
            </div>
          )}

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-[#E9C878] mb-1.5">
                {t("ইউজারনেম (Username)", "Username")}
              </label>
              <input
                type="text"
                required
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-[#FFF7E8] text-[#30201C] border border-[#D7A441] text-sm font-semibold focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#E9C878] mb-1.5">
                {t("পাসওয়ার্ড (Password)", "Password")}
              </label>
              <input
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-[#FFF7E8] text-[#30201C] border border-[#D7A441] text-sm font-semibold focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-3.5 rounded-xl bg-[#C8102E] hover:bg-[#e11435] text-white font-bold text-sm shadow-lg inline-flex items-center justify-center gap-2 transition-colors"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>{t("সুরক্ষিত লগইন করুন", "Unlock Owner Studio")}</span>
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-7">
      {/* Studio Header */}
      <div className="burgundy-modal-surface rounded-3xl p-6 text-[#FFF7E8] flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <MaaDurgaEmblem className="w-12 h-12 shrink-0" />
          <div>
            <span className="text-[11px] font-bold uppercase tracking-widest text-[#E9C878]">
              {t("সুরক্ষিত ওনার সি.এম.এস.", "Private Owner CMS Studio")}
            </span>
            <h1 className="font-editorial text-2xl sm:text-3xl font-bold">
              {t("ওয়েবসাইট ও কনটেন্ট আপডেট ড্যাশবোর্ড", "Site Control & Update Dashboard")}
            </h1>
            <p className="text-xs text-[#FFF1D9]/80">
              {t("লগইন করেছেন:", "Signed in as")} <strong className="text-[#E9C878]">{adminUser}</strong>
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-[#D7A441]/50 text-[#E9C878] text-xs font-bold inline-flex items-center gap-1.5"
        >
          <LogOut className="w-4 h-4" />
          <span>{t("লগআউট", "Sign Out")}</span>
        </button>
      </div>

      {statusMsg && (
        <div className="p-3.5 rounded-2xl bg-green-50 border border-green-300 text-green-900 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{statusMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-3.5 rounded-2xl bg-red-50 border border-red-300 text-red-900 text-xs font-semibold flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Navigation Tabs + Quick Search */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: "pandals", bn: `প্যান্ডেল (${pandals.length})`, en: `Pandals (${pandals.length})`, icon: Sparkles },
              { id: "places", bn: `মন্দির ও ভ্রমণ (${places.length})`, en: `Temples & Travel (${places.length})`, icon: Landmark },
              { id: "food", bn: `ভোজন ও ক্যাফে (${restaurants.length})`, en: `Food (${restaurants.length})`, icon: Utensils },
              { id: "gallery", bn: `গ্যালারি (${gallery.length})`, en: `Gallery (${gallery.length})`, icon: Camera },
              {
                id: "crm",
                bn: `CRM ও মডারেশন (${crmOverview.enquiries.length + crmOverview.business_submissions.length + crmOverview.career_submissions.length + crmOverview.community_submissions.length})`,
                en: `Ecosystem CRM (${crmOverview.enquiries.length + crmOverview.business_submissions.length + crmOverview.career_submissions.length + crmOverview.community_submissions.length})`,
                icon: Briefcase,
              },
              { id: "quotes", bn: `পঙক্তি ও লগ`, en: `Quotes & Logs`, icon: Edit3 },
              { id: "security", bn: `পাসওয়ার্ড পরিবর্তন`, en: `Account Security`, icon: KeyRound },
            ] as const
          ).map((tb) => {
            const Icon = tb.icon;
            return (
              <button
                key={tb.id}
                type="button"
                onClick={() => setTab(tb.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition-colors ${
                  tab === tb.id
                    ? "bg-[#781525] text-[#FFF7E8] shadow-md"
                    : "bg-[#FFF1D9] text-[#781525] border border-[#D7A441]/50 hover:bg-[#F6E5C5]"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{t(tb.bn, tb.en)}</span>
              </button>
            );
          })}
        </div>

        {(tab === "pandals" || tab === "places" || tab === "food") && (
          <div className="relative min-w-[220px]">
            <Search className="w-4 h-4 text-[#781525] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={filterText}
              onChange={(e) => setFilterText(e.target.value)}
              placeholder={t("তালিকায় খুঁজুন...", "Filter items...")}
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-white border border-[#D7A441]/60 text-xs focus:outline-none"
            />
          </div>
        )}
      </div>

      {/* PANDALS TAB */}
      {tab === "pandals" && (
        <div className="space-y-6">
          {editingPandal && (
            <form onSubmit={savePandalEdit} className="alpana-card rounded-3xl p-6 space-y-4 border-2 border-[#C8102E]">
              <h2 className="font-editorial text-xl font-bold text-[#781525]">
                Edit Pandal: {editingPandal.name_bn} ({editingPandal.name_en})
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="font-bold block mb-1">2026 Theme (Bengali)</label>
                  <input value={editThemeBn} onChange={(e) => setEditThemeBn(e.target.value)} className="w-full p-2.5 rounded-xl bg-white border border-[#D7A441]/50" />
                </div>
                <div>
                  <label className="font-bold block mb-1">2026 Theme (English)</label>
                  <input value={editThemeEn} onChange={(e) => setEditThemeEn(e.target.value)} className="w-full p-2.5 rounded-xl bg-white border border-[#D7A441]/50" />
                </div>
                <div>
                  <label className="font-bold block mb-1">Address (Bengali)</label>
                  <input value={editAddressBn} onChange={(e) => setEditAddressBn(e.target.value)} className="w-full p-2.5 rounded-xl bg-white border border-[#D7A441]/50" />
                </div>
                <div>
                  <label className="font-bold block mb-1">Verification Status</label>
                  <select value={editStatus} onChange={(e) => setEditStatus(e.target.value)} className="w-full p-2.5 rounded-xl bg-white border border-[#D7A441]/50">
                    <option value="unverified">Unverified</option>
                    <option value="partially_verified">Partially Verified</option>
                    <option value="verified">Verified</option>
                    <option value="archived">Archived</option>
                  </select>
                </div>
                <div className="md:col-span-2">
                  <label className="font-bold block mb-1">Description (Bengali)</label>
                  <textarea rows={2} value={editDescBn} onChange={(e) => setEditDescBn(e.target.value)} className="w-full p-2.5 rounded-xl bg-white border border-[#D7A441]/50" />
                </div>
                <div>
                  <label className="font-bold block mb-1">Verified Photo URL</label>
                  <input value={editImgUrl} onChange={(e) => setEditImgUrl(e.target.value)} className="w-full p-2.5 rounded-xl bg-white border border-[#D7A441]/50" />
                </div>
                <div>
                  <label className="font-bold block mb-1">Upload Pandal Photo Directly</label>
                  <label className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-[#FFF1D9] border border-[#D7A441] cursor-pointer text-[#781525] font-semibold">
                    <Upload className="w-4 h-4" />
                    <span>{uploadingPhoto ? "Uploading..." : "Choose image file"}</span>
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
                          notify(t("ছবি সফলভাবে আপলোড হয়েছে।", "Photo uploaded."));
                          await loadData(token);
                        } finally {
                          setUploadingPhoto(false);
                        }
                      }}
                    />
                  </label>
                </div>
                <label className="flex items-center gap-2 pt-2 font-bold">
                  <input type="checkbox" checked={editImgVerified} onChange={(e) => setEditImgVerified(e.target.checked)} />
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
                {filteredPandals.map((p) => (
                  <tr key={p.id} className="border-b border-[#D7A441]/20 last:border-0">
                    <td className="py-2.5 px-2 font-bold text-[#30201C]">{p.name_bn}</td>
                    <td className="py-2.5 px-2">{p.locality_bn}</td>
                    <td className="py-2.5 px-2 max-w-xs truncate">{p.theme_2026_bn || "—"}</td>
                    <td className="py-2.5 px-2">
                      <span className="px-2 py-0.5 rounded-full bg-white border border-[#D7A441]/50">{p.verification_status}</span>
                    </td>
                    <td className="py-2.5 px-2 text-right space-x-2">
                      <button type="button" onClick={() => startEditPandal(p)} className="px-2.5 py-1 rounded bg-[#781525] text-white">
                        Edit
                      </button>
                      <button type="button" onClick={() => deletePandal(p.id)} className="px-2.5 py-1 rounded bg-red-600 text-white">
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

      {/* TEMPLES & TRAVEL PLACES TAB */}
      {tab === "places" && (
        <div className="space-y-6">
          {editingPlace && (
            <form onSubmit={savePlaceEdit} className="alpana-card rounded-3xl p-6 space-y-4 border-2 border-[#0F766E]">
              <h2 className="font-editorial text-xl font-bold text-[#0F766E]">
                Edit Place: {editingPlace.name_bn}
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="font-bold block mb-1">Name (Bengali)</label>
                  <input value={editPlaceNameBn} onChange={(e) => setEditPlaceNameBn(e.target.value)} className="w-full p-2.5 rounded-xl bg-white border" />
                </div>
                <div>
                  <label className="font-bold block mb-1">Photo URL</label>
                  <input value={editPlaceImgUrl} onChange={(e) => setEditPlaceImgUrl(e.target.value)} className="w-full p-2.5 rounded-xl bg-white border" />
                </div>
                <div className="md:col-span-2">
                  <label className="font-bold block mb-1">Description (Bengali)</label>
                  <textarea rows={2} value={editPlaceDescBn} onChange={(e) => setEditPlaceDescBn(e.target.value)} className="w-full p-2.5 rounded-xl bg-white border" />
                </div>
                <div>
                  <label className="font-bold block mb-1">Upload Photo Directly</label>
                  <label className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-[#CCFBF1] border border-[#0F766E] cursor-pointer text-[#0F766E] font-semibold">
                    <Upload className="w-4 h-4" />
                    <span>{uploadingPlacePhoto ? "Uploading..." : "Choose photo file"}</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file || !editingPlace) return;
                        setUploadingPlacePhoto(true);
                        try {
                          const fd = new FormData();
                          fd.append("file", file);
                          const resp = await fetch(`${getApiBase()}/api/v1/admin/places/${editingPlace.slug}/upload-image`, {
                            method: "POST",
                            headers: { Authorization: `Bearer ${token}` },
                            body: fd,
                          });
                          if (!resp.ok) throw new Error("Upload failed");
                          const data = await resp.json();
                          setEditPlaceImgUrl(data.image_url);
                          notify(t("মন্দির / ভ্রমণ স্থানের ছবি আপলোড হয়েছে।", "Place photo uploaded."));
                          await loadData(token);
                        } finally {
                          setUploadingPlacePhoto(false);
                        }
                      }}
                    />
                  </label>
                </div>
              </div>
              <div className="flex gap-2">
                <button type="submit" className="px-4 py-2 rounded-xl bg-[#0F766E] text-white text-xs font-bold inline-flex items-center gap-1">
                  <Save className="w-3.5 h-3.5" />
                  <span>Save Place</span>
                </button>
                <button type="button" onClick={() => setEditingPlace(null)} className="px-4 py-2 rounded-xl border text-xs">
                  Cancel
                </button>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredPlaces.map((tp) => (
              <div key={tp.slug} className="alpana-card rounded-2xl p-4 flex items-center justify-between gap-3 text-xs">
                <div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white border border-[#D7A441]/50 text-[#781525]">
                    {tp.place_group === "temple_thakurbari" ? "মন্দির ও ঠাকুরবাড়ি" : "ভ্রমণ স্থান"}
                  </span>
                  <p className="font-bold text-sm text-[#781525] mt-1">{tp.name_bn}</p>
                  <p className="text-[#30201C]/75">{tp.locality_bn}</p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button type="button" onClick={() => startEditPlace(tp)} className="px-2.5 py-1.5 rounded bg-[#0F766E] text-white font-semibold">
                    Edit
                  </button>
                  <button type="button" onClick={() => deletePlace(tp.slug)} className="p-1.5 text-red-600 hover:bg-red-50 rounded">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <form onSubmit={createPlace} className="alpana-card rounded-3xl p-6 space-y-4">
            <h3 className="font-editorial text-lg font-bold text-[#0F766E]">Add New Temple / Thakur Bari / Travel Place</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <input required placeholder="slug (e.g. demo-temple)" value={newPlace.slug} onChange={(e) => setNewPlace({ ...newPlace, slug: e.target.value })} className="p-2.5 rounded-xl bg-white border" />
              <select value={newPlace.place_group} onChange={(e) => setNewPlace({ ...newPlace, place_group: e.target.value })} className="p-2.5 rounded-xl bg-white border">
                <option value="temple_thakurbari">মন্দির ও ঠাকুরবাড়ি (Temple / Thakur Bari)</option>
                <option value="travel_place">ভ্রমণ ও দর্শনীয় স্থান (Travel Place)</option>
              </select>
              <input required placeholder="Name (Bengali)" value={newPlace.name_bn} onChange={(e) => setNewPlace({ ...newPlace, name_bn: e.target.value })} className="p-2.5 rounded-xl bg-white border" />
              <input required placeholder="Name (English)" value={newPlace.name_en} onChange={(e) => setNewPlace({ ...newPlace, name_en: e.target.value })} className="p-2.5 rounded-xl bg-white border" />
              <input required placeholder="Locality (Bengali)" value={newPlace.locality_bn} onChange={(e) => setNewPlace({ ...newPlace, locality_bn: e.target.value })} className="p-2.5 rounded-xl bg-white border" />
              <input required placeholder="Locality (English)" value={newPlace.locality_en} onChange={(e) => setNewPlace({ ...newPlace, locality_en: e.target.value })} className="p-2.5 rounded-xl bg-white border" />
              <input required placeholder="Latitude" value={newPlace.latitude} onChange={(e) => setNewPlace({ ...newPlace, latitude: e.target.value })} className="p-2.5 rounded-xl bg-white border" />
              <input required placeholder="Longitude" value={newPlace.longitude} onChange={(e) => setNewPlace({ ...newPlace, longitude: e.target.value })} className="p-2.5 rounded-xl bg-white border" />
              <input placeholder="Photo URL (optional)" value={newPlace.image_url} onChange={(e) => setNewPlace({ ...newPlace, image_url: e.target.value })} className="p-2.5 rounded-xl bg-white border" />
              <input required placeholder="Description (Bengali)" value={newPlace.description_bn} onChange={(e) => setNewPlace({ ...newPlace, description_bn: e.target.value })} className="p-2.5 rounded-xl bg-white border sm:col-span-2" />
              <input required placeholder="Description (English)" value={newPlace.description_en} onChange={(e) => setNewPlace({ ...newPlace, description_en: e.target.value })} className="p-2.5 rounded-xl bg-white border" />
            </div>
            <button type="submit" className="px-5 py-2.5 rounded-xl bg-[#0F766E] text-white text-xs font-bold">
              Add Temple / Travel Place
            </button>
          </form>
        </div>
      )}

      {/* FOOD TAB */}
      {tab === "food" && (
        <div className="space-y-6">
          {editingRest && (
            <form onSubmit={saveRestEdit} className="alpana-card rounded-3xl p-6 space-y-4 border-2 border-[#C8102E]">
              <h2 className="font-editorial text-xl font-bold text-[#781525]">Edit: {editingRest.name_bn}</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="font-bold block mb-1">Cuisine (Bengali)</label>
                  <input value={editRestCuisineBn} onChange={(e) => setEditRestCuisineBn(e.target.value)} className="w-full p-2.5 rounded-xl bg-white border" />
                </div>
                <div>
                  <label className="font-bold block mb-1">Opening Hours (Bengali)</label>
                  <input value={editRestHoursBn} onChange={(e) => setEditRestHoursBn(e.target.value)} className="w-full p-2.5 rounded-xl bg-white border" />
                </div>
                <div>
                  <label className="font-bold block mb-1">Price Range</label>
                  <input value={editRestPrice} onChange={(e) => setEditRestPrice(e.target.value)} className="w-full p-2.5 rounded-xl bg-white border" />
                </div>
                <div>
                  <label className="font-bold block mb-1">Upload Food/Cafe Photo</label>
                  <label className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-[#FFF1D9] border border-[#D7A441] cursor-pointer text-[#781525] font-semibold">
                    <Upload className="w-4 h-4" />
                    <span>{uploadingRestPhoto ? "Uploading..." : "Choose image file"}</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file || !editingRest) return;
                        setUploadingRestPhoto(true);
                        try {
                          const fd = new FormData();
                          fd.append("file", file);
                          const resp = await fetch(`${getApiBase()}/api/v1/admin/restaurants/${editingRest.id}/upload-image`, {
                            method: "POST",
                            headers: { Authorization: `Bearer ${token}` },
                            body: fd,
                          });
                          if (!resp.ok) throw new Error("Upload failed");
                          const data = await resp.json();
                          setEditRestImgUrl(data.image_url);
                          notify(t("ক্যাফে/রেস্তোরাঁর ছবি আপলোড হয়েছে।", "Food spot photo uploaded."));
                          await loadData(token);
                        } finally {
                          setUploadingRestPhoto(false);
                        }
                      }}
                    />
                  </label>
                </div>
              </div>
              <div className="flex gap-2">
                <button type="submit" className="px-4 py-2 rounded-xl bg-[#C8102E] text-white text-xs font-bold">
                  Save Food Spot
                </button>
                <button type="button" onClick={() => setEditingRest(null)} className="px-4 py-2 rounded-xl border text-xs">
                  Cancel
                </button>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredRests.map((r) => (
              <div key={r.id} className="alpana-card rounded-2xl p-4 flex items-center justify-between text-xs">
                <div>
                  <p className="font-bold text-sm text-[#781525]">{r.name_bn}</p>
                  <p>{r.category_bn} • {r.locality_bn}</p>
                </div>
                <div className="flex items-center gap-1.5">
                  <button type="button" onClick={() => startEditRest(r)} className="px-2.5 py-1.5 rounded bg-[#781525] text-white font-semibold">
                    Edit
                  </button>
                  <button type="button" onClick={() => deleteRestaurant(r.id)} className="p-2 text-red-600 hover:bg-red-50 rounded-lg">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <form onSubmit={createRestaurant} className="alpana-card rounded-3xl p-6 space-y-4">
            <h3 className="font-editorial text-lg font-bold text-[#781525]">Add Restaurant / Cafe / Sweet Shop</h3>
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

      {/* GALLERY TAB */}
      {tab === "gallery" && (
        <div className="space-y-6">
          <form onSubmit={uploadGalleryPhoto} className="alpana-card rounded-3xl p-6 space-y-4">
            <h3 className="font-editorial text-lg font-bold text-[#781525]">Upload New Festival Photo to Gallery</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <input required placeholder="Title (Bengali)" value={galTitleBn} onChange={(e) => setGalTitleBn(e.target.value)} className="p-2.5 rounded-xl bg-white border" />
              <input required placeholder="Title (English)" value={galTitleEn} onChange={(e) => setGalTitleEn(e.target.value)} className="p-2.5 rounded-xl bg-white border" />
              <input required placeholder="Category (Bengali)" value={galCatBn} onChange={(e) => setGalCatBn(e.target.value)} className="p-2.5 rounded-xl bg-white border" />
              <input required placeholder="Category (English)" value={galCatEn} onChange={(e) => setGalCatEn(e.target.value)} className="p-2.5 rounded-xl bg-white border" />
              <input required type="file" accept="image/*" onChange={(e) => setGalFile(e.target.files?.[0] || null)} className="sm:col-span-2 p-2.5 rounded-xl bg-white border" />
            </div>
            <button type="submit" disabled={uploadingGallery || !galFile} className="px-5 py-2.5 rounded-xl bg-[#C8102E] text-white text-xs font-bold disabled:opacity-50">
              {uploadingGallery ? "Uploading..." : "Upload Gallery Photo"}
            </button>
          </form>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {gallery.map((g) => (
              <div key={g.id} className="alpana-card rounded-2xl p-4 flex items-center justify-between text-xs gap-2">
                <div className="min-w-0">
                  <p className="font-bold text-[#781525] truncate">{g.title_bn}</p>
                  <p className="text-[11px] text-[#30201C]/70">{g.category}</p>
                </div>
                <button type="button" onClick={() => deleteGalleryPhoto(g.id)} className="p-2 text-red-600 hover:bg-red-50 rounded">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ECOSYSTEM CRM & MODERATION TAB */}
      {tab === "crm" && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="alpana-card rounded-2xl p-4">
              <p className="text-[11px] font-bold uppercase text-[#781525]/70">{t("বিজ্ঞাপন ও ব্যবসার অনুসন্ধান", "Ad & Business Enquiries")}</p>
              <p className="font-editorial text-2xl font-bold text-[#781525]">{crmOverview.enquiries.length}</p>
            </div>
            <div className="alpana-card rounded-2xl p-4">
              <p className="text-[11px] font-bold uppercase text-[#781525]/70">{t("নতুন ব্যবসা আবেদন", "Business Onboarding")}</p>
              <p className="font-editorial text-2xl font-bold text-[#781525]">{crmOverview.business_submissions.length}</p>
            </div>
            <div className="alpana-card rounded-2xl p-4">
              <p className="text-[11px] font-bold uppercase text-[#781525]/70">{t("চাকরি / ইন্টার্নশিপ", "Career Submissions")}</p>
              <p className="font-editorial text-2xl font-bold text-[#781525]">{crmOverview.career_submissions.length}</p>
            </div>
            <div className="alpana-card rounded-2xl p-4">
              <p className="text-[11px] font-bold uppercase text-[#781525]/70">{t("কমিউনিটি আর্কাইভ", "Community Archive")}</p>
              <p className="font-editorial text-2xl font-bold text-[#781525]">{crmOverview.community_submissions.length}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Enquiries CRM */}
            <div className="alpana-card rounded-3xl p-5 space-y-3 text-xs">
              <h3 className="font-editorial text-lg font-bold text-[#781525]">
                {t("বিজ্ঞাপন ও লিড অনুসন্ধান (Enquiries)", "Advertiser & Lead Enquiries")}
              </h3>
              {crmOverview.enquiries.length === 0 ? (
                <p className="text-[#30201C]/65">{t("এখনও কোনো অনুসন্ধান জমা পড়েনি।", "No enquiries submitted yet.")}</p>
              ) : (
                crmOverview.enquiries.map((e) => (
                  <div key={e.id} className="p-3 rounded-2xl bg-white/80 border border-[#D7A441]/40 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-[#781525]">{e.name || e.business_name}</span>
                      <span className="px-2 py-0.5 rounded-full bg-[#FFF1D9] text-[#781525] font-bold uppercase text-[10px]">
                        {e.status || "new"}
                      </span>
                    </div>
                    <p className="text-[#30201C]/75">{e.enquiry_type} {e.package_id ? `• ${e.package_id}` : ""} • {e.phone || e.email}</p>
                    {e.message && <p className="text-[#30201C]/80">{e.message}</p>}
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {(["new", "contacted", "converted", "archived"] as const).map((st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => updateCrmStatus(`/api/v1/admin/enquiries/${e.id}`, { status: st }, `Enquiry ${e.id} marked ${st}`)}
                          className="px-2 py-1 rounded-lg border border-[#D7A441]/50 hover:bg-[#781525] hover:text-white text-[10px] font-bold capitalize"
                        >
                          {st}
                        </button>
                      ))}
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Business Submissions */}
            <div className="alpana-card rounded-3xl p-5 space-y-3 text-xs">
              <h3 className="font-editorial text-lg font-bold text-[#781525]">
                {t("ব্যবসা নিবন্ধন তালিকা (Businesses)", "Business Onboarding Queue")}
              </h3>
              {crmOverview.business_submissions.length === 0 ? (
                <p className="text-[#30201C]/65">{t("কোনো নতুন ব্যবসার আবেদন নেই।", "No business submissions queued.")}</p>
              ) : (
                crmOverview.business_submissions.map((b) => (
                  <div key={b.id} className="p-3 rounded-2xl bg-white/80 border border-[#D7A441]/40 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-[#781525]">{b.business_name}</span>
                      <span className="px-2 py-0.5 rounded-full bg-[#FFF1D9] text-[#781525] font-bold text-[10px]">
                        {b.verification_status || "pending_review"}
                      </span>
                    </div>
                    <p className="text-[#30201C]/75">{b.category} • {b.locality} • {b.phone}</p>
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      <button
                        type="button"
                        onClick={() => updateCrmStatus(`/api/v1/admin/businesses/${b.id}`, { verification_status: "verified" }, `Business ${b.business_name} verified`)}
                        className="px-2.5 py-1 rounded-lg bg-emerald-700 text-white text-[10px] font-bold"
                      >
                        Verify
                      </button>
                      <button
                        type="button"
                        onClick={() => updateCrmStatus(`/api/v1/admin/businesses/${b.id}`, { verification_status: "rejected" }, `Business ${b.business_name} rejected`)}
                        className="px-2.5 py-1 rounded-lg bg-red-700 text-white text-[10px] font-bold"
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Career Submissions */}
            <div className="alpana-card rounded-3xl p-5 space-y-3 text-xs">
              <h3 className="font-editorial text-lg font-bold text-[#781525]">
                {t("চাকরি ও ইন্টার্নশিপ অনুমোদন", "Careers Moderation Queue")}
              </h3>
              {crmOverview.career_submissions.length === 0 ? (
                <p className="text-[#30201C]/65">{t("কোনো চাকরি পোস্ট জমা পড়েনি।", "No career postings queued.")}</p>
              ) : (
                crmOverview.career_submissions.map((c) => (
                  <div key={c.id} className="p-3 rounded-2xl bg-white/80 border border-[#D7A441]/40 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-[#781525]">{c.title}</span>
                      <span className="px-2 py-0.5 rounded-full bg-[#FFF1D9] text-[#781525] font-bold text-[10px]">
                        {c.moderation_status || "pending_review"}
                      </span>
                    </div>
                    <p className="text-[#30201C]/75">{c.category} • {c.locality}</p>
                    <div className="flex gap-1.5 pt-1">
                      <button
                        type="button"
                        onClick={() => updateCrmStatus(`/api/v1/admin/careers/${c.id}`, { moderation_status: "approved" }, `Career listing approved`)}
                        className="px-2.5 py-1 rounded-lg bg-emerald-700 text-white text-[10px] font-bold"
                      >
                        Approve
                      </button>
                      <button
                        type="button"
                        onClick={() => updateCrmStatus(`/api/v1/admin/careers/${c.id}`, { moderation_status: "rejected" }, `Career listing rejected`)}
                        className="px-2.5 py-1 rounded-lg bg-red-700 text-white text-[10px] font-bold"
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Community Archive Submissions */}
            <div className="alpana-card rounded-3xl p-5 space-y-3 text-xs">
              <h3 className="font-editorial text-lg font-bold text-[#781525]">
                {t("উৎসব কমিউনিটি আর্কাইভ মডারেশন", "Community Cultural Archive")}
              </h3>
              {crmOverview.community_submissions.length === 0 ? (
                <p className="text-[#30201C]/65">{t("কোনো কমিউনিটি স্মৃতি জমা নেই।", "No community submissions queued.")}</p>
              ) : (
                crmOverview.community_submissions.map((s) => (
                  <div key={s.id} className="p-3 rounded-2xl bg-white/80 border border-[#D7A441]/40 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-[#781525]">{s.title || s.submitter_name}</span>
                      <span className="px-2 py-0.5 rounded-full bg-[#FFF1D9] text-[#781525] font-bold text-[10px]">
                        {s.moderation_status || "pending_verification"}
                      </span>
                    </div>
                    <p className="text-[#30201C]/75">{s.submitter_name} • {s.locality}</p>
                    <div className="flex gap-1.5 pt-1">
                      <button
                        type="button"
                        onClick={() => updateCrmStatus(`/api/v1/admin/community-submissions/${s.id}`, { moderation_status: "approved" }, `Archive item approved`)}
                        className="px-2.5 py-1 rounded-lg bg-emerald-700 text-white text-[10px] font-bold"
                      >
                        Approve
                      </button>
                      <button
                        type="button"
                        onClick={() => updateCrmStatus(`/api/v1/admin/community-submissions/${s.id}`, { moderation_status: "rejected" }, `Archive item rejected`)}
                        className="px-2.5 py-1 rounded-lg bg-red-700 text-white text-[10px] font-bold"
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* QUOTES & AUDIT LOGS TAB */}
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

          <div className="alpana-card rounded-3xl p-5 space-y-2 text-xs">
            <h3 className="font-editorial text-base font-bold text-[#781525] mb-2">Recent Audit Logs</h3>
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
        </div>
      )}

      {/* OWNER SECURITY / PASSWORD CHANGE TAB */}
      {tab === "security" && (
        <form onSubmit={handleChangeCredentials} className="max-w-xl alpana-card rounded-3xl p-6 sm:p-8 space-y-5">
          <div className="flex items-center gap-3">
            <span className="w-11 h-11 rounded-2xl bg-[#781525] text-[#E9C878] flex items-center justify-center shrink-0">
              <KeyRound className="w-5 h-5" />
            </span>
            <div>
              <h2 className="font-editorial text-xl font-bold text-[#781525]">
                {t("আপনার ইউজারনেম ও পাসওয়ার্ড পরিবর্তন করুন", "Change Your Private Username & Password")}
              </h2>
              <p className="text-xs text-[#30201C]/75">
                {t(
                  "আপনি ছাড়া আর কেউ যেন ওয়েবসাইট এডিট করতে না পারে, তাই নিজের ব্যক্তিগত ইউজারনেম ও শক্তিশালী পাসওয়ার্ড সেট করুন।",
                  "Set your personal username and strong password so only you can update this website."
                )}
              </p>
            </div>
          </div>

          <div className="space-y-3 text-xs">
            <div>
              <label className="font-bold text-[#781525] block mb-1">{t("বর্তমান পাসওয়ার্ড", "Current Password")}</label>
              <input
                type="password"
                required
                value={currentPw}
                onChange={(e) => setCurrentPw(e.target.value)}
                className="w-full p-2.5 rounded-xl bg-white border border-[#D7A441]/60"
              />
            </div>
            <div>
              <label className="font-bold text-[#781525] block mb-1">{t("নতুন ইউজারনেম (কমপক্ষে ৩ অক্ষর)", "New Username (min 3 chars)")}</label>
              <input
                type="text"
                required
                minLength={3}
                value={newOwnerUsername}
                onChange={(e) => setNewOwnerUsername(e.target.value)}
                className="w-full p-2.5 rounded-xl bg-white border border-[#D7A441]/60"
              />
            </div>
            <div>
              <label className="font-bold text-[#781525] block mb-1">{t("নতুন পাসওয়ার্ড (কমপক্ষে ৮ অক্ষর)", "New Password (min 8 chars)")}</label>
              <input
                type="password"
                required
                minLength={8}
                value={newOwnerPassword}
                onChange={(e) => setNewOwnerPassword(e.target.value)}
                className="w-full p-2.5 rounded-xl bg-white border border-[#D7A441]/60"
              />
            </div>
            <div>
              <label className="font-bold text-[#781525] block mb-1">{t("নতুন পাসওয়ার্ড নিশ্চিত করুন", "Confirm New Password")}</label>
              <input
                type="password"
                required
                minLength={8}
                value={confirmOwnerPassword}
                onChange={(e) => setConfirmOwnerPassword(e.target.value)}
                className="w-full p-2.5 rounded-xl bg-white border border-[#D7A441]/60"
              />
            </div>
          </div>

          <button type="submit" className="px-6 py-3 rounded-xl bg-[#C8102E] hover:bg-[#781525] text-white text-xs font-bold transition-colors">
            {t("নতুন ইউজারনেম ও পাসওয়ার্ড সেভ করুন", "Save New Credentials")}
          </button>
        </form>
      )}
    </div>
  );
}
