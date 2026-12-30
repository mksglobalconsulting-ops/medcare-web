import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useNotifications } from '../context/NotificationsContext';
import { COLORS } from '../constants/theme';

/** Cloche + pastille rouge (nombre de notifications non lues). Appuyer ouvre l'écran Notifications. */
export default function NotificationBell() {
  const navigation = useNavigation();
  const { unread } = useNotifications();
  return (
    <TouchableOpacity
      onPress={() => navigation.navigate('Notifications')}
      activeOpacity={0.8}
      hitSlop={8}
      accessibilityRole="button"
      accessibilityLabel={unread > 0 ? `Notifications, ${unread} non lues` : 'Notifications'}
      style={styles.btn}
    >
      <Ionicons name={unread > 0 ? 'notifications' : 'notifications-outline'} size={22} color={COLORS.primary} />
      {unread > 0 ? (
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{unread > 99 ? '99+' : unread}</Text>
        </View>
      ) : null}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  btn: { width: 42, height: 42, borderRadius: 21, backgroundColor: COLORS.primarySoft, alignItems: 'center', justifyContent: 'center' },
  badge: {
    position: 'absolute', top: -2, right: -2, minWidth: 18, height: 18, borderRadius: 9, paddingHorizontal: 4,
    backgroundColor: COLORS.danger, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: COLORS.bg,
  },
  badgeText: { color: '#fff', fontSize: 10, fontWeight: '800' },
});
