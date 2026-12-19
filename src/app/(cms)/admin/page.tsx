import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import {
  getAdminAllBrands,
  getAdminAllCatalogs,
  getAdminAllPartners,
  getAdminAllProjects,
  getAdminInquiries,
  getAdminTeamMembers,
  getAuthenticatedAdmin,
  getSiteSettings,
  type UiTranslationMap,
} from "@/lib/repositories/cms";
import AdminStudioClient from "@/components/admin/AdminStudioClient";
import enMessages from "../../../../messages/en.json";
import ruMessages from "../../../../messages/ru.json";
import hyMessages from "../../../../messages/hy.json";

export const dynamic = "force-dynamic";

export default async function AdminStudioPage() {
  const supabase = await createClient();
  const { data: claimsData } = await supabase.auth.getClaims();

  if (!claimsData?.claims?.sub) {
    redirect("/admin/login");
  }

  const admin = await getAuthenticatedAdmin();

  if (!admin) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] text-white flex items-center justify-center p-6">
        <div className="max-w-md w-full border border-white/15 bg-[#121212] p-8 space-y-5">
          <p className="text-xs font-mono uppercase tracking-widest text-red-400">
            Access Restricted
          </p>
          <h1 className="text-2xl font-bold">
            Your account is not listed in web_cms_admins.
          </h1>
          <p className="text-sm text-white/65 leading-relaxed">
            Zeal Control Cloud customer accounts are strictly separated from
            website CMS administrators. Sign in with an authorized Zeal AV CMS
            administrator account.
          </p>
          <div className="flex items-center gap-4 pt-2">
            <form action="/auth/signout" method="post">
              <button
                type="submit"
                className="px-5 py-2.5 bg-white text-black text-xs font-bold uppercase tracking-widest cursor-pointer"
              >
                Sign Out
              </button>
            </form>
            <Link
              href="/"
              className="text-xs font-mono uppercase tracking-widest text-white/65 hover:text-white"
            >
              Return to Site
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const [projects, partners, catalogs, brands, inquiries, settings, teamAdmins] =
    await Promise.all([
      getAdminAllProjects(),
      getAdminAllPartners(),
      getAdminAllCatalogs(),
      getAdminAllBrands(),
      getAdminInquiries(),
      getSiteSettings(),
      getAdminTeamMembers(),
    ]);

  return (
    <AdminStudioClient
      admin={admin}
      initialTeamAdmins={teamAdmins}
      initialProjects={projects}
      initialPartners={partners}
      initialCatalogs={catalogs}
      initialBrands={brands}
      initialInquiries={inquiries}
      initialGeneral={settings.general}
      initialZealControl={settings.zealControl}
      initialUiTranslations={settings.uiTranslations}
      baseDictionaries={{
        en: enMessages as UiTranslationMap,
        ru: ruMessages as UiTranslationMap,
        hy: hyMessages as UiTranslationMap,
      }}
    />
  );
}
