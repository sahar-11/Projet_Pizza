# Sprint 2 - Pizza Pete's (adapte au code reel du Sprint 1)

## 1) Base de donnees (une seule fois)
Executer `pizza-backend/sql/sprint2.sql` dans MySQL (base pizza_petes).

## 2) Backend
- Copier le dossier `pizza-backend/src` PAR-DESSUS le `src` du projet (fusion, remplacer).
  `application.properties` n'est PAS inclus : garder le votre.
- Ajouter dans votre application.properties :  server.error.include-message=always
- Lancer PizzaBackendApplication.

## 3) Flutter
- Copier `flutter_app/lib` dans votre projet flutter_app (remplacer lib/).
- Ajouter `shared_preferences: ^2.3.2` dans pubspec.yaml puis `flutter pub get`.
- lib/api.dart : mettre l'IP du PC dans baseUrl.

## User Stories -> Endpoints
| US | Endpoint |
|----|----------|
| US3  | GET /api/utilisateurs/{id} ; PUT /api/utilisateurs/{id}/profil |
| US9  | GET /api/paniers/utilisateur/{uid} ; POST .../{pid}/lignes ; PUT .../{pid}/lignes/{lid}?quantite=N ; DELETE .../{pid}/lignes/{lid} |
| US7  | POST /api/paniers/{pid}/valider  body {modeReception: LIVRAISON|RETRAIT, adresseLivraison} |
| US12 | GET /api/commandes/{id} ; PUT /api/commandes/{id}/statut?statut=... |
| US13 | GET /api/commandes/utilisateur/{uid} |
| US14 | POST /api/favoris {utilisateurId, commandeId, nom} ; GET /api/favoris/utilisateur/{uid} ; DELETE /api/favoris/{id} |
| US15 | POST /api/commandes/{id}/recommander ; POST /api/favoris/{id}/recommander |
