import { unstable_cache } from "next/cache";
import { createPublicClient } from "@/lib/supabase/public";
import { createClient as createServerClient } from "@/lib/supabase/server";
import type {
  CmsBrand,
  CmsCatalog,
  CmsInquiry,
  CmsPartner,
  CmsProject,
  GeneralSettings,
  ZealControlSettings,
} from "@/lib/types/cms";

const DEFAULT_GENERAL_SETTINGS: GeneralSettings = {
  email: "zeal@zealav.com",
  phone: "+357 99 499728",
  whatsapp: "https://wa.me/35799499728",
  hq_address:
    "Limassol Centre Block B, Office 405, 2 Riga Fereou Street, Limassol 3095, Cyprus",
  regions: ["Cyprus", "Armenia", "Georgia", "Kazakhstan", "Uzbekistan"],
  project_countries: ["Armenia", "Cyprus"],
  stats: {
    venues_delivered: "25+",
    countries: "5+",
    brands_k_group: "3",
  },
};

const DEFAULT_ZEAL_CONTROL_SETTINGS: ZealControlSettings = {
  status: "upcoming",
  version_label: "Early Access 2026",
  portal_url: "",
  headline: {
    en: "Every Console. Every Matrix. One App.",
    ru: "Все консоли. Все матрицы. Одно приложение.",
    hy: "Բոլոր կոնսոլները և մատրիցաները՝ մեկ հավելվածում։",
  },
  subheadline: {
    en: "Unified multi-brand audio control with rapid room setup and built-in remote engineering help.",
    ru: "Единое управление мультибрендовым звуком, быстрая настройка сцен и встроенная удаленная помощь.",
    hy: "Բազմաբրենդ ձայնային կառավարում, արագ կարգավորում և ներկառուցված հեռավար աջակցություն։",
  },
  highlights: [
    "Multi-brand consoles & matrices in one app",
    "1-tap room scenes",
    "Built-in live Remote Help",
  ],
};

// Fast in-memory TTL cache so `next dev` navigations take <1ms instead of
// hitting remote Supabase on every click, cleared immediately on /api/revalidate.
type MemEntry<T> = { value: T; expiresAt: number };
const globalStore = globalThis as unknown as {
  __zealCmsCache?: Map<string, MemEntry<unknown>>;
  __zealCmsInflight?: Map<string, Promise<unknown>>;
};

function getMemMap() {
  if (!globalStore.__zealCmsCache) globalStore.__zealCmsCache = new Map();
  return globalStore.__zealCmsCache;
}

function getInflightMap() {
  if (!globalStore.__zealCmsInflight) globalStore.__zealCmsInflight = new Map();
  return globalStore.__zealCmsInflight;
}

export function clearMemoryCmsCache() {
  getMemMap().clear();
  getInflightMap().clear();
}

async function withFastCache<T>(
  key: string,
  fetcher: () => Promise<T>,
  ttlMs = 120_000
): Promise<T> {
  const mem = getMemMap();
  const hit = mem.get(key) as MemEntry<T> | undefined;
  if (hit && hit.expiresAt > Date.now()) {
    return hit.value;
  }

  const inflight = getInflightMap();
  const pending = inflight.get(key) as Promise<T> | undefined;
  if (pending) return pending;

  const promise = fetcher()
    .then((val) => {
      mem.set(key, { value: val, expiresAt: Date.now() + ttlMs });
      inflight.delete(key);
      return val;
    })
    .catch((err) => {
      inflight.delete(key);
      throw err;
    });

  inflight.set(key, promise);
  return promise;
}

const fetchProjectsIsr = unstable_cache(
  async (): Promise<CmsProject[]> => {
    const supabase = createPublicClient();
    const { data, error } = await supabase
      .from("web_cms_projects")
      .select("*")
      .eq("status", "published")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false });

    if (error) throw new Error(error.message);
    return (data ?? []) as CmsProject[];
  },
  ["cms-published-projects-v2"],
  { tags: ["cms-projects"], revalidate: 600 }
);

const fetchBrandsIsr = unstable_cache(
  async (): Promise<CmsBrand[]> => {
    const supabase = createPublicClient();
    const { data, error } = await supabase
      .from("web_cms_brands")
      .select("*")
      .order("sort_order", { ascending: true });

    if (error) throw new Error(error.message);
    return (data ?? []) as CmsBrand[];
  },
  ["cms-brands-list-v2"],
  { tags: ["cms-brands"], revalidate: 600 }
);

const fetchPartnersIsr = unstable_cache(
  async (): Promise<CmsPartner[]> => {
    const supabase = createPublicClient();
    const { data, error } = await supabase
      .from("web_cms_partners")
      .select("*")
      .eq("is_active", true)
      .order("country", { ascending: true })
      .order("sort_order", { ascending: true });

    if (error) throw new Error(error.message);
    return (data ?? []) as CmsPartner[];
  },
  ["cms-active-partners-v2"],
  { tags: ["cms-partners"], revalidate: 600 }
);

const fetchCatalogsIsr = unstable_cache(
  async (): Promise<CmsCatalog[]> => {
    const supabase = createPublicClient();
    const { data, error } = await supabase
      .from("web_cms_catalogs")
      .select("*")
      .eq("is_active", true)
      .order("sort_order", { ascending: true });

    if (error) throw new Error(error.message);
    return (data ?? []) as CmsCatalog[];
  },
  ["cms-active-catalogs-v2"],
  { tags: ["cms-catalogs"], revalidate: 600 }
);

