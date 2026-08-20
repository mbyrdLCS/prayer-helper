import Link from "next/link";
import { inArray } from "drizzle-orm";
import { db } from "@/db";
import { appUsers } from "@/db/schema";
import { requireAccess } from "@/lib/auth";
import { activeWarriorInvites, claimedKids, WARRIOR_LIMIT } from "@/lib/warriors";
import { kidName } from "@/lib/kids";
import SubmitButton from "@/components/SubmitButton";
import WarriorInviteForm from "@/components/WarriorInviteForm";
import CopyLinkButton from "@/components/CopyLinkButton";
import { approveWarrior, denyWarrior, removeWarriorInvite } from "./actions";

export const dynamic = "force-dynamic";

export default async function WarriorsPage() {
  const me = await requireAccess();
  const myKids = await claimedKids(me.id);

  if (!myKids.length) {
    return (
      <div className="max-w-lg mx-auto text-center card p-8 flex flex-col gap-3">
        <h1 className="font-semibold text-xl">Prayer warriors</h1>
        <p className="text-muted">
          Prayer warriors are for parents with a claimed child. Once an admin
          approves your claim, you can invite up to {WARRIOR_LIMIT} trusted
          people to pray alongside you.
        </p>
        <Link href="/kids" className="text-primary underline">
          Find your child on the list
        </Link>
      </div>
    );
  }

  const invites = await activeWarriorInvites(me.id);
  const warriorIds = invites.map((i) => i.acceptedBy).filter((id): id is string => !!id);
  const warriors = warriorIds.length
    ? await db.select().from(appUsers).where(inArray(appUsers.id, warriorIds))
    : [];
  const warriorById = new Map(warriors.map((w) => [w.id, w]));
  const kidNames = myKids.map((k) => kidName(k)).join(" & ");

  return (
    <div className="max-w-2xl mx-auto flex flex-col gap-6">
      <header className="text-center">
        <h1 className="display font-semibold text-3xl">Prayer warriors</h1>
        <p className="text-muted mt-2">
          Invite up to {WARRIOR_LIMIT} trusted people — a grandparent, a close
          friend — to pray for {kidNames} and all our kids, every day. You
          approve each person before they see anything.
        </p>
      </header>

      <ul className="flex flex-col gap-3">
        {invites.map((invite) => {
          const warrior = invite.acceptedBy ? warriorById.get(invite.acceptedBy) : null;
          const label =
            warrior?.name || invite.inviteeName || invite.email || "Invited friend";
          return (
            <li key={invite.id} className="card p-4 flex flex-wrap items-center gap-3">
              <div className="flex-1 min-w-40">
                <p className="font-semibold">{label}</p>
                {invite.status === "pending" && (
                  <p className="text-sm text-muted">
                    {invite.email
                      ? "Invite emailed — waiting for them to accept."
                      : "Waiting for them to accept — share the link below."}
                  </p>
                )}
                {invite.status === "accepted" && (
                  <p className="text-sm text-accent font-semibold">
                    Accepted the invite — approve them to give access.
                  </p>
                )}
                {invite.status === "approved" && (
                  <p className="text-sm text-muted">Praying with you every day. 💛</p>
                )}
              </div>

              {invite.status === "pending" && (
                <CopyLinkButton path={`/invite/${invite.token}`} />
              )}
              {invite.status === "accepted" && (
                <>
                  <form action={approveWarrior.bind(null, invite.id)}>
                    <SubmitButton
                      pendingText="Approving…"
                      className="px-4 py-2 rounded-lg bg-primary text-white text-sm font-semibold hover:opacity-90 disabled:opacity-60"
                    >
                      Approve
                    </SubmitButton>
                  </form>
                  <form action={denyWarrior.bind(null, invite.id)}>
                    <SubmitButton
                      pendingText="…"
                      className="px-4 py-2 rounded-lg border border-border text-sm font-semibold text-muted hover:bg-background"
                    >
                      Deny
                    </SubmitButton>
                  </form>
                </>
              )}
              {invite.status !== "accepted" && (
                <form action={removeWarriorInvite.bind(null, invite.id)}>
                  <SubmitButton
                    pendingText="Removing…"
                    className="px-3 py-2 rounded-lg text-sm text-muted hover:text-primary"
                  >
                    {invite.status === "approved" ? "Remove" : "Cancel"}
                  </SubmitButton>
                </form>
              )}
            </li>
          );
        })}
      </ul>

      {invites.length < WARRIOR_LIMIT ? (
        <section className="card p-5 flex flex-col gap-3">
          <h2 className="font-semibold text-lg">
            Invite a prayer warrior{" "}
            <span className="text-muted font-normal">
              ({WARRIOR_LIMIT - invites.length} of {WARRIOR_LIMIT} spots open)
            </span>
          </h2>
          <WarriorInviteForm />
        </section>
      ) : (
        <p className="text-center text-sm text-muted">
          Both prayer warrior spots are filled. Remove someone to invite another.
        </p>
      )}
    </div>
  );
}
