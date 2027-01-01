import type { Metadata } from 'next';
import SafeImage from '@/components/ui/SafeImage';
import HeroSection from '@/components/public/HeroSection';
import { generateMeta } from '@/lib/seo';
import { boardPortrait } from '@/lib/media/boardPortraits';
import { getBoardMembers, getPastBoards } from '@/lib/firebase/queries';

export const revalidate = 600; // 10 min: leadership rarely changes

export const metadata: Metadata = generateMeta({
  title: 'Leadership',
  description: 'Meet the board of directors leading Rotaract NYC through another year of service and fellowship.',
  path: '/leadership',
});

const initialsOf = (name: string) =>
  (name || '').split(' ').map((w) => w?.[0] || '').join('').slice(0, 2).toUpperCase();

function Initials({ name }: { name: string }) {
  return (
    <span aria-hidden="true" className="absolute inset-0 flex items-center justify-center bg-cranberry-900 font-display text-5xl font-extrabold text-white/90">
      {initialsOf(name)}
    </span>
  );
}

function MemberCard({ member }: { member: Awaited<ReturnType<typeof getBoardMembers>>[number] }) {
  const { src, backup } = boardPortrait(member);
  const photo = { alt: member.name, fill: true, sizes: '(max-width: 1024px) 50vw, 300px', className: 'object-cover object-top' };
  const initials = <Initials name={member.name} />;
  return (
    <li>
      <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-gray-100 dark:bg-gray-800">
        {src ? (
          <SafeImage {...photo} src={src} fallback={backup ? <SafeImage {...photo} src={backup} fallback={initials} /> : initials} />
        ) : (
          initials
        )}
      </div>
      <h2 className="mt-3 font-display text-lg font-bold leading-tight text-gray-900 dark:text-white">{member.name}</h2>
      <p className="mt-1 text-gray-600 dark:text-gray-400">{member.title}</p>
      {member.linkedIn && member.linkedIn !== '#' && (
        <a
          href={member.linkedIn}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${member.name} on LinkedIn`}
          className="inline-block py-1.5 text-sm font-semibold text-brand hover:underline"
        >
          LinkedIn
        </a>
      )}
    </li>
  );
}

function PastBoard({ board }: { board: Awaited<ReturnType<typeof getPastBoards>>[number] }) {
  return (
    <div>
      <h3 className="font-display text-lg font-bold text-gray-900 dark:text-white">{board.year}</h3>
      <ul className="mt-3 space-y-2.5 sm:mt-4 sm:space-y-3">
        {board.members.map((m, i) => (
          <li key={`${m.name}-${i}`} className="flex items-center gap-3">
            <span className="relative flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-gray-200 text-xs font-bold text-gray-700 dark:bg-gray-800 dark:text-gray-300">
              {m.photoURL ? (
                <SafeImage src={m.photoURL} alt="" fill sizes="44px" className="object-cover" fallback={initialsOf(m.name)} />
              ) : (
                initialsOf(m.name)
              )}
            </span>
            <span>
              <span className="block font-semibold leading-tight text-gray-900 dark:text-white">{m.name}</span>
              <span className="block text-sm text-gray-600 dark:text-gray-400">{m.title}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default async function LeadershipPage() {
  const [board, pastBoards] = await Promise.all([getBoardMembers(), getPastBoards()]);

  return (
    <>
      <HeroSection
        title="Meet the board"
        subtitle="The volunteers running the club this Rotary year."
        image="/media/gallery/whatsapp/food-pantry/00000227-PHOTO-2024-12-22-08-44-21.jpg"
        imagePosition="50% 35%"
      />

      <section className="section-padding bg-white dark:bg-gray-950">
        <div className="container-page">

          {/* Current board — photo-first cards in a uniform grid */}
          <ul className="grid grid-cols-2 gap-x-4 gap-y-6 sm:gap-y-10 sm:gap-x-6 lg:grid-cols-4">
            {board.map((member) => (
              <MemberCard key={member.id} member={member} />
            ))}
          </ul>

          {/* Past boards: recent years open, the archive one tap away */}
          {pastBoards.length > 0 && (
            <div className="mt-12 sm:mt-24">
              <h2 className="text-3xl font-display font-bold text-gray-900 dark:text-white sm:text-4xl">Past boards</h2>
              <p className="mt-2 text-gray-600 dark:text-gray-400">
                The leaders who guided the club in previous Rotary years.
              </p>
              <div className="mt-6 grid items-start gap-8 sm:mt-10 sm:gap-10 md:grid-cols-2">
                {pastBoards.slice(0, 2).map((pb) => (
                  <PastBoard key={pb.year} board={pb} />
                ))}
              </div>
              {pastBoards.length > 2 && (
                <details className="group mt-5 sm:mt-10">
                  <summary className="flex min-h-[48px] cursor-pointer list-none items-center gap-2 font-semibold text-brand [&::-webkit-details-marker]:hidden">
                    Earlier boards, back to {pastBoards[pastBoards.length - 1].year}
                    <svg aria-hidden="true" className="h-4 w-4 transition-transform group-open:rotate-180" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </summary>
                  <div className="mt-6 grid items-start gap-10 sm:grid-cols-2 lg:grid-cols-3">
                    {pastBoards.slice(2).map((pb) => (
                      <PastBoard key={pb.year} board={pb} />
                    ))}
                  </div>
                </details>
              )}
            </div>
          )}

        </div>
      </section>
    </>
  );
}
