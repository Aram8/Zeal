"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Check, Mail, MapPin, MessageCircle } from "lucide-react";
import type { GeneralSettings } from "@/lib/types/cms";

export default function DirectContactActions({
  settings,
}: {
  settings: GeneralSettings;
}) {
  const t = useTranslations("Contact");
  const [copied, setCopied] = useState(false);

  const copyEmail = () => {
    navigator.clipboard.writeText(settings.email);
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
  };

  return (
    <div className="flex flex-col gap-4">
      <button
        type="button"
        onClick={copyEmail}
        className="w-full text-left group flex items-start gap-5 p-6 border border-black/15 hover:border-black transition-colors cursor-pointer bg-white"
      >
        <div
          className={`w-11 h-11 flex items-center justify-center shrink-0 transition-colors ${
            copied ? "bg-emerald-600 text-white" : "bg-black text-white"
          }`}
        >
          {copied ? <Check className="w-4 h-4" /> : <Mail className="w-4 h-4" />}
        </div>
        <div>
          <p className="text-xs font-mono uppercase tracking-widest text-black/50 mb-1">
            {copied ? t("copied") : t("email_us")}
          </p>
          <p className="text-base font-bold">{settings.email}</p>
        </div>
      </button>

      <a
        href={settings.whatsapp}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-start gap-5 p-6 border border-black/15 hover:border-black transition-colors bg-white"
      >
        <div className="w-11 h-11 bg-black text-white flex items-center justify-center shrink-0">
          <MessageCircle className="w-4 h-4" />
        </div>
        <div>
          <p className="text-xs font-mono uppercase tracking-widest text-black/50 mb-1">
            {t("whatsapp")}
          </p>
          <p className="text-base font-bold">{settings.phone}</p>
        </div>
      </a>

      <div className="flex items-start gap-5 p-6 border border-black/12 bg-[#f7f7f6]">
        <div className="w-11 h-11 bg-black/10 text-black flex items-center justify-center shrink-0">
          <MapPin className="w-4 h-4" />
        </div>
        <div>
          <p className="text-xs font-mono uppercase tracking-widest text-black/50 mb-1">
            {t("head_office")}
          </p>
          <p className="text-sm font-medium text-black/80 leading-relaxed">
            {settings.hq_address}
          </p>
        </div>
      </div>
    </div>
  );
}
