import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { cardBackgrounds } from "@/db/schema";
import { getSetting } from "@/lib/settings";
import { CARD_STYLES } from "@/lib/render-card";
import { resolveTheme } from "@/lib/card-themes";

/** Settings key: the card style the daily email uses (admin-saved on /cards). */
export const CARD_STYLE_KEY = "card_style";

const CUSTOM_STYLE_RE = /^custom-(\d+)$/;

/**
 * Which style the daily card (email) should use for a given day.
 * The admin's saved pick wins; a saved custom background is month-specific,
 * so it only applies while it still exists and matches the day's month.
 * Otherwise: the newest upload for that month, then the built-in "soft" look.
 */
export async function resolveDailyCardStyle(day: string): Promise<string> {
  const saved = (await getSetting(CARD_STYLE_KEY))?.trim() || null;
  if (saved && (CARD_STYLES as string[]).includes(saved)) return saved;

  const monthKey = resolveTheme(day).key;
  const custom = saved ? CUSTOM_STYLE_RE.exec(saved) : null;
  if (custom) {
    const row = await db.query.cardBackgrounds.findFirst({
      where: eq(cardBackgrounds.id, Number(custom[1])),
    });
    if (row && row.monthKey === monthKey) return `custom-${row.id}`;
  }

  const [latest] = await db
    .select({ id: cardBackgrounds.id })
    .from(cardBackgrounds)
    .where(eq(cardBackgrounds.monthKey, monthKey))
    .orderBy(desc(cardBackgrounds.createdAt))
    .limit(1);
  return latest ? `custom-${latest.id}` : "soft";
}
