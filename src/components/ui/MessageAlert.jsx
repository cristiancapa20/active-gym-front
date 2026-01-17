import React from 'react';

function MessageAlert({ type = 'error', message, className = '', onClose }) {
  const styles = {
    error: 'bg-brand-light border border-brand-medium text-brand-dark',
    success: 'bg-brand-light border border-brand-light text-brand-dark',
    warning: 'bg-brand-light border border-brand-medium text-brand-dark',
    info: 'bg-brand-light border border-brand-light text-brand-dark'
  };

  if (!message) return null;

  return (
    <div className={`${styles[type]} px-4 py-3 rounded-lg mb-4 ${className}`}>
      <div className="flex justify-between items-start">
        <div className="flex-1">
          {type === 'success' && <span className="font-semibold">✓ </span>}
          {message}
        </div>
        {onClose && (
          <button
            onClick={onClose}
            className="ml-4 text-current opacity-70 hover:opacity-100"
          >
            ×
          </button>
        )}
      </div>
    </div>
  );
}

export default MessageAlert;
