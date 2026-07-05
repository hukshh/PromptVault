import React from 'react';

export default function Container({ children, className = '', size = 'lg', ...props }) {
  const maxSizes = {
    sm: 'max-w-3xl',
    md: 'max-w-5xl',
    lg: 'max-w-7xl',
    xl: 'max-w-[90rem]',
  };

  return (
    <div className={`w-full mx-auto px-4 sm:px-6 lg:px-8 ${maxSizes[size] || maxSizes.lg} ${className}`} {...props}>
      {children}
    </div>
  );
}
