import PropTypes from 'prop-types';

/**
 * Card — wrapper with branded shadow, rounded corners, and optional hover lift.
 */
export function Card({ children, className = '', hoverable = false, ...rest }) {
  const base = 'bg-white rounded-xl shadow-card border border-slate-100 overflow-hidden';
  const hover = hoverable ? 'hover:shadow-card-hover transition-shadow duration-200' : '';

  return (
    <div className={`${base} ${hover} ${className}`} {...rest}>
      {children}
    </div>
  );
}

Card.propTypes = {
  children: PropTypes.node.isRequired,
  className: PropTypes.string,
  hoverable: PropTypes.bool,
};
