import { cn } from '@/lib/utils/cn';

interface HeroSectionProps {
  title: string;
  subtitle?: string;
  children?: React.ReactNode;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

/** Top padding always clears the fixed 72px navbar. */
const sizes = {
  sm: 'pt-28 pb-10 sm:pt-32 sm:pb-12',
  md: 'pt-32 pb-14 sm:pt-36 sm:pb-16',
  lg: 'pt-36 pb-20 sm:pt-44 sm:pb-24',
};

export default function HeroSection({ title, subtitle, children, className, size = 'md' }: HeroSectionProps) {
  return (
    <section className={cn('bg-cranberry text-white', sizes[size], className)}>
      <div className="container-page">
        <h1 className="text-4xl sm:text-5xl font-display font-extrabold leading-[1.05] text-balance">{title}</h1>
        {subtitle && <p className="mt-4 max-w-2xl text-lg text-white/85">{subtitle}</p>}
        {children && <div className="mt-8">{children}</div>}
      </div>
    </section>
  );
}
