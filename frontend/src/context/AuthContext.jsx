import { createContext, useContext, useState, useEffect } from 'react';
import { authApi } from '../services/api';
import { decodeToken, isTokenExpired, getNormalizedRole } from '../utils/jwt';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => localStorage.getItem('token') || null);
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('user');
    return savedUser ? JSON.parse(savedUser) : null;
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Validate saved token on initial load
    if (token) {
      if (isTokenExpired(token)) {
        logout();
      } else if (!user) {
        const decoded = decodeToken(token);
        if (decoded) {
          const userObj = {
            email: decoded.sub || 'User',
            role: decoded.role || 'CASHIER',
          };
          setUser(userObj);
          localStorage.setItem('user', JSON.stringify(userObj));
        }
      }
    }
    setIsLoading(false);
  }, []);

  const login = async (email, password) => {
    try {
      const response = await authApi.login({ email, password });
      const { token: jwtToken } = response.data;

      if (!jwtToken) {
        throw new Error('No token returned from server');
      }

      const decoded = decodeToken(jwtToken);
      const userObj = {
        email: decoded?.sub || email,
        role: decoded?.role || 'CASHIER',
      };

      localStorage.setItem('token', jwtToken);
      localStorage.setItem('user', JSON.stringify(userObj));

      setToken(jwtToken);
      setUser(userObj);

      return { success: true, user: userObj };
    } catch (error) {
      const message =
        error.response?.data?.message ||
        error.response?.data?.error ||
        (error.response?.data?.fieldErrors
          ? Object.values(error.response.data.fieldErrors).join(', ')
          : null) ||
        error.message ||
        'Login failed. Please check credentials.';
      return { success: false, error: message };
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken(null);
    setUser(null);
  };

  const normalizedRole = getNormalizedRole(user?.role);
  const isAdmin = normalizedRole === 'ADMIN';
  const isCashier = normalizedRole === 'CASHIER';
  const isAuthenticated = Boolean(token && !isTokenExpired(token));

  return (
    <AuthContext.Provider
      value={{
        token,
        user,
        role: normalizedRole,
        isAuthenticated,
        isAdmin,
        isCashier,
        isLoading,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
