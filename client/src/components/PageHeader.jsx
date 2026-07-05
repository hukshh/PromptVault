import React from 'react';

export default function PageHeader({ title, description, children, className = '' }) {
  return (
    <div className={`flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-6 border-b border-dark-border mb-8 ${className}`}>
      <div>
        <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-gray-100">{title}</h1>
        {description && <p className="text-sm text-dark-muted mt-1">{description}</p>}
      </div>
      {children && <div className="flex items-center gap-3 shrink-0">{children}</div>}
    </div>
  );
}
