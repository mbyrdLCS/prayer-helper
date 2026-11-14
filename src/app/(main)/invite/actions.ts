"use server";

import { revalidatePath } from "next/cache";
import { and, eq, inArray } from "drizzle-orm";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { appUsers, warriorInvites } from "@/db/schema";
import { syncCurrentUser } from "@/lib/auth";
import { notifyWarriorJoined } from "@/lib/email";

/**
 * The invitee accepts a warrior invite. The parent already vouched for them
 * by sending the invite, so accepting grants member access right away —
 * there is no second approval step.
 */
export async function acceptWarriorInvite(token: string): Promise<void> {
  const me = await syncCurrentUser();
  if (!me) redirect("/sign-in");

  const invite = await db.query.warriorInvites.findFirst({
    where: eq(warriorInvites.token, token),
  });
  if (!invite) return;
  if (invite.inviterId === me.id) return; // can't be your own prayer warrior

  const claimable =
    invite.status === "pending" ||
    // Self-heal invites stuck in "accepted" from before auto-approval shipped.
    (invite.status === "accepted" && invite.acceptedBy === me.id);
  if (!claimable) return;

  const updated = await db
    .update(warriorInvites)
    .set({
      status: "approved",
      acceptedBy: me.id,
      acceptedAt: new Date(),
      decidedAt: new Date(),
    })
    // Status re-checked in the WHERE so two racing accepts can't both win.
    .where(
      and(
        eq(warriorInvites.id, invite.id),
        inArray(warriorInvites.status, ["pending", "accepted"])
      )
    )
    .returning({ id: warriorInvites.id });
  if (!updated.length) return;

  await db.update(appUsers).set({ approved: true }).where(eq(appUsers.id, me.id));

  // Let the parent know their prayer warrior is in. Never blocks the accept.
  const inviter = await db.query.appUsers.findFirst({
    where: eq(appUsers.id, invite.inviterId),
  });
  if (inviter?.email) {
    await notifyWarriorJoined({
      to: inviter.email,
      warriorName: me.name || me.email || "Your prayer warrior",
    });
  }

  // Their nav (in the root layout) unlocks with access — purge the layout cache.
  revalidatePath("/", "layout");
  redirect("/today");
}
