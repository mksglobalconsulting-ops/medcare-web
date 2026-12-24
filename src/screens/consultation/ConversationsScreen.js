import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import Screen from '../../components/Screen';
import Avatar from '../../components/Avatar';
import Badge from '../../components/Badge';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { COLORS, RADIUS, SHADOW, STATUS_LABELS, MODE_LABELS } from '../../constants/theme';

export default function ConversationsScreen({ navigation }) {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [error, setError] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(() => {
    setError('');
    api.get('/appointments/mine')
      .then((res) => setAppointments(Array.isArray(res.data) ? res.data : []))
      .catch(() => setError('Impossible de charger vos conversations.'))
      .finally(() => setRefreshing(false));
  }, []);
  useFocusEffect(useCallback(() => { load(); }, [load]));

  const rows = appointments.filter((a) => a.status !== 'annule');
  return (
    <Screen error={error} refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }}>
      <View style={styles.heading}>
        <View><Text style={styles.eyebrow}>VOTRE SUIVI MÉDICAL</Text><Text style={styles.title}>Messages</Text><Text style={styles.subtitle}>Retrouvez vos échanges avec les professionnels de santé.</Text></View>
        <View style={styles.headingIcon}><Ionicons name="chatbubbles" size={22} color={COLORS.primary} /></View>
      </View>
      <View style={styles.secure}><Ionicons name="shield-checkmark" size={16} color={COLORS.success}/><Text style={styles.secureText}>Messagerie médicale sécurisée</Text></View>
      {rows.length === 0 ? (
        <View style={styles.empty}>
          <View style={styles.emptyIcon}><Ionicons name="chatbubble-ellipses-outline" size={28} color={COLORS.primary}/></View>
          <Text style={styles.emptyTitle}>Aucune conversation</Text>
          <Text style={styles.emptyText}>Vos conversations apparaîtront ici après la prise d'un rendez-vous.</Text>
          <TouchableOpacity style={styles.cta} onPress={() => navigation.navigate('BookAppointment')}><Text style={styles.ctaText}>Prendre rendez-vous</Text><Ionicons name="arrow-forward" size={16} color="#fff"/></TouchableOpacity>
        </View>
      ) : rows.map((a) => {
        const peer = user.role === 'patient' ? a.doctor_name : a.patient_name;
        const status = STATUS_LABELS[a.status] || STATUS_LABELS.en_attente;
        const mode = MODE_LABELS[a.mode] || MODE_LABELS.chat;
        return (
          <TouchableOpacity key={a.id} activeOpacity={0.82} style={styles.conversation} onPress={() => navigation.navigate('Chat', { appointment: a })}>
            <Avatar name={peer || 'MedCare'} size={52} tone="dark" />
            <View style={styles.copy}>
              <View style={styles.nameRow}><Text style={styles.name} numberOfLines={1}>{peer || 'Votre interlocuteur médical'}</Text><Text style={styles.date}>{a.appointment_date || ''}</Text></View>
              <Text style={styles.preview} numberOfLines={1}>{a.reason || 'Conversation liée à votre consultation'}</Text>
              <View style={styles.metaRow}><Badge label={status.label} color={status.color} bg={status.bg}/><Text style={styles.mode}><Ionicons name={mode.icon} size={11} color={COLORS.textLight}/> {mode.label}</Text></View>
            </View>
            <Ionicons name="chevron-forward" size={18} color={COLORS.placeholder}/>
          </TouchableOpacity>
        );
      })}
    </Screen>
  );
}

const styles = StyleSheet.create({
  heading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 },
  eyebrow: { color: COLORS.primary, fontSize: 9, fontWeight: '900', letterSpacing: 1.35, marginBottom: 6 },
  title: { color: COLORS.navy, fontSize: 28, fontWeight: '900', letterSpacing: -0.7 },
  subtitle: { color: COLORS.textLight, fontSize: 12, lineHeight: 18, marginTop: 5, maxWidth: 270 },
  headingIcon: { width: 48, height: 48, borderRadius: 17, backgroundColor: COLORS.primarySoft, alignItems: 'center', justifyContent: 'center' },
  secure: { flexDirection: 'row', alignItems: 'center', gap: 7, backgroundColor: '#E9F7F2', borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10, marginBottom: 16 },
  secureText: { color: COLORS.success, fontSize: 11, fontWeight: '700' },
  conversation: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 19, padding: 13, marginBottom: 11, borderWidth: 1, borderColor: '#EAF0F7', ...SHADOW.card },
  copy: { flex: 1, marginLeft: 12, marginRight: 8 }, nameRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 6 },
  name: { color: COLORS.text, fontSize: 13, fontWeight: '800', flex: 1 }, date: { color: COLORS.placeholder, fontSize: 9 },
  preview: { color: COLORS.textLight, fontSize: 11, marginTop: 5 }, metaRow: { flexDirection: 'row', alignItems: 'center', gap: 9, marginTop: 8 }, mode: { color: COLORS.textLight, fontSize: 10 },
  empty: { backgroundColor: '#fff', borderRadius: 22, padding: 24, alignItems: 'center', borderWidth: 1, borderColor: COLORS.border, marginTop: 20 },
  emptyIcon: { width: 60, height: 60, borderRadius: 20, backgroundColor: COLORS.primarySoft, alignItems: 'center', justifyContent: 'center', marginBottom: 13 },
  emptyTitle: { color: COLORS.text, fontSize: 16, fontWeight: '800' }, emptyText: { color: COLORS.textLight, fontSize: 12, lineHeight: 18, textAlign: 'center', marginTop: 7, maxWidth: 250 },
  cta: { flexDirection: 'row', alignItems: 'center', gap: 9, backgroundColor: COLORS.primary, borderRadius: 13, paddingHorizontal: 16, paddingVertical: 12, marginTop: 17 }, ctaText: { color: '#fff', fontSize: 12, fontWeight: '800' },
});
