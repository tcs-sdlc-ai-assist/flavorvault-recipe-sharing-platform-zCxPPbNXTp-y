/**
 * RecipeRepository — CRUD operations for recipes stored in localStorage.
 */

import { STORAGE_KEYS, getCollection, setCollection, generateId } from '../utils/localStorage.js';
import { getTagsByIds } from './TagRepository.js';

/* ------------------------------------------------------------------ */
/*  READ OPERATIONS                                                   */
/* ------------------------------------------------------------------ */

/**
 * Retrieve all recipes from localStorage.
 * @returns {Array<object>} Recipe[]
 */
export function getAllRecipes() {
  return getCollection(STORAGE_KEYS.recipes);
}

/**
 * Find a recipe by its unique ID.
 * @param {string} id - The recipe ID to look up.
 * @returns {object|null} The matching recipe, or null.
 */
export function getRecipeById(id) {
  const recipes = getCollection(STORAGE_KEYS.recipes);
  return recipes.find((r) => r.id === id) || null;
}

/**
 * Find all recipes by a specific author.
 * @param {string} authorId - The author's user ID.
 * @returns {Array<object>} Recipe[]
 */
export function getRecipesByAuthor(authorId) {
  const recipes = getCollection(STORAGE_KEYS.recipes);
  return recipes.filter((r) => r.author_id === authorId);
}

/**
 * Get the total number of recipes.
 * @returns {number} Total recipe count.
 */
export function getRecipeCount() {
  return getCollection(STORAGE_KEYS.recipes).length;
}

/* ------------------------------------------------------------------ */
/*  CREATE                                                            */
/* ------------------------------------------------------------------ */

/**
 * Create a new recipe.
 * Validates required fields before persisting.
 * @param {object} recipeData - The recipe data to create.
 * @returns {{status: string, recipe?: object, message?: string}} Status object.
 */
export function createRecipe(recipeData) {
  try {
    if (!recipeData) {
      return { status: 'error', message: 'Recipe data is required.' };
    }

    const validationError = validateRecipeData(recipeData);
    if (validationError) {
      return { status: 'error', message: validationError };
    }

    const now = new Date().toISOString();
    const newRecipe = {
      id: generateId('recipe'),
      title: recipeData.title.trim(),
      description: typeof recipeData.description === 'string' ? recipeData.description.trim() : '',
      ingredients: recipeData.ingredients,
      steps: recipeData.steps,
      prep_time: recipeData.prep_time,
      cook_time: recipeData.cook_time,
      servings: recipeData.servings,
      tags: Array.isArray(recipeData.tags) ? recipeData.tags : [],
      author_id: recipeData.author_id,
      created_at: now,
      updated_at: now,
    };

    const recipes = getCollection(STORAGE_KEYS.recipes);
    recipes.push(newRecipe);
    setCollection(STORAGE_KEYS.recipes, recipes);

    return { status: 'success', recipe: newRecipe };
  } catch (error) {
    return { status: 'error', message: error.message || 'Failed to create recipe.' };
  }
}

/* ------------------------------------------------------------------ */
/*  UPDATE                                                            */
/* ------------------------------------------------------------------ */

/**
 * Update an existing recipe.
 * Only allowed fields are updated; id, author_id, and created_at are immutable.
 * @param {string} recipeId - The ID of the recipe to update.
 * @param {object} updates - Object with fields to update.
 * @returns {{status: string, recipe?: object, message?: string}} Status object.
 */
