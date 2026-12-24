import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import Screen from '../../components/Screen';
import ScreenHeader from '../../components/ScreenHeader';
import Card from '../../components/Card';
import Badge from '../../components/Badge';
import Button from '../../components/Button';
import { pickDocument, takePhoto } from '../../utils/pickFile';
import {
  getMyVerification, uploadDocument, deleteDocument, submitVerification, openDocument,
  DOC_LABELS, REQUIRED_DOCS, STATUS_INFO, formatSize,
} from '../../services/verificationService';
import { COLORS, RADIUS, TONES } from '../../constants/theme';

const BANNERS = {
  incomplete: { icon: 'document-text-outline', tone: 'primary', title: 'Vérifiez votre statut de médecin', text: "Envoyez les 3 documents ci-dessous. Votre profil n'apparaîtra aux patients qu'après leur vérification par l'équipe Medcare." },
  pending: { icon: 'time-outline', tone: 'warning', title: "Dossier en cours d'examen", text: 'Votre dossier a été transmis. Vous serez notifié(e) dès qu’une décision sera prise. Il n’est plus modifiable pendant l’examen.' },
  approved: { icon: 'shield-checkmark', tone: 'success', title: 'Profil validé', text: 'Vos documents ont été vérifiés. Les patients peuvent vous consulter.' },
  rejected: { icon: 'alert-circle-outline', tone: 'danger', title: 'Dossier à corriger', text: 'Corrigez les documents concernés puis renvoyez votre dossier.' },
  suspended: { icon: 'ban-outline', tone: 'danger', title: 'Validation retirée', text: "Votre profil n'apparaît plus aux patients. Contactez l'administration pour en savoir plus." },
};

