// Unlisted — reachable only by direct link, never indexed or linked from the app.
export const metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://hopefulprayer.com"),
  title: "A daily prayer-reminder app — New International",
  robots: { index: false, follow: false },
};

export default function NewInternationalProposalPage() {
  return (
    <div className="max-w-2xl mx-auto prose-sm flex flex-col gap-8 py-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-3xl font-bold">A daily prayer-reminder app</h1>
        <p className="text-muted text-sm">
          A quick concept for Jeff Metzger — New International
        </p>
      </div>

      <section className="flex flex-col gap-3">
        <h2 className="text-xl font-semibold">Where this idea came from</h2>
        <p>
          I already built an app like this for myself — a personal prayer app,
          nothing fancy. Every day it reminds me to pray for one person from
          my list: my son, and others who are far from God. It&apos;s simple,
          it works great, and I use it every single day.
        </p>
        <p>
          Talking with Jeff, it seemed like something New International could
          use too — so this is that same idea, built out for your team.
        </p>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-xl font-semibold">The idea in one line</h2>
        <p>
          Every person on your list gets a turn: once a day, the app picks the
          next person and reminds you — push notification and email — so you
          actually pray for one person by name instead of staring at a list.
        </p>
        <ul className="list-disc pl-5 flex flex-col gap-1">
          <li>Add names (and a short note about each) whenever you think of someone</li>
          <li>Each day, the app surfaces one person from the list</li>
          <li>You&apos;re nudged twice: a push notification and a daily email, both naming that person</li>
          <li>Nothing to manage day to day — the rotation and reminders run themselves</li>
        </ul>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-xl font-semibold">Two ways to build it</h2>
        <p>
          <strong>1. Standalone app, like the one I already use.</strong> A
          small app just for New International: sign in, add people to a list,
          get a daily email + push reminder. Fast to build, fully independent
          of any other system, and the easiest thing to demo first.
        </p>
        <p>
          <strong>2. Built as part of bringing New International onto B1.church.</strong>{" "}
          Your team isn&apos;t on B1 yet. If New International adopts B1, this
          prayer-reminder feature could ship as a module inside the app
          you&apos;re already using — no second login, no second app to
          install — and it opens the door to everything else B1 offers (people
          records, groups, giving, messaging).
        </p>
        <p className="text-sm text-muted">
          Since New International hasn&apos;t adopted B1 yet, option 2 really
          means two projects running alongside each other: onboarding your team
          to B1 in general, and building this feature on top of it. Recommendation:
          treat option 1 as the fast proof-of-concept, and option 2 as the real
          target only if the demo lands and your team decides to move onto B1
          anyway.
        </p>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-xl font-semibold">What B1.church actually is</h2>
        <p>
          B1 (ChurchApps) is built as a church management platform, but it
          isn&apos;t limited to that — it works just as well for any nonprofit
          that needs communication, donor/supporter retention, gift tracking,
          and a website, all in one place. It&apos;s also a solid platform to
          build future ideas and apps on top of, like this one.
        </p>
        <p>
          It already has pieces a daily-prayer feature would plug into, once
          New International is on the platform:
        </p>
        <ul className="list-disc pl-5 flex flex-col gap-1">
          <li><strong>People &amp; Groups</strong> — the prayer list could live as a real B1 List/Group tied to actual person records, instead of a separate database</li>
          <li><strong>Push notifications</strong> — B1 already has infrastructure for sending a push to someone&apos;s phone, including scheduled sends</li>
          <li><strong>Daily rotation logic</strong> — this doesn&apos;t exist in B1 today; it&apos;s the one new piece, built either as a small module calling B1&apos;s API or proposed as a feature to the ChurchApps team</li>
        </ul>
        <p className="text-sm text-muted">
          So &ldquo;integrate with B1&rdquo; really means: bring New International
          onto B1, then build the daily-rotation feature as a thin layer on top
          of B1&apos;s existing people and notification APIs — not a small
          undertaking, but not starting from zero either, since the notification
          plumbing already exists.
        </p>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-xl font-semibold">Recommended first build</h2>
        <p>
          Start with the standalone version — it proves the concept, costs
          little, and doesn&apos;t require New International to decide anything
          about B1 yet.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="border-b border-border text-left">
                <th className="py-2 pr-4">Feature</th>
                <th className="py-2">In first build?</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-border">
                <td className="py-2 pr-4">Add / edit / remove people on your list</td>
                <td className="py-2">Yes</td>
              </tr>
              <tr className="border-b border-border">
                <td className="py-2 pr-4">Daily rotation — one new person per day</td>
                <td className="py-2">Yes</td>
              </tr>
              <tr className="border-b border-border">
                <td className="py-2 pr-4">Daily email reminder naming that person</td>
                <td className="py-2">Yes</td>
              </tr>
              <tr className="border-b border-border">
                <td className="py-2 pr-4">Simple sign-in (one user to start)</td>
                <td className="py-2">Yes</td>
              </tr>
              <tr className="border-b border-border">
                <td className="py-2 pr-4">Push notification</td>
                <td className="py-2">Stretch — once the email flow is proven</td>
              </tr>
              <tr className="border-b border-border">
                <td className="py-2 pr-4">B1 integration</td>
                <td className="py-2">Not yet — only pursued if New International moves onto B1</td>
              </tr>
              <tr>
                <td className="py-2 pr-4">Multiple team members / shared lists</td>
                <td className="py-2">Not yet</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-xl font-semibold">Next steps</h2>
        <ol className="list-decimal pl-5 flex flex-col gap-1">
          <li>Confirm whether New International wants to evaluate B1.church as a church management platform, separate from this app — that answer decides whether this stays standalone or becomes a B1 feature long-term.</li>
          <li>Build the standalone first version and get it in front of you to try for a week or two.</li>
          <li>Based on your feedback, decide whether to add push notifications, and whether to start the B1 onboarding conversation.</li>
        </ol>
      </section>
    </div>
  );
}
