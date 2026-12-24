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