export default function DoctorVerificationScreen() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(null);
  const [consent, setConsent] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      setData(await getMyVerification());
      setError('');
    } catch (e) {
      setError(e.response?.data?.message || 'Impossible de charger votre dossier.');
    } finally {
      setRefreshing(false);
    }
  }, []);
  useFocusEffect(useCallback(() => { load(); }, [load]));

  const run = (key, fn) => async () => {
    setError(''); setNotice(''); setBusy(key);
    try { await fn(); } catch (e) { setError(e.response?.data?.message || e.message || 'Action impossible. Réessayez.'); } finally { setBusy(null); }
  };

  const add = (docType, picker) => run(docType, async () => {
    const f = await picker();
    if (!f) return;
    await uploadDocument({ docType, fileName: f.fileName, dataBase64: f.dataBase64 });
    await load();
  });
  const remove = (doc) => run(`del${doc.id}`, async () => { await deleteDocument(doc.id); await load(); });
  const view = (doc) => run(`open${doc.id}`, () => openDocument(doc.id));
  const submit = run('submit', async () => {
    await submitVerification();
    setConsent(false);
    setNotice('Dossier envoyé. Vous serez notifié(e) de la décision.');
    await load();
  });

  if (!data) {
    return (
      <Screen error={error}>
        {!error ? <ActivityIndicator color={COLORS.primary} style={{ marginTop: 60 }} /> : null}
      </Screen>
    );
  }

  const editable = ['incomplete', 'rejected'].includes(data.status);
  const docsOf = (t) => data.documents.filter((d) => d.doc_type === t);
  const complete = REQUIRED_DOCS.every((t) => docsOf(t).length > 0);
  const banner = BANNERS[data.status] || BANNERS.incomplete;
  const tone = TONES[banner.tone];
  const st = STATUS_INFO[data.status] || STATUS_INFO.incomplete;

  const DocCard = ({ type, required }) => {
    const docs = docsOf(type);
    const loading = busy === type;
    return (
      <Card>
        <View style={styles.cardHead}>
          <View style={{ flex: 1 }}>
            <Text style={styles.docTitle}>{DOC_LABELS[type]}</Text>
            <Text style={styles.hint}>{required ? 'Obligatoire' : 'Facultatif'} · PDF, JPEG ou PNG · 5 Mo maximum</Text>
          </View>
          {required ? (
            <Ionicons name={docs.length ? 'checkmark-circle' : 'ellipse-outline'} size={24} color={docs.length ? COLORS.success : COLORS.placeholder} />
          ) : null}
        </View>

        {docs.map((d) => (
          <View key={d.id} style={styles.file}>
            <Ionicons name={d.mime_type === 'application/pdf' ? 'document-text' : 'image'} size={20} color={COLORS.primary} />
            <View style={{ flex: 1, marginLeft: 10 }}>
              <Text style={styles.fileName} numberOfLines={1}>{d.original_name}</Text>
              <Text style={styles.hint}>{formatSize(d.size_bytes)}</Text>
            </View>
            <TouchableOpacity onPress={view(d)} hitSlop={8} style={styles.iconBtn} accessibilityLabel="Ouvrir le document">
              <Ionicons name="eye-outline" size={20} color={COLORS.primary} />
            </TouchableOpacity>
            {editable ? (
              <TouchableOpacity onPress={remove(d)} hitSlop={8} style={styles.iconBtn} accessibilityLabel="Supprimer le document">
                <Ionicons name="trash-outline" size={20} color={COLORS.danger} />
              </TouchableOpacity>
            ) : null}
          </View>
        ))}

        {editable ? (
          <View style={styles.actions}>
            <Button title={docs.length && type !== 'other' ? 'Remplacer' : 'Choisir un fichier'} icon="attach" variant="soft" small loading={loading} style={{ marginRight: 8 }} onPress={add(type, pickDocument)} />
            <Button title="Photo" icon="camera-outline" variant="outline" small disabled={loading} onPress={add(type, takePhoto)} />
          </View>
        ) : null}
      </Card>
    );
  };

  return (
    <Screen error={error} success={notice} refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }}>
      <ScreenHeader title="Vérification professionnelle" right={<Badge label={st.label} color={TONES[st.tone].fg} bg={TONES[st.tone].bg} />} />

      <View style={[styles.banner, { backgroundColor: tone.bg }]}>
        <Ionicons name={banner.icon} size={22} color={tone.fg} />
        <View style={{ flex: 1, marginLeft: 12 }}>
          <Text style={[styles.bannerTitle, { color: tone.fg }]}>{banner.title}</Text>
          <Text style={styles.bannerText}>{banner.text}</Text>
          {data.note && ['rejected', 'suspended'].includes(data.status) ? <Text style={styles.reason}>Motif : {data.note}</Text> : null}
        </View>
      </View>

      {REQUIRED_DOCS.map((t) => <DocCard key={t} type={t} required />)}
      <DocCard type="other" />

      <View style={styles.privacy}>
        <Ionicons name="lock-closed-outline" size={16} color={COLORS.textLight} />
        <Text style={styles.privacyText}>Vos documents sont confidentiels : seuls vous et les administrateurs Medcare habilités peuvent les ouvrir.</Text>
      </View>

      {editable ? (
        <>
          <TouchableOpacity onPress={() => setConsent((c) => !c)} activeOpacity={0.8} style={styles.consent} accessibilityRole="checkbox" accessibilityState={{ checked: consent }}>
            <Ionicons name={consent ? 'checkbox' : 'square-outline'} size={24} color={consent ? COLORS.primary : COLORS.placeholder} />
            <Text style={styles.consentText}>J'autorise Medcare à conserver ces documents afin de vérifier mon identité et mon inscription à l'Ordre des médecins.</Text>
          </TouchableOpacity>
          <Button title="Envoyer pour vérification" icon="send" onPress={submit} loading={busy === 'submit'} disabled={!complete || !consent} />
          {!complete ? <Text style={styles.missing}>Ajoutez les 3 documents obligatoires pour pouvoir envoyer votre dossier.</Text> : null}
        </>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  banner: { flexDirection: 'row', borderRadius: RADIUS.lg, padding: 16, marginBottom: 16 },
  bannerTitle: { fontSize: 15, fontWeight: '700' },
  bannerText: { fontSize: 13, color: COLORS.text, marginTop: 4, lineHeight: 18 },
  reason: { fontSize: 13, color: COLORS.danger, fontWeight: '600', marginTop: 8, lineHeight: 18 },
  cardHead: { flexDirection: 'row', alignItems: 'center' },
  docTitle: { fontSize: 15, fontWeight: '700', color: COLORS.text },
  hint: { fontSize: 12, color: COLORS.textLight, marginTop: 2 },
  file: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.primaryMist, borderRadius: RADIUS.md, padding: 10, marginTop: 10 },
  fileName: { fontSize: 13, fontWeight: '600', color: COLORS.text },
  iconBtn: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  actions: { flexDirection: 'row', marginTop: 12 },
  privacy: { flexDirection: 'row', alignItems: 'center', marginBottom: 16, paddingHorizontal: 4 },
  privacyText: { flex: 1, fontSize: 12, color: COLORS.textLight, marginLeft: 8, lineHeight: 17 },
  consent: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 16, paddingHorizontal: 4 },
  consentText: { flex: 1, marginLeft: 10, fontSize: 13, color: COLORS.text, lineHeight: 18 },
  missing: { textAlign: 'center', fontSize: 12, color: COLORS.textLight, marginTop: 10 },
});
