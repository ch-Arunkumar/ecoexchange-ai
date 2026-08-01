import React from 'react';
import { motion, type Variants } from 'framer-motion';
import { cn } from '@/utils/cn';
import { Badge } from './Badge';

export interface SectionTitleProps {
  badge?: string;
  title: string;
  subtitle?: string;
  center?: boolean;
  align?: 'left' | 'center' | 'right';
  className?: string;
}

export const SectionTitle: React.FC<SectionTitleProps> = ({
  badge,
  title,
  subtitle,
  center = false,
  align,
  className,
}) => {
  // Determine alignment (center prop takes precedence if true, otherwise align prop or default center)
  const effectiveAlign = center ? 'center' : align || 'center';

  const alignStyles = {
    left: 'text-left items-start',
    center: 'text-center items-center mx-auto',
    right: 'text-right items-end ml-auto',
  };

  const fadeUpVariant: Variants = {
    hidden: { opacity: 0, y: 16 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.5, ease: 'easeOut' },
    },
  };

  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: '-40px' }}
      variants={fadeUpVariant}
      className={cn('flex flex-col max-w-3xl mb-12 md:mb-16', alignStyles[effectiveAlign], className)}
    >
      {badge && (
        <Badge variant="info" className="mb-3">
          {badge}
        </Badge>
      )}
      <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold tracking-tight text-[#0F172A] leading-tight font-heading">
        {title}
      </h2>
      {subtitle && (
        <p className="mt-4 text-base md:text-lg text-[#6B7280] leading-relaxed font-normal">
          {subtitle}
        </p>
      )}
    </motion.div>
  );
};

export default SectionTitle;
