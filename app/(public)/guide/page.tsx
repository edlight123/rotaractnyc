import type { Metadata } from 'next';
import Link from 'next/link';
import HeroSection from '@/components/public/HeroSection';
import { generateMeta } from '@/lib/seo';
import GuidePrintButton from './GuidePrintButton';

export const metadata: Metadata = generateMeta({
  title: 'Member Guide',
  description:
    'Everything new members need to know about using the Rotaract NYC portal: sign-in, events, dues, service hours, and more.',
  path: '/guide',
});

/* ─── Data ─── */

const onboardingSteps = [
  { title: 'Profile Basics', description: 'Enter your name, phone number, and address.' },
  { title: 'About You', description: 'Add your bio, occupation, interests, and member type (Professional or Student).' },
  { title: 'Photo Upload', description: 'Upload a profile photo for the directory. You can skip and add one later.' },
  { title: 'Review & Submit', description: 'Confirm everything looks good and submit to finish onboarding.' },
];

const dashboardCards = [
  { title: 'Quick Actions', description: 'One-click shortcuts to RSVP, log hours, pay dues, and edit your profile.' },
  { title: 'Community Feed', description: 'Live club activity: announcements, spotlights, and posts. You can like and comment.' },
  { title: 'Upcoming Events', description: 'Your next 3 events with date, time, location, and RSVP status.' },
  { title: 'Service Progress', description: 'A progress ring showing hours toward the 40-hour annual goal.' },
  { title: 'Profile Completion', description: 'See how complete your profile is and fill in missing fields.' },
  { title: 'Onboarding Checklist', description: 'New-member steps: first RSVP, join a committee, pay dues, and more.' },
];

const portalSections = [
  {
    title: 'Events',
    description: 'Browse upcoming and past events. Filter by type (Free, Paid, Service, Hybrid). Click any event to see full details, then RSVP as Going, Maybe, or Not Going.',
    tips: ['RSVP early, as some events have limited capacity.', 'For paid events, checkout is powered by Stripe.', 'At the event, your QR code can be scanned for check-in.'],
  },
  {
    title: 'Member Directory',
    description: 'Find fellow members by name, email, or committee. Switch between Grid and Table views, and filter by Active, Alumni, or All.',
    tips: ['Click any member card to view their full profile.', 'A complete profile helps you appear in directory searches.'],
  },
  {
    title: 'Messages',
    description: 'Send and receive private messages. View your Inbox and Sent tabs. On mobile, swipe left to archive.',
    tips: ['Use messages to coordinate with committee members or reach the board directly.'],
  },
  {
    title: 'Committees',
    description: 'View all committees, their chairs, meeting schedules, and member counts. Click "Join" to become a member, or join the waitlist if it\'s full.',
    tips: ['Joining a committee is one of the best ways to get involved and build friendships.'],
  },
  {
    title: 'Gallery',
    description: 'Browse photo albums from club events and activities. The portal gallery includes private albums not visible on the public website.',
    tips: ['Like your favorite photos with the heart button.'],
  },
  {
    title: 'Service Hours',
    description: 'Log volunteer hours after service events. Select the event, enter hours, and add a description. A board member will review and approve them.',
    tips: ['Log hours within a few days while details are fresh.', 'Check your progress on the Service Analytics page, which includes a leaderboard.'],
  },
  {
    title: 'Dues & Billing',
    description: 'View your dues status for the current cycle. Pay online via Stripe, or submit proof of an offline payment (Zelle, Venmo, CashApp).',
    tips: ['Professional members pay $90 a year and students pay $70. The Rotary year runs July 1 to June 30.', 'If you join between January and June, you pay half for your first year.', 'A banner will appear at the top of the portal if dues are unpaid.'],
  },
  {
    title: 'Articles',
    description: 'Read club news and feature articles written by board members, categorized by Service, Leadership, International, and Fellowship.',
    tips: [],
  },
  {
    title: 'Documents',
    description: 'Access meeting minutes, bylaws, handbooks, reports, and other club files, organized by category and custom folders.',
    tips: ['Pinned documents appear at the top for quick access.'],
  },
  {
    title: 'My Profile',
    description: 'Keep your profile up to date: name, phone, bio, occupation, interests, LinkedIn, photo, and more.',
    tips: ['A complete profile shows up better in the directory and helps you connect with members.'],
  },
];

