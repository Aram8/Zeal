import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import Image from "next/image";
import {
  ArrowUpRight,
  Home,
  Layers,
  Mic2,
  Sliders,
  Sparkles,
} from "lucide-react";
import { Link } from "@/i18n/routing";
import HarmonicWaveCanvas from "@/components/motion/HarmonicWaveCanvas";
import { AcousticDivider, FadeIn } from "@/components/motion/AcousticPrimitives";
import { getPublishedProjects } from "@/lib/repositories/cms";
import { tText } from "@/lib/types/cms";

export const metadata: Metadata = {
  title: "Turnkey Venue, Residential & Conference Solutions",
};

export default async function SolutionsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const [t, tCommon, projects] = await Promise.all([
    getTranslations("Solutions"),
    getTranslations("Common"),
    getPublishedProjects(),
  ]);

  const hospitalityProjects = projects
    .filter((p) => p.category === "restaurant" || p.category === "cafe")
    .slice(0, 3);

  const retailProjects = projects
    .filter((p) => p.category === "store" || p.category === "gallery")
    .slice(0, 2);

  return (
    <div className="bg-white text-[#0a0a0a]">
      {/* Page Hero */}
      <section className="relative py-20 md:py-28 px-6 md:px-10 border-b border-black/10 overflow-hidden bg-architectural-grid">
        <div className="absolute inset-x-0 bottom-0 h-44 pointer-events-none">
          <HarmonicWaveCanvas variant="light" lineCount={5} />
        </div>
        <div className="max-w-7xl mx-auto relative z-10">
          <FadeIn className="max-w-3xl space-y-5">
            <p className="text-xs font-mono uppercase tracking-[0.22em] text-black/55">
              {t("eyebrow")}
            </p>
            <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight leading-[1.05]">
              {t("title")}
            </h1>
            <p className="text-base md:text-xl text-black/70 leading-relaxed">
              {t("subtitle")}
            </p>
          </FadeIn>
        </div>
      </section>

      {/* 01. Flagship Spotlight: Multi-Purpose & Conference Venues */}
      <section className="py-20 md:py-28 px-6 md:px-10 bg-[#0a0a0a] text-white">
        <div className="max-w-7xl mx-auto space-y-14">
          <FadeIn className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-7 space-y-5">
              <span className="inline-block px-3 py-1 rounded-full bg-white text-black text-[11px] font-bold uppercase tracking-widest">
                01 · {t("conf_badge")}
              </span>
              <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight">
                {t("conf_title")}
              </h2>
              <p className="text-white/75 text-base md:text-lg leading-relaxed">
                {t("conf_desc")}
              </p>
            </div>

            <div className="lg:col-span-5 rounded-2xl border border-white/15 bg-white/[0.04] p-7 space-y-5">
              <p className="text-xs font-mono uppercase tracking-widest text-[#e8d3b0]">
                Turnkey System Scope
              </p>
              <ul className="space-y-3 text-sm text-white/85">
                <li className="flex items-center gap-3">
                  <Mic2 className="w-4 h-4 text-[#e8d3b0] shrink-0" />
                  <span>Wireless Handheld, Lapel & Tabletop Conference Mics</span>
                </li>
                <li className="flex items-center gap-3">
                  <Sliders className="w-4 h-4 text-[#e8d3b0] shrink-0" />
                  <span>Professional Digital Mixing Consoles & Automixing</span>
                </li>
                <li className="flex items-center gap-3">
                  <Layers className="w-4 h-4 text-[#e8d3b0] shrink-0" />
                  <span>Multi-Room DSP Audio Matrices & K-Group Line Arrays</span>
                </li>
                <li className="flex items-center gap-3">
                  <Sparkles className="w-4 h-4 text-[#e8d3b0] shrink-0" />
                  <span>Unified 1-Screen Staff Operation via Zeal Control</span>
                </li>
              </ul>
              <div className="pt-2">
                <Link
                  href="/contact?track=conference_venue"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg bg-white text-black text-xs font-bold uppercase tracking-widest hover:bg-white/90 transition-colors"
                >
                  <span>{tCommon("request_design")}</span>
                  <ArrowUpRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </FadeIn>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { title: t("conf_b1_title"), desc: t("conf_b1_desc"), num: "01" },
              { title: t("conf_b2_title"), desc: t("conf_b2_desc"), num: "02" },
              { title: t("conf_b3_title"), desc: t("conf_b3_desc"), num: "03" },
            ].map((card) => (
              <div
                key={card.num}
                className="rounded-xl border border-white/12 bg-white/[0.03] p-7 space-y-3"
              >
                <span className="text-xs font-mono text-white/40">{card.num}</span>
                <h3 className="text-xl font-bold tracking-tight">{card.title}</h3>
                <p className="text-sm text-white/65 leading-relaxed">{card.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 02. Major Client Track: Private Residences, Villas & Home Cinemas */}
      <section className="py-20 md:py-24 px-6 md:px-10 bg-[#f7f7f6] border-b border-black/10">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-black text-white text-[11px] font-bold uppercase tracking-widest">
              <Home className="w-3.5 h-3.5" />
              <span>02 · {t("res_badge")}</span>
            </div>
            <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight">
              {t("res_title")}
            </h2>
            <p className="text-black/70 leading-relaxed">{t("res_desc")}</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              {t("res_features")
                .split(" · ")
                .map((f) => (
                  <div key={f} className="flex items-start gap-2.5 text-sm font-medium">
                    <span className="w-1.5 h-1.5 rounded-full bg-black mt-2 shrink-0" />
                    <span>{f}</span>
                  </div>
                ))}
            </div>
            <div className="pt-3">
              <Link
                href="/contact?track=residential"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg bg-black text-white text-xs font-bold uppercase tracking-widest hover:bg-black/85 transition-colors"
              >
                <span>{tCommon("request_design")}</span>
                <ArrowUpRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6 grid grid-cols-2 gap-4">
            <div className="relative aspect-[4/5] rounded-2xl overflow-hidden border border-black/10 shadow-lg">
              <Image
                src="/projects/Hifi 1.JPG"
                alt={t("res_title")}
                fill
                sizes="(max-width: 1024px) 50vw, 25vw"
                className="object-cover"
                loading="lazy"
              />
            </div>
            <div className="relative aspect-[4/5] rounded-2xl overflow-hidden border border-black/10 shadow-lg mt-8">
              <Image
                src="/projects/Terra Out 2.jpg"
                alt="Outdoor Villa & Terrace Acoustics"
                fill
                sizes="(max-width: 1024px) 50vw, 25vw"
                className="object-cover"
                loading="lazy"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 03. Hospitality Benchmark + 04/05 Hotels & Flagship Retail */}
      <section className="py-20 md:py-24 px-6 md:px-10">
        <div className="max-w-7xl mx-auto space-y-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 space-y-5">
              <p className="text-xs font-mono uppercase tracking-widest text-black/50">
                03 · Hospitality Benchmark
              </p>
              <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight">
                {t("hosp_title")}
              </h2>
              <p className="text-black/70 leading-relaxed">{t("hosp_desc")}</p>
              <ul className="space-y-2.5 pt-1">
                {t("hosp_features")
                  .split(" · ")
                  .map((f) => (
                    <li key={f} className="flex items-start gap-2.5 text-sm font-medium">
                      <span className="w-1.5 h-1.5 rounded-full bg-black mt-2 shrink-0" />
                      <span>{f}</span>
                    </li>
                  ))}
              </ul>
              <div className="pt-2">
                <Link
                  href="/contact?track=hospitality_venue"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg bg-black text-white text-xs font-bold uppercase tracking-widest hover:bg-black/85 transition-colors"
                >
                  <span>{tCommon("request_design")}</span>
                  <ArrowUpRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
              {hospitalityProjects.map((proj) => (
                <Link
                  key={proj.id}
                  href={`/projects/${proj.slug}`}
                  className="group rounded-xl border border-black/10 overflow-hidden bg-[#f7f7f6] shadow-sm hover:shadow-md transition-all"
                >
                  <div className="relative aspect-[4/5]">
                    <Image
                      src={proj.images[0] || "/K-Array.jpg"}
                      alt={tText(proj.title_i18n, locale)}
                      fill
                      sizes="(max-width: 640px) 100vw, 20vw"
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                      loading="lazy"
                    />
                  </div>
                  <div className="p-3.5 bg-white">
                    <p className="text-xs font-bold truncate">
                      {tText(proj.title_i18n, locale)}
                    </p>
                    <p className="text-[10px] font-mono text-black/55 mt-0.5">
                      {proj.brands_used.join(" + ")}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          <AcousticDivider />

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="rounded-2xl border border-black/12 p-8 md:p-10 bg-[#f7f7f6] flex flex-col justify-between gap-6">
              <div className="space-y-4">
                <p className="text-xs font-mono uppercase tracking-widest text-black/50">
                  04 · Architectural Light + Sound
                </p>
                <h3 className="text-2xl md:text-3xl font-extrabold tracking-tight">
                  {t("hotel_title")}
                </h3>
                <p className="text-black/70 text-sm md:text-base leading-relaxed">
                  {t("hotel_desc")}
                </p>
                <ul className="space-y-2 pt-2">
                  {t("hotel_features")
                    .split(" · ")
                    .map((f) => (
                      <li key={f} className="text-xs font-semibold flex items-center gap-2">
                        <span className="w-1.5 h-1.5 bg-black rounded-full" />
                        <span>{f}</span>
                      </li>
                    ))}
                </ul>
              </div>
              <Link
                href="/brands/kscape"
                className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest underline underline-offset-4"
              >
                <span>Explore KSCAPE RAIL</span>
                <ArrowUpRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="rounded-2xl border border-black/12 p-8 md:p-10 bg-white shadow-sm flex flex-col justify-between gap-6">
              <div className="space-y-4">
                <p className="text-xs font-mono uppercase tracking-widest text-black/50">
                  05 · Luxury Flagships
                </p>
                <h3 className="text-2xl md:text-3xl font-extrabold tracking-tight">
                  {t("retail_title")}
                </h3>
                <p className="text-black/70 text-sm md:text-base leading-relaxed">
                  {t("retail_desc")}
                </p>
                <div className="flex flex-wrap gap-2 pt-2">
                  {retailProjects.map((rp) => (
                    <Link
                      key={rp.id}
                      href={`/projects/${rp.slug}`}
                      className="text-xs font-bold px-3.5 py-1.5 rounded-full border border-black/20 hover:bg-black hover:text-white transition-colors"
                    >
                      {tText(rp.title_i18n, locale)} &rarr;
                    </Link>
                  ))}
                </div>
              </div>
              <Link
                href="/projects"
                className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest underline underline-offset-4"
              >
                <span>{tCommon("view_all_projects")}</span>
                <ArrowUpRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
