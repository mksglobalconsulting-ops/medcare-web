import React, { useState } from 'react';
import { View, Text, StyleSheet, KeyboardAvoidingView, Platform, TouchableOpacity, ScrollView, StatusBar } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import Input from '../../components/Input';
import Button from '../../components/Button';
import Logo from '../../components/Logo';
import SessionNotice from '../../components/SessionNotice';
import { useAuth } from '../../context/AuthContext';
import { COLORS, SHADOW } from '../../constants/theme';

export default function LoginScreen({ navigation }) {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleLogin() {
    setError('');
    if (!email.trim() || !password) { setError('Merci de renseigner votre email et votre mot de passe.'); return; }
    setLoading(true);
    try { await login(email.trim().toLowerCase(), password); }
    catch (err) { setError(err.response?.data?.message || (err.request ? 'Serveur injoignable. Vérifiez votre connexion.' : 'Erreur de connexion.')); }
    finally { setLoading(false); }
  }

  return (
    <SafeAreaView style={styles.safe} edges={['left', 'right', 'bottom']}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.bg} />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          <SessionNotice />
          <LinearGradient colors={['#EAF3FF', '#F6FAFF', '#F4F7FB']} style={styles.hero}>
            <View style={styles.orbOne} /><View style={styles.orbTwo} />
            <Logo variant="full" size={142} />
            <View style={styles.trustPill}><Ionicons name="shield-checkmark" size={14} color={COLORS.success} /><Text style={styles.trustText}>Votre santé, en toute confiance</Text></View>
          </LinearGradient>
          <View style={styles.content}>
            <Text style={styles.eyebrow}>ESPACE PERSONNEL</Text>
            <Text style={styles.title}>Heureux de vous revoir.</Text>
            <Text style={styles.subtitle}>Connectez-vous pour retrouver vos soins, vos rendez-vous et votre équipe médicale.</Text>
            {error ? <View style={styles.errorBox}><Ionicons name="alert-circle" size={18} color={COLORS.danger} /><Text style={styles.errorText}>{error}</Text></View> : null}
            <View style={styles.formCard}>
              <Input label="Adresse e-mail" icon="mail-outline" placeholder="exemple@email.com" value={email} onChangeText={setEmail} autoCapitalize="none" autoComplete="email" keyboardType="email-address" />
              <Input label="Mot de passe" icon="lock-closed-outline" placeholder="Votre mot de passe" value={password} onChangeText={setPassword} secureTextEntry autoComplete="password" />
              <View style={styles.secureRow}><Text style={styles.secureCaption}>Accès sécurisé à votre compte</Text><Ionicons name="lock-closed" size={13} color={COLORS.textLight} /></View>
              <Button title="Se connecter" icon="arrow-forward" onPress={handleLogin} loading={loading} style={styles.submit} />
            </View>
            <View style={styles.bottomLine}><Text style={styles.bottomText}>Nouveau sur MedCare ?</Text><TouchableOpacity onPress={() => navigation.navigate('Register', { role: 'patient' })}><Text style={styles.linkBold}>Créer un compte</Text></TouchableOpacity></View>
            <View style={styles.roleLinks}>
              <TouchableOpacity style={styles.roleLink} onPress={() => navigation.navigate('Register', { role: 'patient' })}><Ionicons name="person-outline" size={15} color={COLORS.primary} /><Text style={styles.roleText}>Patient</Text></TouchableOpacity>
              <View style={styles.roleDivider} />
              <TouchableOpacity style={styles.roleLink} onPress={() => navigation.navigate('Register', { role: 'doctor' })}><Ionicons name="medkit-outline" size={15} color={COLORS.primary} /><Text style={styles.roleText}>Professionnel de santé</Text></TouchableOpacity>
            </View>
            <Text style={styles.footer}>MEDCARE  •  LA SANTÉ, PLUS PROCHE DE VOUS</Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg }, container: { flexGrow: 1, paddingBottom: 28 },
  hero: { minHeight: 205, alignItems: 'center', justifyContent: 'center', overflow: 'hidden', paddingTop: 8, paddingBottom: 22, borderBottomLeftRadius: 30, borderBottomRightRadius: 30 },
  orbOne: { position: 'absolute', width: 190, height: 190, borderRadius: 95, backgroundColor: 'rgba(255,255,255,0.48)', top: -105, right: -30 },
  orbTwo: { position: 'absolute', width: 120, height: 120, borderRadius: 60, backgroundColor: 'rgba(25,169,199,0.08)', bottom: -60, left: -20 },
  trustPill: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: 'rgba(255,255,255,0.86)', paddingHorizontal: 12, paddingVertical: 7, borderRadius: 30, marginTop: 5 },
  trustText: { color: COLORS.textLight, fontSize: 11, fontWeight: '700' }, content: { paddingHorizontal: 24, paddingTop: 26 },
  eyebrow: { color: COLORS.primary, fontSize: 10, fontWeight: '800', letterSpacing: 1.8, marginBottom: 8 },
  title: { color: COLORS.text, fontSize: 29, lineHeight: 35, fontWeight: '800', letterSpacing: -0.9 },
  subtitle: { color: COLORS.textLight, fontSize: 14, lineHeight: 21, marginTop: 8, marginBottom: 20 },
  formCard: { backgroundColor: '#FFFFFF', borderRadius: 22, padding: 18, ...SHADOW.card, borderWidth: 1, borderColor: '#EDF2F8' },
  secureRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', gap: 6, marginTop: -3, marginBottom: 16 },
  secureCaption: { color: COLORS.textLight, fontSize: 11, fontWeight: '600' }, submit: { marginTop: 2, borderRadius: 15, minHeight: 54 },
  errorBox: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: COLORS.dangerBg, padding: 12, borderRadius: 12, marginBottom: 14 },
  errorText: { color: COLORS.danger, fontSize: 13, flex: 1, lineHeight: 18 },
  bottomLine: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 5, marginTop: 24 },
  bottomText: { color: COLORS.textLight, fontSize: 13 }, linkBold: { color: COLORS.primary, fontSize: 13, fontWeight: '800' },
  roleLinks: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginTop: 16, gap: 18 },
  roleLink: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 7 }, roleText: { color: COLORS.textLight, fontSize: 12, fontWeight: '700' },
  roleDivider: { width: 1, height: 17, backgroundColor: COLORS.border },
  footer: { textAlign: 'center', color: '#A4B2C4', fontSize: 9, fontWeight: '800', letterSpacing: 1.2, marginTop: 22 },
});