const faqItems = [
  { q: 'I signed up but see "Pending Approval". What do I do?', a: 'A board member needs to approve your account. This usually happens within 24 to 48 hours.' },
  { q: 'I used a different Google account. Can I switch?', a: 'Sign out, then sign back in with the correct Google account. Contact the board to merge accounts.' },
  { q: 'How do I RSVP to an event?', a: 'Go to Events in the portal, click the event, and select Going / Maybe / Not Going.' },
  { q: 'My service hours show "Pending". Is that normal?', a: 'Yes. A board member will review and approve your hours. This is standard procedure.' },
  { q: 'Can I pay dues later?', a: 'Dues are expected within the grace period. Contact the treasurer if you need an extension.' },
  { q: 'The portal is not loading / I am getting errors.', a: 'Refresh the page, clear your browser cache, try another browser, or contact the board.' },
];

const accountStatuses = [
  { name: 'Pending', meaning: 'Awaiting board approval. You\u2019ll see a waiting screen.' },
  { name: 'Active', meaning: 'Full access to all member features.' },
  { name: 'Inactive', meaning: 'Account deactivated. Contact the board.' },
  { name: 'Alumni', meaning: 'You\u2019ve graduated and appear in the alumni directory.' },
];

const contents = [
  ['getting-started', 'Getting started'],
  ['onboarding', 'Setting up your profile'],
  ['dashboard', 'Your dashboard'],
  ['portal-features', 'Portal features'],
  ['forms-surveys', 'Forms and surveys'],
  ['tips-faq', 'Questions'],
] as const;

const body = 'leading-relaxed text-gray-600 dark:text-gray-400';
const strong = 'font-semibold text-gray-900 dark:text-white';
const link = 'font-semibold text-brand underline underline-offset-4';

/* ─── Page ─── */

