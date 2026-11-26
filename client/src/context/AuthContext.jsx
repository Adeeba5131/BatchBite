import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../api/axiosInstance';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => localStorage.getItem('batchbite_token') || null);
  const [user, setUser] = useState(() => {
    try {
      const u = localStorage.getItem('batchbite_user');
      return u ? JSON.parse(u) : null;
    } catch {
      return null;
    }
  });
  const [business, setBusiness] = useState(() => {
    try {
      const b = localStorage.getItem('batchbite_business');
      return b ? JSON.parse(b) : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchMe = async () => {
      if (!token) return;
      try {
        const res = await api.get('/api/auth/me');
        if (res.data.success) {
          setUser(res.data.user);
          setBusiness(res.data.business);
          localStorage.setItem('batchbite_user', JSON.stringify(res.data.user));
          if (res.data.business) {
            localStorage.setItem('batchbite_business', JSON.stringify(res.data.business));
          }
        }
      } catch (err) {
        // If restoring session fails, don't abruptly wipe if offline
        console.warn('Could not refresh session from server:', err.message);
      }
    };

    fetchMe();
  }, [token]);

  const login = async (email, password) => {
    const res = await api.post('/api/auth/login', { email, password });
    if (res.data.success) {
      localStorage.setItem('batchbite_token', res.data.token);
      localStorage.setItem('batchbite_user', JSON.stringify(res.data.user));
      if (res.data.business) {
        localStorage.setItem('batchbite_business', JSON.stringify(res.data.business));
      }
      setToken(res.data.token);
      setUser(res.data.user);
      setBusiness(res.data.business);
      return res.data;
    }
    throw new Error(res.data?.message || 'Login failed');
  };

  const register = async (formData) => {
    const res = await api.post('/api/auth/register', formData);
    if (res.data.success) {
      localStorage.setItem('batchbite_token', res.data.token);
      localStorage.setItem('batchbite_user', JSON.stringify(res.data.user));
      if (res.data.business) {
        localStorage.setItem('batchbite_business', JSON.stringify(res.data.business));
      }
      setToken(res.data.token);
      setUser(res.data.user);
      setBusiness(res.data.business);
      return res.data;
    }
    throw new Error(res.data?.message || 'Registration failed');
  };

  const logout = () => {
    localStorage.removeItem('batchbite_token');
    localStorage.removeItem('batchbite_user');
    localStorage.removeItem('batchbite_business');
    localStorage.removeItem('batchbite_cart');
    setToken(null);
    setUser(null);
    setBusiness(null);
  };

  const updateUser = (updatedUser) => {
    setUser((prev) => {
      const merged = { ...prev, ...updatedUser };
      localStorage.setItem('batchbite_user', JSON.stringify(merged));
      return merged;
    });
  };

  const updateBusiness = (updatedBiz) => {
    setBusiness((prev) => {
      const merged = { ...prev, ...updatedBiz };
      localStorage.setItem('batchbite_business', JSON.stringify(merged));
      return merged;
    });
  };

  const isOwner = user?.role === 'owner' || user?.role === 'admin';
  const isCustomer = user?.role === 'customer';

  return (
    <AuthContext.Provider
      value={{
        user,
        business,
        token,
        loading,
        isAuthenticated: !!user,
        isOwner,
        isCustomer,
        login,
        register,
        logout,
        updateUser,
        updateBusiness,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
