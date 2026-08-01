import React from 'react';
import { cn } from '@/utils/cn';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'slate' | 'green' | 'blue' | 'muted' | 'outline';
  size?: 'sm' | 'md';
  children: React.ReactNode;
}

export const Badge: React.FC<BadgeProps> = ({
  variant = 'slate',
  size = 'md',
  className,
  children,
  ...props
}) => {
  const variants = {
    slate: 'bg-slate-100 text-[#0F172A] border border-slate-200',
    green: 'bg-emerald-50 text-emerald-700 border border-emerald-200/60',
    blue: 'bg-blue-50 text-blue-700 border border-blue-200/60',
    muted: 'bg-slate-50 text-[#6B7280] border border-slate-200',
    outline: 'bg-transparent text-[#111827] border border-[#E5E7EB]',
  };

  const sizes = {
    sm: 'text-[11px] px-2 py-0.5 font-medium rounded-md',
    md: 'text-xs px-2.5 py-1 font-medium rounded-lg',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 leading-none tracking-wide select-none',
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
};
