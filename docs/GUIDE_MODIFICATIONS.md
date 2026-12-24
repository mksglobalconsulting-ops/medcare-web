# Medcare — Guide de modification du projet

Application mobile **React Native (Expo SDK 51)** de téléconsultation : patients et médecins, appel vidéo, chat,
et orientation automatique par IA. Identité visuelle : bleu médical.

> **État de livraison.** L'application compile (mobile et web) mais **n'a pas été exécutée sur un téléphone**. Le backend fourni (section 6) est, lui,
> testé de bout en bout (106 vérifications automatiques, sur PostgreSQL). Prévois une session de test réelle sur Android avant toute diffusion.

---

## 1. Parcours de l'application

```
Lancement → Logo animé plein écran ─┬─ session existante → Application (onglets selon le rôle)
                                 └─ pas de session    → Bienvenue → Inscription patient / médecin  ou  Connexion

Patient : Accueil → « Consulter un médecin » → Orientation IA → médecin + créneau + mode (vidéo/chat)
          → Rendez-vous confirmé → Rendez-vous → [Appel vidéo] [Chat]
Médecin : Accueil (consultations du jour + résumé IA du patient) → Rendez-vous → [Appel vidéo] [Chat] → Patients → dossier médical
Admin   : tableau de bord, médecins, patients, rendez-vous, factures
```

## 2. Structure des dossiers

```
medcare-mobile/
├── App.js                    point d'entrée
├── app.json                  nom, icône, splash natif, permissions caméra/micro, identifiants Android/iOS
├── eas.json                  profils de build (APK de test / bundle de production)
├── assets/                   animation d'ouverture (splash/splash.json), logo-full, logo-mark, icon, adaptive-icon, splash
├── branding/                 vos fichiers d'origine (animation Lottie, logo, emblème)
├── scripts/build-splash.py        prépare l'animation d'ouverture (centrage, taille)
├── scripts/build-brand-assets.py  régénère les logos et icônes à partir de branding/
└── src/
    ├── components/           briques d'interface réutilisables
    ├── constants/            theme.js (couleurs) · config.js (URL API, réglages)
    ├── context/              AuthContext.js (session)
    ├── navigation/           Root / Auth / Main
    ├── screens/              un dossier par domaine fonctionnel
    ├── services/             appels réseau (api, triage, consultation)
    └── utils/                redFlags.js (détection locale d'urgences)
```

## 3. Logos, icônes et animation d'ouverture

Les visuels de la marque viennent de fichiers rangés dans le dossier `branding/` (non embarqués dans l'application) :

| Fichier source | Rôle |
|---|---|
| `branding/splash-lottie.json` | **Animation d'ouverture** (format Lottie : le logo apparaît en fondu en grossissant légèrement) |
| `branding/logo-transparent.png` | Logo complet haute définition (cœur + « Medcare »), fond transparent |
| `branding/icone-app.png` | Emblème seul (le cœur), fond transparent |
| `branding/logo-fond-blanc.png`, `branding/logo-anime.gif` | Conservés pour référence : l'application ne les utilise plus (le GIF a été remplacé par l'animation Lottie) |

**Changer l'animation d'ouverture** : remplacez `branding/splash-lottie.json`, puis :
```bash
pip install pillow numpy
python3 scripts/build-splash.py
```
Le script produit `assets/splash/splash.json`, que l'application lit. **Changer les logos et icônes** : remplacez `logo-transparent.png` et `icone-app.png`, puis `python3 scripts/build-brand-assets.py` (régénère `assets/logo-full.png`, `logo-mark.png`, `brand.json`, `icon.png`, `adaptive-icon.png`, `splash.png` et les icônes de `public/`).

