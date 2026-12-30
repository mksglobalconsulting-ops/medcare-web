import React, { useCallback } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import Screen from '../../components/Screen';
import ScreenHeader from '../../components/ScreenHeader';
import EmptyState from '../../components/EmptyState';
import Button from '../../components/Button';
import { useNotifications } from '../../context/NotificationsContext';
import { timeAgo } from '../../utils/time';
import { COLORS, RADIUS } from '../../constants/theme';

// Icône et couleur de chaque type de notification (le type est fixé par le serveur)
const KIND = {
  appointment_new: { icon: 'calendar', tone: 'primary' },
  appointment_confirmed: { icon: 'checkmark-circle', tone: 'success' },
  appointment_pending: { icon: 'time', tone: 'warning' },
  appointment_cancelled: { icon: 'close-circle', tone: 'danger' },
  appointment_done: { icon: 'checkmark-done', tone: 'success' },
  reminder: { icon: 'alarm', tone: 'warning' },
  message: { icon: 'chatbubble-ellipses', tone: 'primary' },
  prescription: { icon: 'medkit', tone: 'primary' },
  record: { icon: 'document-text', tone: 'primary' },
  invoice_new: { icon: 'receipt', tone: 'primary' },
  invoice_paid: { icon: 'cash', tone: 'success' },
  doctor_pending: { icon: 'person-add', tone: 'warning' },
  doctor_verified: { icon: 'shield-checkmark', tone: 'success' },
  doctor_unverified: { icon: 'shield-outline', tone: 'danger' },
  doctor_rejected: { icon: 'close-circle', tone: 'danger' },
};
const TONES = {
  primary: { fg: COLORS.primary, bg: COLORS.primarySoft },
  success: { fg: COLORS.success, bg: COLORS.successBg },
  warning: { fg: COLORS.warning, bg: COLORS.warningBg },
  danger: { fg: COLORS.danger, bg: COLORS.dangerBg },
};

export default function NotificationsScreen({ navigation }) {
  const { items, unread, loading, refresh, markRead, markAllRead } = useNotifications();

  useFocusEffect(useCallback(() => { refresh(); }, [refresh]));

  function open(n) {
    if (!n.read) markRead(n.id);
    // Dossiers de vérification : ouverture directe de l'écran concerné
    if (n.type === 'doctor_pending' && n.data?.doctorId) return navigation.navigate('DoctorReview', { doctorId: n.data.doctorId });
    if (n.type === 'doctor_rejected' || n.type === 'doctor_unverified') return navigation.navigate('DoctorVerification');
    const screen = n.data?.screen;
    if (screen) navigation.navigate('Main', { screen });
  }

  return (
    <Screen refreshing={loading} onRefresh={refresh}>
      <ScreenHeader
        title="Notifications"
        subtitle={unread > 0 ? `${unread} non lue${unread > 1 ? 's' : ''}` : 'Vous êtes à jour'}
        right={unread > 0 ? <Button title="Tout lire" variant="soft" small onPress={markAllRead} /> : null}
      />

      {items.length === 0 ? (
        <EmptyState icon="notifications-outline" text="Aucune notification pour le moment. Les rendez-vous, messages et ordonnances apparaîtront ici." />
      ) : (
        items.map((n) => {
          const kind = KIND[n.type] || { icon: 'notifications', tone: 'primary' };
          const tone = TONES[kind.tone];
          return (
            <TouchableOpacity key={n.id} activeOpacity={0.85} onPress={() => open(n)} style={[styles.row, !n.read && styles.unread]}>
              <View style={[styles.icon, { backgroundColor: tone.bg }]}>
                <Ionicons name={kind.icon} size={20} color={tone.fg} />
              </View>
              <View style={{ flex: 1 }}>
                <View style={styles.top}>
                  <Text style={[styles.title, !n.read && { fontWeight: '800' }]} numberOfLines={1}>{n.title}</Text>
                  <Text style={styles.time}>{timeAgo(n.created_at)}</Text>
                </View>
                {n.body ? <Text style={styles.body} numberOfLines={2}>{n.body}</Text> : null}
              </View>
              {!n.read ? <View style={styles.dot} /> : null}
            </TouchableOpacity>
          );
        })
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.card, borderRadius: RADIUS.lg,
    padding: 14, marginBottom: 10, borderWidth: 1, borderColor: COLORS.border,
  },
  unread: { backgroundColor: COLORS.primaryMist, borderColor: COLORS.primarySoft },
  icon: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  title: { flex: 1, fontSize: 15, fontWeight: '600', color: COLORS.text, marginRight: 8 },
  time: { fontSize: 11, color: COLORS.textLight },
  body: { fontSize: 13, color: COLORS.textLight, marginTop: 3, lineHeight: 18 },
  dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: COLORS.primary, marginLeft: 10 },
});
