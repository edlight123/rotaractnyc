import type { Metadata } from 'next';
import Link from 'next/link';
import HeroSection from '@/components/public/HeroSection';
import MembershipInterestForm from '@/components/public/MembershipInterestForm';
import { generateMeta } from '@/lib/seo';
import { SITE } from '@/lib/constants';

export const metadata: Metadata = generateMeta({
  title: 'Membership',
  description: 'Learn how to join Rotaract NYC: requirements, benefits, dues, and the path to becoming a member.',
  path: '/membership',
});

const phases = [
  {
    step: 1,
    title: 'Attend as a Guest',
    description: 'Come to one of our general meetings or events. No invitation needed: just show up and introduce yourself. Meet current members and learn about what we do.',
  },
  {
    step: 2,
    title: 'Prospective Member',
    description: 'After attending a few meetings, express your interest in joining. You\'ll have a brief orientation period to learn about Rotaract, our club culture, and expectations.',
  },
  {
    step: 3,
    title: 'Full Member',
    description: 'Complete your membership application, pay annual dues, and you\'re in! Get full access to the member portal, service projects, events, and the global Rotaract network.',
  },
];

const benefits = [
  { title: 'Service Projects', description: 'Participate in meaningful community service locally and internationally.' },
  { title: 'Professional Development', description: 'Workshops, networking events, and mentorship from Rotary members.' },
  { title: 'Global Network', description: 'Connect with 250,000+ Rotaractors in 180+ countries worldwide.' },
  { title: 'Leadership Opportunities', description: 'Take on committee and board roles to develop real leadership skills.' },
  { title: 'Social Events', description: 'Parties, trips, dinners, and fellowship activities with a fun, diverse community.' },
  { title: 'UN Engagement', description: 'Unique access to UN-related events and discussions through our charter.' },
];

