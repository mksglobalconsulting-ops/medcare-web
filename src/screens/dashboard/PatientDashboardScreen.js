import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import Screen from '../../components/Screen';
import Card from '../../components/Card';
import Badge from '../../components/Badge';
import EmptyState from '../../components/EmptyState';
import NotificationBell from '../../components/NotificationBell';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { COLORS, FONT, RADIUS, SHADOW, STATUS_LABELS, MODE_LABELS } from '../../constants/theme';

function ServiceTile({ icon, title, subtitle, onPress, tint = COLORS.primarySoft }) {
  return (
    <TouchableOpacity activeOpacity={0.82} onPress={onPress} style={styles.serviceTile}>
      <View style={[styles.serviceIcon, { backgroundColor: tint }]}>
        <Ionicons name={icon} size={21} color={COLORS.primary} />
      </View>
      <Text style={styles.serviceTitle}>{title}</Text>
      <Text style={styles.serviceSubtitle}>{subtitle}</Text>
    </TouchableOpacity>
  );
}

export default function PatientDashboardScreen({ navigation }) {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [error, setError] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(() => {
    setError('');
    api.get('/appointments/mine')
      .then((res) => setAppointments(Array.isArray(res.data) ? res.data : []))
      .catch(() => setError('Impossible de charger vos rendez-vous.'))
      .finally(() => setRefreshing(false));
  }, []);
  useFocusEffect(useCallback(() => { load(); }, [load]));

  const upcoming = appointments.filter((a) => a.status !== 'annule' && a.status !== 'termine');
  const next = upcoming[0];
  const firstName = (user.name || '').trim().split(' ')[0] || 'Bienvenue';

  return (
    <Screen error={error} refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }}>
      <View style={styles.topbar}>
        <View>
          <Text style={styles.eyebrow}>VOTRE ESPACE SANTÉ</Text>
          <Text style={styles.greeting}>Bonjour, {firstName} 👋</Text>
          <Text style={styles.subGreeting}>Prenez soin de vous aujourd'hui.</Text>
        </View>
        <View style={styles.bell}><NotificationBell /></View>
      </View>

      <TouchableOpacity activeOpacity={0.92} onPress={() => navigation.navigate('Triage')} style={styles.heroShadow}>
        <LinearGradient colors={['#1769D2', '#0B438F']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.hero}>
          <View style={styles.heroCopy}>
            <View style={styles.aiPill}><Ionicons name="sparkles" size={12} color="#DDF2FF" /><Text style={styles.aiPillText}>ASSISTANT MEDCARE IA</Text></View>
            <Text style={styles.heroTitle}>Comment vous sentez-vous ?</Text>
            <Text style={styles.heroText}>Décrivez vos symptômes et obtenez une orientation médicale adaptée.</Text>
            <View style={styles.heroAction}><Text style={styles.heroActionText}>Commencer l'analyse</Text><Ionicons name="arrow-forward" size={16} color={COLORS.primaryDark} /></View>
          </View>
          <View style={styles.heroOrb}><Ionicons name="medical" size={35} color="#FFFFFF" /></View>
          <View style={styles.heroDecor} />
        </LinearGradient>
      </TouchableOpacity>

      <View style={styles.sectionHeading}>
        <Text style={FONT.h2}>Vos services</Text>
        <Text style={styles.sectionHint}>Accès rapide</Text>
      </View>
      <View style={styles.serviceGrid}>
        <ServiceTile icon="search-outline" title="Médecins" subtitle="Trouver un spécialiste" onPress={() => navigation.navigate('BookAppointment')} />
        <ServiceTile icon="calendar-outline" title="Rendez-vous" subtitle="Planifier une visite" onPress={() => navigation.navigate('BookAppointment')} tint="#E7F7F5" />
        <ServiceTile icon="chatbubble-ellipses-outline" title="Messagerie" subtitle="Échanger avec un médecin" onPress={() => navigation.navigate('AppointmentsTab')} tint="#F0ECFF" />
        <ServiceTile icon="document-text-outline" title="Mon dossier" subtitle="Suivre ma santé" onPress={() => navigation.navigate('MedicalRecords')} tint="#FFF3E5" />
      </View>

      <View style={styles.sectionHeading}>
        <Text style={FONT.h2}>Prochain rendez-vous</Text>
        <TouchableOpacity onPress={() => navigation.navigate('AppointmentsTab')}><Text style={styles.link}>Tout voir</Text></TouchableOpacity>
      </View>
      {next ? (
        <Card style={styles.appointmentCard}>
          <View style={styles.appointmentTop}>
            <View style={styles.calendarIcon}><Ionicons name="calendar" size={19} color={COLORS.primary} /></View>
            <Badge label={(STATUS_LABELS[next.status] || STATUS_LABELS.en_attente).label} color={(STATUS_LABELS[next.status] || STATUS_LABELS.en_attente).color} bg={(STATUS_LABELS[next.status] || STATUS_LABELS.en_attente).bg} />
          </View>
          <Text style={styles.appointmentDate}>{next.appointment_date} · {next.appointment_time}</Text>
          <Text style={styles.doctorName}>{next.doctor_name || 'Votre médecin'}</Text>
          <Text style={styles.appointmentMeta}>{next.specialization || 'Consultation médicale'} · {(MODE_LABELS[next.mode] || MODE_LABELS.video).label}</Text>
          <View style={styles.cardDivider} />
          <TouchableOpacity style={styles.detailsAction} onPress={() => navigation.navigate('AppointmentsTab')}>
            <Text style={styles.link}>Voir les détails</Text><Ionicons name="chevron-forward" size={16} color={COLORS.primary} />
          </TouchableOpacity>
        </Card>
      ) : (
        <Card style={styles.emptyAppointment}>
          <View style={styles.emptyIcon}><Ionicons name="calendar-outline" size={24} color={COLORS.primary} /></View>
          <Text style={styles.emptyTitle}>Aucun rendez-vous à venir</Text>
          <Text style={styles.emptyText}>Prenez rendez-vous avec un professionnel de santé quand vous en avez besoin.</Text>
          <TouchableOpacity onPress={() => navigation.navigate('BookAppointment')} style={styles.bookButton}><Text style={styles.bookButtonText}>Prendre rendez-vous</Text><Ionicons name="arrow-forward" size={16} color="#fff" /></TouchableOpacity>
        </Card>
      )}
      <View style={styles.trustRow}><Ionicons name="shield-checkmark-outline" size={16} color={COLORS.success} /><Text style={styles.trustText}>Vos échanges médicaux restent confidentiels.</Text></View>
    </Screen>
  );
}
const styles = StyleSheet.create({
  topbar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 22 },
  eyebrow: { color: COLORS.primary, fontSize: 10, fontWeight: '800', letterSpacing: 1.15, marginBottom: 5 },
  greeting: { ...FONT.title, fontSize: 25 },
  subGreeting: { color: COLORS.textLight, fontSize: 13, marginTop: 4 },
  bell: { width: 44, height: 44, borderRadius: 15, backgroundColor: '#fff', borderWidth: 1, borderColor: COLORS.border, alignItems: 'center', justifyContent: 'center' },
  heroShadow: { ...SHADOW.raised, borderRadius: RADIUS.xl, marginBottom: 27 },
  hero: { borderRadius: RADIUS.xl, padding: 20, minHeight: 190, overflow: 'hidden', flexDirection: 'row', alignItems: 'center' },
  heroCopy: { flex: 1, zIndex: 2 },
  aiPill: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.16)', paddingHorizontal: 9, paddingVertical: 5, borderRadius: 20, marginBottom: 12 },
  aiPillText: { color: '#EAF5FF', fontSize: 9, fontWeight: '800', letterSpacing: 0.7, marginLeft: 5 },
  heroTitle: { color: '#fff', fontSize: 20, lineHeight: 25, fontWeight: '800', maxWidth: 230 },
  heroText: { color: 'rgba(255,255,255,0.82)', fontSize: 12, lineHeight: 18, marginTop: 7, maxWidth: 235 },
  heroAction: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', backgroundColor: '#fff', borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10, marginTop: 14 },
  heroActionText: { color: COLORS.primaryDark, fontWeight: '800', fontSize: 11, marginRight: 8 },
  heroOrb: { width: 62, height: 62, borderRadius: 22, backgroundColor: 'rgba(255,255,255,0.17)', alignItems: 'center', justifyContent: 'center', marginLeft: 5 },
  heroDecor: { position: 'absolute', width: 180, height: 180, borderRadius: 90, borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)', right: -70, bottom: -105 },
  sectionHeading: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 13 },
  sectionHint: { color: COLORS.textLight, fontSize: 11 },
  link: { color: COLORS.primary, fontSize: 12, fontWeight: '800' },
  serviceGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginBottom: 26 },
  serviceTile: { width: '48.2%', backgroundColor: '#fff', borderRadius: 18, borderWidth: 1, borderColor: COLORS.border, padding: 14, marginBottom: 10, minHeight: 130 },
  serviceIcon: { width: 39, height: 39, borderRadius: 13, alignItems: 'center', justifyContent: 'center', marginBottom: 11 },
  serviceTitle: { color: COLORS.text, fontSize: 13, fontWeight: '800' },
  serviceSubtitle: { color: COLORS.textLight, fontSize: 10, marginTop: 4, lineHeight: 14 },
  appointmentCard: { padding: 17 },
  appointmentTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  calendarIcon: { width: 39, height: 39, borderRadius: 13, backgroundColor: COLORS.primarySoft, alignItems: 'center', justifyContent: 'center' },
  appointmentDate: { color: COLORS.primary, fontSize: 12, fontWeight: '800', marginTop: 14 },
  doctorName: { color: COLORS.text, fontSize: 17, fontWeight: '800', marginTop: 5 },
  appointmentMeta: { color: COLORS.textLight, fontSize: 12, marginTop: 4 },
  cardDivider: { height: 1, backgroundColor: COLORS.border, marginVertical: 14 },
  detailsAction: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  emptyAppointment: { alignItems: 'center', paddingVertical: 23 },
  emptyIcon: { width: 52, height: 52, borderRadius: 18, backgroundColor: COLORS.primarySoft, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  emptyTitle: { color: COLORS.text, fontSize: 15, fontWeight: '800' },
  emptyText: { color: COLORS.textLight, fontSize: 12, lineHeight: 18, textAlign: 'center', marginTop: 6, maxWidth: 270 },
  bookButton: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.primary, borderRadius: 12, paddingHorizontal: 15, paddingVertical: 11, marginTop: 15 },
  bookButtonText: { color: '#fff', fontSize: 12, fontWeight: '800', marginRight: 8 },
  trustRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginTop: 8, marginBottom: 6 },
  trustText: { color: COLORS.textLight, fontSize: 10, marginLeft: 6 },
});
