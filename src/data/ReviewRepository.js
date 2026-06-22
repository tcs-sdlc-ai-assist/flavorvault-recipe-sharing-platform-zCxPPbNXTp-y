/**
 * ReviewRepository — CRUD operations for reviews stored in localStorage.
 */

import { STORAGE_KEYS, getCollection, setCollection, generateId } from '../utils/localStorage.js';

/* ------------------------------------------------------------------ */
/*  READ OPERATIONS                                                   */
/* ------------------------------------------------------------------ */

/**
 * Retrieve all reviews from localStorage.
 * @returns {Array<object>} Review[]
 */
export function getAllReviews() {
  return getCollection(STORAGE_KEYS.reviews);
}

/**
 * Find a review by its unique ID.
 * @param {string} id - The review ID to look up.
 * @returns {object|null} The matching review, or null.
 */
export function getReviewById(id) {
  const reviews = getCollection(STORAGE_KEYS.reviews);
  return reviews.find((r) => r.id === id) || null;
}

/**
 * Get all reviews for a specific recipe, sorted by created_at descending (newest first).
 * @param {string} recipeId - The recipe ID.
 * @returns {Array<object>} Review[]
 */
export function getReviewsByRecipe(recipeId) {
  const reviews = getCollection(STORAGE_KEYS.reviews);
  return reviews
    .filter((r) => r.recipe_id === recipeId)
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
}

/**
 * Get all reviews by a specific user.
 * @param {string} userId - The user ID.
 * @returns {Array<object>} Review[]
 */
export function getReviewsByUser(userId) {
  const reviews = getCollection(STORAGE_KEYS.reviews);
  return reviews.filter((r) => r.user_id === userId);
}

/**
 * Check whether a user has already reviewed a specific recipe.
 * @param {string} userId - The user ID.
 * @param {string} recipeId - The recipe ID.
 * @returns {boolean}
 */
export function hasUserReviewed(userId, recipeId) {
  const reviews = getCollection(STORAGE_KEYS.reviews);
  return reviews.some((r) => r.user_id === userId && r.recipe_id === recipeId);
}

/**
 * Get a user's review for a specific recipe.
 * @param {string} userId - The user ID.
 * @param {string} recipeId - The recipe ID.
 * @returns {object|null} The matching review, or null.
 */
export function getUserReviewForRecipe(userId, recipeId) {
  const reviews = getCollection(STORAGE_KEYS.reviews);
  return reviews.find((r) => r.user_id === userId && r.recipe_id === recipeId) || null;
}

/**
 * Get the average rating for a recipe (1 decimal place), or 0 if no reviews.
 * @param {string} recipeId - The recipe ID.
 * @returns {number} Average rating rounded to 1 decimal, or 0.
 */
export function getAverageRating(recipeId) {
  const recipeReviews = getReviewsByRecipe(recipeId);
  if (recipeReviews.length === 0) {
    return 0;
  }
  const sum = recipeReviews.reduce((acc, r) => acc + r.rating, 0);
  return Math.round((sum / recipeReviews.length) * 10) / 10;
}

/**
 * Get the count of reviews for a recipe.
 * @param {string} recipeId - The recipe ID.
 * @returns {number}
 */
export function getReviewCount(recipeId) {
  const reviews = getCollection(STORAGE_KEYS.reviews);
  return reviews.filter((r) => r.recipe_id === recipeId).length;
}

/**
 * Get the count of reviews by a user.
 * @param {string} userId - The user ID.
 * @returns {number}
 */
export function getReviewCountByUser(userId) {
  const reviews = getCollection(STORAGE_KEYS.reviews);
  return reviews.filter((r) => r.user_id === userId).length;
}

/**
 * Build a ratings map for all recipes that have reviews.
 * @returns {Object<string, {avgRating: number, reviewCount: number}>}
 */
export function getRatingsMap() {
  const reviews = getCollection(STORAGE_KEYS.reviews);
  const map = {};

  for (const review of reviews) {
    const rid = review.recipe_id;
    if (!map[rid]) {
      map[rid] = { total: 0, count: 0 };
    }
    map[rid].total += review.rating;
    map[rid].count += 1;
  }

  const result = {};
  for (const recipeId of Object.keys(map)) {
    const entry = map[recipeId];
    result[recipeId] = {
      avgRating: Math.round((entry.total / entry.count) * 10) / 10,
      reviewCount: entry.count,
    };
  }

  return result;
}

/* ------------------------------------------------------------------ */
/*  VALIDATION                                                        */
/* ------------------------------------------------------------------ */

/**
 * Validate review data fields.
 * @param {object} data - The review data to validate.
 * @param {boolean} [isUpdate=false] - If true, fields are optional.
 * @returns {string|null} Error message, or null if valid.
 */
