import { useState } from 'react';
import PropTypes from 'prop-types';

/* ---- size lookup ---- */
const SIZE_STYLES = {
  sm: 'h-4 w-4',
  md: 'h-5 w-5',
  lg: 'h-6 w-6',
};

/**
 * StarRating — displays a row of 5 star icons.
 * In display mode (no onRate), shows filled/empty stars based on rating.
 * In interactive mode (onRate provided), stars are clickable buttons with hover preview.
 */
export function StarRating({ rating = 0, onRate = null, size = 'md', className = '' }) {
  const [hoverIndex, setHoverIndex] = useState(-1);
  const sizeClass = SIZE_STYLES[size] || SIZE_STYLES.md;
  const isInteractive = typeof onRate === 'function';
  const displayRating = hoverIndex >= 0 ? hoverIndex + 1 : Math.round(rating);

  const starPath =
    'M12 2l3.09 6.26L22 9.27l-5 4.87L18.18 22 12 18.27 5.82 22 7 14.14 2 9.27l6.91-1.01L12 2z';

  return (
    <div
      className={`inline-flex items-center gap-0.5 ${className}`}
      onMouseLeave={isInteractive ? () => setHoverIndex(-1) : undefined}
      role={isInteractive ? 'group' : undefined}
      aria-label={isInteractive ? 'Star rating input' : `Rating: ${rating} out of 5 stars`}
    >
      {Array.from({ length: 5 }, (_, i) => {
        const filled = i < displayRating;
        const colorClass = filled ? 'text-yellow-400' : 'text-slate-300';

        if (isInteractive) {
          return (
            <button
              key={i}
              type="button"
              className={`${colorClass} ${sizeClass} transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-1 rounded`}
              onMouseEnter={() => setHoverIndex(i)}
              onClick={() => onRate(i + 1)}
              aria-label={`Rate ${i + 1} star${i + 1 > 1 ? 's' : ''}`}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className={sizeClass}
                viewBox="0 0 24 24"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d={starPath} />
              </svg>
            </button>
          );
        }

        return (
          <svg
            key={i}
            xmlns="http://www.w3.org/2000/svg"
            className={`${colorClass} ${sizeClass}`}
            viewBox="0 0 24 24"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d={starPath} />
          </svg>
        );
      })}
    </div>
  );
}

StarRating.propTypes = {
  rating: PropTypes.number,
  onRate: PropTypes.func,
  size: PropTypes.oneOf(['sm', 'md', 'lg']),
  className: PropTypes.string,
};
