import Image from 'next/image';
import { cn } from '@/lib/utils/cn';

interface HeroSectionProps {
  title: string;
  subtitle?: string;
  children?: React.ReactNode;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  /** Full-width photo behind the title, as on the homepage. Decorative. */
  image?: string;
  /** CSS object-position, to keep faces out from under the title. */
  imagePosition?: string;
}

/** Top padding always clears the fixed 72px navbar. */
const sizes = {
  sm: 'pt-24 pb-7 sm:pt-32 sm:pb-12',
  md: 'pt-24 pb-9 sm:pt-36 sm:pb-16',
  lg: 'pt-28 pb-12 sm:pt-44 sm:pb-24',
};

export default function HeroSection({ title, subtitle, children, className, size = 'md', image, imagePosition }: HeroSectionProps) {
  return (
    <section
      className={cn(
        'text-white',
        image
          ? 'relative flex min-h-[290px] items-end overflow-hidden bg-gray-950 pb-7 pt-24 sm:min-h-[460px] sm:pb-14 sm:pt-32 lg:min-h-[520px]'
          : ['bg-cranberry', sizes[size]],
        className,
      )}
    >
      {image && (
        <>
          <Image src={image} alt="" fill priority sizes="100vw" className="object-cover" style={{ objectPosition: imagePosition }} />
          <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/25 to-black/85" />
          <div className="absolute inset-0 bg-gradient-to-r from-black/45 to-transparent" />
        </>
      )}
      <div className="container-page relative w-full">
        <h1 className="max-w-4xl font-display text-4xl font-extrabold leading-[1.05] tracking-tight text-balance sm:text-5xl lg:text-6xl">{title}</h1>
        {subtitle && <p className="mt-3 max-w-2xl sm:mt-4 text-lg text-white/90">{subtitle}</p>}
        {children && <div className="mt-5 sm:mt-8">{children}</div>}
      </div>
    </section>
  );
}