function validateReviewData(data, isUpdate) {
  if (!data || typeof data !== 'object') {
    return 'Review data is required.';
  }

  if (!isUpdate) {
    if (data.rating === undefined || data.rating === null) {
      return 'Rating is required.';
    }
  }

  if (data.rating !== undefined && data.rating !== null) {
    const rating = data.rating;
    if (typeof rating !== 'number' || !Number.isInteger(rating) || rating < 1 || rating > 5) {
      return 'Rating must be an integer between 1 and 5.';
    }
  }

  if (data.text !== undefined && data.text !== null) {
    if (typeof data.text !== 'string') {
      return 'Review text must be a string.';
    }
    if (data.text.length > 1000) {
      return 'Review text must not exceed 1000 characters.';
    }
  }

  return null;
}

/* ------------------------------------------------------------------ */
/*  CREATE                                                            */
/* ------------------------------------------------------------------ */

/**
 * Add a new review for a recipe.
 * Enforces one review per user per recipe.
 * @param {string} recipeId - The recipe ID.
 * @param {object} reviewData - { user_id, rating, text? }
 * @returns {{status: string, review?: object, message?: string}}
 */
export function addReview(recipeId, reviewData) {
  try {
    if (!recipeId) {
      return { status: 'error', message: 'Recipe ID is required.' };
    }

    if (!reviewData || typeof reviewData !== 'object') {
      return { status: 'error', message: 'Review data is required.' };
    }

    if (!reviewData.user_id) {
      return { status: 'error', message: 'User ID is required.' };
    }

    const validationError = validateReviewData(reviewData, false);
    if (validationError) {
      return { status: 'error', message: validationError };
    }

    if (hasUserReviewed(reviewData.user_id, recipeId)) {
      return { status: 'error', message: 'User has already reviewed this recipe.' };
    }

    const now = new Date().toISOString();
    const newReview = {
      id: generateId('review'),
      recipe_id: recipeId,
      user_id: reviewData.user_id,
      rating: reviewData.rating,
      text: typeof reviewData.text === 'string' ? reviewData.text : '',
      created_at: now,
      updated_at: now,
    };

    const reviews = getCollection(STORAGE_KEYS.reviews);
    reviews.push(newReview);
    setCollection(STORAGE_KEYS.reviews, reviews);

    return { status: 'success', review: newReview };
  } catch (error) {
    return { status: 'error', message: error.message || 'Failed to add review.' };
  }
}

/* ------------------------------------------------------------------ */
/*  UPDATE                                                            */
/* ------------------------------------------------------------------ */

/**
 * Update an existing review's rating and/or text.
 * @param {string} reviewId - The ID of the review to update.
 * @param {object} updates - { rating?, text? }
 * @returns {{status: string, review?: object, message?: string}}
 */
export function updateReview(reviewId, updates) {
  try {
    if (!reviewId) {
      return { status: 'error', message: 'Review ID is required.' };
    }

    if (!updates || typeof updates !== 'object') {
      return { status: 'error', message: 'Updates object is required.' };
    }

    const validationError = validateReviewData(updates, true);
    if (validationError) {
      return { status: 'error', message: validationError };
    }

    const reviews = getCollection(STORAGE_KEYS.reviews);
    const index = reviews.findIndex((r) => r.id === reviewId);

    if (index === -1) {
      return { status: 'error', message: 'Review not found.' };
    }

    const updatedReview = { ...reviews[index] };

    if (updates.rating !== undefined && updates.rating !== null) {
      updatedReview.rating = updates.rating;
    }

    if (updates.text !== undefined) {
      updatedReview.text = typeof updates.text === 'string' ? updates.text : '';
    }

    updatedReview.updated_at = new Date().toISOString();
    reviews[index] = updatedReview;
    setCollection(STORAGE_KEYS.reviews, reviews);

    return { status: 'success', review: updatedReview };
  } catch (error) {
    return { status: 'error', message: error.message || 'Failed to update review.' };
  }
}

/* ------------------------------------------------------------------ */
/*  DELETE                                                             */
/* ------------------------------------------------------------------ */

/**
 * Delete a review by ID.
 * @param {string} reviewId - The ID of the review to delete.
 * @returns {{status: string, message?: string}}
 */
export function deleteReview(reviewId) {
  try {
    if (!reviewId) {
      return { status: 'error', message: 'Review ID is required.' };
    }

    const reviews = getCollection(STORAGE_KEYS.reviews);
    const index = reviews.findIndex((r) => r.id === reviewId);

    if (index === -1) {
      return { status: 'error', message: 'Review not found.' };
    }

    reviews.splice(index, 1);
    setCollection(STORAGE_KEYS.reviews, reviews);

    return { status: 'success' };
  } catch (error) {
    return { status: 'error', message: error.message || 'Failed to delete review.' };
  }
}
