import React, { forwardRef } from 'react';
import { cn } from '@/utils/cn';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, helperText, leftIcon, rightIcon, className, id, ...props }, ref) => {
    const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);

    return (
      <div className="flex flex-col gap-1.5 w-full">
        {label && (
          <label htmlFor={inputId} className="text-xs font-semibold uppercase tracking-wider text-[#0F172A] dark:text-slate-200">
            {label}
          </label>
        )}
        <div className="relative flex items-center w-full">
          {leftIcon && <div className="absolute left-3.5 text-[#6B7280] dark:text-slate-400 pointer-events-none">{leftIcon}</div>}
          <input
            id={inputId}
            ref={ref}
            className={cn(
              'w-full bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-800 text-[#111827] dark:text-white placeholder:text-[#9CA3AF] dark:placeholder:text-slate-500 text-sm rounded-xl px-3.5 py-2.5 transition-all focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:border-transparent disabled:bg-slate-50 dark:disabled:bg-slate-950 disabled:opacity-70',
              leftIcon && 'pl-10',
              rightIcon && 'pr-10',
              error && 'border-red-500 focus:ring-red-500',
              className
            )}
            {...props}
          />
          {rightIcon && <div className="absolute right-3.5 text-[#6B7280] dark:text-slate-400 pointer-events-none">{rightIcon}</div>}
        </div>
        {error ? (
          <span className="text-xs text-red-600 font-medium">{error}</span>
        ) : (
          helperText && <span className="text-xs text-[#6B7280]">{helperText}</span>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';
