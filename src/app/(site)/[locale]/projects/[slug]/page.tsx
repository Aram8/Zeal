import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, ExternalLink } from "lucide-react";
import { Link, routing } from "@/i18n/routing";
import { AcousticDivider, FadeIn } from "@/components/motion/AcousticPrimitives";
import ProjectGalleryCarousel from "@/components/sections/ProjectGalleryCarousel";
import { getProjectBySlug, getPublishedProjects } from "@/lib/repositories/cms";
import { safeExternalUrl, tText } from "@/lib/types/cms";

export async function generateStaticParams() {
  const projects = await getPublishedProjects();
  return routing.locales.flatMap((locale) =>
    projects.map((p) => ({ locale, slug: p.slug }))
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const project = await getProjectBySlug(slug);
  return {
    title: project ? tText(project.title_i18n, locale) : "Project",
  };
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  setRequestLocale(locale);

  const [project, allProjects, tCommon, tCat, tProj] = await Promise.all([
    getProjectBySlug(slug),
    getPublishedProjects(),
    getTranslations("Common"),
    getTranslations("Categories"),
    getTranslations("Projects"),
  ]);

  if (!project) notFound();

  const title = tText(project.title_i18n, locale);
  const summary = tText(project.summary_i18n, locale);
  const description = tText(project.description_i18n, locale);
  const inquiryTrack =
    project.category === "conference"
      ? "conference_venue"
      : project.category === "residential"
        ? "residential"
        : "hospitality_venue";

  const related = allProjects
    .filter((p) => p.slug !== project.slug && p.category === project.category)
    .slice(0, 3);

  return (
    <div className="bg-white text-[#0a0a0a]">
      <section className="py-12 md:py-20 px-6 md:px-10 border-b border-black/10">
        <div className="max-w-7xl mx-auto space-y-10">
          <Link
            href="/projects"
            className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-black/60 hover:text-black"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{tCommon("back_to_projects")}</span>
          </Link>

          <FadeIn className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            <div className="lg:col-span-8 space-y-4">
              <div className="flex flex-wrap items-center gap-2 text-xs font-mono uppercase tracking-widest">
                <span className="px-3 py-1 rounded-full bg-black text-white font-semibold">
                  {tCat(project.category)}
                </span>
                {project.country && (
                  <span className="px-3 py-1 rounded-full border border-black/20">
                    {project.city
                      ? `${project.city}, ${project.country}`
                      : project.country}
                  </span>
                )}
                {project.year && (
                  <span className="px-3 py-1 rounded-full border border-black/20">
                    {project.year}
                  </span>
                )}
              </div>
              <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight">
                {title}
              </h1>
              {summary && (
                <p className="text-lg md:text-xl text-black/70 leading-relaxed max-w-3xl">
                  {summary}
                </p>
              )}
            </div>

            <div className="lg:col-span-4 flex lg:justify-end">
              <Link
                href={`/contact?track=${inquiryTrack}`}
                className="inline-flex items-center gap-2 px-6 py-4 rounded-lg bg-black text-white text-xs font-bold uppercase tracking-widest hover:bg-black/85 transition-colors"
              >
                <span>{tCommon("request_design")}</span>
                <ArrowUpRight className="w-4 h-4" />
              </Link>
            </div>
          </FadeIn>

          {/* Large-Format Carousel + Full-Screen Zoomable Lightbox */}
          {project.images.length > 0 && (
            <div className="pt-2">
              <ProjectGalleryCarousel images={project.images} title={title} />
            </div>
          )}
        </div>
      </section>

      {/* Architectural Narrative & System Spec Sheet */}
      <section className="py-16 md:py-24 px-6 md:px-10">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-7 space-y-8">
            <p className="text-base md:text-lg text-black/80 leading-relaxed whitespace-pre-line">
              {description || summary}
            </p>

            {project.partner_links && project.partner_links.length > 0 && (
              <div className="pt-6 border-t border-black/12 space-y-3">
                <p className="text-xs font-mono uppercase tracking-widest text-black/50">
                  {tCommon("partners_credits")}
                </p>
                <div className="flex flex-wrap gap-3">
                  {project.partner_links
                    .filter((p) => p.name)
                    .map((partner) => {
                      const href = safeExternalUrl(partner.url);
                      return href ? (
                        <a
                          key={partner.name}
                          href={href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-black/20 text-xs font-bold hover:bg-black hover:text-white transition-colors"
                        >
                          <span>{partner.name}</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      ) : (
                        <span
                          key={partner.name}
                          className="inline-flex items-center px-4 py-2 rounded-lg border border-black/15 text-xs font-bold"
                        >
                          {partner.name}
                        </span>
                      );
                    })}
                </div>
              </div>
            )}
          </div>

          <aside className="lg:col-span-5 space-y-6">
            <div className="rounded-2xl border border-black/12 bg-[#f7f7f6] p-7 space-y-6">
              {project.brands_used.length > 0 && (
                <div>
                  <p className="text-xs font-mono uppercase tracking-widest text-black/50 mb-3">
                    K-Group Ecosystem
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {project.brands_used.map((brandName) => (
                      <Link
                        key={brandName}
                        href={`/brands/${brandName.toLowerCase()}`}
                        className="px-3.5 py-1.5 rounded-md bg-black text-white text-xs font-bold uppercase tracking-wider hover:bg-black/80"
                      >
                        {brandName} &rarr;
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {project.system_capabilities.length > 0 && (
                <div>
                  <p className="text-xs font-mono uppercase tracking-widest text-black/50 mb-3">
                    {tCommon("system_scope")}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {project.system_capabilities.map((cap) => (
                      <span
                        key={cap}
                        className="px-3 py-1.5 rounded-md bg-white border border-black/15 text-xs font-semibold"
                      >
                        {cap}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {project.models.length > 0 && (
                <div>
                  <p className="text-xs font-mono uppercase tracking-widest text-black/50 mb-3">
                    {tCommon("models_used")}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {project.models.map((model) => (
                      <span
                        key={model}
                        className="px-3 py-1.5 rounded-md bg-white border border-black/20 font-mono text-xs font-bold"
                      >
                        {model}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="rounded-2xl bg-[#0a0a0a] text-white p-7 space-y-4">
              <h3 className="text-xl font-bold tracking-tight">
                {tProj("similar_cta_title")}
              </h3>
              <p className="text-sm text-white/70 leading-relaxed">
                {tProj("similar_cta_desc")}
              </p>
              <Link
                href={`/contact?track=${inquiryTrack}`}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-white text-black text-xs font-bold uppercase tracking-widest hover:bg-white/90 transition-colors"
              >
                <span>{tCommon("request_design")}</span>
                <ArrowUpRight className="w-4 h-4" />
              </Link>
            </div>
          </aside>
        </div>

        {related.length > 0 && (
          <div className="max-w-7xl mx-auto pt-20 space-y-10">
            <AcousticDivider />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {related.map((rel) => (
                <Link
                  key={rel.id}
                  href={`/projects/${rel.slug}`}
                  className="group rounded-2xl border border-black/12 hover:border-black/40 hover:shadow-lg transition-all overflow-hidden bg-white"
                >
                  <div className="relative aspect-[16/10] bg-black/5">
                    <Image
                      src={rel.images[0] || "/K-Array.jpg"}
                      alt={tText(rel.title_i18n, locale)}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-cover group-hover:scale-[1.03] transition-transform duration-500"
                      loading="lazy"
                    />
                  </div>
                  <div className="p-5 flex items-center justify-between">
                    <h4 className="font-bold text-base group-hover:underline">
                      {tText(rel.title_i18n, locale)}
                    </h4>
                    <ArrowUpRight className="w-4 h-4 text-black/40 group-hover:text-black" />
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
