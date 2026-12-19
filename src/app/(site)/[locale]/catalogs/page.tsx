import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { FadeIn } from "@/components/motion/AcousticPrimitives";
import CatalogBrowser from "@/components/sections/CatalogBrowser";
import { getActiveCatalogs } from "@/lib/repositories/cms";

export const metadata: Metadata = {
  title: "Catalogs",
};

export default async function CatalogsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const [t, catalogs] = await Promise.all([
    getTranslations("Catalogs"),
    getActiveCatalogs(),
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
        <div className="max-w-7xl mx-auto">
          <CatalogBrowser catalogs={catalogs} />
        </div>
      </section>
    </div>
  );
}
