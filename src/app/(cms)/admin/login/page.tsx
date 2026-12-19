"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Eye, EyeOff, KeyRound, Mail } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export default function AdminLoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"password" | "otp">("password");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [otpCode, setOtpCode] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{
    type: "error" | "info";
    text: string;
  } | null>(null);

  const handlePasswordSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    const supabase = createClient();
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (error) {
      setMessage({ type: "error", text: error.message });
      setLoading(false);
      return;
    }

    router.push("/admin");
    router.refresh();
  };

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    const supabase = createClient();
    const { error } = await supabase.auth.signInWithOtp({
      email: email.trim(),
      options: {
        shouldCreateUser: false,
        emailRedirectTo: `${window.location.origin}/auth/confirm`,
      },
    });

    if (error) {
      setMessage({ type: "error", text: error.message });
      setLoading(false);
      return;
    }

    setOtpSent(true);
    setMessage({
      type: "info",
      text: "Check your email for the sign-in link or 6-digit one-time code.",
    });
    setLoading(false);
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    const supabase = createClient();
    const { error } = await supabase.auth.verifyOtp({
      email: email.trim(),
      token: otpCode.trim(),
      type: "email",
    });

    if (error) {
      setMessage({ type: "error", text: error.message });
      setLoading(false);
      return;
    }

    router.push("/admin");
    router.refresh();
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white flex flex-col justify-between p-6 md:p-10">
      <div>
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-white/60 hover:text-white"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to zealav.com</span>
        </Link>
      </div>

      <div className="w-full max-w-md mx-auto border border-white/15 bg-[#121212] p-8 md:p-10 space-y-7">
        <div className="space-y-3">
          <div className="bg-white px-3 py-1.5 inline-flex items-center rounded-sm">
            <Image
              src="/Logo Vector.svg"
              alt="Zeal AV"
              width={104}
              height={36}
              className="h-7 w-auto"
            />
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight pt-2">
            Zeal AV CMS Studio
          </h1>
          <p className="text-xs text-white/55 leading-relaxed">
            Zero-trust administrator portal (`web_cms_admins`). Manage venue case
            studies, K-Group catalogs, partners, Zeal Control settings, and leads.
          </p>
        </div>

        <div className="grid grid-cols-2 border border-white/15 p-0.5 text-xs font-semibold">
          <button
            type="button"
            onClick={() => {
              setMode("password");
              setMessage(null);
            }}
            className={`py-2.5 flex items-center justify-center gap-1.5 cursor-pointer ${
              mode === "password" ? "bg-white text-black" : "text-white/65"
            }`}
          >
            <KeyRound className="w-3.5 h-3.5" />
            <span>Password</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("otp");
              setMessage(null);
            }}
            className={`py-2.5 flex items-center justify-center gap-1.5 cursor-pointer ${
              mode === "otp" ? "bg-white text-black" : "text-white/65"
            }`}
          >
            <Mail className="w-3.5 h-3.5" />
            <span>Email Code / Link</span>
          </button>
        </div>

        {mode === "password" ? (
          <form onSubmit={handlePasswordSignIn} className="space-y-5">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="cms-email"
                className="text-xs font-semibold uppercase tracking-wider text-white/65"
              >
                Admin Email
              </label>
              <input
                id="cms-email"
                name="email"
                type="email"
                required
                autoComplete="username"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="aram@zealav.com"
                className="min-h-[48px] px-3.5 py-2.5 bg-white/[0.05] border border-white/20 focus:border-white text-white text-base"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="cms-password"
                  className="text-xs font-semibold uppercase tracking-wider text-white/65"
                >
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="inline-flex items-center gap-1 text-[11px] text-white/55 hover:text-white cursor-pointer"
                >
                  {showPassword ? (
                    <>
                      <EyeOff className="w-3.5 h-3.5" />
                      <span>Hide</span>
                    </>
                  ) : (
                    <>
                      <Eye className="w-3.5 h-3.5" />
                      <span>Show</span>
                    </>
                  )}
                </button>
              </div>
              <input
                id="cms-password"
                name="password"
                type={showPassword ? "text" : "password"}
                required
                autoComplete="current-password"
                enterKeyHint="done"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="min-h-[48px] px-3.5 py-2.5 bg-white/[0.05] border border-white/20 focus:border-white text-white text-base"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full min-h-[48px] bg-white text-black text-xs font-bold uppercase tracking-widest hover:bg-white/90 disabled:opacity-50 cursor-pointer"
            >
              {loading ? "Signing in..." : "Sign In to CMS"}
            </button>
          </form>
        ) : !otpSent ? (
          <form onSubmit={handleSendOtp} className="space-y-5">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="cms-otp-email"
                className="text-xs font-semibold uppercase tracking-wider text-white/65"
              >
                Admin Email
              </label>
              <input
                id="cms-otp-email"
                type="email"
                required
                autoComplete="email"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="aram@zealav.com"
                className="min-h-[48px] px-3.5 py-2.5 bg-white/[0.05] border border-white/20 focus:border-white text-white text-base"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full min-h-[48px] bg-white text-black text-xs font-bold uppercase tracking-widest hover:bg-white/90 disabled:opacity-50 cursor-pointer"
            >
              {loading ? "Sending..." : "Send Magic Link / Code"}
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp} className="space-y-5">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="cms-otp-code"
                className="text-xs font-semibold uppercase tracking-wider text-white/65"
              >
                One-Time Code (from email)
              </label>
              <input
                id="cms-otp-code"
                type="text"
                required
                inputMode="numeric"
                autoComplete="one-time-code"
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value)}
                className="min-h-[48px] px-3.5 py-2.5 bg-white/[0.05] border border-white/20 focus:border-white text-white font-mono tracking-widest text-base"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full min-h-[48px] bg-white text-black text-xs font-bold uppercase tracking-widest hover:bg-white/90 disabled:opacity-50 cursor-pointer"
            >
              {loading ? "Verifying..." : "Verify & Open Studio"}
            </button>
            <button
              type="button"
              onClick={() => setOtpSent(false)}
              className="w-full text-xs text-white/55 hover:text-white underline cursor-pointer"
            >
              Use a different email
            </button>
          </form>
        )}

        {message && (
          <div
            role="status"
            className={`p-3.5 text-xs border ${
              message.type === "error"
                ? "border-red-500/40 bg-red-500/10 text-red-300"
                : "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
            }`}
          >
            {message.text}
          </div>
        )}
      </div>

      <p className="text-center text-[11px] font-mono text-white/35">
        Isolated under public.web_cms_* · Zeal AV Solutions
      </p>
    </div>
  );
}
