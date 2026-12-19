import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import Image from "next/image";
import { ArrowUpRight, Compass, Cpu, ShieldCheck } from "lucide-react";
import { Link } from "@/i18n/routing";
import HarmonicWaveCanvas from "@/components/motion/HarmonicWaveCanvas";
import { AcousticDivider, FadeIn } from "@/components/motion/AcousticPrimitives";
import { getActivePartners, getSiteSettings } from "@/lib/repositories/cms";
import { safeExternalUrl } from "@/lib/types/cms";

export const metadata: Metadata = {
  title: "Partners, Dealers & Architects",
};

export default async function PartnersPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const [t, tCommon, partners, { general }] = await Promise.all([
    getTranslations("Partners"),
    getTranslations("Common"),
    getActivePartners(),
    getSiteSettings(),
  ]);

  const groupedByCountry = partners.reduce<Record<string, typeof partners>>(
    (acc, partner) => {
      if (!acc[partner.country]) acc[partner.country] = [];
      acc[partner.country].push(partner);
      return acc;
    },
    {}
  );

  const activeCountries = Object.keys(groupedByCountry);

  return (
    <div className="bg-white text-[#0a0a0a]">
      <section className="relative py-20 md:py-28 px-6 md:px-10 border-b border-black/10 overflow-hidden bg-architectural-grid">
        <div className="absolute inset-x-0 bottom-0 h-40 pointer-events-none">
          <HarmonicWaveCanvas variant="light" lineCount={5} />
        </div>
        <div className="max-w-7xl mx-auto relative z-10">
          <FadeIn className="max-w-3xl space-y-5">
            <p className="text-xs font-mono uppercase tracking-[0.22em] text-black/55">
              {t("eyebrow")}
            </p>
            <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight">
              {t("title")}
            </h1>
            <p className="text-base md:text-xl text-black/70 leading-relaxed">
              {t("subtitle")}
            </p>
            <div className="pt-2">
              <Link
                href="/contact?track=dealer_partner"
                className="inline-flex items-center gap-2 px-7 py-4 rounded-lg bg-black text-white text-xs font-bold uppercase tracking-widest hover:bg-black/85 transition-colors"
              >
                <span>{tCommon("become_partner")}</span>
                <ArrowUpRight className="w-4 h-4" />
              </Link>
            </div>
          </FadeIn>
        </div>
      </section>

      <section className="py-20 md:py-24 px-6 md:px-10">
        <div className="max-w-7xl mx-auto space-y-14">
          <div className="max-w-3xl space-y-4">
            <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight">
              {t("why_title")}
            </h2>
            <p className="text-black/70 text-base md:text-lg leading-relaxed">
              {t("why_subtitle")}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { icon: ShieldCheck, title: t("b1_title"), desc: t("b1_desc") },
              { icon: Compass, title: t("b2_title"), desc: t("b2_desc") },
              { icon: Cpu, title: t("b3_title"), desc: t("b3_desc") },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-2xl border border-black/12 p-8 bg-[#f7f7f6] space-y-4"
                >
                  <div className="w-11 h-11 rounded-xl bg-black text-white flex items-center justify-center">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-xl font-bold tracking-tight">
                    {item.title}
                  </h3>
                  <p className="text-sm text-black/70 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>

          {activeCountries.length > 0 && (
            <div className="pt-8 space-y-10">
              <AcousticDivider />
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <h2 className="text-2xl md:text-4xl font-extrabold tracking-tight">
                  {t("network_title")}
                </h2>
                <p className="text-xs font-mono uppercase tracking-widest text-black/50">
                  Coverage: {general.regions.join(" · ")}
                </p>
              </div>

              <div className="space-y-10">
                {activeCountries.map((country) => (
                  <div key={country} className="space-y-4">
                    <h3 className="text-xs font-mono uppercase tracking-[0.22em] text-black/60 border-b border-black/10 pb-2">
                      {country}
                    </h3>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
                      {groupedByCountry[country].map((partner) => {
                        const card = (
                          <div className="relative h-28 rounded-xl border border-black/12 bg-[#f7f7f6] hover:bg-white hover:border-black hover:shadow-md transition-all flex items-center justify-center p-5">
                            {partner.logo_url ? (
                              <Image
                                src={partner.logo_url}
                                alt={partner.name}
                                fill
                                sizes="180px"
                                className="object-contain p-4"
                                loading="lazy"
                              />
                            ) : (
                              <span className="text-sm font-bold uppercase tracking-wider text-center">
                                {partner.name}
                              </span>
                            )}
                          </div>
                        );

                        const safeHref = safeExternalUrl(partner.website_url);
                        return safeHref ? (
                          <a
                            key={partner.id}
                            href={safeHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={partner.name}
                          >
                            {card}
                          </a>
                        ) : (
                          <div key={partner.id}>{card}</div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Audience #3: Architects & Interior Designers Desk */}
          <div className="rounded-2xl bg-[#0a0a0a] text-white p-8 md:p-14 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-8 space-y-3">
              <p className="text-xs font-mono uppercase tracking-widest text-[#e8d3b0]">
                Architectural Specification Desk
              </p>
              <h3 className="text-2xl md:text-3xl font-extrabold tracking-tight">
                {t("arch_title")}
              </h3>
              <p className="text-sm md:text-base text-white/75 leading-relaxed">
                {t("arch_desc")}
              </p>
            </div>
            <div className="lg:col-span-4 flex lg:justify-end">
              <Link
                href="/contact?track=architect"
                className="inline-flex items-center gap-2 px-6 py-4 rounded-lg bg-white text-black text-xs font-bold uppercase tracking-widest hover:bg-white/90 transition-colors"
              >
                <span>Submit Floorplan / DWG</span>
                <ArrowUpRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
