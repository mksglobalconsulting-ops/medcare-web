import React, { useState } from 'react';
import { View, Text, StyleSheet, KeyboardAvoidingView, Platform, TouchableOpacity, ScrollView, StatusBar } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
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
    if (!email.trim() || !password) { setError('Merci de renseigner votre adresse e-mail et votre mot de passe.'); return; }
    setLoading(true);
    try { await login(email.trim().toLowerCase(), password); }
    catch (err) { setError(err.response?.data?.message || (err.request ? 'Serveur injoignable. Vérifiez votre connexion.' : 'Erreur de connexion.')); }
    finally { setLoading(false); }
  }

  return (
    <SafeAreaView style={styles.safe} edges={['left', 'right', 'bottom']}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.bg} />
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          <SessionNotice />
          <View style={styles.brandPanel}>
            <View style={styles.brandGlow} />
            <Logo variant="full" size={154} />
            <Text style={styles.tagline}>Votre santé, notre priorité</Text>
            <View style={styles.trustLine}><Ionicons name="shield-checkmark" size={13} color={COLORS.success}/><Text style={styles.trustText}>Un espace de santé sûr et confidentiel</Text></View>
          </View>

          <View style={styles.content}>
            <Text style={styles.title}>Connexion</Text>
            <Text style={styles.subtitle}>Accédez à votre espace personnel MedCare.</Text>
            {error ? <View style={styles.errorBox}><Ionicons name="alert-circle" size={18} color={COLORS.danger}/><Text style={styles.errorText}>{error}</Text></View> : null}
            <View style={styles.formCard}>
              <Input label="Adresse e-mail" icon="mail-outline" placeholder="exemple@email.com" value={email} onChangeText={setEmail} autoCapitalize="none" autoComplete="email" keyboardType="email-address" returnKeyType="next" />
              <Input label="Mot de passe" icon="lock-closed-outline" placeholder="Votre mot de passe" value={password} onChangeText={setPassword} secureTextEntry autoComplete="password" onSubmitEditing={handleLogin} />
              <View style={styles.optionsRow}>
                <View style={styles.remember}>
                  <View style={[styles.checkbox, styles.checkboxOn]}><Ionicons name="checkmark" size={12} color="#fff"/></View>
                  <Text style={styles.rememberText}>Session conservée sur cet appareil</Text>
                </View>
                <View style={styles.encrypted}><Ionicons name="lock-closed" size={11} color={COLORS.textLight}/><Text style={styles.encryptedText}>Connexion sécurisée</Text></View>
              </View>
              <Button title="Se connecter" icon="arrow-forward" onPress={handleLogin} loading={loading} style={styles.submit}/>
            </View>
            <View style={styles.signupRow}><Text style={styles.signupText}>Vous n'avez pas encore de compte ?</Text><TouchableOpacity onPress={() => navigation.navigate('Register', { role: 'patient' })}><Text style={styles.signupLink}> S'inscrire</Text></TouchableOpacity></View>
            <View style={styles.roleRow}>
              <TouchableOpacity style={styles.roleLink} onPress={() => navigation.navigate('Register', { role: 'patient' })}><Ionicons name="person-outline" size={15} color={COLORS.primary}/><Text style={styles.roleText}>Compte patient</Text></TouchableOpacity>
              <View style={styles.roleDivider}/>
              <TouchableOpacity style={styles.roleLink} onPress={() => navigation.navigate('Register', { role: 'doctor' })}><Ionicons name="medkit-outline" size={15} color={COLORS.primary}/><Text style={styles.roleText}>Compte médecin</Text></TouchableOpacity>
            </View>
            <Text style={styles.footer}>MEDCARE  •  LA SANTÉ, PLUS PROCHE DE VOUS</Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 }, safe: { flex: 1, backgroundColor: COLORS.bg }, container: { flexGrow: 1, paddingBottom: 26 },
  brandPanel: { minHeight: 235, alignItems: 'center', justifyContent: 'center', backgroundColor: '#EAF3FF', borderBottomLeftRadius: 30, borderBottomRightRadius: 30, overflow: 'hidden', paddingTop: 14, paddingBottom: 22 },
  brandGlow: { position: 'absolute', width: 260, height: 260, borderRadius: 130, backgroundColor: 'rgba(255,255,255,0.55)', top: -145, right: -65 },
  tagline: { color: COLORS.navy, fontSize: 13, fontWeight: '700', marginTop: -3 },
  trustLine: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: 'rgba(255,255,255,0.82)', paddingHorizontal: 12, paddingVertical: 7, borderRadius: 20, marginTop: 14 },
  trustText: { color: COLORS.textLight, fontSize: 10, fontWeight: '700' },
  content: { paddingHorizontal: 23, paddingTop: 24 },
  title: { color: COLORS.navy, fontSize: 27, fontWeight: '900', letterSpacing: -0.7, textAlign: 'center' },
  subtitle: { color: COLORS.textLight, fontSize: 12, textAlign: 'center', marginTop: 5, marginBottom: 19 },
  formCard: { backgroundColor: '#fff', borderRadius: 21, borderWidth: 1, borderColor: '#EAF0F7', padding: 17, ...SHADOW.card },
  optionsRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: -1, marginBottom: 17 },
  remember: { flexDirection: 'row', alignItems: 'center', gap: 7 }, checkbox: { width: 16, height: 16, borderRadius: 4, borderWidth: 1.2, borderColor: '#B8C7D9', alignItems: 'center', justifyContent: 'center' }, checkboxOn: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  rememberText: { color: COLORS.textLight, fontSize: 10, fontWeight: '600' }, encrypted: { flexDirection: 'row', alignItems: 'center', gap: 4 }, encryptedText: { color: COLORS.textLight, fontSize: 9, fontWeight: '600' },
  submit: { minHeight: 52, borderRadius: 14 },
  errorBox: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: COLORS.dangerBg, padding: 11, borderRadius: 12, marginBottom: 13 }, errorText: { color: COLORS.danger, fontSize: 12, flex: 1, lineHeight: 17 },
  signupRow: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginTop: 22 }, signupText: { color: COLORS.textLight, fontSize: 11 }, signupLink: { color: COLORS.primary, fontSize: 12, fontWeight: '900' },
  roleRow: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 17, marginTop: 15 }, roleLink: { flexDirection: 'row', alignItems: 'center', gap: 6 }, roleText: { color: COLORS.textLight, fontSize: 10, fontWeight: '700' }, roleDivider: { width: 1, height: 15, backgroundColor: COLORS.border },
  footer: { color: '#9AAAC0', fontSize: 8, fontWeight: '800', letterSpacing: 1, textAlign: 'center', marginTop: 22 },
});
