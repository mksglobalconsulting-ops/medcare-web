import React, { useEffect, useRef } from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { View, Platform, Animated, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { COLORS } from '../constants/theme';

import AdminDashboardScreen from '../screens/dashboard/AdminDashboardScreen';
import DoctorDashboardScreen from '../screens/dashboard/DoctorDashboardScreen';
import PatientDashboardScreen from '../screens/dashboard/PatientDashboardScreen';
import DoctorsListScreen from '../screens/doctors/DoctorsListScreen';
import DoctorSearchScreen from '../screens/doctors/DoctorSearchScreen';
import PatientsListScreen from '../screens/patients/PatientsListScreen';
import AppointmentsListScreen from '../screens/appointments/AppointmentsListScreen';
import BookAppointmentScreen from '../screens/appointments/BookAppointmentScreen';
import MyMedicalRecordScreen from '../screens/medical/MyMedicalRecordScreen';
import PatientMedicalRecordScreen from '../screens/medical/PatientMedicalRecordScreen';
import PaymentScreen from '../screens/payments/PaymentScreen';
import InvoicesScreen from '../screens/invoices/InvoicesScreen';
import ProfileScreen from '../screens/profile/ProfileScreen';
import NotificationsScreen from '../screens/notifications/NotificationsScreen';
import DoctorVerificationScreen from '../screens/verification/DoctorVerificationScreen';
import DoctorReviewScreen from '../screens/verification/DoctorReviewScreen';
import NotificationBell from '../components/NotificationBell';
import AiChatScreen from '../screens/triage/AiChatScreen';
import TriageScreen from '../screens/triage/TriageScreen';
import ChatScreen from '../screens/consultation/ChatScreen';
import VideoCallScreen from '../screens/consultation/VideoCallScreen';
import ConversationsScreen from '../screens/consultation/ConversationsScreen';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();
const TAB_BACK = Platform.OS === 'web' ? 'history' : 'firstRoute';

const TAB_ICONS = {
  Dashboard: ['home', 'home-outline'], Doctors: ['medkit', 'medkit-outline'],
  Patients: ['people', 'people-outline'], AppointmentsTab: ['calendar', 'calendar-outline'],
  MedicalRecords: ['document-text', 'document-text-outline'], Invoices: ['receipt', 'receipt-outline'],
  ChatTab: ['chatbubble-ellipses', 'chatbubble-ellipses-outline'],
  Profile: ['person', 'person-outline'],
};

function MotionTabIcon({ focused, routeName }) {
  const scale = useRef(new Animated.Value(focused ? 1 : 0.9)).current;
  const lift = useRef(new Animated.Value(focused ? 0 : 3)).current;
  useEffect(() => {
    Animated.parallel([
      Animated.spring(scale, { toValue: focused ? 1 : 0.9, speed: 22, bounciness: 7, useNativeDriver: true }),
      Animated.spring(lift, { toValue: focused ? 0 : 3, speed: 22, bounciness: 5, useNativeDriver: true }),
    ]).start();
  }, [focused, lift, scale]);
  const [activeIcon, inactiveIcon] = TAB_ICONS[routeName] || ['ellipse', 'ellipse-outline'];
  return (
    <Animated.View style={[styles.iconStage, { transform: [{ scale }, { translateY: lift }] }]}>
      <View style={[styles.iconBubble, focused && styles.iconBubbleActive]}>
        <Ionicons name={focused ? activeIcon : inactiveIcon} size={19} color={focused ? COLORS.primary : '#91A0B4'} />
      </View>
    </Animated.View>
  );
}

const tabOptions = ({ route }) => ({
  headerShadowVisible: false,
  headerStyle: { backgroundColor: COLORS.bg },
  headerTitleStyle: { color: COLORS.text, fontWeight: '800' },
  headerRight: () => <View style={{ marginRight: 12 }}><NotificationBell /></View>,
  tabBarActiveTintColor: COLORS.primary,
  tabBarInactiveTintColor: '#91A0B4',
  tabBarLabelStyle: { fontSize: 9, fontWeight: '800', letterSpacing: 0.1, marginTop: 0, marginBottom: Platform.OS === 'ios' ? 0 : 2 },
  tabBarItemStyle: { paddingVertical: 3 },
  tabBarStyle: {
    position: 'absolute', left: 14, right: 14, bottom: Platform.OS === 'ios' ? 7 : 9,
    height: Platform.OS === 'ios' ? 72 : 66, paddingTop: 5, paddingBottom: Platform.OS === 'ios' ? 18 : 7,
    borderTopWidth: 0, borderRadius: 22, backgroundColor: 'rgba(255,255,255,0.98)',
    elevation: 14, shadowColor: '#12345A', shadowOpacity: 0.12, shadowRadius: 18,
    shadowOffset: { width: 0, height: 7 },
  },
  tabBarIcon: ({ focused }) => <MotionTabIcon focused={focused} routeName={route.name} />,
});

function PatientsStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShadowVisible: false, headerStyle: { backgroundColor: COLORS.bg } }}>
      <Stack.Screen name="PatientsList" component={PatientsListScreen} options={{ title: 'Patients', headerRight: () => <NotificationBell /> }} />
      <Stack.Screen name="PatientMedicalRecord" component={PatientMedicalRecordScreen} options={({ route }) => ({ title: route.params?.patientName || 'Dossier médical' })} />
    </Stack.Navigator>
  );
}

