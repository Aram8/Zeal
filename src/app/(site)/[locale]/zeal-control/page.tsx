import type { Metadata } from "next";
import { Suspense } from "react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import HarmonicWaveCanvas from "@/components/motion/HarmonicWaveCanvas";
import { FadeIn } from "@/components/motion/AcousticPrimitives";
import ZealControlArchitectureCard from "@/components/sections/ZealControlArchitectureCard";
import SegmentedInquiryForm from "@/components/sections/SegmentedInquiryForm";
import { getSiteSettings } from "@/lib/repositories/cms";
import { tText } from "@/lib/types/cms";

export const metadata: Metadata = {
  title: "Zeal Control — Unified Console & Matrix Software",
};

export default async function ZealControlPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const [t, { zealControl }] = await Promise.all([
    getTranslations("ZealControl"),
    getSiteSettings(),
  ]);

  return (
    <div className="bg-[#0a0a0a] text-white">
      <section className="relative py-20 md:py-24 px-6 md:px-10 border-b border-white/10 overflow-hidden">
        <div className="absolute inset-x-0 top-0 h-64 opacity-60 pointer-events-none">
          <HarmonicWaveCanvas variant="warm-dark" lineCount={5} />
        </div>

        <div className="max-w-7xl mx-auto relative z-10 space-y-12">
          <FadeIn className="max-w-3xl space-y-5">
            <span className="inline-block px-3 py-1 border border-[#e8d3b0]/40 text-[#e8d3b0] text-xs font-mono uppercase tracking-widest">
              {t(`status_${zealControl.status}`)}
            </span>
            <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight leading-[1.04]">
              {tText(zealControl.headline, locale)}
            </h1>
            <p className="text-base sm:text-lg text-white/70 leading-relaxed max-w-2xl">
              {tText(zealControl.subheadline, locale)}
            </p>
          </FadeIn>

          <ZealControlArchitectureCard />
        </div>
      </section>

      <section className="py-20 px-6 md:px-10 bg-white text-[#0a0a0a]">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            { title: t("p1_title"), desc: t("p1_desc") },
            { title: t("p2_title"), desc: t("p2_desc") },
            { title: t("p3_title"), desc: t("p3_desc") },
          ].map((item, idx) => (
            <div key={item.title} className="space-y-2 border-t border-black/15 pt-5">
              <span className="text-xs font-mono text-black/40">0{idx + 1}</span>
              <h2 className="text-xl font-bold">{item.title}</h2>
              <p className="text-sm text-black/65 leading-relaxed">
                {item.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section
        id="early-access"
        className="py-20 md:py-24 px-6 md:px-10 bg-[#0a0a0a] text-white border-t border-white/12"
      >
        <div className="max-w-3xl mx-auto space-y-8">
          <div className="space-y-2">
            <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight">
              {t("waitlist_title")}
            </h2>
            <p className="text-sm text-white/60">{t("waitlist_subtitle")}</p>
          </div>
          <Suspense fallback={null}>
            <SegmentedInquiryForm defaultTrack="zeal_control" dark />
          </Suspense>
        </div>
      </section>
    </div>
  );
}
