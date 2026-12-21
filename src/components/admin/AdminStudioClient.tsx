"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Plus,
  Trash2,
  Upload,
  Check,
  ExternalLink,
  Star,
  FolderKanban,
  Sliders,
  Users,
  BookOpen,
  Eye,
  EyeOff,
  Globe,
  Inbox,
  KeyRound,
  Languages,
  LogOut,
  X,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type {
  CmsAdminMember,
  UiTranslationMap,
  UiTranslationsOverrides,
} from "@/lib/repositories/cms";
import TranslationsManagerTab from "@/components/admin/TranslationsManagerTab";
import {
  PROJECT_CATEGORIES,
  type CmsBrand,
  type CmsCatalog,
  type CmsInquiry,
  type CmsPartner,
  type CmsProject,
  type GeneralSettings,
  type LocalizedString,
  type PartnerLink,
  type ProjectCategory,
  type ZealControlSettings,
} from "@/lib/types/cms";

type TabId =
  | "projects"
  | "translations"
  | "zeal_control"
  | "partners"
  | "brands_catalogs"
  | "inquiries";
type LangTab = "en" | "ru" | "hy";

function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

async function triggerRevalidate() {
  try {
    await fetch("/api/revalidate", { method: "POST" });
  } catch {
    // Non-blocking cache refresh
  }
}

