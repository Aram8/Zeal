"use client";

import { useLocale } from "next-intl";
import { locales, usePathname, useRouter, type Locale } from "@/i18n/routing";

export default function LanguageSwitcher({
  dark = false,
}: {
  dark?: boolean;
}) {
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();

  const changeLanguage = (nextLocale: Locale) => {
    router.replace(pathname, { locale: nextLocale });
  };

  return (
    <div
      role="group"
      aria-label="Language"
      className={`inline-flex items-center rounded-full border p-0.5 text-xs tracking-wider ${
        dark
          ? "border-white/15 bg-white/5 text-white"
          : "border-black/10 bg-black/[0.03] text-black"
      }`}
    >
      {locales.map((l) => {
        const isActive = locale === l;
        return (
          <button
            key={l}
            type="button"
            onClick={() => changeLanguage(l)}
            aria-pressed={isActive}
            className={`px-2.5 py-1 rounded-full uppercase font-semibold transition-all cursor-pointer ${
              isActive
                ? dark
                  ? "bg-white text-black"
                  : "bg-black text-white"
                : dark
                  ? "text-white/60 hover:text-white"
                  : "text-black/50 hover:text-black"
            }`}
          >
            {l}
          </button>
        );
      })}
    </div>
  );
}
