import { and, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { claims, kids, warriorInvites, type Kid, type WarriorInvite } from "@/db/schema";

/** Each parent gets at most this many prayer warriors. */
export const WARRIOR_LIMIT = 2;

/** Statuses that occupy one of the parent's warrior slots. */
const ACTIVE_STATUSES = ["pending", "accepted", "approved"] as const;

/** This parent's invites that take up a slot (denied/revoked ones don't). */
export async function activeWarriorInvites(inviterId: string): Promise<WarriorInvite[]> {
  return db
    .select()
    .from(warriorInvites)
    .where(
      and(
        eq(warriorInvites.inviterId, inviterId),
        inArray(warriorInvites.status, [...ACTIVE_STATUSES])
      )
    )
    .orderBy(warriorInvites.createdAt);
}

/** Non-hidden kids this user has an approved claim on (their own children). */
export async function claimedKids(userId: string): Promise<Kid[]> {
  const rows = await db
    .select({ kid: kids })
    .from(claims)
    .innerJoin(kids, eq(claims.kidId, kids.id))
    .where(
      and(
        eq(claims.userId, userId),
        eq(claims.status, "approved"),
        eq(kids.hidden, false)
      )
    );
  return rows.map((r) => r.kid);
}

/**
 * Kids pinned to the top of this user's Today page, every day:
 * - their own claimed children ("Your child"), and
 * - for an approved prayer warrior, the inviting parent's children ("Your family").
 */
export async function pinnedKidsForUser(
  userId: string
): Promise<{ kid: Kid; badge: string }[]> {
  const pinned = new Map<number, { kid: Kid; badge: string }>();
  for (const kid of await claimedKids(userId)) {
    pinned.set(kid.id, { kid, badge: "Your child" });
  }

  const accepted = await db
    .select()
    .from(warriorInvites)
    .where(
      and(eq(warriorInvites.acceptedBy, userId), eq(warriorInvites.status, "approved"))
    );
  for (const invite of accepted) {
    for (const kid of await claimedKids(invite.inviterId)) {
      if (!pinned.has(kid.id)) pinned.set(kid.id, { kid, badge: "Your family" });
    }
  }
  return [...pinned.values()];
}
