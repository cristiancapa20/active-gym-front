import React from 'react';

function InputField({
  id,
  name,
  label,
  type = 'text',
  value,
  onChange,
  placeholder,
  required = false,
  className = '',
  step,
  min,
  helperText
}) {
  return (
    <div>
      {label && (
        <label htmlFor={id} className="block text-sm font-medium text-brand-dark mb-1">
          {label} {required && <span className="text-brand-dark">*</span>}
        </label>
      )}
      <input
        type={type}
        id={id}
        name={name}
        value={value}
        onChange={onChange}
        required={required}
        placeholder={placeholder}
        step={step}
        min={min}
        className={`w-full px-3 py-2 border border-brand-light rounded-lg focus:ring-2 focus:ring-brand-dark focus:border-brand-medium outline-none ${className}`}
      />
      {helperText && (
        <p className="text-xs text-brand-medium mt-1">{helperText}</p>
      )}
    </div>
  );
}

export default InputField;
