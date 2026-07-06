import { renderCardImage, CARD_DATE_RE, parseCardStyle } from "@/lib/render-card";
import { resolveDailyCardStyle } from "@/lib/card-style";
import { today } from "@/lib/dates";

export const dynamic = "force-dynamic";

/**
 * Diagnostic: renders a card exactly like /api/card/[date] but authorized by
 * CRON_SECRET instead of a Clerk session, so card layout can be verified
 * headlessly (e.g. after changing how custom backgrounds are drawn).
 */
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) {
    return new Response("Unauthorized", { status: 401 });
  }
  const url = new URL(req.url);
  const date = url.searchParams.get("date") || today();
  if (!CARD_DATE_RE.test(date)) return new Response("Bad date", { status: 400 });
  // No ?style= → render what the daily email would send for this date.
  const styleParam = url.searchParams.get("style");
  const style = styleParam ? parseCardStyle(styleParam) : await resolveDailyCardStyle(date);
  const img = await renderCardImage(date, url.searchParams.get("theme"), style);
  return new Response(img.body, {
    status: 200,
    headers: { "Content-Type": "image/png" },
  });
}
