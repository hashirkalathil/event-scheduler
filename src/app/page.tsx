import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { HomeCta } from "@/components/home-cta";
import { site } from "@/lib/site";

export const metadata: Metadata = { alternates: { canonical: "/" } };

const features: { title: string; body: string; icon: ReactNode }[] = [
  {
    title: "A clear day schedule",
    body: "Every programme has a time, a name, the person it is in care of, a contact number and a map link, marked high, medium or low priority. Move between days with a calendar.",
    icon: <path d="M7 3v3M17 3v3M4 9h16M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Z" />,
  },
  {
    title: "Programmes that repeat",
    body: "Repeat daily, weekly or monthly, with an optional end date. When you edit or delete one, choose this one only or the whole series.",
    icon: <path d="M4 12a8 8 0 0 1 14-5.3M20 4v4h-4M20 12a8 8 0 0 1-14 5.3M4 20v-4h4" />,
  },
  {
    title: "To-dos that don't slip",
    body: "Tasks with a date, priority and an optional link. Anything left unfinished shows up under today as overdue until it is ticked off.",
    icon: <path d="m5 12 4 4 10-10M5 20h14" />,
  },
  {
    title: "Notes, typed or drawn",
    body: "Keep notes in folders. Write with headings, lists and highlights, or sketch by hand with four colours, four pen sizes and an eraser.",
    icon: <path d="M4 20h4L19 9l-4-4L4 16v4ZM13 7l4 4" />,
  },
  {
    title: "Print or save as PDF",
    body: "Export one day or pick several dates, preview them, then print or save as PDF. Malayalam text prints correctly.",
    icon: <path d="M7 9V3h10v6M7 17H5a1 1 0 0 1-1-1v-6a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1h-2M7 14h10v7H7v-7Z" />,
  },
  {
    title: "A team around one diary",
    body: "Admins invite people as editors or viewers. If two people change the same entry, the second is told before anything is overwritten.",
    icon: <path d="M16 19v-1a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v1M9 10a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM22 19v-1a4 4 0 0 0-3-3.9M16 4.1a3 3 0 0 1 0 5.8" />,
  },
];

const roles = ["Super admin", "Admin", "Editor", "Viewer"];
const permissions: [string, boolean[]][] = [
  ["Create and disable schedules", [true, false, false, false]],
  ["Add and remove people, set roles", [true, true, false, false]],
  ["Add and edit programmes and to-dos", [false, true, true, false]],
  ["View the schedule and to-dos, export", [false, true, true, true]],
  ["Notes", [false, true, true, false]],
];

const faqs: [string, string][] = [
  ["Can I sign up on my own?", "No. Event Scheduler is invite-only. Message us on WhatsApp and an admin will invite your email address."],
  ["How do I sign in?", "With Google, or with your email and a password you set yourself. Your email address is verified before you can open a schedule."],
  ["Can I use it on my phone?", "Yes. It is built for phones first and can be installed to your home screen like an app. It works on tablets and computers too."],
  ["Does it work without internet?", "You can read the days you last opened while offline. Adding and editing switch back on when you reconnect."],
  ["Who can see my schedule?", "Only the people added to it. Each schedule is kept apart by database security rules, and someone who is removed loses access straight away."],
  ["Which timezone does it use?", "Each schedule has one timezone (Asia/Kolkata unless changed), so programme times stay put when you travel."],
];

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: site.name,
  url: site.url,
  description: site.description,
  applicationCategory: "ProductivityApplication",
  operatingSystem: "Web, Android, iOS",
  inLanguage: ["en", "ml"],
};

const primary = "inline-flex h-12 items-center justify-center gap-2 rounded-full bg-coral px-6 text-sm font-semibold text-paper hover:bg-coral/90";
const outline = "inline-flex h-12 items-center justify-center rounded-full border border-paper/30 px-6 text-sm font-semibold text-paper hover:bg-paper/10";

function WhatsApp({ className = primary, children = "Ask for access on WhatsApp" }: { className?: string; children?: ReactNode }) {
  return (
    <a href={site.whatsappUrl} target="_blank" rel="noopener noreferrer" className={className}>
      <svg aria-hidden viewBox="0 0 24 24" className="size-5 fill-current">
        <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3Z" />
      </svg>
      {children}
    </a>
  );
}

function Section({ id, eyebrow, title, intro, children, className = "" }: { id?: string; eyebrow: string; title: string; intro?: string; children: ReactNode; className?: string }) {
  return (
    <section id={id} className={`mx-auto w-full max-w-6xl px-6 py-20 ${className}`}>
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-coral">{eyebrow}</p>
      <h2 className="mt-3 max-w-2xl font-serif text-3xl font-semibold leading-tight md:text-4xl">{title}</h2>
      {intro && <p className="mt-4 max-w-2xl text-muted">{intro}</p>}
      <div className="mt-10">{children}</div>
    </section>
  );
}

