/**
 * UserRepository — CRUD operations for users stored in localStorage.
 * All PII is masked before any console.log output.
 */

import { STORAGE_KEYS, getCollection, setCollection, generateId } from '../utils/localStorage.js';

/* ------------------------------------------------------------------ */
/*  PII MASKING HELPER                                                */
/* ------------------------------------------------------------------ */

/**
 * Returns a shallow copy of the user with display_name, email, and
 * username masked (first character + '***').
 * @param {object} user - The user object to mask.
 * @returns {object} A copy with PII fields masked.
 */
function maskPII(user) {
  if (!user) {
    return user;
  }
  const masked = { ...user };
  if (typeof masked.display_name === 'string' && masked.display_name.length > 0) {
    masked.display_name = masked.display_name.charAt(0) + '***';
  }
  if (typeof masked.email === 'string' && masked.email.length > 0) {
    masked.email = masked.email.charAt(0) + '***';
  }
  if (typeof masked.username === 'string' && masked.username.length > 0) {
    masked.username = masked.username.charAt(0) + '***';
  }
  return masked;
}

/* ------------------------------------------------------------------ */
/*  READ OPERATIONS                                                   */
/* ------------------------------------------------------------------ */

/**
 * Retrieve all users from localStorage.
 * @returns {Array<object>} Array of user objects.
 */
export function getAllUsers() {
  return getCollection(STORAGE_KEYS.users);
}

/**
 * Find a user by their unique ID.
 * @param {string} id - The user ID to look up.
 * @returns {object|null} The matching user, or null.
 */
export function getUserById(id) {
  const users = getCollection(STORAGE_KEYS.users);
  return users.find((u) => u.id === id) || null;
}

/**
 * Find a user by username (case-insensitive).
 * @param {string} username - The username to search for.
 * @returns {object|null} The matching user, or null.
 */
export function getUserByUsername(username) {
  if (typeof username !== 'string') {
    return null;
  }
  const users = getCollection(STORAGE_KEYS.users);
  const lower = username.toLowerCase();
  return users.find((u) => typeof u.username === 'string' && u.username.toLowerCase() === lower) || null;
}

/**
 * Find a user by email (case-insensitive).
 * @param {string} email - The email to search for.
 * @returns {object|null} The matching user, or null.
 */
export function getUserByEmail(email) {
  if (typeof email !== 'string') {
    return null;
  }
  const users = getCollection(STORAGE_KEYS.users);
  const lower = email.toLowerCase();
  return users.find((u) => typeof u.email === 'string' && u.email.toLowerCase() === lower) || null;
}

/* ------------------------------------------------------------------ */
/*  CREATE                                                            */
/* ------------------------------------------------------------------ */

/**
 * Create a new user.
 * Validates required fields, uniqueness of username/email, and password length.
 * @param {object} userData - { display_name, email, username, password }
 * @returns {{ status: string, user?: object, message?: string }}
 */
export function createUser(userData) {
  try {
    const { display_name, email, username, password } = userData || {};

    // --- Required-field validation ---
    if (!display_name || typeof display_name !== 'string' || display_name.trim().length === 0) {
      return { status: 'error', message: 'display_name is required.' };
    }
    if (!email || typeof email !== 'string' || email.trim().length === 0) {
      return { status: 'error', message: 'email is required.' };
    }
    if (!username || typeof username !== 'string' || username.trim().length === 0) {
      return { status: 'error', message: 'username is required.' };
    }
    if (!password || typeof password !== 'string' || password.length === 0) {
      return { status: 'error', message: 'password is required.' };
    }

    // --- Password length ---
    if (password.length < 6) {
      return { status: 'error', message: 'Password must be at least 6 characters.' };
    }

    const users = getCollection(STORAGE_KEYS.users);

    // --- Uniqueness checks (case-insensitive) ---
    const usernameLower = username.toLowerCase();
    if (users.some((u) => typeof u.username === 'string' && u.username.toLowerCase() === usernameLower)) {
      return { status: 'error', message: 'Username is already taken.' };
    }

    const emailLower = email.toLowerCase();
    if (users.some((u) => typeof u.email === 'string' && u.email.toLowerCase() === emailLower)) {
      return { status: 'error', message: 'Email is already in use.' };
    }

    const now = new Date().toISOString();
    const newUser = {
      id: generateId('user'),
      display_name: display_name.trim(),
      email: email.trim(),
      username: username.trim(),
      password,
      role: 'user',
      created_at: now,
      updated_at: now,
    };

    users.push(newUser);
    setCollection(STORAGE_KEYS.users, users);

    // eslint-disable-next-line no-console
    console.log('User created:', maskPII(newUser));

    return { status: 'success', user: newUser };
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error('createUser error:', error);
    return { status: 'error', message: 'An unexpected error occurred while creating the user.' };
  }
}

