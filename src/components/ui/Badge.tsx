import React from 'react';
import { cn } from '@/utils/cn';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'success' | 'info' | 'warning' | 'slate' | 'green' | 'blue' | 'muted' | 'outline';
  size?: 'sm' | 'md';
  children: React.ReactNode;
}

export const Badge: React.FC<BadgeProps> = ({
  variant = 'info',
  size = 'md',
  className,
  children,
  ...props
}) => {
  const variants = {
    success: 'bg-emerald-50 text-emerald-700 border border-emerald-200/80',
    info: 'bg-blue-50 text-blue-700 border border-blue-200/80',
    warning: 'bg-amber-50 text-amber-700 border border-amber-200/80',
    slate: 'bg-slate-100 text-[#0F172A] border border-slate-200',
    green: 'bg-emerald-50 text-emerald-700 border border-emerald-200/80',
    blue: 'bg-blue-50 text-blue-700 border border-blue-200/80',
    muted: 'bg-slate-50 text-[#6B7280] border border-slate-200',
    outline: 'bg-transparent text-[#111827] border border-[#E5E7EB]',
  };

  const sizes = {
    sm: 'text-[11px] px-2.5 py-0.5 font-medium rounded-full',
    md: 'text-xs px-3 py-1 font-medium rounded-full',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 leading-none tracking-wide select-none',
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

export default Badge;
