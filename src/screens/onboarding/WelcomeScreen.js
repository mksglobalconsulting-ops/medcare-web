import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated, ScrollView, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Logo from '../../components/Logo';
import Button from '../../components/Button';
import SessionNotice from '../../components/SessionNotice';
import { COLORS, RADIUS, SHADOW } from '../../constants/theme';
import { APP_TAGLINE } from '../../constants/config';

const BENEFITS = [
  { icon: 'sparkles-outline', label: 'Orientation IA' },
  { icon: 'chatbubble-ellipses-outline', label: 'Chat médical' },
  { icon: 'videocam-outline', label: 'Consultation vidéo' },
];

function RoleCard({ icon, title, text, action, onPress, accent }) {
  return (
    <TouchableOpacity style={styles.roleCard} activeOpacity={0.86} onPress={onPress} accessibilityRole="button" accessibilityLabel={title}>
      <View style={[styles.roleIcon, accent && styles.roleIconAlt]}>
        <Ionicons name={icon} size={23} color={accent ? COLORS.cyan : COLORS.primary} />
      </View>
      <View style={styles.roleCopy}>
        <Text style={styles.roleTitle}>{title}</Text>
        <Text style={styles.roleText}>{text}</Text>
        <View style={styles.roleAction}><Text style={styles.roleActionText}>{action}</Text><Ionicons name="arrow-forward" size={15} color={COLORS.primary} /></View>
      </View>
      <Ionicons name="chevron-forward" size={19} color={COLORS.placeholder} />
    </TouchableOpacity>
  );
}

