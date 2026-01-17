import React from 'react';

function Badge({ children, variant = 'default', className = '' }) {
  const variants = {
    default: 'bg-brand-light text-brand-dark',
    primary: 'bg-brand-light text-brand-dark',
    success: 'bg-green-500 text-white',
    danger: 'bg-red-500 text-white',
    warning: 'bg-brand-medium text-white',
    info: 'bg-brand-light text-brand-dark',
    indigo: 'bg-brand-light text-brand-dark'
  };

  return (
    <span className={`px-2 py-1 text-xs font-semibold rounded-full ${variants[variant]} ${className}`}>
      {children}
    </span>
  );
}

export default Badge;
