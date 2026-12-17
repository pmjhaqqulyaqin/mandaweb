import React from 'react';
import { cn } from '../utils/cn';

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'primary' | 'secondary' | 'success' | 'warning' | 'danger' | 'outline';
}

export function Badge({ className, variant = 'default', ...props }: BadgeProps) {
  const variants = {
    default: 'bg-[#F0F4F1] text-[#26352D] dark:bg-[#1C2A22] dark:text-[#E2ECE6]',
    primary: 'bg-[#E8F1EA] text-[#145C3B] dark:bg-[#145C3B]/30 dark:text-[#86EFAC]',
    secondary: 'bg-[#26764F]/10 text-[#26764F] dark:bg-[#26764F]/25 dark:text-[#A7F3D0]',
    success: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300',
    warning: 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300',
    danger: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300',
    outline: 'border border-border-light dark:border-border-dark text-text-secondary dark:text-text-darkSecondary bg-white/70 dark:bg-transparent',
  };

  return (
    <div
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold tracking-wide transition-colors focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2',
        variants[variant],
        className
      )}
      {...props}
    />
  );
}
