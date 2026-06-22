import { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import { useNavigate, useSearchParams } from 'react-router-dom';

/**
 * SearchBar — search input with magnifying glass icon.
 * Reads initial value from URL ?q= param and navigates to /recipes?q={value} on submit.
 */
export function SearchBar({
  className = '',
  placeholder = 'Search recipes by title, ingredient, or tag...',
}) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [query, setQuery] = useState('');

  /* ---- sync from URL on mount ---- */
  useEffect(() => {
    const q = searchParams.get('q') || '';
    setQuery(q);
  }, [searchParams]);

  function handleSubmit(e) {
    e.preventDefault();
    const trimmed = query.trim();
    if (trimmed) {
      navigate(`/recipes?q=${encodeURIComponent(trimmed)}`);
    } else {
      navigate('/recipes');
    }
  }

  return (
    <form onSubmit={handleSubmit} className={className} role="search">
      <label htmlFor="search-input" className="sr-only">
        Search recipes
      </label>
      <div className="relative">
        {/* Magnifying glass SVG icon */}
        <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-5 w-5 text-slate-400"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
        </div>
        <input
          id="search-input"
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={placeholder}
          aria-label="Search recipes"
          className="w-full pl-10 pr-4 py-2.5 border border-slate-300 rounded-lg bg-white text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition"
        />
      </div>
    </form>
  );
}

SearchBar.propTypes = {
  className: PropTypes.string,
  placeholder: PropTypes.string,
};
