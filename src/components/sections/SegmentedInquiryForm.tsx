"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { Check, ArrowUpRight } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { InquiryType } from "@/lib/types/cms";

const VALID_TRACKS: InquiryType[] = [
  "conference_venue",
  "residential",
  "hospitality_venue",
  "dealer_partner",
  "zeal_control",
  "architect",
];

export default function SegmentedInquiryForm({
  defaultTrack = "conference_venue",
  dark = false,
}: {
  defaultTrack?: InquiryType;
  dark?: boolean;
}) {
  const t = useTranslations("Contact");
  const locale = useLocale();
  const searchParams = useSearchParams();

  const [track, setTrack] = useState<InquiryType>(defaultTrack);

  useEffect(() => {
    const paramTrack = searchParams.get("track") as InquiryType | null;
    if (paramTrack && VALID_TRACKS.includes(paramTrack)) {
      setTrack(paramTrack);
    }
  }, [searchParams]);

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [companyOrVenue, setCompanyOrVenue] = useState("");
  const [country, setCountry] = useState("");
  const [message, setMessage] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");

  const tracks: { value: InquiryType; label: string }[] = [
    { value: "conference_venue", label: t("track_conference") },
    { value: "residential", label: t("track_residential") },
    { value: "hospitality_venue", label: t("track_hospitality") },
    { value: "dealer_partner", label: t("track_dealer") },
    { value: "zeal_control", label: t("track_zeal_control") },
    { value: "architect", label: t("track_architect") },
  ];

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (honeypot) return;

    setStatus("submitting");

    try {
      const supabase = createClient();
      const { error: dbError } = await supabase.from("web_cms_inquiries").insert({
        inquiry_type: track,
        full_name: fullName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        company_or_venue: companyOrVenue.trim(),
        country: country.trim(),
        space_type: track,
        message: message.trim(),
        locale,
      });

      const web3Key = process.env.NEXT_PUBLIC_WEB3FORMS_KEY;
      let emailOk = false;
      if (web3Key) {
        try {
          const res = await fetch("https://api.web3forms.com/submit", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Accept: "application/json",
            },
            body: JSON.stringify({
              access_key: web3Key,
              subject: `[ZealAV · ${track}] ${companyOrVenue || fullName}`,
              from_name: "ZealAV Website",
              name: fullName.trim(),
              email: email.trim(),
              phone: phone.trim(),
              company: companyOrVenue.trim(),
              country: country.trim(),
              track,
              message: message.trim(),
            }),
          });
          const json = await res.json();
          emailOk = Boolean(json?.success);
        } catch {
          // DB record still saved
        }
      }

      if (dbError && !emailOk) {
        setStatus("error");
        return;
      }

      setStatus("success");
      setFullName("");
      setEmail("");
      setPhone("");
      setCompanyOrVenue("");
      setCountry("");
      setMessage("");
    } catch {
      setStatus("error");
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      method="POST"
      className={`bg-[#0a0a0a] text-white rounded-2xl ${
        dark ? "border border-white/15" : "shadow-2xl"
      } p-7 md:p-11 space-y-7`}
    >
      <div className="visually-hidden" aria-hidden="true">
        <label htmlFor="zeal-website-hp">Website</label>
        <input
          id="zeal-website-hp"
          name="website_hp"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
        />
      </div>

      <fieldset className="space-y-2.5">
        <legend className="text-[11px] font-mono uppercase tracking-[0.2em] text-white/55 mb-2">
          {t("track_legend")}
        </legend>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {tracks.map((item) => {
            const checked = track === item.value;
            const inputId = `inquiry-track-${item.value}`;
            return (
              <div key={item.value} className="relative">
                <input
                  id={inputId}
                  type="radio"
                  name="inquiry_type"
                  value={item.value}
                  checked={checked}
                  onChange={() => setTrack(item.value)}
                  className="visually-hidden"
                />
                <label
                  htmlFor={inputId}
                  className={`flex items-center justify-between gap-2 px-4 py-3 min-h-[46px] rounded-lg border text-xs font-semibold cursor-pointer transition-colors ${
                    checked
                      ? "bg-white text-black border-white"
                      : "bg-white/[0.03] text-white/80 border-white/15 hover:border-white/40"
                  }`}
                >
                  <span>{item.label}</span>
                  {checked && <Check className="w-3.5 h-3.5 shrink-0" />}
                </label>
              </div>
            );
          })}
        </div>
      </fieldset>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="inquiry-name"
            className="text-[11px] font-semibold uppercase tracking-wider text-white/60"
          >
            {t("full_name")} *
          </label>
          <input
            id="inquiry-name"
            name="full_name"
            type="text"
            required
            autoComplete="name"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="min-h-[46px] px-3.5 py-2.5 rounded-lg bg-white/[0.04] border border-white/20 focus:border-white text-white text-base"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="inquiry-email"
            className="text-[11px] font-semibold uppercase tracking-wider text-white/60"
          >
            {t("email_address")} *
          </label>
          <input
            id="inquiry-email"
            name="email"
            type="email"
            required
            autoComplete="email"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="min-h-[46px] px-3.5 py-2.5 rounded-lg bg-white/[0.04] border border-white/20 focus:border-white text-white text-base"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="inquiry-company"
            className="text-[11px] font-semibold uppercase tracking-wider text-white/60"
          >
            {t("company_or_venue")}
          </label>
          <input
            id="inquiry-company"
            name="company_or_venue"
            type="text"
            autoComplete="organization"
            value={companyOrVenue}
            onChange={(e) => setCompanyOrVenue(e.target.value)}
            className="min-h-[46px] px-3.5 py-2.5 rounded-lg bg-white/[0.04] border border-white/20 focus:border-white text-white text-base"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="inquiry-country"
              className="text-[11px] font-semibold uppercase tracking-wider text-white/60"
            >
              {t("country")}
            </label>
            <input
              id="inquiry-country"
              name="country"
              type="text"
              autoComplete="country-name"
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              className="min-h-[46px] px-3.5 py-2.5 rounded-lg bg-white/[0.04] border border-white/20 focus:border-white text-white text-base"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="inquiry-phone"
              className="text-[11px] font-semibold uppercase tracking-wider text-white/60"
            >
              {t("phone")}
            </label>
            <input
              id="inquiry-phone"
              name="phone"
              type="tel"
              autoComplete="tel"
              inputMode="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="min-h-[46px] px-3.5 py-2.5 rounded-lg bg-white/[0.04] border border-white/20 focus:border-white text-white text-base"
            />
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="inquiry-message"
          className="text-[11px] font-semibold uppercase tracking-wider text-white/60"
        >
          {t("message")} *
        </label>
        <textarea
          id="inquiry-message"
          name="message"
          required
          rows={3}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className="px-3.5 py-2.5 rounded-lg bg-white/[0.04] border border-white/20 focus:border-white text-white text-base resize-y"
        />
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <button
          type="submit"
          disabled={status === "submitting"}
          className="inline-flex items-center gap-2 min-h-[48px] px-7 py-3 bg-white text-black text-xs font-bold uppercase tracking-widest rounded-lg hover:bg-white/90 disabled:opacity-50 cursor-pointer"
        >
          <span>
            {status === "submitting" ? t("button_sending") : t("button_send")}
          </span>
          <ArrowUpRight className="w-4 h-4" />
        </button>

        <div role="status" aria-live="polite" className="text-xs">
          {status === "success" && (
            <span className="text-emerald-400">{t("success_msg")}</span>
          )}
          {status === "error" && (
            <span className="text-red-400">{t("error_msg")}</span>
          )}
        </div>
      </div>
    </form>
  );
}
