import PropTypes from 'prop-types';

/* ---- variant style lookup ---- */
const VARIANT_STYLES = {
  primary:
    'bg-primary-500 hover:bg-primary-600 text-white focus:ring-primary-500',
  secondary:
    'bg-secondary-500 hover:bg-secondary-600 text-white focus:ring-secondary-500',
  danger: 'bg-red-500 hover:bg-red-600 text-white focus:ring-red-500',
  ghost:
    'bg-transparent hover:bg-slate-100 text-slate-700 focus:ring-slate-400',
};

/* ---- size style lookup ---- */
const SIZE_STYLES = {
  sm: 'px-3 py-1.5 text-sm',
  md: 'px-4 py-2 text-base',
  lg: 'px-6 py-3 text-lg',
};

/**
 * Button — reusable button primitive with variant, size, and accessible focus ring.
 */
export function Button({
  variant = 'primary',
  size = 'md',
  children,
  disabled = false,
  onClick,
  type = 'button',
  className = '',
  ...rest
}) {
  const base =
    'inline-flex items-center justify-center rounded-lg font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed';

  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={`${base} ${VARIANT_STYLES[variant] || VARIANT_STYLES.primary} ${SIZE_STYLES[size] || SIZE_STYLES.md} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}

Button.propTypes = {
  variant: PropTypes.oneOf(['primary', 'secondary', 'danger', 'ghost']),
  size: PropTypes.oneOf(['sm', 'md', 'lg']),
  children: PropTypes.node.isRequired,
  disabled: PropTypes.bool,
  onClick: PropTypes.func,
  type: PropTypes.oneOf(['button', 'submit']),
  className: PropTypes.string,
};