export default function WelcomeScreen({ navigation }) {
  const { height } = useWindowDimensions();
  const compact = height < 730;
  const fade = useRef(new Animated.Value(0)).current;
  const rise = useRef(new Animated.Value(22)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fade, { toValue: 1, duration: 520, useNativeDriver: true }),
      Animated.timing(rise, { toValue: 0, duration: 520, useNativeDriver: true }),
    ]).start();
  }, [fade, rise]);

  return (
    <SafeAreaView style={styles.root} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={styles.scroll} bounces={false} showsVerticalScrollIndicator={false}>
        <SessionNotice onLogin={() => navigation.navigate('Login')} style={styles.session} />
        <Animated.View style={[styles.content, { opacity: fade, transform: [{ translateY: rise }] }]}>
          <View style={styles.topLine}>
            <Logo variant="full" size={142} />
            <View style={styles.secureBadge}><Ionicons name="shield-checkmark" size={12} color={COLORS.success} /><Text style={styles.secureText}>SANTÉ EN CONFIANCE</Text></View>
          </View>

          <View style={styles.hero}>
            <View style={styles.heroAccent} />
            <Text style={styles.kicker}>LA SANTÉ, PLUS PROCHE DE VOUS</Text>
            <Text style={styles.headline}>Prenez soin de vous,{"\n"}où que vous soyez.</Text>
            <Text style={styles.description}>{APP_TAGLINE}. Échangez avec des professionnels et bénéficiez d'une orientation médicale assistée par IA.</Text>
          </View>

          <View style={styles.benefits}>
            {BENEFITS.map((item) => (
              <View key={item.label} style={styles.benefit}>
                <View style={styles.benefitIcon}><Ionicons name={item.icon} size={16} color={COLORS.primary} /></View>
                <Text style={styles.benefitLabel}>{item.label}</Text>
              </View>
            ))}
          </View>

          <View style={styles.actionSection}>
            <Text style={styles.sectionTitle}>Comment souhaitez-vous continuer ?</Text>
            <Text style={styles.sectionSubtitle}>Choisissez votre espace pour commencer.</Text>
            <RoleCard icon="person-outline" title="Je suis patient" text="Trouvez un médecin et échangez en toute simplicité." action="Créer mon compte patient" onPress={() => navigation.navigate('Register', { role: 'patient' })} />
            <RoleCard icon="medkit-outline" title="Je suis médecin" text="Développez votre activité et accompagnez vos patients." action="Rejoindre MedCare" onPress={() => navigation.navigate('Register', { role: 'doctor' })} accent />
            <View style={styles.loginRow}>
              <Text style={styles.loginHint}>Vous avez déjà un compte ?</Text>
              <TouchableOpacity onPress={() => navigation.navigate('Login')} hitSlop={8}><Text style={styles.loginLink}>Se connecter</Text></TouchableOpacity>
            </View>
          </View>

          {!compact ? <View style={styles.footer}><Ionicons name="lock-closed-outline" size={12} color={COLORS.textLight} /><Text style={styles.footerText}>Vos informations de santé sont traitées avec confidentialité.</Text></View> : null}
        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#F7FAFE' },
  scroll: { flexGrow: 1 },
  session: { marginHorizontal: 20, marginTop: 10, marginBottom: 0 },
  content: { flexGrow: 1, paddingHorizontal: 22, paddingTop: 13, paddingBottom: 22 },
  topLine: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 22 },
  secureBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#E7F6EF', borderRadius: 20, paddingHorizontal: 9, paddingVertical: 7 },
  secureText: { color: COLORS.success, fontSize: 8, fontWeight: '900', letterSpacing: 0.45, marginLeft: 5 },
  hero: { backgroundColor: '#FFFFFF', borderRadius: 23, paddingHorizontal: 20, paddingTop: 19, paddingBottom: 21, borderWidth: 1, borderColor: '#E9F0F8', ...SHADOW.card, overflow: 'hidden' },
  heroAccent: { position: 'absolute', right: -45, top: -65, width: 155, height: 155, borderRadius: 78, backgroundColor: '#EEF5FF' },
  kicker: { color: COLORS.primary, fontSize: 9, fontWeight: '900', letterSpacing: 1.1 },
  headline: { color: COLORS.navy, fontSize: 27, lineHeight: 33, fontWeight: '900', letterSpacing: -0.7, marginTop: 10 },
  description: { color: COLORS.textLight, fontSize: 12, lineHeight: 19, marginTop: 9, maxWidth: 310 },
  benefits: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 17, marginBottom: 25 },
  benefit: { flex: 1, alignItems: 'center' },
  benefitIcon: { width: 36, height: 36, borderRadius: 13, backgroundColor: COLORS.primarySoft, alignItems: 'center', justifyContent: 'center' },
  benefitLabel: { color: COLORS.textLight, fontSize: 9, fontWeight: '700', marginTop: 6, textAlign: 'center' },
  actionSection: { marginTop: 0 },
  sectionTitle: { color: COLORS.text, fontSize: 17, fontWeight: '900', letterSpacing: -0.25 },
  sectionSubtitle: { color: COLORS.textLight, fontSize: 11, marginTop: 4, marginBottom: 13 },
  roleCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFFFFF', borderRadius: 18, padding: 14, marginBottom: 10, borderWidth: 1, borderColor: COLORS.border, ...SHADOW.card },
  roleIcon: { width: 46, height: 46, borderRadius: 15, backgroundColor: COLORS.primarySoft, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  roleIconAlt: { backgroundColor: '#E6F7FA' },
  roleCopy: { flex: 1 },
  roleTitle: { color: COLORS.text, fontSize: 14, fontWeight: '900' },
  roleText: { color: COLORS.textLight, fontSize: 10, lineHeight: 15, marginTop: 3 },
  roleAction: { flexDirection: 'row', alignItems: 'center', marginTop: 7 },
  roleActionText: { color: COLORS.primary, fontSize: 10, fontWeight: '800', marginRight: 6 },
  loginRow: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginTop: 10 },
  loginHint: { color: COLORS.textLight, fontSize: 11 },
  loginLink: { color: COLORS.primary, fontSize: 11, fontWeight: '900', marginLeft: 5 },
  footer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginTop: 18 },
  footerText: { color: COLORS.textLight, fontSize: 9, marginLeft: 6 },
});
