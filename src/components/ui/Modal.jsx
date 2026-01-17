import React from 'react';

function Modal({
  isOpen,
  onClose,
  title,
  children,
  footer,
  size = 'md',
  className = ''
}) {
  if (!isOpen) return null;

  const sizes = {
    sm: 'max-w-md',
    md: 'max-w-2xl',
    lg: 'max-w-4xl',
    xl: 'max-w-6xl'
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-2 sm:p-4 overflow-y-auto">
      <div className={`bg-white rounded-lg shadow-xl w-full ${sizes[size]} max-h-[90vh] overflow-y-auto m-2 sm:m-4 ${className}`}>
        {title && (
          <div className="sticky top-0 bg-white border-b border-brand-light px-6 py-4 flex justify-between items-center">
            <h2 className="text-2xl font-semibold text-brand-dark">{title}</h2>
            <button
              onClick={onClose}
              className="text-brand-medium hover:text-brand-dark text-3xl leading-none"
            >
              ×
            </button>
          </div>
        )}
        
        <div className="p-6">
          {children}
        </div>

        {footer && (
          <div className="sticky bottom-0 bg-brand-light border-t border-brand-light px-6 py-4 flex justify-end">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}

export default Modal;