export default function MembershipPage() {
  return (
    <>
      <HeroSection
        title="Join Rotaract NYC"
        subtitle="Become part of a global community of young leaders dedicated to Service Above Self."
      >
        <div className="flex flex-wrap gap-3">
          <Link href="#interest" className="btn-lg btn-gold">
            Get started
          </Link>
          <Link href="/events" className="btn-lg bg-white/15 text-white hover:bg-white/25 focus-visible:ring-white">
            See events
          </Link>
        </div>
      </HeroSection>

      {/* Membership Path */}
      <section className="section-padding bg-white dark:bg-gray-950">
        <div className="container-page">
          <div className="max-w-2xl mb-5 sm:mb-10">
            <h2 className="text-3xl font-display font-bold text-gray-900 dark:text-white">How to join</h2>
          </div>

          <ol className="grid md:grid-cols-3 gap-5 sm:gap-8">
            {phases.map((phase) => (
              <li key={phase.step} className="max-sm:grid max-sm:grid-cols-[2rem_1fr] max-sm:gap-x-3">
                <span aria-hidden="true" className="block font-display text-4xl font-extrabold text-brand mb-2">{phase.step}</span>
                <div>
                  <h3 className="text-lg font-display font-bold text-gray-900 dark:text-white mb-1 sm:mb-2">{phase.title}</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">{phase.description}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Induction */}
      <section className="section-padding bg-cranberry/5 dark:bg-cranberry/10">
        <div className="container-page">
          <div className="max-w-3xl">
            <h2 className="text-3xl font-display font-bold text-gray-900 dark:text-white mb-4">
              Becoming an official Rotaractor
            </h2>
            <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
              Once you&apos;ve attended a few meetings and completed your application, you&apos;re welcomed
              in at a <strong>new-member induction</strong>, a short, meaningful ceremony held at one of our
              general meetings. You&apos;ll be introduced to the club, share a brief bio about who you are and why
              you&apos;re joining, and officially become part of our chapter and the global Rotaract network of
              250,000+ young leaders. Inductions happen throughout the year, so there&apos;s always a next one
              to look forward to.
            </p>
            <p className="mt-4 sm:mt-6 text-sm text-gray-600 dark:text-gray-400">
              New members: send a short bio (who you are, your background, and why you want to join) to{' '}
              <a href={`mailto:${SITE.membershipEmail}`} className="text-brand font-medium hover:underline">
                {SITE.membershipEmail}
              </a>
              {' '}ahead of your induction meeting.
            </p>
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section className="section-padding bg-gray-50 dark:bg-gray-900/50">
        <div className="container-page">
          <div className="max-w-2xl mb-5 sm:mb-10">
            <h2 className="text-3xl font-display font-bold text-gray-900 dark:text-white">What you get</h2>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-5 sm:gap-y-10">
            {benefits.map((benefit) => (
              <div key={benefit.title}>
                <h3 className="font-display font-bold text-gray-900 dark:text-white mb-1 sm:mb-2">{benefit.title}</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">{benefit.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Dues */}
      <section className="section-padding bg-white dark:bg-gray-950">
        <div className="container-page">
          <h2 className="text-3xl font-display font-bold text-gray-900 dark:text-white mb-5 sm:mb-10">Annual dues</h2>

          <div className="grid grid-cols-2 gap-3 sm:gap-6 max-w-3xl">
            <div className="bg-gray-50 dark:bg-gray-900 rounded-2xl p-4 sm:p-8">
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">Professional</p>
              <p className="text-4xl font-display font-bold text-gray-900 dark:text-white">$90</p>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">per Rotary year</p>
              <p className="text-xs text-gray-600 dark:text-gray-400 mt-4">Dues stay with the club. They fund our service, events &amp; operations</p>
            </div>
            <div className="bg-gray-50 dark:bg-gray-900 rounded-2xl p-4 sm:p-8">
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">Student</p>
              <p className="text-4xl font-display font-bold text-gray-900 dark:text-white">$70</p>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">per Rotary year</p>
              <p className="text-xs text-gray-600 dark:text-gray-400 mt-4">Valid student ID required</p>
            </div>
          </div>

          <p className="text-sm text-gray-600 dark:text-gray-400 mt-4 sm:mt-6">
            The Rotary year runs from July 1 to June 30. If you join between January and June, you pay half
            for your first year: $45 for professionals or $35 for students. Dues can be paid online or in person.
          </p>
        </div>
      </section>

      {/* Associate Membership */}
      <section className="section-padding bg-cranberry/5 dark:bg-cranberry/10">
        <div className="container-page">
          <div className="max-w-3xl">
            <h2 className="text-3xl font-display font-bold text-gray-900 dark:text-white mb-4">Already in another Rotaract club?</h2>
            <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
              Active members of another Rotaract club are welcome to take part in RCUN as{' '}
              <strong>Associate Members</strong>. Because Rotary doesn&apos;t charge dues twice, Associates{' '}
              <strong>pay no RCUN dues</strong>, so they join our meetings, service projects, and events at the
              standard (non-member) rate and don&apos;t receive member perks or partner discounts. Associates
              don&apos;t vote on club matters or hold office, and after their first three months are expected to
              join a committee and get involved like everyone else.
            </p>
            <p className="mt-4 sm:mt-6 text-sm text-gray-600 dark:text-gray-400">
              Want the full benefits, perks, and a vote? Become a <strong>full member</strong> anytime by paying
              annual dues. Questions?{' '}
              <a href={`mailto:${SITE.membershipEmail}`} className="text-brand font-medium hover:underline">
                {SITE.membershipEmail}
              </a>
            </p>
          </div>
        </div>
      </section>

      {/* Interest Form */}
      <section id="interest" className="section-padding bg-gray-50 dark:bg-gray-900/50">
        <div className="container-page">
          <div className="max-w-xl">
            <div className="mb-5 sm:mb-10">
              <h2 className="text-3xl font-display font-bold text-gray-900 dark:text-white mb-3">
                Let us know you&apos;re coming
              </h2>
              <p className="text-gray-600 dark:text-gray-400">
                Fill out this quick form and a board member will reach out with details on our next meeting.
              </p>
            </div>
            <MembershipInterestForm />
          </div>
        </div>
      </section>
    </>
  );
}
