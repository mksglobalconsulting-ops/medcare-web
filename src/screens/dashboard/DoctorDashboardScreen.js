import React, { useCallback, useRef, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import Screen from '../../components/Screen';
import ScreenHeader from '../../components/ScreenHeader';
import Card from '../../components/Card';
import Badge from '../../components/Badge';
import EmptyState from '../../components/EmptyState';
import NotificationBell from '../../components/NotificationBell';
import Button from '../../components/Button';
import { getMyVerification } from '../../services/verificationService';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { COLORS, STATUS_LABELS, MODE_LABELS, TONES } from '../../constants/theme';

// Bandeau d'état du dossier de vérification (le médecin n'est visible des patients qu'une fois « approved »)
const VERIF_BANNER = {
  incomplete: { tone: 'warning', title: 'Vérifiez votre statut de médecin', text: "Envoyez vos documents légaux pour apparaître auprès des patients.", cta: 'Envoyer mes documents' },
  pending: { tone: 'warning', title: "Dossier en cours d'examen", text: 'Les patients ne peuvent pas encore vous consulter. Vous serez notifié(e) de la décision.', cta: 'Voir mon dossier' },
  rejected: { tone: 'danger', title: 'Dossier à corriger', text: 'Votre dossier a été refusé : consultez le motif et renvoyez-le.', cta: 'Corriger mon dossier' },
  suspended: { tone: 'danger', title: 'Validation retirée', text: "Votre profil n'apparaît plus aux patients.", cta: 'Voir le détail' },
};

export default function DoctorDashboardScreen() {
  const { user } = useAuth();
  const navigation = useNavigation();
  const [verif, setVerif] = useState(null);
  const prompted = useRef(false);
  const [appointments, setAppointments] = useState([]);
  const [error, setError] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const today = new Date().toISOString().slice(0, 10);

  const load = useCallback(() => {
    setError('');
    api
      .get(`/appointments/mine?date=${today}`)
      .then((res) => setAppointments(res.data))
      .catch(() => setError('Impossible de charger vos rendez-vous.'))
      .finally(() => setRefreshing(false));
  }, [today]);

  useFocusEffect(useCallback(() => {
    load();
    getMyVerification()
      .then((v) => {
        setVerif(v.status);
        // Première ouverture avec un dossier vide : on amène directement le médecin à l'envoi des documents
        if (v.status === 'incomplete' && !prompted.current) {
          prompted.current = true;
          navigation.navigate('DoctorVerification');
        }
      })
      .catch(() => {});
  }, [load, navigation]));

  return (
    <Screen error={error} refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }}>
      <ScreenHeader title={`Bonjour, ${user.name}`} subtitle={`Consultations du jour · ${today}`} right={<NotificationBell />} />

      {verif && VERIF_BANNER[verif] ? (
        <View style={[styles.pending, { backgroundColor: TONES[VERIF_BANNER[verif].tone].bg }]}>
          <Text style={[styles.pendingTitle, { color: TONES[VERIF_BANNER[verif].tone].fg }]}>{VERIF_BANNER[verif].title}</Text>
          <Text style={styles.pendingText}>{VERIF_BANNER[verif].text}</Text>
          <Button title={VERIF_BANNER[verif].cta} icon="shield-checkmark-outline" small style={{ marginTop: 10, alignSelf: 'flex-start' }} onPress={() => navigation.navigate('DoctorVerification')} />
        </View>
      ) : null}

      {appointments.length === 0 ? (
        <EmptyState icon="calendar-outline" text="Aucune consultation prévue aujourd'hui." />
      ) : (
        appointments.map((a) => {
          const s = STATUS_LABELS[a.status] || STATUS_LABELS.en_attente;
          const mode = MODE_LABELS[a.mode] || MODE_LABELS.video;
          return (
            <Card key={a.id}>
              <View style={styles.row}>
                <Text style={styles.time}>{a.appointment_time}</Text>
                <Badge label={s.label} color={s.color} bg={s.bg} />
              </View>
              <Text style={styles.patient}>{a.patient_name}</Text>
              <View style={styles.modeRow}>
                <Ionicons name={mode.icon} size={14} color={COLORS.textLight} />
                <Text style={styles.meta}>{mode.label}</Text>
              </View>
              {a.reason ? (
                <View style={styles.summary}>
                  <Text style={styles.summaryLabel}>Motif / orientation</Text>
                  <Text style={styles.summaryText}>{a.reason}</Text>
                </View>
              ) : null}
            </Card>
          );
        })
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  pending: { backgroundColor: COLORS.warningBg, borderRadius: 12, padding: 14, marginBottom: 16 },
  pendingTitle: { color: COLORS.warning, fontWeight: '700', fontSize: 14 },
  pendingText: { color: COLORS.text, fontSize: 13, marginTop: 4, lineHeight: 18 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  time: { fontSize: 18, fontWeight: '800', color: COLORS.primary },
  patient: { fontSize: 16, fontWeight: '700', color: COLORS.text },
  modeRow: { flexDirection: 'row', alignItems: 'center', marginTop: 3 },
  meta: { fontSize: 13, color: COLORS.textLight, marginLeft: 5 },
  summary: { backgroundColor: COLORS.primaryMist, borderRadius: 10, padding: 10, marginTop: 12 },
  summaryLabel: { fontSize: 11, fontWeight: '700', color: COLORS.primary, textTransform: 'uppercase', letterSpacing: 0.6 },
  summaryText: { fontSize: 13, color: COLORS.text, marginTop: 3, lineHeight: 18 },
});
