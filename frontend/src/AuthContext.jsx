import React, { createContext, useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import API from './api'; // use shared axios instance

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [authReady, setAuthReady] = useState(false); // initial load finished
  const tokenKey = 'token';

  const fetchProfile = useCallback(async () => {
    try {
      const res = await API.get('/api/users/profile');
      setUser(res.data);
      return res.data;
    } catch (err) {
      // if unauthorized, clear token
      if (err?.response?.status === 401 || err?.response?.status === 403) {
        localStorage.removeItem(tokenKey);
        delete API.defaults.headers.common['Authorization'];
        setUser(null);
      }
      throw err;
    }
  }, []);

  useEffect(() => {
    let mounted = true;
    const init = async () => {
      const token = localStorage.getItem(tokenKey);
      if (token) {
        API.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        try {
          if (!mounted) return;
          await fetchProfile();
        } catch (err) {
          // ignore - fetchProfile handles cleanup on 401
          console.error('Profile fetch on init failed', err);
        }
      }
      if (mounted) setAuthReady(true);
    };
    init();
    return () => {
      mounted = false;
    };
  }, [fetchProfile]);

  const login = async (email, password) => {
    const res = await API.post('/api/auth/login', { email, password });
    const tok = res.data?.token;
    if (!tok) throw new Error('No token returned from login');
    localStorage.setItem(tokenKey, tok);
    API.defaults.headers.common['Authorization'] = `Bearer ${tok}`;
    const profile = await fetchProfile();
    return profile;
  };

  const register = async (payloadOrEmail, maybePassword) => {
    // allow register({ name, email, password }) or register(email, password)
    const payload =
      typeof payloadOrEmail === 'object'
        ? payloadOrEmail
        : { email: payloadOrEmail, password: maybePassword };
    const res = await API.post('/api/auth/register', payload);
    return res.data;
  };

  const logout = () => {
    localStorage.removeItem(tokenKey);
    delete API.defaults.headers.common['Authorization'];
    setUser(null);
  };

  const refreshUser = async () => {
    try {
      return await fetchProfile();
    } catch (err) {
      return null;
    }
  };

  const isAuthenticated = !!user;

  return (
    <AuthContext.Provider value={{ user, login, register, logout, refreshUser, isAuthenticated, authReady }}>
      {children}
    </AuthContext.Provider>
  );
};