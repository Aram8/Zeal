import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import HarmonicWaveCanvas from "@/components/motion/HarmonicWaveCanvas";
import { FadeIn } from "@/components/motion/AcousticPrimitives";
import ProjectsFilterGrid from "@/components/sections/ProjectsFilterGrid";
import { getPublishedProjects, getSiteSettings } from "@/lib/repositories/cms";

export const metadata: Metadata = {
  title: "Projects & Case Studies",
};

export default async function ProjectsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const [t, projects, settings] = await Promise.all([
    getTranslations("Projects"),
    getPublishedProjects(),
    getSiteSettings(),
  ]);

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
          </FadeIn>
        </div>
      </section>

      <section className="py-16 md:py-24 px-6 md:px-10">
        <div className="max-w-7xl mx-auto">
          <ProjectsFilterGrid
            projects={projects}
            filterCountries={settings.general.project_countries}
          />
        </div>
      </section>
    </div>
  );
}
