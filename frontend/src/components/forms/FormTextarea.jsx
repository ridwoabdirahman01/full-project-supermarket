import { forwardRef } from 'react';

const FormTextarea = forwardRef(
  (
    {
      label,
      name,
      rows = 3,
      error,
      placeholder = '',
      required = false,
      disabled = false,
      className = '',
      ...props
    },
    ref
  ) => {
    return (
      <div className={`mb-4 ${className}`}>
        {label && (
          <label htmlFor={name} className="block text-sm font-medium text-slate-700 mb-1">
            {label} {required && <span className="text-red-500">*</span>}
          </label>
        )}
        <textarea
          id={name}
          name={name}
          rows={rows}
          ref={ref}
          disabled={disabled}
          placeholder={placeholder}
          className={`w-full px-3.5 py-2 text-sm bg-white border rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-brand-500/20 disabled:bg-slate-100 disabled:cursor-not-allowed ${
            error
              ? 'border-red-400 focus:border-red-500 focus:ring-red-500/20 text-red-900'
              : 'border-slate-300 focus:border-brand-500 text-slate-900'
          }`}
          {...props}
        />
        {error && <p className="mt-1 text-xs text-red-600 font-medium">{error}</p>}
      </div>
    );
  }
);

FormTextarea.displayName = 'FormTextarea';

export default FormTextarea;
