# RescueNow — Contexte de travail pour Claude

Ce document transmet le contexte du projet et l'état des travaux. Il ne remplace
pas le README principal. Accompagner l'équipe progressivement : expliquer les
choix en français simple, ne pas générer toute l'application d'un coup et attendre
la confirmation avant de commencer l'étape suivante.

## Objectif du projet

RescueNow est une plateforme de gestion des urgences. Un citoyen signale une
urgence depuis son application mobile. Les services coordonnent ensuite son
affectation à une ambulance et le suivi de l'intervention.

## Répartition convenue

| Composant | Responsable | Responsabilités principales |
| --- | --- | --- |
| Emergency Service | Développeuse actuelle | Enregistrement et consultation des urgences, cycle de vie du statut, diffusion des changements |
| Application mobile Citizen | Développeuse actuelle | Authentification citoyen, SOS, GPS, carte, confirmation et suivi en temps réel |
| Ambulance Service | Binôme | Données, disponibilité, statut et position des ambulances |
| Dispatch Service | Binôme | Affectations urgence-ambulance et coordination des missions |
| Application mobile Ambulance | Binôme | Réception et traitement des missions |
| Dashboard Admin Web | Binôme | Consultation et coordination depuis le tableau de bord |

Cette répartition doit être confirmée par les deux développeurs avant de
modifier un contrat partagé ou de commencer une fonctionnalité à responsabilité
incertaine.

## Architecture et décisions actuelles

- Backend : Node.js et TypeScript pour les microservices.
- Communication : gRPC avec contrats Protocol Buffers.
- Persistance actuelle : une base PostgreSQL `rescuenow`, avec un schéma par
  service (`emergency`, `ambulance`, `dispatch`).
- Client citoyen : Flutter et Dart.
- Carte : OpenStreetMap avec `flutter_map`.
- Dashboard : React.
- Environnement local : Docker Compose.
- Envoy est prévu pour l'accès des clients Web aux services gRPC; confirmer le
  besoin de gRPC-Web et sa configuration avec le binôme.

Emergency reste propriétaire des urgences et de leur stockage. Dispatch demande
les changements d'état par l'API gRPC d'Emergency; il ne lit ni n'écrit
directement dans le schéma `emergency`. Chaque autre service doit respecter la
même propriété de données.

`WatchEmergencies` envoie l'état courant puis les changements. Les instances
Emergency se relaient les mises à jour via PostgreSQL `LISTEN/NOTIFY`. Les
notifications ne sont pas un historique durable : après une coupure, le client
reçoit l'état le plus récent, mais pas nécessairement chaque état intermédiaire.

La base PostgreSQL partagée est le choix local actuel. Elle nécessite des
frontières strictes entre schémas et services; confirmer avec le binôme si cette
base unique est une décision d'architecture définitive ou une simplification de
développement.

## Contrats Protocol Buffers présents

Les contrats sont dans `proto/` :

- `common.proto` : enums partagés (`EmergencyType`, `EmergencyStatus`,
  `AmbulanceStatus`, `UserRole`) et `Location`.
- `emergency.proto` : API d'urgence, y compris création, consultation,
  changement de statut et abonnement en streaming.
- `ambulance.proto` : API des ambulances et de leur position.
- `dispatch.proto` : API des affectations et événements en streaming.
- `auth.proto` : brouillon du service d'authentification.

`emergency.proto` réutilise maintenant les enums de `common.proto`. Toute
modification d'un `.proto` partagé doit être discutée avec le binôme, et les
numéros des champs et enum values ne doivent jamais être réutilisés.

À valider ensemble avant de figer les contrats :

1. Qui est propriétaire d'`AuthService` et de la gestion des comptes.
2. Quels appels Dispatch utilise pour demander à Emergency le passage à
   `ASSIGNED`, `ON_THE_WAY` et `RESOLVED`.
3. Le comportement précis des flux streaming : filtres, autorisation,
   reconnexion et durée de conservation des événements.
4. Les informations d'ambulance copiées dans une urgence et leur source de
   vérité.
5. Comment React communique avec gRPC via Envoy (gRPC-Web ou autre passerelle).

## État du dépôt au 1er décembre 2026

### Environnement vérifié

Sur Windows :

