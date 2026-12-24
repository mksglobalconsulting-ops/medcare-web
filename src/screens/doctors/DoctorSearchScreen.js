import React, { useCallback, useMemo, useState } from 'react';
import { View, Text, TextInput, StyleSheet, TouchableOpacity } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Screen from '../../components/Screen';
import Avatar from '../../components/Avatar';
import Button from '../../components/Button';
import api from '../../services/api';
import { COLORS, SHADOW } from '../../constants/theme';

const CATEGORIES = ['Tous', 'Généraliste', 'Cardiologie', 'Dermatologie', 'Pédiatrie', 'Gynécologie'];
const ICONS = ['apps', 'medkit', 'heart', 'body', 'happy', 'female'];
const FAV_KEY = 'medcare:favoris';

export default function DoctorSearchScreen({ navigation }) {
  const [doctors, setDoctors] = useState([]);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('Tous');
  const [error, setError] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  const [favorites, setFavorites] = useState([]);

  useFocusEffect(useCallback(() => {
    AsyncStorage.getItem(FAV_KEY).then((v) => setFavorites(v ? JSON.parse(v) : [])).catch(() => {});
  }, []));
  const toggleFavorite = (id) => {
    const next = favorites.includes(id) ? favorites.filter((x) => x !== id) : [...favorites, id];
    setFavorites(next);
    AsyncStorage.setItem(FAV_KEY, JSON.stringify(next)).catch(() => {});
  };

  const load = useCallback(() => {
    setError('');
    api.get('/doctors').then((res) => setDoctors(Array.isArray(res.data) ? res.data : []))
      .catch(() => setError('Impossible de charger les médecins.'))
      .finally(() => setRefreshing(false));
  }, []);
  useFocusEffect(useCallback(() => { load(); }, [load]));

  const shown = useMemo(() => doctors.filter((d) => {
    const term = query.trim().toLowerCase();
    const matchesTerm = !term || `${d.name || ''} ${d.specialization || ''}`.toLowerCase().includes(term);
    const matchesCategory = category === 'Tous' || (d.specialization || '').toLowerCase().includes(category.toLowerCase());
    return matchesTerm && matchesCategory;
  }), [doctors, query, category]);

  return (
    <Screen error={error} refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }}>
      <View style={styles.header}>
        <View><Text style={styles.eyebrow}>LE BON SOIN, AU BON MOMENT</Text><Text style={styles.title}>Trouver un médecin</Text><Text style={styles.subtitle}>Choisissez un professionnel pour votre consultation.</Text></View>
        <View style={styles.headerIcon}><Ionicons name="medkit" size={22} color={COLORS.primary}/></View>
      </View>
      <View style={styles.searchBox}><Ionicons name="search-outline" size={18} color={COLORS.placeholder}/><TextInput value={query} onChangeText={setQuery} placeholder="Nom ou spécialité..." placeholderTextColor={COLORS.placeholder} style={styles.searchInput} returnKeyType="search"/><TouchableOpacity onPress={() => setQuery('')}><Ionicons name="close-circle" size={17} color={COLORS.placeholder}/></TouchableOpacity></View>
      <View style={styles.filters}>{CATEGORIES.map((item, i) => (
        <TouchableOpacity key={item} onPress={() => setCategory(item)} style={styles.filter}>
          <View style={[styles.circle, category === item && styles.filterOn]}><Ionicons name={ICONS[i]} size={20} color={category === item ? '#fff' : COLORS.primary} /></View>
          <Text style={styles.filterText}>{item}</Text>
        </TouchableOpacity>
      ))}</View>
      <View style={styles.resultRow}><Text style={styles.resultTitle}>Professionnels disponibles</Text><Text style={styles.resultCount}>{shown.length} résultat{shown.length > 1 ? 's' : ''}</Text></View>
      {shown.length === 0 ? <View style={styles.empty}><Ionicons name="search-outline" size={28} color={COLORS.primary}/><Text style={styles.emptyTitle}>Aucun médecin trouvé</Text><Text style={styles.emptyText}>Essayez un autre nom ou une autre spécialité.</Text></View> : shown.map((doctor) => (
        <View key={doctor.id} style={styles.doctorCard}>
          <View style={styles.doctorTop}><Avatar name={doctor.name} size={54} tone="dark"/><View style={styles.doctorInfo}><Text style={styles.doctorName}>{doctor.name}</Text><Text style={styles.specialty}>{doctor.specialization || 'Médecine générale'}</Text><Text style={styles.experience}>{doctor.experience_years ? `${doctor.experience_years} ans d'expérience` : 'Profil professionnel MedCare'}</Text></View><TouchableOpacity hitSlop={12} accessibilityLabel="Favori" onPress={() => toggleFavorite(doctor.id)}><Ionicons name={favorites.includes(doctor.id) ? 'heart' : 'heart-outline'} size={22} color={COLORS.primary}/></TouchableOpacity></View>
          <View style={styles.cardFooter}><View><Text style={styles.feeLabel}>CONSULTATION</Text><Text style={styles.fee}>{doctor.consultation_fee ? `${Number(doctor.consultation_fee).toLocaleString('fr-FR')} FCFA` : 'Tarif à confirmer'}</Text></View><Button title="Prendre RDV" small onPress={() => navigation.navigate('BookAppointment', { doctorId: String(doctor.id) })} /></View>
        </View>
      ))}
      <View style={styles.privacy}><Ionicons name="shield-checkmark-outline" size={15} color={COLORS.success}/><Text style={styles.privacyText}>Vos informations de santé restent confidentielles.</Text></View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 17 },
  eyebrow: { color: COLORS.primary, fontSize: 9, fontWeight: '900', letterSpacing: 1.2, marginBottom: 5 }, title: { color: COLORS.navy, fontSize: 25, fontWeight: '900', letterSpacing: -0.7 }, subtitle: { color: COLORS.textLight, fontSize: 11, marginTop: 5 },
  headerIcon: { width: 46, height: 46, borderRadius: 16, backgroundColor: COLORS.primarySoft, alignItems: 'center', justifyContent: 'center' },
  searchBox: { flexDirection: 'row', alignItems: 'center', gap: 9, backgroundColor: '#fff', borderRadius: 14, borderWidth: 1, borderColor: COLORS.border, paddingHorizontal: 13, marginBottom: 13 }, searchInput: { flex: 1, paddingVertical: 13, color: COLORS.text, fontSize: 12 },
  filters: { flexDirection: 'row', flexWrap: 'wrap', rowGap: 10, marginBottom: 18 }, filter: { width: '33.33%', alignItems: 'center' }, circle: { width: 46, height: 46, borderRadius: 16, backgroundColor: '#fff', borderWidth: 1, borderColor: COLORS.border, alignItems: 'center', justifyContent: 'center' }, filterOn: { backgroundColor: COLORS.primary, borderColor: COLORS.primary }, filterText: { color: COLORS.navy, fontSize: 10, fontWeight: '700', marginTop: 5 },
  resultRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 11 }, resultTitle: { color: COLORS.text, fontSize: 14, fontWeight: '800' }, resultCount: { color: COLORS.textLight, fontSize: 10 },
  doctorCard: { backgroundColor: '#fff', borderRadius: 19, borderWidth: 1, borderColor: '#EAF0F7', padding: 14, marginBottom: 11, ...SHADOW.card }, doctorTop: { flexDirection: 'row', alignItems: 'center' }, doctorInfo: { flex: 1, marginLeft: 12, marginRight: 7 }, doctorName: { color: COLORS.text, fontSize: 13, fontWeight: '900' }, specialty: { color: COLORS.primary, fontSize: 11, fontWeight: '700', marginTop: 3 }, experience: { color: COLORS.textLight, fontSize: 10, marginTop: 4 },
  cardFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderTopWidth: 1, borderTopColor: COLORS.border, marginTop: 13, paddingTop: 12 }, feeLabel: { color: COLORS.placeholder, fontSize: 8, fontWeight: '900', letterSpacing: 0.8 }, fee: { color: COLORS.navy, fontSize: 13, fontWeight: '900', marginTop: 3 },
  empty: { backgroundColor: '#fff', borderRadius: 18, padding: 24, alignItems: 'center' }, emptyTitle: { color: COLORS.text, fontWeight: '800', fontSize: 14, marginTop: 10 }, emptyText: { color: COLORS.textLight, fontSize: 11, marginTop: 5, textAlign: 'center' },
  privacy: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 6, marginTop: 8, marginBottom: 10 }, privacyText: { color: COLORS.textLight, fontSize: 9 },
});