export default function AdminStudioClient({
  admin,
  initialTeamAdmins,
  initialProjects,
  initialPartners,
  initialCatalogs,
  initialBrands,
  initialInquiries,
  initialGeneral,
  initialZealControl,
  initialUiTranslations,
  baseDictionaries,
}: {
  admin: CmsAdminMember;
  initialTeamAdmins: CmsAdminMember[];
  initialProjects: CmsProject[];
  initialPartners: CmsPartner[];
  initialCatalogs: CmsCatalog[];
  initialBrands: CmsBrand[];
  initialInquiries: CmsInquiry[];
  initialGeneral: GeneralSettings;
  initialZealControl: ZealControlSettings;
  initialUiTranslations: UiTranslationsOverrides;
  baseDictionaries: {
    en: UiTranslationMap;
    ru: UiTranslationMap;
    hy: UiTranslationMap;
  };
}) {
  const supabase = createClient();

  const [tab, setTab] = useState<TabId>("projects");
  const [toast, setToast] = useState<string | null>(null);

  const [projects, setProjects] = useState<CmsProject[]>(initialProjects);
  const [partners, setPartners] = useState<CmsPartner[]>(initialPartners);
  const [catalogs, setCatalogs] = useState<CmsCatalog[]>(initialCatalogs);
  const [brands, setBrands] = useState<CmsBrand[]>(initialBrands);
  const [inquiries, setInquiries] = useState<CmsInquiry[]>(initialInquiries);
  const [general, setGeneral] = useState<GeneralSettings>(initialGeneral);
  const [zealControl, setZealControl] =
    useState<ZealControlSettings>(initialZealControl);

  // Project Editor Drawer State
  const [projectFilter, setProjectFilter] = useState<"all" | "published" | "draft">("all");
  const [adminCountryFilter, setAdminCountryFilter] = useState<string>("all");
  const [newFilterCountry, setNewFilterCountry] = useState("");
  const [savingCountries, setSavingCountries] = useState(false);
  const [editingProject, setEditingProject] = useState<Partial<CmsProject> | null>(null);
  const [projLang, setProjLang] = useState<LangTab>("en");
  const [modelsInput, setModelsInput] = useState("");
  const [capsInput, setCapsInput] = useState("");
  const [uploadingMedia, setUploadingMedia] = useState(false);
  const [saving, setSaving] = useState(false);

  // Settings Language Tab
  const [zcLang, setZcLang] = useState<LangTab>("en");
  const [regionsInput, setRegionsInput] = useState(initialGeneral.regions.join(", "));

  // Partner Quick Form
  const [newPartner, setNewPartner] = useState({
    name: "",
    country: "Armenia",
    logo_url: "",
    website_url: "",
    partner_type: "integrator" as CmsPartner["partner_type"],
  });

  // Catalog Quick Form
  const [newCatalog, setNewCatalog] = useState({
    brand_slug: "k-array",
    title_en: "",
    subtitle_en: "",
    file_url: "",
    year: "2026",
  });

  // Brand Editor State
  const [brandLang, setBrandLang] = useState<LangTab>("en");

  // Team & Passwords Modal State (auto-opens on first login if starter password is still active)
  const [teamAdmins, setTeamAdmins] = useState<CmsAdminMember[]>(
    initialTeamAdmins.length > 0 ? initialTeamAdmins : [admin]
  );
  const [passwordModalOpen, setPasswordModalOpen] = useState(
    Boolean(admin.must_change_password)
  );

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("reset") === "1") {
      setPasswordModalOpen(true);
    }
  }, []);
  const [passwordDrafts, setPasswordDrafts] = useState<Record<string, string>>(
    {}
  );
  const [visiblePasswords, setVisiblePasswords] = useState<
    Record<string, boolean>
  >({});
  const [updatingAdminId, setUpdatingAdminId] = useState<string | null>(null);

  const manageableAdmins =
    admin.role === "super_admin"
      ? teamAdmins
      : teamAdmins.filter((m) => m.user_id === admin.user_id);

  const hasPendingPasswordSetup = manageableAdmins.some(
    (m) => m.must_change_password
  );

  const handleSetAdminPassword = async (
    e: React.FormEvent,
    member: CmsAdminMember
  ) => {
    e.preventDefault();
    const nextPw = (passwordDrafts[member.user_id] ?? "").trim();
    if (nextPw.length < 8) {
      alert("Password must be at least 8 characters.");
      return;
    }
    setUpdatingAdminId(member.user_id);
    const { error } = await supabase.rpc("web_cms_set_admin_password", {
      target_user_id: member.user_id,
      new_password: nextPw,
    });
    setUpdatingAdminId(null);
    if (error) {
      alert(error.message);
      return;
    }
    setPasswordDrafts((prev) => ({ ...prev, [member.user_id]: "" }));
    setTeamAdmins((prev) =>
      prev.map((m) =>
        m.user_id === member.user_id ? { ...m, must_change_password: false } : m
      )
    );
    notify(`Password updated for ${member.email}.`);
  };

  const notify = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 3200);
  };

  const uploadFileToBucket = async (
    file: File,
    folder: "projects" | "partners" | "catalogs"
  ): Promise<string | null> => {
    setUploadingMedia(true);
    try {
      const safeExt = file.name.split(".").pop()?.toLowerCase() || "bin";
      const base = slugify(file.name.replace(/\.[^.]+$/, "")) || "asset";
      const path = `${folder}/${Date.now()}-${base}.${safeExt}`;

      const { error } = await supabase.storage
        .from("web-cms-media")
        .upload(path, file, { upsert: true });

      if (error) {
        alert(`Upload error: ${error.message}`);
        return null;
      }

      const { data } = supabase.storage.from("web-cms-media").getPublicUrl(path);
      return data.publicUrl;
    } finally {
      setUploadingMedia(false);
    }
  };

  // ============================================================================
  // 1. Projects CRUD
  // ============================================================================
  const openNewProject = () => {
    setProjLang("en");
    setModelsInput("");
    setCapsInput("Full Turnkey System, Multi-Zone Control");
    setEditingProject({
      slug: "",
      category: "conference",
      country: "Armenia",
      city: "Yerevan",
      year: new Date().getFullYear(),
      status: "draft",
      featured: false,
      sort_order: 50,
      title_i18n: { en: "", ru: "", hy: "" },
      summary_i18n: { en: "", ru: "", hy: "" },
      description_i18n: { en: "", ru: "", hy: "" },
      brands_used: ["K-array"],
      models: [],
      system_capabilities: ["Full Turnkey System", "Multi-Zone Control"],
      images: [],
      partner_links: [],
    });
  };

  const openEditProject = (proj: CmsProject) => {
    setProjLang("en");
    setModelsInput(proj.models.join(", "));
    setCapsInput(proj.system_capabilities.join(", "));
    setEditingProject({
      ...proj,
      title_i18n: { en: "", ru: "", hy: "", ...proj.title_i18n },
      summary_i18n: { en: "", ru: "", hy: "", ...proj.summary_i18n },
      description_i18n: { en: "", ru: "", hy: "", ...proj.description_i18n },
      partner_links: [...(proj.partner_links ?? [])],
    });
  };

  const saveProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProject) return;
    setSaving(true);

    const titleEn = editingProject.title_i18n?.en?.trim() || "Untitled Venue";
    const finalSlug = editingProject.slug?.trim()
      ? slugify(editingProject.slug)
      : slugify(titleEn);

    const payload = {
      slug: finalSlug,
      category: (editingProject.category || "conference") as ProjectCategory,
      country: editingProject.country?.trim() || "Armenia",
      city: editingProject.city?.trim() || "",
      year: editingProject.year || null,
      status: editingProject.status || "draft",
      featured: Boolean(editingProject.featured),
      sort_order: Number(editingProject.sort_order ?? 100),
      title_i18n: { ...(editingProject.title_i18n ?? {}), en: titleEn },
      summary_i18n: editingProject.summary_i18n ?? {},
      description_i18n: editingProject.description_i18n ?? {},
      brands_used: editingProject.brands_used ?? [],
      models: modelsInput
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      system_capabilities: capsInput
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      images: editingProject.images ?? [],
      partner_links: (editingProject.partner_links ?? []).filter((p) => p.name.trim()),
    };

    if (editingProject.id) {
      const { data, error } = await supabase
        .from("web_cms_projects")
        .update(payload)
        .eq("id", editingProject.id)
        .select("*")
        .single();

      setSaving(false);
      if (error) {
        alert(error.message);
        return;
      }
      setProjects((prev) =>
        prev.map((p) => (p.id === data.id ? (data as CmsProject) : p))
      );
      setEditingProject(null);
      await triggerRevalidate();
      notify("Project updated & live cache refreshed.");
    } else {
      const { data, error } = await supabase
        .from("web_cms_projects")
        .insert(payload)
        .select("*")
        .single();

      setSaving(false);
      if (error) {
        alert(error.message);
        return;
      }
      setProjects((prev) => [data as CmsProject, ...prev]);
      setEditingProject(null);
      await triggerRevalidate();
      notify("New project created & live cache refreshed.");
    }
  };

  const toggleProjectStatus = async (proj: CmsProject) => {
    const nextStatus = proj.status === "published" ? "draft" : "published";
    const { data, error } = await supabase
      .from("web_cms_projects")
      .update({ status: nextStatus })
      .eq("id", proj.id)
      .select("*")
      .single();
    if (error) {
      alert(error.message);
      return;
    }
    setProjects((prev) =>
      prev.map((p) => (p.id === proj.id ? (data as CmsProject) : p))
    );
    await triggerRevalidate();
    notify(`"${proj.title_i18n.en}" switched to ${nextStatus}.`);
  };

  const toggleProjectFeatured = async (proj: CmsProject) => {
    const { data, error } = await supabase
      .from("web_cms_projects")
      .update({ featured: !proj.featured })
      .eq("id", proj.id)
      .select("*")
      .single();
    if (error) {
      alert(error.message);
      return;
    }
    setProjects((prev) =>
      prev.map((p) => (p.id === proj.id ? (data as CmsProject) : p))
    );
    await triggerRevalidate();
    notify("Featured home highlight updated.");
  };

  const deleteProject = async (proj: CmsProject) => {
    if (!confirm(`Delete project "${proj.title_i18n.en}" permanently?`)) return;
    const { error } = await supabase
      .from("web_cms_projects")
      .delete()
      .eq("id", proj.id);
    if (error) {
      alert(error.message);
      return;
    }
    setProjects((prev) => prev.filter((p) => p.id !== proj.id));
    await triggerRevalidate();
    notify("Project deleted.");
  };

  // ============================================================================
  // 2. Zeal Control & Site Settings Save
  // ============================================================================
  const saveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    const updatedGeneral: GeneralSettings = {
      ...general,
      regions: regionsInput
        .split(",")
        .map((r) => r.trim())
        .filter(Boolean),
    };

    const { error: err1 } = await supabase
      .from("web_cms_settings")
      .upsert({ key: "general", value_json: updatedGeneral });

    const { error: err2 } = await supabase
      .from("web_cms_settings")
      .upsert({ key: "zeal_control", value_json: zealControl });

    setSaving(false);
    if (err1 || err2) {
      alert(err1?.message || err2?.message);
      return;
    }
    setGeneral(updatedGeneral);
    await triggerRevalidate();
    notify("Zeal Control & Global Site Settings saved.");
  };

  // ============================================================================
  // 3. Partners CRUD
  // ============================================================================
  const addPartner = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPartner.name.trim()) return;

    const { data, error } = await supabase
      .from("web_cms_partners")
      .insert({
        name: newPartner.name.trim(),
        country: newPartner.country.trim(),
        logo_url: newPartner.logo_url.trim(),
        website_url: newPartner.website_url.trim(),
        partner_type: newPartner.partner_type,
        is_active: true,
      })
      .select("*")
      .single();

    if (error) {
      alert(error.message);
      return;
    }

    setPartners((prev) => [...prev, data as CmsPartner]);
    setNewPartner({
      name: "",
      country: newPartner.country,
      logo_url: "",
      website_url: "",
      partner_type: "integrator",
    });
    await triggerRevalidate();
    notify("Regional partner added.");
  };

  const togglePartnerActive = async (partner: CmsPartner) => {
    const { data, error } = await supabase
      .from("web_cms_partners")
      .update({ is_active: !partner.is_active })
      .eq("id", partner.id)
      .select("*")
      .single();
    if (error) return alert(error.message);
    setPartners((prev) =>
      prev.map((p) => (p.id === partner.id ? (data as CmsPartner) : p))
    );
    await triggerRevalidate();
    notify("Partner visibility updated.");
  };

  const deletePartner = async (partner: CmsPartner) => {
    if (!confirm(`Delete partner "${partner.name}"?`)) return;
    const { error } = await supabase
      .from("web_cms_partners")
      .delete()
      .eq("id", partner.id);
    if (error) return alert(error.message);
    setPartners((prev) => prev.filter((p) => p.id !== partner.id));
    await triggerRevalidate();
    notify("Partner removed.");
  };

  // ============================================================================
  // 4. Brands & Catalogs CRUD
  // ============================================================================
  const saveBrand = async (brand: CmsBrand) => {
    setSaving(true);
    const { error } = await supabase
      .from("web_cms_brands")
      .update({
        tagline_i18n: brand.tagline_i18n,
        description_i18n: brand.description_i18n,
        long_description_i18n: brand.long_description_i18n,
        catalog_url: brand.catalog_url,
        external_url: brand.external_url,
      })
      .eq("id", brand.id);
    setSaving(false);
    if (error) return alert(error.message);
    await triggerRevalidate();
    notify(`${brand.name} content saved.`);
  };

  const addCatalog = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatalog.title_en.trim() || !newCatalog.file_url.trim()) return;
    const { data, error } = await supabase
      .from("web_cms_catalogs")
      .insert({
        brand_slug: newCatalog.brand_slug,
        title_i18n: { en: newCatalog.title_en.trim() },
        subtitle_i18n: { en: newCatalog.subtitle_en.trim() },
        file_url: newCatalog.file_url.trim(),
        year: newCatalog.year.trim() || "2026",
        is_active: true,
      })
      .select("*")
      .single();
    if (error) return alert(error.message);
    setCatalogs((prev) => [...prev, data as CmsCatalog]);
    setNewCatalog({
      brand_slug: "k-array",
      title_en: "",
      subtitle_en: "",
      file_url: "",
      year: "2026",
    });
    await triggerRevalidate();
    notify("Catalog published.");
  };

  const deleteCatalog = async (cat: CmsCatalog) => {
    if (!confirm(`Delete catalog "${cat.title_i18n.en}"?`)) return;
    const { error } = await supabase
      .from("web_cms_catalogs")
      .delete()
      .eq("id", cat.id);
    if (error) return alert(error.message);
    setCatalogs((prev) => prev.filter((c) => c.id !== cat.id));
    await triggerRevalidate();
    notify("Catalog removed.");
  };

  // ============================================================================
  // 5. Inquiries Inbox Management
  // ============================================================================
  const updateInquiryStatus = async (
    inq: CmsInquiry,
    nextStatus: CmsInquiry["status"],
    notes?: string
  ) => {
    const { data, error } = await supabase
      .from("web_cms_inquiries")
      .update({
        status: nextStatus,
        admin_notes: notes !== undefined ? notes : inq.admin_notes,
      })
      .eq("id", inq.id)
      .select("*")
      .single();
    if (error) return alert(error.message);
    setInquiries((prev) =>
      prev.map((i) => (i.id === inq.id ? (data as CmsInquiry) : i))
    );
    notify("Lead updated.");
  };

  const activeFilterCountries =
    general.project_countries && general.project_countries.length > 0
      ? general.project_countries
      : ["Armenia", "Cyprus"];

  const suggestedFilterCountries = [
    "Cyprus",
    "Armenia",
    "Georgia",
    "Kazakhstan",
    "Uzbekistan",
    ...general.regions,
  ].filter(
    (candidate, idx, arr) =>
      arr.findIndex((x) => x.toLowerCase() === candidate.toLowerCase()) ===
        idx &&
      !activeFilterCountries.some(
        (active) => active.toLowerCase() === candidate.toLowerCase()
      )
  );

  const persistProjectFilterCountries = async (nextCountries: string[]) => {
    setSavingCountries(true);
    const updatedGeneral: GeneralSettings = {
      ...general,
      project_countries: nextCountries,
    };
    const { error } = await supabase
      .from("web_cms_settings")
      .upsert({ key: "general", value_json: updatedGeneral });
    setSavingCountries(false);
    if (error) {
      alert(error.message);
      return;
    }
    setGeneral(updatedGeneral);
    await triggerRevalidate();
    notify("Projects country filter updated on live website.");
  };

  const addFilterCountry = async (countryRaw: string) => {
    const trimmed = countryRaw.trim();
    if (!trimmed) return;
    if (
      activeFilterCountries.some(
        (c) => c.trim().toLowerCase() === trimmed.toLowerCase()
      )
    ) {
      setNewFilterCountry("");
      return;
    }
    await persistProjectFilterCountries([...activeFilterCountries, trimmed]);
    setNewFilterCountry("");
  };

  const removeFilterCountry = async (countryToRemove: string) => {
    const next = activeFilterCountries.filter(
      (c) => c.trim().toLowerCase() !== countryToRemove.trim().toLowerCase()
    );
    await persistProjectFilterCountries(next);
    if (
      adminCountryFilter.toLowerCase() === countryToRemove.trim().toLowerCase()
    ) {
      setAdminCountryFilter("all");
    }
  };

  const countryDropdownSuggestions = Array.from(
    new Set([
      ...activeFilterCountries,
      ...general.regions,
      ...projects.map((p) => (p.country ?? "").trim()).filter(Boolean),
    ])
  );

  const filteredProjects = projects.filter((p) => {
    if (projectFilter !== "all" && p.status !== projectFilter) return false;
    if (
      adminCountryFilter !== "all" &&
      (p.country ?? "").trim().toLowerCase() !==
        adminCountryFilter.trim().toLowerCase()
    ) {
      return false;
    }
    return true;
  });

  const newInquiriesCount = inquiries.filter((i) => i.status === "new").length;

  return (
    <div className="min-h-screen flex flex-col bg-[#f7f7f6] text-[#0a0a0a]">
      {/* Top Studio Bar */}
      <header className="bg-[#0a0a0a] text-white px-6 py-4 flex flex-wrap items-center justify-between gap-4 sticky top-0 z-30">
        <div className="flex items-center gap-4">
          <div className="bg-white px-2.5 py-1 rounded-sm">
            <Image
              src="/Logo Vector.svg"
              alt="Zeal AV"
              width={92}
              height={32}
              className="h-6 w-auto"
            />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-widest">
              CMS Studio
            </p>
            <p className="text-[11px] font-mono text-white/50">{admin.email}</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/"
            target="_blank"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-white/20 text-xs font-semibold uppercase tracking-wider hover:bg-white hover:text-black transition-colors"
          >
            <span>View Live Site</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>

          <button
            type="button"
            onClick={() => setPasswordModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-white/20 text-xs font-semibold uppercase tracking-wider hover:bg-white hover:text-black transition-colors cursor-pointer"
          >
            <KeyRound className="w-3.5 h-3.5" />
            <span>
              {admin.role === "super_admin" ? "Team & Passwords" : "Password"}
            </span>
            {hasPendingPasswordSetup && (
              <span
                title="Starter password active — set personal password"
                className="w-2 h-2 rounded-full bg-amber-400"
              />
            )}
          </button>

          <form action="/auth/signout" method="post">
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white/10 hover:bg-white/20 text-xs font-semibold uppercase tracking-wider cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </form>
        </div>
      </header>

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-6 right-6 z-50 bg-[#0a0a0a] text-white border border-white/20 px-5 py-3.5 shadow-2xl flex items-center gap-2.5 text-xs font-semibold"
        >
          <Check className="w-4 h-4 text-emerald-400" />
          <span>{toast}</span>
        </div>
      )}

      {/* Team & Passwords Self-Service Modal */}
      {passwordModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white border border-black w-full max-w-xl p-6 md:p-8 space-y-6 shadow-2xl my-auto">
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-black/12">
              <div className="space-y-1">
                <h2 className="text-lg font-extrabold tracking-tight">
                  {admin.role === "super_admin"
                    ? "CMS Team & Passwords"
                    : "Set Your CMS Password"}
                </h2>
                <p className="text-xs text-black/60 leading-relaxed">
                  {admin.role === "super_admin"
                    ? "Set or update your own password and your director's password directly below."
                    : "Choose a personal password (at least 8 characters) for your CMS account."}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPasswordModalOpen(false)}
                aria-label="Close password dialog"
                className="p-2 border border-black/15 hover:bg-black hover:text-white cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-4">
              {manageableAdmins.map((member) => {
                const isSelf = member.user_id === admin.user_id;
                const draft = passwordDrafts[member.user_id] ?? "";
                const shown = Boolean(visiblePasswords[member.user_id]);
                const busy = updatingAdminId === member.user_id;
                const inputId = `pw-${member.user_id}`;

                return (
                  <form
                    key={member.user_id}
                    onSubmit={(e) => handleSetAdminPassword(e, member)}
                    className="p-4 border border-black/15 bg-[#f7f7f6] space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold">
                          {member.email}
                        </span>
                        <span className="px-2 py-0.5 bg-black text-white text-[10px] font-bold uppercase tracking-wider">
                          {isSelf
                            ? "You"
                            : member.email === "armen@zealav.com"
                            ? "Director"
                            : member.role}
                        </span>
                      </div>
                      <span
                        className={`px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                          member.must_change_password
                            ? "bg-amber-300 text-black"
                            : "bg-emerald-600 text-white"
                        }`}
                      >
                        {member.must_change_password
                          ? "Starter Password — Set New"
                          : "Personal Password Set"}
                      </span>
                    </div>

                    <input
                      type="email"
                      name="username"
                      autoComplete="username"
                      value={member.email}
                      readOnly
                      className="sr-only"
                      tabIndex={-1}
                      aria-hidden="true"
                    />

                    <div className="flex flex-col sm:flex-row gap-2.5">
                      <div className="relative flex-grow">
                        <label htmlFor={inputId} className="sr-only">
                          New password for {member.email}
                        </label>
                        <input
                          id={inputId}
                          name="new-password"
                          type={shown ? "text" : "password"}
                          required
                          minLength={8}
                          autoComplete="new-password"
                          enterKeyHint="done"
                          value={draft}
                          onChange={(e) =>
                            setPasswordDrafts((prev) => ({
                              ...prev,
                              [member.user_id]: e.target.value,
                            }))
                          }
                          placeholder={`New password for ${member.email} (min 8 chars)`}
                          className="w-full h-11 pl-3.5 pr-16 bg-white border border-black/25 text-sm"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setVisiblePasswords((prev) => ({
                              ...prev,
                              [member.user_id]: !shown,
                            }))
                          }
                          className="absolute right-3 top-1/2 -translate-y-1/2 inline-flex items-center gap-1 text-[11px] font-semibold text-black/55 hover:text-black cursor-pointer"
                        >
                          {shown ? (
                            <>
                              <EyeOff className="w-3.5 h-3.5" />
                              <span>Hide</span>
                            </>
                          ) : (
                            <>
                              <Eye className="w-3.5 h-3.5" />
                              <span>Show</span>
                            </>
                          )}
                        </button>
                      </div>

                      <button
                        type="submit"
                        disabled={busy}
                        className="h-11 px-5 bg-black text-white text-xs font-bold uppercase tracking-widest hover:bg-black/85 disabled:opacity-50 shrink-0 cursor-pointer"
                      >
                        {busy ? "Saving..." : "Set Password"}
                      </button>
                    </div>
                  </form>
                );
              })}
            </div>

            <div className="flex items-center justify-end pt-2 border-t border-black/10">
              <button
                type="button"
                onClick={() => setPasswordModalOpen(false)}
                className="px-5 py-2.5 border border-black/25 text-xs font-bold uppercase tracking-wider hover:bg-black hover:text-white transition-colors cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="bg-white border-b border-black/12 px-6">
        <div className="max-w-7xl mx-auto flex overflow-x-auto gap-1">
          {[
            {
              id: "projects" as TabId,
              label: `Projects & Venues (${projects.length})`,
              icon: FolderKanban,
            },
            {
              id: "translations" as TabId,
              label: "Texts & Translations (EN/RU/HY)",
              icon: Languages,
            },
            {
              id: "zeal_control" as TabId,
              label: "Zeal Control & Site Settings",
              icon: Sliders,
            },
            {
              id: "partners" as TabId,
              label: `Regional Partners (${partners.length})`,
              icon: Users,
            },
            {
              id: "brands_catalogs" as TabId,
              label: "K-Group & PDF Catalogs",
              icon: BookOpen,
            },
            {
              id: "inquiries" as TabId,
              label: `Leads & Waitlist (${inquiries.length})`,
              badge: newInquiriesCount > 0 ? String(newInquiriesCount) : undefined,
              icon: Inbox,
            },
          ].map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`inline-flex items-center gap-2 px-4 py-4 text-xs font-bold uppercase tracking-wider border-b-2 shrink-0 transition-colors cursor-pointer ${
                  active
                    ? "border-black text-black"
                    : "border-transparent text-black/55 hover:text-black"
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
                {item.badge && (
                  <span className="px-1.5 py-0.5 bg-black text-white text-[10px] rounded-full">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Studio Workspace */}
      <main className="max-w-7xl w-full mx-auto p-6 md:p-8 flex-grow">
        {/* ====================================================================
            TAB 1: PROJECTS & CONFERENCE CASE STUDIES
            ==================================================================== */}
        {tab === "projects" && (
          <div className="space-y-6">
            {/* Website Country Filter Manager */}
            <div className="bg-white border border-black/15 p-5 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <Globe className="w-4 h-4" />
                    <h2 className="text-xs font-extrabold uppercase tracking-widest">
                      Website Country Filter (Shown on /projects)
                    </h2>
                  </div>
                  <p className="text-xs text-black/60">
                    Only countries listed below appear in the public Projects country filter. Add a country whenever you are ready to showcase installations there, or click a country pill to filter below.
                  </p>
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    void addFilterCountry(newFilterCountry);
                  }}
                  className="flex items-center gap-2"
                >
                  <input
                    type="text"
                    value={newFilterCountry}
                    onChange={(e) => setNewFilterCountry(e.target.value)}
                    placeholder="Add country (e.g. Uzbekistan)"
                    className="h-9 px-3 border border-black/25 text-xs w-52"
                  />
                  <button
                    type="submit"
                    disabled={savingCountries || !newFilterCountry.trim()}
                    className="h-9 px-3.5 bg-black text-white text-xs font-bold uppercase tracking-wider disabled:opacity-45 cursor-pointer"
                  >
                    + Add to Filter
                  </button>
                </form>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setAdminCountryFilter("all")}
                  className={`px-3 py-1.5 text-xs font-bold uppercase tracking-wider border cursor-pointer ${
                    adminCountryFilter === "all"
                      ? "bg-black text-[#e8d3b0] border-black"
                      : "bg-[#f7f7f6] text-black/70 border-black/15 hover:border-black"
                  }`}
                >
                  All Admin Countries ({projects.length})
                </button>

                {activeFilterCountries.map((country) => {
                  const pubCount = projects.filter(
                    (p) =>
                      p.status === "published" &&
                      (p.country ?? "").trim().toLowerCase() ===
                        country.trim().toLowerCase()
                  ).length;
                  const active =
                    adminCountryFilter.toLowerCase() ===
                    country.trim().toLowerCase();

                  return (
                    <div
                      key={country}
                      className={`inline-flex items-center border text-xs font-bold uppercase tracking-wider ${
                        active
                          ? "bg-black text-[#e8d3b0] border-black"
                          : "bg-white text-black border-black/25"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() =>
                          setAdminCountryFilter(active ? "all" : country)
                        }
                        title="Filter admin project cards by this country"
                        className="px-3 py-1.5 cursor-pointer"
                      >
                        {country} ({pubCount} live)
                      </button>
                      <button
                        type="button"
                        disabled={savingCountries}
                        onClick={() => void removeFilterCountry(country)}
                        title={`Hide ${country} from public filter`}
                        aria-label={`Remove ${country} from public filter`}
                        className={`px-2 py-1.5 border-l cursor-pointer ${
                          active
                            ? "border-white/20 hover:bg-white/15"
                            : "border-black/15 text-black/50 hover:text-red-600 hover:bg-red-50"
                        }`}
                      >
                        ×
                      </button>
                    </div>
                  );
                })}

                {suggestedFilterCountries.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5 pl-2 border-l border-black/15">
                    <span className="text-[10px] font-mono uppercase tracking-wider text-black/45">
                      Quick add:
                    </span>
                    {suggestedFilterCountries.map((country) => (
                      <button
                        key={country}
                        type="button"
                        disabled={savingCountries}
                        onClick={() => void addFilterCountry(country)}
                        className="px-2.5 py-1 border border-dashed border-black/25 text-[11px] font-semibold text-black/65 hover:border-black hover:text-black cursor-pointer"
                      >
                        + {country}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                {(["all", "published", "draft"] as const).map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setProjectFilter(f)}
                    className={`px-3.5 py-2 text-xs font-bold uppercase tracking-wider border cursor-pointer ${
                      projectFilter === f
                        ? "bg-black text-white border-black"
                        : "bg-white text-black/65 border-black/15"
                    }`}
                  >
                    {f} (
                    {f === "all"
                      ? projects.length
                      : projects.filter((p) => p.status === f).length}
                    )
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={openNewProject}
                className="inline-flex items-center gap-2 px-5 py-3 bg-black text-white text-xs font-bold uppercase tracking-widest cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add Venue / Conference Project</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredProjects.map((proj) => (
                <div
                  key={proj.id}
                  className="bg-white border border-black/12 flex flex-col justify-between overflow-hidden"
                >
                  <div>
                    <div className="relative h-44 bg-black/5 border-b border-black/10">
                      {proj.images[0] ? (
                        <Image
                          src={proj.images[0]}
                          alt={proj.title_i18n.en || proj.slug}
                          fill
                          sizes="380px"
                          className="object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-xs font-mono text-black/40">
                          No photo yet
                        </div>
                      )}
                      <div className="absolute top-3 left-3 flex gap-1.5">
                        <span
                          className={`px-2.5 py-1 text-[10px] font-bold uppercase tracking-widest ${
                            proj.status === "published"
                              ? "bg-emerald-600 text-white"
                              : "bg-amber-400 text-black"
                          }`}
                        >
                          {proj.status}
                        </span>
                        <span className="px-2.5 py-1 bg-black/85 text-white text-[10px] font-mono uppercase">
                          {proj.category}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleProjectFeatured(proj)}
                        title="Toggle Featured on Homepage"
                        className={`absolute top-3 right-3 w-8 h-8 flex items-center justify-center border cursor-pointer ${
                          proj.featured
                            ? "bg-black text-[#e8d3b0] border-black"
                            : "bg-white/90 text-black/40 border-black/15"
                        }`}
                      >
                        <Star
                          className="w-4 h-4"
                          fill={proj.featured ? "currentColor" : "none"}
                        />
                      </button>
                    </div>

                    <div className="p-5 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-bold text-base truncate">
                          {proj.title_i18n.en || proj.slug}
                        </h3>
                        <span className="text-[10px] font-mono text-black/45">
                          #{proj.sort_order}
                        </span>
                      </div>
                      <p className="text-xs text-black/60 line-clamp-2">
                        {proj.summary_i18n.en || proj.description_i18n.en || "—"}
                      </p>
                      <div className="flex items-center gap-1.5 pt-1 text-[10px] font-mono text-black/50">
                        <span className="font-bold text-black/75">
                          {proj.country || "Armenia"}
                          {proj.city ? ` (${proj.city})` : ""}
                        </span>
                        <span>· EN {proj.title_i18n.en ? "✓" : "·"}</span>
                        <span>RU {proj.title_i18n.ru ? "✓" : "·"}</span>
                        <span>HY {proj.title_i18n.hy ? "✓" : "·"}</span>
                        <span>· {proj.images.length} photos</span>
                      </div>
                    </div>
                  </div>

                  <div className="px-5 py-3.5 bg-[#f7f7f6] border-t border-black/10 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openEditProject(proj)}
                        className="px-3 py-1.5 bg-black text-white text-xs font-bold uppercase tracking-wider cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleProjectStatus(proj)}
                        className="px-3 py-1.5 border border-black/20 bg-white text-xs font-semibold uppercase tracking-wider cursor-pointer"
                      >
                        {proj.status === "published" ? "Unpublish" : "Publish"}
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => deleteProject(proj)}
                      aria-label="Delete project"
                      className="p-1.5 text-black/45 hover:text-red-600 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ====================================================================
            PROJECT EDITOR MODAL
            ==================================================================== */}
        {editingProject && (
          <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-start justify-center overflow-y-auto p-4 md:p-8">
            <form
              onSubmit={saveProject}
              className="bg-white border border-black w-full max-w-4xl p-6 md:p-10 space-y-6 my-auto shadow-2xl"
            >
              <div className="flex items-center justify-between pb-4 border-b border-black/12">
                <h2 className="text-xl font-extrabold tracking-tight">
                  {editingProject.id ? "Edit Venue Case Study" : "New Venue Case Study"}
                </h2>
                <button
                  type="button"
                  onClick={() => setEditingProject(null)}
                  className="p-2 border border-black/15 hover:bg-black hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Metadata Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                <div className="flex flex-col gap-1">
                  <label className="text-[11px] font-bold uppercase tracking-wider">
                    Category
                  </label>
                  <select
                    value={editingProject.category || "conference"}
                    onChange={(e) =>
                      setEditingProject({
                        ...editingProject,
                        category: e.target.value as ProjectCategory,
                      })
                    }
                    className="h-10 px-3 border border-black/25 bg-white text-sm"
                  >
                    {PROJECT_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c.toUpperCase()}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-[11px] font-bold uppercase tracking-wider">
                    Status
                  </label>
                  <select
                    value={editingProject.status || "draft"}
                    onChange={(e) =>
                      setEditingProject({
                        ...editingProject,
                        status: e.target.value as "published" | "draft",
                      })
                    }
                    className="h-10 px-3 border border-black/25 bg-white text-sm"
                  >
                    <option value="published">PUBLISHED (LIVE)</option>
                    <option value="draft">DRAFT (HIDDEN)</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-[11px] font-bold uppercase tracking-wider">
                    Country
                  </label>
                  <input
                    type="text"
                    list="cms-project-countries"
                    value={editingProject.country || ""}
                    onChange={(e) =>
                      setEditingProject({
                        ...editingProject,
                        country: e.target.value,
                      })
                    }
                    placeholder="e.g. Cyprus, Armenia, Uzbekistan"
                    className="h-10 px-3 border border-black/25 text-sm"
                  />
                  <datalist id="cms-project-countries">
                    {countryDropdownSuggestions.map((c) => (
                      <option key={c} value={c} />
                    ))}
                  </datalist>
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-[11px] font-bold uppercase tracking-wider">
                    City
                  </label>
                  <input
                    type="text"
                    value={editingProject.city || ""}
                    onChange={(e) =>
                      setEditingProject({
                        ...editingProject,
                        city: e.target.value,
                      })
                    }
                    className="h-10 px-3 border border-black/25 text-sm"
                  />
                </div>

                <div className="flex flex-col gap-1 sm:col-span-2">
                  <label className="text-[11px] font-bold uppercase tracking-wider">
                    URL Slug (auto-generated if empty)
                  </label>
                  <input
                    type="text"
                    value={editingProject.slug || ""}
                    onChange={(e) =>
                      setEditingProject({
                        ...editingProject,
                        slug: e.target.value,
                      })
                    }
                    placeholder="e.g. yerevan-congress-hall"
                    className="h-10 px-3 border border-black/25 font-mono text-xs"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-[11px] font-bold uppercase tracking-wider">
                    Year
                  </label>
                  <input
                    type="number"
                    value={editingProject.year ?? ""}
                    onChange={(e) =>
                      setEditingProject({
                        ...editingProject,
                        year: e.target.value ? Number(e.target.value) : null,
                      })
                    }
                    className="h-10 px-3 border border-black/25 text-sm"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-[11px] font-bold uppercase tracking-wider">
                    Sort Order
                  </label>
                  <input
                    type="number"
                    value={editingProject.sort_order ?? 100}
                    onChange={(e) =>
                      setEditingProject({
                        ...editingProject,
                        sort_order: Number(e.target.value),
                      })
                    }
                    className="h-10 px-3 border border-black/25 text-sm"
                  />
                </div>
              </div>

              {/* Trilingual Content Tabs */}
              <div className="border border-black/15 p-5 bg-[#f7f7f6] space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider">
                    Localized Copy (Auto-falls back to EN if RU/HY left blank)
                  </span>
                  <div className="inline-flex border border-black/20 bg-white">
                    {(["en", "ru", "hy"] as LangTab[]).map((l) => (
                      <button
                        key={l}
                        type="button"
                        onClick={() => setProjLang(l)}
                        className={`px-3 py-1 text-xs font-bold uppercase cursor-pointer ${
                          projLang === l ? "bg-black text-white" : "text-black/60"
                        }`}
                      >
                        {l}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-[11px] font-bold uppercase">
                    Venue Title ({projLang.toUpperCase()})
                  </label>
                  <input
                    type="text"
                    required={projLang === "en"}
                    value={editingProject.title_i18n?.[projLang] || ""}
                    onChange={(e) =>
                      setEditingProject({
                        ...editingProject,
                        title_i18n: {
                          ...(editingProject.title_i18n as LocalizedString),
                          [projLang]: e.target.value,
                        },
                      })
                    }
                    className="h-10 px-3 border border-black/20 bg-white text-sm"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-[11px] font-bold uppercase">
                    Card Summary ({projLang.toUpperCase()})
                  </label>
                  <input
                    type="text"
                    value={editingProject.summary_i18n?.[projLang] || ""}
                    onChange={(e) =>
                      setEditingProject({
                        ...editingProject,
                        summary_i18n: {
                          ...(editingProject.summary_i18n as LocalizedString),
                          [projLang]: e.target.value,
                        },
                      })
                    }
                    className="h-10 px-3 border border-black/20 bg-white text-sm"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-[11px] font-bold uppercase">
                    Full Case Study Narrative ({projLang.toUpperCase()})
                  </label>
                  <textarea
                    rows={4}
                    value={editingProject.description_i18n?.[projLang] || ""}
                    onChange={(e) =>
                      setEditingProject({
                        ...editingProject,
                        description_i18n: {
                          ...(editingProject.description_i18n as LocalizedString),
                          [projLang]: e.target.value,
                        },
                      })
                    }
                    className="p-3 border border-black/20 bg-white text-sm"
                  />
                </div>
              </div>

              {/* Technical Specs & K-Group Brands */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider block">
                    K-Group Brands Installed
                  </span>
                  <div className="flex flex-wrap gap-3 pt-1">
                    {["K-array", "KGEAR", "KSCAPE"].map((bName) => {
                      const checked = (editingProject.brands_used ?? []).includes(
                        bName
                      );
                      return (
                        <label
                          key={bName}
                          className="inline-flex items-center gap-2 text-xs font-bold cursor-pointer"
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => {
                              const curr = editingProject.brands_used ?? [];
                              setEditingProject({
                                ...editingProject,
                                brands_used: checked
                                  ? curr.filter((x) => x !== bName)
                                  : [...curr, bName],
                              });
                            }}
                          />
                          <span>{bName}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-5">
                  <input
                    id="proj-featured-chk"
                    type="checkbox"
                    checked={Boolean(editingProject.featured)}
                    onChange={(e) =>
                      setEditingProject({
                        ...editingProject,
                        featured: e.target.checked,
                      })
                    }
                  />
                  <label
                    htmlFor="proj-featured-chk"
                    className="text-xs font-bold uppercase tracking-wider cursor-pointer"
                  >
                    Feature on Homepage Bento Grid
                  </label>
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-[11px] font-bold uppercase tracking-wider">
                    Acoustic Models (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={modelsInput}
                    onChange={(e) => setModelsInput(e.target.value)}
                    placeholder="KT2, KU210, KA18, RAIL"
                    className="h-10 px-3 border border-black/25 font-mono text-xs"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-[11px] font-bold uppercase tracking-wider">
                    System Scope / Turnkey Capabilities (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={capsInput}
                    onChange={(e) => setCapsInput(e.target.value)}
                    placeholder="Full Turnkey System, Wireless & Conference Mics, Digital Console & Matrix, Zeal Control Ready"
                    className="h-10 px-3 border border-black/25 text-xs"
                  />
                </div>
              </div>

              {/* Photo Gallery Uploader */}
              <div className="space-y-3 border-t border-black/10 pt-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="text-xs font-bold uppercase tracking-wider">
                    Project Gallery ({(editingProject.images ?? []).length} photos)
                  </span>
                  <label className="inline-flex items-center gap-2 px-4 py-2 bg-black text-white text-xs font-bold uppercase tracking-wider cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    <span>
                      {uploadingMedia ? "Uploading..." : "Upload Photos"}
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      disabled={uploadingMedia}
                      className="visually-hidden"
                      onChange={async (e) => {
                        const files = Array.from(e.target.files ?? []);
                        const uploadedUrls: string[] = [];
                        for (const f of files) {
                          const url = await uploadFileToBucket(f, "projects");
                          if (url) uploadedUrls.push(url);
                        }
                        if (uploadedUrls.length > 0) {
                          setEditingProject((prev) => ({
                            ...prev,
                            images: [...(prev?.images ?? []), ...uploadedUrls],
                          }));
                        }
                      }}
                    />
                  </label>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {(editingProject.images ?? []).map((imgUrl, idx) => (
                    <div
                      key={imgUrl + idx}
                      className="relative aspect-[16/11] border border-black/15 bg-black/5 group"
                    >
                      <Image
                        src={imgUrl}
                        alt=""
                        fill
                        sizes="200px"
                        className="object-cover"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setEditingProject({
                            ...editingProject,
                            images: (editingProject.images ?? []).filter(
                              (_, i) => i !== idx
                            ),
                          })
                        }
                        className="absolute top-1.5 right-1.5 bg-black/85 text-white p-1 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Partner Credits */}
              <div className="space-y-2 border-t border-black/10 pt-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider">
                    Partner / Client Credits
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setEditingProject({
                        ...editingProject,
                        partner_links: [
                          ...(editingProject.partner_links ?? []),
                          { name: "", url: "" },
                        ],
                      })
                    }
                    className="text-xs font-bold underline cursor-pointer"
                  >
                    + Add Credit Link
                  </button>
                </div>
                {(editingProject.partner_links ?? []).map(
                  (pl: PartnerLink, idx: number) => (
                    <div key={idx} className="flex gap-2">
                      <input
                        type="text"
                        placeholder="Partner Name (e.g. ZigZag)"
                        value={pl.name}
                        onChange={(e) => {
                          const list = [...(editingProject.partner_links ?? [])];
                          list[idx] = { ...list[idx], name: e.target.value };
                          setEditingProject({
                            ...editingProject,
                            partner_links: list,
                          });
                        }}
                        className="h-9 px-3 border border-black/20 text-xs flex-1"
                      />
                      <input
                        type="url"
                        placeholder="https://..."
                        value={pl.url}
                        onChange={(e) => {
                          const list = [...(editingProject.partner_links ?? [])];
                          list[idx] = { ...list[idx], url: e.target.value };
                          setEditingProject({
                            ...editingProject,
                            partner_links: list,
                          });
                        }}
                        className="h-9 px-3 border border-black/20 text-xs flex-1"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setEditingProject({
                            ...editingProject,
                            partner_links: (
                              editingProject.partner_links ?? []
                            ).filter((_, i) => i !== idx),
                          })
                        }
                        className="px-2.5 border border-black/15 text-xs cursor-pointer"
                      >
                        ×
                      </button>
                    </div>
                  )
                )}
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-black/15">
                <button
                  type="button"
                  onClick={() => setEditingProject(null)}
                  className="px-5 py-3 border border-black/20 text-xs font-bold uppercase tracking-widest cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-7 py-3 bg-black text-white text-xs font-bold uppercase tracking-widest disabled:opacity-50 cursor-pointer"
                >
                  {saving ? "Saving..." : "Save Venue Case Study"}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* ====================================================================
            TAB 2: ZEAL CONTROL & GLOBAL SITE SETTINGS
            ==================================================================== */}
        {tab === "zeal_control" && (
          <form onSubmit={saveSettings} className="space-y-8 max-w-4xl">
            <div className="bg-white border border-black/15 p-7 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-black/10 pb-4">
                <div>
                  <h2 className="text-xl font-extrabold tracking-tight">
                    Zeal Control Software Settings
                  </h2>
                  <p className="text-xs text-black/55">
                    Controls the homepage spotlight and `/zeal-control` product
                    page across EN / RU / HY.
                  </p>
                </div>

                <div className="inline-flex border border-black/20">
                  {(["en", "ru", "hy"] as LangTab[]).map((l) => (
                    <button
                      key={l}
                      type="button"
                      onClick={() => setZcLang(l)}
                      className={`px-3 py-1 text-xs font-bold uppercase cursor-pointer ${
                        zcLang === l ? "bg-black text-white" : "text-black/60"
                      }`}
                    >
                      {l}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="flex flex-col gap-1">
                  <label className="text-[11px] font-bold uppercase">
                    Release Status
                  </label>
                  <select
                    value={zealControl.status}
                    onChange={(e) =>
                      setZealControl({
                        ...zealControl,
                        status: e.target.value as ZealControlSettings["status"],
                      })
                    }
                    className="h-10 px-3 border border-black/25 bg-white text-sm"
                  >
                    <option value="upcoming">Upcoming / Early Access</option>
                    <option value="beta">Private Beta Live</option>
                    <option value="live">Available Now (Live)</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-[11px] font-bold uppercase">
                    Version / Rollout Label
                  </label>
                  <input
                    type="text"
                    value={zealControl.version_label}
                    onChange={(e) =>
                      setZealControl({
                        ...zealControl,
                        version_label: e.target.value,
                      })
                    }
                    className="h-10 px-3 border border-black/25 text-sm"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-[11px] font-bold uppercase">
                    Portal / Download URL (optional)
                  </label>
                  <input
                    type="url"
                    placeholder="Leave blank for Early Access form"
                    value={zealControl.portal_url}
                    onChange={(e) =>
                      setZealControl({
                        ...zealControl,
                        portal_url: e.target.value,
                      })
                    }
                    className="h-10 px-3 border border-black/25 text-sm"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[11px] font-bold uppercase">
                  Headline ({zcLang.toUpperCase()})
                </label>
                <input
                  type="text"
                  value={zealControl.headline?.[zcLang] || ""}
                  onChange={(e) =>
                    setZealControl({
                      ...zealControl,
                      headline: {
                        ...zealControl.headline,
                        [zcLang]: e.target.value,
                      },
                    })
                  }
                  className="h-10 px-3 border border-black/25 text-sm"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[11px] font-bold uppercase">
                  Subheadline ({zcLang.toUpperCase()})
                </label>
                <textarea
                  rows={3}
                  value={zealControl.subheadline?.[zcLang] || ""}
                  onChange={(e) =>
                    setZealControl({
                      ...zealControl,
                      subheadline: {
                        ...zealControl.subheadline,
                        [zcLang]: e.target.value,
                      },
                    })
                  }
                  className="p-3 border border-black/25 text-sm"
                />
              </div>
            </div>

            {/* Global Contact & Footprint Settings */}
            <div className="bg-white border border-black/15 p-7 space-y-5">
              <h2 className="text-xl font-extrabold tracking-tight border-b border-black/10 pb-3">
                Global Contact & Regional Metrics
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="flex flex-col gap-1">
                  <label className="text-[11px] font-bold uppercase">Email</label>
                  <input
                    type="email"
                    value={general.email}
                    onChange={(e) =>
                      setGeneral({ ...general, email: e.target.value })
                    }
                    className="h-10 px-3 border border-black/25 text-sm"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-[11px] font-bold uppercase">Phone</label>
                  <input
                    type="text"
                    value={general.phone}
                    onChange={(e) =>
                      setGeneral({ ...general, phone: e.target.value })
                    }
                    className="h-10 px-3 border border-black/25 text-sm"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-[11px] font-bold uppercase">
                    WhatsApp Link
                  </label>
                  <input
                    type="url"
                    value={general.whatsapp}
                    onChange={(e) =>
                      setGeneral({ ...general, whatsapp: e.target.value })
                    }
                    className="h-10 px-3 border border-black/25 text-sm"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[11px] font-bold uppercase">
                  Headquarters Address
                </label>
                <input
                  type="text"
                  value={general.hq_address}
                  onChange={(e) =>
                    setGeneral({ ...general, hq_address: e.target.value })
                  }
                  className="h-10 px-3 border border-black/25 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1">
                  <label className="text-[11px] font-bold uppercase">
                    Active Regional Markets (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={regionsInput}
                    onChange={(e) => setRegionsInput(e.target.value)}
                    className="h-10 px-3 border border-black/25 text-sm"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-[11px] font-bold uppercase">
                    Hero Venues Delivered Stat
                  </label>
                  <input
                    type="text"
                    value={general.stats.venues_delivered}
                    onChange={(e) =>
                      setGeneral({
                        ...general,
                        stats: {
                          ...general.stats,
                          venues_delivered: e.target.value,
                        },
                      })
                    }
                    className="h-10 px-3 border border-black/25 text-sm"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="px-8 py-3.5 bg-black text-white text-xs font-bold uppercase tracking-widest cursor-pointer"
            >
              {saving ? "Saving..." : "Save Settings & Refresh Site"}
            </button>
          </form>
        )}

        {/* ====================================================================
            TAB 3: REGIONAL PARTNERS
            ==================================================================== */}
        {tab === "partners" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <form
              onSubmit={addPartner}
              className="lg:col-span-4 bg-white border border-black/15 p-6 space-y-4 self-start"
            >
              <h2 className="text-lg font-extrabold tracking-tight">
                Add Regional Partner
              </h2>

              <div className="flex flex-col gap-1">
                <label className="text-[11px] font-bold uppercase">
                  Partner Name *
                </label>
                <input
                  type="text"
                  required
                  value={newPartner.name}
                  onChange={(e) =>
                    setNewPartner({ ...newPartner, name: e.target.value })
                  }
                  className="h-10 px-3 border border-black/25 text-sm"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[11px] font-bold uppercase">
                  Country *
                </label>
                <input
                  type="text"
                  required
                  value={newPartner.country}
                  onChange={(e) =>
                    setNewPartner({ ...newPartner, country: e.target.value })
                  }
                  placeholder="Cyprus, Armenia, Georgia, Kazakhstan..."
                  className="h-10 px-3 border border-black/25 text-sm"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[11px] font-bold uppercase">
                  Website URL
                </label>
                <input
                  type="url"
                  value={newPartner.website_url}
                  onChange={(e) =>
                    setNewPartner({ ...newPartner, website_url: e.target.value })
                  }
                  className="h-10 px-3 border border-black/25 text-sm"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[11px] font-bold uppercase">
                  Logo URL or Upload
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newPartner.logo_url}
                    onChange={(e) =>
                      setNewPartner({ ...newPartner, logo_url: e.target.value })
                    }
                    placeholder="/partners/... or upload"
                    className="h-10 px-3 border border-black/25 text-xs flex-1"
                  />
                  <label className="px-3 h-10 bg-black text-white text-xs font-bold inline-flex items-center cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    <input
                      type="file"
                      accept="image/*"
                      className="visually-hidden"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        const url = await uploadFileToBucket(file, "partners");
                        if (url) setNewPartner({ ...newPartner, logo_url: url });
                      }}
                    />
                  </label>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-black text-white text-xs font-bold uppercase tracking-widest cursor-pointer"
              >
                Add Partner
              </button>
            </form>

            <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {partners.map((partner) => (
                <div
                  key={partner.id}
                  className="bg-white border border-black/12 p-5 flex items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-4">
                    <div className="relative w-16 h-12 bg-[#f7f7f6] border border-black/10 shrink-0 flex items-center justify-center">
                      {partner.logo_url ? (
                        <Image
                          src={partner.logo_url}
                          alt={partner.name}
                          fill
                          sizes="64px"
                          className="object-contain p-1.5"
                        />
                      ) : (
                        <span className="text-[10px] font-bold">
                          {partner.name.slice(0, 3)}
                        </span>
                      )}
                    </div>
                    <div>
                      <p className="font-bold text-sm">{partner.name}</p>
                      <p className="text-xs font-mono text-black/55">
                        {partner.country} ·{" "}
                        {partner.is_active ? "Active" : "Hidden"}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => togglePartnerActive(partner)}
                      className="px-2.5 py-1 border border-black/20 text-[11px] font-semibold uppercase cursor-pointer"
                    >
                      {partner.is_active ? "Hide" : "Show"}
                    </button>
                    <button
                      type="button"
                      onClick={() => deletePartner(partner)}
                      className="p-1.5 text-black/45 hover:text-red-600 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ====================================================================
            TAB 4: K-GROUP BRANDS & PDF CATALOGS
            ==================================================================== */}
        {tab === "brands_catalogs" && (
          <div className="space-y-10">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-extrabold tracking-tight">
                  K-Group Brand Copy
                </h2>
                <div className="inline-flex border border-black/20 bg-white">
                  {(["en", "ru", "hy"] as LangTab[]).map((l) => (
                    <button
                      key={l}
                      type="button"
                      onClick={() => setBrandLang(l)}
                      className={`px-3 py-1 text-xs font-bold uppercase cursor-pointer ${
                        brandLang === l ? "bg-black text-white" : "text-black/60"
                      }`}
                    >
                      {l}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                {brands.map((brand, bIdx) => (
                  <div
                    key={brand.id}
                    className="bg-white border border-black/15 p-6 space-y-4"
                  >
                    <h3 className="text-lg font-extrabold">{brand.name}</h3>
                    <div className="flex flex-col gap-1">
                      <label className="text-[10px] font-bold uppercase">
                        Tagline ({brandLang.toUpperCase()})
                      </label>
                      <input
                        type="text"
                        value={brand.tagline_i18n?.[brandLang] || ""}
                        onChange={(e) => {
                          const next = [...brands];
                          next[bIdx] = {
                            ...brand,
                            tagline_i18n: {
                              ...brand.tagline_i18n,
                              [brandLang]: e.target.value,
                            },
                          };
                          setBrands(next);
                        }}
                        className="h-9 px-3 border border-black/20 text-xs"
                      />
                    </div>
                    <div className="flex flex-col gap-1">
                      <label className="text-[10px] font-bold uppercase">
                        Short Description ({brandLang.toUpperCase()})
                      </label>
                      <textarea
                        rows={3}
                        value={brand.description_i18n?.[brandLang] || ""}
                        onChange={(e) => {
                          const next = [...brands];
                          next[bIdx] = {
                            ...brand,
                            description_i18n: {
                              ...brand.description_i18n,
                              [brandLang]: e.target.value,
                            },
                          };
                          setBrands(next);
                        }}
                        className="p-2.5 border border-black/20 text-xs"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => saveBrand(brand)}
                      className="w-full py-2.5 bg-black text-white text-xs font-bold uppercase tracking-widest cursor-pointer"
                    >
                      Save {brand.name}
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* PDF Catalogs */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-6 border-t border-black/12">
              <form
                onSubmit={addCatalog}
                className="lg:col-span-4 bg-white border border-black/15 p-6 space-y-4"
              >
                <h3 className="text-lg font-extrabold">Upload PDF Catalog</h3>
                <select
                  value={newCatalog.brand_slug}
                  onChange={(e) =>
                    setNewCatalog({ ...newCatalog, brand_slug: e.target.value })
                  }
                  className="w-full h-10 px-3 border border-black/25 bg-white text-sm"
                >
                  <option value="k-array">K-array</option>
                  <option value="kgear">KGEAR</option>
                  <option value="kscape">KSCAPE</option>
                </select>
                <input
                  type="text"
                  required
                  placeholder="Catalog Title (EN)"
                  value={newCatalog.title_en}
                  onChange={(e) =>
                    setNewCatalog({ ...newCatalog, title_en: e.target.value })
                  }
                  className="w-full h-10 px-3 border border-black/25 text-sm"
                />
                <input
                  type="text"
                  placeholder="Subtitle (EN)"
                  value={newCatalog.subtitle_en}
                  onChange={(e) =>
                    setNewCatalog({ ...newCatalog, subtitle_en: e.target.value })
                  }
                  className="w-full h-10 px-3 border border-black/25 text-sm"
                />
                <div className="flex gap-2">
                  <input
                    type="text"
                    required
                    placeholder="PDF URL or upload ->"
                    value={newCatalog.file_url}
                    onChange={(e) =>
                      setNewCatalog({ ...newCatalog, file_url: e.target.value })
                    }
                    className="h-10 px-3 border border-black/25 text-xs flex-1"
                  />
                  <label className="px-3 h-10 bg-black text-white text-xs font-bold inline-flex items-center cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    <input
                      type="file"
                      accept="application/pdf"
                      className="visually-hidden"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        const url = await uploadFileToBucket(file, "catalogs");
                        if (url) setNewCatalog({ ...newCatalog, file_url: url });
                      }}
                    />
                  </label>
                </div>
                <button
                  type="submit"
                  className="w-full py-3 bg-black text-white text-xs font-bold uppercase tracking-widest cursor-pointer"
                >
                  Publish Catalog
                </button>
              </form>

              <div className="lg:col-span-8 space-y-3">
                {catalogs.map((cat) => (
                  <div
                    key={cat.id}
                    className="bg-white border border-black/12 p-5 flex items-center justify-between gap-4"
                  >
                    <div>
                      <span className="text-[10px] font-mono uppercase px-2 py-0.5 bg-black text-white">
                        {cat.brand_slug} · {cat.year}
                      </span>
                      <p className="font-bold text-base mt-1.5">
                        {cat.title_i18n.en}
                      </p>
                      <a
                        href={cat.file_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs font-mono text-black/55 underline"
                      >
                        {cat.file_url}
                      </a>
                    </div>
                    <button
                      type="button"
                      onClick={() => deleteCatalog(cat)}
                      className="p-2 text-black/45 hover:text-red-600 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ====================================================================
            TAB 5: LEADS & ZEAL CONTROL WAITLIST INBOX
            ==================================================================== */}
        {tab === "inquiries" && (
          <div className="space-y-4">
            {inquiries.length === 0 ? (
              <div className="bg-white border border-black/12 p-14 text-center text-sm text-black/55">
                No inquiries received yet. Every project request, dealer
                application, and Zeal Control Early Access signup will appear
                here automatically.
              </div>
            ) : (
              inquiries.map((inq) => (
                <div
                  key={inq.id}
                  className="bg-white border border-black/15 p-6 space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2.5 py-1 bg-black text-white text-[10px] font-bold uppercase tracking-widest">
                        {inq.inquiry_type.replace("_", " ")}
                      </span>
                      <span
                        className={`px-2.5 py-1 text-[10px] font-bold uppercase tracking-widest ${
                          inq.status === "new"
                            ? "bg-emerald-600 text-white"
                            : inq.status === "in_progress"
                              ? "bg-amber-300 text-black"
                              : "bg-black/10 text-black/60"
                        }`}
                      >
                        {inq.status}
                      </span>
                      <span className="text-xs font-mono text-black/50">
                        {new Date(inq.created_at).toLocaleString()} ·{" "}
                        {inq.locale.toUpperCase()}
                      </span>
                    </div>

                    <select
                      value={inq.status}
                      onChange={(e) =>
                        updateInquiryStatus(
                          inq,
                          e.target.value as CmsInquiry["status"]
                        )
                      }
                      className="h-8 px-2.5 border border-black/25 bg-white text-xs font-semibold"
                    >
                      <option value="new">NEW</option>
                      <option value="in_progress">IN PROGRESS</option>
                      <option value="closed">CLOSED</option>
                    </select>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                    <div>
                      <p className="font-bold">{inq.full_name}</p>
                      <a
                        href={`mailto:${inq.email}`}
                        className="text-xs underline font-mono"
                      >
                        {inq.email}
                      </a>
                      {inq.phone && (
                        <p className="text-xs text-black/65">{inq.phone}</p>
                      )}
                    </div>
                    <div>
                      {inq.company_or_venue && (
                        <p className="text-xs">
                          <strong>Venue / Company:</strong>{" "}
                          {inq.company_or_venue}
                        </p>
                      )}
                      {inq.country && (
                        <p className="text-xs">
                          <strong>Location:</strong> {inq.country}
                        </p>
                      )}
                    </div>
                    <div>
                      <input
                        type="text"
                        defaultValue={inq.admin_notes}
                        placeholder="Add internal note & click outside..."
                        onBlur={(e) => {
                          if (e.target.value !== inq.admin_notes) {
                            updateInquiryStatus(inq, inq.status, e.target.value);
                          }
                        }}
                        className="w-full h-9 px-3 border border-black/20 text-xs"
                      />
                    </div>
                  </div>

                  <p className="text-sm bg-[#f7f7f6] p-4 border border-black/10 whitespace-pre-line">
                    {inq.message}
                  </p>
                </div>
              ))
            )}
          </div>
        )}

        {/* ====================================================================
            TAB: TEXTS & TRANSLATIONS (EN / RU / HY)
            ==================================================================== */}
        {tab === "translations" && (
          <TranslationsManagerTab
            baseDictionaries={baseDictionaries}
            initialOverrides={initialUiTranslations}
            onSaved={notify}
          />
        )}
      </main>
    </div>
  );
}
