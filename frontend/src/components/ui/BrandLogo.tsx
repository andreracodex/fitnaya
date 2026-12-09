import fitnayaLogo from '@/assets/fitnaya-logo.png';
import { cn } from '@/lib/utils';

interface BrandLogoProps {
  className?: string;
}

export function BrandLogo({ className }: BrandLogoProps) {
  return (
    <svg
      className={cn('h-6 w-6 shrink-0 fill-current text-primary-500', className)}
      viewBox="0 0 100 100"
      aria-hidden="true"
    >
      {/* Top slanted bar */}
      <path d="M32.8 25 H73 L66.6 36 H26.4 Z" />
      {/* Left F-stem + middle bar */}
      <path d="M22.5 44 H50 L43.6 55 H28.2 L16.6 75 H4.5 Z" />
      {/* Right slanted checkmark */}
      <path d="M82.7 25 H95.5 L66.5 75 H54.5 L46.7 61.5 L53.1 50.5 L60.6 63.5 Z" />
    </svg>
  );
}

interface BrandLockupProps {
  logoUrl?: string | null;
  gymName: string;
  className?: string;
  imgClassName?: string;
}

export function BrandLockup({
  logoUrl,
  gymName,
  className,
  imgClassName,
}: BrandLockupProps) {
  if (logoUrl) {
    const words = gymName.trim().split(' ');
    const firstWord = words[0] ?? 'Fitnaya';
    const restWords = words.slice(1).join(' ');

    return (
      <span className={cn('flex items-center gap-2 text-xl font-extrabold italic tracking-tight', className)}>
        <img src={logoUrl} alt={gymName} className="h-6 w-6 rounded object-cover" />
        <span className="truncate tracking-wide text-white">
          {firstWord}
          {restWords && <span className="text-primary-500"> {restWords}</span>}
        </span>
      </span>
    );
  }

  return (
    <img
      src={fitnayaLogo}
      alt={gymName || 'Fitnaya'}
      className={cn('h-7 w-auto object-contain select-none', imgClassName)}
    />
  );
}
