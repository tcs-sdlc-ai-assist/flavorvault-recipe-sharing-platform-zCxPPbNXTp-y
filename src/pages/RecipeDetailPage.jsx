import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { getRecipeById, deleteRecipe } from '../data/RecipeRepository.js';
import { getUserById } from '../data/UserRepository.js';
import { getTagsByIds } from '../data/TagRepository.js';
import { getReviewsByRecipe, getAverageRating, getReviewCount, deleteReview, hasUserReviewed } from '../data/ReviewRepository.js';
import { toggleFavorite, isFavorite } from '../data/FavoriteRepository.js';
import { useAuth } from '../contexts/AuthContext.jsx';
import { useToast } from '../contexts/ToastContext.jsx';
import { StarRating } from '../components/StarRating.jsx';
import { ReviewForm } from '../components/ReviewForm.jsx';
import { Pagination } from '../components/Pagination.jsx';
import { Button } from '../components/ui/Button.jsx';
import { StatusBadge } from '../components/ui/StatusBadge.jsx';
import { ConfirmDialog } from '../components/ui/ConfirmDialog.jsx';
import { EmptyState } from '../components/ui/EmptyState.jsx';
import { LoadingSpinner } from '../components/ui/LoadingSpinner.jsx';
import { Card } from '../components/ui/Card.jsx';

const REVIEWS_PER_PAGE = 10;
const TAG_COLORS = ['orange', 'teal', 'pink', 'blue', 'red', 'slate'];

/**
 * RecipeDetailPage — full recipe detail with reviews, favorites, and owner actions.
 */
