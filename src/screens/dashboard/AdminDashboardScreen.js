import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import Card from '../../components/Card';
import Screen from '../../components/Screen';
import api from '../../services/api';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FONT, RADIUS } from '../../constants/theme';

function StatCard({ label, value, icon, tint, note }) {
  return (
    <Card style={styles.statCard}>
      <View style={styles.statTop}><View style={[styles.statIcon, { backgroundColor: tint }]}><Ionicons name={icon} size={19} color={COLORS.primary} /></View><Ionicons name="trending-up" size={15} color={COLORS.success} /></View>
      <Text style={styles.statValue}>{value ?? '—'}</Text><Text style={styles.statLabel}>{label}</Text>
      {note ? <Text style={styles.statNote}>{note}</Text> : null}
    </Card>
  );
}
export default function AdminDashboardScreen() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const [doctors, setDoctors] = useState([]);
  const load = useCallback(() => {
    setError('');
    api.get('/doctors').then((res) => setDoctors(Array.isArray(res.data) ? res.data : [])).catch(() => {});
    api.get('/dashboard/stats').then((res) => setStats(res.data))
      .catch(() => setError('Impossible de charger les statistiques.')).finally(() => setRefreshing(false));
  }, []);
  useFocusEffect(useCallback(() => { load(); }, [load]));
  const statusRows = stats?.appointmentsByStatus || [];
  const total = statusRows.reduce((sum, item) => sum + Number(item.count || 0), 0);

  const counts = doctors.reduce((m, d) => { const k = d.specialization || 'Non précisée'; return { ...m, [k]: (m[k] || 0) + 1 }; }, {});
  const specialties = Object.entries(counts).sort((a, b) => b[1] - a[1]);

  return (
    <Screen error={error} refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }}>
      <View style={styles.header}><View><Text style={styles.eyebrow}>CENTRE DE PILOTAGE</Text><Text style={styles.title}>Vue d’ensemble</Text><Text style={styles.subtitle}>Suivez l’activité de MedCare.</Text></View><View style={styles.adminIcon}><Ionicons name="analytics" size={22} color="#fff" /></View></View>
      <View style={styles.hero}>
        <Text style={styles.heroLabel}>RENDEZ-VOUS AUJOURD’HUI</Text>
        <Text style={styles.heroValue}>{stats?.todayAppointments ?? '—'}</Text>
        <Text style={styles.heroCaption}>Activité enregistrée sur la plateforme</Text>
        <View style={styles.heroMark}><Ionicons name="pulse" size={55} color="rgba(255,255,255,0.18)" /></View>
      </View>
      {stats ? (
        <>
          <Text style={styles.sectionTitle}>Indicateurs clés</Text>
          <View style={styles.grid}>
            <StatCard label="Patients" value={stats.totalPatients} icon="people-outline" tint="#E6F0FF" />
            <StatCard label="Médecins" value={stats.totalDoctors} icon="medkit-outline" tint="#E4F6EF" />
            <StatCard label="Rendez-vous" value={stats.totalAppointments} icon="calendar-outline" tint="#F0ECFF" />
            <StatCard label="Revenus encaissés" value={`${stats.totalRevenue ?? 0} FCFA`} icon="wallet-outline" tint="#FFF3DF" />
          </View>
          <View style={styles.sectionTitleRow}><Text style={styles.sectionTitle}>Suivi opérationnel</Text>{stats.pendingDoctors > 0 ? <View style={styles.pendingPill}><Text style={styles.pendingText}>{stats.pendingDoctors} à valider</Text></View> : null}</View>
          <Card style={styles.operations}>
            <View style={styles.operationRow}><View style={styles.operationIcon}><Ionicons name="shield-checkmark-outline" size={18} color={COLORS.warning} /></View><View style={{ flex: 1 }}><Text style={styles.operationTitle}>Médecins à examiner</Text><Text style={styles.operationCaption}>Dossiers en attente de validation</Text></View><Text style={styles.operationValue}>{stats.pendingDoctors ?? 0}</Text></View>
            <View style={styles.line} />
            <View style={styles.operationRow}><View style={[styles.operationIcon, { backgroundColor: COLORS.dangerBg }]}><Ionicons name="receipt-outline" size={18} color={COLORS.danger} /></View><View style={{ flex: 1 }}><Text style={styles.operationTitle}>Factures impayées</Text><Text style={styles.operationCaption}>Paiements nécessitant un suivi</Text></View><Text style={styles.operationValue}>{stats.pendingInvoices ?? 0}</Text></View>
          </Card>
          {specialties.length ? (
            <>
              <Text style={styles.sectionTitle}>Répartition par spécialité</Text>
              <Card style={styles.statusCard}>
                {specialties.map(([name, count]) => {
                  const pct = Math.round((count / doctors.length) * 100);
                  return (
                    <View key={name} style={styles.statusItem}>
                      <View style={styles.statusLine}><Text style={styles.statusName}>{name}</Text><Text style={styles.statusCount}>{count} · {pct}%</Text></View>
                      <View style={styles.track}><View style={[styles.progress, { width: `${pct}%`, backgroundColor: COLORS.primary }]} /></View>
                    </View>
                  );
                })}
              </Card>
            </>
          ) : null}
          <Text style={styles.sectionTitle}>Rendez-vous par statut</Text>
          <Card style={styles.statusCard}>
            {statusRows.length === 0 ? <Text style={styles.empty}>Aucune donnée disponible pour le moment.</Text> : statusRows.map((item, index) => {
              const pct = total ? Math.round((Number(item.count || 0) / total) * 100) : 0;
              return <View key={item.status} style={styles.statusItem}><View style={styles.statusLine}><Text style={styles.statusName}>{String(item.status).replace('_', ' ')}</Text><Text style={styles.statusCount}>{item.count} · {pct}%</Text></View><View style={styles.track}><View style={[styles.progress, { width: `${pct}%`, backgroundColor: [COLORS.primary, COLORS.success, COLORS.warning, COLORS.danger][index % 4] }]} /></View></View>;
            })}
          </Card>
        </>
      ) : null}
    </Screen>
  );
}
const styles = StyleSheet.create({
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  eyebrow: { color: COLORS.primary, fontSize: 10, fontWeight: '800', letterSpacing: 1.1, marginBottom: 5 },
  title: { ...FONT.title, fontSize: 25 }, subtitle: { color: COLORS.textLight, fontSize: 12, marginTop: 5 },
  adminIcon: { width: 46, height: 46, borderRadius: 16, backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center' },
  hero: { backgroundColor: COLORS.navy, borderRadius: RADIUS.xl, padding: 20, marginBottom: 24, overflow: 'hidden' },
  heroLabel: { color: '#C8DEFA', fontSize: 10, fontWeight: '800', letterSpacing: 1 },
  heroValue: { color: '#fff', fontSize: 37, fontWeight: '800', marginTop: 7 },
  heroCaption: { color: 'rgba(255,255,255,0.7)', fontSize: 11, marginTop: 2 },
  heroMark: { position: 'absolute', right: 18, bottom: 15 },
  sectionTitle: { color: COLORS.text, fontSize: 16, fontWeight: '800', marginBottom: 12 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginBottom: 12 },
  statCard: { width: '48.2%', padding: 14, minHeight: 125 },
  statTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  statIcon: { width: 35, height: 35, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  statValue: { color: COLORS.text, fontSize: 21, fontWeight: '800' },
  statLabel: { color: COLORS.textLight, fontSize: 11, marginTop: 3 },
  statNote: { color: COLORS.success, fontSize: 10, marginTop: 4 },
  sectionTitleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  pendingPill: { backgroundColor: COLORS.warningBg, borderRadius: 20, paddingHorizontal: 9, paddingVertical: 5, marginBottom: 12 },
  pendingText: { color: COLORS.warning, fontSize: 10, fontWeight: '800' },
  operations: { padding: 15, marginBottom: 23 },
  operationRow: { flexDirection: 'row', alignItems: 'center' },
  operationIcon: { width: 37, height: 37, borderRadius: 12, backgroundColor: COLORS.warningBg, alignItems: 'center', justifyContent: 'center', marginRight: 11 },
  operationTitle: { color: COLORS.text, fontSize: 12, fontWeight: '800' },
  operationCaption: { color: COLORS.textLight, fontSize: 10, marginTop: 3 },
  operationValue: { color: COLORS.text, fontSize: 18, fontWeight: '800' },
  line: { height: 1, backgroundColor: COLORS.border, marginVertical: 14 },
  statusCard: { padding: 16 },
  statusItem: { marginBottom: 14 },
  statusLine: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 7 },
  statusName: { color: COLORS.text, fontSize: 12, textTransform: 'capitalize', fontWeight: '600' },
  statusCount: { color: COLORS.textLight, fontSize: 11 },
  track: { height: 7, borderRadius: 8, backgroundColor: COLORS.primaryMist, overflow: 'hidden' },
  progress: { height: 7, borderRadius: 8 },
  empty: { color: COLORS.textLight, fontSize: 12 },
});
