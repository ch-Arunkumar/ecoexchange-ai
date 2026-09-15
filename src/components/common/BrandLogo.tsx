import React from 'react';

export interface BrandLogoProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | number;
  className?: string;
  withShadow?: boolean;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  size = 'md',
  className = '',
  withShadow = true,
  alt = 'EcoExchange AI Logo',
  ...props
}) => {
  const sizeMap: Record<string, string> = {
    xs: 'w-6 h-6 rounded-lg',
    sm: 'w-8 h-8 rounded-xl',
    md: 'w-10 h-10 rounded-xl',
    lg: 'w-12 h-12 rounded-2xl',
    xl: 'w-16 h-16 rounded-2xl',
    '2xl': 'w-20 h-20 rounded-3xl',
  };

  const resolvedClass = typeof size === 'number' 
    ? '' 
    : sizeMap[size] || sizeMap.md;

  const style = typeof size === 'number' 
    ? { width: `${size}px`, height: `${size}px`, ...props.style } 
    : props.style;

  return (
    <img
      src="/brand-logo.png"
      alt={alt}
      style={style}
      className={`object-contain flex-shrink-0 select-none ${
        withShadow ? 'shadow-xs hover:shadow-md transition-shadow' : ''
      } ${resolvedClass} ${className}`}
      loading="eager"
      decoding="async"
      {...props}
    />
  );
};

export default BrandLogo;
