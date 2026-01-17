import React from 'react';

function SelectField({
  id,
  name,
  label,
  value,
  onChange,
  options = [],
  className = '',
  required = false
}) {
  return (
    <div>
      {label && (
        <label htmlFor={id} className="block text-sm font-medium text-brand-dark mb-1">
          {label} {required && <span className="text-brand-dark">*</span>}
        </label>
      )}
      <select
        id={id}
        name={name}
        value={value}
        onChange={onChange}
        required={required}
        className={`w-full px-3 py-2 border border-brand-light rounded-lg focus:ring-2 focus:ring-brand-dark focus:border-brand-medium outline-none ${className}`}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}

export default SelectField;
