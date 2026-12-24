import React, { useEffect, useRef, useState } from 'react';
import { Animated, StyleSheet, StatusBar, useWindowDimensions, View, Text } from 'react-native';
import LottieView from 'lottie-react-native';
import * as ExpoSplash from 'expo-splash-screen';
import Logo from '../../components/Logo';
import { SPLASH_HOLD_MS, APP_TAGLINE } from '../../constants/config';
import { COLORS } from '../../constants/theme';
import animation from '../../../assets/splash/splash.json';

const DURATION_MS = Math.round(((animation.op - animation.ip) / animation.fr) * 1000);

class Boundary extends React.Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.onFail?.(); }
  render() { return this.state.failed ? this.props.fallback : this.props.children; }
}

function StaticLogo({ onShown }) {
  const { width, height } = useWindowDimensions();
  const fade = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(fade, { toValue: 1, duration: 650, useNativeDriver: true }).start(() => onShown?.());
  // Le logo de secours ne doit apparaître qu'une seule fois.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <Animated.View style={[StyleSheet.absoluteFill, styles.staticCenter, { opacity: fade }]}>
      <Logo variant="full" size={Math.min(width * 0.72, height * 0.42, 340)} />
    </Animated.View>
  );
}

export default function SplashScreen({ ready, onFinish }) {
  const exit = useRef(new Animated.Value(1)).current;
  const [failed, setFailed] = useState(false);
  const played = useRef(false);
  const finished = useRef(false);
  const readyRef = useRef(ready);
  readyRef.current = ready;

  const tryExit = () => {
    if (finished.current || !played.current || !readyRef.current) return;
    finished.current = true;
    Animated.timing(exit, { toValue: 0, duration: 420, useNativeDriver: true }).start(() => onFinish?.());
  };
  const markPlayed = () => {
    if (played.current) return;
    played.current = true;
    tryExit();
  };
  const afterAnimation = () => setTimeout(markPlayed, SPLASH_HOLD_MS);

  useEffect(() => {
    StatusBar.setHidden(true, 'fade');
    ExpoSplash.hideAsync().catch(() => {});
    const safety = setTimeout(markPlayed, DURATION_MS + SPLASH_HOLD_MS + 2500);
    return () => {
      clearTimeout(safety);
      StatusBar.setHidden(false, 'fade');
    };
  }, []);

  useEffect(() => { tryExit(); }, [ready]);

  return (
    <Animated.View style={[styles.root, { opacity: exit }]}>
      <View pointerEvents="none" style={styles.topGlow} />
      <View pointerEvents="none" style={styles.bottomGlow} />
      {failed ? (
        <StaticLogo onShown={afterAnimation} />
      ) : (
        <Boundary onFail={() => setFailed(true)} fallback={<StaticLogo onShown={afterAnimation} />}>
          <View style={StyleSheet.absoluteFill}>
            <LottieView
              source={animation}
              autoPlay
              loop={false}
              resizeMode="contain"
              style={StyleSheet.absoluteFill}
              webStyle={{ width: '100%', height: '100%' }}
              onAnimationFinish={afterAnimation}
              onAnimationFailure={() => setFailed(true)}
            />
          </View>
        </Boundary>
      )}
      <View pointerEvents="none" style={styles.footer}>
        <View style={styles.footerRule} />
        <Text style={styles.footerName}>MEDCARE</Text>
        <Text style={styles.footerTagline}>{APP_TAGLINE}</Text>
        <View style={styles.trustLine}><View style={styles.trustDot} /><Text style={styles.trustText}>Votre santé, notre priorité</Text></View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  root: { ...StyleSheet.absoluteFillObject, backgroundColor: '#F8FBFF', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  topGlow: { position: 'absolute', width: 310, height: 310, borderRadius: 155, backgroundColor: '#EAF3FF', top: -180, right: -115 },
  bottomGlow: { position: 'absolute', width: 270, height: 270, borderRadius: 135, backgroundColor: '#EFF9FC', bottom: -175, left: -110 },
  staticCenter: { alignItems: 'center', justifyContent: 'center', paddingBottom: 90 },
  footer: { position: 'absolute', left: 20, right: 20, bottom: 42, alignItems: 'center' },
  footerRule: { width: 34, height: 3, borderRadius: 3, backgroundColor: COLORS.cyan, marginBottom: 13 },
  footerName: { color: COLORS.navy, fontSize: 11, fontWeight: '900', letterSpacing: 3 },
  footerTagline: { color: COLORS.textLight, fontSize: 11, marginTop: 5, textAlign: 'center' },
  trustLine: { flexDirection: 'row', alignItems: 'center', marginTop: 16 },
  trustDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: COLORS.success, marginRight: 7 },
  trustText: { color: COLORS.textLight, fontSize: 10, fontWeight: '600', letterSpacing: 0.25 },
});
