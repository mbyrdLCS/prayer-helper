import { and, eq, isNotNull, or } from "drizzle-orm";
import { db } from "@/db";
import { appUsers } from "@/db/schema";
import { renderCardImage } from "@/lib/render-card";
import { resolveDailyCardStyle } from "@/lib/card-style";
import { getDayPrayer } from "@/lib/rotation";
import { today, prettyDate } from "@/lib/dates";
import { APP_NAME } from "@/lib/config";
import { PREVIEW_MODE } from "@/lib/preview";

const RESEND_API_KEY = process.env.RESEND_API_KEY;
const RESEND_FROM = process.env.RESEND_FROM || `${APP_NAME} <onboarding@resend.dev>`;
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "";
const ADMIN_EMAILS = (process.env.ADMIN_EMAILS || "")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);

/** Names/emails land in email HTML — escape them (Clerk names are user-controlled). */
function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/**
 * Sends the admin(s) a heads-up whenever a brand-new member signs up, so they
 * can approve/promote right away. No-ops safely without RESEND_API_KEY /
 * ADMIN_EMAILS or in preview mode. Never throws — a failed alert must not
 * break sign-in.
 */
export async function notifyNewSignup(member: {
  name: string | null;
  email: string | null;
}): Promise<void> {
  if (PREVIEW_MODE || !RESEND_API_KEY || !ADMIN_EMAILS.length) {
    if (!PREVIEW_MODE) {
      console.error(
        `notifyNewSignup: skipped — missing ${!RESEND_API_KEY ? "RESEND_API_KEY" : "ADMIN_EMAILS"}`
      );
    }
    return;
  }
  const who = escapeHtml(member.name?.trim() || member.email || "Someone");
  const email = member.email ? escapeHtml(member.email) : null;
  const subject = `🆕 ${APP_NAME}: ${who} just signed up`;
  const html = `
    <div style="font-family:Arial,sans-serif;max-width:520px;margin:0 auto;color:#3a2e2a">
      <h2 style="color:#b23a48;margin:0 0 10px">New ${APP_NAME} sign-up</h2>
      <p style="margin:0 0 4px"><strong>${who}</strong> just created an account.</p>
      ${email ? `<p style="margin:0 0 4px;color:#8a7a72">${email}</p>` : ""}
      <p style="margin:14px 0">They can start using the app as soon as they enter the group code — no action needed. Open the admin page if you'd like to check on them or make them an admin.</p>
      ${SITE_URL ? `<p><a href="${SITE_URL}/admin" style="background:#b23a48;color:#fff;padding:10px 18px;border-radius:8px;text-decoration:none">Open the admin page</a></p>` : ""}
    </div>`;
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ from: RESEND_FROM, to: ADMIN_EMAILS, subject, html }),
    });
    if (res.ok) {
      console.log(`notifyNewSignup: alert sent to ${ADMIN_EMAILS.join(", ")}`);
    } else {
      // Surface Resend rejections (bad key, unverified domain) in Vercel logs.
      console.error(
        `notifyNewSignup: Resend ${res.status} — ${await res.text().catch(() => "")}`
      );
    }
  } catch (err) {
    // Never let a notification failure break sign-in.
    console.error("notifyNewSignup: send failed —", err);
  }
}

/**
 * Emails today's prayer card to every member who opted in. Uses Resend (a simple
 * HTTP API — no mail server). No-ops safely if RESEND_API_KEY isn't set or in
 * preview mode, so it never breaks the app.
 */
