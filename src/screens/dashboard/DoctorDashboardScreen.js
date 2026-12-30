import React, { useCallback, useRef, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import Screen from '../../components/Screen';
import Card from '../../components/Card';
import Badge from '../../components/Badge';
import EmptyState from '../../components/EmptyState';
import Button from '../../components/Button';
import { getMyVerification } from '../../services/verificationService';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { COLORS, FONT, STATUS_LABELS, MODE_LABELS, TONES, RADIUS } from '../../constants/theme';

const VERIF_BANNER = {
  incomplete: { tone: 'warning', title: 'Finalisez votre profil professionnel', text: 'Transmettez vos justificatifs pour rendre votre profil visible aux patients.', cta: 'Compléter mon dossier' },
  pending: { tone: 'warning', title: 'Vérification en cours', text: 'Votre dossier est examiné par notre équipe. Vous serez informé de la décision.', cta: 'Consulter mon dossier' },
  rejected: { tone: 'danger', title: 'Des corrections sont nécessaires', text: 'Consultez le motif du refus et soumettez à nouveau vos documents.', cta: 'Corriger mon dossier' },
  suspended: { tone: 'danger', title: 'Profil temporairement suspendu', text: 'Votre profil n’est actuellement pas visible par les patients.', cta: 'Voir le détail' },
};
function Metric({ icon, value, label, tint }) {
  return <View style={styles.metric}><View style={[styles.metricIcon, { backgroundColor: tint }]}><Ionicons name={icon} size={18} color={COLORS.primary} /></View><Text style={styles.metricValue}>{value}</Text><Text style={styles.metricLabel}>{label}</Text></View>;
}
export default function DoctorDashboardScreen() {
  const { user } = useAuth();
  const navigation = useNavigation();
  const [verif, setVerif] = useState(null);
  const prompted = useRef(false);
  const [appointments, setAppointments] = useState([]);
  const [error, setError] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const today = new Date().toISOString().slice(0, 10);
  const [all, setAll] = useState([]);
  const load = useCallback(() => {
    setError('');
    api.get('/appointments/mine').then((res) => setAll(Array.isArray(res.data) ? res.data : [])).catch(() => {});
    api.get(`/appointments/mine?date=${today}`).then((res) => setAppointments(Array.isArray(res.data) ? res.data : []))
      .catch(() => setError('Impossible de charger vos rendez-vous.')).finally(() => setRefreshing(false));
  }, [today]);
  useFocusEffect(useCallback(() => {
    load();
    getMyVerification().then((v) => {
      setVerif(v.status);
      if (v.status === 'incomplete' && !prompted.current) { prompted.current = true; navigation.navigate('DoctorVerification'); }
    }).catch(() => {});
  }, [load, navigation]));
  const pending = appointments.filter((a) => a.status === 'en_attente').length;
  const confirmed = appointments.filter((a) => a.status === 'confirme').length;
  const firstName = (user.name || '').trim().split(' ')[0] || 'Docteur';

  const week = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - 6 + i);
    const key = d.toISOString().slice(0, 10);
    return { key, label: d.toLocaleDateString('fr-FR', { weekday: 'short' }), count: all.filter((a) => a.status !== 'annule' && String(a.appointment_date).slice(0, 10) === key).length };
  });
  const max = Math.max(1, ...week.map((d) => d.count));

  return (
    <Screen error={error} refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }}>
      <View style={styles.header}>
        <View><Text style={styles.eyebrow}>ESPACE PROFESSIONNEL</Text><Text style={styles.title}>Bonjour Dr {firstName} 👋</Text><Text style={styles.subtitle}>Votre activité médicale aujourd’hui</Text></View>
        <View style={styles.avatar}><Ionicons name="person" size={21} color={COLORS.primary} /></View>
      </View>
      {verif && VERIF_BANNER[verif] ? (
        <View style={[styles.verifBox, { backgroundColor: TONES[VERIF_BANNER[verif].tone].bg }]}>
          <View style={styles.verifHeading}><Ionicons name="shield-checkmark-outline" size={19} color={TONES[VERIF_BANNER[verif].tone].fg} /><Text style={[styles.verifTitle, { color: TONES[VERIF_BANNER[verif].tone].fg }]}>{VERIF_BANNER[verif].title}</Text></View>
          <Text style={styles.verifText}>{VERIF_BANNER[verif].text}</Text>
          <Button title={VERIF_BANNER[verif].cta} icon="arrow-forward" small style={{ marginTop: 12, alignSelf: 'flex-start' }} onPress={() => navigation.navigate('DoctorVerification')} />
        </View>
      ) : null}
      <View style={styles.metrics}>
        <Metric icon="calendar-outline" value={appointments.length} label="Consultations" tint="#E6F0FF" />
        <Metric icon="checkmark-circle-outline" value={confirmed} label="Confirmées" tint="#E4F6EF" />
        <Metric icon="time-outline" value={pending} label="En attente" tint="#FFF3DF" />
      </View>
      <View style={styles.chart}>
        <Text style={styles.chartTitle}>Activité des 7 derniers jours</Text>
        <View style={styles.bars}>
          {week.map((d) => (
            <View key={d.key} style={styles.barColumn}>
              <Text style={styles.barText}>{d.count}</Text>
              <View style={[styles.bar, { height: 4 + (d.count / max) * 80 }]} />
              <Text style={styles.barText}>{d.label}</Text>
            </View>
          ))}
        </View>
      </View>
      <View style={styles.sectionHeader}><Text style={FONT.h2}>Agenda du jour</Text><Text style={styles.date}>{today}</Text></View>
      {appointments.length === 0 ? <EmptyState icon="calendar-outline" text="Aucune consultation prévue aujourd’hui." /> : appointments.map((a) => {
        const status = STATUS_LABELS[a.status] || STATUS_LABELS.en_attente;
        const mode = MODE_LABELS[a.mode] || MODE_LABELS.video;
        return (
          <Card key={a.id} style={styles.appointment}>
            <View style={styles.appointmentTop}><Text style={styles.time}>{a.appointment_time}</Text><Badge label={status.label} color={status.color} bg={status.bg} /></View>
            <View style={styles.patientRow}><View style={styles.patientAvatar}><Ionicons name="person-outline" size={19} color={COLORS.primary} /></View><View style={{ flex: 1 }}><Text style={styles.patientName}>{a.patient_name}</Text><Text style={styles.mode}><Ionicons name={mode.icon} size={12} color={COLORS.textLight} />  {mode.label}</Text></View><Ionicons name="chevron-forward" size={18} color={COLORS.placeholder} /></View>
            {a.reason ? <View style={styles.reason}><Text style={styles.reasonLabel}>MOTIF DE CONSULTATION</Text><Text style={styles.reasonText}>{a.reason}</Text></View> : null}
          </Card>
        );
      })}
      <TouchableOpacity style={styles.footerLink} onPress={() => navigation.navigate('AppointmentsTab')}><Text style={styles.footerLinkText}>Consulter tout mon agenda</Text><Ionicons name="arrow-forward" size={16} color={COLORS.primary} /></TouchableOpacity>
    </Screen>
  );
}
const styles = StyleSheet.create({
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 22 },
  eyebrow: { color: COLORS.primary, fontSize: 10, fontWeight: '800', letterSpacing: 1.1, marginBottom: 5 },
  title: { ...FONT.title, fontSize: 23 }, subtitle: { color: COLORS.textLight, fontSize: 12, marginTop: 5 },
  avatar: { width: 45, height: 45, borderRadius: 16, backgroundColor: COLORS.primarySoft, alignItems: 'center', justifyContent: 'center' },
  verifBox: { borderRadius: RADIUS.lg, padding: 15, marginBottom: 18 },
  verifHeading: { flexDirection: 'row', alignItems: 'center' }, verifTitle: { fontSize: 13, fontWeight: '800', marginLeft: 8 },
  verifText: { color: COLORS.text, fontSize: 12, lineHeight: 18, marginTop: 6 },
  metrics: { flexDirection: 'row', backgroundColor: '#fff', borderRadius: 18, borderWidth: 1, borderColor: COLORS.border, paddingVertical: 16, marginBottom: 25 },
  metric: { flex: 1, alignItems: 'center', borderRightWidth: 1, borderRightColor: COLORS.border },
  metricIcon: { width: 34, height: 34, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginBottom: 7 },
  metricValue: { fontSize: 20, color: COLORS.text, fontWeight: '800' }, metricLabel: { color: COLORS.textLight, fontSize: 10, marginTop: 3 },
  chart: { backgroundColor: '#fff', borderRadius: 18, borderWidth: 1, borderColor: COLORS.border, padding: 15, marginBottom: 25 },
  chartTitle: { fontSize: 14, fontWeight: '800', color: COLORS.navy, marginBottom: 12 },
  bars: { flexDirection: 'row', alignItems: 'flex-end' },
  barColumn: { flex: 1, alignItems: 'center', gap: 4 },
  bar: { width: 16, borderRadius: 6, backgroundColor: COLORS.primary },
  barText: { fontSize: 10, color: COLORS.textLight },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 13 },
  date: { color: COLORS.textLight, fontSize: 11 },
  appointment: { padding: 15 },
  appointmentTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 13 },
  time: { color: COLORS.primary, fontSize: 18, fontWeight: '800' },
  patientRow: { flexDirection: 'row', alignItems: 'center' },
  patientAvatar: { width: 40, height: 40, borderRadius: 14, backgroundColor: COLORS.primarySoft, alignItems: 'center', justifyContent: 'center', marginRight: 11 },
  patientName: { color: COLORS.text, fontSize: 14, fontWeight: '800' },
  mode: { color: COLORS.textLight, fontSize: 11, marginTop: 4 },
  reason: { backgroundColor: COLORS.primaryMist, borderRadius: 12, padding: 11, marginTop: 13 },
  reasonLabel: { color: COLORS.primary, fontSize: 9, fontWeight: '800', letterSpacing: 0.7 },
  reasonText: { color: COLORS.text, fontSize: 12, marginTop: 4, lineHeight: 17 },
  footerLink: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: 13 },
  footerLinkText: { color: COLORS.primary, fontSize: 12, fontWeight: '800', marginRight: 8 },
});
