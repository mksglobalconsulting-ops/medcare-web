import React, { useState } from 'react';
import { View } from 'react-native';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { useAuth } from '../context/AuthContext';
import AuthNavigator from './AuthNavigator';
import MainNavigator from './MainNavigator';
import SplashScreen from '../screens/splash/SplashScreen';
import WebFrame from '../components/WebFrame';
import { NotificationsProvider } from '../context/NotificationsContext';
import { authLinking, mainLinking, documentTitle } from './linking';
import { COLORS } from '../constants/theme';

const navTheme = {
  ...DefaultTheme,
  colors: { ...DefaultTheme.colors, primary: COLORS.primary, background: COLORS.bg, card: '#fff', text: COLORS.text, border: COLORS.border },
};

/**
 * Ordre d'affichage : logo animé plein écran (par-dessus) → Auth ou App selon la session.
 * L'application se prépare DERRIÈRE le splash : au fondu de sortie, l'écran suivant est déjà là.
 */
export default function RootNavigator() {
  const { user, loading } = useAuth();
  const [splashDone, setSplashDone] = useState(false);

  return (
    <View style={{ flex: 1, backgroundColor: '#E6EDF7' }}>
      {!loading ? (
        <WebFrame>
          <NavigationContainer theme={navTheme} linking={user ? mainLinking : authLinking} documentTitle={documentTitle}>{user ? (
              <NotificationsProvider>
                <MainNavigator />
              </NotificationsProvider>
            ) : (
              <AuthNavigator />
            )}</NavigationContainer>
        </WebFrame>
      ) : null}
      {!splashDone ? <SplashScreen ready={!loading} onFinish={() => setSplashDone(true)} /> : null}
    </View>
  );
}
