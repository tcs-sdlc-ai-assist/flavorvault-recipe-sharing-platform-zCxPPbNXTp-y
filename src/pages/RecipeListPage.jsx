import { useState, useEffect, useMemo } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { getAllRecipes, searchRecipes, sortRecipes } from '../data/RecipeRepository.js';
import { getRatingsMap } from '../data/ReviewRepository.js';
import { RecipeCard } from '../components/RecipeCard.jsx';
import { SearchBar } from '../components/SearchBar.jsx';
import { Pagination } from '../components/Pagination.jsx';
import { EmptyState } from '../components/ui/EmptyState.jsx';
import { LoadingSpinner } from '../components/ui/LoadingSpinner.jsx';
import { Button } from '../components/ui/Button.jsx';
import { useAuth } from '../contexts/AuthContext.jsx';

const RECIPES_PER_PAGE = 12;

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest' },
  { value: 'highest_rated', label: 'Highest Rated' },
  { value: 'most_reviewed', label: 'Most Reviewed' },
  { value: 'quickest', label: 'Quickest' },
];

/**
 * RecipeListPage — browse, search, and sort recipes.
 */
export default function RecipeListPage() {
  const [searchParams] = useSearchParams();
  const { isAuthenticated } = useAuth();

  const [recipes, setRecipes] = useState([]);
  const [filteredRecipes, setFilteredRecipes] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [sortBy, setSortBy] = useState('newest');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const query = searchParams.get('q') || '';

  /* ---- load recipes on mount / when query changes ---- */
  useEffect(() => {
    setLoading(true);
    setError(null);
    try {
      let result;
      if (query.trim()) {
        result = searchRecipes(query);
      } else {
        result = getAllRecipes();
      }
      setRecipes(result);
    } catch (err) {
      setError('Failed to load recipes. Please try again.');
      setRecipes([]);
    } finally {
      setLoading(false);
    }
  }, [query]);

  /* ---- apply sort whenever recipes or sortBy changes ---- */
  useEffect(() => {
    if (recipes.length === 0) {
      setFilteredRecipes([]);
      return;
    }
    try {
      const ratingsMap = (sortBy === 'highest_rated' || sortBy === 'most_reviewed')
        ? getRatingsMap()
        : undefined;
      const sorted = sortRecipes(recipes, sortBy, ratingsMap);
      setFilteredRecipes(sorted);
    } catch {
      setFilteredRecipes([...recipes]);
    }
  }, [recipes, sortBy]);

  /* ---- reset page when filter/sort changes ---- */
  useEffect(() => {
    setCurrentPage(1);
  }, [query, sortBy]);

  /* ---- pagination ---- */
  const totalPages = Math.ceil(filteredRecipes.length / RECIPES_PER_PAGE);
  const paginatedRecipes = useMemo(() => {
    const start = (currentPage - 1) * RECIPES_PER_PAGE;
    return filteredRecipes.slice(start, start + RECIPES_PER_PAGE);
  }, [filteredRecipes, currentPage]);

  const showingStart = filteredRecipes.length > 0 ? (currentPage - 1) * RECIPES_PER_PAGE + 1 : 0;
  const showingEnd = Math.min(currentPage * RECIPES_PER_PAGE, filteredRecipes.length);

  function handlePageChange(page) {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleSortChange(e) {
    setSortBy(e.target.value);
  }

  /* ---- loading state ---- */
  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  /* ---- error state ---- */
  if (error) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <EmptyState
          icon={
            <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="12" cy="12" r="10" />
              <line x1="15" y1="9" x2="9" y2="15" />
              <line x1="9" y1="9" x2="15" y2="15" />
            </svg>
          }
          title="Something went wrong"
          description={error}
          action={
            <Button variant="primary" onClick={() => window.location.reload()}>
              Try Again
            </Button>
          }
        />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* ---- Header ---- */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Discover Recipes</h1>
          {query && (
            <p className="text-slate-500 mt-1">
              Search results for &ldquo;{query}&rdquo;
            </p>
          )}
        </div>
        {isAuthenticated && (
          <Link to="/recipes/new">
            <Button variant="primary">
              <span className="inline-flex items-center gap-2">
                {/* Plus SVG */}
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <line x1="12" y1="5" x2="12" y2="19" />
                  <line x1="5" y1="12" x2="19" y2="12" />
                </svg>
                New Recipe
              </span>
            </Button>
          </Link>
        )}
      </div>

      {/* ---- Search bar ---- */}
      <SearchBar className="mb-6 max-w-xl" />

      {/* ---- Controls row ---- */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
        <p className="text-sm text-slate-500" aria-live="polite">
          {filteredRecipes.length > 0
            ? `Showing ${showingStart}–${showingEnd} of ${filteredRecipes.length} recipe${filteredRecipes.length !== 1 ? 's' : ''}`
            : 'No recipes found'}
        </p>

        <div className="flex items-center gap-2">
          <label htmlFor="sort-select" className="text-sm font-medium text-slate-700">
            Sort by:
          </label>
          <select
            id="sort-select"
            value={sortBy}
            onChange={handleSortChange}
            className="border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition"
          >
            {SORT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* ---- Recipe grid or empty state ---- */}
      {filteredRecipes.length === 0 ? (
        <EmptyState
          icon={
            <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
          }
          title={query ? 'No recipes match your search' : 'No recipes yet'}
          description={
            query
              ? `We couldn't find any recipes matching "${query}". Try a different search term.`
              : 'Be the first to share a recipe with the community!'
          }
          action={
            query ? (
              <Link to="/recipes">
                <Button variant="ghost">Clear Search</Button>
              </Link>
            ) : isAuthenticated ? (
              <Link to="/recipes/new">
                <Button variant="primary">Create a Recipe</Button>
              </Link>
            ) : null
          }
        />
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {paginatedRecipes.map((recipe, idx) => (
              <RecipeCard
                key={recipe.id}
                recipe={recipe}
                index={(currentPage - 1) * RECIPES_PER_PAGE + idx}
              />
            ))}
          </div>

          {/* ---- Pagination ---- */}
          <div className="mt-8">
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={handlePageChange}
            />
          </div>
        </>
      )}
    </div>
  );
}
