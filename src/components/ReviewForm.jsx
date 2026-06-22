import { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import { useAuth } from '../contexts/AuthContext.jsx';
import { useToast } from '../contexts/ToastContext.jsx';
import { Button } from './ui/Button.jsx';
import { FormField } from './ui/FormField.jsx';
import { StarRating } from './StarRating.jsx';
import {
  addReview,
  updateReview,
  getUserReviewForRecipe,
} from '../data/ReviewRepository.js';

const MAX_TEXT_LENGTH = 1000;

/**
 * ReviewForm — review submission / edit form for a recipe.
 * Only renders when the user is authenticated.
 */
export function ReviewForm({ recipeId, onReviewSubmitted }) {
  const { user, isAuthenticated } = useAuth();
  const { addToast } = useToast();

  const [rating, setRating] = useState(0);
  const [text, setText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [existingReview, setExistingReview] = useState(null);
  const [errors, setErrors] = useState({});

  /* ---- load existing review if any ---- */
  useEffect(() => {
    if (isAuthenticated && user && recipeId) {
      const existing = getUserReviewForRecipe(user.id, recipeId);
      if (existing) {
        setExistingReview(existing);
        setRating(existing.rating);
        setText(existing.text || '');
      }
    }
  }, [isAuthenticated, user, recipeId]);

  if (!isAuthenticated) {
    return null;
  }

  const isEditMode = existingReview !== null;

  function validate() {
    const newErrors = {};
    if (!rating || rating < 1 || rating > 5) {
      newErrors.rating = 'Please select a rating between 1 and 5.';
    }
    if (text.length > MAX_TEXT_LENGTH) {
      newErrors.text = `Review text must not exceed ${MAX_TEXT_LENGTH} characters.`;
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);

    try {
      let result;
      if (isEditMode) {
        result = updateReview(existingReview.id, { rating, text });
      } else {
        result = addReview(recipeId, { user_id: user.id, rating, text });
      }

      if (result.status === 'success') {
        addToast(
          isEditMode ? 'Review updated successfully!' : 'Review submitted successfully!',
          'success',
        );
        if (result.review) {
          setExistingReview(result.review);
        }
        if (typeof onReviewSubmitted === 'function') {
          onReviewSubmitted(result.review);
        }
      } else {
        addToast(result.message || 'Failed to save review.', 'error');
      }
    } catch (err) {
      addToast('An unexpected error occurred.', 'error');
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleReset() {
    if (isEditMode && existingReview) {
      setRating(existingReview.rating);
      setText(existingReview.text || '');
    } else {
      setRating(0);
      setText('');
    }
    setErrors({});
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <h4 className="text-lg font-medium text-slate-800">
        {isEditMode ? 'Update Your Review' : 'Write a Review'}
      </h4>

      {/* ---- Rating ---- */}
      <div className="flex flex-col gap-1">
        <span className="text-sm font-medium text-slate-700">
          Rating <span className="text-red-500 ml-0.5">*</span>
        </span>
        <StarRating rating={rating} onRate={setRating} size="lg" />
        {errors.rating && (
          <p role="alert" className="text-red-500 text-sm mt-0.5">
            {errors.rating}
          </p>
        )}
      </div>

      {/* ---- Review text ---- */}
      <div>
        <FormField
          label="Review"
          name="review-text"
          as="textarea"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Share your thoughts about this recipe..."
          error={errors.text}
        />
        <p className="text-xs text-slate-400 mt-1 text-right">
          {text.length} / {MAX_TEXT_LENGTH}
        </p>
      </div>

      {/* ---- Actions ---- */}
      <div className="flex items-center gap-3">
        <Button
          type="submit"
          variant="primary"
          disabled={isSubmitting}
        >
          {isSubmitting ? (
            <span className="inline-flex items-center gap-2">
              {/* Spinner SVG */}
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-4 w-4 animate-spin"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                aria-hidden="true"
              >
                <circle cx="12" cy="12" r="10" strokeOpacity="0.25" />
                <path d="M12 2a10 10 0 0 1 10 10" strokeOpacity="1" />
              </svg>
              Saving...
            </span>
          ) : isEditMode ? (
            'Update Review'
          ) : (
            'Submit Review'
          )}
        </Button>
        <Button type="button" variant="ghost" onClick={handleReset} disabled={isSubmitting}>
          Cancel
        </Button>
      </div>
    </form>
  );
}

ReviewForm.propTypes = {
  recipeId: PropTypes.string.isRequired,
  onReviewSubmitted: PropTypes.func,
};