export type UiTranslationMap = Record<string, Record<string, string>>;
export type UiTranslationsOverrides = {
  en?: UiTranslationMap;
  ru?: UiTranslationMap;
  hy?: UiTranslationMap;
};

const fetchSettingsIsr = unstable_cache(
  async (): Promise<{
    general: GeneralSettings;
    zealControl: ZealControlSettings;
    uiTranslations: UiTranslationsOverrides;
  }> => {
    const supabase = createPublicClient();
    const { data } = await supabase
      .from("web_cms_settings")
      .select("key, value_json")
      .in("key", ["general", "zeal_control", "ui_translations"]);

    let general = DEFAULT_GENERAL_SETTINGS;
    let zealControl = DEFAULT_ZEAL_CONTROL_SETTINGS;
    let uiTranslations: UiTranslationsOverrides = {};

    for (const row of data ?? []) {
      if (row.key === "general" && row.value_json) {
        general = {
          ...DEFAULT_GENERAL_SETTINGS,
          ...(row.value_json as Partial<GeneralSettings>),
        };
      }
      if (row.key === "zeal_control" && row.value_json) {
        zealControl = {
          ...DEFAULT_ZEAL_CONTROL_SETTINGS,
          ...(row.value_json as Partial<ZealControlSettings>),
        };
      }
      if (row.key === "ui_translations" && row.value_json) {
        uiTranslations = row.value_json as UiTranslationsOverrides;
      }
    }

    return { general, zealControl, uiTranslations };
  },
  ["cms-site-settings-v3"],
  { tags: ["cms-settings"], revalidate: 600 }
);

export async function getPublishedProjects(): Promise<CmsProject[]> {
  return withFastCache("projects", fetchProjectsIsr);
}

export async function getProjectBySlug(
  slug: string
): Promise<CmsProject | null> {
  const all = await getPublishedProjects();
  return all.find((p) => p.slug === slug) ?? null;
}

export async function getBrands(): Promise<CmsBrand[]> {
  return withFastCache("brands", fetchBrandsIsr);
}

export async function getBrandBySlug(slug: string): Promise<CmsBrand | null> {
  const all = await getBrands();
  return all.find((b) => b.slug === slug) ?? null;
}

export async function getActivePartners(): Promise<CmsPartner[]> {
  return withFastCache("partners", fetchPartnersIsr);
}

export async function getActiveCatalogs(): Promise<CmsCatalog[]> {
  return withFastCache("catalogs", fetchCatalogsIsr);
}

export async function getSiteSettings() {
  return withFastCache("settings", fetchSettingsIsr);
}

// ============================================================================
// Admin Authenticated Server Helpers (Bypass cache, enforce RBAC)
// ============================================================================

export type CmsAdminMember = {
  user_id: string;
  email: string;
  role: string;
  must_change_password: boolean;
  created_at?: string;
};

export async function getAuthenticatedAdmin(): Promise<CmsAdminMember | null> {
  const supabase = await createServerClient();
  const { data: claimsData } = await supabase.auth.getClaims();
  const userId = claimsData?.claims?.sub;
  if (!userId) return null;

  const { data: adminRow } = await supabase
    .from("web_cms_admins")
    .select("user_id, email, role, must_change_password")
    .eq("user_id", userId)
    .maybeSingle();

  if (!adminRow) return null;
  return adminRow as CmsAdminMember;
}

export async function getAdminTeamMembers(): Promise<CmsAdminMember[]> {
  const supabase = await createServerClient();
  const { data } = await supabase.rpc("web_cms_list_admins");
  return (data ?? []) as CmsAdminMember[];
}

export async function getAdminAllProjects(): Promise<CmsProject[]> {
  const supabase = await createServerClient();
  const { data } = await supabase
    .from("web_cms_projects")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });
  return (data ?? []) as CmsProject[];
}

export async function getAdminAllPartners(): Promise<CmsPartner[]> {
  const supabase = await createServerClient();
  const { data } = await supabase
    .from("web_cms_partners")
    .select("*")
    .order("country", { ascending: true })
    .order("sort_order", { ascending: true });
  return (data ?? []) as CmsPartner[];
}

export async function getAdminAllCatalogs(): Promise<CmsCatalog[]> {
  const supabase = await createServerClient();
  const { data } = await supabase
    .from("web_cms_catalogs")
    .select("*")
    .order("sort_order", { ascending: true });
  return (data ?? []) as CmsCatalog[];
}

export async function getAdminAllBrands(): Promise<CmsBrand[]> {
  const supabase = await createServerClient();
  const { data } = await supabase
    .from("web_cms_brands")
    .select("*")
    .order("sort_order", { ascending: true });
  return (data ?? []) as CmsBrand[];
}

export async function getAdminInquiries(): Promise<CmsInquiry[]> {
  const supabase = await createServerClient();
  const { data } = await supabase
    .from("web_cms_inquiries")
    .select("*")
    .order("created_at", { ascending: false });
  return (data ?? []) as CmsInquiry[];
}