export function updateRecipe(recipeId, updates) {
  try {
    if (!recipeId) {
      return { status: 'error', message: 'Recipe ID is required.' };
    }

    if (!updates || typeof updates !== 'object') {
      return { status: 'error', message: 'Updates object is required.' };
    }

    const recipes = getCollection(STORAGE_KEYS.recipes);
    const index = recipes.findIndex((r) => r.id === recipeId);

    if (index === -1) {
      return { status: 'error', message: 'Recipe not found.' };
    }

    const allowedFields = [
      'title',
      'description',
      'ingredients',
      'steps',
      'prep_time',
      'cook_time',
      'servings',
      'tags',
    ];

    const updatedRecipe = { ...recipes[index] };

    for (const field of allowedFields) {
      if (Object.prototype.hasOwnProperty.call(updates, field)) {
        const value = updates[field];

        if (field === 'title') {
          if (typeof value !== 'string' || value.trim() === '') {
            return { status: 'error', message: 'Title must be a non-empty string.' };
          }
          updatedRecipe.title = value.trim();
        } else if (field === 'description') {
          updatedRecipe.description = typeof value === 'string' ? value.trim() : '';
        } else if (field === 'ingredients') {
          if (!Array.isArray(value) || value.length === 0) {
            return { status: 'error', message: 'At least one ingredient is required.' };
          }
          updatedRecipe.ingredients = value;
        } else if (field === 'steps') {
          if (!Array.isArray(value) || value.length === 0) {
            return { status: 'error', message: 'At least one step is required.' };
          }
          updatedRecipe.steps = value;
        } else if (field === 'prep_time') {
          if (typeof value !== 'number' || value <= 0) {
            return { status: 'error', message: 'Prep time must be greater than 0.' };
          }
          updatedRecipe.prep_time = value;
        } else if (field === 'cook_time') {
          if (typeof value !== 'number' || value <= 0) {
            return { status: 'error', message: 'Cook time must be greater than 0.' };
          }
          updatedRecipe.cook_time = value;
        } else if (field === 'servings') {
          if (typeof value !== 'number' || value <= 0) {
            return { status: 'error', message: 'Servings must be greater than 0.' };
          }
          updatedRecipe.servings = value;
        } else if (field === 'tags') {
          updatedRecipe.tags = Array.isArray(value) ? value : [];
        }
      }
    }

    updatedRecipe.updated_at = new Date().toISOString();
    recipes[index] = updatedRecipe;
    setCollection(STORAGE_KEYS.recipes, recipes);

    return { status: 'success', recipe: updatedRecipe };
  } catch (error) {
    return { status: 'error', message: error.message || 'Failed to update recipe.' };
  }
}

/* ------------------------------------------------------------------ */
/*  DELETE                                                             */
/* ------------------------------------------------------------------ */

/**
 * Delete a recipe by ID.
 * @param {string} recipeId - The ID of the recipe to delete.
 * @returns {{status: string, message?: string}} Status object.
 */
export function deleteRecipe(recipeId) {
  try {
    if (!recipeId) {
      return { status: 'error', message: 'Recipe ID is required.' };
    }

    const recipes = getCollection(STORAGE_KEYS.recipes);
    const index = recipes.findIndex((r) => r.id === recipeId);

    if (index === -1) {
      return { status: 'error', message: 'Recipe not found.' };
    }

    recipes.splice(index, 1);
    setCollection(STORAGE_KEYS.recipes, recipes);

    return { status: 'success' };
  } catch (error) {
    return { status: 'error', message: error.message || 'Failed to delete recipe.' };
  }
}

/* ------------------------------------------------------------------ */
/*  SEARCH                                                            */
/* ------------------------------------------------------------------ */

/**
 * Search recipes by a query string (case-insensitive).
 * Matches against title, any ingredient, or any tag name (resolved via TagRepository).
 * @param {string} query - The search query.
 * @returns {Array<object>} Recipe[]
 */
export function searchRecipes(query) {
  if (typeof query !== 'string' || query.trim() === '') {
    return [];
  }

  const lowerQuery = query.trim().toLowerCase();
  const recipes = getCollection(STORAGE_KEYS.recipes);

  const allTagIds = new Set();
  for (const recipe of recipes) {
    if (Array.isArray(recipe.tags)) {
      for (const tagId of recipe.tags) {
        allTagIds.add(tagId);
      }
    }
  }

  const tagIdArray = Array.from(allTagIds);
  let tagMap = {};
  try {
    const resolvedTags = getTagsByIds(tagIdArray);
    for (const tag of resolvedTags) {
      tagMap[tag.id] = tag.name.toLowerCase();
    }
  } catch {
    tagMap = {};
  }

  return recipes.filter((recipe) => {
    if (typeof recipe.title === 'string' && recipe.title.toLowerCase().includes(lowerQuery)) {
      return true;
    }

    if (Array.isArray(recipe.ingredients)) {
      for (const ingredient of recipe.ingredients) {
        if (typeof ingredient === 'string' && ingredient.toLowerCase().includes(lowerQuery)) {
          return true;
        }
      }
    }

    if (Array.isArray(recipe.tags)) {
      for (const tagId of recipe.tags) {
        const tagName = tagMap[tagId];
        if (tagName && tagName.includes(lowerQuery)) {
          return true;
        }
      }
    }

    return false;
  });
}

