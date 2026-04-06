/**
 * Custom Hook: useAuth
 * Provides easy access to auth context
 * Follows Single Responsibility principle
 */

import { useContext } from 'react';
import { AuthContext } from '../contexts/AuthContext';

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }

  return context;
};
