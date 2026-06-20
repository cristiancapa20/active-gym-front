import React from 'react';

function Button({
  children,
  type = 'button',
  onClick,
  disabled = false,
  variant = 'primary',
  size = 'md',
  className = '',
  fullWidth = false
}) {
  const baseStyles = 'rounded-lg font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed';
  
  const variants = {
    primary: 'bg-brand-dark text-white hover:bg-brand-medium',
    secondary: 'bg-gray-200 text-gray-800 hover:bg-gray-300',
    success: 'bg-brand-dark text-white hover:bg-brand-medium',
    crimson: 'bg-[crimson] text-white hover:bg-[#b01030]',
    danger: 'bg-brand-accent text-white hover:bg-red-700',
    warning: 'bg-brand-medium text-white hover:bg-brand-dark',
    info: 'bg-brand-light text-brand-dark hover:bg-gray-300',
    gradient: 'bg-gradient-to-r from-brand-dark to-brand-medium text-white hover:from-brand-medium hover:to-brand-light'
  };

  const sizes = {
    sm: 'px-2.5 py-3 text-xs sm:px-3',
    md: 'px-3 py-2 sm:px-4 sm:py-2 text-sm sm:text-base',
    lg: 'px-4 py-2 sm:px-6 sm:py-3 text-base sm:text-lg'
  };

  const widthClass = fullWidth ? 'w-full' : '';

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${widthClass} ${className}`}
    >
      {children}
    </button>
  );
}

export default Button;
