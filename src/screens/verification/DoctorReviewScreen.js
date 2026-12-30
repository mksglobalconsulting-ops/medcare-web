import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import Screen from '../../components/Screen';
import Card from '../../components/Card';
import Badge from '../../components/Badge';
import Button from '../../components/Button';
import Input from '../../components/Input';
import Avatar from '../../components/Avatar';
import { getDoctorVerification, reviewDoctor, openDocument, DOC_LABELS, REQUIRED_DOCS, STATUS_INFO, formatSize } from '../../services/verificationService';
import { COLORS, FONT, RADIUS, TONES } from '../../constants/theme';

const CONFIRM_TEXT = {
  approve: 'Confirmer : ce médecin sera visible des patients.',
  reject: 'Confirmer le refus : le médecin verra votre motif et pourra corriger son dossier.',
  suspend: 'Confirmer la suspension : le médecin disparaît immédiatement des orientations.',
};

/** Écran de l'administrateur : examiner les documents d'un médecin, puis approuver, refuser ou suspendre. */
export default function DoctorReviewScreen({ route }) {
  const { doctorId } = route.params;
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [note, setNote] = useState('');
  const [confirm, setConfirm] = useState(null);
  const [busy, setBusy] = useState(null);

  const load = useCallback(async () => {
    try {
      setData(await getDoctorVerification(doctorId));
    } catch (e) {
      setError(e.response?.data?.message || 'Impossible de charger le dossier.');
    }
  }, [doctorId]);
  useFocusEffect(useCallback(() => { load(); }, [load]));

  const open = (doc) => async () => {
    setError('');
    try { await openDocument(doc.id); } catch (e) { setError(e.response?.data?.message || "Impossible d'ouvrir le document."); }
  };

  async function decide(decision) {
    setError(''); setNotice('');
    if ((decision === 'reject' || decision === 'suspend') && !note.trim()) {
      setConfirm(null);
      return setError('Indiquez un motif : il sera transmis au médecin.');
    }
    setBusy(decision);
    try {
      await reviewDoctor(doctorId, decision, note.trim());
      setNotice(decision === 'approve' ? 'Médecin validé. Il est notifié.' : decision === 'reject' ? 'Dossier refusé. Le médecin est notifié avec votre motif.' : 'Médecin suspendu.');
      setConfirm(null); setNote('');
      await load();
    } catch (e) {
      setError(e.response?.data?.message || 'Action impossible.');
    } finally {
      setBusy(null);
    }
  }

  if (!data) return <Screen error={error}>{!error ? <ActivityIndicator color={COLORS.primary} style={{ marginTop: 60 }} /> : null}</Screen>;

  const d = data.doctor;
  const st = STATUS_INFO[data.status] || STATUS_INFO.incomplete;
  const have = new Set(data.documents.map((x) => x.doc_type));
  const canApprove = ['pending', 'suspended'].includes(data.status) && REQUIRED_DOCS.every((t) => have.has(t));
  const canReject = data.status === 'pending';
  const canSuspend = data.status === 'approved';
  const needsNote = confirm === 'reject' || confirm === 'suspend';

  return (
    <Screen error={error} success={notice}>
      <Card>
        <View style={styles.head}>
          <Avatar name={d.name} size={52} tone="dark" />
          <View style={{ flex: 1, marginLeft: 12 }}>
            <Text style={styles.name}>{d.name}</Text>
            <Text style={styles.spec}>{d.specialization}</Text>
          </View>
          <Badge label={st.label} color={TONES[st.tone].fg} bg={TONES[st.tone].bg} />
        </View>
        <Text style={styles.line}>N° d'ordre déclaré : <Text style={styles.bold}>{d.license_number || '—'}</Text></Text>
        <Text style={styles.line}>{d.experience_years} an(s) d'expérience · {d.consultation_fee} FCFA</Text>
        <Text style={styles.line}>{d.email}{d.phone ? ` · ${d.phone}` : ''}</Text>
        {data.note ? <Text style={styles.reason}>Dernier motif : {data.note}</Text> : null}
      </Card>

      <Text style={[FONT.h2, { marginBottom: 10 }]}>Documents</Text>
      {[...REQUIRED_DOCS, 'other'].map((t) => {
        const docs = data.documents.filter((x) => x.doc_type === t);
        if (!docs.length && t === 'other') return null;
        return (
          <Card key={t}>
            <Text style={styles.docTitle}>{DOC_LABELS[t]}</Text>
            {docs.length === 0 ? (
              <Text style={styles.missing}>Non fourni</Text>
            ) : (
              docs.map((doc) => (
                <View key={doc.id} style={styles.file}>
                  <Ionicons name={doc.mime_type === 'application/pdf' ? 'document-text' : 'image'} size={20} color={COLORS.primary} />
                  <View style={{ flex: 1, marginLeft: 10 }}>
                    <Text style={styles.fileName} numberOfLines={1}>{doc.original_name}</Text>
                    <Text style={styles.hint}>{formatSize(doc.size_bytes)}</Text>
                  </View>
                  <Button title="Ouvrir" icon="open-outline" variant="soft" small onPress={open(doc)} />
                </View>
              ))
            )}
          </Card>
        );
      })}

      {data.status === 'pending' ? (
        <View style={styles.checklist}>
          <Text style={styles.checkTitle}>Avant d'approuver, contrôlez</Text>
          <Text style={styles.checkItem}>• le nom est identique sur la pièce d'identité, le diplôme et la carte de l'Ordre ;</Text>
          <Text style={styles.checkItem}>• le numéro d'ordre déclaré correspond au document ;</Text>
          <Text style={styles.checkItem}>• les documents sont lisibles, complets et non retouchés ;</Text>
          <Text style={styles.checkItem}>• l'inscription est confirmée auprès de l'Ordre des médecins de votre pays.</Text>
        </View>
      ) : null}

      {canApprove || canReject || canSuspend ? (
        <Card>
          <Text style={styles.docTitle}>Décision</Text>
          {needsNote || canReject || canSuspend ? (
            <View style={{ marginTop: 10 }}>
              <Input label={confirm === 'approve' ? 'Commentaire (facultatif)' : 'Motif (obligatoire pour un refus ou une suspension)'} value={note} onChangeText={setNote} multiline placeholder="Ex. : diplôme illisible, merci de renvoyer un scan net." />
            </View>
          ) : null}

          {confirm ? (
            <>
              <Text style={styles.confirm}>{CONFIRM_TEXT[confirm]}</Text>
              <View style={styles.row}>
                <Button title="Confirmer" variant={confirm === 'approve' ? 'success' : 'danger'} loading={busy === confirm} style={{ flex: 1, marginRight: 8 }} onPress={() => decide(confirm)} />
                <Button title="Annuler" variant="outline" style={{ flex: 1 }} disabled={!!busy} onPress={() => setConfirm(null)} />
              </View>
            </>
          ) : (
            <View style={styles.row}>
              {canApprove ? <Button title={data.status === 'suspended' ? 'Réintégrer' : 'Approuver'} icon="checkmark" variant="success" style={{ flex: 1, marginRight: canReject || canSuspend ? 8 : 0 }} onPress={() => setConfirm('approve')} /> : null}
              {canReject ? <Button title="Refuser" icon="close" variant="outline" style={{ flex: 1 }} onPress={() => setConfirm('reject')} /> : null}
              {canSuspend ? <Button title="Suspendre" icon="ban-outline" variant="danger" style={{ flex: 1 }} onPress={() => setConfirm('suspend')} /> : null}
            </View>
          )}
        </Card>
      ) : (
        <Text style={styles.info}>
          {data.status === 'incomplete' ? "Le médecin n'a pas encore envoyé son dossier." : data.status === 'rejected' ? 'En attente de la correction du dossier par le médecin.' : ''}
        </Text>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  name: { fontSize: 17, fontWeight: '700', color: COLORS.text },
  spec: { fontSize: 13, fontWeight: '600', color: COLORS.primary },
  line: { fontSize: 13, color: COLORS.textLight, marginTop: 3 },
  bold: { color: COLORS.text, fontWeight: '700' },
  reason: { fontSize: 13, color: COLORS.danger, fontWeight: '600', marginTop: 10 },
  docTitle: { fontSize: 14, fontWeight: '700', color: COLORS.text },
  missing: { fontSize: 13, color: COLORS.danger, marginTop: 6, fontWeight: '600' },
  file: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.primaryMist, borderRadius: RADIUS.md, padding: 10, marginTop: 10 },
  fileName: { fontSize: 13, fontWeight: '600', color: COLORS.text },
  hint: { fontSize: 12, color: COLORS.textLight, marginTop: 2 },
  checklist: { backgroundColor: COLORS.warningBg, borderRadius: RADIUS.lg, padding: 14, marginBottom: 14 },
  checkTitle: { fontSize: 13, fontWeight: '700', color: COLORS.warning, marginBottom: 6 },
  checkItem: { fontSize: 13, color: COLORS.text, lineHeight: 19 },
  row: { flexDirection: 'row', marginTop: 12 },
  confirm: { fontSize: 13, color: COLORS.text, marginTop: 4, lineHeight: 18, fontWeight: '600' },
  info: { textAlign: 'center', color: COLORS.textLight, fontSize: 13, marginTop: 8 },
});