/** The real fields of a programme, laid out like the app's card. */
function ProgrammeCard() {
  const rows = [["Time", "When it starts"], ["C/o", "The person it is in care of"], ["Contact number", "Tap to call"], ["Map link", "Tap for directions"], ["Repeat", "Daily, weekly or monthly"]];
  return (
    <div aria-hidden className="relative rotate-1 rounded-[28px] bg-paper p-6 text-ink shadow-2xl shadow-black/30">
      <div className="flex items-start gap-3">
        <span className="mt-1 h-12 w-1.5 rounded bg-coral" />
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-muted">Programme name</p>
          <p className="mt-1 font-serif text-xl font-semibold">What&rsquo;s on the day</p>
        </div>
      </div>
      <dl className="mt-5 divide-y divide-line border-t border-line text-sm">
        {rows.map(([k, v]) => (
          <div key={k} className="flex justify-between gap-4 py-2.5">
            <dt className="font-medium">{k}</dt>
            <dd className="text-right text-muted">{v}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-4 flex gap-2 text-xs font-semibold">
        <span className="rounded-full bg-coral/10 px-3 py-1 text-coral">High</span>
        <span className="rounded-full bg-amber/15 px-3 py-1 text-[#9a6510]">Medium</span>
        <span className="rounded-full bg-sage/15 px-3 py-1 text-sage">Low</span>
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <header className="relative overflow-clip bg-ink text-paper">
        <div className="absolute -right-24 -top-40 size-[28rem] rounded-full bg-coral/90" />
        <div className="absolute right-40 top-64 hidden size-40 rounded-full bg-amber/90 md:block" />
        <nav className="relative mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
          <Link href="/" className="font-serif text-xl font-semibold">{site.name}</Link>
          <HomeCta className="rounded-full bg-paper/10 px-5 py-2 text-sm font-semibold backdrop-blur hover:bg-paper/20" />
        </nav>
        <div className="stagger relative mx-auto grid max-w-6xl items-center gap-14 px-6 pb-24 pt-12 md:grid-cols-[1.2fr_1fr] md:pt-20">
          <div>
            <p className="text-sm font-semibold text-amber">Private · Shared · Works offline</p>
            <h1 className="mt-4 font-serif text-4xl font-semibold leading-[1.1] md:text-6xl">{site.tagline}</h1>
            <p className="mt-6 max-w-xl text-lg text-line">
              Event Scheduler keeps one person&rsquo;s programmes, to-dos and notes in a single diary that their whole team can keep up to date, from any phone, in English or Malayalam.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <WhatsApp />
              <a href="#features" className={outline}>See what it does</a>
            </div>
          </div>
          <ProgrammeCard />
        </div>
      </header>

      <main>
        <Section id="features" eyebrow="What it does" title="Everything a busy day needs, in one place" intro="Three tabs cover the day: Schedule, To-Do and Notes. Each diary belongs to one person, and the people they trust help keep it right.">
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((f) => (
              <li key={f.title} className="rounded-3xl border border-line bg-paper p-6">
                <svg aria-hidden viewBox="0 0 24 24" className="size-10 rounded-2xl bg-coral/10 p-2 text-coral" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">{f.icon}</svg>
                <h3 className="mt-4 font-serif text-lg font-semibold">{f.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{f.body}</p>
              </li>
            ))}
          </ul>
        </Section>

        <div className="bg-paper">
          <Section eyebrow="Roles" title="Everyone sees exactly what they should" intro="A super admin sets up each diary and its admin. The admin then adds people as editors or viewers. Viewers never see notes.">
            <div className="overflow-x-auto rounded-3xl border border-line">
              <table className="w-full min-w-[36rem] text-sm">
                <thead className="bg-cream text-left">
                  <tr>
                    <th scope="col" className="p-4 font-semibold">Can…</th>
                    {roles.map((r) => <th key={r} scope="col" className="p-4 text-center font-semibold">{r}</th>)}
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {permissions.map(([what, who]) => (
                    <tr key={what}>
                      <th scope="row" className="p-4 text-left font-medium">{what}</th>
                      {who.map((yes, i) => (
                        <td key={roles[i]} className="p-4 text-center">
                          {yes ? <span className="inline-flex size-6 items-center justify-center rounded-full bg-sage/15 text-sage">✓<span className="sr-only">Yes</span></span> : <span className="text-line">—<span className="sr-only">No</span></span>}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-4 text-sm text-muted">The super admin sees a diary&rsquo;s content only if they are added to it. Admins can&rsquo;t remove or demote themselves, so every diary keeps an admin.</p>
          </Section>
        </div>

        <Section eyebrow="Built for real days" title="Fast on a phone, calm on a bad connection">
          <div className="grid gap-5 md:grid-cols-2">
            {[
              ["Install it like an app", "Add it to your home screen and it opens straight into your schedule, full screen."],
              ["Read offline", "The days you last opened stay readable without a connection. A banner tells you you're offline, and editing turns back on when you reconnect."],
              ["English and Malayalam", "Type in either language. Screens and printouts use fonts made for Malayalam script."],
              ["One timezone per diary", "Times are kept in the diary's timezone, so a 9 AM programme stays 9 AM wherever you open it."],
            ].map(([t, b]) => (
              <div key={t} className="flex gap-4 rounded-3xl bg-paper p-6">
                <span className="mt-1.5 size-3 shrink-0 rounded-full bg-amber" />
                <div>
                  <h3 className="font-serif text-lg font-semibold">{t}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-muted">{b}</p>
                </div>
              </div>
            ))}
          </div>
        </Section>

        <div className="bg-ink text-paper">
          <Section eyebrow="Private by design" title="Your diary stays between you and your team" className="[&_p.text-muted]:text-line">
            <ul className="grid gap-6 md:grid-cols-4">
              {[
                ["Invite only", "There is no public sign-up. Only invited email addresses can get in."],
                ["Verified sign-in", "Google, or email and password with a verified address."],
                ["Kept apart", "Database security rules keep each diary separate from every other."],
                ["Clean exits", "Removed people lose access at once. Logging out clears saved data from the device."],
              ].map(([t, b]) => (
                <li key={t} className="border-t border-paper/20 pt-4">
                  <h3 className="font-serif text-lg font-semibold text-amber">{t}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-line">{b}</p>
                </li>
              ))}
            </ul>
          </Section>
        </div>

        <Section id="access" eyebrow="Get access" title="Three steps to your first schedule">
          <ol className="grid gap-5 md:grid-cols-3">
            {[
              ["Message us on WhatsApp", `Send a message to ${site.whatsapp} with the email address you want to use.`],
              ["Get your invite", "An admin adds your email to a diary as admin, editor or viewer."],
              ["Sign in", "Use Google, or set your own password and verify your email. Then you're in."],
            ].map(([t, b], i) => (
              <li key={t} className="rounded-3xl border border-line bg-paper p-6">
                <span className="font-serif text-4xl font-semibold text-coral">{i + 1}</span>
                <h3 className="mt-3 font-serif text-lg font-semibold">{t}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{b}</p>
              </li>
            ))}
          </ol>
          <div className="mt-10 flex flex-col items-start gap-6 rounded-[32px] bg-coral p-8 text-paper md:flex-row md:items-center md:justify-between md:p-10">
            <div>
              <p className="font-serif text-2xl font-semibold">Want a diary for yourself or your team?</p>
              <p className="mt-2 text-paper/85">Ask on WhatsApp: {site.whatsapp}</p>
            </div>
            <WhatsApp className="inline-flex h-12 shrink-0 items-center gap-2 rounded-full bg-ink px-6 text-sm font-semibold text-paper hover:bg-ink/90">Chat on WhatsApp</WhatsApp>
          </div>
        </Section>

        <div className="bg-paper">
          <Section eyebrow="Questions" title="Good to know">
            <div className="divide-y divide-line rounded-3xl border border-line bg-cream">
              {faqs.map(([q, a]) => (
                <details key={q} className="group p-5 [&_summary::-webkit-details-marker]:hidden">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold">
                    {q}
                    <span aria-hidden className="text-xl text-coral transition-transform group-open:rotate-45">+</span>
                  </summary>
                  <p className="mt-3 text-sm leading-relaxed text-muted">{a}</p>
                </details>
              ))}
            </div>
          </Section>
        </div>
      </main>

      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-6 py-8 text-sm text-muted md:flex-row md:items-center md:justify-between">
          <p><span className="font-serif font-semibold text-ink">{site.name}</span> · {site.tagline}</p>
          <div className="flex gap-5">
            <a href={site.whatsappUrl} target="_blank" rel="noopener noreferrer" className="hover:text-coral">WhatsApp {site.whatsapp}</a>
            <Link href="/login" className="hover:text-coral">Sign in</Link>
          </div>
        </div>
      </footer>
    </>
  );
}
