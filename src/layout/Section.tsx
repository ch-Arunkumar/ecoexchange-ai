import React from 'react';
import { cn } from '@/utils/cn';

export interface SectionProps extends React.HTMLAttributes<HTMLElement> {
  padding?: 'none' | 'sm' | 'md' | 'lg';
  children: React.ReactNode;
}

export const Section: React.FC<SectionProps> = ({
  padding = 'md',
  className,
  children,
  ...props
}) => {
  const paddings = {
    none: 'py-0',
    sm: 'py-10 md:py-14',
    md: 'py-16 md:py-24',
    lg: 'py-24 md:py-32',
  };

  return (
    <section className={cn('relative w-full overflow-hidden', paddings[padding], className)} {...props}>
      {children}
    </section>
  );
};
