import { getTranslations, setRequestLocale } from "next-intl/server";
import Image from "next/image";
import { ArrowUpRight, BookOpen } from "lucide-react";
import { Link } from "@/i18n/routing";
import HarmonicWaveCanvas from "@/components/motion/HarmonicWaveCanvas";
import {
  AcousticDivider,
  FadeIn,
  LineArrayBars,
} from "@/components/motion/AcousticPrimitives";
import InteractiveSpaceSelector from "@/components/sections/InteractiveSpaceSelector";
import ZealControlArchitectureCard from "@/components/sections/ZealControlArchitectureCard";
import {
  getActivePartners,
  getBrands,
  getPublishedProjects,
  getSiteSettings,
} from "@/lib/repositories/cms";
import { tText } from "@/lib/types/cms";

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const [tHome, tCommon, tCat, projects, brands, partners, { general, zealControl }] =
    await Promise.all([
      getTranslations("Home"),
      getTranslations("Common"),
      getTranslations("Categories"),
      getPublishedProjects(),
      getBrands(),
      getActivePartners(),
      getSiteSettings(),
    ]);

  const featuredProjects = [
    ...projects.filter((p) => p.featured),
    ...projects.filter((p) => !p.featured),
  ].slice(0, 6);

  return (
    <div className="bg-white text-[#0a0a0a]">
      {/* 1. Sculpted Architectural Hero */}
      <section className="relative min-h-[calc(94svh-4.5rem)] flex flex-col justify-between px-6 md:px-10 py-10 md:py-14 overflow-hidden">
        <div className="absolute inset-4 md:inset-8 rounded-2xl border border-black/12 overflow-hidden pointer-events-none shadow-[0_12px_40px_rgba(0,0,0,0.04)]">
          <Image
            src="/hero-bg.jpg"
            alt=""
            fill
            priority
            sizes="100vw"
            className="object-cover object-right"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-white/95 via-white/75 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 h-[52%]">
            <HarmonicWaveCanvas variant="light" lineCount={5} />
          </div>
        </div>

        <div className="max-w-7xl w-full mx-auto relative z-10 pt-10 md:pt-20 px-4 md:px-8">
          <FadeIn className="max-w-2xl space-y-6">
            <p className="text-xs font-mono uppercase tracking-[0.22em] text-black/55">
              {tHome("eyebrow")}
            </p>
            <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight leading-[1.03]">
              {tHome("title")}
            </h1>
            <p className="text-base sm:text-lg md:text-xl text-black/70 leading-relaxed max-w-xl">
              {tHome("subtitle")}
            </p>

            <div className="pt-2">
              <Link
                href="/contact"
                className="inline-flex items-center gap-2.5 px-8 py-4 rounded-xl bg-[#0a0a0a] text-white text-xs font-bold uppercase tracking-widest shadow-lg hover:bg-black/85 transition-all"
              >
                <span>{tHome("cta_primary")}</span>
                <ArrowUpRight className="w-4 h-4" />
              </Link>
            </div>
          </FadeIn>
        </div>

        <div className="max-w-7xl w-full mx-auto relative z-10 pt-12 px-4 md:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-3xl">
            <div className="rounded-xl bg-white/85 backdrop-blur-xs border border-black/10 px-5 py-4">
              <p className="text-2xl md:text-3xl font-extrabold tracking-tight">
                {general.stats.venues_delivered}
              </p>
              <p className="text-[11px] font-mono uppercase tracking-widest text-black/55 mt-0.5">
                {tHome("stat_venues")}
              </p>
            </div>
            <div className="rounded-xl bg-white/85 backdrop-blur-xs border border-black/10 px-5 py-4">
              <p className="text-2xl md:text-3xl font-extrabold tracking-tight">
                {general.stats.countries}
              </p>
              <p className="text-[11px] font-mono uppercase tracking-widest text-black/55 mt-0.5">
                {tHome("stat_regions")}
              </p>
            </div>
            <div className="rounded-xl bg-white/85 backdrop-blur-xs border border-black/10 px-5 py-4">
              <p className="text-2xl md:text-3xl font-extrabold tracking-tight">
                K-Group
              </p>
              <p className="text-[11px] font-mono uppercase tracking-widest text-black/55 mt-0.5">
                K-array · KGEAR · KSCAPE
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Solutions by Space */}
      <section className="py-24 px-6 md:px-10 bg-gradient-to-b from-[#f7f7f6] to-white border-t border-black/10">
        <div className="max-w-7xl mx-auto space-y-12">
          <FadeIn className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-2xl space-y-3">
              <p className="text-xs font-mono uppercase tracking-[0.22em] text-black/50">
                {tHome("evolution_eyebrow")}
              </p>
              <h2 className="text-3xl md:text-5xl font-extrabold tracking-tight">
                {tHome("evolution_title")}
              </h2>
            </div>
            <p className="text-black/65 text-sm md:text-base max-w-md leading-relaxed">
              {tHome("evolution_desc")}
            </p>
          </FadeIn>

          <InteractiveSpaceSelector />
        </div>
      </section>

      {/* 3. Exclusive K-Group Trio + Accented Product Catalogs Callout */}
      <section className="py-16 md:py-20 px-6 md:px-10 bg-white">
        <div className="max-w-7xl mx-auto space-y-10">
          <FadeIn className="space-y-2">
            <p className="text-xs font-mono uppercase tracking-[0.22em] text-black/50">
              {tHome("kgroup_eyebrow")}
            </p>
            <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight">
              {tHome("kgroup_title")}
            </h2>
          </FadeIn>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {brands.map((brand) => {
              const isWarm = brand.accent_mode === "warm-light";

              return (
                <Link
                  key={brand.slug}
                  href={`/brands/${brand.slug}`}
                  className="group relative rounded-2xl border border-black/12 bg-[#f7f7f6] p-9 md:p-11 flex flex-col justify-between min-h-[370px] transition-all duration-500 hover:bg-[#0a0a0a] hover:text-white hover:border-black hover:shadow-2xl overflow-hidden"
                >
                  {isWarm && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-[#e8d3b0] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                    />
                  )}

                  <div>
                    <div className="flex items-center justify-between mb-9">
                      <div className="w-18 h-18 rounded-xl border border-black/10 group-hover:border-white/20 bg-white overflow-hidden flex items-center justify-center shadow-xs">
                        <Image
                          src={brand.logo_url}
                          alt={brand.name}
                          width={140}
                          height={140}
                          className="w-full h-full object-cover"
                          loading="lazy"
                        />
                      </div>
                      <LineArrayBars warm={isWarm} />
                    </div>

                    <h3 className="text-3xl font-extrabold tracking-tight mb-3">
                      {brand.name}
                    </h3>
                    <p className="text-black/65 group-hover:text-white/75 text-sm leading-relaxed">
                      {tText(brand.description_i18n, locale)}
                    </p>
                  </div>

                  <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest pt-8 opacity-70 group-hover:opacity-100">
                    <span>{tCommon("learn_more")}</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </div>
                </Link>
              );
            })}
          </div>

          {/* Accented Product Catalogs Banner */}
          <div className="rounded-2xl border-2 border-[#0a0a0a] bg-[#0a0a0a] text-white p-7 md:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative overflow-hidden">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-[#e8d3b0] to-transparent"
            />
            <div className="space-y-2 max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#e8d3b0]/15 border border-[#e8d3b0]/40 text-[#e8d3b0] text-[11px] font-mono uppercase tracking-widest">
                <BookOpen className="w-3.5 h-3.5" />
                <span>{tHome("catalogs_badge")}</span>
              </div>
              <h3 className="text-2xl md:text-3xl font-extrabold tracking-tight">
                {tHome("catalogs_banner_title")}
              </h3>
              <p className="text-sm text-white/70">
                {tHome("catalogs_banner_desc")}
              </p>
            </div>

            <Link
              href="/catalogs"
              className="inline-flex items-center gap-2.5 px-7 py-4 rounded-xl bg-[#e8d3b0] text-[#0a0a0a] text-xs font-extrabold uppercase tracking-widest hover:bg-white transition-colors shrink-0 self-start lg:self-center shadow-lg"
            >
              <BookOpen className="w-4 h-4" />
              <span>{tHome("catalogs_banner_cta")}</span>
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* 4. Selected Portfolio */}
      <section className="py-24 px-6 md:px-10 bg-white border-t border-black/10">
        <div className="max-w-7xl mx-auto space-y-12">
          <FadeIn className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
            <div>
              <p className="text-xs font-mono uppercase tracking-[0.22em] text-black/50 mb-2">
                {tHome("projects_eyebrow")}
              </p>
              <h2 className="text-3xl md:text-5xl font-extrabold tracking-tight">
                {tHome("projects_title")}
              </h2>
            </div>
            <Link
              href="/projects"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-full border border-black/20 hover:border-black hover:bg-black hover:text-white text-xs font-bold uppercase tracking-widest transition-colors self-start sm:self-end"
            >
              <span>{tCommon("view_all_projects")}</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </FadeIn>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {featuredProjects.map((project) => {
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
                  <div className="relative aspect-[16/11] bg-black/5 overflow-hidden">
                    <Image
                      src={cover}
                      alt={title}
                      fill
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                      className="object-cover group-hover:scale-[1.03] transition-transform duration-700"
                      loading="lazy"
                    />
                    <span className="absolute top-3.5 left-3.5 px-3 py-1 rounded-full bg-black/85 text-white text-[10px] font-semibold uppercase tracking-widest">
                      {tCat(project.category)}
                    </span>
                  </div>
                  <div className="p-6 flex flex-col flex-grow justify-between gap-4">
                    <div>
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <h3 className="text-xl font-bold tracking-tight group-hover:underline underline-offset-4">
                          {title}
                        </h3>
                        <ArrowUpRight className="w-4 h-4 text-black/35 group-hover:text-black shrink-0 mt-1" />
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
                          className="text-[10px] font-mono px-2.5 py-1 rounded-md border border-black/15 text-black/75"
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
        </div>
      </section>

      <AcousticDivider className="max-w-7xl mx-auto px-6 md:px-10" />

      {/* 5. Regional Partner Showcase */}
      <section className="py-20 px-6 md:px-10 bg-white">
        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row lg:items-center justify-between gap-10">
          <div className="max-w-md space-y-3">
            <p className="text-xs font-mono uppercase tracking-[0.22em] text-black/50">
              {tHome("partners_eyebrow")}
            </p>
            <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight">
              {tHome("partners_title")}
            </h2>
            <Link
              href="/partners"
              className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest pt-1 underline underline-offset-4"
            >
              <span>{tHome("partners_cta")}</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            {partners.map((partner) => (
              <a
                key={partner.id}
                href={partner.website_url || "/partners"}
                target={partner.website_url ? "_blank" : undefined}
                rel={partner.website_url ? "noopener noreferrer" : undefined}
                className="relative w-36 h-20 rounded-xl border border-black/12 bg-[#f7f7f6] hover:border-black hover:bg-white hover:shadow-md transition-all flex items-center justify-center p-4"
              >
                {partner.logo_url ? (
                  <Image
                    src={partner.logo_url}
                    alt={partner.name}
                    fill
                    sizes="144px"
                    className="object-contain p-3.5"
                    loading="lazy"
                  />
                ) : (
                  <span className="text-xs font-bold uppercase">
                    {partner.name}
                  </span>
                )}
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* 6. End of Page: Zeal Control Partner Perk Section */}
      <section className="pb-24 pt-6 px-6 md:px-10 bg-white">
        <div className="max-w-7xl mx-auto rounded-3xl bg-[#0a0a0a] text-white p-8 md:p-14 lg:p-16 relative overflow-hidden">
          <div className="absolute inset-x-0 top-0 h-56 opacity-55 pointer-events-none">
            <HarmonicWaveCanvas variant="warm-dark" lineCount={5} />
          </div>

          <div className="relative z-10 space-y-10">
            <FadeIn className="flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div className="max-w-2xl space-y-3">
                <span className="inline-block px-3 py-1 rounded-full border border-[#e8d3b0]/40 bg-[#e8d3b0]/10 text-[#e8d3b0] text-[11px] font-mono uppercase tracking-widest">
                  {tHome("zc_eyebrow")}
                </span>
                <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
                  {tText(zealControl.headline, locale)}
                </h2>
                <p className="text-sm md:text-base text-white/70">
                  {tText(zealControl.subheadline, locale)}
                </p>
              </div>

              <Link
                href="/zeal-control"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-white text-black text-xs font-bold uppercase tracking-widest hover:bg-white/90 transition-colors self-start md:self-end shrink-0"
              >
                <span>{tHome("zc_cta")}</span>
                <ArrowUpRight className="w-4 h-4" />
              </Link>
            </FadeIn>

            <ZealControlArchitectureCard />
          </div>
        </div>
      </section>
    </div>
  );
}
