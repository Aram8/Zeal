import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import {
  clearMemoryCmsCache,
  getAuthenticatedAdmin,
} from "@/lib/repositories/cms";

export async function POST() {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  clearMemoryCmsCache();
  revalidateTag("cms-projects", "max");
  revalidateTag("cms-brands", "max");
  revalidateTag("cms-partners", "max");
  revalidateTag("cms-catalogs", "max");
  revalidateTag("cms-settings", "max");
  revalidatePath("/", "layout");

  return NextResponse.json({ revalidated: true, at: new Date().toISOString() });
}
