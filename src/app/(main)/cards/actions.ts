"use server";

import { revalidatePath } from "next/cache";
import { del, put } from "@vercel/blob";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { cardBackgrounds } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { setSetting } from "@/lib/settings";
import { parseCardStyle } from "@/lib/render-card";
import { CARD_STYLE_KEY } from "@/lib/card-style";
import { MONTH_THEMES } from "@/lib/card-themes";
import { PREVIEW_MODE } from "@/lib/preview";

export type BackgroundState = { error?: string } | null;

// next/og can only draw JPEG/PNG/WebP — stricter than the profile-photo list.
const BG_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

export async function uploadCardBackground(
  _prev: BackgroundState,
  formData: FormData
): Promise<BackgroundState> {
  const me = await requireAdmin();

  const month = String(formData.get("month") || "").toLowerCase();
  if (!MONTH_THEMES.some((t) => t.key === month)) {
    return { error: "Pick a month for this background." };
  }
  const label = String(formData.get("label") || "").trim().slice(0, 80) || null;

  const file = formData.get("image") as File | null;
  if (!file || file.size === 0) return { error: "Choose an image to upload." };
  if (file.size > 8 * 1024 * 1024) return { error: "Image too large (max 8MB)." };
  const ext = BG_TYPES[file.type?.toLowerCase()];
  if (!ext) return { error: "Please upload a JPEG, PNG, or WebP image." };

  let url: string;
  if (PREVIEW_MODE) {
    // No blob storage in preview — keep the image inline.
    const buf = Buffer.from(await file.arrayBuffer());
    url = `data:${file.type};base64,${buf.toString("base64")}`;
  } else {
    const blob = await put(`card-backgrounds/${month}.${ext}`, file, {
      access: "public",
      addRandomSuffix: true,
    });
    url = blob.url;
  }

  await db.insert(cardBackgrounds).values({
    monthKey: month,
    label,
    url,
    createdBy: me.id,
  });
  revalidatePath("/cards");
  return null;
}

/** Save which card style the daily email should use. */
export async function setEmailCardStyle(style: string) {
  await requireAdmin();
  await setSetting(CARD_STYLE_KEY, parseCardStyle(style));
  revalidatePath("/cards");
}

export async function deleteCardBackground(id: number) {
  await requireAdmin();
  const row = await db.query.cardBackgrounds.findFirst({
    where: eq(cardBackgrounds.id, id),
  });
  if (!row) return;
  await db.delete(cardBackgrounds).where(eq(cardBackgrounds.id, id));
  if (!PREVIEW_MODE && row.url.startsWith("http")) {
    try {
      await del(row.url);
    } catch {
      // The blob may already be gone — the DB row is the source of truth.
    }
  }
  revalidatePath("/cards");
}
