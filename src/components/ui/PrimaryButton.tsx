import React, { forwardRef } from 'react';
import { motion, type HTMLMotionProps } from 'framer-motion';
import { Loader2 } from 'lucide-react';
import { cn } from '@/utils/cn';

export interface PrimaryButtonProps extends Omit<HTMLMotionProps<'button'>, 'children'> {
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  children: React.ReactNode;
}

export const PrimaryButton = forwardRef<HTMLButtonElement, PrimaryButtonProps>(
  (
    {
      isLoading = false,
      leftIcon,
      rightIcon,
      className,
      children,
      disabled,
      ...props
    },
    ref
  ) => {
    return (
      <motion.button
        ref={ref}
        whileHover={{ scale: disabled || isLoading ? 1 : 1.02 }}
        whileTap={{ scale: disabled || isLoading ? 1 : 0.98 }}
        className={cn(
          'inline-flex items-center justify-center font-medium text-sm px-5 py-2.5 gap-2 rounded-xl transition-all select-none cursor-pointer',
          'bg-[#22C55E] text-white hover:bg-[#16A34A]',
          'focus:outline-none focus:ring-2 focus:ring-[#22C55E] focus:ring-offset-2',
          'disabled:opacity-60 disabled:cursor-not-allowed shadow-sm hover:shadow',
          className
        )}
        disabled={disabled || isLoading}
        {...props}
      >
        {isLoading ? (
          <Loader2 className="w-4 h-4 animate-spin text-white" />
        ) : (
          leftIcon
        )}
        <span>{children}</span>
        {!isLoading && rightIcon}
      </motion.button>
    );
  }
);

PrimaryButton.displayName = 'PrimaryButton';
export default PrimaryButton;
