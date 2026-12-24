import React, { useCallback, useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated, Easing, AccessibilityInfo } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import Screen from '../../components/Screen';
import Card from '../../components/Card';
import Badge from '../../components/Badge';
import EmptyState from '../../components/EmptyState';
import NotificationBell from '../../components/NotificationBell';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { COLORS, FONT, RADIUS, SHADOW, STATUS_LABELS, MODE_LABELS } from '../../constants/theme';

function ServiceTile({ icon, title, onPress, color = COLORS.primary }) {
  return (
    <TouchableOpacity activeOpacity={0.8} onPress={onPress} style={styles.serviceTile}>
      <Ionicons name={icon} size={30} color={color} />
      <Text style={styles.serviceTitle}>{title}</Text>
    </TouchableOpacity>
  );
}

function FloatingRobot() {
  const y = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    let loop;
    AccessibilityInfo.isReduceMotionEnabled().then((reduce) => {
      if (reduce) return;
      const step = (toValue) => Animated.timing(y, { toValue, duration: 1400, easing: Easing.inOut(Easing.sin), useNativeDriver: true });
      loop = Animated.loop(Animated.sequence([step(-7), step(0)]));
      loop.start();
    });
    return () => loop && loop.stop();
  }, [y]);
  return (
    <Animated.View style={{ transform: [{ translateY: y }] }}>
      <MaterialCommunityIcons name="robot-happy" size={82} color="#fff" />
    </Animated.View>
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
        <TouchableOpacity accessibilityLabel="Ouvrir le profil" onPress={() => navigation.navigate('Profile')}>
          <Ionicons name="menu" size={28} color={COLORS.navy} />
        </TouchableOpacity>
        <View style={styles.topRight}>
          <NotificationBell />
          <TouchableOpacity style={styles.avatar} onPress={() => navigation.navigate('Profile')}>
            <Text style={styles.avatarText}>{firstName.charAt(0).toUpperCase()}</Text>
          </TouchableOpacity>
        </View>
      </View>
      <Text style={styles.greeting}>Bonjour {firstName} 👋</Text>
      <Text style={styles.subGreeting}>Prenez soin de vous !</Text>

      <TouchableOpacity activeOpacity={0.9} onPress={() => navigation.navigate('Triage')} style={styles.heroShadow}>
        <LinearGradient colors={['#0B57D0', '#3D9BFF']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.hero}>
          <View style={styles.heroCopy}>
            <Text style={styles.heroTitle}>Assistant IA MedCare</Text>
            <Text style={styles.heroText}>Décrivez vos symptômes pour une recommandation personnalisée</Text>
          </View>
          <FloatingRobot />
        </LinearGradient>
      </TouchableOpacity>

      <Text style={[FONT.h2, styles.servicesTitle]}>Nos services</Text>
      <View style={styles.serviceGrid}>
        <ServiceTile icon="medical" title="Consulter un médecin" onPress={() => navigation.navigate('DoctorSearch')} />
        <ServiceTile icon="chatbubble-ellipses" title="Chat médical" color="#1E88FF" onPress={() => navigation.navigate('ChatTab')} />
        <ServiceTile icon="videocam" title="Appel vidéo" color="#1E88FF" onPress={() => navigation.navigate('ChatTab')} />
        <ServiceTile icon="folder" title="Mon dossier médical" color="#F5B21E" onPress={() => navigation.navigate('PatientMedicalRecords')} />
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
  topbar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  topRight: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatar: { width: 42, height: 42, borderRadius: 21, backgroundColor: COLORS.primarySoft, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: '#fff' },
  avatarText: { color: COLORS.primary, fontWeight: '800', fontSize: 17 },
  greeting: { ...FONT.title, fontSize: 24, color: COLORS.navy },
  subGreeting: { color: COLORS.navy, fontSize: 14, marginTop: 2, marginBottom: 16 },
  heroShadow: { ...SHADOW.raised, borderRadius: RADIUS.lg, marginBottom: 22 },
  hero: { borderRadius: RADIUS.lg, padding: 18, minHeight: 132, flexDirection: 'row', alignItems: 'center' },
  heroCopy: { flex: 1, paddingRight: 8 },
  heroTitle: { color: '#fff', fontSize: 16, fontWeight: '800', marginBottom: 8 },
  heroText: { color: '#fff', fontSize: 13, lineHeight: 19 },
  servicesTitle: { marginBottom: 12 },
  sectionHeading: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 13 },
  sectionHint: { color: COLORS.textLight, fontSize: 11 },
  link: { color: COLORS.primary, fontSize: 12, fontWeight: '800' },
  serviceGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginBottom: 14 },
  serviceTile: { width: '48.2%', minHeight: 94, alignItems: 'center', justifyContent: 'center', padding: 10, marginBottom: 12, borderRadius: RADIUS.md, backgroundColor: '#EDF5FF', borderWidth: 1, borderColor: COLORS.border },
  serviceTitle: { color: COLORS.navy, fontSize: 12, fontWeight: '800', textAlign: 'center', marginTop: 8 },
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
