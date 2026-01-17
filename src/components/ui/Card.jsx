import React from 'react';

function Card({ children, title, className = '', headerActions }) {
  return (
    <div className={`bg-white rounded-lg shadow-sm border border-gray-200 p-4 md:p-6 ${className}`}>
      {title && (
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-4 md:mb-6">
          <h2 className="text-lg md:text-xl font-semibold text-brand-dark">{title}</h2>
          {headerActions && <div className="w-full sm:w-auto">{headerActions}</div>}
        </div>
      )}
      {children}
    </div>
  );
}

export default Card;
