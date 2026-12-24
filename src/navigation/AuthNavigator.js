import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import WelcomeScreen from '../screens/onboarding/WelcomeScreen';
import LoginScreen from '../screens/auth/LoginScreen';
import RegisterScreen from '../screens/auth/RegisterScreen';
import { COLORS } from '../constants/theme';

const Stack = createNativeStackNavigator();

/**
 * Avant connexion : Bienvenue → Connexion ou Inscription.
 * Connexion et Inscription ont l'en-tête natif avec la flèche de retour (même comportement que le reste de l'application,
 * geste de retour sur iPhone, bouton Retour d'Android, bouton Précédent du navigateur).
 */
export default function AuthNavigator() {
  return (
    <Stack.Navigator
      initialRouteName="Welcome"
      screenOptions={{
        animation: 'slide_from_right',
        headerShadowVisible: false,
        headerStyle: { backgroundColor: COLORS.bg },
        headerTintColor: COLORS.primary,
        headerTitle: '',
        headerBackTitle: 'Retour',
      }}
    >
      <Stack.Screen name="Welcome" component={WelcomeScreen} options={{ headerShown: false, title: 'Bienvenue' }} />
      <Stack.Screen name="Login" component={LoginScreen} options={{ title: 'Connexion' }} />
      <Stack.Screen name="Register" component={RegisterScreen} options={{ title: 'Inscription' }} />
    </Stack.Navigator>
  );
}
