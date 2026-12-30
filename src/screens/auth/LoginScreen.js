import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, KeyboardAvoidingView, Platform, TouchableOpacity, ScrollView, StatusBar, Image, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Input from '../../components/Input';
import Button from '../../components/Button';
import AsyncStorage from '@react-native-async-storage/async-storage';
import logo from '../../../assets/onboarding/logo.png';
import SessionNotice from '../../components/SessionNotice';
import { useAuth } from '../../context/AuthContext';
import { COLORS } from '../../constants/theme';

export default function LoginScreen({ navigation }) {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const [remember, setRemember] = useState(true);

  useEffect(() => {
    AsyncStorage.getItem('medcare:email').then((v) => v && setEmail(v)).catch(() => {});
  }, []);

  const soon = (title, message) => (Platform.OS === 'web' ? setError(message) : Alert.alert(title, message));

  async function handleLogin() {
    setError('');
    if (!email.trim() || !password) { setError('Merci de renseigner votre adresse e-mail et votre mot de passe.'); return; }
    setLoading(true);
    try {
      if (remember) await AsyncStorage.setItem('medcare:email', email.trim().toLowerCase());
      else await AsyncStorage.removeItem('medcare:email');
      await login(email.trim().toLowerCase(), password); }
    catch (err) { setError(err.response?.data?.message || (err.request ? 'Serveur injoignable. Vérifiez votre connexion.' : 'Erreur de connexion.')); }
    finally { setLoading(false); }
  }

  return (
    <SafeAreaView style={styles.safe} edges={['left', 'right', 'bottom']}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.bg} />
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          <SessionNotice />
          <View style={styles.content}>
            <Image source={logo} resizeMode="contain" style={styles.logo} />
            <Text style={styles.title}>Connexion</Text>
            <Text style={styles.subtitle}>Accédez à votre espace personnel</Text>
            {['Google', 'Apple'].map((name) => (
              <TouchableOpacity key={name} style={styles.social} onPress={() => soon(name, `La connexion avec ${name} n’est pas encore disponible.`)}>
                <Ionicons name={`logo-${name.toLowerCase()}`} size={20} color={name === 'Google' ? '#EA4335' : '#000'} />
                <Text style={styles.socialText}>Continuer avec {name}</Text>
              </TouchableOpacity>
            ))}
            <Text style={styles.or}>Ou</Text>
            {error ? <View style={styles.errorBox}><Ionicons name="alert-circle" size={18} color={COLORS.danger}/><Text style={styles.errorText}>{error}</Text></View> : null}
            <Input icon="mail-outline" placeholder="Adresse e-mail" value={email} onChangeText={setEmail} autoCapitalize="none" autoComplete="email" keyboardType="email-address" />
            <Input icon="lock-closed-outline" placeholder="Mot de passe" value={password} onChangeText={setPassword} secureTextEntry autoComplete="password" onSubmitEditing={handleLogin} />
            <View style={styles.optionsRow}>
              <TouchableOpacity style={styles.remember} accessibilityRole="checkbox" accessibilityState={{ checked: remember }} onPress={() => setRemember(!remember)}>
                <Ionicons name={remember ? 'checkbox' : 'square-outline'} size={19} color={COLORS.primary} />
                <Text style={styles.small}>Se souvenir de moi</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => soon('Mot de passe oublié', 'La réinitialisation n’est pas encore disponible. Contactez le support MedCare.')}>
                <Text style={styles.link}>Mot de passe oublié ?</Text>
              </TouchableOpacity>
            </View>
            <Button title="Se connecter" onPress={handleLogin} loading={loading} />
            <View style={styles.signupRow}>
              <Text style={styles.small}>Vous n’avez pas de compte ?</Text>
              <TouchableOpacity onPress={() => navigation.navigate('Register', { role: 'patient' })}><Text style={styles.link}> S’inscrire</Text></TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 }, safe: { flex: 1, backgroundColor: '#fff' }, container: { flexGrow: 1, paddingBottom: 24 },
  content: { paddingHorizontal: 24 },
  logo: { width: 180, height: 100, alignSelf: 'center' },
  title: { color: COLORS.navy, fontSize: 24, fontWeight: '800', textAlign: 'center', marginTop: 14 },
  subtitle: { color: COLORS.navy, fontSize: 13, textAlign: 'center', marginTop: 4, marginBottom: 18 },
  social: { flexDirection: 'row', gap: 10, alignItems: 'center', justifyContent: 'center', minHeight: 48, borderRadius: 14, borderWidth: 1, borderColor: COLORS.border, marginBottom: 10 },
  socialText: { color: COLORS.navy, fontWeight: '700', fontSize: 14 },
  or: { textAlign: 'center', color: COLORS.textLight, marginVertical: 8 },
  optionsRow: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 },
  remember: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  small: { color: COLORS.navy, fontSize: 12 },
  link: { color: COLORS.primary, fontSize: 12, fontWeight: '800' },
  errorBox: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: COLORS.dangerBg, padding: 11, borderRadius: 12, marginBottom: 12 },
  errorText: { color: COLORS.danger, fontSize: 12, flex: 1 },
  signupRow: { flexDirection: 'row', justifyContent: 'center', marginTop: 20 },
});
