/**
 * localStorage utility module for FlavorVault.
 * Abstracts all localStorage access with namespaced keys.
 * No imports from other src modules — standalone utility.
 */

export const STORAGE_KEYS = {
  users: 'flavorvault_users',
  recipes: 'flavorvault_recipes',
  tags: 'flavorvault_tags',
  reviews: 'flavorvault_reviews',
  favorites: 'flavorvault_favorites',
  session: 'flavorvault_session',
  version: 'flavorvault_version',
};

/**
 * Read a value from localStorage and JSON-parse it.
 * @param {string} key - The localStorage key.
 * @returns {*} Parsed value, or null if missing or on parse error.
 */
export function getItem(key) {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) {
      return null;
    }
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

/**
 * JSON-stringify a value and store it in localStorage.
 * @param {string} key - The localStorage key.
 * @param {*} value - The value to store.
 */
export function setItem(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage full or access denied — fail silently.
  }
}

/**
 * Remove a key from localStorage.
 * @param {string} key - The localStorage key to remove.
 */
export function removeItem(key) {
  try {
    localStorage.removeItem(key);
  } catch {
    // Access denied — fail silently.
  }
}

/**
 * Read a collection (array) from localStorage.
 * Always returns an array — returns [] if the stored value is null,
 * not an array, or if a parse error occurs.
 * @param {string} key - The localStorage key.
 * @returns {Array} The stored array, or [].
 */
export function getCollection(key) {
  const value = getItem(key);
  if (Array.isArray(value)) {
    return value;
  }
  return [];
}

/**
 * Store an array in localStorage.
 * @param {string} key - The localStorage key.
 * @param {Array} items - The array to store.
 */
export function setCollection(key, items) {
  setItem(key, items);
}

/**
 * Generate a unique ID string.
 * Format: prefix_<timestamp>_<random9chars>
 * @param {string} prefix - The prefix for the ID (e.g. 'user', 'recipe').
 * @returns {string} A unique identifier string.
 */
export function generateId(prefix) {
  return prefix + '_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
}

/**
 * Remove all flavorvault_ namespaced keys from localStorage.
 */
export function clearAll() {
  try {
    const keysToRemove = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith('flavorvault_')) {
        keysToRemove.push(key);
      }
    }
    keysToRemove.forEach((key) => {
      localStorage.removeItem(key);
    });
  } catch {
    // Access denied — fail silently.
  }
}
