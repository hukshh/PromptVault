import React from 'react';

export default function Card({ children, className = '', hoverEffect = false, ...props }) {
  return (
    <div
      className={`bg-dark-card border border-dark-border rounded-2xl p-6 shadow-xl transition-all duration-300 ${
        hoverEffect ? 'hover:scale-[1.01] hover:border-dark-border/80 hover:shadow-2xl' : ''
      } ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
