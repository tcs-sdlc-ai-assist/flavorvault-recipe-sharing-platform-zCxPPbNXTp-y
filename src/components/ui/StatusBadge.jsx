import PropTypes from 'prop-types';

/* ---- color lookup ---- */
const COLOR_STYLES = {
  orange: 'bg-orange-100 text-orange-700',
  teal: 'bg-teal-100 text-teal-700',
  red: 'bg-red-100 text-red-700',
  pink: 'bg-pink-100 text-pink-700',
  blue: 'bg-blue-100 text-blue-700',
  slate: 'bg-slate-100 text-slate-700',
};

/* ---- size lookup ---- */
const SIZE_STYLES = {
  sm: 'px-2.5 py-0.5 text-xs',
  md: 'px-3 py-1 text-sm',
};

/**
 * StatusBadge — colored pill / badge for status labels.
 */
export function StatusBadge({ label, color = 'slate', size = 'sm' }) {
  return (
    <span
      role="status"
      className={`inline-flex items-center rounded-full font-medium ${COLOR_STYLES[color] || COLOR_STYLES.slate} ${SIZE_STYLES[size] || SIZE_STYLES.sm}`}
    >
      {label}
    </span>
  );
}

StatusBadge.propTypes = {
  label: PropTypes.string.isRequired,
  color: PropTypes.oneOf(['orange', 'teal', 'red', 'pink', 'blue', 'slate']),
  size: PropTypes.oneOf(['sm', 'md']),
};
