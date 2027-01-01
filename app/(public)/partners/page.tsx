import type { Metadata } from 'next';
import HeroSection from '@/components/public/HeroSection';
import { generateMeta } from '@/lib/seo';
import { SITE } from '@/lib/constants';

export const metadata: Metadata = generateMeta({
  title: 'Partners & Sponsors',
  description:
    `Partner with ${SITE.name}: sponsorship and collaboration opportunities for organizations looking to support young leaders and community service in New York City.`,
  path: '/partners',
});

const partnershipTiers = [
  {
    name: 'Community partner',
    price: 'In kind',
    description: 'Collaborate on a service project, co-host an event, or provide in-kind support.',
    features: [
      'Logo on event materials',
      'Social media shout-out',
      'Invitation to co-branded events',
      'Certificate of partnership',
    ],
    highlight: false,
  },
  {
    name: 'Event sponsor',
    price: '$250+',
    description: 'Sponsor a specific service project, professional development workshop, or social event.',
    features: [
      'Logo at sponsored event',
      'Social media recognition',
      'Opportunity to address attendees',
      'Post-event impact report',
    ],
    highlight: false,
  },
  {
    name: 'Gold sponsor',
    price: '$1,000+',
    description: 'Support our annual programming and get premium visibility across all channels.',
    features: [
      'Logo on website & newsletters',
      'Speaking opportunity at events',
      'Featured social media posts',
      'VIP invitations to all events',
      'Dedicated blog spotlight',
      'Priority event co-hosting',
    ],
    highlight: true,
  },
];

const communityPartners = [
  {
    name: 'Holy Trinity Neighborhood Center',
    focus: 'Our monthly Neighborhood Supper',
    description:
      'On East 88th Street in Manhattan. Each month our members help cook and serve a sit-down dinner for New Yorkers who are homeless or struggling to get by.',
  },
  {
    name: 'Brooklyn Adult & Teen Challenge',
    focus: 'Food pantry service',
    description:
      'A non-profit serving New York since 1958, running a community soup kitchen and food pantry in Fort Greene. We volunteer at the food pantry.',
  },
  {
    name: 'Alliance for Positive Change',
    focus: 'Harm-reduction kit builds',
    description:
      'Supports New Yorkers living with HIV and other chronic health conditions. We assemble care kits with them, and our 2025 gala raised funds for their work.',
  },
  {
    name: 'NYC Parks',
    focus: '“It’s My Park” cleanups',
    description:
      'We join park rejuvenation and cleanup days to care for the public green spaces that make our city livable.',
  },
  {
    name: 'Sure We Can',
    focus: 'Recycling & sustainability',
    description:
      'A Brooklyn recycling and redemption non-profit supporting canners and a greener city, where our members volunteer.',
  },
  {
    name: 'Alzheimer’s Association',
    focus: 'Walk to End Alzheimer’s',
    description:
      'We walk and fundraise for the third-largest funder of Alzheimer’s research in the world.',
  },
  {
    name: 'Rotary District 7230',
    focus: 'Our home district',
    description:
      'We serve alongside Rotary and Rotaract clubs across New York through district-wide days of service and initiatives.',
  },
];

const reasons = [
  {
    title: 'Reach young professionals',
    description: 'Connect with a vibrant community of young professionals, changemakers, and leaders building careers in NYC.',
  },
  {
    title: 'Back real service',
    description:
      'Associate your brand with meaningful community service, UN partnerships, and global fellowship.',
  },
  {
    title: 'Be seen',
    description:
      'Get your name in front of an engaged, diverse audience through events, digital channels, and print materials.',
  },
  {
    title: 'Meet our network',
    description:
      'Attend our events, meet our members, and tap into the broader Rotary International network.',
  },
];

