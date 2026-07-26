import { forwardRef } from 'react';

const FormSelect = forwardRef(
  (
    {
      label,
      name,
      options = [],
      error,
      placeholder = 'Select an option',
      required = false,
      disabled = false,
      className = '',
      valueKey = 'id',
      labelKey = 'name',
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
        <select
          id={name}
          name={name}
          ref={ref}
          disabled={disabled}
          className={`w-full px-3.5 py-2 text-sm bg-white border rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-brand-500/20 disabled:bg-slate-100 disabled:cursor-not-allowed ${
            error
              ? 'border-red-400 focus:border-red-500 focus:ring-red-500/20 text-red-900'
              : 'border-slate-300 focus:border-brand-500 text-slate-900'
          }`}
          {...props}
        >
          {placeholder && <option value="">{placeholder}</option>}
          {options.map((opt) => {
            const val = typeof opt === 'object' ? opt[valueKey] : opt;
            const lbl = typeof opt === 'object' ? opt[labelKey] : opt;
            return (
              <option key={val} value={val}>
                {lbl}
              </option>
            );
          })}
        </select>
        {error && <p className="mt-1 text-xs text-red-600 font-medium">{error}</p>}
      </div>
    );
  }
);

FormSelect.displayName = 'FormSelect';

export default FormSelect;
