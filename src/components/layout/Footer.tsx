import { useTranslations } from "next-intl";
import Image from "next/image";
import NextLink from "next/link";
import { Link } from "@/i18n/routing";
import { AcousticDivider } from "@/components/motion/AcousticPrimitives";
import type { GeneralSettings } from "@/lib/types/cms";

export default function Footer({ settings }: { settings: GeneralSettings }) {
  const t = useTranslations("Footer");
  const nav = useTranslations("Navigation");

  return (
    <footer className="bg-[#0a0a0a] text-white pt-16 pb-12 px-6 md:px-8 border-t border-black">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 pb-14">
          <div className="md:col-span-5 flex flex-col items-start gap-5">
            <div className="bg-white px-3.5 py-2 rounded-sm inline-flex items-center">
              <Image
                src="/Logo Vector.svg"
                alt="Zeal AV Solutions"
                width={120}
                height={42}
                className="h-8 w-auto"
                loading="lazy"
              />
            </div>
            <p className="text-white/65 text-sm leading-relaxed max-w-sm">
              {t("description")}
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              {settings.regions.map((region) => (
                <span
                  key={region}
                  className="text-[11px] uppercase tracking-widest px-2.5 py-1 border border-white/15 text-white/70"
                >
                  {region}
                </span>
              ))}
            </div>
          </div>

          <div className="md:col-span-2 flex flex-col gap-3">
            <h3 className="text-xs uppercase tracking-[0.2em] text-white/45 font-semibold mb-1">
              {t("navigation")}
            </h3>
            <Link href="/solutions" className="text-sm text-white/75 hover:text-white transition-colors">
              {nav("solutions")}
            </Link>
            <Link href="/zeal-control" className="text-sm text-white/75 hover:text-white transition-colors">
              {nav("zeal_control")}
            </Link>
            <Link href="/projects" className="text-sm text-white/75 hover:text-white transition-colors">
              {nav("projects")}
            </Link>
            <Link href="/partners" className="text-sm text-white/75 hover:text-white transition-colors">
              {nav("partners")}
            </Link>
            <Link href="/about" className="text-sm text-white/75 hover:text-white transition-colors">
              {nav("about")}
            </Link>
            <Link href="/contact" className="text-sm text-white/75 hover:text-white transition-colors">
              {nav("contact")}
            </Link>
          </div>

          <div className="md:col-span-2 flex flex-col gap-3">
            <h3 className="text-xs uppercase tracking-[0.2em] text-white/45 font-semibold mb-1">
              {t("ecosystem")}
            </h3>
            <Link href="/brands/k-array" className="text-sm text-white/75 hover:text-white transition-colors">
              K-array
            </Link>
            <Link href="/brands/kgear" className="text-sm text-white/75 hover:text-white transition-colors">
              KGEAR
            </Link>
            <Link href="/brands/kscape" className="text-sm text-white/75 hover:text-white transition-colors">
              KSCAPE RAIL
            </Link>
            <Link href="/catalogs" className="text-sm text-white/75 hover:text-white transition-colors">
              {nav("catalogs")}
            </Link>
          </div>

          <div className="md:col-span-3 flex flex-col gap-3">
            <h3 className="text-xs uppercase tracking-[0.2em] text-white/45 font-semibold mb-1">
              {t("contact")}
            </h3>
            <a
              href={`mailto:${settings.email}`}
              className="text-base font-semibold text-white hover:underline underline-offset-4"
            >
              {settings.email}
            </a>
            <a
              href={settings.whatsapp}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-white/75 hover:text-white transition-colors"
            >
              {settings.phone} (WhatsApp)
            </a>
            <p className="text-xs text-white/55 leading-relaxed pt-1">
              {settings.hq_address}
            </p>
          </div>
        </div>

        <AcousticDivider dark className="mb-8" />

        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/45">
          <p>
            &copy; {new Date().getFullYear()} {t("rights")}
          </p>
          <NextLink
            href="/admin"
            className="uppercase tracking-widest text-[11px] text-white/40 hover:text-white transition-colors"
          >
            {t("admin_link")} &rarr;
          </NextLink>
        </div>
      </div>
    </footer>
  );
}
