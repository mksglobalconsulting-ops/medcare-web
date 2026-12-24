import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import api, { setUnauthorizedHandler } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sessionExpired, setSessionExpired] = useState(false);
  const userRef = useRef(null);
  userRef.current = user;

  useEffect(() => {
    (async () => {
      try {
        const storedUser = await AsyncStorage.getItem('user');
        const token = await AsyncStorage.getItem('token');
        if (storedUser && token) {
          setUser(JSON.parse(storedUser));
        }
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  // Déconnexion automatique si le serveur répond 401 (token expiré)
  useEffect(() => {
    // Un 401 pendant une tentative de connexion (mauvais mot de passe) n'est PAS une session expirée
    setUnauthorizedHandler(() => { if (userRef.current) logout(true); });
    return () => setUnauthorizedHandler(null);
  });

  async function login(email, password) {
    const { data } = await api.post('/auth/login', { email, password });
    await AsyncStorage.setItem('token', data.token);
    await AsyncStorage.setItem('user', JSON.stringify(data.user));
    setSessionExpired(false);
    setUser(data.user);
    return data.user;
  }

  async function register(payload) {
    const { data } = await api.post('/auth/register', payload);
    await AsyncStorage.setItem('token', data.token);
    await AsyncStorage.setItem('user', JSON.stringify(data.user));
    setSessionExpired(false);
    setUser(data.user);
    return data.user;
  }

  async function logout(expired = false) {
    await AsyncStorage.removeItem('token');
    await AsyncStorage.removeItem('user');
    setSessionExpired(expired === true); // `expired` vaut true seulement pour une déconnexion automatique
    setUser(null);
  }

  const dismissSessionNotice = () => setSessionExpired(false);

  return (
    <AuthContext.Provider value={{ user, loading, sessionExpired, dismissSessionNotice, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
