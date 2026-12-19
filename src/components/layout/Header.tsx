"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import Image from "next/image";
import { BookOpen, Menu, X } from "lucide-react";
import { Link, usePathname } from "@/i18n/routing";
import LanguageSwitcher from "./LanguageSwitcher";

export default function Header() {
  const t = useTranslations("Navigation");
  const pathname = usePathname();
  const drawerId = useId();

  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const sheetRef = useRef<HTMLElement | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  // Catalogs accented prominently; Zeal Control placed at the end as a partner perk
  const navItems: {
    href: string;
    label: string;
    accent?: boolean;
  }[] = [
    { href: "/solutions", label: t("solutions") },
    { href: "/brands", label: t("brands") },
    { href: "/catalogs", label: t("catalogs"), accent: true },
    { href: "/projects", label: t("projects") },
    { href: "/partners", label: t("partners") },
    { href: "/zeal-control", label: t("zeal_control") },
  ];

  useEffect(() => {
    const drawer = dialogRef.current;
    const scroller = scrollerRef.current;
    const sheet = sheetRef.current;
    if (!drawer || !scroller || !sheet) return;

    const visibleThreshold = 1 / Math.max(320, window.innerWidth);
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries.at(-1);
        if (!entry) return;
        if (entry.intersectionRatio < visibleThreshold && drawer.open) {
          drawer.close();
          setDrawerOpen(false);
        } else if (entry.intersectionRatio >= 0.98) {
          setDrawerOpen(true);
        }
      },
      { root: drawer, threshold: [visibleThreshold, 0.98, 1] }
    );
    observer.observe(sheet);

    let onScrollFallback: (() => void) | null = null;
    if (!CSS.supports("animation-timeline: scroll()")) {
      onScrollFallback = () => {
        const maxScroll = Math.max(1, scroller.scrollWidth - scroller.clientWidth);
        const ratio = Math.min(1, Math.max(0, scroller.scrollLeft / maxScroll));
        drawer.style.setProperty("--drawer-backdrop", String(ratio));
      };
      scroller.addEventListener("scroll", onScrollFallback, { passive: true });
    }

    return () => {
      observer.disconnect();
      if (onScrollFallback) {
        scroller.removeEventListener("scroll", onScrollFallback);
      }
    };
  }, []);

  const openDrawer = async () => {
    const drawer = dialogRef.current;
    const scroller = scrollerRef.current;
    if (!drawer || !scroller) return;

    if (!drawer.open) {
      drawer.showModal();
    }
    setDrawerOpen(true);

    if (!CSS.supports("scroll-initial-target", "nearest")) {
      scroller.scrollTo({ left: 0, behavior: "instant" as ScrollBehavior });
      await new Promise<void>((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
      );
    }

    scroller.scrollTo({ left: scroller.scrollWidth, behavior: "auto" });
  };

  const closeDrawer = () => {
    const drawer = dialogRef.current;
    const scroller = scrollerRef.current;
    if (!drawer || !scroller || !drawer.open) return;

    scroller.scrollTo({ left: 0, behavior: "auto" });
    window.setTimeout(() => {
      if (drawer.open && scroller.scrollLeft <= 8) {
        drawer.close();
        setDrawerOpen(false);
      }
    }, 340);
  };

  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`);

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-40 bg-white/95 border-b border-black/10">
        <div className="max-w-7xl mx-auto px-6 md:px-10 h-18 flex items-center justify-between gap-6">
          <Link
            href="/"
            className="flex items-center shrink-0 py-2"
            aria-label="Zeal AV Solutions Home"
          >
            <Image
              src="/Logo Vector.svg"
              alt="Zeal AV"
              width={118}
              height={40}
              className="h-8 w-auto"
              priority
            />
          </Link>

          <nav
            aria-label="Primary"
            className="hidden lg:flex items-center gap-7 text-[13px] font-medium tracking-wide"
          >
            {navItems.map((item) => {
              const active = isActive(item.href);
              if (item.accent) {
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border text-xs font-bold uppercase tracking-wider transition-all ${
                      active
                        ? "bg-[#0a0a0a] text-[#e8d3b0] border-[#0a0a0a]"
                        : "bg-[#f7f7f6] text-[#0a0a0a] border-black/25 hover:bg-[#0a0a0a] hover:text-[#e8d3b0] hover:border-[#0a0a0a]"
                    }`}
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>{item.label}</span>
                  </Link>
                );
              }

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`relative py-1.5 transition-colors ${
                    active
                      ? "text-black font-semibold"
                      : "text-black/55 hover:text-black"
                  }`}
                >
                  <span>{item.label}</span>
                  {active && (
                    <span className="absolute left-0 right-0 -bottom-0.5 h-[1.5px] bg-black" />
                  )}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-4">
            <div className="hidden sm:block">
              <LanguageSwitcher />
            </div>
            <Link
              href="/contact"
              className="hidden md:inline-flex items-center px-5 py-2.5 rounded-lg bg-[#0a0a0a] text-white text-xs font-semibold uppercase tracking-widest hover:bg-black/80 transition-colors"
            >
              {t("contact_now")}
            </Link>

            <button
              type="button"
              onClick={openDrawer}
              aria-label="Open menu"
              aria-expanded={drawerOpen}
              aria-controls={drawerId}
              className="lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg border border-black/15 text-black cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      <dialog
        ref={dialogRef}
        id={drawerId}
        aria-label="Navigation menu"
        className="ZealDrawer lg:hidden"
        onClick={(e) => {
          if (sheetRef.current && !sheetRef.current.contains(e.target as Node)) {
            closeDrawer();
          }
        }}
        onCancel={(e) => {
          if (e.cancelable) {
            e.preventDefault();
            closeDrawer();
          }
        }}
      >
        <div ref={scrollerRef} className="ZealDrawer-scroller">
          <div className="ZealDrawer-spacer" aria-hidden="true" />
          <nav ref={sheetRef} className="ZealDrawer-sheet p-7">
            <div className="flex items-center justify-between pb-6 border-b border-white/12">
              <span className="text-xs uppercase tracking-[0.25em] text-white/50">
                Zeal AV
              </span>
              <button
                type="button"
                onClick={closeDrawer}
                aria-label="Close menu"
                autoFocus
                className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-white/20 text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <ul className="flex flex-col divide-y divide-white/10 my-6">
              {navItems.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={closeDrawer}
                    className={`flex items-center justify-between py-4 text-lg font-medium ${
                      item.accent
                        ? "text-[#e8d3b0] font-bold"
                        : "text-white/90 hover:text-white"
                    }`}
                  >
                    <span>{item.label}</span>
                    {item.accent && (
                      <span className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-widest px-2.5 py-1 rounded-full border border-[#e8d3b0]/40 bg-[#e8d3b0]/10 text-[#e8d3b0]">
                        <BookOpen className="w-3.5 h-3.5" />
                        <span>PDF</span>
                      </span>
                    )}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href="/about"
                  onClick={closeDrawer}
                  className="block py-4 text-base text-white/65 hover:text-white"
                >
                  {t("about")}
                </Link>
              </li>
            </ul>

            <div className="mt-auto pt-6 border-t border-white/12 flex flex-col gap-5">
              <div className="flex items-center justify-between">
                <span className="text-xs uppercase tracking-widest text-white/45">
                  Language
                </span>
                <LanguageSwitcher dark />
              </div>
              <Link
                href="/contact"
                onClick={closeDrawer}
                className="w-full py-3.5 rounded-lg bg-white text-black text-center text-xs font-bold uppercase tracking-widest"
              >
                {t("contact_now")}
              </Link>
            </div>
          </nav>
        </div>
      </dialog>
    </>
  );
}