/* ------------------------------------------------------------------ */
/*  SORT                                                              */
/* ------------------------------------------------------------------ */

/**
 * Sort a recipe array by the given criteria.
 * For 'highest_rated' and 'most_reviewed', an optional ratingsMap is required.
 * @param {Array<object>} recipes - The array of recipes to sort.
 * @param {string} sortBy - Sort criteria: 'newest', 'oldest', 'quickest', 'title_asc', 'highest_rated', 'most_reviewed'.
 * @param {Object<string, {avgRating: number, reviewCount: number}>} [ratingsMap] - Optional map of recipeId to rating data.
 * @returns {Array<object>} Sorted Recipe[] (new array).
 */
export function sortRecipes(recipes, sortBy, ratingsMap) {
  if (!Array.isArray(recipes)) {
    return [];
  }

  const sorted = [...recipes];

  switch (sortBy) {
    case 'newest':
      sorted.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
      break;

    case 'oldest':
      sorted.sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
      break;

    case 'quickest':
      sorted.sort((a, b) => {
        const totalA = (a.prep_time || 0) + (a.cook_time || 0);
        const totalB = (b.prep_time || 0) + (b.cook_time || 0);
        return totalA - totalB;
      });
      break;

    case 'title_asc':
      sorted.sort((a, b) => {
        const titleA = (a.title || '').toLowerCase();
        const titleB = (b.title || '').toLowerCase();
        return titleA.localeCompare(titleB);
      });
      break;

    case 'highest_rated':
      if (ratingsMap && typeof ratingsMap === 'object') {
        sorted.sort((a, b) => {
          const ratingA = ratingsMap[a.id] ? ratingsMap[a.id].avgRating || 0 : 0;
          const ratingB = ratingsMap[b.id] ? ratingsMap[b.id].avgRating || 0 : 0;
          return ratingB - ratingA;
        });
      }
      break;

    case 'most_reviewed':
      if (ratingsMap && typeof ratingsMap === 'object') {
        sorted.sort((a, b) => {
          const countA = ratingsMap[a.id] ? ratingsMap[a.id].reviewCount || 0 : 0;
          const countB = ratingsMap[b.id] ? ratingsMap[b.id].reviewCount || 0 : 0;
          return countB - countA;
        });
      }
      break;

    default:
      break;
  }

  return sorted;
}

/* ------------------------------------------------------------------ */
/*  VALIDATION HELPER                                                 */
/* ------------------------------------------------------------------ */

/**
 * Validate recipe data for creation.
 * @param {object} data - The recipe data to validate.
 * @returns {string|null} Error message, or null if valid.
 */
function validateRecipeData(data) {
  if (typeof data.title !== 'string' || data.title.trim() === '') {
    return 'Title is required and must be a non-empty string.';
  }

  if (!Array.isArray(data.ingredients) || data.ingredients.length === 0) {
    return 'At least one ingredient is required.';
  }

  if (!Array.isArray(data.steps) || data.steps.length === 0) {
    return 'At least one step is required.';
  }

  if (typeof data.prep_time !== 'number' || data.prep_time <= 0) {
    return 'Prep time must be a number greater than 0.';
  }

  if (typeof data.cook_time !== 'number' || data.cook_time <= 0) {
    return 'Cook time must be a number greater than 0.';
  }

  if (typeof data.servings !== 'number' || data.servings <= 0) {
    return 'Servings must be a number greater than 0.';
  }

  if (typeof data.author_id !== 'string' || data.author_id.trim() === '') {
    return 'Author ID is required.';
  }

  return null;
}
