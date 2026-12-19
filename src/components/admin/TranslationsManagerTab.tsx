"use client";

import { useMemo, useState } from "react";
import { RotateCcw, Search } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type {
  UiTranslationMap,
  UiTranslationsOverrides,
} from "@/lib/repositories/cms";

type BaseDictionaries = {
  en: UiTranslationMap;
  ru: UiTranslationMap;
  hy: UiTranslationMap;
};

export default function TranslationsManagerTab({
  baseDictionaries,
  initialOverrides,
  onSaved,
}: {
  baseDictionaries: BaseDictionaries;
  initialOverrides: UiTranslationsOverrides;
  onSaved: (msg: string) => void;
}) {
  const supabase = createClient();
  const sections = Object.keys(baseDictionaries.en);

  const [activeSection, setActiveSection] = useState<string>(
    sections.includes("Home") ? "Home" : sections[0] || "Home"
  );
  const [search, setSearch] = useState("");
  const [overrides, setOverrides] =
    useState<UiTranslationsOverrides>(initialOverrides);
  const [saving, setSaving] = useState(false);

  const getEffectiveValue = (
    lang: "en" | "ru" | "hy",
    section: string,
    key: string
  ) => {
    const custom = overrides?.[lang]?.[section]?.[key];
    if (typeof custom === "string") return custom;
    return baseDictionaries[lang]?.[section]?.[key] ?? "";
  };

  const setFieldValue = (
    lang: "en" | "ru" | "hy",
    section: string,
    key: string,
    nextVal: string
  ) => {
    setOverrides((prev) => ({
      ...prev,
      [lang]: {
        ...(prev[lang] ?? {}),
        [section]: {
          ...(prev[lang]?.[section] ?? {}),
          [key]: nextVal,
        },
      },
    }));
  };

  const resetFieldToDefault = (section: string, key: string) => {
    setOverrides((prev) => {
      const next: UiTranslationsOverrides = {
        en: { ...(prev.en ?? {}) },
        ru: { ...(prev.ru ?? {}) },
        hy: { ...(prev.hy ?? {}) },
      };
      for (const lang of ["en", "ru", "hy"] as const) {
        if (next[lang]?.[section]) {
          const copySec = { ...next[lang]![section] };
          delete copySec[key];
          next[lang]![section] = copySec;
        }
      }
      return next;
    });
  };

  const visibleEntries = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) {
      const keys = Object.keys(baseDictionaries.en[activeSection] ?? {});
      return keys.map((key) => ({ section: activeSection, key }));
    }

    const matches: { section: string; key: string }[] = [];
    for (const sec of sections) {
      for (const key of Object.keys(baseDictionaries.en[sec] ?? {})) {
        const enVal = (
          overrides.en?.[sec]?.[key] ??
          baseDictionaries.en[sec]?.[key] ??
          ""
        ).toLowerCase();
        const ruVal = (
          overrides.ru?.[sec]?.[key] ??
          baseDictionaries.ru[sec]?.[key] ??
          ""
        ).toLowerCase();
        const hyVal = (
          overrides.hy?.[sec]?.[key] ??
          baseDictionaries.hy[sec]?.[key] ??
          ""
        ).toLowerCase();

        if (
          key.toLowerCase().includes(q) ||
          sec.toLowerCase().includes(q) ||
          enVal.includes(q) ||
          ruVal.includes(q) ||
          hyVal.includes(q)
        ) {
          matches.push({ section: sec, key });
        }
      }
    }
    return matches;
  }, [activeSection, baseDictionaries, overrides, search, sections]);

  const saveAllTranslations = async () => {
    setSaving(true);
    const { error } = await supabase
      .from("web_cms_settings")
      .upsert({ key: "ui_translations", value_json: overrides });

    setSaving(false);
    if (error) {
      alert(error.message);
      return;
    }

    try {
      await fetch("/api/revalidate", { method: "POST" });
    } catch {
      // Non-blocking
    }
    onSaved("Site texts & EN/RU/HY translations published live.");
  };

  return (
    <div className="space-y-6">
      {/* Top Sticky Action Bar */}
      <div className="bg-white border border-black/15 rounded-xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-lg font-extrabold tracking-tight">
            Site Texts & Trilingual Copy (`EN` / `RU` / `HY`)
          </h2>
          <p className="text-xs text-black/60">
            Edit any page headline, button, or translation below and click Save
            to update the live site immediately.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-black/40 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search any text across site..."
              className="h-10 pl-9 pr-3.5 rounded-lg border border-black/20 text-xs w-64 bg-[#f7f7f6] focus:bg-white"
            />
          </div>

          <button
            type="button"
            onClick={saveAllTranslations}
            disabled={saving}
            className="h-10 px-6 rounded-lg bg-black text-white text-xs font-bold uppercase tracking-widest hover:bg-black/85 disabled:opacity-50 cursor-pointer"
          >
            {saving ? "Publishing..." : "Save Texts & Publish"}
          </button>
        </div>
      </div>

      {/* Section Filter Pills */}
      {!search.trim() && (
        <div className="flex flex-wrap gap-2">
          {sections.map((sec) => {
            const active = sec === activeSection;
            return (
              <button
                key={sec}
                type="button"
                onClick={() => setActiveSection(sec)}
                className={`px-3.5 py-2 rounded-lg text-xs font-bold uppercase tracking-wider border cursor-pointer transition-colors ${
                  active
                    ? "bg-black text-white border-black"
                    : "bg-white text-black/65 border-black/15 hover:text-black"
                }`}
              >
                {sec}
              </button>
            );
          })}
        </div>
      )}

      {/* Side-by-Side EN / RU / HY Rows */}
      <div className="space-y-4">
        {visibleEntries.map(({ section, key }) => {
          const enText = getEffectiveValue("en", section, key);
          const ruText = getEffectiveValue("ru", section, key);
          const hyText = getEffectiveValue("hy", section, key);
          const isLong = enText.length > 85 || ruText.length > 85;
          const isCustomized =
            overrides.en?.[section]?.[key] !== undefined ||
            overrides.ru?.[section]?.[key] !== undefined ||
            overrides.hy?.[section]?.[key] !== undefined;

          return (
            <div
              key={`${section}.${key}`}
              className="bg-white border border-black/12 rounded-xl p-5 space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-black/6 text-black/75">
                    {section}.{key}
                  </span>
                  {isCustomized && (
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-emerald-600 text-white">
                      Edited
                    </span>
                  )}
                </div>

                {isCustomized && (
                  <button
                    type="button"
                    onClick={() => resetFieldToDefault(section, key)}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-black/55 hover:text-black cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Reset default</span>
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                {(["en", "ru", "hy"] as const).map((lang) => {
                  const val =
                    lang === "en" ? enText : lang === "ru" ? ruText : hyText;
                  return (
                    <div key={lang} className="flex flex-col gap-1">
                      <label className="text-[10px] font-mono font-bold uppercase tracking-widest text-black/50">
                        {lang === "en"
                          ? "EN · English"
                          : lang === "ru"
                            ? "RU · Русский"
                            : "HY · Հայերեն"}
                      </label>
                      {isLong ? (
                        <textarea
                          rows={3}
                          value={val}
                          onChange={(e) =>
                            setFieldValue(lang, section, key, e.target.value)
                          }
                          className="p-2.5 rounded-lg border border-black/20 text-xs leading-relaxed bg-[#f7f7f6]/50 focus:bg-white"
                        />
                      ) : (
                        <input
                          type="text"
                          value={val}
                          onChange={(e) =>
                            setFieldValue(lang, section, key, e.target.value)
                          }
                          className="h-9 px-3 rounded-lg border border-black/20 text-xs bg-[#f7f7f6]/50 focus:bg-white"
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
