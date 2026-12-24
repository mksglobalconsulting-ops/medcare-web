import React, { useEffect, useState } from 'react';
import { Text, View, StyleSheet, TouchableOpacity, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Screen from '../../components/Screen';
import Select from '../../components/Select';
import Input from '../../components/Input';
import Button from '../../components/Button';
import api from '../../services/api';
import { COLORS, FONT, RADIUS, MODE_LABELS } from '../../constants/theme';

const pad = (n) => String(n).padStart(2, '0');
const fmtDate = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const fmtTime = (d) => `${pad(d.getHours())}:${pad(d.getMinutes())}`;
const SLOTS = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '14:00', '14:30', '15:00'];
const DAYS = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];
const tomorrow = () => { const d = new Date(); d.setDate(d.getDate() + 1); d.setHours(10, 0, 0, 0); return d; };

/** Réservation manuelle (alternative à l'orientation par IA). */
export default function BookAppointmentScreen({ navigation, route }) {
  const [doctors, setDoctors] = useState([]);
  const [doctorId, setDoctorId] = useState(route.params?.doctorId ? String(route.params.doctorId) : '');
  const [when, setWhen] = useState(tomorrow);
  const [month, setMonth] = useState(() => new Date(tomorrow().getFullYear(), tomorrow().getMonth(), 1));
  const [mode, setMode] = useState('video');
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (route.params?.doctorId) setDoctorId(String(route.params.doctorId));
  }, [route.params?.doctorId]);

  useEffect(() => {
    api.get('/doctors').then((res) => setDoctors(res.data)).catch(() => setError('Impossible de charger les médecins.'));
  }, []);

  const year = month.getFullYear();
  const m0 = month.getMonth();
  const cells = [...Array((month.getDay() + 6) % 7).fill(null), ...Array.from({ length: new Date(year, m0 + 1, 0).getDate() }, (_, i) => new Date(year, m0, i + 1))];
  const today = new Date(new Date().setHours(0, 0, 0, 0));
  const pickDay = (d) => { const n = new Date(d); n.setHours(when.getHours(), when.getMinutes()); setWhen(n); };
  const pickSlot = (t) => { const [h, mi] = t.split(':').map(Number); const n = new Date(when); n.setHours(h, mi); setWhen(n); };

  async function handleSubmit() {
    setError('');
    setSuccess('');
    if (!doctorId) return setError('Merci de choisir un médecin.');
    if (when.getTime() < Date.now()) return setError('Choisissez un créneau dans le futur.');
    setLoading(true);
    try {
      await api.post('/appointments', { doctorId, date: fmtDate(when), time: fmtTime(when), mode, reason });
      setSuccess('Rendez-vous enregistré.');
      setTimeout(() => navigation.navigate('Main', { screen: 'AppointmentsTab' }), 800);
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur lors de la prise de rendez-vous.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <Screen error={error} success={success}>
      <Text style={[FONT.title, { marginBottom: 20 }]}>Prendre rendez-vous</Text>

      <Select
        label="Médecin"
        placeholder="Choisir un médecin"
        selectedValue={doctorId}
        onValueChange={setDoctorId}
        items={doctors.map((d) => ({ label: `${d.name} — ${d.specialization}`, value: String(d.id) }))}
      />

      <Text style={styles.section}>Choisir une date</Text>
      <View style={styles.calendar}>
        <View style={styles.monthRow}>
          <TouchableOpacity accessibilityLabel="Mois précédent" onPress={() => setMonth(new Date(year, m0 - 1, 1))}><Ionicons name="chevron-back" size={22} color={COLORS.navy} /></TouchableOpacity>
          <Text style={styles.month}>{month.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}</Text>
          <TouchableOpacity accessibilityLabel="Mois suivant" onPress={() => setMonth(new Date(year, m0 + 1, 1))}><Ionicons name="chevron-forward" size={22} color={COLORS.navy} /></TouchableOpacity>
        </View>
        <View style={styles.grid}>
          {DAYS.map((d) => <Text key={d} style={styles.dayName}>{d}</Text>)}
          {cells.map((d, i) => {
            const on = d && fmtDate(d) === fmtDate(when);
            return (
              <TouchableOpacity key={i} disabled={!d || d < today} onPress={() => pickDay(d)} style={styles.cell}>
                <View style={[styles.day, on && styles.on]}><Text style={[styles.dayText, d && d < today && { color: COLORS.placeholder }, on && styles.onText]}>{d ? d.getDate() : ''}</Text></View>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      <Text style={styles.section}>Choisir un créneau</Text>
      <View style={styles.slots}>
        {SLOTS.map((t) => {
          const on = fmtTime(when) === t;
          return (
            <TouchableOpacity key={t} onPress={() => pickSlot(t)} style={[styles.slot, on && styles.on]}>
              <Text style={[styles.dayText, on && styles.onText]}>{t}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <Text style={[styles.label, { marginTop: 16 }]}>Type de consultation</Text>
      <View style={styles.row}>
        {['video', 'chat'].map((m) => (
          <TouchableOpacity key={m} style={[styles.mode, mode === m && styles.modeOn]} onPress={() => setMode(m)}>
            <Ionicons name={MODE_LABELS[m].icon} size={20} color={mode === m ? COLORS.primary : COLORS.textLight} />
            <Text style={[styles.modeText, mode === m && { color: COLORS.primaryDark }]}>{MODE_LABELS[m].label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={{ height: 16 }} />
      <Input label="Motif de consultation (optionnel)" value={reason} onChangeText={setReason} multiline />
      <Button title="Confirmer le rendez-vous" onPress={handleSubmit} loading={loading} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  label: { fontSize: 13, fontWeight: '600', marginBottom: 6, color: COLORS.textLight },
  row: { flexDirection: 'row' },
  section: { fontSize: 15, fontWeight: '800', color: COLORS.navy, marginVertical: 10 },
  calendar: { backgroundColor: '#fff', borderRadius: RADIUS.lg, padding: 10, borderWidth: 1, borderColor: COLORS.border },
  monthRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  month: { fontWeight: '800', color: COLORS.navy, textTransform: 'capitalize' },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  dayName: { width: '14.28%', textAlign: 'center', fontSize: 11, color: COLORS.textLight },
  cell: { width: '14.28%', alignItems: 'center', paddingVertical: 3 },
  day: { width: 32, height: 34, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  dayText: { fontSize: 13, fontWeight: '600', color: COLORS.text },
  on: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  onText: { color: '#fff' },
  slots: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  slot: { width: '31%', alignItems: 'center', paddingVertical: 12, borderRadius: RADIUS.md, borderWidth: 1, borderColor: COLORS.border, backgroundColor: '#fff' },
  mode: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 14, borderRadius: RADIUS.md, borderWidth: 1.5, borderColor: COLORS.border, backgroundColor: '#fff', marginRight: 8 },
  modeOn: { borderColor: COLORS.primary, backgroundColor: COLORS.primaryMist },
  modeText: { marginLeft: 8, fontWeight: '600', color: COLORS.textLight },
});
