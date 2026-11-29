import { useContext } from 'react';

import { AuthContext, type AuthContextValue } from './AuthContext';

/**
 * Hook para acceder al estado básico de sesión y token desde cualquier módulo.
 */
export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe utilizarse dentro de AuthProvider.');
  }
  return context;
}