- Git 2.47.1, Node.js 22.13.0 et npm 10.9.2 sont disponibles.
- Docker 29.10.1 et Docker Compose 5.8.1 sont disponibles.
- Flutter 3.47.5 et Dart 3.13.4 sont disponibles.
- `protoc` 36.2 est disponible.
- Le conteneur PostgreSQL 18 est en cours d'exécution et sain sur le port local
  `5433`.
- Buf n'est pas utilisable actuellement : le lanceur global échoue car son module
  manque. L'installation locale de Buf a également échoué au lancement du binaire
  Windows. `protoc` a validé `common.proto` et `emergency.proto`.

### Déjà réalisé

- Docker Compose démarre PostgreSQL pour la base commune `rescuenow`.
- Les schémas `emergency`, `ambulance` et `dispatch` sont initialisés.
- Emergency crée sa table `emergency.emergencies` et expose un service gRPC.
- Le client de test `services/emergency/tests/updateStatus.client.ts` a passé ses
  neuf vérifications de transitions de statut, lorsque le service et la base
  étaient démarrés.
- `WatchEmergencies` envoie un état initial et les transitions ultérieures. Un
  test entre deux processus sur des ports distincts a vérifié la diffusion
  inter-instance, ainsi que les erreurs d'identifiant invalide et d'urgence
  inconnue.
- Le README principal contient les instructions de démarrage local.

### Travail présent dans le dépôt

Au dernier contrôle, le dossier `services/emergency/` contenait le code du
service et ses tests. Les dossiers `mobile-citizen/`, `mobile-ambulance/`,
`web-admin/`, `services/ambulance/`, `services/dispatch/` et `infra/envoy/`
étaient encore des espaces réservés.

Le worktree contient des changements non commités : `README.md`,
`proto/emergency.proto`, les handlers, le domaine, le dépôt et les mappers
Emergency, le nouveau `src/events/emergencyEventHub.ts`, ainsi que les tests
`helpers.ts`, `updateStatus.client.ts` et `watchEmergencies.client.ts`. Relire
ces changements avant toute édition et ne pas les écraser, les réinitialiser ou
les inclure dans un commit sans demande explicite.

L'authentification et l'autorisation des appels Emergency ne sont pas encore
intégrées. Leur conception dépend de la décision avec le binôme sur la propriété
d'`AuthService`. Ne pas considérer le serveur gRPC actuel comme prêt pour une
exposition publique.

Les fichiers `.env` locaux contiennent des secrets et ne doivent jamais être
affichés, copiés dans un document, ni commités.

## Plan de travail progressif

1. **Environnement — vérifié.** Aucun outil n'a été installé pendant cette étape.
   Résoudre Buf plus tard, sans bloquer la validation avec `protoc`.
2. **Architecture et responsabilités.** Dessiner le parcours SOS et les appels
   entre les trois services. Confirmer les décisions listées plus haut avec le
   binôme. Ne pas coder avant validation.
3. **Contrats gRPC.** Examiner les `.proto` existants ensemble, préciser les
   méthodes, erreurs, auth et flux streaming, puis convenir d'une règle de
   versionnement.
4. **Structure et environnement partagé.** Expliquer les répertoires, les
   fichiers de configuration et les commandes; confirmer le modèle PostgreSQL et
   la configuration Envoy.
5. **Emergency Service.** Création, consultation, transitions de statut et
   streaming inter-instance sont implémentés. Ajouter l'autorisation après la
   décision sur AuthService; envisager la pagination avant de figer une liste
   d'urgences utilisable à grande échelle.
6. **Application Citizen.** Construire par étapes le profil/authentification,
   l'écran SOS, la géolocalisation et le suivi.
7. **Intégration des services.** Connecter Emergency, Dispatch et Ambulance au
   moyen des contrats convenus; intégrer Flutter, React et Envoy.
8. **Validation de bout en bout.** Tester les scénarios complets, les erreurs,
   les flux en temps réel et documenter les commandes de démonstration.

Respecter cet ordre, expliquer le rôle de chaque fichier créé ou modifié et
demander confirmation avant de passer d'une étape à la suivante. Pour la
prochaine séance, commencer par l'étape 2 — discussion d'architecture — sans
modifier de code ni de contrat.
