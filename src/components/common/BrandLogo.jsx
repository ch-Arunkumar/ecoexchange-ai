import React from 'react';

export const BrandLogo = ({
  size = 'md',
  className = '',
  withShadow = true,
  alt = 'EcoExchange AI Logo',
  ...props
}) => {
  const sizeMap = {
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
