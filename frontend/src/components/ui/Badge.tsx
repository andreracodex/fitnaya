import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

export interface BadgeProps {
  children: ReactNode;
  tone?: 'default' | 'success' | 'warning' | 'accent';
  className?: string;
}

export function Badge({ children, tone = 'default', className }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-3 py-1 text-xs font-medium',
        tone === 'default' && 'bg-white/8 text-text',
        tone === 'success' && 'bg-primary-500/15 text-primary-200',
        tone === 'warning' && 'bg-yellow-500/15 text-yellow-200',
        tone === 'accent' && 'bg-accent-500/15 text-accent-200',
        className,
      )}
    >
      {children}
    </span>
  );
}
