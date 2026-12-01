import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);
const USER_CACHE_KEY = 'placement_os_user';

const getCachedUser = () => {
  try {
    const raw = sessionStorage.getItem(USER_CACHE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

const setCachedUser = (userData) => {
  try {
    if (userData) {
      sessionStorage.setItem(USER_CACHE_KEY, JSON.stringify(userData));
    } else {
      sessionStorage.removeItem(USER_CACHE_KEY);
    }
  } catch {
    // Ignore storage errors
  }
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => getCachedUser());
  const [loading, setLoading] = useState(() => !getCachedUser());
  const [authError, setAuthError] = useState(null);

  // Check existing session on load
  useEffect(() => {
    let isMounted = true;
    const fetchCurrentUser = async () => {
      try {
        const response = await api.get('/auth/me');
        if (isMounted && response.data?.user) {
          setUser(response.data.user);
          setCachedUser(response.data.user);
        }
      } catch (err) {
        // Not authenticated or session expired
        if (isMounted) {
          setUser(null);
          setCachedUser(null);
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchCurrentUser();
    return () => {
      isMounted = false;
    };
  }, []);

  const login = async (email, password) => {
    setAuthError(null);
    try {
      const response = await api.post('/auth/login', { email, password });
      setUser(response.data.user);
      setCachedUser(response.data.user);
      return { success: true, user: response.data.user };
    } catch (err) {
      const errorMsg = err.response?.data?.message || err.message || 'Login failed';
      setAuthError(errorMsg);
      return { success: false, message: errorMsg };
    }
  };

  const register = async (name, email, password, confirmPassword) => {
    setAuthError(null);
    try {
      const response = await api.post('/auth/register', {
        name,
        email,
        password,
        confirmPassword
      });
      setUser(response.data.user);
      setCachedUser(response.data.user);
      return { success: true, user: response.data.user };
    } catch (err) {
      const errorMsg = err.response?.data?.message || err.message || 'Registration failed';
      setAuthError(errorMsg);
      return { success: false, message: errorMsg };
    }
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } catch (err) {
      console.error('Logout error:', err);
    } finally {
      setUser(null);
      setCachedUser(null);
    }
  };

  const changePassword = async (currentPassword, newPassword) => {
    try {
      const response = await api.put('/auth/change-password', {
        currentPassword,
        newPassword
      });
      return { success: true, message: response.data.message };
    } catch (err) {
      const errorMsg = err.response?.data?.message || err.message || 'Failed to change password';
      return { success: false, message: errorMsg };
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        authError,
        setAuthError,
        login,
        register,
        logout,
        changePassword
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
