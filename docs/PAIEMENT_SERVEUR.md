# Contrat du paiement (à réaliser côté serveur)

- `POST /api/payments` `{ appointmentId, operator: "orange"|"mtn", phone }` → `{ paymentId, status }`
- `GET /api/payments/:paymentId` → `{ paymentId, status: "pending"|"successful"|"failed" }`

Règles : vérifier que le rendez-vous appartient au patient connecté ; calculer le montant sur le serveur (tarif du médecin) ;
empêcher un double débit (un seul paiement en cours par rendez-vous) ; vérifier le résultat auprès du prestataire
(webhook signé ou interrogation) ; ne passer le rendez-vous à `confirme` qu'après succès, et refuser toute
confirmation manuelle d'un rendez-vous non payé. Les clés du prestataire restent sur le serveur.
