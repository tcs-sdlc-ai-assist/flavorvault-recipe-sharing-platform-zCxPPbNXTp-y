/**
 * SessionManager — manages simulated session state in localStorage for FlavorVault.
 * No real tokens, cookies, or JWT. All session state is in localStorage only.
 */

import { STORAGE_KEYS, getItem, setItem, removeItem } from '../utils/localStorage.js';
import { getUserByUsername } from './UserRepository.js';

/* ------------------------------------------------------------------ */
/*  HELPERS                                                           */
/* ------------------------------------------------------------------ */

/**
 * Return a shallow copy of the user object with the password field removed.
 * @param {object} user - The user object.
 * @returns {object} A copy without the password property.
 */
function stripPassword(user) {
  if (!user || typeof user !== 'object') {
    return user;
  }
  const { password, ...rest } = user;
  return rest;
}

/* ------------------------------------------------------------------ */
/*  LOGIN / LOGOUT                                                    */
/* ------------------------------------------------------------------ */

/**
 * Authenticate a user by username and password.
 * On success the session (user without password) is persisted to localStorage.
 * @param {string} username - The username to look up.
 * @param {string} password - The plaintext password to verify.
 * @returns {{ status: string, user?: object, message?: string }}
 */
export function login(username, password) {
  try {
    const user = getUserByUsername(username);

    if (!user) {
      return { status: 'error', message: 'User not found' };
    }

    if (user.password !== password) {
      return { status: 'error', message: 'Incorrect password' };
    }

    const sessionUser = stripPassword(user);
    setItem(STORAGE_KEYS.session, sessionUser);

    return { status: 'success', user: sessionUser };
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error('login error:', error);
    return { status: 'error', message: 'An unexpected error occurred during login.' };
  }
}

/**
 * Remove the current session from localStorage.
 * @returns {void}
 */
export function logout() {
  try {
    removeItem(STORAGE_KEYS.session);
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error('logout error:', error);
  }
}

/* ------------------------------------------------------------------ */
/*  SESSION QUERIES                                                   */
/* ------------------------------------------------------------------ */

/**
 * Read the current session from localStorage.
 * @returns {object|null} The stored user object (without password), or null.
 */
export function getSession() {
  try {
    return getItem(STORAGE_KEYS.session);
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error('getSession error:', error);
    return null;
  }
}

/**
 * Check whether a session currently exists.
 * @returns {boolean} True if a session is stored, false otherwise.
 */
export function isAuthenticated() {
  return getSession() !== null;
}

/**
 * Check whether the current session user has the admin role.
 * @returns {boolean} True if the session user's role is 'admin'.
 */
export function isAdmin() {
  return getSession()?.role === 'admin';
}

/* ------------------------------------------------------------------ */
/*  SESSION UPDATE                                                    */
/* ------------------------------------------------------------------ */

/**
 * Update the stored session with new user data (e.g. after a profile edit).
 * The password field is stripped before persisting.
 * @param {object} updatedUser - The updated user object.
 */
export function updateSessionUser(updatedUser) {
  try {
    const sessionUser = stripPassword(updatedUser);
    setItem(STORAGE_KEYS.session, sessionUser);
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error('updateSessionUser error:', error);
  }
}
