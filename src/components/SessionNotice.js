import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { COLORS, RADIUS } from '../constants/theme';

/** Bandeau affiché après une déconnexion automatique (session expirée). Disparaît dès la reconnexion. */
export default function SessionNotice({ onLogin, style }) {
  const { sessionExpired, dismissSessionNotice } = useAuth();
  if (!sessionExpired) return null;
  return (
    <View style={[styles.box, style]} accessibilityRole="alert">
      <Ionicons name="time-outline" size={20} color={COLORS.warning} />
      <Text style={styles.text}>Votre session a expiré. Reconnectez-vous pour continuer.</Text>
      {onLogin ? (
        <TouchableOpacity onPress={() => { dismissSessionNotice(); onLogin(); }} hitSlop={8}>
          <Text style={styles.link}>Se connecter</Text>
        </TouchableOpacity>
      ) : (
        <TouchableOpacity onPress={dismissSessionNotice} hitSlop={8} accessibilityLabel="Fermer">
          <Ionicons name="close" size={18} color={COLORS.textLight} />
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.warningBg, borderRadius: RADIUS.md, padding: 12, marginBottom: 16 },
  text: { flex: 1, marginHorizontal: 10, fontSize: 13, color: COLORS.text, lineHeight: 18 },
  link: { fontSize: 13, fontWeight: '700', color: COLORS.primary },
});
