/**
 * TagRepository — CRUD operations for tags stored in localStorage.
 */

import { STORAGE_KEYS, getCollection, setCollection, generateId } from '../utils/localStorage.js';

/**
 * Get all tags from localStorage.
 * @returns {Array<{id: string, name: string, created_at: string}>} Tag[]
 */
export function getAllTags() {
  return getCollection(STORAGE_KEYS.tags);
}

/**
 * Find a single tag by its ID.
 * @param {string} id - The tag ID to look up.
 * @returns {{id: string, name: string, created_at: string}|null} Tag or null.
 */
export function getTagById(id) {
  const tags = getCollection(STORAGE_KEYS.tags);
  const found = tags.find((tag) => tag.id === id);
  return found || null;
}

/**
 * Case-insensitive lookup of a tag by name.
 * @param {string} name - The tag name to search for.
 * @returns {{id: string, name: string, created_at: string}|null} Tag or null.
 */
export function getTagByName(name) {
  if (!name) {
    return null;
  }
  const tags = getCollection(STORAGE_KEYS.tags);
  const lowerName = name.toLowerCase();
  const found = tags.find((tag) => tag.name.toLowerCase() === lowerName);
  return found || null;
}

/**
 * Get multiple tags by an array of IDs.
 * @param {string[]} ids - Array of tag IDs.
 * @returns {Array<{id: string, name: string, created_at: string}>} Tag[]
 */
export function getTagsByIds(ids) {
  if (!Array.isArray(ids) || ids.length === 0) {
    return [];
  }
  const tags = getCollection(STORAGE_KEYS.tags);
  const idSet = new Set(ids);
  return tags.filter((tag) => idSet.has(tag.id));
}

/**
 * Create a new tag.
 * Validates that name is provided and unique (case-insensitive).
 * @param {object} tagData - Object containing at least { name: string }.
 * @returns {{status: string, tag?: object, message?: string}} Status object.
 */
export function createTag(tagData) {
  try {
    if (!tagData || typeof tagData.name !== 'string' || tagData.name.trim() === '') {
      return { status: 'error', message: 'Tag name is required.' };
    }

    const trimmedName = tagData.name.trim();
    const tags = getCollection(STORAGE_KEYS.tags);
    const lowerName = trimmedName.toLowerCase();
    const duplicate = tags.find((tag) => tag.name.toLowerCase() === lowerName);

    if (duplicate) {
      return { status: 'error', message: 'A tag with this name already exists.' };
    }

    const newTag = {
      id: generateId('tag'),
      name: trimmedName,
      created_at: new Date().toISOString(),
    };

    tags.push(newTag);
    setCollection(STORAGE_KEYS.tags, tags);

    return { status: 'success', tag: newTag };
  } catch (error) {
    return { status: 'error', message: error.message || 'Failed to create tag.' };
  }
}

/**
 * Update an existing tag.
 * Validates name uniqueness (case-insensitive) if the name is changed.
 * @param {string} tagId - The ID of the tag to update.
 * @param {object} updates - Object with fields to update (e.g. { name: string }).
 * @returns {{status: string, tag?: object, message?: string}} Status object.
 */
export function updateTag(tagId, updates) {
  try {
    if (!tagId) {
      return { status: 'error', message: 'Tag ID is required.' };
    }

    const tags = getCollection(STORAGE_KEYS.tags);
    const index = tags.findIndex((tag) => tag.id === tagId);

    if (index === -1) {
      return { status: 'error', message: 'Tag not found.' };
    }

    if (updates && typeof updates.name === 'string') {
      const trimmedName = updates.name.trim();

      if (trimmedName === '') {
        return { status: 'error', message: 'Tag name is required.' };
      }

      const lowerName = trimmedName.toLowerCase();

      if (tags[index].name.toLowerCase() !== lowerName) {
        const duplicate = tags.find(
          (tag) => tag.id !== tagId && tag.name.toLowerCase() === lowerName
        );

        if (duplicate) {
          return { status: 'error', message: 'A tag with this name already exists.' };
        }
      }

      tags[index] = { ...tags[index], name: trimmedName };
    }

    setCollection(STORAGE_KEYS.tags, tags);

    return { status: 'success', tag: tags[index] };
  } catch (error) {
    return { status: 'error', message: error.message || 'Failed to update tag.' };
  }
}

/**
 * Delete a tag by ID.
 * @param {string} tagId - The ID of the tag to delete.
 * @returns {{status: string, message?: string}} Status object.
 */
export function deleteTag(tagId) {
  try {
    if (!tagId) {
      return { status: 'error', message: 'Tag ID is required.' };
    }

    const tags = getCollection(STORAGE_KEYS.tags);
    const index = tags.findIndex((tag) => tag.id === tagId);

    if (index === -1) {
      return { status: 'error', message: 'Tag not found.' };
    }

    tags.splice(index, 1);
    setCollection(STORAGE_KEYS.tags, tags);

    return { status: 'success' };
  } catch (error) {
    return { status: 'error', message: error.message || 'Failed to delete tag.' };
  }
}
