import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, StatusBar, View } from 'react-native';
import LottieView from 'lottie-react-native';
import * as ExpoSplash from 'expo-splash-screen';
import { SPLASH_HOLD_MS } from '../../constants/config';
import animation from '../../../assets/splash/medcare_splash.json';

/**
 * ANIMATION D'OUVERTURE — logo animé Lottie, parfaitement centré, sur fond blanc.
 *
 * Fichier d'animation : assets/splash/medcare_splash.json (composition 1080×1920, logo centré au pixel près,
 * ~80 % de la largeur). Le composant Lottie occupe TOUT l'écran avec resizeMode="contain" : le centre de
 * l'animation tombe donc exactement au centre du téléphone, quelle que soit la taille ou le ratio de l'écran.
 *
 * `ready`    : true quand la session est lue (voir AuthContext)
 * `onFinish` : appelé quand l'animation est terminée (+ pause SPLASH_HOLD_MS) ET que `ready` est vrai
 */
export default function SplashScreen({ ready, onFinish }) {
  const exit = useRef(new Animated.Value(1)).current;
  const played = useRef(false);
  const finished = useRef(false);
  const readyRef = useRef(ready);
  readyRef.current = ready;

  const tryExit = () => {
    if (finished.current || !played.current || !readyRef.current) return;
    finished.current = true;
    Animated.timing(exit, { toValue: 0, duration: 400, useNativeDriver: true }).start(() => onFinish?.());
  };

  const done = () => {
    if (played.current) return;
    played.current = true;
    setTimeout(tryExit, SPLASH_HOLD_MS);
  };

  useEffect(() => {
    StatusBar.setHidden(true, 'fade'); // vraiment plein écran
    ExpoSplash.hideAsync().catch(() => {}); // le fond natif est blanc comme ce composant : pas de saut visuel
    // filet de sécurité : l'écran ne reste jamais bloqué (durée de l'animation 2,5 s + marge)
    const safety = setTimeout(done, 2500 + 1500);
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
    <Animated.View style={[styles.root, { opacity: exit }]} pointerEvents="auto">
      <LottieView
        source={animation}
        autoPlay
        loop={false}
        resizeMode="contain"
        onAnimationFinish={done}
        style={styles.lottie}
      />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  root: { ...StyleSheet.absoluteFillObject, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center' },
  lottie: { ...StyleSheet.absoluteFillObject },
});
