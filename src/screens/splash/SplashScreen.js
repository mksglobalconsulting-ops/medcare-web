import React, { useEffect, useRef, useState } from 'react';
import { Animated, ActivityIndicator, Image, StyleSheet, StatusBar, Text, useWindowDimensions } from 'react-native';
import * as ExpoSplash from 'expo-splash-screen';
import doctor from '../../../assets/onboarding/doctor.png';
import wave from '../../../assets/onboarding/wave.png';
import logo from '../../../assets/onboarding/logo.png';
import { SPLASH_HOLD_MS } from '../../constants/config';
import { COLORS } from '../../constants/theme';

export default function SplashScreen({ ready, onFinish }) {
  const { width, height } = useWindowDimensions();
  const exit = useRef(new Animated.Value(1)).current;
  const [held, setHeld] = useState(false);
  const logoWidth = Math.min(width * 0.62, height * 0.4, 320);
  const doctorHeight = Math.min(height * 0.58, width * 1.25);

  useEffect(() => {
    StatusBar.setHidden(true, 'fade');
    ExpoSplash.hideAsync().catch(() => {});
    const timer = setTimeout(() => setHeld(true), Math.max(SPLASH_HOLD_MS, 1800));
    return () => {
      clearTimeout(timer);
      StatusBar.setHidden(false, 'fade');
    };
  }, []);

  useEffect(() => {
    if (held && ready) Animated.timing(exit, { toValue: 0, duration: 420, useNativeDriver: true }).start(() => onFinish?.());
  }, [held, ready]);

  return (
    <Animated.View style={[styles.root, { opacity: exit }]}>
      <Image source={logo} resizeMode="contain" style={{ marginTop: height * 0.08, width: logoWidth, height: logoWidth * 0.55 }} />
      <Text style={styles.tagline}>Votre santé, notre priorité</Text>
      <Image source={doctor} resizeMode="contain" style={{ position: 'absolute', bottom: 0, height: doctorHeight, width: doctorHeight * 0.773 }} />
      <Image source={wave} resizeMode="stretch" style={{ position: 'absolute', bottom: 0, left: 0, width, height: height * 0.3 }} />
      <ActivityIndicator size="large" color="#fff" style={styles.spinner} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  root: { ...StyleSheet.absoluteFillObject, backgroundColor: '#F3F9FF', alignItems: 'center', overflow: 'hidden' },
  tagline: { marginTop: 10, fontSize: 15, fontWeight: '600', color: COLORS.navy },
  spinner: { position: 'absolute', bottom: 28 },
});