function AdminTabs() {
  return <Tab.Navigator screenOptions={tabOptions} backBehavior={TAB_BACK}>
    <Tab.Screen name="Dashboard" component={AdminDashboardScreen} options={{ title: 'Accueil' }} />
    <Tab.Screen name="Doctors" component={DoctorsListScreen} options={{ title: 'Médecins' }} />
    <Tab.Screen name="Patients" component={PatientsStack} options={{ title: 'Patients', headerShown: false }} />
    <Tab.Screen name="AppointmentsTab" component={AppointmentsListScreen} options={{ title: 'Rendez-vous' }} />
    <Tab.Screen name="Invoices" component={InvoicesScreen} options={{ title: 'Factures' }} />
    <Tab.Screen name="Profile" component={ProfileScreen} options={{ title: 'Profil' }} />
  </Tab.Navigator>;
}
function DoctorTabs() {
  return <Tab.Navigator screenOptions={tabOptions} backBehavior={TAB_BACK}>
    <Tab.Screen name="Dashboard" component={DoctorDashboardScreen} options={{ title: 'Accueil', headerShown: false }} />
    <Tab.Screen name="AppointmentsTab" component={AppointmentsListScreen} options={{ title: 'Rendez-vous', headerShown: false }} />
    <Tab.Screen name="ChatTab" component={ConversationsScreen} options={{ title: 'Chat', headerShown: false }} />
    <Tab.Screen name="Patients" component={PatientsStack} options={{ title: 'Patients', headerShown: false }} />
    <Tab.Screen name="Profile" component={ProfileScreen} options={{ title: 'Profil' }} />
  </Tab.Navigator>;
}
function PatientTabs() {
  return <Tab.Navigator screenOptions={tabOptions} backBehavior={TAB_BACK}>
    <Tab.Screen name="Dashboard" component={PatientDashboardScreen} options={{ title: 'Accueil', headerShown: false }} />
    <Tab.Screen name="AppointmentsTab" component={AppointmentsListScreen} options={{ title: 'Rendez-vous', headerShown: false }} />
    <Tab.Screen name="ChatTab" component={ConversationsScreen} options={{ title: 'Chat', headerShown: false }} />
    <Tab.Screen name="Profile" component={ProfileScreen} options={{ title: 'Profil', headerShown: false }} />
  </Tab.Navigator>;
}
function Tabs() {
  const { user } = useAuth();
  if (user.role === 'admin') return <AdminTabs />;
  if (user.role === 'doctor') return <DoctorTabs />;
  return <PatientTabs />;
}

export default function MainNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShadowVisible: false, headerStyle: { backgroundColor: COLORS.bg }, headerTitleStyle: { fontWeight: '700' } }}>
      <Stack.Screen name="Main" component={Tabs} options={{ headerShown: false }} />
      <Stack.Screen name="Notifications" component={NotificationsScreen} options={{ title: 'Notifications', headerBackTitle: 'Retour' }} />
      <Stack.Screen name="DoctorVerification" component={DoctorVerificationScreen} options={{ title: 'Vérification', headerBackTitle: 'Retour' }} />
      <Stack.Screen name="DoctorReview" component={DoctorReviewScreen} options={{ title: 'Examen du dossier', headerBackTitle: 'Retour' }} />
      <Stack.Screen name="TriageForm" component={TriageScreen} options={{ title: 'Orientation', headerBackTitle: 'Retour' }} />
      <Stack.Screen name="Triage" component={AiChatScreen} options={{ title: 'Assistant IA', headerBackTitle: 'Retour' }} />
      <Stack.Screen name="PatientMedicalRecords" component={MyMedicalRecordScreen} options={{ title: 'Mon dossier médical', headerBackTitle: 'Retour' }} />
      <Stack.Screen name="DoctorSearch" component={DoctorSearchScreen} options={{ title: 'Trouver un médecin', headerBackTitle: 'Retour' }} />
      <Stack.Screen name="Payment" component={PaymentScreen} options={{ title: 'Paiement', headerBackTitle: 'Retour' }} />
      <Stack.Screen name="BookAppointment" component={BookAppointmentScreen} options={{ title: 'Prendre rendez-vous', headerBackTitle: 'Retour' }} />
      <Stack.Screen name="Chat" component={ChatScreen} options={{ headerBackTitle: 'Retour' }} />
      <Stack.Screen name="VideoCall" component={VideoCallScreen} options={{ headerShown: false, presentation: 'fullScreenModal' }} />
    </Stack.Navigator>
  );
}

const styles = StyleSheet.create({
  iconStage: { width: 34, height: 29, alignItems: 'center', justifyContent: 'center' },
  iconBubble: { width: 34, height: 29, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  iconBubbleActive: { backgroundColor: '#EAF3FF' },
});
