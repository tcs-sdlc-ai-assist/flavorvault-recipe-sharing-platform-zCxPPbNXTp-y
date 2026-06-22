import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import PropTypes from 'prop-types';
import { initSeedData } from '../data/seed.js';
import {
  login as smLogin,
  logout as smLogout,
  getSession,
  updateSessionUser,
} from '../data/SessionManager.js';
import { createUser, updateUser } from '../data/UserRepository.js';

/**
 * AuthContext — provides authentication state and actions to the component tree.
 */
export const AuthContext = createContext(null);

/**
 * AuthProvider — initialises seed data, loads session, and exposes auth helpers.
 */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  /* ---- bootstrap ---- */
  useEffect(() => {
    try {
      initSeedData();
      const session = getSession();
      if (session) {
        setUser(session);
      }
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error('AuthProvider init error:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  /* ---- login ---- */
  const login = useCallback(async (username, password) => {
    const result = smLogin(username, password);
    if (result.status === 'success') {
      setUser(result.user);
    }
    return result;
  }, []);

  /* ---- logout ---- */
  const logout = useCallback(() => {
    smLogout();
    setUser(null);
  }, []);

  /* ---- register ---- */
  const register = useCallback((userData) => {
    const result = createUser(userData);
    return result;
  }, []);

  /* ---- updateProfile ---- */
  const updateProfile = useCallback(
    (updates) => {
      if (!user) {
        return { status: 'error', message: 'No user logged in.' };
      }
      const result = updateUser(user.id, updates);
      if (result.status === 'success') {
        updateSessionUser(result.user);
        const { password, ...sessionUser } = result.user;
        setUser(sessionUser);
      }
      return result;
    },
    [user],
  );

  const value = {
    user,
    loading,
    login,
    logout,
    register,
    isAuthenticated: user !== null,
    isAdmin: user?.role === 'admin',
    updateProfile,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

AuthProvider.propTypes = {
  children: PropTypes.node.isRequired,
};

/**
 * useAuth — convenience hook for consuming AuthContext.
 * @returns {{ user: object|null, loading: boolean, login: Function, logout: Function, register: Function, isAuthenticated: boolean, isAdmin: boolean, updateProfile: Function }}
 */
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
