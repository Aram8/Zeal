"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { LifeBuoy, CheckCircle2 } from "lucide-react";
import { LineArrayBars } from "@/components/motion/AcousticPrimitives";

type SceneMode = "keynote" | "panel" | "banquet" | "live";

export default function ZealControlArchitectureCard() {
  const t = useTranslations("ZealControl");
  const [scene, setScene] = useState<SceneMode>("keynote");
  const [remoteHelpActive, setRemoteHelpActive] = useState(false);

  const scenes: {
    id: SceneMode;
    label: string;
    mics: number;
    zones: number;
    bass: number;
  }[] = [
    { id: "keynote", label: "Keynote", mics: 92, zones: 48, bass: 22 },
    { id: "panel", label: "Panel Q&A", mics: 86, zones: 35, bass: 18 },
    { id: "banquet", label: "Dining", mics: 50, zones: 68, bass: 60 },
    { id: "live", label: "Live Stage", mics: 84, zones: 90, bass: 85 },
  ];

  const activeScene = scenes.find((s) => s.id === scene) ?? scenes[0];

  return (
    <div className="rounded-2xl border border-white/15 bg-[#111111] text-white p-7 md:p-10 shadow-2xl">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-white/10">
        <div className="flex items-center gap-3">
          <LineArrayBars active warm />
          <span className="text-xs font-mono uppercase tracking-[0.2em] text-white/75">
            {t("diagram_core")}
          </span>
        </div>

        <button
          type="button"
          onClick={() => setRemoteHelpActive((v) => !v)}
          aria-pressed={remoteHelpActive}
          className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-mono uppercase tracking-wider border transition-colors cursor-pointer ${
            remoteHelpActive
              ? "border-[#e8d3b0] bg-[#e8d3b0]/15 text-[#e8d3b0]"
              : "border-white/20 text-white/70 hover:border-white/50"
          }`}
        >
          <LifeBuoy className="w-3.5 h-3.5" />
          <span>{remoteHelpActive ? "Remote Help Active" : "Remote Help"}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-8 items-center">
        <div className="lg:col-span-5 space-y-2.5">
          <p className="text-[11px] font-mono uppercase tracking-widest text-white/40 mb-3">
            {t("diagram_inputs")}
          </p>
          {[t("diagram_consoles"), t("diagram_matrices"), t("diagram_mics")].map(
            (label) => (
              <div
                key={label}
                className="px-4 py-3 rounded-xl border border-white/10 bg-white/[0.02] text-xs font-medium text-white/85 flex items-center justify-between"
              >
                <span>{label}</span>
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              </div>
            )
          )}
        </div>

        <div className="lg:col-span-7 rounded-xl border border-white/12 bg-[#0a0a0a] p-6 space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {scenes.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setScene(s.id)}
                aria-pressed={scene === s.id}
                className={`py-2.5 px-3 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                  scene === s.id
                    ? "bg-white text-black border-white"
                    : "border-white/15 text-white/65 hover:border-white/40"
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>

          <div className="space-y-3.5">
            {[
              { name: "Microphones", val: activeScene.mics },
              { name: "Room Matrix", val: activeScene.zones },
              { name: "SubContour", val: activeScene.bass },
            ].map((ch) => (
              <div key={ch.name} className="space-y-1.5">
                <div className="flex justify-between text-[11px] text-white/60">
                  <span>{ch.name}</span>
                  <span className="font-mono">{ch.val}%</span>
                </div>
                <div className="h-1.5 rounded-full w-full bg-white/10 overflow-hidden">
                  <div
                    style={{ width: `${ch.val}%` }}
                    className="h-full rounded-full bg-white transition-all duration-500"
                  />
                </div>
              </div>
            ))}
          </div>

          {remoteHelpActive && (
            <div
              role="status"
              className="flex items-center gap-2 text-xs text-[#e8d3b0] pt-1"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>Zeal AV engineer connected remotely.</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
