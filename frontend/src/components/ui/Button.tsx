import type { ButtonHTMLAttributes } from 'react';
import { Link } from 'react-router-dom';
import { cn } from '@/lib/utils';

type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
type ButtonSize = 'sm' | 'md' | 'lg';

interface BaseProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
}

interface ButtonProps extends BaseProps, ButtonHTMLAttributes<HTMLButtonElement> {
  to?: never;
}

interface LinkButtonProps extends BaseProps {
  to: string;
  children: React.ReactNode;
}

export function Button({
  className,
  variant = 'primary',
  size = 'md',
  to,
  children,
  ...props
}: ButtonProps | LinkButtonProps) {
  const classes = cn(
    'inline-flex items-center justify-center gap-2 rounded-xl font-medium transition focus:outline-none focus:ring-2 focus:ring-primary-400 focus:ring-offset-2 focus:ring-offset-background disabled:opacity-50 disabled:pointer-events-none',
    variant === 'primary' && 'bg-primary-500 text-background hover:bg-primary-400',
    variant === 'secondary' && 'bg-accent-500 text-white hover:bg-accent-400',
    variant === 'outline' &&
      'border border-line bg-transparent text-text hover:border-primary-400 hover:text-primary-200',
    variant === 'ghost' && 'bg-transparent text-text hover:bg-white/5',
    variant === 'danger' && 'bg-rose-500/15 text-rose-300 border border-rose-500/30 hover:bg-rose-500/25',
    size === 'sm' && 'px-3 py-2 text-sm',
    size === 'md' && 'px-5 py-2.5 text-sm',
    size === 'lg' && 'px-6 py-3.5 text-base',
    className,
  );

  if (to) {
    return (
      <Link className={classes} to={to}>
        {children}
      </Link>
    );
  }

  return (
    <button className={classes} {...(props as ButtonHTMLAttributes<HTMLButtonElement>)}>
      {children}
    </button>
  );
}
