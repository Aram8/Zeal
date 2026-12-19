"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { Link } from "@/i18n/routing";
import {
  PROJECT_CATEGORIES,
  tText,
  type CmsProject,
  type ProjectCategory,
} from "@/lib/types/cms";

export default function ProjectsFilterGrid({
  projects,
}: {
  projects: CmsProject[];
}) {
  const locale = useLocale();
  const tCat = useTranslations("Categories");
  const tProj = useTranslations("Projects");
  const [selectedCategory, setSelectedCategory] = useState<"all" | ProjectCategory>("all");

  // Always surface Conference & Private Residences alongside populated categories
  const activeCategories = PROJECT_CATEGORIES.filter(
    (cat) =>
      cat === "conference" ||
      cat === "residential" ||
      projects.some((p) => p.category === cat)
  );

  const filtered =
    selectedCategory === "all"
      ? projects
      : projects.filter((p) => p.category === selectedCategory);

  return (
    <div className="space-y-10">
      <search>
        <div
          role="group"
          aria-label="Filter projects by space category"
          className="flex flex-wrap gap-2.5"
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
            {tCat("all")} ({projects.length})
          </button>

          {activeCategories.map((cat) => {
            const count = projects.filter((p) => p.category === cat).length;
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
                          ? `${project.city}, ${project.country}`
                          : project.country}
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
