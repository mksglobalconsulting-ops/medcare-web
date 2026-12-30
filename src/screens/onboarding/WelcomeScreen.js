import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated, Easing, AccessibilityInfo, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import SessionNotice from '../../components/SessionNotice';
import { COLORS } from '../../constants/theme';
import shield from '../../../assets/onboarding/shield.png';

const SLIDES = [
  { title: 'Une santé connectée\nà portée de main', text: 'Consultez des médecins, obtenez des conseils personnalisés grâce à notre IA et prenez rendez-vous en quelques clics.' },
  { title: 'Échangez avec\nvotre médecin', text: 'Discutez par message ou en appel vidéo, où que vous soyez.' },
  { title: 'Prêt à commencer ?', text: 'Choisissez votre espace pour créer votre compte.' },
];

function Pill({ title, onPress }) {
  return (
    <TouchableOpacity activeOpacity={0.85} onPress={onPress} accessibilityRole="button" style={styles.pillShadow}>
      <LinearGradient colors={['#1670EA', '#0843B5']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.pill}>
        <Text style={styles.pillText}>{title}</Text>
      </LinearGradient>
    </TouchableOpacity>
  );
}

export default function WelcomeScreen({ navigation }) {
  const window = useWindowDimensions();
  const [width, setWidth] = useState(window.width);
  const [page, setPage] = useState(0);
  const pager = useRef(null);
  const x = useRef(new Animated.Value(0)).current;
  const float = useRef(new Animated.Value(0)).current;
  const last = page === SLIDES.length - 1;
  const art = Math.min(width, window.height * 0.55, 440);
  const login = () => navigation.navigate('Login');
  const register = (role) => navigation.navigate('Register', { role });

  useEffect(() => {
    let loop;
    AccessibilityInfo.isReduceMotionEnabled().then((reduce) => {
      if (reduce) return;
      const step = (toValue) => Animated.timing(float, { toValue, duration: 1800, easing: Easing.inOut(Easing.sin), useNativeDriver: true });
      loop = Animated.loop(Animated.sequence([step(-10), step(0)]));
      loop.start();
    });
    return () => loop && loop.stop();
  }, [float]);

  const next = () => {
    pager.current?.scrollTo({ x: (page + 1) * width, animated: true });
    setPage(page + 1);
  };

  return (
    <LinearGradient colors={['#FFFFFF', '#F1F7FF']} style={styles.root}>
      <SafeAreaView style={styles.root} onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
        <SessionNotice onLogin={login} />
        <TouchableOpacity accessibilityLabel="Aller à la connexion" style={styles.arrow} onPress={login}>
          <Ionicons name="arrow-forward" size={24} color={COLORS.primary} />
        </TouchableOpacity>
        <Animated.ScrollView
          ref={pager}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          scrollEventThrottle={16}
          onScroll={Animated.event([{ nativeEvent: { contentOffset: { x } } }], {
            useNativeDriver: false,
            listener: (e) => setPage(Math.round(e.nativeEvent.contentOffset.x / width)),
          })}
        >
          {SLIDES.map((s) => (
            <View key={s.title} style={[styles.slide, { width }]}>
              <Animated.Image source={shield} resizeMode="contain" style={{ width: art, height: art * 0.667, transform: [{ translateY: float }] }} />
              <Text style={styles.title}>{s.title}</Text>
              <Text style={styles.text}>{s.text}</Text>
            </View>
          ))}
        </Animated.ScrollView>
        <View style={styles.dots}>
          {SLIDES.map((s, i) => {
            const range = [(i - 1) * width, i * width, (i + 1) * width];
            return <Animated.View key={s.title} style={[styles.dot, {
              width: x.interpolate({ inputRange: range, outputRange: [8, 24, 8], extrapolate: 'clamp' }),
              backgroundColor: x.interpolate({ inputRange: range, outputRange: ['#BFD6F6', '#0B57D0', '#BFD6F6'], extrapolate: 'clamp' }),
            }]} />;
          })}
        </View>
        <View style={styles.actions}>
          {last ? (
            <>
              <Pill title="Je suis patient" onPress={() => register('patient')} />
              <Pill title="Je suis médecin" onPress={() => register('doctor')} />
            </>
          ) : (
            <Pill title="Suivant  →" onPress={next} />
          )}
          <TouchableOpacity onPress={login} style={styles.skip}>
            <Text style={styles.skipText}>{last ? 'J’ai déjà un compte' : 'Passer'}</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  arrow: { alignSelf: 'flex-end', padding: 14 },
  slide: { alignItems: 'center', justifyContent: 'center', paddingHorizontal: 28 },
  title: { fontSize: 24, lineHeight: 31, fontWeight: '900', color: '#06205C', textAlign: 'center', marginTop: 18 },
  text: { fontSize: 14, lineHeight: 23, color: '#24365F', textAlign: 'center', marginTop: 14, maxWidth: 320 },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 8, marginVertical: 20 },
  dot: { height: 8, borderRadius: 4 },
  actions: { paddingHorizontal: 28, paddingBottom: 12, gap: 10 },
  pillShadow: { borderRadius: 16, backgroundColor: '#0843B5', shadowColor: '#0B57D0', shadowOpacity: 0.3, shadowRadius: 12, shadowOffset: { width: 0, height: 6 }, elevation: 5 },
  pill: { borderRadius: 16, paddingVertical: 16, alignItems: 'center' },
  pillText: { color: '#fff', fontSize: 16, fontWeight: '800' },
  skip: { alignItems: 'center', padding: 10 },
  skipText: { color: COLORS.primary, fontWeight: '800', fontSize: 14 },
});
