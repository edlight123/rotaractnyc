import Link from 'next/link';
import Image from 'next/image';
import { SITE } from '@/lib/constants';
import { socials } from '@/lib/socials';
import NewsletterSignup from '@/components/public/NewsletterSignup';

/**
 * Footer, built as a club colophon rather than a product footer.
 *
 * The old version stacked four full-width zones — a cranberry CTA slab, a
 * floating newsletter card, a four-column grid and a legal bar — and the
 * grid was badly lopsided: nine links in one column against two short ones,
 * leaving a large hole across the right half. Three of the four headings
 * ("Quick Links", "Contact", "Follow Us") were template words that described
 * the furniture rather than the club.
 *
 * What a service club's footer actually needs to say is its standing
 * details: where it meets, when, how to reach it, who charters it. Those are
 * set as a definition list, which is what they are, instead of a stack of
 * stroke icons. The nine links are split by intent — what you can read
 * versus what you can join — which balances the columns as a side effect of
 * meaning something.
 *
 * The cranberry band is kept as the single accent: the footer sits on every
 * public page, and most of them have no join CTA of their own.
 */

const exploreLinks = [
  { label: 'About us', href: '/about' },
  { label: 'Events', href: '/events' },
  { label: 'News', href: '/news' },
  { label: 'Gallery', href: '/gallery' },
  { label: 'Leadership', href: '/leadership' },
];

const involvementLinks = [
  { label: 'Become a member', href: '/membership' },
  { label: 'Donate', href: '/donate' },
  { label: 'Partner with us', href: '/partners' },
  { label: 'Contact', href: '/contact' },
];

function LinkColumn({ title, links }: { title: string; links: { label: string; href: string }[] }) {
  return (
    <nav aria-label={title}>
      <h2 className="text-sm font-semibold text-white">{title}</h2>
      <ul className="mt-4 space-y-2.5">
        {links.map((link) => (
          <li key={link.href}>
            <Link
              href={link.href}
              className="text-sm text-gray-400 hover:text-white focus-visible:text-white transition-colors"
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export default function Footer() {
  return (
    <footer className="bg-gray-950 text-gray-300" role="contentinfo">
      {/* Invitation */}
      <div className="bg-cranberry">
        <div className="container-page py-8 flex flex-col sm:flex-row sm:items-center justify-between gap-5 text-white">
          <p className="font-display text-lg font-bold">
            There is a place for you in this club.
          </p>
          <Link
            href="/membership"
            className="btn-md shrink-0 bg-white text-cranberry hover:bg-cranberry-50 font-bold rounded-xl shadow-sm transition-colors"
          >
            Become a member
          </Link>
        </div>
      </div>

      <div className="container-page py-14 lg:py-16">
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-12 lg:gap-10">
          {/* Club identity. The motto is the one loud thing down here — it is
              the club's actual name for itself, not decoration. */}
          <div className="lg:col-span-4">
            <Image
              src="/rotaract-logo.png"
              alt={SITE.name}
              width={240}
              height={60}
              className="h-11 w-auto brightness-0 invert"
            />
            <p className="mt-5 max-w-[34ch] text-sm leading-relaxed text-gray-400">
              Young professionals and emerging leaders in New York City, working in service,
              leadership, and global fellowship.
            </p>
            <p className="mt-6 font-display text-base font-bold text-gold">{SITE.motto}</p>

            <ul className="mt-6 -ml-2.5 flex items-center gap-1">
              {socials.map((social) => (
                <li key={social.label}>
                  <a
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.label}
                    className="flex h-11 w-11 items-center justify-center rounded-lg text-gray-500 hover:bg-gray-900 hover:text-white focus-visible:bg-gray-900 focus-visible:text-white transition-colors"
                  >
                    <svg aria-hidden="true" className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
                      <path d={social.path} />
                    </svg>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-2">
            <LinkColumn title="Explore" links={exploreLinks} />
          </div>

          <div className="lg:col-span-2">
            <LinkColumn title="Get involved" links={involvementLinks} />
          </div>

          {/* Standing details — a definition list, because that is the shape
              of the information. Meeting time leads: it is the question a
              prospective member actually arrives with. */}
          <div className="lg:col-span-4">
            <h2 className="text-sm font-semibold text-white">Find us</h2>
            <dl className="mt-4 space-y-3.5 text-sm">
              <div>
                <dt className="text-gray-400">We meet</dt>
                <dd className="mt-0.5 text-gray-300">{SITE.meetingSchedule}</dd>
              </div>
              <div>
                <dt className="text-gray-400">Mailing address</dt>
                <dd className="mt-0.5 text-gray-300">{SITE.address}</dd>
              </div>
              <div>
                <dt className="text-gray-400">General enquiries</dt>
                <dd className="mt-0.5">
                  <a
                    href={`mailto:${SITE.email}`}
                    className="text-gray-300 underline decoration-gray-700 underline-offset-4 hover:text-white hover:decoration-gray-400 focus-visible:text-white transition-colors"
                  >
                    {SITE.email}
                  </a>
                </dd>
              </div>
              <div>
                <dt className="text-gray-400">Joining the club</dt>
                <dd className="mt-0.5">
                  <a
                    href={`mailto:${SITE.membershipEmail}`}
                    className="text-gray-300 underline decoration-gray-700 underline-offset-4 hover:text-white hover:decoration-gray-400 focus-visible:text-white transition-colors"
                  >
                    {SITE.membershipEmail}
                  </a>
                </dd>
              </div>
            </dl>
          </div>
        </div>

        {/* Newsletter, on the same band rather than floating above it. */}
        <div className="mt-14 border-t border-gray-800/80 pt-8 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="font-display text-base font-bold text-white">
              Hear what the club is up to
            </h2>
            <p className="mt-1 text-sm text-gray-400">
              Events, service projects, and stories, about once a month.
            </p>
          </div>
          <NewsletterSignup source="footer" className="lg:w-[420px] lg:shrink-0" />
        </div>
      </div>

      <div className="border-t border-gray-800/80">
        <div className="container-page py-6 flex flex-col gap-3 text-xs text-gray-400 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {SITE.name}. Chartered by{' '}
            <span className="text-gray-400">{SITE.sponsor}</span>.
          </p>
          <Link
            href="/portal/login"
            className="text-gray-400 hover:text-white focus-visible:text-white transition-colors"
          >
            Member sign-in
          </Link>
        </div>
      </div>
    </footer>
  );
}
