import { inArray } from "drizzle-orm";
import { db } from "@/db";
import { appUsers, parents, type AppUser } from "@/db/schema";
import { getParent } from "@/lib/parents";

/** Never show a raw email address as someone's name. */
function looksLikeEmail(s: string | null | undefined): boolean {
  return !!s && s.includes("@");
}

/**
 * Name to snapshot onto a new comment: the commenter's parent profile name
 * first, then their account name — but never their email address.
 */
export async function commentAuthorName(me: AppUser): Promise<string> {
  const parent = await getParent(me.id);
  const parentName = parent?.displayName?.trim();
  if (parentName) return parentName;
  if (me.name && !looksLikeEmail(me.name)) return me.name;
  return "Member";
}

export type CommentAuthor = { name: string; photoUrl: string | null };

/**
 * Live name + photo for a batch of commenters, keyed by user id. Prefers the
 * parent profile (displayName/photoUrl), falls back to the account
 * (name/imageUrl), so old comments pick up profile updates too.
 */
export async function commentAuthorsByUserId(
  userIds: string[]
): Promise<Map<string, CommentAuthor>> {
  const map = new Map<string, CommentAuthor>();
  const ids = [...new Set(userIds)];
  if (ids.length === 0) return map;

  const [users, parentRows] = await Promise.all([
    db
      .select({ id: appUsers.id, name: appUsers.name, imageUrl: appUsers.imageUrl })
      .from(appUsers)
      .where(inArray(appUsers.id, ids)),
    db
      .select({
        userId: parents.userId,
        displayName: parents.displayName,
        photoUrl: parents.photoUrl,
      })
      .from(parents)
      .where(inArray(parents.userId, ids)),
  ]);
  const parentsById = new Map(parentRows.map((p) => [p.userId, p]));

  for (const u of users) {
    const p = parentsById.get(u.id);
    const accountName = !looksLikeEmail(u.name) ? u.name : null;
    map.set(u.id, {
      name: p?.displayName?.trim() || accountName || "Member",
      photoUrl: p?.photoUrl || u.imageUrl || null,
    });
  }
  return map;
}

/** Author info for one comment, falling back to its stored snapshot. */
export function commentAuthor(
  c: { userId: string; authorName: string | null },
  authors: Map<string, CommentAuthor>
): CommentAuthor {
  const live = authors.get(c.userId);
  if (live) return live;
  const snapshot = c.authorName?.trim();
  return {
    name: snapshot && !looksLikeEmail(snapshot) ? snapshot : "Member",
    photoUrl: null,
  };
}
