import { eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { appUsers, parents, type Parent } from "@/db/schema";

/** Make sure a parent profile row exists for a user. Idempotent. */
export async function ensureParentProfile(userId: string): Promise<void> {
  await db.insert(parents).values({ userId }).onConflictDoNothing();
}

export async function getParent(userId: string): Promise<Parent | null> {
  return (
    (await db.query.parents.findFirst({ where: eq(parents.userId, userId) })) ??
    null
  );
}

/** How a parent is shown publicly — their chosen name, or anonymous. */
export function parentDisplayName(p: Pick<Parent, "displayName">): string {
  return p.displayName?.trim() || "A parent in the group";
}

/**
 * Account pictures keyed by user id — the fallback avatar for parents who
 * haven't uploaded a profile photo yet.
 */
export async function accountImageByUserId(
  userIds: string[]
): Promise<Map<string, string | null>> {
  const ids = [...new Set(userIds)];
  if (!ids.length) return new Map();
  const rows = await db
    .select({ id: appUsers.id, imageUrl: appUsers.imageUrl })
    .from(appUsers)
    .where(inArray(appUsers.id, ids));
  return new Map(rows.map((r) => [r.id, r.imageUrl]));
}
