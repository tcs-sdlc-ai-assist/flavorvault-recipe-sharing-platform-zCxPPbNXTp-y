import { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';
import { Card } from './ui/Card.jsx';
import { StatusBadge } from './ui/StatusBadge.jsx';
import { StarRating } from './StarRating.jsx';
import { useAuth } from '../contexts/AuthContext.jsx';
import { getTagsByIds } from '../data/TagRepository.js';
import { toggleFavorite, isFavorite } from '../data/FavoriteRepository.js';
import { getAverageRating, getReviewCount } from '../data/ReviewRepository.js';

/* ---- border color cycling ---- */
const BORDER_COLORS = [
  'border-l-orange-500',
  'border-l-red-500',
  'border-l-pink-500',
  'border-l-teal-500',
];

/* ---- badge color cycling for tags ---- */
const TAG_COLORS = ['orange', 'teal', 'pink', 'blue', 'red', 'slate'];

/**
 * RecipeCard — card component for recipe grid display.
 */
export function RecipeCard({ recipe, index = 0, showFavorite = true }) {
  const { user, isAuthenticated } = useAuth();
  const [tags, setTags] = useState([]);
  const [favorited, setFavorited] = useState(false);
  const [avgRating, setAvgRating] = useState(0);
  const [reviewCount, setReviewCount] = useState(0);

  const borderColor = BORDER_COLORS[index % 4];

  /* ---- load tags, favorite state, and rating ---- */
  useEffect(() => {
    if (recipe.tags && recipe.tags.length > 0) {
      const resolved = getTagsByIds(recipe.tags);
      setTags(resolved);
    }
    setAvgRating(getAverageRating(recipe.id));
    setReviewCount(getReviewCount(recipe.id));
    if (isAuthenticated && user) {
      setFavorited(isFavorite(user.id, recipe.id));
    }
  }, [recipe, isAuthenticated, user]);

  function handleFavoriteToggle(e) {
    e.preventDefault();
    e.stopPropagation();
    if (!user) return;
    const result = toggleFavorite(user.id, recipe.id);
    if (result.status === 'success') {
      setFavorited(result.isFavorite);
    }
  }

  return (
    <Card hoverable className={`relative border-l-4 ${borderColor}`}>
      {/* ---- Favorite heart button ---- */}
      {showFavorite && isAuthenticated && (
        <button
          type="button"
          onClick={handleFavoriteToggle}
          className="absolute top-2 right-2 z-10 p-1.5 rounded-full hover:bg-slate-100 transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
          aria-label={favorited ? 'Remove from favorites' : 'Add to favorites'}
        >
          {/* Heart SVG */}
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className={`h-5 w-5 transition-colors ${favorited ? 'text-red-500' : 'text-slate-300'}`}
            viewBox="0 0 24 24"
            fill={favorited ? 'currentColor' : 'none'}
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
          </svg>
        </button>
      )}

      <Link to={`/recipes/${recipe.id}`} className="block p-4 no-underline">
        {/* ---- Title ---- */}
        <h3 className="text-lg font-semibold text-slate-900 truncate pr-8">
          {recipe.title}
        </h3>

        {/* ---- Author ---- */}
        <p className="text-sm text-slate-500 mt-0.5">
          by {recipe.author_name || 'Author'}
        </p>

        {/* ---- Description ---- */}
        {recipe.description && (
          <p className="text-sm text-slate-600 mt-2 line-clamp-2">
            {recipe.description}
          </p>
        )}

        {/* ---- Meta badges row ---- */}
        <div className="flex items-center gap-4 mt-3 text-xs text-slate-500">
          {recipe.prep_time != null && (
            <span className="inline-flex items-center gap-1">
              {/* Clock SVG */}
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-3.5 w-3.5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="12" cy="12" r="10" />
                <polyline points="12 6 12 12 16 14" />
              </svg>
              Prep {recipe.prep_time}m
            </span>
          )}
          {recipe.cook_time != null && (
            <span className="inline-flex items-center gap-1">
              {/* Flame SVG */}
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-3.5 w-3.5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M12 12c2-2.96 0-7-1-8 0 3.038-1.773 4.741-3 6-1.226 1.26-2 3.24-2 5a6 6 0 1 0 12 0c0-1.532-1.056-3.94-2-5-1.786 3-2.791 3-4 2z" />
              </svg>
              Cook {recipe.cook_time}m
            </span>
          )}
          {recipe.servings != null && (
            <span className="inline-flex items-center gap-1">
              {/* Users SVG */}
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-3.5 w-3.5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                <circle cx="9" cy="7" r="4" />
              </svg>
              {recipe.servings} servings
            </span>
          )}
        </div>

        {/* ---- Tags ---- */}
        {tags.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-3">
            {tags.map((tag, tagIdx) => (
              <StatusBadge
                key={tag.id}
                label={tag.name}
                color={TAG_COLORS[tagIdx % TAG_COLORS.length]}
                size="sm"
              />
            ))}
          </div>
        )}

        {/* ---- Rating ---- */}
        <div className="flex items-center gap-2 mt-3">
          <StarRating rating={avgRating} size="sm" />
          <span className="text-xs text-slate-500">
            {reviewCount > 0
              ? `${avgRating} (${reviewCount} review${reviewCount !== 1 ? 's' : ''})`
              : 'No reviews'}
          </span>
        </div>
      </Link>
    </Card>
  );
}

RecipeCard.propTypes = {
  recipe: PropTypes.shape({
    id: PropTypes.string.isRequired,
    title: PropTypes.string.isRequired,
    description: PropTypes.string,
    author_id: PropTypes.string,
    author_name: PropTypes.string,
    prep_time: PropTypes.number,
    cook_time: PropTypes.number,
    servings: PropTypes.number,
    tags: PropTypes.arrayOf(PropTypes.string),
  }).isRequired,
  index: PropTypes.number,
  showFavorite: PropTypes.bool,
};
