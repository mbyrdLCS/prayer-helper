"use server";

import { revalidatePath } from "next/cache";
import { and, eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { warriorInvites } from "@/db/schema";
import { syncCurrentUser } from "@/lib/auth";

/**
 * The invitee (signed in, but not necessarily approved yet) accepts a warrior
 * invite. The inviting parent still has to approve them before they get access.
 */
export async function acceptWarriorInvite(token: string): Promise<void> {
  const me = await syncCurrentUser();
  if (!me) redirect("/sign-in");

  const invite = await db.query.warriorInvites.findFirst({
    where: eq(warriorInvites.token, token),
  });
  if (!invite) return;
  if (invite.inviterId === me.id) return; // can't be your own prayer warrior
  if (invite.status !== "pending") return;

  await db
    .update(warriorInvites)
    .set({ status: "accepted", acceptedBy: me.id, acceptedAt: new Date() })
    // Status re-checked in the WHERE so two racing accepts can't both win.
    .where(and(eq(warriorInvites.id, invite.id), eq(warriorInvites.status, "pending")));
  revalidatePath(`/invite/${token}`);
  revalidatePath("/warriors");
}
