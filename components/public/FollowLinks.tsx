import { cn } from '@/lib/utils/cn';
import { socials } from '@/lib/socials';

const followable = socials.filter((social) => social.label !== 'Facebook');

/** Instagram and LinkedIn buttons. Plain links, so no tracking scripts load. */
export default function FollowLinks({ className }: { className?: string }) {
  return (
    <ul className={cn('flex flex-wrap gap-3', className)}>
      {followable.map((social) => (
        <li key={social.label}>
          <a
            href={social.href}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-md gap-2.5 bg-cranberry text-white hover:bg-cranberry-800 focus-visible:ring-cranberry"
          >
            <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4" aria-hidden="true">
              <path d={social.path} />
            </svg>
            {social.label}
          </a>
        </li>
      ))}
    </ul>
  );
}
