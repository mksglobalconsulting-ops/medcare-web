import React, { useEffect, useMemo, useRef } from 'react';
import { View, Animated, Easing, StyleSheet, StatusBar, useWindowDimensions } from 'react-native';
import * as ExpoSplash from 'expo-splash-screen';
import { SPLASH_HOLD_MS, SPLASH_PULSES } from '../../constants/config';
import FRAMES from '../../../assets/splash/frames'; // liste des images, générée par scripts/build-brand-assets.py
import meta from '../../../assets/splash/meta.json';

/**
 * ANIMATION D'OUVERTURE — logo animé plein écran, sur fond blanc.
 *
 * Les images (assets/splash/frame*.png) viennent de votre GIF. Elles sont enchaînées avec un fondu,
 * jouées SPLASH_PULSES fois (config.js), puis la dernière reste affichée SPLASH_HOLD_MS avant l'entrée dans l'app.
 *
 * `ready`    : true quand la session est lue (voir AuthContext)
 * `onFinish` : appelé quand l'animation est terminée ET `ready` est vrai
 */
const LAST = FRAMES.length - 1;

export default function SplashScreen({ ready, onFinish }) {
  const { width, height } = useWindowDimensions();
  const t = useRef(new Animated.Value(0)).current;         // « curseur » de lecture : 0 → LAST
  const stage = useRef(new Animated.Value(0)).current;     // apparition douce du logo
  const exit = useRef(new Animated.Value(1)).current;
  const played = useRef(false);
  const finished = useRef(false);
  const readyRef = useRef(ready);
  readyRef.current = ready;

  // Le logo occupe toute la largeur de l'écran (limité par la hauteur sur les écrans très larges)
  const imgW = Math.min(width, height * meta.ratio, 560);
  const imgH = imgW / meta.ratio;

  const tryExit = () => {
    if (finished.current || !played.current || !readyRef.current) return;
    finished.current = true;
    Animated.timing(exit, { toValue: 0, duration: 400, useNativeDriver: true }).start(() => onFinish?.());
  };

  useEffect(() => {
    StatusBar.setHidden(true, 'fade'); // vraiment plein écran
    ExpoSplash.hideAsync().catch(() => {}); // le fond natif est blanc comme ce composant : pas de saut visuel

    Animated.timing(stage, { toValue: 1, duration: 350, useNativeDriver: true }).start();

    // N pulsations = N lectures de la séquence. On n'utilise PAS Animated.loop : avec le moteur natif, sa fonction
    // de fin n'est jamais appelée (l'écran d'ouverture ne se fermerait pas). Une séquence explicite, elle, l'appelle.
    const pulses = Math.max(1, SPLASH_PULSES);
    const playMs = pulses * LAST * meta.frameMs;
    const steps = [];
    for (let p = 0; p < pulses; p++) {
      steps.push(Animated.timing(t, { toValue: LAST + 0.01, duration: LAST * meta.frameMs, easing: Easing.linear, useNativeDriver: true }));
      if (p < pulses - 1) steps.push(Animated.timing(t, { toValue: 0, duration: 0, useNativeDriver: true }));
    }
    const done = () => {
      if (played.current) return;
      played.current = true;
      tryExit();
    };
    Animated.sequence(steps).start(() => setTimeout(done, SPLASH_HOLD_MS));
    const safety = setTimeout(done, playMs + SPLASH_HOLD_MS + 1500); // filet de sécurité : l'écran ne reste jamais bloqué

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

  /**
   * Chaque image apparaît en fondu pendant 1 pas, reste opaque, puis disparaît quand l'image suivante est
   * totalement visible : pas de « clignotement » entre images quasi identiques.
   */
  const layers = useMemo(
    () =>
      FRAMES.map((src, i) => {
        const opacity =
          i === 0
            ? t.interpolate({ inputRange: [0, 1, 1.001], outputRange: [1, 1, 0], extrapolate: 'clamp' })
            : i === LAST
            ? t.interpolate({ inputRange: [i - 1, i], outputRange: [0, 1], extrapolate: 'clamp' })
            : t.interpolate({ inputRange: [i - 1, i, i + 1, i + 1.001], outputRange: [0, 1, 1, 0], extrapolate: 'clamp' });
        return { src, opacity };
      }),
    [t]
  );

  return (
    <Animated.View style={[styles.root, { opacity: exit }]}>
      <Animated.View style={{ width: imgW, height: imgH, opacity: stage }}>
        {layers.map((l, i) => (
          <Animated.Image key={i} source={l.src} fadeDuration={0} resizeMode="contain" style={[StyleSheet.absoluteFill, { opacity: l.opacity }]} />
        ))}
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  root: { ...StyleSheet.absoluteFillObject, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center' },
});
