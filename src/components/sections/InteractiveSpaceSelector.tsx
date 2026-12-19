"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowUpRight,
  Home,
  Mic2,
  Sliders,
  Sparkles,
  Volume2,
} from "lucide-react";
import { Link } from "@/i18n/routing";
import { LineArrayBars } from "@/components/motion/AcousticPrimitives";

type SpaceKey =
  | "conference"
  | "residential"
  | "hospitality"
  | "hotel"
  | "retail";

export default function InteractiveSpaceSelector() {
  const tSol = useTranslations("Solutions");
  const tCat = useTranslations("Categories");
  const tCommon = useTranslations("Common");
  const [active, setActive] = useState<SpaceKey>("conference");

  const spaces: {
    key: SpaceKey;
    label: string;
    badge?: string;
    title: string;
    description: string;
    image: string;
    pillars: string[];
    inquiryTrack: string;
    icon: typeof Mic2;
  }[] = [
    {
      key: "conference",
      label: tCat("conference"),
      badge: tSol("conf_badge"),
      title: tSol("conf_title"),
      description: tSol("conf_desc"),
      image: "/projects/Miele 1.JPG",
      pillars: [
        tSol("conf_b1_title"),
        tSol("conf_b2_title"),
        tSol("conf_b3_title"),
      ],
      inquiryTrack: "conference_venue",
      icon: Mic2,
    },
    {
      key: "residential",
      label: tCat("residential"),
      badge: tSol("res_badge"),
      title: tSol("res_title"),
      description: tSol("res_desc"),
      image: "/projects/Hifi 1.JPG",
      pillars: tSol("res_features").split(" · "),
      inquiryTrack: "residential",
      icon: Home,
    },
    {
      key: "hospitality",
      label: `${tCat("restaurant")} & ${tCat("cafe")}`,
      title: tSol("hosp_title"),
      description: tSol("hosp_desc"),
      image: "/projects/Terra 1.JPG",
      pillars: tSol("hosp_features").split(" · "),
      inquiryTrack: "hospitality_venue",
      icon: Volume2,
    },
    {
      key: "hotel",
      label: tCat("hotel"),
      title: tSol("hotel_title"),
      description: tSol("hotel_desc"),
      image: "/projects/Terra Out 1.jpg",
      pillars: tSol("hotel_features").split(" · "),
      inquiryTrack: "hospitality_venue",
      icon: Sparkles,
    },
    {
      key: "retail",
      label: tCat("store"),
      title: tSol("retail_title"),
      description: tSol("retail_desc"),
      image: "/projects/Bosch 1.JPG",
      pillars: tSol("retail_features").split(" · "),
      inquiryTrack: "hospitality_venue",
      icon: Sliders,
    },
  ];

  const current = spaces.find((s) => s.key === active) ?? spaces[0];
  const Icon = current.icon;

  return (
    <div className="rounded-2xl border border-black/12 bg-white shadow-[0_20px_60px_rgba(0,0,0,0.04)] overflow-hidden">
      {/* 5 Space Tabs */}
      <div
        role="tablist"
        aria-label="Space Solutions"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 border-b border-black/10"
      >
        {spaces.map((space, idx) => {
          const isSelected = space.key === active;
          return (
            <button
              key={space.key}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setActive(space.key)}
              className={`group text-left p-5 transition-colors cursor-pointer flex flex-col justify-between gap-3 ${
                idx !== spaces.length - 1
                  ? "border-b sm:border-b-0 lg:border-r border-black/10"
                  : ""
              } ${
                isSelected
                  ? "bg-[#0a0a0a] text-white"
                  : "bg-white text-black hover:bg-black/[0.025]"
              }`}
            >
              <div className="flex items-center justify-between w-full">
                <span className="text-[11px] font-mono uppercase tracking-widest opacity-50">
                  0{idx + 1}
                </span>
                <LineArrayBars active={isSelected} />
              </div>
              <div>
                {space.badge && (
                  <span
                    className={`inline-block text-[10px] uppercase tracking-widest px-2 py-0.5 rounded-full mb-1.5 font-semibold ${
                      isSelected
                        ? "bg-white text-black"
                        : "bg-black/8 text-black/80"
                    }`}
                  >
                    {space.badge}
                  </span>
                )}
                <p className="font-bold text-sm tracking-tight leading-snug">
                  {space.label}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Active Space Detail */}
      <AnimatePresence mode="wait">
        <motion.div
          key={current.key}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className="grid grid-cols-1 lg:grid-cols-12"
        >
          <div className="lg:col-span-7 p-7 md:p-12 flex flex-col justify-between gap-7">
            <div>
              <div className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-black/55 font-semibold mb-3">
                <Icon className="w-4 h-4" />
                <span>{current.label}</span>
              </div>
              <h3 className="text-2xl md:text-4xl font-extrabold tracking-tight mb-4">
                {current.title}
              </h3>
              <p className="text-black/70 text-base leading-relaxed">
                {current.description}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 border-t border-black/10 pt-6">
              {current.pillars.map((pillar) => (
                <div
                  key={pillar}
                  className="flex items-start gap-2.5 text-sm font-medium text-black/85"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-black mt-2 shrink-0" />
                  <span>{pillar}</span>
                </div>
              ))}
            </div>

            <div className="pt-1">
              <Link
                href={`/contact?track=${current.inquiryTrack}`}
                className="inline-flex items-center gap-2 px-6 py-3.5 bg-[#0a0a0a] text-white text-xs font-bold uppercase tracking-widest rounded-lg hover:bg-black/85 transition-colors"
              >
                <span>{tCommon("request_design")}</span>
                <ArrowUpRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 relative min-h-[280px] lg:min-h-[430px] bg-black/5 border-t lg:border-t-0 lg:border-l border-black/10 overflow-hidden">
            <Image
              src={current.image}
              alt={current.title}
              fill
              sizes="(max-width: 1024px) 100vw, 42vw"
              className="object-cover"
              loading="lazy"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />
            <div className="absolute bottom-5 left-5 right-5 flex items-center justify-between text-white text-xs font-mono uppercase tracking-widest">
              <span>Zeal AV Engineering</span>
              <span>K-Group</span>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
