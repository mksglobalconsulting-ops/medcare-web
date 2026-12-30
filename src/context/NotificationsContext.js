import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { AppState } from 'react-native';
import api from '../services/api';

/**
 * NOTIFICATIONS DE L'APPLICATION (la cloche)
 * - Le nombre de non lues est interrogé toutes les 30 s (léger) et au retour dans l'application.
 * - La liste complète n'est chargée que lorsque l'écran Notifications est ouvert.
 * Limite : tant que l'application est fermée, rien n'est reçu. Les notifications « push » du téléphone
 * (application fermée) demandent un compte Expo/Firebase : voir le guide de modification.
 */
const POLL_MS = 30000;
const Ctx = createContext({ unread: 0, items: [], loading: false, refresh: async () => {}, markRead: async () => {}, markAllRead: async () => {} });

export function NotificationsProvider({ children }) {
  const [unread, setUnread] = useState(0);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);

  const pollCount = useCallback(async () => {
    try {
      const { data } = await api.get('/notifications/unread-count');
      setUnread(data.unread);
    } catch {
      /* hors ligne : on garde la valeur précédente */
    }
  }, []);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/notifications');
      setItems(data.items);
      setUnread(data.unread);
    } catch {
      /* conservé tel quel */
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    pollCount();
    const timer = setInterval(pollCount, POLL_MS);
    const sub = AppState.addEventListener('change', (state) => state === 'active' && pollCount());
    return () => {
      clearInterval(timer);
      sub.remove();
    };
  }, [pollCount]);

  const markRead = useCallback(async (id) => {
    setItems((list) => list.map((n) => (n.id === id ? { ...n, read: true } : n)));
    setUnread((u) => Math.max(0, u - 1));
    try {
      await api.put(`/notifications/${id}/read`);
    } catch {
      refresh();
    }
  }, [refresh]);

  const markAllRead = useCallback(async () => {
    setItems((list) => list.map((n) => ({ ...n, read: true })));
    setUnread(0);
    try {
      await api.put('/notifications/read-all');
    } catch {
      refresh();
    }
  }, [refresh]);

  return <Ctx.Provider value={{ unread, items, loading, refresh, markRead, markAllRead }}>{children}</Ctx.Provider>;
}

export const useNotifications = () => useContext(Ctx);