export async function sendDailyCardEmails(): Promise<{ sent: number; note?: string }> {
  if (PREVIEW_MODE) return { sent: 0, note: "preview mode" };
  if (!RESEND_API_KEY) return { sent: 0, note: "no RESEND_API_KEY" };

  // Only members with access (approved or admin) — the card names kids, so it
  // must never go to accounts that haven't entered the join code.
  const recipients = await db
    .select({ email: appUsers.email, name: appUsers.name })
    .from(appUsers)
    .where(
      and(
        eq(appUsers.emailDailyCard, true),
        isNotNull(appUsers.email),
        or(eq(appUsers.approved, true), eq(appUsers.isAdmin, true))
      )
    );
  if (!recipients.length) return { sent: 0, note: "no opt-ins" };

  const day = today();
  const { kids } = await getDayPrayer(day);
  const names = kids.map((k) => escapeHtml(k.firstName));

  // Render the card once and reuse it for everyone, with the same style the
  // admin picked on /cards (falls back to this month's newest upload, then "soft").
  const style = await resolveDailyCardStyle(day);
  const img = await renderCardImage(day, null, style);
  const content = Buffer.from(await img.arrayBuffer()).toString("base64");

  const subject = `🙏 ${APP_NAME} — today we pray for ${names.slice(0, 3).join(", ")}${names.length > 3 ? "…" : ""}`;
  const namesHtml = names
    .map((n) => `<span style="display:inline-block;margin:2px 8px;font-size:18px;color:#3a2e2a">${n}</span>`)
    .join("");
  const html = `
    <div style="font-family:Arial,sans-serif;width:100%;max-width:560px;margin:0 auto;color:#3a2e2a">
      <h1 style="color:#b23a48;text-align:center;font-size:30px;margin:8px 0">${APP_NAME}</h1>
      <p style="text-align:center;color:#8a7a72;margin:0 0 14px">${prettyDate(day)} — today we pray for:</p>
      <img src="cid:card" alt="Today's prayer card" width="560" style="width:100%;max-width:560px;border-radius:10px;border:1px solid #ece2d8" />
      <p style="text-align:center;margin:16px 0">${namesHtml}</p>
      ${SITE_URL ? `<p style="text-align:center"><a href="${SITE_URL}/today" style="background:#b23a48;color:#fff;padding:10px 18px;border-radius:8px;text-decoration:none">Open ${APP_NAME} to pray &amp; comment</a></p>` : ""}
      <p style="text-align:center;color:#b0a59d;font-size:12px;margin-top:18px">You're getting this because you turned on the daily card email. You can turn it off anytime on the Today page.</p>
    </div>`;

  let sent = 0;
  for (const [i, r] of recipients.entries()) {
    // Resend allows ~2 requests/second — pace the sends so the tail of the
    // list isn't silently rejected.
    if (i > 0) await new Promise((resolve) => setTimeout(resolve, 600));
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${RESEND_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: RESEND_FROM,
          to: r.email,
          subject,
          html,
          attachments: [{ filename: `hopeful-${day}.png`, content, content_id: "card" }],
        }),
      });
      if (res.ok) {
        sent++;
      } else {
        console.error(
          `sendDailyCardEmails: Resend ${res.status} for ${r.email} — ${await res.text().catch(() => "")}`
        );
      }
    } catch (err) {
      // Skip a failed recipient; keep going.
      console.error(`sendDailyCardEmails: send failed for ${r.email} —`, err);
    }
  }
  console.log(`sendDailyCardEmails: sent ${sent}/${recipients.length}`);
  return { sent };
}

/**
 * Emails a prayer-warrior invite link on behalf of a claiming parent. The
 * email deliberately never names the child — the invitee sees details only
 * after they accept and the parent approves them. No-ops without
 * RESEND_API_KEY or in preview mode. Never throws.
 */
export async function sendWarriorInvite(opts: {
  to: string;
  inviterName: string;
  token: string;
}): Promise<void> {
  if (PREVIEW_MODE || !RESEND_API_KEY) return;
  const who = escapeHtml(opts.inviterName);
  const link = SITE_URL ? `${SITE_URL}/invite/${opts.token}` : null;
  const subject = `🙏 ${who} invited you to pray with ${APP_NAME}`;
  const html = `
    <div style="font-family:Arial,sans-serif;max-width:520px;margin:0 auto;color:#3a2e2a">
      <h2 style="color:#b23a48;margin:0 0 10px">You're invited to be a prayer warrior</h2>
      <p style="margin:0 0 10px"><strong>${who}</strong> invited you to join ${APP_NAME}, a small private group of parents and friends who pray for their kids by name every day.</p>
      <p style="margin:0 0 14px">Accept the invite, and once ${who} confirms it's you, you'll see their child — and all the kids the group lifts up — every day.</p>
      ${link ? `<p><a href="${link}" style="background:#b23a48;color:#fff;padding:10px 18px;border-radius:8px;text-decoration:none">Accept the invitation</a></p>` : `<p>Ask ${who} for your invite link to get started.</p>`}
      <p style="color:#b0a59d;font-size:12px;margin-top:18px">If you weren't expecting this, you can ignore this email.</p>
    </div>`;
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ from: RESEND_FROM, to: opts.to, subject, html }),
    });
    if (!res.ok) {
      console.error(
        `sendWarriorInvite: Resend ${res.status} — ${await res.text().catch(() => "")}`
      );
    }
  } catch (err) {
    // The parent still has the copyable link — never fail the action over email.
    console.error("sendWarriorInvite: send failed —", err);
  }
}

/** Tells a prayer warrior their parent approved them — they can start today. Never throws. */
export async function notifyWarriorApproved(opts: {
  to: string;
  inviterName: string;
}): Promise<void> {
  if (PREVIEW_MODE || !RESEND_API_KEY) return;
  const who = escapeHtml(opts.inviterName);
  const subject = `💛 You're in — ${who} approved you on ${APP_NAME}`;
  const html = `
    <div style="font-family:Arial,sans-serif;max-width:520px;margin:0 auto;color:#3a2e2a">
      <h2 style="color:#b23a48;margin:0 0 10px">You're in!</h2>
      <p style="margin:0 0 14px"><strong>${who}</strong> approved you as a prayer warrior. Their child — and all the kids our group prays for — are waiting for you on the Today page.</p>
      ${SITE_URL ? `<p><a href="${SITE_URL}/today" style="background:#b23a48;color:#fff;padding:10px 18px;border-radius:8px;text-decoration:none">Start praying</a></p>` : ""}
    </div>`;
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ from: RESEND_FROM, to: opts.to, subject, html }),
    });
    if (!res.ok) {
      console.error(
        `notifyWarriorApproved: Resend ${res.status} — ${await res.text().catch(() => "")}`
      );
    }
  } catch (err) {
    console.error("notifyWarriorApproved: send failed —", err);
  }
}
