import type { Metadata } from "next";
import { Suspense } from "react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { FadeIn } from "@/components/motion/AcousticPrimitives";
import SegmentedInquiryForm from "@/components/sections/SegmentedInquiryForm";
import DirectContactActions from "@/components/sections/DirectContactActions";
import { getSiteSettings } from "@/lib/repositories/cms";

export const metadata: Metadata = {
  title: "Contact",
};

export default async function ContactPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const [t, { general }] = await Promise.all([
    getTranslations("Contact"),
    getSiteSettings(),
  ]);

  return (
    <div className="bg-white text-[#0a0a0a]">
      <section className="py-18 md:py-22 px-6 md:px-10 border-b border-black/10">
        <div className="max-w-7xl mx-auto">
          <FadeIn className="max-w-2xl space-y-3">
            <p className="text-xs font-mono uppercase tracking-[0.22em] text-black/45">
              {t("eyebrow")}
            </p>
            <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight">
              {t("title")}
            </h1>
            <p className="text-base text-black/65">{t("subtitle")}</p>
          </FadeIn>
        </div>
      </section>

      <section className="py-14 md:py-20 px-6 md:px-10">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-4">
            <DirectContactActions settings={general} />
          </div>
          <div className="lg:col-span-8">
            <Suspense fallback={null}>
              <SegmentedInquiryForm />
            </Suspense>
          </div>
        </div>
      </section>
    </div>
  );
}
