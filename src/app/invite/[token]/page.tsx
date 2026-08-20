import Link from "next/link";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { appUsers, warriorInvites } from "@/db/schema";
import { syncCurrentUser, hasAccess } from "@/lib/auth";
import { getParent, parentDisplayName } from "@/lib/parents";
import { APP_NAME } from "@/lib/config";
import SubmitButton from "@/components/SubmitButton";
import { acceptWarriorInvite } from "../actions";

export const dynamic = "force-dynamic";

/**
 * Landing page for a prayer-warrior invite link. Public (a brand-new invitee
 * has no account yet) and deliberately NOT behind requireAccess — the whole
 * point is that the invitee doesn't have access yet. No kid names appear
 * here until the parent approves.
 */
export default async function InvitePage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const me = await syncCurrentUser();

  const invite = await db.query.warriorInvites.findFirst({
    where: eq(warriorInvites.token, token),
  });

  const inviterParent = invite ? await getParent(invite.inviterId) : null;
  const inviterUser = invite
    ? await db.query.appUsers.findFirst({ where: eq(appUsers.id, invite.inviterId) })
    : null;
  const inviter =
    (inviterParent && parentDisplayName(inviterParent)) ||
    inviterUser?.name ||
    "A parent in the group";

  // Not signed in yet: walk them straight into account creation, with the
  // invite link as the return stop. Clerk honors ?redirect_url over the
  // configured fallback redirect, so they land back here to accept.
  if (!me) {
    const back = encodeURIComponent(`/invite/${token}`);
    const live =
      invite && ["pending", "accepted", "approved"].includes(invite.status);
    return (
      <div className="max-w-lg mx-auto flex flex-col items-center gap-6 text-center py-8">
        <h1 className="script text-5xl text-primary">{APP_NAME}</h1>
        {live ? (
          <div className="card p-8 flex flex-col gap-4 items-center">
            <h2 className="font-semibold text-xl">
              {inviter} invited you to be a prayer warrior
            </h2>
            <p className="text-foreground/80">
              {APP_NAME} is a small private group of parents and friends who
              pray for their kids by name, every day. Create a free account —
              it takes about a minute — and you&apos;ll come right back here to
              accept the invitation.
            </p>
            <Link
              href={`/sign-up?redirect_url=${back}`}
              className="px-6 py-3 rounded-lg bg-primary text-white font-semibold hover:opacity-90"
            >
              Create your account
            </Link>
            <Link
              href={`/sign-in?redirect_url=${back}`}
              className="text-sm text-primary underline"
            >
              I already have an account — sign in
            </Link>
          </div>
        ) : (
          <div className="card p-8 flex flex-col gap-3 items-center">
            <h2 className="font-semibold text-xl">This invite isn&apos;t available</h2>
            <p className="text-muted">
              The link may have already been used, or the invitation was
              withdrawn. Ask the person who invited you to send a fresh one.
            </p>
          </div>
        )}
      </div>
    );
  }

  const mine = invite?.acceptedBy === me.id;
  const usable =
    invite &&
    invite.inviterId !== me.id &&
    (invite.status === "pending" || (mine && invite.status !== "revoked"));

  return (
    <div className="max-w-lg mx-auto flex flex-col items-center gap-6 text-center py-8">
      <h1 className="script text-5xl text-primary">{APP_NAME}</h1>

      {!invite || !usable ? (
        <div className="card p-8 flex flex-col gap-3 items-center">
          <h2 className="font-semibold text-xl">This invite isn&apos;t available</h2>
          <p className="text-muted">
            The link may have already been used, or the invitation was withdrawn.
            Ask the person who invited you to send a fresh one.
          </p>
          {hasAccess(me) && (
            <Link href="/today" className="text-primary underline">
              Go to today&apos;s prayer
            </Link>
          )}
        </div>
      ) : invite.status === "pending" ? (
        <div className="card p-8 flex flex-col gap-4 items-center">
          <h2 className="font-semibold text-xl">
            {inviter} invited you to be a prayer warrior
          </h2>
          <p className="text-foreground/80">
            {APP_NAME} is a small private group of parents and friends who pray
            for their kids by name, every day. Accept below, and once {inviter}{" "}
            confirms it&apos;s you, you&apos;ll see their child — and all the
            kids the group lifts up — each day.
          </p>
          <form action={acceptWarriorInvite.bind(null, token)}>
            <SubmitButton
              pendingText="Accepting…"
              className="px-6 py-3 rounded-lg bg-primary text-white font-semibold hover:opacity-90 disabled:opacity-60"
            >
              Accept the invitation
            </SubmitButton>
          </form>
        </div>
      ) : invite.status === "approved" ? (
        <div className="card p-8 flex flex-col gap-3 items-center">
          <h2 className="font-semibold text-xl">You&apos;re in! 💛</h2>
          <p className="text-foreground/80">
            {inviter} approved you. Their child is pinned to your Today page,
            along with all the kids our group prays for.
          </p>
          <Link
            href="/today"
            className="px-6 py-3 rounded-lg bg-primary text-white font-semibold hover:opacity-90"
          >
            Start praying
          </Link>
        </div>
      ) : invite.status === "accepted" ? (
        <div className="card p-8 flex flex-col gap-3 items-center">
          <h2 className="font-semibold text-xl">Almost there ⏳</h2>
          <p className="text-muted">
            You&apos;ve accepted the invitation. As soon as {inviter} confirms
            it&apos;s you, you&apos;ll get access — check back soon.
          </p>
        </div>
      ) : (
        <div className="card p-8 flex flex-col gap-3 items-center">
          <h2 className="font-semibold text-xl">This invite isn&apos;t available</h2>
          <p className="text-muted">
            Ask the person who invited you to send a fresh invitation.
          </p>
        </div>
      )}
    </div>
  );
}
