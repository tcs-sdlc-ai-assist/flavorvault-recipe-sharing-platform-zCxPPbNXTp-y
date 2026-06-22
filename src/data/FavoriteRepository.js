/**
 * FavoriteRepository — manages user favorites in localStorage.
 *
 * Data schema (stored as array of objects):
 * [{ user_id: string, recipe_ids: string[] }, ...]
 */

import { STORAGE_KEYS, getCollection, setCollection } from '../utils/localStorage.js';
import { getRecipeById } from './RecipeRepository.js';

/* ------------------------------------------------------------------ */
/*  INTERNAL HELPERS                                                   */
/* ------------------------------------------------------------------ */

/**
 * Find the favorites entry for a given user, or create one if it does not exist.
 * Returns the full collection and the index of the user's entry.
 * @param {string} userId - The user ID.
 * @returns {{ collection: Array<{user_id: string, recipe_ids: string[]}>, index: number }}
 */
function findOrCreateUserEntry(userId) {
  const collection = getCollection(STORAGE_KEYS.favorites);
  let index = collection.findIndex((entry) => entry.user_id === userId);

  if (index === -1) {
    collection.push({ user_id: userId, recipe_ids: [] });
    index = collection.length - 1;
  }

  return { collection, index };
}

/* ------------------------------------------------------------------ */
/*  PUBLIC API                                                         */
/* ------------------------------------------------------------------ */

/**
 * Toggle a recipe as favorite for a user.
 * If the recipe is already favorited, it is removed; otherwise it is added.
 * @param {string} userId - The user ID.
 * @param {string} recipeId - The recipe ID to toggle.
 * @returns {{ status: string, isFavorite: boolean }} Result with the NEW favorite state.
 */
export function toggleFavorite(userId, recipeId) {
  const { collection, index } = findOrCreateUserEntry(userId);
  const entry = collection[index];
  const recipeIndex = entry.recipe_ids.indexOf(recipeId);

  let isFavorite;

  if (recipeIndex !== -1) {
    // Already favorited — remove it
    entry.recipe_ids.splice(recipeIndex, 1);
    isFavorite = false;
  } else {
    // Not favorited — add it
    entry.recipe_ids.push(recipeId);
    isFavorite = true;
  }

  collection[index] = entry;
  setCollection(STORAGE_KEYS.favorites, collection);

  return { status: 'success', isFavorite };
}

/**
 * Get the list of favorited recipe IDs for a user.
 * @param {string} userId - The user ID.
 * @returns {string[]} Array of recipe IDs (empty array if none).
 */
export function getFavorites(userId) {
  const collection = getCollection(STORAGE_KEYS.favorites);
  const entry = collection.find((e) => e.user_id === userId);

  if (!entry || !Array.isArray(entry.recipe_ids)) {
    return [];
  }

  return entry.recipe_ids;
}

/**
 * Check whether a specific recipe is favorited by a user.
 * @param {string} userId - The user ID.
 * @param {string} recipeId - The recipe ID to check.
 * @returns {boolean} True if the recipe is in the user's favorites.
 */
export function isFavorite(userId, recipeId) {
  const recipeIds = getFavorites(userId);
  return recipeIds.includes(recipeId);
}

/**
 * Get full Recipe objects for all of a user's favorites.
 * Filters out any null results (deleted recipes).
 * @param {string} userId - The user ID.
 * @returns {Array<object>} Array of Recipe objects.
 */
export function getFavoriteRecipes(userId) {
  const recipeIds = getFavorites(userId);

  return recipeIds
    .map((id) => getRecipeById(id))
    .filter((recipe) => recipe !== null);
}

/**
 * Get the number of favorites for a user.
 * @param {string} userId - The user ID.
 * @returns {number} Count of favorited recipes.
 */
export function getFavoriteCount(userId) {
  return getFavorites(userId).length;
}
