"use client";

import { useEffect, useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import Image from "next/image";
import { ArrowUpRight, Globe } from "lucide-react";
import { Link } from "@/i18n/routing";
import {
  PROJECT_CATEGORIES,
  tText,
  type CmsProject,
  type ProjectCategory,
} from "@/lib/types/cms";

function normalizeCountry(value: string | undefined | null): string {
  return (value ?? "").trim().toLowerCase();
}

export default function ProjectsFilterGrid({
  projects,
  filterCountries,
}: {
  projects: CmsProject[];
  filterCountries?: string[];
}) {
  const locale = useLocale();
  const tCat = useTranslations("Categories");
  const tProj = useTranslations("Projects");
  const tCountries = useTranslations("Countries");

  const [selectedCountry, setSelectedCountry] = useState<string>("all");
  const [selectedCategory, setSelectedCategory] = useState<"all" | ProjectCategory>("all");

  // Use the explicit CMS-configured country filter list; fall back to populated project countries only if unconfigured
  const availableCountries = useMemo(() => {
    if (Array.isArray(filterCountries) && filterCountries.length > 0) {
      const seen = new Set<string>();
      const clean: string[] = [];
      for (const c of filterCountries) {
        const trimmed = c.trim();
        const key = trimmed.toLowerCase();
        if (trimmed && !seen.has(key)) {
          seen.add(key);
          clean.push(trimmed);
        }
      }
      return clean;
    }

    const fromProjects: string[] = [];
    const seen = new Set<string>();
    for (const p of projects) {
      const trimmed = (p.country ?? "").trim();
      const key = trimmed.toLowerCase();
      if (trimmed && !seen.has(key)) {
        seen.add(key);
        fromProjects.push(trimmed);
      }
    }
    return fromProjects;
  }, [filterCountries, projects]);

  // Support shareable ?country=Cyprus links without opting out of static SSG
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const countryParam = params.get("country");
    if (!countryParam) return;
    const match = availableCountries.find(
      (c) => normalizeCountry(c) === normalizeCountry(countryParam)
    );
    if (match) {
      setSelectedCountry(match);
    }
  }, [availableCountries]);

  const formatCountryLabel = (country: string) => {
    const trimmed = country.trim();
    if (!trimmed) return "";
    return tCountries.has(trimmed) ? tCountries(trimmed) : trimmed;
  };

  const countryFilteredProjects = useMemo(() => {
    if (selectedCountry === "all") return projects;
    const target = normalizeCountry(selectedCountry);
    return projects.filter((p) => normalizeCountry(p.country) === target);
  }, [projects, selectedCountry]);

  // Always surface Conference & Private Residences alongside populated categories
  const activeCategories = PROJECT_CATEGORIES.filter(
    (cat) =>
      cat === "conference" ||
      cat === "residential" ||
      projects.some((p) => p.category === cat)
  );

  const filtered =
    selectedCategory === "all"
      ? countryFilteredProjects
      : countryFilteredProjects.filter((p) => p.category === selectedCategory);

  return (
    <div className="space-y-10">
      <search className="space-y-4">
        {availableCountries.length > 0 && (
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-[0.18em] text-black/50 mr-1">
              <Globe className="w-3.5 h-3.5" />
              <span>{tProj("filter_country")}:</span>
            </span>
            <div
              role="group"
              aria-label="Filter projects by country"
              className="flex flex-wrap gap-2"
            >
              <button
                type="button"
                onClick={() => setSelectedCountry("all")}
                aria-pressed={selectedCountry === "all"}
                className={`px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider border transition-all cursor-pointer ${
                  selectedCountry === "all"
                    ? "bg-[#0a0a0a] text-[#e8d3b0] border-[#0a0a0a] shadow-sm"
                    : "bg-[#f7f7f6] text-black/70 border-black/15 hover:border-black hover:text-black"
                }`}
              >
                {tProj("all_countries")} ({projects.length})
              </button>

              {availableCountries.map((country) => {
                const count = projects.filter(
                  (p) => normalizeCountry(p.country) === normalizeCountry(country)
                ).length;
                const active =
                  normalizeCountry(selectedCountry) === normalizeCountry(country);

                return (
                  <button
                    key={country}
                    type="button"
                    onClick={() => setSelectedCountry(country)}
                    aria-pressed={active}
                    className={`px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider border transition-all cursor-pointer ${
                      active
                        ? "bg-[#0a0a0a] text-[#e8d3b0] border-[#0a0a0a] shadow-sm"
                        : "bg-[#f7f7f6] text-black/70 border-black/15 hover:border-black hover:text-black"
                    }`}
                  >
                    {formatCountryLabel(country)} {count > 0 ? `(${count})` : ""}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2.5">
          <span className="text-[11px] font-mono uppercase tracking-[0.18em] text-black/50 mr-1">
            {tProj("filter_space")}:
          </span>
          <div
            role="group"
            aria-label="Filter projects by space category"
            className="flex flex-wrap gap-2"
          >
            <button
              type="button"
              onClick={() => setSelectedCategory("all")}
              aria-pressed={selectedCategory === "all"}
              className={`px-4 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider border transition-all cursor-pointer ${
                selectedCategory === "all"
                  ? "bg-black text-white border-black shadow-md"
                  : "bg-white text-black/65 border-black/15 hover:border-black hover:text-black"
              }`}
            >
              {tCat("all")} ({countryFilteredProjects.length})
            </button>

            {activeCategories.map((cat) => {
              const count = countryFilteredProjects.filter(
                (p) => p.category === cat
              ).length;
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  aria-pressed={active}
                  className={`px-4 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider border transition-all cursor-pointer ${
                    active
                      ? "bg-black text-white border-black shadow-md"
                      : "bg-white text-black/65 border-black/15 hover:border-black hover:text-black"
                  }`}
                >
                  {tCat(cat)} {count > 0 ? `(${count})` : ""}
                </button>
              );
            })}
          </div>
        </div>
      </search>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-black/12 bg-[#f7f7f6] p-12 md:p-16 text-center max-w-3xl mx-auto space-y-5">
          <p className="text-base md:text-lg font-medium text-black/75">
            {tProj("empty_category")}
          </p>
          <Link
            href={`/contact?track=${
              selectedCategory === "residential"
                ? "residential"
                : "conference_venue"
            }`}
            className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg bg-black text-white text-xs font-bold uppercase tracking-widest hover:bg-black/85 transition-colors"
          >
            <span>{tProj("similar_cta_title")}</span>
            <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {filtered.map((project) => {
            const title = tText(project.title_i18n, locale);
            const summary =
              tText(project.summary_i18n, locale) ||
              tText(project.description_i18n, locale);
            const cover = project.images?.[0] || "/K-Array.jpg";

            return (
              <Link
                key={project.id}
                href={`/projects/${project.slug}`}
                className="group rounded-2xl border border-black/12 bg-white hover:border-black/40 hover:shadow-[0_18px_45px_rgba(0,0,0,0.07)] transition-all duration-300 flex flex-col overflow-hidden"
              >
                <div className="relative aspect-[16/11] w-full bg-black/5 overflow-hidden">
                  <Image
                    src={cover}
                    alt={title}
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    className="object-cover group-hover:scale-[1.03] transition-transform duration-700"
                    loading="lazy"
                  />
                  <div className="absolute top-3.5 left-3.5 flex flex-wrap gap-1.5">
                    <span className="px-3 py-1 rounded-full bg-black/85 text-white text-[10px] font-semibold uppercase tracking-widest">
                      {tCat(project.category)}
                    </span>
                    {project.country && (
                      <span className="px-3 py-1 rounded-full bg-white/90 text-black text-[10px] font-semibold uppercase tracking-widest">
                        {project.city
                          ? `${project.city}, ${formatCountryLabel(project.country)}`
                          : formatCountryLabel(project.country)}
                      </span>
                    )}
                  </div>
                </div>

                <div className="p-6 flex flex-col flex-grow justify-between gap-5">
                  <div>
                    <div className="flex items-start justify-between gap-3 mb-2">
                      <h3 className="text-xl font-bold tracking-tight group-hover:underline underline-offset-4">
                        {title}
                      </h3>
                      <ArrowUpRight className="w-4 h-4 shrink-0 text-black/40 group-hover:text-black transition-colors mt-1" />
                    </div>
                    <p className="text-sm text-black/65 line-clamp-2 leading-relaxed">
                      {summary}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-1.5 pt-3.5 border-t border-black/10">
                    {project.brands_used.map((b) => (
                      <span
                        key={b}
                        className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-md bg-black text-white"
                      >
                        {b}
                      </span>
                    ))}
                    {project.models.slice(0, 3).map((m) => (
                      <span
                        key={m}
                        className="text-[10px] font-mono uppercase tracking-wider px-2.5 py-1 rounded-md border border-black/15 text-black/75"
                      >
                        {m}
                      </span>
                    ))}
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
