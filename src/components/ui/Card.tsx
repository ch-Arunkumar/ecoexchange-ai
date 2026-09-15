import React from 'react';
import { motion, type HTMLMotionProps } from 'framer-motion';
import { cn } from '@/utils/cn';

export interface CardProps extends HTMLMotionProps<'div'> {
  hover?: boolean;
  hoverEffect?: boolean;
  glass?: boolean;
  padding?: string | boolean;
  children: React.ReactNode;
}

export const Card: React.FC<CardProps> = ({
  hover,
  hoverEffect = true,
  glass = false,
  padding = true,
  className,
  children,
  ...props
}) => {
  const isHoverable = hover !== undefined ? hover : hoverEffect;
  const paddingClass = typeof padding === 'string' 
    ? padding 
    : padding === false 
    ? 'p-0' 
    : 'p-6';

  return (
    <motion.div
      whileHover={isHoverable ? { y: -4, transition: { duration: 0.2 } } : undefined}
      className={cn(
        'rounded-2xl transition-all border border-[#E5E7EB] dark:border-slate-800',
        paddingClass,
        glass
          ? 'glass-card shadow-sm dark:bg-slate-900/60 dark:border-slate-800'
          : 'bg-white dark:bg-slate-900 shadow-[0_2px_10px_-3px_rgba(0,0,0,0.05)] dark:shadow-none hover:shadow-[0_12px_24px_-6px_rgba(0,0,0,0.08)]',
        className
      )}
      {...props}
    >
      {children}
    </motion.div>
  );
};

export default Card;