**Pourquoi un script de préparation pour l'animation.** Le fichier d'origine avait deux défauts de construction : l'image du logo (2048 px) était plus large que la scène (1080 px), donc **le mot « Medcare » était coupé** sur les côtés, et le logo n'était pas au milieu de son image (décalé de 112 px vers la droite), donc **décentré**. Le script :
- retire le fond blanc de l'image (le rendu sur blanc reste identique, écart de couleur moyen de 1 sur 255) ;
- recadre sur le logo réel et place son centre au **milieu exact** de la scène (mesuré : écart inférieur à 1 pixel, marges gauche/droite et haut/bas égales) ;
- règle la taille : `LOGO_WIDTH_FRACTION` (0,80 par défaut = 80 % de la largeur de l'écran) ; durée du fondu et du grossissement : `FADE_FRAMES`, `SCALE_FRAMES`, `START_SCALE`.

**Comment fonctionne l'ouverture** (`src/screens/splash/SplashScreen.js`). L'animation est jouée plein écran sur fond blanc, en mode « contain » : la scène est centrée sur tous les écrans (téléphone, tablette, ordinateur) et le logo n'est jamais coupé. Quand l'animation se termine, l'écran reste `SPLASH_HOLD_MS` millisecondes (`src/constants/config.js`), puis fondu vers l'application, une fois la session lue. Si l'animation ne peut pas être lue sur un appareil, un logo fixe apparaît en fondu à la place, et un délai de sécurité empêche tout blocage. Le fond blanc est obligatoire : « Med » est bleu marine et disparaîtrait sur un fond sombre. Le splash natif de `app.json` est blanc lui aussi, sans saut de couleur au démarrage.

**Page de bienvenue** (`src/screens/onboarding/WelcomeScreen.js`). Le logo est centré dans toute la zone du haut ; en dessous, le slogan et trois pastilles de services (Vidéo, Chat, Orientation IA) ; le panneau d'actions (patient, médecin, connexion) est collé en bas de l'écran. Sur un petit téléphone (moins de 700 px de haut), les pastilles disparaissent et le logo rétrécit au lieu de déborder ; la page reste défilable en dernier recours.

> **Limite :** le rendu a été vérifié sur le web (navigateur simulé) et par calcul sur l'animation elle-même. Je n'ai pas pu l'essayer sur un vrai téléphone Android ou iPhone : essayez-la avant de publier. Pour un APK, l'animation Lottie est prise en charge par `lottie-react-native` (version 6.7.0, celle d'Expo SDK 51).

## 4. Fichiers et classes : rôle et modifications possibles

### 4.1 Configuration

| Fichier | Rôle | Tu peux y modifier |
|---|---|---|
| `src/constants/theme.js` | **Source unique de l'identité visuelle** : `COLORS`, `SPACING`, `RADIUS`, `SHADOW`, `FONT`, libellés de statuts (`STATUS_LABELS`, `URGENCY_LABELS`, `MODE_LABELS`, `ROLE_LABELS`) | Teintes de bleu, arrondis, ombres, textes des statuts. Un changement ici se propage partout |
| `src/constants/config.js` | `API_URL` (lit `EXPO_PUBLIC_API_URL`), nom et slogan de l'app, `EMERGENCY_NUMBER`, fréquence du chat, `SPLASH_HOLD_MS` (pause sur la dernière image du logo) | **L'URL du backend** (obligatoire), le numéro d'urgence **à vérifier pour ton pays** |
| `app.json` | Nom « Medcare », identifiant `com.fahniente.medcare`, permissions, couleurs du splash natif | Identifiant du package (à fixer avant la 1re publication : il ne change plus ensuite), version |
| `eas.json` | Profils de build EAS | Rarement |
| `package.json` | Dépendances | Ajout de bibliothèques |

### 4.2 Composants réutilisables (`src/components/`)

| Composant | Fonction | Props principales |
|---|---|---|
| `Logo.js` | Affiche `logo-mark.png` (emblème) ou `logo-full.png` (avec le mot MedCare) | `size`, `variant` (`mark` / `full`) |
| `Button.js` | Bouton : variantes `primary`, `soft`, `outline`, `ghost`, `danger`, `success`, `light` ; icône ; état de chargement | `title`, `variant`, `icon`, `small`, `loading` |
| `Input.js` | Champ texte avec icône, bordure active, œil sur mot de passe | `label`, `icon`, `secureTextEntry`, `multiline` |
| `Select.js` | Liste déroulante native stylée | `items`, `placeholder` |
| `Card.js` | Carte blanche avec ombre douce | `style` |
| `Badge.js` | Pastille de statut colorée | `label`, `color`, `bg` |
| `Chip.js` | Puce sélectionnable (symptômes, créneaux, durées) | `label`, `selected`, `onPress` |
| `Avatar.js` | Initiales dans un cercle | `name`, `size`, `tone` |
| `EmptyState.js` | Message de liste vide avec icône | `icon`, `text` |
| `ScreenHeader.js` | Titre + sous-titre d'écran | `title`, `subtitle`, `right` |
| `Screen.js` | Conteneur défilant : fond, bandeaux erreur/succès, rafraîchissement par tirage | `error`, `success`, `onRefresh` |

### 4.3 Navigation (`src/navigation/`)

| Fichier | Rôle | Modifier pour… |
|---|---|---|
| `RootNavigator.js` | Affiche le **Splash**, puis `AuthNavigator` ou `MainNavigator` selon la session | Changer le thème de navigation |
| `AuthNavigator.js` | Pile Bienvenue → Connexion → Inscription | Ajouter « mot de passe oublié » |
| `MainNavigator.js` | Onglets par rôle (`PatientTabs`, `DoctorTabs`, `AdminTabs`) + écrans plein écran (`Triage`, `BookAppointment`, `Chat`, `VideoCall`) | Ajouter/retirer un onglet ou un écran, changer les icônes (`TAB_ICONS`) |

### 4.4 Session (`src/context/AuthContext.js`)

`AuthProvider` / `useAuth()` : `user`, `loading`, `login()`, `register()`, `logout()`. Token JWT et profil stockés dans `AsyncStorage`.
Déconnexion automatique si le serveur répond **401** (via `setUnauthorizedHandler` dans `api.js`).
> Amélioration recommandée pour la production : stocker le token dans `expo-secure-store` plutôt que `AsyncStorage` (non chiffré).

### 4.5 Écrans (`src/screens/`)

| Fichier | Fonction | Modifier pour… |
|---|---|---|
| `splash/SplashScreen.js` | **Animation Lottie du logo, plein écran et centrée** ; attend la fin de l'animation et la lecture de la session ; repli sur un logo fixe en cas de problème ; délai de sécurité | `SPLASH_HOLD_MS` ; l'animation elle-même se règle via `branding/` et `scripts/build-splash.py` |
| `onboarding/WelcomeScreen.js` | Page d'accueil : logo centré, slogan, pastilles de services, panneau d'actions (patient, médecin, connexion) ; s'adapte aux petits écrans | Textes, pastilles `FEATURES`, tailles |
| `auth/LoginScreen.js` | Connexion (email + mot de passe), bandeau « session expirée », liens « Je suis patient / médecin » vers l'inscription ; retour par l'en-tête natif | Champs, messages d'erreur |
| `auth/RegisterScreen.js` | Inscription **patient** ou **médecin** ; le profil se change d'un appui (Patient / Médecin) **sans perdre la saisie**. Exporte `SPECIALTIES` | **La liste `SPECIALTIES`** : elle doit rester identique à celle de la base, l'IA s'y réfère |
| `triage/TriageScreen.js` | **Orientation IA** : symptômes + durée → urgence, spécialité, médecins et créneaux proposés → choix du mode → réservation. Alerte d'urgence locale | Symptômes rapides (`QUICK_SYMPTOMS`), durées, nombre de créneaux affichés, textes d'avertissement |
| `appointments/BookAppointmentScreen.js` | Réservation manuelle (médecin, sélecteurs de date/heure, mode) | Règles de créneaux |
| `appointments/AppointmentsListScreen.js` | Liste des rendez-vous ; boutons **Appel vidéo / Chat** sur les rendez-vous confirmés ; changement de statut (médecin/admin) | Conditions d'accès (ex. fenêtre horaire) via `canJoin` |
| `consultation/ChatScreen.js` | Chat patient ↔ médecin, envoi optimiste, rafraîchissement toutes les 3 s, bouton vidéo dans l'en-tête | Passage aux WebSockets, pièces jointes |
| `consultation/VideoCallScreen.js` | Demande caméra/micro, récupère l'URL de salle auprès du serveur, l'affiche en WebView, bouton raccrocher | Changer de fournisseur vidéo (se fait côté serveur) |
| `dashboard/PatientDashboardScreen.js` | Accueil patient : carte « Consulter un médecin » + prochains rendez-vous | Mise en avant, raccourcis |
| `dashboard/DoctorDashboardScreen.js` | Consultations du jour + **résumé d'orientation IA** (champ `reason`) | Informations affichées |
| `dashboard/AdminDashboardScreen.js` | Statistiques globales | Indicateurs |
| `doctors/DoctorsListScreen.js` | Annuaire ; **l'administrateur y valide les médecins** (n° d'ordre) | Filtres, recherche |
| `patients/PatientsListScreen.js` | Annuaire des patients (un médecin ne voit que les siens) | Filtres, recherche |
| `medical/MyMedicalRecordScreen.js` / `PatientMedicalRecordScreen.js` | Dossier médical (lecture patient) / diagnostics et ordonnances (écriture médecin) | Champs d'ordonnance |
| `invoices/InvoicesScreen.js` | Facturation : création, consultation, « payée » | Moyens de paiement (Mobile Money à prévoir) |
| `profile/ProfileScreen.js` | Profil et **déconnexion** | Modification du profil, suppression de compte |

### 4.6 Services et utilitaires

| Fichier | Rôle |
|---|---|
| `services/api.js` | Instance Axios, ajoute le token, gère le 401 |
| `services/triageService.js` | `analyzeSymptoms()` → `POST /ai/triage` ; `bookFromTriage()` → `POST /appointments` |
| `services/consultationService.js` | `fetchMessages()`, `sendMessage()`, `fetchVideoRoom()` |
| `utils/redFlags.js` | Expressions régulières de signes d'alerte, testées **avant** l'appel IA. **À faire relire par un médecin** |

## 5. Comment fonctionne l'IA d'orientation

1. Le patient décrit ses symptômes. `redFlags.js` détecte localement les urgences (douleur thoracique, détresse respiratoire…) et affiche
   immédiatement un encadré d'alerte avec le bouton d'appel, **même si le serveur est hors ligne**.
2. L'app envoie le texte à `POST /ai/triage`. Le serveur interroge le modèle, qui **classe seulement** : urgence + spécialité (choisie parmi celles de la base).
3. **Le code serveur choisit les médecins et créneaux** (spécialité, disponibilité, charge du jour). L'IA ne peut ni inventer un médecin ni un horaire.
4. Si l'IA échoue, des règles de mots-clés prennent le relais (`aiTriage.js`).
5. Le résumé est enregistré dans le rendez-vous : le médecin le voit sur son tableau de bord.

Limites à assumer : l'orientation n'est **pas un diagnostic**. Les textes d'avertissement de l'écran doivent rester visibles. Avant le lancement,
fais valider les règles et le prompt (`SYSTEM` dans `aiTriage.js`) par un professionnel de santé, et vérifie les obligations légales de ton pays
sur les données de santé et la télémédecine.

## 6. Le backend (projet séparé : `medcare-backend`)

Le serveur est fourni dans l'archive `medcare-backend.zip` (Node.js + Express + PostgreSQL). Il implémente toutes les routes utilisées par l'application :
comptes patient/médecin, rendez-vous, orientation IA, chat, salle vidéo, dossiers médicaux, factures, statistiques admin.
Mise en route locale et mise en ligne : `README.md` et `GUIDE_DEMARRAGE.md` du backend.

**Adresse du serveur dans l'app :** variable `EXPO_PUBLIC_API_URL` (fichier `.env`, voir `.env.example`, ou variable Vercel). Plus besoin de modifier `config.js`.

**Règles implémentées côté serveur (à connaître)**
- Un patient réserve un créneau libre → le rendez-vous est **confirmé automatiquement** (`AUTO_CONFIRM`). Deux patients ne peuvent jamais avoir le même créneau.
- Les médecins s'inscrivent **non vérifiés** : invisibles des patients jusqu'à validation par l'administrateur (onglet Médecins).
- Un médecin ne voit que **ses** patients et leurs dossiers. Un patient ne voit que son dossier. Le chat et la salle vidéo sont limités au patient et au médecin du rendez-vous, tant qu'il est confirmé.
- L'orientation : l'IA classe (urgence + spécialité), le **code** choisit médecin et créneaux (charge du jour la plus faible, créneau le plus proche). Sans clé `ANTHROPIC_API_KEY`, des règles de mots-clés prennent le relais.
- Le total d'une facture est calculé par le serveur. Le rôle administrateur ne peut pas être créé depuis l'application.

**Vidéo :** `meet.jit.si` (public) convient aux tests, pas à la production. Pour un vrai déploiement : Jitsi auto-hébergé ou un service dédié, via `VIDEO_BASE_URL` côté serveur.

**Réseau :** en Afrique centrale, la vidéo est sensible à la bande passante ; le chat reste le mode de repli (proposé à la réservation).

## 7. Points de sécurité corrigés ou à traiter

- **Corrigé :** l'inscription publique proposait le rôle « Administrateur ». Retiré de l'application — **à bloquer aussi côté serveur**.
- **Corrigé :** `app.json` référençait `assets/icon.png` absent de l'archive (le build aurait échoué).
- **Corrigé :** saisie manuelle de la date en texte → sélecteurs natifs ; déconnexion automatique sur token expiré.
- **À faire :** HTTPS obligatoire en production (`API_URL`), `expo-secure-store` pour le token, vérification des diplômes des médecins avant `verified = 1`,
  limitation de débit sur `/ai/triage`, politique de confidentialité et consentement.

## 8. Démarrer

```bash
npm install
# 1. éditer src/constants/config.js  (API_URL)
# 2. déposer ton logo dans assets/
npx expo start          # test avec Expo Go
```
Remarque : `expo-camera` et `react-native-webview` fonctionnent dans Expo Go pour les tests, mais pour la production lance un build EAS
(`eas build --platform android --profile preview`).


## 9. Version web : téléphone et ordinateur (Vercel)

Le même projet produit le site : `npm run build:web` crée le dossier `dist/` ; `npm run web` le lance en local.

**Affichage adaptatif** (`src/components/WebFrame.js`)
- **Téléphone ou fenêtre étroite (< 768 px) :** l'application occupe tout l'écran, comme l'application native.
- **Tablette / ordinateur :** l'application est centrée dans une colonne de 600 px avec un fond neutre de chaque côté. Les cartes ne s'étirent pas sur toute la largeur.
- Le logo animé d'ouverture reste en plein écran dans les deux cas (taille plafonnée à 560 px sur grand écran).
- Pour changer la largeur de la colonne : `FRAME_MAX_WIDTH` ; le seuil : `DESKTOP_BREAKPOINT`.

**Installation depuis le navigateur (PWA)**
- Android (Chrome) : menu ⋮ → « Installer l'application » ou « Ajouter à l'écran d'accueil ».
- iPhone (Safari) : bouton Partager → « Sur l'écran d'accueil ».
- Ordinateur (Chrome/Edge) : icône d'installation dans la barre d'adresse.
L'application s'ouvre alors sans barre de navigateur, avec l'icône Medcare. Fichiers : `public/manifest.json` et `public/*.png` (icônes, régénérées par `scripts/build-brand-assets.py`). Il n'y a pas de mode hors ligne : une connexion est nécessaire.

**Déploiement :** pousse le projet sur Git et importe-le dans Vercel (framework « Other »). `vercel.json` fournit la commande de build, le dossier de sortie et la redirection vers `index.html`. `scripts/fix-vercel-assets.js` corrige deux points après l'export : le dossier `node_modules` ignoré par Vercel (icônes invisibles) et l'ajout des balises d'installation.

**Adaptations web déjà faites :** appel vidéo en `<iframe>` (`VideoCallScreen.web.js`, chargé automatiquement), champs date/heure HTML dans la réservation.

**Prérequis :** définir `EXPO_PUBLIC_API_URL` dans Vercel (backend en **HTTPS**, `CORS_ORIGINS` du backend = ton domaine Vercel), puis redéployer.

**Limites à connaître**
- Le rendu web a été compilé mais **pas vérifié visuellement** dans un navigateur (aucun navigateur n'était disponible pour mes tests). Ouvre-le sur un téléphone et sur un ordinateur avant de le montrer.
- C'est une mise en page « application mobile centrée » sur ordinateur, pas un tableau de bord de bureau. Une vraie version bureau (menu latéral, plusieurs colonnes, tableaux pour l'administrateur) demande un travail de conception dédié.
- Caméra et micro exigent HTTPS et l'autorisation du navigateur. Sur iPhone, l'appel vidéo dans une page installée peut être limité par Safari : prévoir le chat comme repli.

**Dépannage : page blanche sur Vercel.** Cause rencontrée : `expo-font` était installé dans une version trop récente (58) pour Expo 51, ce qui faisait planter
l'application au démarrage (« registerWebModule is not a function »). Le correctif est fixé dans `package.json` : `"expo-font": "~12.0.10"`.
Si tu ajoutes une dépendance Expo plus tard, installe-la avec `npx expo install <nom>` (et non `npm install`) pour obtenir la version compatible.


## 10. Notifications (la cloche)

Chaque profil a une cloche avec une pastille rouge (nombre de non lues), sur l'accueil et dans l'en-tête des onglets. Un appui ouvre l'écran **Notifications** :
liste du plus récent au plus ancien, point bleu sur les non lues, bouton « Tout lire ». Appuyer sur une notification la marque comme lue et ouvre l'onglet concerné.

**Qui est alerté, et de quoi**

| Événement | Destinataire | Message |
|---|---|---|
| Un patient réserve | Médecin | « Nouveau rendez-vous » (patient, date, mode) |
| Rendez-vous créé | Patient | « Rendez-vous confirmé » (ou « en attente ») |
| Changement de statut | L'autre partie | Confirmé, annulé, terminé |
| Message de chat | L'autre partie | « Nouveau message » (une seule alerte non lue par rendez-vous, pas de spam) |
| Diagnostic avec ordonnance | Patient | « Ordonnance disponible » |
| Diagnostic sans ordonnance | Patient | « Nouveau compte rendu » |
| Facture créée / payée | Patient | « Nouvelle facture » / « Paiement enregistré » |
| Inscription d'un médecin | Administrateurs | « Médecin à valider » |
| Validation ou retrait | Médecin | « Profil validé » / « Validation retirée » |
| 1 h avant une consultation confirmée | Patient et médecin | « Rappel de consultation » (une seule fois) |

**Où modifier**
- Textes et déclencheurs : côté serveur, dans les routes (`appointments.js`, `consultations.js`, `medical.js`, `invoices.js`, `doctors.js`, `auth.js`) via la fonction `notify(...)` de `services/notify.js`.
- Rappels : `services/reminders.js` (fenêtre `windowMin`, 60 min par défaut).
- Icônes et couleurs par type : tableau `KIND` dans `src/screens/notifications/NotificationsScreen.js`.
- Fréquence de vérification : `POLL_MS` (30 s) dans `src/context/NotificationsContext.js`.
- Une notification n'interrompt jamais l'action qui la déclenche : en cas d'échec, l'erreur est seulement journalisée.

**Limites à connaître**
- La cloche se met à jour **application ouverte** (vérification toutes les 30 s et au retour dans l'application). Application fermée, rien n'arrive sur le téléphone.
- Les vraies notifications « push » (application fermée) demandent des identifiants Expo/Firebase, un enregistrement du jeton de chaque téléphone côté serveur et un envoi via le service Expo. Ce n'est pas inclus ; c'est l'étape suivante logique, après l'APK.
- Les rappels partent d'une tâche du serveur. Sur l'offre gratuite de Render (mise en veille), un rappel peut arriver en retard ou pas du tout si le serveur dort.
- Les notifications ne sont pas purgées automatiquement ; prévoir un nettoyage (par exemple au-delà de 90 jours) avant un usage intensif.


## 11. Vérification des médecins par documents légaux

Un médecin ne devient visible des patients qu'après examen de ses documents par un administrateur.

**Parcours.** Inscription (numéro d'ordre obligatoire et unique) → écran *Vérification professionnelle* : 3 documents obligatoires (carte ou attestation d'inscription à l'Ordre, diplôme, pièce d'identité) + justificatifs facultatifs → consentement → envoi → **examen** par l'administrateur → approuvé, refusé (motif obligatoire, le médecin corrige et renvoie) ou, plus tard, suspendu.

| Statut | Signification | Médecin visible des patients ? | Le médecin peut modifier ? |
|---|---|---|---|
| `incomplete` | Documents à fournir | Non | Oui |
| `pending` | Envoyé, en cours d'examen | Non | Non (verrouillé) |
| `approved` | Validé | **Oui** | Non |
| `rejected` | Refusé, motif donné | Non | Oui (puis renvoi) |
| `suspended` | Validation retirée, motif donné | Non | Non |

**Où modifier.**
- Documents obligatoires, formats, taille maximale (5 Mo), nombre de fichiers : `src/services/files.js` (serveur) et `REQUIRED_DOCS` / `DOC_LABELS` dans `src/services/verificationService.js` (application). Gardez les deux listes identiques.
- Règles et décisions : `src/routes/doctors.js` (serveur). Statuts affichés : `STATUS_INFO` (application).
- Écran du médecin : `src/screens/verification/DoctorVerificationScreen.js`. Écran d'examen : `DoctorReviewScreen.js`. Liste avec filtres : `src/screens/doctors/DoctorsListScreen.js`.
- Sélection de fichier et appareil photo : `src/utils/pickFile.js`.
- Table `doctor_documents` et colonnes `verification_*` : `src/schema.sql` (appliquées automatiquement au démarrage ; les médecins déjà validés avant cette fonction restent « approved »).

**Sécurité mise en place.**
- Le format d'un fichier est reconnu par son **contenu** (PDF, JPEG, PNG), jamais par son nom ni le type annoncé : un exécutable renommé en `.pdf` est refusé.
- Les documents ne sont lisibles que par **leur propriétaire et les administrateurs**, via un lien temporaire de 5 minutes valable pour un seul document. Les listes ne renvoient jamais le contenu des fichiers.
- Un dossier envoyé est verrouillé : le médecin ne peut plus ajouter, remplacer ou supprimer de document pendant l'examen.
- Un numéro d'ordre déjà utilisé est refusé (sans tenir compte des majuscules).
- Le consentement du médecin et la date d'envoi sont enregistrés ; l'identité de l'administrateur et la date de chaque décision aussi.
- Chaque décision déclenche une notification (médecin : validé, à corriger avec le motif, ou suspendu).

**Limites à connaître — à traiter avant l'ouverture à de vrais médecins.**
- **Aucune vérification automatique d'authenticité.** L'application organise l'examen ; c'est l'administrateur qui juge. Un document n'est pas prouvé authentique parce qu'il est lisible : confirmez toujours l'inscription auprès de l'**Ordre des médecins** de votre pays (la liste de contrôle de l'écran d'examen le rappelle). Un contrôle automatique (lecture du document, interrogation d'un registre officiel) n'est pas inclus.
- **Stockage dans la base de données.** Pratique pour démarrer, mais l'offre gratuite de Neon est limitée en taille (compter jusqu'à ~15 Mo par médecin au maximum) : prévoyez un stockage de fichiers dédié (S3 ou équivalent) si le nombre de médecins grandit.
- **Données personnelles sensibles** (pièces d'identité, diplômes). Il vous faut une politique de conservation (durée, suppression à la demande, qui y accède), une information claire aux médecins et le respect de la loi sur la protection des données de votre pays. Il n'existe pas encore d'écran de suppression de documents ni de purge automatique.
- **Comptes administrateurs puissants** : choisissez des mots de passe forts ; l'authentification à deux facteurs n'est pas incluse.
- Les liens de documents (5 min) apparaissent dans l'adresse de la page ouverte : ne les partagez pas.


## 12. Navigation et adresses des écrans

**Schéma.** Avant connexion : Bienvenue → Connexion ou Inscription (`AuthNavigator.js`). Après connexion : onglets selon le profil + écrans plein écran par-dessus (`MainNavigator.js`). Le fichier `src/navigation/linking.js` donne à chaque écran une adresse.

| Adresse | Écran | Profils |
|---|---|---|
| `/` | Bienvenue (avant connexion) · Accueil (après) | tous |
| `/connexion` · `/inscription/patient` · `/inscription/doctor` | Connexion · Inscription | avant connexion |
| `/accueil` · `/rendez-vous` · `/profil` | Onglets Accueil, Rendez-vous, Profil | tous |
| `/dossier` · `/factures` | Mon dossier · Factures | patient (factures : aussi administrateur) |
| `/medecins` | Médecins (examen des dossiers) | administrateur |
| `/patients` · `/patients/12` | Liste des patients · dossier d'un patient | médecin, administrateur |
| `/notifications` · `/orientation` · `/reserver` | Notifications · Orientation IA · Réservation manuelle | selon le profil |
| `/verification` · `/dossier-medecin/5` | Documents du médecin · Examen d'un dossier | médecin · administrateur |
| `/chat` · `/appel` | Chat · Appel vidéo | ouverts depuis un rendez-vous |

**Ce que cela apporte (web).** Le bouton « Précédent » du navigateur revient à l'écran précédent au lieu de quitter l'application ; l'actualisation de la page reste sur le même écran ; un écran peut être partagé par lien ; le titre de l'onglet du navigateur suit l'écran (« Rendez-vous · Medcare »). Sur le web, les onglets mémorisent aussi l'ordre de visite, donc « Précédent » revient à l'onglet précédent. Sur téléphone, le retour d'un onglet mène à l'Accueil puis quitte l'application (comportement habituel d'Android) ; la constante `TAB_BACK` de `MainNavigator.js` règle ce choix.

**Règles de retour en arrière.**
- Connexion et Inscription ont l'en-tête natif avec la flèche de retour, comme tous les autres écrans ; plus de bouton texte maison.
- Arriver directement sur un écran (lien, actualisation) place l'écran « de base » dessous (`initialRouteName`) : le retour ne mène jamais à une impasse.
- Dans l'inscription, le choix Patient / Médecin se change sans retour arrière et sans perdre ce qui est saisi. Depuis la connexion, « Je suis patient » et « Je suis médecin » ouvrent directement le bon formulaire.
- Chat et Appel vidéo ont besoin d'un rendez-vous : ouverts sans (actualisation de la page), ils renvoient à la liste des rendez-vous au lieu de planter.
- Session expirée (le serveur répond 401 alors qu'un utilisateur était connecté) : retour à l'accueil avec un bandeau « Votre session a expiré ». Une déconnexion volontaire, ou un mauvais mot de passe, n'affiche pas ce bandeau.

**Ajouter un écran.** (1) l'écrire dans `src/screens/…` ; (2) le déclarer dans `MainNavigator.js` (ou `AuthNavigator.js`) ; (3) lui donner une adresse dans `linking.js`. Un écran qui reçoit un objet en paramètre (comme Chat) ne peut pas être restauré depuis une adresse : prévoyez une garde, comme dans `ChatScreen.js`.

**Limites connues.**
- Le comportement sur le web a été vérifié par parcours automatiques (29 vérifications dans un navigateur simulé, plus une répétition avec le vrai serveur). Le retour sur un vrai téléphone (geste iPhone, bouton Android) n'a pas pu être essayé ici.
- L'étiquette d'accessibilité du bouton retour est « Go back » en anglais : c'est la valeur fixée par la bibliothèque de navigation.
- Il n'existe pas de « Mot de passe oublié » : il demande un envoi d'email côté serveur (service d'email à choisir), non inclus.
- Raccrocher un appel vidéo ne demande pas de confirmation.
