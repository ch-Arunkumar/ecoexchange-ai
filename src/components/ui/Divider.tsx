import React from 'react';
import { cn } from '@/utils/cn';

export interface DividerProps extends React.HTMLAttributes<HTMLDivElement> {
  orientation?: 'horizontal' | 'vertical';
}

export const Divider: React.FC<DividerProps> = ({
  orientation = 'horizontal',
  className,
  ...props
}) => {
  return (
    <div
      className={cn(
        'bg-[#E5E7EB] shrink-0',
        orientation === 'horizontal' ? 'h-[1px] w-full my-6' : 'w-[1px] h-full mx-4',
        className
      )}
      {...props}
    />
  );
};
