import PropTypes from 'prop-types';

/**
 * FormField — accessible form field wrapper with label, error display, and
 * support for input / textarea / select via the `as` prop.
 */
export function FormField({
  label,
  name,
  type = 'text',
  value,
  onChange,
  error,
  required = false,
  placeholder,
  as = 'input',
  children,
  disabled = false,
  className = '',
}) {
  const fieldId = `field-${name}`;
  const errorId = `${fieldId}-error`;

  const baseInput =
    'w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 transition text-slate-800';
  const normalBorder = 'border-slate-300 focus:ring-primary-500 focus:border-primary-500';
  const errorBorder = 'border-red-500 focus:ring-red-500 focus:border-red-500';
  const inputClasses = `${baseInput} ${error ? errorBorder : normalBorder} ${disabled ? 'bg-slate-50 cursor-not-allowed' : 'bg-white'}`;

  const sharedProps = {
    id: fieldId,
    name,
    value,
    onChange,
    disabled,
    placeholder,
    className: inputClasses,
    'aria-invalid': error ? 'true' : undefined,
    'aria-describedby': error ? errorId : undefined,
    'aria-required': required ? 'true' : undefined,
  };

  return (
    <div className={`flex flex-col gap-1 ${className}`}>
      {label && (
        <label htmlFor={fieldId} className="text-sm font-medium text-slate-700">
          {label}
          {required && <span className="text-red-500 ml-0.5">*</span>}
        </label>
      )}

      {as === 'textarea' && <textarea rows={4} {...sharedProps} />}

      {as === 'select' && (
        <select {...sharedProps}>
          {children}
        </select>
      )}

      {as === 'input' && <input type={type} {...sharedProps} />}

      {error && (
        <p id={errorId} role="alert" className="text-red-500 text-sm mt-0.5">
          {error}
        </p>
      )}
    </div>
  );
}

FormField.propTypes = {
  label: PropTypes.string,
  name: PropTypes.string.isRequired,
  type: PropTypes.oneOf(['text', 'email', 'password', 'number']),
  value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  onChange: PropTypes.func,
  error: PropTypes.string,
  required: PropTypes.bool,
  placeholder: PropTypes.string,
  as: PropTypes.oneOf(['input', 'textarea', 'select']),
  children: PropTypes.node,
  disabled: PropTypes.bool,
  className: PropTypes.string,
};
