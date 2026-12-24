import React, { useEffect, useRef, useState } from 'react';
import { Animated, StyleSheet, StatusBar, useWindowDimensions, View, Image, ActivityIndicator } from 'react-native';
import LottieView from 'lottie-react-native';
import * as ExpoSplash from 'expo-splash-screen';
import Logo from '../../components/Logo';
import { SPLASH_HOLD_MS, APP_TAGLINE } from '../../constants/config';
import { COLORS } from '../../constants/theme';
import doctor from '../../../assets/onboarding/doctor.png';
import { LinearGradient } from 'expo-linear-gradient';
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
  const { width, height } = useWindowDimensions();
  const doctorHeight = Math.min(height * 0.52, width * 1.2);

  return (
    <Animated.View style={[styles.root, { opacity: exit }]}>
      <LinearGradient colors={['#FFFFFF', '#EAF4FF', '#2E8BF7']} locations={[0, 0.55, 1]} style={StyleSheet.absoluteFill} />
      <View style={styles.logoArea}>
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
      </View>
      <Image source={doctor} resizeMode="contain" style={{ position: 'absolute', bottom: 0, height: doctorHeight, width: doctorHeight * 0.773 }} />
      <ActivityIndicator size="large" color="#fff" style={styles.spinner} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  root: { ...StyleSheet.absoluteFillObject, backgroundColor: '#fff', alignItems: 'center', overflow: 'hidden' },
  logoArea: { position: 'absolute', top: '-24%', left: 0, right: 0, height: '100%' },
  staticCenter: { alignItems: 'center', justifyContent: 'center' },
  spinner: { position: 'absolute', bottom: 28 },
});
