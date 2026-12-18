import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import Screen from '../../components/Screen';
import ScreenHeader from '../../components/ScreenHeader';
import Card from '../../components/Card';
import Badge from '../../components/Badge';
import Button from '../../components/Button';
import Avatar from '../../components/Avatar';
import Chip from '../../components/Chip';
import EmptyState from '../../components/EmptyState';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { STATUS_INFO } from '../../services/verificationService';
import { COLORS, TONES } from '../../constants/theme';

const FILTERS = [
  { key: 'all', label: 'Tous' },
  { key: 'pending', label: 'À examiner' },
  { key: 'approved', label: 'Validés' },
  { key: 'other', label: 'Autres' },
];

export default function DoctorsListScreen() {
  const { user } = useAuth();
  const navigation = useNavigation();
  const isAdmin = user.role === 'admin';
  const [doctors, setDoctors] = useState([]);
  const [filter, setFilter] = useState('all');
  const [error, setError] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(() => {
    setError('');
    api
      .get('/doctors')
      .then((res) => setDoctors(res.data))
      .catch(() => setError('Impossible de charger la liste des médecins.'))
      .finally(() => setRefreshing(false));
  }, []);
  useFocusEffect(useCallback(() => { load(); }, [load]));

  const pendingCount = doctors.filter((d) => d.verification_status === 'pending').length;
  const shown = !isAdmin || filter === 'all' ? doctors
    : filter === 'other' ? doctors.filter((d) => !['pending', 'approved'].includes(d.verification_status))
    : doctors.filter((d) => d.verification_status === filter);

  return (
    <Screen error={error} refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }}>
      <ScreenHeader title="Médecins" subtitle={isAdmin ? 'Examinez les documents légaux avant de valider un médecin' : undefined} />

      {isAdmin ? (
        <View style={styles.filters}>
          {FILTERS.map((f) => (
            <Chip key={f.key} label={f.key === 'pending' && pendingCount ? `${f.label} (${pendingCount})` : f.label} selected={filter === f.key} onPress={() => setFilter(f.key)} />
          ))}
        </View>
      ) : null}

      {shown.length === 0 ? (
        <EmptyState icon="medkit-outline" text={isAdmin && filter === 'pending' ? 'Aucun dossier en attente d’examen.' : 'Aucun médecin à afficher.'} />
      ) : (
        shown.map((d) => {
          const st = STATUS_INFO[d.verification_status];
          return (
            <Card key={d.id}>
              <View style={styles.row}>
                <Avatar name={d.name} size={46} tone="dark" />
                <View style={{ flex: 1, marginLeft: 12 }}>
                  <Text style={styles.name}>{d.name}</Text>
                  <Text style={styles.specialization}>{d.specialization}</Text>
                </View>
                {isAdmin && st ? <Badge label={st.label} color={TONES[st.tone].fg} bg={TONES[st.tone].bg} /> : null}
              </View>
              <Text style={styles.meta}>{d.experience_years} ans d'expérience · {d.consultation_fee} FCFA</Text>
              {d.phone ? <Text style={styles.meta}>{d.phone}</Text> : null}
              {isAdmin ? <Text style={styles.meta}>N° d'ordre : {d.license_number || '—'} · {d.docs_count} document{d.docs_count > 1 ? 's' : ''}</Text> : null}
              {isAdmin ? (
                <Button
                  title={d.verification_status === 'pending' ? 'Examiner le dossier' : 'Voir le dossier'}
                  icon="shield-checkmark-outline"
                  variant={d.verification_status === 'pending' ? 'primary' : 'outline'}
                  small
                  style={{ marginTop: 12, alignSelf: 'flex-start' }}
                  onPress={() => navigation.navigate('DoctorReview', { doctorId: d.id })}
                />
              ) : null}
            </Card>
          );
        })
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  filters: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 8 },
  row: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  name: { fontSize: 16, fontWeight: '700', color: COLORS.text },
  specialization: { fontSize: 13, fontWeight: '600', color: COLORS.primary },
  meta: { fontSize: 13, color: COLORS.textLight, marginTop: 2 },
});