export default function PartnersPage() {
  return (
    <>
      <HeroSection
        title="Partner with us"
        subtitle="We work with organizations that share our commitment to service, leadership and community."
        image="/media/gallery/whatsapp/community-service/00000085-PHOTO-2024-11-03-18-33-53.jpg"
        imagePosition="50% 45%"
      >
        <div className="flex flex-wrap gap-3">
          <a href={`mailto:${SITE.email}?subject=Partnership%20Inquiry`} className="btn-lg btn-gold">Email us</a>
          <a href="#ways-to-partner" className="btn-lg bg-white/15 text-white backdrop-blur-sm hover:bg-white/25 focus-visible:ring-white">
            Ways to partner
          </a>
        </div>
      </HeroSection>

      {/* Why partner */}
      <section className="section-padding bg-white dark:bg-gray-950">
        <div className="container-page">
          <h2 className="max-w-2xl font-display text-3xl font-bold leading-tight text-gray-900 text-balance dark:text-white sm:text-4xl">
            Support the next generation of leaders
          </h2>
          <div className="mt-5 grid gap-x-8 gap-y-5 sm:mt-10 sm:gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
            {reasons.map((r) => (
              <div key={r.title}>
                <h3 className="font-display text-lg font-bold text-gray-900 dark:text-white">{r.title}</h3>
                <p className="mt-2 leading-relaxed text-gray-600 dark:text-gray-400">{r.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Ways to partner */}
      <section id="ways-to-partner" className="section-padding scroll-mt-16 bg-gray-50 dark:bg-gray-900">
        <div className="container-page">
          <h2 className="font-display text-3xl font-bold text-gray-900 dark:text-white sm:text-4xl">Ways to partner</h2>
          <p className="mt-2 sm:mt-4 max-w-2xl text-lg text-gray-600 dark:text-gray-400">
            Co-host one event, or support the club all year.
          </p>
          <div className="mt-5 sm:mt-10 grid gap-4 md:grid-cols-3 lg:gap-6">
            {partnershipTiers.map((tier) => (
              <div
                key={tier.name}
                className={`flex flex-col rounded-2xl p-5 sm:p-7 lg:p-8 ${
                  tier.highlight ? 'bg-cranberry-900 text-white' : 'bg-white text-gray-900 dark:bg-gray-800 dark:text-white'
                }`}
              >
                <h3 className="font-display text-lg font-bold">{tier.name}</h3>
                <p className={`mt-1 font-display text-4xl font-extrabold tracking-tight ${tier.highlight ? 'text-gold' : ''}`}>{tier.price}</p>
                <p className={`mt-3 sm:mt-4 leading-relaxed ${tier.highlight ? 'text-white/85' : 'text-gray-600 dark:text-gray-300'}`}>{tier.description}</p>
                <ul className={`mt-4 space-y-1.5 sm:mt-6 sm:space-y-2.5 ${tier.highlight ? 'text-white' : 'text-gray-800 dark:text-gray-200'}`}>
                  {tier.features.map((f) => (
                    <li key={f} className="flex items-start gap-3">
                      <svg aria-hidden="true" className={`mt-1 h-4 w-4 shrink-0 ${tier.highlight ? 'text-gold' : 'text-brand'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                      </svg>
                      {f}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Community partners */}
      <section className="section-padding bg-white dark:bg-gray-950">
        <div className="container-page">
          <h2 className="font-display text-3xl font-bold text-gray-900 dark:text-white sm:text-4xl">Who we serve with</h2>
          <p className="mt-2 sm:mt-4 max-w-2xl text-lg text-gray-600 dark:text-gray-400">
            The organizations we volunteer, fundraise and build community with across New York City.
          </p>
          <div className="mt-6 grid gap-x-10 gap-y-6 sm:mt-12 sm:gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {communityPartners.map((p) => (
              <div key={p.name}>
                <h3 className="font-display text-xl font-bold text-gray-900 dark:text-white">{p.name}</h3>
                <p className="mt-1 font-medium text-brand">{p.focus}</p>
                <p className="mt-1.5 sm:mt-3 leading-relaxed text-gray-600 dark:text-gray-400">{p.description}</p>
              </div>
            ))}
          </div>
          <p className="mt-8 max-w-3xl font-display text-xl sm:mt-16 sm:text-2xl font-bold leading-snug text-gray-900 text-balance dark:text-white">
            Sponsored by {SITE.sponsor}, we belong to a network of 1.4 million Rotarians in 46,000+ clubs across 200+ countries.
          </p>
        </div>
      </section>
    </>
  );
}
