import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ArrowUpRight } from "lucide-react";
import { Link } from "@/i18n/routing";
import HarmonicWaveCanvas from "@/components/motion/HarmonicWaveCanvas";
import { FadeIn } from "@/components/motion/AcousticPrimitives";
import { getSiteSettings } from "@/lib/repositories/cms";

export const metadata: Metadata = {
  title: "About Zeal AV Solutions",
};

export default async function AboutPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const [t, tCommon, { general }] = await Promise.all([
    getTranslations("About"),
    getTranslations("Common"),
    getSiteSettings(),
  ]);

  return (
    <div className="bg-white text-[#0a0a0a]">
      <section className="relative py-20 md:py-24 px-6 md:px-10 border-b border-black/10 overflow-hidden">
        <div className="absolute inset-x-0 bottom-0 h-36 pointer-events-none">
          <HarmonicWaveCanvas variant="light" lineCount={4} />
        </div>
        <div className="max-w-7xl mx-auto relative z-10">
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
        </div>
      </section>

      <section className="py-20 px-6 md:px-10">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-7 space-y-6 text-base md:text-lg text-black/75 leading-relaxed">
            <p>{t("story_p1")}</p>
            <p>{t("story_p2")}</p>
            <div className="pt-3">
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 px-6 py-3.5 bg-black text-white text-xs font-bold uppercase tracking-widest"
              >
                <span>{tCommon("request_design")}</span>
                <ArrowUpRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 space-y-6">
            <div className="border border-black/12 p-7 bg-[#f7f7f6] space-y-2">
              <p className="text-xs font-mono uppercase tracking-widest text-black/45">
                {t("hq_label")}
              </p>
              <p className="font-semibold text-sm leading-relaxed">
                {general.hq_address}
              </p>
              <p className="text-xs text-black/60">
                {general.email} · {general.phone}
              </p>
            </div>

            <div className="border border-black/12 p-7 bg-white space-y-3">
              <p className="text-xs font-mono uppercase tracking-widest text-black/45">
                {t("regions_label")}
              </p>
              <div className="flex flex-wrap gap-2">
                {general.regions.map((region) => (
                  <span
                    key={region}
                    className="px-3 py-1.5 border border-black/15 text-xs font-semibold uppercase tracking-wider"
                  >
                    {region}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
