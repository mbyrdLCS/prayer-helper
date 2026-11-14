import { redirect } from "next/navigation";
import { desc } from "drizzle-orm";
import { db } from "@/db";
import { cardBackgrounds } from "@/db/schema";
import { today } from "@/lib/dates";
import { resolveDailyCardStyle } from "@/lib/card-style";
import { APP_NAME } from "@/lib/config";
import { requireAccess } from "@/lib/auth";
import CardDownloader from "@/components/CardDownloader";
import CardBackgroundManager from "@/components/CardBackgroundManager";

export const dynamic = "force-dynamic";

export default async function CardsPage() {
  const me = await requireAccess();
  if (!me.isAdmin) redirect("/today");

  const backgrounds = await db
    .select({
      id: cardBackgrounds.id,
      monthKey: cardBackgrounds.monthKey,
      label: cardBackgrounds.label,
      url: cardBackgrounds.url,
    })
    .from(cardBackgrounds)
    .orderBy(desc(cardBackgrounds.createdAt));

  const day = today();
  const currentMonth = [
    "january", "february", "march", "april", "may", "june",
    "july", "august", "september", "october", "november", "december",
  ][Number(day.split("-")[1]) - 1];

  const customStyles = backgrounds.map((bg) => ({
    value: `custom-${bg.id}`,
    label: `Custom — ${bg.monthKey[0].toUpperCase()}${bg.monthKey.slice(1)}${bg.label ? `: ${bg.label}` : ""}`,
  }));

  // What today's daily email will actually use — the preview opens on it.
  const emailStyle = await resolveDailyCardStyle(day);

  return (
    <div className="flex flex-col gap-6">
      <header>
        <h1 className="text-3xl font-bold">Daily Cards</h1>
        <p className="text-muted max-w-2xl">
          The site builds each day&apos;s <span className="script text-primary text-lg">{APP_NAME}</span>{" "}
          card automatically. Download today&apos;s, a whole week, or a month at
          once — already labeled and ready to post in the group.
        </p>
      </header>
      <CardDownloader today={day} customStyles={customStyles} emailStyle={emailStyle} />
      <CardBackgroundManager backgrounds={backgrounds} currentMonth={currentMonth} />
    </div>
  );
}
