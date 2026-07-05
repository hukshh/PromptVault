import React from 'react';

export default function Input({
  label,
  name,
  type = 'text',
  placeholder = '',
  value,
  error,
  required = false,
  className = '',
  onChange,
  ...props
}) {
  return (
    <div className={`flex flex-col gap-1.5 w-full ${className}`}>
      {label && (
        <label htmlFor={name} className="text-xs font-semibold text-gray-300 uppercase tracking-wider">
          {label} {required && <span className="text-rose-500">*</span>}
        </label>
      )}
      <input
        id={name}
        name={name}
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        required={required}
        className={`w-full px-4 py-3 text-sm bg-dark-bg border text-gray-100 rounded-xl transition duration-200 focus:outline-none placeholder-dark-muted ${
          error
            ? 'border-rose-500 focus:border-rose-500 focus:ring-2 focus:ring-rose-500/10'
            : 'border-dark-border focus:border-brand-500 focus:ring-2 focus:ring-brand-500/10'
        }`}
        {...props}
      />
      {error && <span className="text-xs text-rose-500 font-medium mt-0.5">{error}</span>}
    </div>
  );
}
