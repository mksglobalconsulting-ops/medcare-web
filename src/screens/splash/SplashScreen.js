import React, { useEffect, useRef, useState } from 'react';
import { Animated, StyleSheet, StatusBar, useWindowDimensions, View } from 'react-native';
import LottieView from 'lottie-react-native';
import * as ExpoSplash from 'expo-splash-screen';
import Logo from '../../components/Logo';
import { SPLASH_HOLD_MS } from '../../constants/config';
import animation from '../../../assets/splash/splash.json';

/**
 * ÉCRAN D'OUVERTURE — animation Lottie du logo, plein écran, centrée, sur fond blanc.
 *
 * L'animation (assets/splash/splash.json) est préparée par scripts/build-splash.py : le logo y est recadré et placé
 * au milieu exact de la scène. La scène est affichée en mode « contain » : elle est centrée sur tous les écrans
 * (téléphone, tablette, ordinateur) sans jamais couper le logo.
 *
 * `ready`    : true quand la session est lue (voir AuthContext)
 * `onFinish` : appelé quand l'animation est terminée ET `ready` est vrai
 *
 * Repli : si l'animation ne peut pas être lue sur un appareil, un logo fixe apparaît en fondu à la place.
 */
const DURATION_MS = Math.round(((animation.op - animation.ip) / animation.fr) * 1000);

/** Attrape toute erreur d'affichage de l'animation et bascule sur le repli. */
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
    Animated.timing(fade, { toValue: 1, duration: 600, useNativeDriver: true }).start(() => onShown?.());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <Animated.View style={[StyleSheet.absoluteFill, styles.center, { opacity: fade }]}>
      <Logo variant="full" size={Math.min(width, height * 0.6, 560) * 0.8} />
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
    Animated.timing(exit, { toValue: 0, duration: 400, useNativeDriver: true }).start(() => onFinish?.());
  };
  const markPlayed = () => {
    if (played.current) return;
    played.current = true;
    tryExit();
  };
  const afterAnimation = () => setTimeout(markPlayed, SPLASH_HOLD_MS);

  useEffect(() => {
    StatusBar.setHidden(true, 'fade'); // vraiment plein écran
    ExpoSplash.hideAsync().catch(() => {}); // le fond natif est blanc comme ce composant : pas de saut visuel
    // Filet de sécurité : quoi qu'il arrive, l'écran d'ouverture ne reste jamais bloqué
    const safety = setTimeout(markPlayed, DURATION_MS + SPLASH_HOLD_MS + 2500);
    return () => {
      clearTimeout(safety);
      StatusBar.setHidden(false, 'fade');
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    tryExit();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]);

  return (
    <Animated.View style={[styles.root, { opacity: exit }]}>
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
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  root: { ...StyleSheet.absoluteFillObject, backgroundColor: '#FFFFFF' },
  center: { alignItems: 'center', justifyContent: 'center' },
});
