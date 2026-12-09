import type { InputHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
}

export function Input({ label, className, id, ...props }: InputProps) {
  return (
    <label className="block space-y-1.5" htmlFor={id}>
      {label && <span className="text-xs font-medium text-muted">{label}</span>}
      <input
        id={id}
        className={cn(
          'w-full rounded-2xl border border-line bg-surface px-4 py-3 text-sm text-text placeholder:text-muted focus:border-primary-400 focus:outline-none focus:ring-2 focus:ring-primary-400/30',
          className,
        )}
        {...props}
      />
    </label>
  );
}