export default function MemberGuidePage() {
  return (
    <>
      <HeroSection
        title="New member guide"
        subtitle="How to sign in, find events, log service hours and pay dues in the member portal."
        image="/media/gallery/whatsapp/community-service/00000088-PHOTO-2024-11-03-18-33-55.jpg"
        imagePosition="50% 60%"
        className="print:hidden"
      >
        <div className="flex flex-wrap items-center gap-3">
          <Link href="/portal/login" className="btn-lg btn-gold">Sign in to the portal</Link>
          <GuidePrintButton />
        </div>
      </HeroSection>

      <div className="bg-white dark:bg-gray-950">
        <div className="container-page grid gap-10 py-16 sm:py-20 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-16">
          <nav aria-label="Guide contents" className="self-start rounded-2xl bg-gray-50 p-5 print:hidden dark:bg-gray-900 lg:sticky lg:top-24 lg:bg-transparent lg:p-0 lg:dark:bg-transparent">
            <p className="font-display font-bold text-gray-900 dark:text-white">In this guide</p>
            <ul className="mt-2">
              {contents.map(([id, label]) => (
                <li key={id}>
                  <a href={`#${id}`} className="block py-1.5 text-gray-600 hover:text-brand hover:underline dark:text-gray-400">{label}</a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="max-w-3xl space-y-20">
            <Section id="getting-started" title="Getting started">
              <ol className={`list-decimal space-y-2 pl-5 marker:font-semibold marker:text-gray-900 dark:marker:text-white ${body}`}>
                <li>Go to <Link href="/portal/login" className={link}>rotaractnyc.org/portal/login</Link>.</li>
                <li>Click <strong className={strong}>Sign in with Google</strong>.</li>
                <li>Choose the Google account linked to your Rotaract membership.</li>
              </ol>
              <p className={`mt-5 ${body}`}>
                If a board member invited you, your account is approved automatically. Otherwise you&rsquo;ll see a &ldquo;Pending
                Approval&rdquo; screen until a board member activates your membership.
              </p>
              <h3 className="mt-10 font-display text-xl font-bold text-gray-900 dark:text-white">What your account status means</h3>
              <Definitions items={accountStatuses.map((s) => ({ title: s.name, description: s.meaning }))} />
            </Section>

            <Section id="onboarding" title="Setting up your profile" intro="Four short steps after your first sign-in.">
              <ol className="grid gap-x-10 gap-y-8 sm:grid-cols-2">
                {onboardingSteps.map((s, i) => (
                  <li key={s.title} className="flex gap-4">
                    <span aria-hidden="true" className="font-display text-3xl font-extrabold leading-none text-brand">{i + 1}</span>
                    <div>
                      <h3 className="font-display text-lg font-bold leading-tight text-gray-900 dark:text-white">{s.title}</h3>
                      <p className={`mt-1 ${body}`}>{s.description}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </Section>

            <Section id="dashboard" title="Your dashboard" intro="The first page you see when you sign in.">
              <Definitions items={dashboardCards} />
            </Section>

            <Section id="portal-features" title="Portal features">
              <div className="space-y-10">
                {portalSections.map((s) => (
                  <div key={s.title} className="break-inside-avoid">
                    <h3 className="font-display text-xl font-bold text-gray-900 dark:text-white">{s.title}</h3>
                    <p className={`mt-2 ${body}`}>{s.description}</p>
                    {s.tips.length > 0 && (
                      <ul className={`mt-3 list-disc space-y-1 pl-5 ${body}`}>
                        {s.tips.map((t) => (
                          <li key={t}>{t}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}
              </div>
            </Section>

            <Section id="forms-surveys" title="Forms and surveys">
              <p className={body}>
                The board may send you a link to a form for event feedback, volunteer sign-ups or interest polls. Open the link, fill
                in the fields and click <strong className={strong}>Submit</strong>.
              </p>
              <p className={`mt-4 ${body}`}>
                Some forms ask you to sign in first, then fill in your name and email for you. Others can be answered anonymously, so
                your name and email are optional.
              </p>
            </Section>

            <Section id="tips-faq" title="Questions">
              <dl className="space-y-8">
                {faqItems.map((f) => (
                  <div key={f.q} className="break-inside-avoid">
                    <dt className="font-display text-lg font-bold text-gray-900 dark:text-white">{f.q}</dt>
                    <dd className={`mt-1 ${body}`}>{f.a}</dd>
                  </div>
                ))}
                <div className="break-inside-avoid">
                  <dt className="font-display text-lg font-bold text-gray-900 dark:text-white">Are there any shortcuts?</dt>
                  <dd className={`mt-1 ${body}`}>
                    Press Cmd + K on a Mac, or Ctrl + K on Windows, to search. On your phone, pull down to refresh and swipe a message
                    left to archive it.
                  </dd>
                </div>
              </dl>
              <p className={`mt-10 print:hidden ${body}`}>
                Still stuck? <Link href="/contact" className={link}>Contact us</Link>.
              </p>
            </Section>
          </div>
        </div>
      </div>
    </>
  );
}

/* ─── Sub-Components ─── */

function Section({ id, title, intro, children }: { id: string; title: string; intro?: string; children: React.ReactNode }) {
  return (
    <section id={id} className="scroll-mt-24">
      <h2 className="font-display text-3xl font-bold text-gray-900 dark:text-white sm:text-4xl">{title}</h2>
      {intro && <p className="mt-3 text-lg text-gray-600 dark:text-gray-400">{intro}</p>}
      <div className="mt-7">{children}</div>
    </section>
  );
}

function Definitions({ items }: { items: { title: string; description: string }[] }) {
  return (
    <dl className="mt-4 space-y-4">
      {items.map((item) => (
        <div key={item.title} className="break-inside-avoid sm:grid sm:grid-cols-[180px_1fr] sm:gap-6">
          <dt className={strong}>{item.title}</dt>
          <dd className={body}>{item.description}</dd>
        </div>
      ))}
    </dl>
  );
}
