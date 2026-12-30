import React, { useEffect, useState } from 'react';
import { View, Text, Image, StyleSheet, TouchableOpacity } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import api from '../../services/api';
import Screen from '../../components/Screen';
import Input from '../../components/Input';
import Button from '../../components/Button';
import Avatar from '../../components/Avatar';
import { useAuth } from '../../context/AuthContext';
import { COLORS, ROLE_LABELS } from '../../constants/theme';

const BLOOD = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
const EMPTY = { photo: '', blood: '', age: '', ageDate: '', disability: '', allergies: '', history: '', other: '' };

// L'âge saisi augmente d'un an à chaque anniversaire de la date de saisie.
export function currentAge(age, since) {
  if (!age || !since) return age;
  const a = new Date(since);
  const b = new Date();
  let years = b.getFullYear() - a.getFullYear();
  if (b.getMonth() < a.getMonth() || (b.getMonth() === a.getMonth() && b.getDate() < a.getDate())) years -= 1;
  return String(Number(age) + Math.max(0, years));
}

export default function ProfileScreen() {
  const { user, logout } = useAuth();
  const key = `medcare:profil:${user.id}`;
  const [form, setForm] = useState(EMPTY);
  const [shownAge, setShownAge] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [editing, setEditing] = useState(false);
  const [hasSaved, setHasSaved] = useState(false);
  const locked = user.role === 'patient' && !editing && hasSaved;
  const set = (field) => (value) => { setSuccess(''); setForm((f) => ({ ...f, [field]: value })); };

  useEffect(() => {
    const fromServer = async () => {
      if (user.role !== 'patient') return null;
      const me = await api.get('/auth/me');
      const { data } = await api.get(`/medical-records/patient/${me.data.profile.id}/health`);
      return data;
    };
    AsyncStorage.getItem(key).then(async (v) => {
      const remote = await fromServer().catch(() => null);
      if (!v && !remote) return;
      const saved = { ...(v ? JSON.parse(v) : {}), ...(remote || {}) };
      const age = currentAge(saved.age, saved.ageDate);
      setShownAge(age);
      setHasSaved(!!(saved.history || saved.allergies || saved.disability || saved.other));
      setForm({ ...EMPTY, ...saved, age });
    }).catch(() => setError('Impossible de lire votre profil.'));
  }, [key]);

  async function pickPhoto() {
    setError('');
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images, allowsEditing: true, aspect: [1, 1], quality: 0.2, base64: true });
    if (result.canceled) return;
    const asset = result.assets[0];
    const uri = asset.base64 ? `data:${asset.mimeType || 'image/jpeg'};base64,${asset.base64}` : asset.uri;
    if (uri.length > 1500000) return setError('Cette photo est trop lourde. Choisissez-en une plus petite.');
    set('photo')(uri);
  }

  async function save() {
    setError('');
    setSuccess('');
    const n = Number(form.age);
    if (form.age && !(Number.isInteger(n) && n >= 0 && n <= 120)) return setError('Indiquez un âge entre 0 et 120.');
    // La date de départ ne change que si l'âge est modifié.
    const ageDate = form.age === shownAge && form.ageDate ? form.ageDate : new Date().toISOString();
    const age = form.age && ageDate === form.ageDate ? String(Number(form.age) - (Number(currentAge('0', ageDate)) || 0)) : form.age;
    try {
      await AsyncStorage.setItem(key, JSON.stringify({ ...form, age, ageDate }));
      setForm((f) => ({ ...f, ageDate: ageDate }));
      setShownAge(form.age);
      if (user.role === 'patient') {
        const { photo, ...health } = { ...form, age, ageDate };
        try { await api.put('/medical-records/health/me', health); }
        catch { return setError('Enregistré sur le téléphone, mais pas sur le serveur. Réessayez.'); }
      }
      setSuccess('Profil enregistré.');
    } catch {
      setError('Impossible d’enregistrer le profil.');
    }
  }

  return (
    <Screen error={error} success={success}>
      <View style={styles.head}>
        <TouchableOpacity accessibilityLabel="Changer la photo de profil" onPress={pickPhoto}>
          {form.photo ? <Image source={{ uri: form.photo }} style={styles.photo} /> : <Avatar name={user.name} size={96} tone="dark" />}
          <View style={styles.camera}><Ionicons name="camera" size={16} color="#fff" /></View>
        </TouchableOpacity>
        <Text style={styles.name}>{user.name}</Text>
        <Text style={styles.sub}>{ROLE_LABELS[user.role]}</Text>
        <Text style={styles.sub}>{user.email}</Text>
      </View>

      <Text style={styles.section}>Informations de santé</Text>
      <Text style={styles.label}>Groupe sanguin</Text>
      <View style={styles.blood}>
        {BLOOD.map((b) => (
          <TouchableOpacity key={b} onPress={() => set('blood')(form.blood === b ? '' : b)} style={[styles.chip, form.blood === b && styles.chipOn]}>
            <Text style={[styles.chipText, form.blood === b && { color: '#fff' }]}>{b}</Text>
          </TouchableOpacity>
        ))}
      </View>
      <Input label="Âge" value={form.age} onChangeText={set('age')} keyboardType="number-pad" maxLength={3} />
      {locked ? (
        <View style={{ marginBottom: 16 }}>
          {[['Handicap', form.disability], ['Allergies', form.allergies], ['Antécédents', form.history], ['Autres', form.other]].map(([k, v]) => <Text key={k} style={styles.label}>{k} : {v || 'Non renseigné'}</Text>)}
          <Button title="Mettre à jour mes antécédents" variant="soft" small onPress={() => setEditing(true)} />
        </View>
      ) : (
        <>
      <Input label="Handicap" value={form.disability} onChangeText={set('disability')} multiline />
      <Input label="Allergies" value={form.allergies} onChangeText={set('allergies')} multiline />
      <Input label="Antécédents et maladies chroniques" value={form.history} onChangeText={set('history')} multiline />
      <Input label="Autres particularités de santé" value={form.other} onChangeText={set('other')} multiline />

        </>
      )}

      <Button title="Enregistrer le profil" onPress={save} />
      <Text style={styles.note}>Votre fiche santé est visible par les médecins qui vous suivent. La photo reste sur cet appareil.</Text>
      <Button title="Se déconnecter" variant="outline" icon="log-out-outline" onPress={logout} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  head: { alignItems: 'center', marginBottom: 20 },
  photo: { width: 96, height: 96, borderRadius: 48 },
  camera: { position: 'absolute', right: 0, bottom: 0, width: 30, height: 30, borderRadius: 15, backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: '#fff' },
  name: { fontSize: 20, fontWeight: '800', color: COLORS.navy, marginTop: 12 },
  sub: { fontSize: 13, color: COLORS.textLight, marginTop: 2 },
  section: { fontSize: 17, fontWeight: '800', color: COLORS.navy, marginBottom: 12 },
  label: { fontSize: 13, fontWeight: '600', color: COLORS.textLight, marginBottom: 8 },
  blood: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
  chip: { width: '22.5%', alignItems: 'center', paddingVertical: 10, borderRadius: 12, borderWidth: 1, borderColor: COLORS.border, backgroundColor: '#fff' },
  chipOn: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  chipText: { fontWeight: '700', color: COLORS.text },
  note: { fontSize: 12, color: COLORS.textLight, textAlign: 'center', marginVertical: 14 },
});
