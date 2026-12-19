import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import Image from "next/image";
import { ArrowUpRight, BookOpen } from "lucide-react";
import { Link } from "@/i18n/routing";
import HarmonicWaveCanvas from "@/components/motion/HarmonicWaveCanvas";
import { FadeIn, LineArrayBars } from "@/components/motion/AcousticPrimitives";
import { getBrands } from "@/lib/repositories/cms";
import { tText } from "@/lib/types/cms";

export const metadata: Metadata = {
  title: "K-Group Brands — K-array, KGEAR & KSCAPE",
};

export default async function BrandsOverviewPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const [t, brands] = await Promise.all([
    getTranslations("Brands"),
    getBrands(),
  ]);

  return (
    <div className="bg-white text-[#0a0a0a]">
      <section className="relative py-20 md:py-24 px-6 md:px-10 border-b border-black/10 overflow-hidden bg-architectural-grid">
        <div className="absolute inset-x-0 bottom-0 h-36 pointer-events-none">
          <HarmonicWaveCanvas variant="light" lineCount={4} />
        </div>
        <div className="max-w-7xl mx-auto relative z-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <FadeIn className="max-w-2xl space-y-4">
            <p className="text-xs font-mono uppercase tracking-[0.22em] text-black/45">
              {t("eyebrow")}
            </p>
            <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight">
              {t("title")}
            </h1>
            <p className="text-base md:text-lg text-black/65 leading-relaxed">
              {t("subtitle")}
            </p>
          </FadeIn>

          <Link
            href="/catalogs"
            className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-xl bg-[#0a0a0a] text-[#e8d3b0] text-xs font-bold uppercase tracking-widest shadow-lg hover:bg-black/85 transition-colors self-start md:self-end shrink-0"
          >
            <BookOpen className="w-4 h-4" />
            <span>{t("catalogs_cta")}</span>
            <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      <section className="py-16 md:py-24 px-6 md:px-10">
        <div className="max-w-7xl mx-auto space-y-10">
          {brands.map((brand) => {
            const isWarm = brand.accent_mode === "warm-light";

            return (
              <Link
                key={brand.slug}
                href={`/brands/${brand.slug}`}
                className={`group rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 border transition-all ${
                  isWarm
                    ? "border-black bg-[#0a0a0a] text-white"
                    : "border-black/12 bg-white text-black hover:border-black hover:shadow-xl"
                }`}
              >
                <div className="lg:col-span-7 p-8 md:p-12 flex flex-col justify-between gap-8">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="w-16 h-16 rounded-xl border border-current/15 bg-white overflow-hidden flex items-center justify-center">
                        <Image
                          src={brand.logo_url}
                          alt={brand.name}
                          width={128}
                          height={128}
                          className="w-full h-full object-cover"
                          loading="lazy"
                        />
                      </div>
                      <LineArrayBars warm={isWarm} />
                    </div>

                    <p
                      className={`text-xs font-mono uppercase tracking-widest ${
                        isWarm ? "text-[#e8d3b0]" : "text-black/50"
                      }`}
                    >
                      {tText(brand.tagline_i18n, locale)}
                    </p>
                    <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight">
                      {brand.name}
                    </h2>
                    <p
                      className={`text-sm md:text-base leading-relaxed max-w-xl ${
                        isWarm ? "text-white/70" : "text-black/65"
                      }`}
                    >
                      {tText(brand.description_i18n, locale)}
                    </p>
                  </div>

                  <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest">
                    <span className="group-hover:underline underline-offset-4">
                      {t("open_brand")}
                    </span>
                    <ArrowUpRight className="w-4 h-4" />
                  </div>
                </div>

                <div className="lg:col-span-5 p-8 md:p-12 border-t lg:border-t-0 lg:border-l border-current/12 flex flex-col justify-center gap-4">
                  <p className="text-[11px] font-mono uppercase tracking-widest opacity-50">
                    {t("product_lines")}
                  </p>
                  <div className="space-y-3">
                    {brand.product_families.map((fam) => (
                      <div
                        key={fam.name}
                        className="flex items-baseline justify-between gap-3 pb-2.5 border-b border-current/10 last:border-b-0"
                      >
                        <span className="font-bold text-sm">{fam.name}</span>
                        <span className="text-[11px] font-mono opacity-55">
                          {fam.category}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
