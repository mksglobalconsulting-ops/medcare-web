/**
 * ADRESSES DES ÉCRANS (liens profonds)
 *
 * Sur le web, chaque écran a maintenant sa propre adresse : le bouton « Précédent » du navigateur ou du téléphone
 * revient à l'écran précédent (au lieu de quitter l'application), l'actualisation de la page reste sur le même écran,
 * et un lien peut être partagé ou mis en favori. Sur téléphone, le préfixe `medcare://` ouvre l'application.
 *
 * `initialRouteName` : quand on arrive directement sur un écran (lien, actualisation), l'écran « de base » est placé
 * dessous, ce qui garantit un bouton Retour fonctionnel.
 *
 * Pour AJOUTER un écran : le déclarer dans son navigateur (MainNavigator.js ou AuthNavigator.js) PUIS lui donner une
 * adresse ici. Les écrans qui ont besoin d'un objet en paramètre (Chat, Appel vidéo) n'ont pas d'adresse utile :
 * s'ils sont ouverts sans rendez-vous, ils renvoient à la liste des rendez-vous.
 */
const PREFIXES = ['medcare://'];

export const authLinking = {
  prefixes: PREFIXES,
  config: {
    initialRouteName: 'Welcome',
    screens: {
      Welcome: '',
      Login: 'connexion',
      Register: 'inscription/:role', // :role = patient ou doctor
    },
  },
};

export const mainLinking = {
  prefixes: PREFIXES,
  config: {
    initialRouteName: 'Main',
    screens: {
      Main: {
        path: '',
        screens: {
          Dashboard: 'accueil',
          AppointmentsTab: 'rendez-vous',
          MedicalRecords: 'dossier',
          Invoices: 'factures',
          Doctors: 'medecins',
          Patients: { path: 'patients', screens: { PatientsList: '', PatientMedicalRecord: ':patientId' } },
          Profile: 'profil',
        },
      },
      Notifications: 'notifications',
      DoctorVerification: 'verification',
      DoctorReview: 'dossier-medecin/:doctorId',
      Triage: 'orientation',
      BookAppointment: 'reserver',
      Chat: 'chat',
      VideoCall: 'appel',
    },
  },
};

/** Titre de l'onglet du navigateur : « Écran · Medcare ». */
export const documentTitle = {
  formatter: (options, route) => `${options?.title ?? route?.name ?? 'Medcare'} · Medcare`,
};
