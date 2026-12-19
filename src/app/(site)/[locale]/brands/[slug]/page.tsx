import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, Download } from "lucide-react";
import { Link, routing } from "@/i18n/routing";
import HarmonicWaveCanvas from "@/components/motion/HarmonicWaveCanvas";
import { FadeIn } from "@/components/motion/AcousticPrimitives";
import {
  getBrandBySlug,
  getBrands,
  getPublishedProjects,
} from "@/lib/repositories/cms";
import { tText } from "@/lib/types/cms";

export async function generateStaticParams() {
  const brands = await getBrands();
  return routing.locales.flatMap((locale) =>
    brands.map((b) => ({ locale, slug: b.slug }))
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const brand = await getBrandBySlug(slug);
  return {
    title: brand ? brand.name : "Brand",
  };
}

export default async function BrandDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  setRequestLocale(locale);

  const [brand, projects, tBrands, tCommon] = await Promise.all([
    getBrandBySlug(slug),
    getPublishedProjects(),
    getTranslations("Brands"),
    getTranslations("Common"),
  ]);

  if (!brand) notFound();

  const isWarm = brand.accent_mode === "warm-light";
  const matchingProjects = projects
    .filter((p) =>
      p.brands_used.some((b) => b.toLowerCase() === brand.name.toLowerCase())
    )
    .slice(0, 4);

  return (
    <div className="bg-white text-[#0a0a0a]">
      <section
        className={`relative py-20 md:py-24 px-6 md:px-10 border-b overflow-hidden ${
          isWarm
            ? "bg-[#0a0a0a] text-white border-white/12"
            : "bg-[#f7f7f6] text-[#0a0a0a] border-black/10"
        }`}
      >
        {isWarm && (
          <div
            aria-hidden="true"
            className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-[#e8d3b0] to-transparent"
          />
        )}
        <div className="absolute inset-x-0 bottom-0 h-40 pointer-events-none">
          <HarmonicWaveCanvas
            variant={isWarm ? "warm-dark" : "light"}
            lineCount={4}
          />
        </div>

        <div className="max-w-7xl mx-auto relative z-10 space-y-8">
          <Link
            href="/brands"
            className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-widest opacity-60 hover:opacity-100"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{tCommon("back_to_brands")}</span>
          </Link>

          <FadeIn className="flex flex-col lg:flex-row lg:items-end justify-between gap-10">
            <div className="max-w-2xl space-y-4">
              <p
                className={`text-xs font-mono uppercase tracking-[0.22em] ${
                  isWarm ? "text-[#e8d3b0]" : "text-black/50"
                }`}
              >
                {tText(brand.tagline_i18n, locale)}
              </p>
              <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight">
                {brand.name}
              </h1>
              <p className="text-base opacity-75 leading-relaxed">
                {tText(brand.description_i18n, locale)}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4 shrink-0">
              <Link
                href="/contact"
                className={`inline-flex items-center gap-2 px-6 py-3.5 text-xs font-bold uppercase tracking-widest ${
                  isWarm ? "bg-white text-black" : "bg-black text-white"
                }`}
              >
                <span>{tCommon("request_design")}</span>
                <ArrowUpRight className="w-4 h-4" />
              </Link>
              {brand.catalog_url && (
                <a
                  href={brand.catalog_url}
                  download
                  className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest opacity-75 hover:opacity-100"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>PDF</span>
                </a>
              )}
            </div>
          </FadeIn>
        </div>
      </section>

      <section className="py-20 px-6 md:px-10">
        <div className="max-w-7xl mx-auto space-y-10">
          <h2 className="text-2xl font-extrabold tracking-tight">
            {tBrands("product_lines")}
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {brand.product_families.map((fam) => (
              <div
                key={fam.name}
                className="border border-black/12 p-7 bg-white space-y-2"
              >
                <p className="text-[11px] font-mono text-black/45 uppercase tracking-widest">
                  {fam.category}
                </p>
                <h3 className="text-xl font-bold">{fam.name}</h3>
                <p className="text-sm text-black/65 leading-relaxed">
                  {tText(fam.summary, locale)}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {matchingProjects.length > 0 && (
        <section className="py-20 px-6 md:px-10 bg-[#f7f7f6] border-t border-black/10">
          <div className="max-w-7xl mx-auto space-y-10">
            <h2 className="text-2xl font-extrabold tracking-tight">
              {tBrands("featured_installations")}
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {matchingProjects.map((proj) => (
                <Link
                  key={proj.id}
                  href={`/projects/${proj.slug}`}
                  className="group block space-y-3"
                >
                  <div className="relative aspect-[16/10] bg-black/5 border border-black/10 overflow-hidden">
                    <Image
                      src={proj.images[0] || "/K-Array.jpg"}
                      alt={tText(proj.title_i18n, locale)}
                      fill
                      sizes="(max-width: 768px) 100vw, 50vw"
                      className="object-cover group-hover:scale-[1.02] transition-transform duration-700"
                      loading="lazy"
                    />
                  </div>
                  <h3 className="font-bold text-lg group-hover:underline underline-offset-4">
                    {tText(proj.title_i18n, locale)}
                  </h3>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
