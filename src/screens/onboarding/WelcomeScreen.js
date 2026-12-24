import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated, ScrollView, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Logo from '../../components/Logo';
import Button from '../../components/Button';
import SessionNotice from '../../components/SessionNotice';
import { COLORS, RADIUS } from '../../constants/theme';
import { APP_TAGLINE } from '../../constants/config';

const FEATURES = [
  { icon: 'videocam-outline', label: 'Vidéo' },
  { icon: 'chatbubbles-outline', label: 'Chat' },
  { icon: 'sparkles-outline', label: 'Orientation IA' },
];

function RoleCard({ icon, title, text, onPress }) {
  return (
    <TouchableOpacity style={styles.role} activeOpacity={0.9} onPress={onPress} accessibilityRole="button" accessibilityLabel={title}>
      <View style={styles.roleIcon}>
        <Ionicons name={icon} size={22} color={COLORS.primary} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.roleTitle}>{title}</Text>
        <Text style={styles.roleText}>{text}</Text>
      </View>
      <Ionicons name="chevron-forward" size={20} color={COLORS.placeholder} />
    </TouchableOpacity>
  );
}

/**
 * PAGE D'ACCUEIL (avant connexion)
 * Organisation : le logo est centré dans toute la zone du haut, au-dessus d'un panneau d'actions collé en bas.
 * La zone du haut s'adapte à la taille de l'écran : sur un petit téléphone les pastilles de services disparaissent
 * et le logo rétrécit au lieu de déborder ; sur un grand écran il reste centré et de taille raisonnable.
 */
export default function WelcomeScreen({ navigation }) {
  const { width, height } = useWindowDimensions();
  const compact = height < 700;
  const logoWidth = Math.min(width * 0.7, compact ? 210 : 290);

  const fade = useRef(new Animated.Value(0)).current;
  const rise = useRef(new Animated.Value(24)).current;
  useEffect(() => {
    Animated.parallel([
      Animated.timing(fade, { toValue: 1, duration: 500, useNativeDriver: true }),
      Animated.timing(rise, { toValue: 0, duration: 500, useNativeDriver: true }),
    ]).start();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <SafeAreaView style={styles.root} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={styles.scroll} bounces={false} showsVerticalScrollIndicator={false}>
        <SessionNotice onLogin={() => navigation.navigate('Login')} style={{ margin: 16, marginBottom: 0 }} />
        {/* Zone du haut : le logo est centré dans tout l'espace disponible */}
        <Animated.View style={[styles.hero, { opacity: fade }]}>
          <Logo variant="full" size={logoWidth} />
          <Text style={styles.tagline}>{APP_TAGLINE}</Text>
          {!compact ? (
            <View style={styles.features}>
              {FEATURES.map((f) => (
                <View key={f.label} style={styles.feature}>
                  <View style={styles.featureIcon}>
                    <Ionicons name={f.icon} size={20} color={COLORS.primary} />
                  </View>
                  <Text style={styles.featureLabel}>{f.label}</Text>
                </View>
              ))}
            </View>
          ) : null}
        </Animated.View>

        {/* Panneau d'actions, toujours en bas */}
        <Animated.View style={[styles.sheet, { opacity: fade, transform: [{ translateY: rise }] }]}>
          <Text style={styles.heading}>Commencer</Text>
          <RoleCard icon="person-outline" title="Je suis patient" text="Décrivez vos symptômes, consultez par vidéo ou par chat." onPress={() => navigation.navigate('Register', { role: 'patient' })} />
          <RoleCard icon="medkit-outline" title="Je suis médecin" text="Recevez des patients orientés vers votre spécialité." onPress={() => navigation.navigate('Register', { role: 'doctor' })} />
          <Button title="J'ai déjà un compte" variant="outline" onPress={() => navigation.navigate('Login')} style={{ marginTop: 6 }} />
        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#fff' },
  scroll: { flexGrow: 1 },
  hero: { flex: 1, minHeight: 260, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24, paddingVertical: 16 },
  tagline: { color: COLORS.textLight, fontSize: 15, marginTop: 14, textAlign: 'center', maxWidth: 300, lineHeight: 21 },
  features: { flexDirection: 'row', justifyContent: 'center', marginTop: 26 },
  feature: { alignItems: 'center', marginHorizontal: 14 },
  featureIcon: { width: 44, height: 44, borderRadius: 22, backgroundColor: COLORS.primarySoft, alignItems: 'center', justifyContent: 'center' },
  featureLabel: { fontSize: 12, color: COLORS.textLight, marginTop: 6, fontWeight: '600' },
  sheet: { backgroundColor: COLORS.bg, borderTopLeftRadius: 28, borderTopRightRadius: 28, paddingHorizontal: 24, paddingTop: 24, paddingBottom: 28 },
  heading: { fontSize: 20, fontWeight: '700', color: COLORS.text, marginBottom: 14 },
  role: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: RADIUS.lg, padding: 16, marginBottom: 12, borderWidth: 1, borderColor: COLORS.border },
  roleIcon: { width: 44, height: 44, borderRadius: 22, backgroundColor: COLORS.primarySoft, alignItems: 'center', justifyContent: 'center', marginRight: 14 },
  roleTitle: { fontSize: 16, fontWeight: '700', color: COLORS.text },
  roleText: { fontSize: 13, color: COLORS.textLight, marginTop: 2 },
});
