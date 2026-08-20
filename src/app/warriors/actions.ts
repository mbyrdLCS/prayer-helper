"use server";

import { randomUUID } from "crypto";
import { revalidatePath } from "next/cache";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { appUsers, warriorInvites } from "@/db/schema";
import { requireApproved } from "@/lib/auth";
import { getParent } from "@/lib/parents";
import { activeWarriorInvites, claimedKids, WARRIOR_LIMIT } from "@/lib/warriors";
import { notifyWarriorApproved, sendWarriorInvite } from "@/lib/email";

export type WarriorInviteState = { error?: string } | null;

/** How the inviting parent is named in invite emails. */
async function inviterName(me: { id: string; name: string | null }): Promise<string> {
  const parent = await getParent(me.id);
  return parent?.displayName?.trim() || me.name || "A parent in the group";
}

export async function createWarriorInvite(
  _prev: WarriorInviteState,
  formData: FormData
): Promise<WarriorInviteState> {
  const me = await requireApproved();
  // Only parents with a claimed (approved) child can invite warriors.
  if (!(await claimedKids(me.id)).length) {
    return { error: "Claim your child first — then you can invite prayer warriors." };
  }
  if ((await activeWarriorInvites(me.id)).length >= WARRIOR_LIMIT) {
    return { error: `You can have up to ${WARRIOR_LIMIT} prayer warriors. Remove one to invite someone new.` };
  }

  const inviteeName = String(formData.get("name") || "").trim().slice(0, 120) || null;
  const email = String(formData.get("email") || "").trim().toLowerCase().slice(0, 254) || null;
  if (email && !/^\S+@\S+\.\S+$/.test(email)) {
    return { error: "That email doesn't look right — double-check it, or leave it blank and share the link instead." };
  }

  const token = randomUUID();
  await db.insert(warriorInvites).values({ inviterId: me.id, inviteeName, email, token });
  if (email) {
    await sendWarriorInvite({ to: email, inviterName: await inviterName(me), token });
  }
  revalidatePath("/warriors");
  return null;
}

/** Loads an invite only if it belongs to the current user. */
async function myInvite(inviteId: number, userId: string) {
  return (
    (await db.query.warriorInvites.findFirst({
      where: and(eq(warriorInvites.id, inviteId), eq(warriorInvites.inviterId, userId)),
    })) ?? null
  );
}

/** Parent confirms an accepted invite — the warrior gets full member access. */
export async function approveWarrior(inviteId: number): Promise<void> {
  const me = await requireApproved();
  const invite = await myInvite(inviteId, me.id);
  if (!invite || invite.status !== "accepted" || !invite.acceptedBy) return;

  await db
    .update(warriorInvites)
    .set({ status: "approved", decidedAt: new Date() })
    .where(eq(warriorInvites.id, invite.id));
  await db
    .update(appUsers)
    .set({ approved: true })
    .where(eq(appUsers.id, invite.acceptedBy));

  const warrior = await db.query.appUsers.findFirst({
    where: eq(appUsers.id, invite.acceptedBy),
  });
  if (warrior?.email) {
    await notifyWarriorApproved({ to: warrior.email, inviterName: await inviterName(me) });
  }
  // Their nav (in the root layout) unlocks with access — purge the layout cache.
  revalidatePath("/", "layout");
  revalidatePath("/warriors");
}

/** Parent turns down someone who accepted the invite. Frees the slot. */
export async function denyWarrior(inviteId: number): Promise<void> {
  const me = await requireApproved();
  const invite = await myInvite(inviteId, me.id);
  if (!invite || invite.status !== "accepted") return;
  await db
    .update(warriorInvites)
    .set({ status: "denied", decidedAt: new Date() })
    .where(eq(warriorInvites.id, invite.id));
  revalidatePath("/warriors");
}

/**
 * Cancels a pending invite or removes an approved warrior. Removing an
 * approved warrior also takes their access back — unless they're an admin or
 * a claiming parent in their own right (then they're a full member regardless).
 */
export async function removeWarriorInvite(inviteId: number): Promise<void> {
  const me = await requireApproved();
  const invite = await myInvite(inviteId, me.id);
  if (!invite || invite.status === "denied" || invite.status === "revoked") return;

  await db
    .update(warriorInvites)
    .set({ status: "revoked", decidedAt: new Date() })
    .where(eq(warriorInvites.id, invite.id));

  if (invite.status === "approved" && invite.acceptedBy) {
    const warrior = await db.query.appUsers.findFirst({
      where: eq(appUsers.id, invite.acceptedBy),
    });
    // Still vouched for by another parent's approved invite? Keep their access.
    const otherInvite = await db.query.warriorInvites.findFirst({
      where: and(
        eq(warriorInvites.acceptedBy, invite.acceptedBy),
        eq(warriorInvites.status, "approved")
      ),
    });
    const ownKids = warrior ? await claimedKids(warrior.id) : [];
    if (warrior && !warrior.isAdmin && !ownKids.length && !otherInvite) {
      await db
        .update(appUsers)
        .set({ approved: false })
        .where(eq(appUsers.id, warrior.id));
    }
  }
  revalidatePath("/", "layout");
  revalidatePath("/warriors");
}
