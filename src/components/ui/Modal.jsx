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
      <div className={`bg-white rounded-lg shadow-2xl w-full ${sizes[size]} max-h-[90vh] overflow-y-auto m-2 sm:m-4 ${className}`}>
        {title && (
          <div className="sticky top-0 bg-gradient-to-r from-brand-sidebar to-brand-dark border-b border-brand-medium px-6 py-4 flex justify-between items-center z-10">
            <h2 className="text-xl sm:text-2xl font-bold text-white">{title}</h2>
            <button
              onClick={onClose}
              className="text-white hover:text-brand-accent text-3xl leading-none transition-colors duration-200 hover:scale-110 transform"
              aria-label="Cerrar modal"
            >
              ×
            </button>
          </div>
        )}
        
        <div className="p-4 sm:p-6">
          {children}
        </div>

        {footer && (
          <div className="sticky bottom-0 bg-brand-light border-t border-brand-medium px-6 py-4 flex justify-end">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}

export default Modal;
