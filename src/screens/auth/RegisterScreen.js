import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, KeyboardAvoidingView, Platform, StatusBar } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Screen from '../../components/Screen';
import Input from '../../components/Input';
import Select from '../../components/Select';
import Button from '../../components/Button';
import Logo from '../../components/Logo';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuth } from '../../context/AuthContext';
import { COLORS, SHADOW } from '../../constants/theme';

// Les libellés de spécialité sont partagés avec le service d'orientation IA.
export const SPECIALTIES = ['Médecine générale', 'Pédiatrie', 'Gynécologie', 'Cardiologie', 'Dermatologie', 'Gastro-entérologie', 'Neurologie', 'ORL', 'Ophtalmologie', 'Pneumologie', 'Psychiatrie', 'Traumatologie / Orthopédie', 'Urologie', 'Endocrinologie'];

export default function RegisterScreen({ route, navigation }) {
  const role = route.params?.role === 'doctor' ? 'doctor' : 'patient';
  const { register } = useAuth();
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '', specialization: '', licenseNumber: '', experienceYears: '', consultationFee: '', age: '', gender: '', address: '', history: '', allergies: '', disability: '', other: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const update = (field, value) => setForm((f) => ({ ...f, [field]: value }));

  async function handleSubmit() {
    setError('');
    if (!form.name.trim() || !form.email.trim() || !form.password) { setError('Merci de remplir les champs obligatoires.'); return; }
    if (form.password.length < 8) { setError('Le mot de passe doit contenir au moins 8 caractères.'); return; }
    if (role === 'doctor' && (!form.specialization || !form.licenseNumber.trim())) { setError("La spécialité et le numéro d'ordre sont requis pour un médecin."); return; }
    setLoading(true);
    try {
      const created = await register({ ...form, email: form.email.trim().toLowerCase(), role });
      if (role === 'patient') {
        const { history, allergies, disability, other, age } = form;
        await AsyncStorage.setItem(`medcare:profil:${created.id}`, JSON.stringify({ history, allergies, disability, other, age, ageDate: new Date().toISOString() })).catch(() => {});
      }
    }
    catch (err) { setError(err.response?.data?.message || "Erreur lors de l'inscription."); }
    finally { setLoading(false); }
  }

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.bg} />
      <Screen error={error} contentStyle={styles.content}>
        <View style={styles.brandRow}>
          <View style={styles.brandLogo}><Logo variant="mark" size={34} /></View>
          <View style={styles.brandCopy}><Text style={styles.brandName}>MEDCARE</Text><Text style={styles.brandCaption}>VOTRE SANTÉ, NOTRE PRIORITÉ</Text></View>
          <View style={styles.secureTag}><Ionicons name="shield-checkmark" size={13} color={COLORS.success} /><Text style={styles.secureText}>Sécurisé</Text></View>
        </View>
        <View style={styles.intro}>
          <Text style={styles.eyebrow}>REJOIGNEZ NOTRE COMMUNAUTÉ</Text>
          <Text style={styles.title}>Créer votre compte.</Text>
          <Text style={styles.subtitle}>Un profil, des soins plus simples et un accompagnement médical à portée de main.</Text>
        </View>
        <View style={styles.roleCard}>
          <Text style={styles.roleLabel}>JE SOUHAITE M'INSCRIRE COMME</Text>
          <View style={styles.roleSwitch}>
            <TouchableOpacity activeOpacity={0.85} onPress={() => navigation.setParams({ role: 'patient' })} style={[styles.roleOption, role === 'patient' && styles.roleActive]}><Ionicons name="person-outline" size={18} color={role === 'patient' ? '#FFFFFF' : COLORS.textLight} /><Text style={[styles.roleOptionText, role === 'patient' && styles.roleOptionTextActive]}>Patient</Text></TouchableOpacity>
            <TouchableOpacity activeOpacity={0.85} onPress={() => navigation.setParams({ role: 'doctor' })} style={[styles.roleOption, role === 'doctor' && styles.roleActive]}><Ionicons name="medkit-outline" size={18} color={role === 'doctor' ? '#FFFFFF' : COLORS.textLight} /><Text style={[styles.roleOptionText, role === 'doctor' && styles.roleOptionTextActive]}>Médecin</Text></TouchableOpacity>
          </View>
        </View>
        <View style={styles.sectionHeader}><View style={styles.sectionIcon}><Ionicons name="person-circle-outline" size={18} color={COLORS.primary} /></View><View><Text style={styles.sectionTitle}>Informations du compte</Text><Text style={styles.sectionHint}>Les champs marqués sont nécessaires à votre profil.</Text></View></View>
        <View style={styles.formCard}>
          <Input label="Nom complet *" icon="person-outline" placeholder="Votre nom et prénom" value={form.name} onChangeText={(v) => update('name', v)} autoCapitalize="words" />
          <Input label="Téléphone" icon="call-outline" placeholder="+237 ..." value={form.phone} onChangeText={(v) => update('phone', v)} keyboardType="phone-pad" />
          <Input label="Adresse e-mail *" icon="mail-outline" placeholder="exemple@email.com" value={form.email} onChangeText={(v) => update('email', v)} autoCapitalize="none" keyboardType="email-address" />
          <Input label="Mot de passe * (8 caractères minimum)" icon="lock-closed-outline" placeholder="Choisissez un mot de passe" value={form.password} onChangeText={(v) => update('password', v)} secureTextEntry />
        </View>
        {role === 'patient' ? (
          <View style={styles.formCard}>
            <Text style={styles.sectionTitle}>Vos antécédents médicaux</Text>
            <Text style={styles.sectionHint}>Écrivez « Aucun » si vous n’en avez pas.</Text>
            <Input label="Antécédents et maladies chroniques" value={form.history} onChangeText={(v) => update('history', v)} multiline />
            <Input label="Allergies" value={form.allergies} onChangeText={(v) => update('allergies', v)} multiline />
            <Input label="Handicap" value={form.disability} onChangeText={(v) => update('disability', v)} multiline />
            <Input label="Autres particularités de santé" value={form.other} onChangeText={(v) => update('other', v)} multiline />
          </View>
        ) : null}
        {role === 'doctor' ? <>
          <View style={styles.sectionHeader}><View style={styles.sectionIcon}><Ionicons name="briefcase-outline" size={18} color={COLORS.primary} /></View><View><Text style={styles.sectionTitle}>Profil professionnel</Text><Text style={styles.sectionHint}>Ces informations permettent de vérifier votre profil.</Text></View></View>
          <View style={styles.formCard}>
            <Select label="Spécialité *" placeholder="Choisir une spécialité" selectedValue={form.specialization} onValueChange={(v) => update('specialization', v)} items={SPECIALTIES.map((s) => ({ label: s, value: s }))} />
            <Input label="Numéro d'ordre des médecins *" icon="id-card-outline" placeholder="Votre numéro professionnel" value={form.licenseNumber} onChangeText={(v) => update('licenseNumber', v)} autoCapitalize="characters" />
            <Input label="Années d'expérience" icon="ribbon-outline" placeholder="Ex. 5" value={form.experienceYears} onChangeText={(v) => update('experienceYears', v)} keyboardType="numeric" />
            <Input label="Tarif de consultation (FCFA)" icon="cash-outline" placeholder="Ex. 10 000" value={form.consultationFee} onChangeText={(v) => update('consultationFee', v)} keyboardType="numeric" />
          </View>
          <View style={styles.infoNote}><Ionicons name="information-circle-outline" size={18} color={COLORS.primary} /><Text style={styles.infoText}>Après votre inscription, vous pourrez transmettre vos documents professionnels. Votre profil sera visible après vérification.</Text></View>
        </> : <>
          <View style={styles.sectionHeader}><View style={styles.sectionIcon}><Ionicons name="heart-outline" size={18} color={COLORS.primary} /></View><View><Text style={styles.sectionTitle}>Informations personnelles</Text><Text style={styles.sectionHint}>Pour mieux préparer votre accompagnement.</Text></View></View>
          <View style={styles.formCard}>
            <Input label="Âge" icon="calendar-outline" placeholder="Votre âge" value={form.age} onChangeText={(v) => update('age', v)} keyboardType="numeric" />
            <Select label="Sexe" placeholder="Choisir" selectedValue={form.gender} onValueChange={(v) => update('gender', v)} items={[{ label: 'Homme', value: 'Homme' }, { label: 'Femme', value: 'Femme' }, { label: 'Autre', value: 'Autre' }]} />
            <Input label="Adresse / Ville" icon="location-outline" placeholder="Votre ville de résidence" value={form.address} onChangeText={(v) => update('address', v)} />
          </View>
        </>}
        <Button title="Créer mon compte" icon="arrow-forward" onPress={handleSubmit} loading={loading} style={styles.submit} />
        <View style={styles.loginRow}><Text style={styles.loginText}>Vous avez déjà un compte ?</Text><TouchableOpacity onPress={() => navigation.navigate('Login')}><Text style={styles.loginLink}> Se connecter</Text></TouchableOpacity></View>
        <Text style={styles.legal}>En continuant, vous créez votre espace personnel MedCare.</Text>
      </Screen>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 }, content: { paddingHorizontal: 22, paddingTop: 18, paddingBottom: 40 },
  brandRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 28 }, brandLogo: { width: 42, height: 42, borderRadius: 14, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center', ...SHADOW.card },
  brandCopy: { marginLeft: 10, flex: 1 }, brandName: { color: COLORS.navy, fontWeight: '900', fontSize: 14, letterSpacing: 1.5 }, brandCaption: { color: COLORS.textLight, fontWeight: '700', fontSize: 8, letterSpacing: 0.8, marginTop: 2 },
  secureTag: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: COLORS.successBg, borderRadius: 30, paddingHorizontal: 10, paddingVertical: 7 }, secureText: { color: COLORS.success, fontSize: 10, fontWeight: '800' },
  intro: { marginBottom: 22 }, eyebrow: { color: COLORS.primary, fontSize: 10, fontWeight: '800', letterSpacing: 1.5, marginBottom: 8 }, title: { color: COLORS.text, fontSize: 29, fontWeight: '800', letterSpacing: -0.8 }, subtitle: { color: COLORS.textLight, fontSize: 13, lineHeight: 20, marginTop: 7 },
  roleCard: { backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#EAF0F7', borderRadius: 18, padding: 14, marginBottom: 24, ...SHADOW.card }, roleLabel: { color: COLORS.textLight, fontSize: 9, fontWeight: '800', letterSpacing: 1.1, marginBottom: 11 },
  roleSwitch: { flexDirection: 'row', backgroundColor: '#F1F5FA', borderRadius: 13, padding: 4, gap: 5 }, roleOption: { flex: 1, minHeight: 43, borderRadius: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 }, roleActive: { backgroundColor: COLORS.primary, ...SHADOW.raised }, roleOptionText: { color: COLORS.textLight, fontSize: 13, fontWeight: '700' }, roleOptionTextActive: { color: '#FFFFFF' },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 12, marginTop: 2 }, sectionIcon: { width: 34, height: 34, borderRadius: 11, backgroundColor: COLORS.primarySoft, alignItems: 'center', justifyContent: 'center' }, sectionTitle: { color: COLORS.text, fontSize: 14, fontWeight: '800' }, sectionHint: { color: COLORS.textLight, fontSize: 10, marginTop: 2 },
  formCard: { backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#EAF0F7', borderRadius: 19, padding: 16, marginBottom: 22, ...SHADOW.card }, infoNote: { flexDirection: 'row', gap: 9, alignItems: 'flex-start', backgroundColor: COLORS.infoBg, borderRadius: 13, padding: 12, marginTop: -8, marginBottom: 20 }, infoText: { flex: 1, color: COLORS.primaryDark, fontSize: 11, lineHeight: 17 },
  submit: { borderRadius: 15, minHeight: 54 }, loginRow: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginTop: 22 }, loginText: { color: COLORS.textLight, fontSize: 12 }, loginLink: { color: COLORS.primary, fontSize: 12, fontWeight: '800' }, legal: { textAlign: 'center', color: '#A4B2C4', fontSize: 10, marginTop: 18 },
});
