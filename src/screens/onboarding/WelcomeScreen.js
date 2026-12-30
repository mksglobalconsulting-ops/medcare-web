import React, { useEffect, useRef, useState } from 'react';
import { View, Text, Image, StyleSheet, TouchableOpacity, Animated, ScrollView, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Button from '../../components/Button';
import SessionNotice from '../../components/SessionNotice';
import { COLORS } from '../../constants/theme';
import shield from '../../../assets/onboarding/shield.png';

const SLIDES = [
  { title: 'Une santé connectée\nà portée de main', text: 'Consultez des médecins, obtenez des conseils personnalisés grâce à notre IA et prenez rendez-vous en quelques clics.' },
  { title: 'Échangez avec\nvotre médecin', text: 'Discutez par message ou en appel vidéo, où que vous soyez.' },
  { title: 'Prêt à commencer ?', text: 'Choisissez votre espace pour créer votre compte.' },
];

export default function WelcomeScreen({ navigation }) {
  const [page, setPage] = useState(0);
  const { width, height } = useWindowDimensions();
  const fade = useRef(new Animated.Value(0)).current;
  const last = page === SLIDES.length - 1;
  const size = Math.min(width, height * 0.55, 420);

  useEffect(() => {
    fade.setValue(0);
    Animated.timing(fade, { toValue: 1, duration: 420, useNativeDriver: true }).start();
  }, [page, fade]);

  return (
    <SafeAreaView style={styles.root}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <SessionNotice onLogin={() => navigation.navigate('Login')} />
        <TouchableOpacity accessibilityLabel="Aller à la connexion" style={styles.arrow} onPress={() => navigation.navigate('Login')}>
          <Ionicons name="arrow-forward" size={24} color={COLORS.primary} />
        </TouchableOpacity>
        <Animated.View style={[styles.middle, { opacity: fade }]}>
          <Image source={shield} resizeMode="contain" style={{ width: size, height: size * 0.667 }} />
          <Text style={styles.title}>{SLIDES[page].title}</Text>
          <Text style={styles.text}>{SLIDES[page].text}</Text>
        </Animated.View>
        <View style={styles.dots}>
          {SLIDES.map((s, i) => <View key={s.title} style={[styles.dot, i === page && styles.dotOn]} />)}
        </View>
        {last ? (
          <>
            <Button title="Je suis patient" onPress={() => navigation.navigate('Register', { role: 'patient' })} />
            <Button title="Je suis médecin" variant="outline" style={{ marginTop: 10 }} onPress={() => navigation.navigate('Register', { role: 'doctor' })} />
          </>
        ) : (
          <Button title="Suivant  →" onPress={() => setPage(page + 1)} />
        )}
        <Button title={last ? 'J’ai déjà un compte' : 'Passer'} variant="ghost" onPress={() => navigation.navigate('Login')} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#fff' },
  scroll: { flexGrow: 1, paddingHorizontal: 24, paddingBottom: 16 },
  arrow: { alignSelf: 'flex-end', padding: 8 },
  middle: { flexGrow: 1, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 23, lineHeight: 30, fontWeight: '800', color: COLORS.navy, textAlign: 'center', marginTop: 12 },
  text: { fontSize: 14, lineHeight: 22, color: COLORS.navy, textAlign: 'center', marginTop: 12, maxWidth: 320 },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 8, marginVertical: 20 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#BFD6F6' },
  dotOn: { backgroundColor: COLORS.primary },
});
