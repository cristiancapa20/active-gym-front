import React from 'react';

function Card({ children, className = '', headerActions }) {
  return (
    <div className={`bg-white rounded-lg shadow-sm border border-gray-200 p-4 md:p-6 ${className}`}>
      {headerActions && (
        <div className="flex flex-col sm:flex-row justify-end items-start sm:items-center gap-3 mb-4 md:mb-6">
          <div className="w-full sm:w-auto">{headerActions}</div>
        </div>
      )}
      {children}
    </div>
  );
}

export default Card;
