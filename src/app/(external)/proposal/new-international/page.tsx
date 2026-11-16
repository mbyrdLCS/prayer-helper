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

      <a
        href="https://missions-prayer-app-newint.vercel.app"
        target="_blank"
        rel="noopener noreferrer"
        className="block rounded-xl border-2 border-primary/30 bg-primary/5 p-5 hover:bg-primary/10 transition"
      >
        <p className="text-xs font-semibold uppercase tracking-wide text-primary mb-1">
          Beta — try it now
        </p>
        <p className="font-semibold">
          A working beta is live, branded for New International →
        </p>
        <p className="text-sm text-muted mt-1">
          missions-prayer-app-newint.vercel.app — click through the daily feed,
          the missionary directory, and settings yourself. It&apos;s running
          against sample missionaries for now (no real accounts or data yet),
          so poke around freely.
        </p>
      </a>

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
          Missionaries on your list get a turn: the app surfaces one (or a
          few, your choice) each day and reminds you — push notification and
          email — so you actually pray for someone by name instead of staring
          at a list. Once you&apos;ve prayed, you can pull another request at
          random right then if you want to keep going.
        </p>
        <ul className="list-disc pl-5 flex flex-col gap-1">
          <li>Add missionaries (and a short note or prayer request about each) whenever you think of someone</li>
          <li>Each day, the app surfaces requests from the list — you choose how many and whether the order is random or set</li>
          <li>You&apos;re nudged twice: a push notification and a daily email, naming who to pray for</li>
          <li>Mark a request as prayed for, then optionally grab another random one on the spot</li>
          <li>Nothing to manage day to day — the rotation and reminders run themselves</li>
        </ul>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-xl font-semibold">Standalone app, built for your team</h2>
        <p>
          A small app just for New International: sign in, build your list,
          get a daily email + push reminder. Fast to build and fully
          independent of any other system — the easiest thing to demo first.
        </p>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-xl font-semibold">Three layers of access</h2>
        <p>
          Everyone signs in — this stays private and invite-only. There are
          three kinds of logins, each seeing only what they need:
        </p>
        <ul className="list-disc pl-5 flex flex-col gap-1">
          <li>
            <strong>Admins</strong> — see and edit everything: add missionaries,
            manage who gets invited at every level, and oversee the whole list.
          </li>
          <li>
            <strong>Missionaries</strong> — manage their own profile: update
            their photo, post a new prayer request, and edit their own
            information. Because some of this becomes visible to supporters,
            the app clearly warns missionaries what&apos;s shareable before
            they post it — some missionaries don&apos;t want their photo or
            certain details shared with prayer partners for safety reasons,
            so that has to be an explicit, per-item choice, not a default.
          </li>
          <li>
            <strong>Supporters (prayer partners / donors)</strong> — invited
            individually, each one only sees the missionary (or missionaries)
            they personally support, and prays for them through the same
            daily rotation and reminder flow.
          </li>
        </ul>
        <p className="text-sm text-muted">
          (Internally the team may keep calling a missionary an &ldquo;asset&rdquo;
          out of habit — the app and all outward-facing text will always say
          &ldquo;missionary.&rdquo;)
        </p>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-xl font-semibold">Making the feed yours</h2>
        <p>
          Not everyone wants the same reminder every day, so the daily feed is
          configurable per person:
        </p>
        <ul className="list-disc pl-5 flex flex-col gap-1">
          <li>Choose how many requests or missionaries show up per day — one is the default, but you can ask for more</li>
          <li>Choose whether they come in a set order or randomly shuffled</li>
          <li>After marking something as prayed for, optionally pull another random request immediately instead of waiting for tomorrow</li>
        </ul>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-xl font-semibold">Recommended first build</h2>
        <p>
          Start with the standalone version — it proves the concept and costs
          little, with all three access layers in place from day one since
          that structure is central to how supporters and missionaries will
          actually use it.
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
                <td className="py-2 pr-4">Admin login — add/edit missionaries, manage invites</td>
                <td className="py-2">Yes</td>
              </tr>
              <tr className="border-b border-border">
                <td className="py-2 pr-4">Missionary login — edit own profile, photo, prayer requests, with sharing warnings</td>
                <td className="py-2">Yes</td>
              </tr>
              <tr className="border-b border-border">
                <td className="py-2 pr-4">Supporter login — invite-only, see only the missionaries you support</td>
                <td className="py-2">Yes</td>
              </tr>
              <tr className="border-b border-border">
                <td className="py-2 pr-4">Daily rotation with configurable count &amp; order (random or set)</td>
                <td className="py-2">Yes</td>
              </tr>
              <tr className="border-b border-border">
                <td className="py-2 pr-4">Daily email reminder naming who to pray for</td>
                <td className="py-2">Yes</td>
              </tr>
              <tr className="border-b border-border">
                <td className="py-2 pr-4">&ldquo;Prayed for this&rdquo; + pull another random request</td>
                <td className="py-2">Yes</td>
              </tr>
              <tr>
                <td className="py-2 pr-4">Push notification</td>
                <td className="py-2">Stretch — once the email flow is proven</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-xl font-semibold">Next steps</h2>
        <ol className="list-decimal pl-5 flex flex-col gap-1">
          <li>Try the beta above and send feedback — what feels right, what&apos;s missing.</li>
          <li>Once it feels right, we turn on real accounts and your actual missionary list, and get it in front of your team to try for a week or two.</li>
          <li>Based on that feedback, tune the feed defaults (count, order, &ldquo;pray another&rdquo;) and decide whether to add push notifications.</li>
        </ol>
      </section>
    </div>
  );
}