export default function RecipeDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated, isAdmin } = useAuth();
  const { addToast } = useToast();

  const [recipe, setRecipe] = useState(null);
  const [author, setAuthor] = useState(null);
  const [tags, setTags] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [reviewUsers, setReviewUsers] = useState({});
  const [avgRating, setAvgRating] = useState(0);
  const [reviewCount, setReviewCountState] = useState(0);
  const [currentReviewPage, setCurrentReviewPage] = useState(1);
  const [isFavorited, setIsFavorited] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showDeleteReviewId, setShowDeleteReviewId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [userHasReviewed, setUserHasReviewed] = useState(false);

  /* ---- load recipe data ---- */
  const loadRecipe = useCallback(() => {
    setLoading(true);
    try {
      const found = getRecipeById(id);
      if (!found) {
        setNotFound(true);
        setLoading(false);
        return;
      }
      setRecipe(found);

      // Author
      const authorData = getUserById(found.author_id);
      setAuthor(authorData);

      // Tags
      if (found.tags && found.tags.length > 0) {
        setTags(getTagsByIds(found.tags));
      } else {
        setTags([]);
      }

      // Favorite
      if (isAuthenticated && user) {
        setIsFavorited(isFavorite(user.id, found.id));
        setUserHasReviewed(hasUserReviewed(user.id, found.id));
      }

      // Reviews
      loadReviews(found.id);
    } catch {
      setNotFound(true);
    } finally {
      setLoading(false);
    }
  }, [id, isAuthenticated, user]);

  function loadReviews(recipeId) {
    const allReviews = getReviewsByRecipe(recipeId);
    setReviews(allReviews);
    setAvgRating(getAverageRating(recipeId));
    setReviewCountState(getReviewCount(recipeId));

    // Load reviewer names
    const userMap = {};
    for (const review of allReviews) {
      if (!userMap[review.user_id]) {
        const u = getUserById(review.user_id);
        userMap[review.user_id] = u ? u.display_name || u.username : 'Unknown User';
      }
    }
    setReviewUsers(userMap);
  }

  useEffect(() => {
    loadRecipe();
  }, [loadRecipe]);

  /* ---- favorite toggle ---- */
  function handleFavoriteToggle() {
    if (!user) return;
    const result = toggleFavorite(user.id, recipe.id);
    if (result.status === 'success') {
      setIsFavorited(result.isFavorite);
      addToast(result.isFavorite ? 'Added to favorites!' : 'Removed from favorites.', 'success');
    }
  }

  /* ---- delete recipe ---- */
  function handleDeleteRecipe() {
    const result = deleteRecipe(recipe.id);
    if (result.status === 'success') {
      addToast('Recipe deleted successfully.', 'success');
      navigate('/recipes');
    } else {
      addToast(result.message || 'Failed to delete recipe.', 'error');
    }
    setShowDeleteConfirm(false);
  }

  /* ---- delete review ---- */
  function handleDeleteReview(reviewId) {
    const result = deleteReview(reviewId);
    if (result.status === 'success') {
      addToast('Review deleted.', 'success');
      loadReviews(recipe.id);
      if (isAuthenticated && user) {
        setUserHasReviewed(hasUserReviewed(user.id, recipe.id));
      }
    } else {
      addToast(result.message || 'Failed to delete review.', 'error');
    }
    setShowDeleteReviewId(null);
  }

  /* ---- review submitted callback ---- */
  function handleReviewSubmitted() {
    loadReviews(recipe.id);
    if (isAuthenticated && user) {
      setUserHasReviewed(hasUserReviewed(user.id, recipe.id));
    }
  }

  /* ---- review pagination ---- */
  const totalReviewPages = Math.ceil(reviews.length / REVIEWS_PER_PAGE);
  const paginatedReviews = reviews.slice(
    (currentReviewPage - 1) * REVIEWS_PER_PAGE,
    currentReviewPage * REVIEWS_PER_PAGE,
  );

  const isOwner = isAuthenticated && user && recipe && recipe.author_id === user.id;
  const canEdit = isOwner || isAdmin;

  /* ---- loading ---- */
  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  /* ---- not found ---- */
  if (notFound || !recipe) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12">
        <EmptyState
          icon={
            <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
          }
          title="Recipe not found"
          description="The recipe you're looking for doesn't exist or has been removed."
          action={
            <Link to="/recipes">
              <Button variant="primary">Browse Recipes</Button>
            </Link>
          }
        />
      </div>
    );
  }

  const totalTime = (recipe.prep_time || 0) + (recipe.cook_time || 0);
  const formattedDate = recipe.created_at
    ? new Date(recipe.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
    : '';

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {/* ---- Back link ---- */}
      <Link
        to="/recipes"
        className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-primary-500 transition-colors mb-6"
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <polyline points="15 18 9 12 15 6" />
        </svg>
        Back to Recipes
      </Link>

      {/* ---- Header ---- */}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">{recipe.title}</h1>
          <p className="text-slate-500 mt-1">
            by <span className="font-medium text-slate-700">{author ? author.display_name || author.username : 'Unknown'}</span>
            {formattedDate && <span className="ml-2 text-slate-400">&middot; {formattedDate}</span>}
          </p>
        </div>

        {/* ---- Owner / Admin actions ---- */}
        <div className="flex items-center gap-2 flex-shrink-0">
          {isAuthenticated && (
            <button
              type="button"
              onClick={handleFavoriteToggle}
              className="p-2 rounded-lg hover:bg-slate-100 transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
              aria-label={isFavorited ? 'Remove from favorites' : 'Add to favorites'}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className={`h-6 w-6 transition-colors ${isFavorited ? 'text-red-500' : 'text-slate-400'}`}
                viewBox="0 0 24 24"
                fill={isFavorited ? 'currentColor' : 'none'}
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
          {canEdit && (
            <>
              <Link to={`/recipes/${recipe.id}/edit`}>
                <Button variant="ghost" size="sm">
                  <span className="inline-flex items-center gap-1">
                    {/* Edit SVG */}
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                    </svg>
                    Edit
                  </span>
                </Button>
              </Link>
              <Button variant="danger" size="sm" onClick={() => setShowDeleteConfirm(true)}>
                <span className="inline-flex items-center gap-1">
                  {/* Trash SVG */}
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <polyline points="3 6 5 6 21 6" />
                    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                  </svg>
                  Delete
                </span>
              </Button>
            </>
          )}
        </div>
      </div>

      {/* ---- Meta badges row ---- */}
      <div className="flex flex-wrap items-center gap-4 mb-6">
        {recipe.prep_time != null && (
          <div className="inline-flex items-center gap-1.5 text-sm text-slate-600 bg-slate-50 rounded-lg px-3 py-1.5">
            {/* Clock SVG */}
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-primary-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 6 12 12 16 14" />
            </svg>
            <span>Prep: <strong>{recipe.prep_time} min</strong></span>
          </div>
        )}
        {recipe.cook_time != null && (
          <div className="inline-flex items-center gap-1.5 text-sm text-slate-600 bg-slate-50 rounded-lg px-3 py-1.5">
            {/* Flame SVG */}
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-orange-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M12 12c2-2.96 0-7-1-8 0 3.038-1.773 4.741-3 6-1.226 1.26-2 3.24-2 5a6 6 0 1 0 12 0c0-1.532-1.056-3.94-2-5-1.786 3-2.791 3-4 2z" />
            </svg>
            <span>Cook: <strong>{recipe.cook_time} min</strong></span>
          </div>
        )}
        {totalTime > 0 && (
          <div className="inline-flex items-center gap-1.5 text-sm text-slate-600 bg-slate-50 rounded-lg px-3 py-1.5">
            {/* Timer SVG */}
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-teal-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="12" cy="13" r="8" />
              <path d="M12 9v4l2 2" />
              <path d="M5 3l2 2" />
              <path d="M19 3l-2 2" />
              <line x1="12" y1="1" x2="12" y2="3" />
            </svg>
            <span>Total: <strong>{totalTime} min</strong></span>
          </div>
        )}
        {recipe.servings != null && (
          <div className="inline-flex items-center gap-1.5 text-sm text-slate-600 bg-slate-50 rounded-lg px-3 py-1.5">
            {/* Users SVG */}
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-secondary-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
            </svg>
            <span>Servings: <strong>{recipe.servings}</strong></span>
          </div>
        )}
      </div>

      {/* ---- Tags ---- */}
      {tags.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-6">
          {tags.map((tag, idx) => (
            <StatusBadge
              key={tag.id}
              label={tag.name}
              color={TAG_COLORS[idx % TAG_COLORS.length]}
              size="md"
            />
          ))}
        </div>
      )}

      {/* ---- Description ---- */}
      {recipe.description && (
        <section className="mb-8">
          <h2 className="text-xl font-semibold text-slate-800 mb-3">Description</h2>
          <p className="text-slate-600 leading-relaxed">{recipe.description}</p>
        </section>
      )}

      {/* ---- Ingredients ---- */}
      {recipe.ingredients && recipe.ingredients.length > 0 && (
        <section className="mb-8">
          <h2 className="text-xl font-semibold text-slate-800 mb-3">Ingredients</h2>
          <ul className="space-y-2">
            {recipe.ingredients.map((ingredient, idx) => (
              <li key={idx} className="flex items-start gap-3 text-slate-700">
                <span className="mt-1.5 flex-shrink-0 h-4 w-4 rounded-full border-2 border-primary-400" aria-hidden="true" />
                <span>{ingredient}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* ---- Steps ---- */}
      {recipe.steps && recipe.steps.length > 0 && (
        <section className="mb-8">
          <h2 className="text-xl font-semibold text-slate-800 mb-4">Instructions</h2>
          <ol className="space-y-4">
            {recipe.steps.map((step, idx) => (
              <li key={idx}>
                <Card className="p-4">
                  <div className="flex gap-4">
                    <span className="flex-shrink-0 flex items-center justify-center h-8 w-8 rounded-full bg-primary-500 text-white text-sm font-bold" aria-hidden="true">
                      {idx + 1}
                    </span>
                    <p className="text-slate-700 leading-relaxed pt-1">{step}</p>
                  </div>
                </Card>
              </li>
            ))}
          </ol>
        </section>
      )}

      {/* ---- Reviews section ---- */}
      <section className="mt-10 border-t border-slate-200 pt-8">
        <h2 className="text-xl font-semibold text-slate-800 mb-4">Reviews</h2>

        {/* ---- Average rating display ---- */}
        <div className="flex items-center gap-3 mb-6">
          <StarRating rating={avgRating} size="lg" />
          <span className="text-2xl font-bold text-slate-800">{avgRating.toFixed(1)}</span>
          <span className="text-slate-500">
            out of 5 ({reviewCount} review{reviewCount !== 1 ? 's' : ''})
          </span>
        </div>

        {/* ---- Review form ---- */}
        {isAuthenticated && !userHasReviewed && (
          <Card className="p-6 mb-8">
            <ReviewForm recipeId={recipe.id} onReviewSubmitted={handleReviewSubmitted} />
          </Card>
        )}

        {/* ---- Reviews list ---- */}
        {reviews.length === 0 ? (
          <EmptyState
            icon={
              <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
              </svg>
            }
            title="No reviews yet"
            description="Be the first to share your thoughts on this recipe!"
          />
        ) : (
          <div className="space-y-4">
            {paginatedReviews.map((review) => {
              const reviewerName = reviewUsers[review.user_id] || 'Unknown User';
              const reviewDate = review.created_at
                ? new Date(review.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })
                : '';
              const canDeleteReview =
                (isAuthenticated && user && review.user_id === user.id) || isAdmin;

              return (
                <Card key={review.id} className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-medium text-slate-800">{reviewerName}</span>
                        <StarRating rating={review.rating} size="sm" />
                        <span className="text-xs text-slate-400">{reviewDate}</span>
                      </div>
                      {review.text && (
                        <p className="text-slate-600 mt-2 text-sm leading-relaxed">{review.text}</p>
                      )}
                    </div>
                    {canDeleteReview && (
                      <button
                        type="button"
                        onClick={() => setShowDeleteReviewId(review.id)}
                        className="flex-shrink-0 p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
                        aria-label={`Delete review by ${reviewerName}`}
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <polyline points="3 6 5 6 21 6" />
                          <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                        </svg>
                      </button>
                    )}
                  </div>
                </Card>
              );
            })}

            {/* ---- Review pagination ---- */}
            {totalReviewPages > 1 && (
              <div className="mt-6">
                <Pagination
                  currentPage={currentReviewPage}
                  totalPages={totalReviewPages}
                  onPageChange={setCurrentReviewPage}
                />
              </div>
            )}
          </div>
        )}
      </section>

      {/* ---- Delete recipe confirm dialog ---- */}
      <ConfirmDialog
        isOpen={showDeleteConfirm}
        onConfirm={handleDeleteRecipe}
        onCancel={() => setShowDeleteConfirm(false)}
        title="Delete Recipe"
        message="Are you sure you want to delete this recipe? This action cannot be undone."
        confirmLabel="Delete"
        cancelLabel="Cancel"
        variant="danger"
      />

      {/* ---- Delete review confirm dialog ---- */}
      <ConfirmDialog
        isOpen={showDeleteReviewId !== null}
        onConfirm={() => handleDeleteReview(showDeleteReviewId)}
        onCancel={() => setShowDeleteReviewId(null)}
        title="Delete Review"
        message="Are you sure you want to delete this review?"
        confirmLabel="Delete"
        cancelLabel="Cancel"
        variant="danger"
      />
    </div>
  );
}
