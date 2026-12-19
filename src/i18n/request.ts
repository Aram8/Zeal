import { getRequestConfig } from "next-intl/server";
import { routing, type Locale } from "./routing";
import {
  getSiteSettings,
  type UiTranslationMap,
} from "@/lib/repositories/cms";

function mergeMessages(
  base: UiTranslationMap,
  override?: UiTranslationMap
): UiTranslationMap {
  if (!override) return base;
  const merged: UiTranslationMap = { ...base };

  for (const [namespace, entries] of Object.entries(override)) {
    if (!entries || typeof entries !== "object") continue;
    merged[namespace] = { ...(merged[namespace] ?? {}) };
    for (const [key, val] of Object.entries(entries)) {
      if (typeof val === "string" && val.trim().length > 0) {
        merged[namespace][key] = val;
      }
    }
  }
  return merged;
}

export default getRequestConfig(async ({ requestLocale }) => {
  let locale = (await requestLocale) as Locale | undefined;

  if (!locale || !routing.locales.includes(locale)) {
    locale = routing.defaultLocale;
  }

  const [baseModule, { uiTranslations }] = await Promise.all([
    import(`../../messages/${locale}.json`),
    getSiteSettings(),
  ]);

  const baseMessages = baseModule.default as UiTranslationMap;
  const messages = mergeMessages(baseMessages, uiTranslations?.[locale]);

  return {
    locale,
    messages,
  };
});
