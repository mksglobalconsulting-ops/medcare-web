import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import Screen from '../../components/Screen';
import Avatar from '../../components/Avatar';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { COLORS } from '../../constants/theme';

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

  const [query, setQuery] = useState('');
  const peerOf = (x) => (user.role === 'patient' ? x.doctor_name : x.patient_name) || 'Interlocuteur';
  const rows = appointments.filter((x) => x.status !== 'annule' && peerOf(x).toLowerCase().includes(query.trim().toLowerCase()));

  return (
    <Screen error={error} refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }}>
      <Text style={styles.title}>Discussions</Text>
      <View style={styles.search}>
        <Ionicons name="search" size={18} color={COLORS.textLight} />
        <TextInput style={styles.input} value={query} onChangeText={setQuery} placeholder="Rechercher" placeholderTextColor={COLORS.textLight} />
      </View>
      {user.role === 'patient' ? (
        <TouchableOpacity style={styles.row} onPress={() => navigation.navigate('Triage')}>
          <View style={styles.ai}><MaterialCommunityIcons name="robot-happy" size={32} color="#fff" /></View>
          <View style={styles.copy}>
            <Text style={styles.name}>Assistant IA MedCare</Text>
            <Text style={styles.preview}>Décrivez vos symptômes</Text>
          </View>
        </TouchableOpacity>
      ) : null}
      {rows.map((x) => (
        <TouchableOpacity key={x.id} style={styles.row} onPress={() => navigation.navigate('Chat', { appointment: x })}>
          <Avatar name={peerOf(x)} size={56} tone="dark" />
          <View style={styles.copy}>
            <Text style={styles.name} numberOfLines={1}>{peerOf(x)}</Text>
            <Text style={styles.preview} numberOfLines={1}>{[x.appointment_date, x.reason || 'Consultation'].filter(Boolean).join(' : ')}</Text>
          </View>
        </TouchableOpacity>
      ))}
      {rows.length === 0 ? <Text style={styles.empty}>{query ? 'Aucun résultat.' : 'Vos discussions apparaîtront ici après un rendez-vous.'}</Text> : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 28, fontWeight: '900', color: COLORS.navy, marginBottom: 12 },
  search: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#E9F0FA', borderRadius: 22, paddingHorizontal: 14, marginBottom: 12 },
  input: { flex: 1, paddingVertical: 10, color: COLORS.text, fontSize: 14 },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 9 },
  ai: { width: 56, height: 56, borderRadius: 28, backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center' },
  copy: { flex: 1, marginLeft: 12 },
  name: { fontSize: 15, fontWeight: '800', color: COLORS.text },
  preview: { fontSize: 13, color: COLORS.textLight, marginTop: 4 },
  empty: { textAlign: 'center', color: COLORS.textLight, marginTop: 24 },
});