/* ------------------------------------------------------------------ */
/*  UPDATE                                                            */
/* ------------------------------------------------------------------ */

/**
 * Update an existing user's allowed fields (display_name, email, password).
 * Validates email uniqueness if changed. Updates updated_at.
 * @param {string} userId - The ID of the user to update.
 * @param {object} updates - Fields to update.
 * @returns {{ status: string, user?: object, message?: string }}
 */
export function updateUser(userId, updates) {
  try {
    const users = getCollection(STORAGE_KEYS.users);
    const index = users.findIndex((u) => u.id === userId);

    if (index === -1) {
      return { status: 'error', message: 'User not found.' };
    }

    const user = { ...users[index] };

    // --- display_name ---
    if (updates.display_name !== undefined) {
      if (typeof updates.display_name !== 'string' || updates.display_name.trim().length === 0) {
        return { status: 'error', message: 'display_name cannot be empty.' };
      }
      user.display_name = updates.display_name.trim();
    }

    // --- email ---
    if (updates.email !== undefined) {
      if (typeof updates.email !== 'string' || updates.email.trim().length === 0) {
        return { status: 'error', message: 'email cannot be empty.' };
      }
      const emailLower = updates.email.toLowerCase();
      const duplicate = users.some(
        (u) => u.id !== userId && typeof u.email === 'string' && u.email.toLowerCase() === emailLower,
      );
      if (duplicate) {
        return { status: 'error', message: 'Email is already in use.' };
      }
      user.email = updates.email.trim();
    }

    // --- password ---
    if (updates.password !== undefined) {
      if (typeof updates.password !== 'string' || updates.password.length < 6) {
        return { status: 'error', message: 'Password must be at least 6 characters.' };
      }
      user.password = updates.password;
    }

    user.updated_at = new Date().toISOString();
    users[index] = user;
    setCollection(STORAGE_KEYS.users, users);

    // eslint-disable-next-line no-console
    console.log('User updated:', maskPII(user));

    return { status: 'success', user };
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error('updateUser error:', error);
    return { status: 'error', message: 'An unexpected error occurred while updating the user.' };
  }
}

/* ------------------------------------------------------------------ */
/*  DELETE                                                            */
/* ------------------------------------------------------------------ */

/**
 * Delete a user by ID. The admin user (id 'user_admin') cannot be deleted.
 * @param {string} userId - The ID of the user to delete.
 * @returns {{ status: string, message?: string }}
 */
export function deleteUser(userId) {
  try {
    if (userId === 'user_admin') {
      return { status: 'error', message: 'Cannot delete the admin user.' };
    }

    const users = getCollection(STORAGE_KEYS.users);
    const index = users.findIndex((u) => u.id === userId);

    if (index === -1) {
      return { status: 'error', message: 'User not found.' };
    }

    // eslint-disable-next-line no-console
    console.log('User deleted:', maskPII(users[index]));

    users.splice(index, 1);
    setCollection(STORAGE_KEYS.users, users);

    return { status: 'success' };
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error('deleteUser error:', error);
    return { status: 'error', message: 'An unexpected error occurred while deleting the user.' };
  }
}

/* ------------------------------------------------------------------ */
/*  CHANGE PASSWORD                                                   */
/* ------------------------------------------------------------------ */

/**
 * Change a user's password after verifying the current password.
 * @param {string} userId - The ID of the user.
 * @param {string} currentPassword - The user's current password.
 * @param {string} newPassword - The desired new password (min 6 chars).
 * @returns {{ status: string, message?: string }}
 */
export function changePassword(userId, currentPassword, newPassword) {
  try {
    const users = getCollection(STORAGE_KEYS.users);
    const index = users.findIndex((u) => u.id === userId);

    if (index === -1) {
      return { status: 'error', message: 'User not found.' };
    }

    const user = users[index];

    if (user.password !== currentPassword) {
      return { status: 'error', message: 'Current password is incorrect.' };
    }

    if (typeof newPassword !== 'string' || newPassword.length < 6) {
      return { status: 'error', message: 'New password must be at least 6 characters.' };
    }

    users[index] = {
      ...user,
      password: newPassword,
      updated_at: new Date().toISOString(),
    };
    setCollection(STORAGE_KEYS.users, users);

    // eslint-disable-next-line no-console
    console.log('Password changed for user:', maskPII(users[index]));

    return { status: 'success' };
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error('changePassword error:', error);
    return { status: 'error', message: 'An unexpected error occurred while changing the password.' };
  }
}
