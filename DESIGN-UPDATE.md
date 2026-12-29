# MedCare — première refonte UI

Cette livraison met en place la première passe de la direction artistique validée :
- palette bleu médical / blanc / cyan centralisée dans `src/constants/theme.js` ;
- tableau de bord patient repensé avec accès aux services, assistant IA et prochain rendez-vous ;
- tableau de bord médecin repensé avec indicateurs et agenda du jour ;
- tableau de bord administrateur repensé avec indicateurs, suivi opérationnel et répartition des rendez-vous ;
- composants de cartes, boutons et barre d'onglets harmonisés.

Les appels API, noms de routes et règles métier existants ont été conservés autant que possible.
Les données affichées restent celles fournies par le backend ; aucune donnée de démonstration n'a été ajoutée au fonctionnement.

## Écran d'ouverture — V1
- splash screen harmonisé avec la palette MedCare, un fond légèrement bleuté et une signature de marque ;
- animation Lottie existante et logo officiel conservés ;
- écran de bienvenue restructuré avec promesse produit, bénéfices clés et choix patient/médecin ;
- accès connexion conservé ;
- logique de session, routes et navigation conservées.

## Authentification et navigation — V2

- Écran de connexion repensé : zone de marque lumineuse, message d'accueil, formulaire en carte, retours d'erreur visibles et accès rapide aux parcours patient / médecin.
- Écran d'inscription repensé : sélection de rôle plus claire, sections structurées, champs regroupés et informations professionnelles conditionnelles pour les médecins.
- Barre de navigation modernisée : surface blanche flottante, coins arrondis, ombre discrète et icônes avec animation de ressort à la sélection. Les onglets et les destinations par rôle restent inchangés.
- Les règles métier, les champs transmis à l'API, la validation et le contexte d'authentification sont conservés.

## Référence visuelle fournie — V3
La planche MedCare fournie sert désormais de référence de direction artistique pour la suite : bleu médical lumineux, fonds blanc/bleu très pâle, cartes arrondies, hiérarchie typographique nette, icônes cohérentes et navigation inférieure compacte.

- Connexion rapprochée de la maquette : logo centré, titre « Connexion », formulaire compact, mémorisation de session côté interface et CTA bleu. Les boutons Google/Apple de la planche ne sont pas affichés car aucune authentification Google/Apple n'est configurée dans le backend actuel.
- Navigation patient ramenée à quatre entrées comme sur la maquette : Accueil, Rendez-vous, Chat et Profil. L'accès au dossier médical est conservé depuis le raccourci du tableau de bord.
- Ajout d'un écran Messages/Conversations qui liste les rendez-vous actifs et ouvre le chat correspondant, avec les données réellement retournées par l'API.
- Les appels vidéo restent accessibles depuis le chat d'une consultation, sans créer de faux rendez-vous ni de faux profils.

La planche est une composition de référence et non un export d'écrans fonctionnels : les photos de médecins, notes, disponibilités, graphiques et chiffres fictifs qu'elle contient ne sont pas copiés comme données. Les vues restent alimentées par le backend MedCare existant.
- Ajout d'un parcours de recherche de médecins : recherche par nom/spécialité, filtres de spécialité, fiches alimentées par l'API et réservation avec le médecin présélectionné.
- Le tableau de bord patient reprend les quatre raccourcis de la planche (consultation, chat, appel vidéo, dossier médical) ; les fonctions restent reliées aux écrans et routes réellement disponibles.
