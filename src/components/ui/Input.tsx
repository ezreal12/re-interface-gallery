import React from 'react';

export interface InputProps {
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  placeholder?: string;
  type?: 'text' | 'email' | 'password' | 'search';
  disabled?: boolean;
  error?: string;
  icon?: React.ReactNode;
  className?: string;
}

export function Input({
  value,
  onChange,
  placeholder,
  type = 'text',
  disabled = false,
  error,
  icon,
  className = '',
}: InputProps): JSX.Element {
  const baseClasses = 'w-full rounded border px-3 py-2 text-gray-900 placeholder-gray-400 transition-colors duration-200 focus:outline-none focus:ring-2';

  const errorClasses = error
    ? 'border-red-500 focus:border-red-500 focus:ring-red-500'
    : 'border-gray-300 focus:border-blue-500 focus:ring-blue-500';

  const disabledClasses = disabled
    ? 'bg-gray-100 cursor-not-allowed opacity-60'
    : 'bg-white';

  const inputClasses = `${baseClasses} ${errorClasses} ${disabledClasses} ${icon ? 'pl-10' : ''} ${className}`;

  return (
    <div className="relative w-full">
      {icon && (
        <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">
          {icon}
        </div>
      )}
      <input
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        disabled={disabled}
        className={inputClasses}
        aria-invalid={error ? 'true' : 'false'}
        aria-describedby={error ? 'input-error' : undefined}
      />
      {error && (
        <p id="input-error" className="mt-1 text-sm text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}
