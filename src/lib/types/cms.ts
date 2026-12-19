import type { Locale } from "@/i18n/routing";

export type LocalizedString = {
  en?: string;
  ru?: string;
  hy?: string;
  [key: string]: string | undefined;
};

export type LocalizedStringArray = {
  en?: string[];
  ru?: string[];
  hy?: string[];
  [key: string]: string[] | undefined;
};

export type ProjectCategory =
  | "conference"
  | "restaurant"
  | "cafe"
  | "hotel"
  | "store"
  | "club"
  | "residential"
  | "gallery";

export const PROJECT_CATEGORIES: ProjectCategory[] = [
  "conference",
  "restaurant",
  "cafe",
  "hotel",
  "store",
  "club",
  "residential",
  "gallery",
];

export type PartnerLink = {
  name: string;
  url: string;
};

export type CmsProject = {
  id: string;
  slug: string;
  category: ProjectCategory;
  country: string;
  city: string;
  year: number | null;
  status: "published" | "draft";
  featured: boolean;
  sort_order: number;
  title_i18n: LocalizedString;
  summary_i18n: LocalizedString;
  description_i18n: LocalizedString;
  brands_used: string[];
  models: string[];
  system_capabilities: string[];
  images: string[];
  partner_links: PartnerLink[];
  created_at: string;
  updated_at: string;
};

export type BrandProductFamily = {
  name: string;
  category: string;
  summary: LocalizedString;
};

export type CmsBrand = {
  id: string;
  slug: string;
  name: string;
  logo_url: string;
  hero_image_url: string;
  external_url: string;
  catalog_url: string;
  accent_mode: "monochrome" | "warm-light";
  sort_order: number;
  tagline_i18n: LocalizedString;
  description_i18n: LocalizedString;
  long_description_i18n: LocalizedString;
  features_i18n: LocalizedStringArray;
  product_families: BrandProductFamily[];
  ideal_spaces: ProjectCategory[];
  updated_at: string;
};

export type CmsPartner = {
  id: string;
  name: string;
  country: string;
  logo_url: string;
  website_url: string;
  partner_type: "integrator" | "dealer" | "hospitality_group";
  is_active: boolean;
  sort_order: number;
  created_at: string;
};

export type CmsCatalog = {
  id: string;
  brand_slug: string;
  title_i18n: LocalizedString;
  subtitle_i18n: LocalizedString;
  file_url: string;
  year: string;
  is_active: boolean;
  sort_order: number;
  created_at: string;
};

export type GeneralSettings = {
  email: string;
  phone: string;
  whatsapp: string;
  hq_address: string;
  regions: string[];
  project_countries?: string[];
  stats: {
    venues_delivered: string;
    countries: string;
    brands_k_group: string;
  };
};

export type ZealControlSettings = {
  status: "upcoming" | "beta" | "live";
  version_label: string;
  portal_url: string;
  headline: LocalizedString;
  subheadline: LocalizedString;
  highlights: string[];
};

export type InquiryType =
  | "conference_venue"
  | "residential"
  | "hospitality_venue"
  | "dealer_partner"
  | "zeal_control"
  | "architect";

export type CmsInquiry = {
  id: string;
  inquiry_type: InquiryType;
  full_name: string;
  email: string;
  phone: string;
  company_or_venue: string;
  country: string;
  space_type: string;
  message: string;
  locale: string;
  status: "new" | "in_progress" | "closed";
  admin_notes: string;
  created_at: string;
};

/**
 * Picks the localized string for `locale` with graceful fallback to English
 * (and then any non-empty available language).
 */
export function tText(
  field: LocalizedString | null | undefined,
  locale: Locale | string
): string {
  if (!field) return "";
  const direct = field[locale]?.trim();
  if (direct) return direct;
  const en = field.en?.trim();
  if (en) return en;
  const ru = field.ru?.trim();
  if (ru) return ru;
  const hy = field.hy?.trim();
  if (hy) return hy;
  return "";
}

export function tList(
  field: LocalizedStringArray | null | undefined,
  locale: Locale | string
): string[] {
  if (!field) return [];
  const direct = field[locale];
  if (Array.isArray(direct) && direct.length > 0) return direct;
  if (Array.isArray(field.en) && field.en.length > 0) return field.en;
  return [];
}

/**
 * Allows only safe http/https external URLs to prevent javascript:/data: XSS.
 */
export function safeExternalUrl(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}
