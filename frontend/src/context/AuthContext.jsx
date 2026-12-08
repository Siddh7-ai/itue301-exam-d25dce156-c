import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

/**
 * Provides authentication state (user, token, role) and actions (login, logout)
 * to the MediSlot application.
 */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [role, setRole] = useState(null);

  const login = (userData, authToken, userRole) => {
    if (
      userData &&
      typeof userData === 'object' &&
      authToken === undefined &&
      'token' in userData
    ) {
      const resolvedUser = userData.user ?? null;
      setUser(resolvedUser);
      setToken(userData.token ?? null);
      setRole(userData.role ?? resolvedUser?.role ?? null);
      return;
    }

    setUser(userData ?? null);
    setToken(authToken ?? null);
    setRole(userRole ?? userData?.role ?? null);
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    setRole(null);
  };

  const value = {
    user,
    token,
    role,
    login,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

/**
 * Hook to access the MediSlot authentication context.
 */
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

export default AuthContext;
