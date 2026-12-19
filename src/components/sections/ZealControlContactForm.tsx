"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { ArrowUpRight } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export default function ZealControlContactForm() {
  const t = useTranslations("Contact");
  const tZc = useTranslations("ZealControl");
  const locale = useLocale();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [message, setMessage] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (honeypot) return;

    setStatus("submitting");

    try {
      const supabase = createClient();
      const { error: dbError } = await supabase.from("web_cms_inquiries").insert({
        inquiry_type: "zeal_control",
        full_name: fullName.trim(),
        email: email.trim(),
        phone: "",
        company_or_venue: company.trim(),
        country: "",
        space_type: "zeal_control",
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
              subject: `[Zeal Control Partner Inquiry] ${company || fullName}`,
              from_name: "ZealAV Website",
              name: fullName.trim(),
              email: email.trim(),
              company: company.trim(),
              track: "zeal_control",
              message: message.trim(),
            }),
          });
          const json = await res.json();
          emailOk = Boolean(json?.success);
        } catch {
          // DB record preserved
        }
      }

      if (dbError && !emailOk) {
        setStatus("error");
        return;
      }

      setStatus("success");
      setFullName("");
      setEmail("");
      setCompany("");
      setMessage("");
    } catch {
      setStatus("error");
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      method="POST"
      className="bg-[#111111] text-white rounded-2xl border border-white/15 p-7 md:p-10 space-y-6"
    >
      <div className="visually-hidden" aria-hidden="true">
        <label htmlFor="zc-hp">Website</label>
        <input
          id="zc-hp"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="zc-name"
            className="text-[11px] font-semibold uppercase tracking-wider text-white/60"
          >
            {t("full_name")} *
          </label>
          <input
            id="zc-name"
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
            htmlFor="zc-email"
            className="text-[11px] font-semibold uppercase tracking-wider text-white/60"
          >
            {t("email_address")} *
          </label>
          <input
            id="zc-email"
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
            htmlFor="zc-company"
            className="text-[11px] font-semibold uppercase tracking-wider text-white/60"
          >
            {t("company_or_venue")}
          </label>
          <input
            id="zc-company"
            type="text"
            autoComplete="organization"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            className="min-h-[46px] px-3.5 py-2.5 rounded-lg bg-white/[0.04] border border-white/20 focus:border-white text-white text-base"
          />
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="zc-message"
          className="text-[11px] font-semibold uppercase tracking-wider text-white/60"
        >
          {tZc("form_hardware_label")} *
        </label>
        <textarea
          id="zc-message"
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
