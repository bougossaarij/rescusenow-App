# RescueNow Ambulance

Application Flutter destinée aux équipes d’ambulance. L’interface utilise un thème bleu indépendant de l’application Citizen.

## Développement local

Depuis ce dossier :

```powershell
flutter pub get
flutter run
```

Le défaut `RESCUENOW_HOST=10.0.2.2` cible les services lancés sur la machine hôte depuis un émulateur Android. Les ports gRPC par défaut sont :

| Service | Port |
| --- | ---: |
| Emergency | 50051 |
| Ambulance | 50052 |
| Dispatch | 50053 |
| Auth | 50054 |

Les hôtes et ports peuvent être remplacés à la compilation avec `--dart-define=RESCUENOW_HOST=...` et `RESCUENOW_*_PORT=...`. Le transport actuel est gRPC natif en clair, adapté au développement local uniquement; ne l’exposez pas sur un réseau non fiable.

Les clients Dart générés à partir des contrats dans `../proto` se trouvent dans `lib/gen`. Pour les régénérer, lancer `buf generate ../proto --template buf.gen.yaml` depuis ce dossier.

## Parcours et limites des contrats actuels

- La connexion utilise `AuthService.Login`, vérifie le rôle `AMBULANCE`, puis charge le profil avec `GetProfile`. Le token est conservé dans `flutter_secure_storage` uniquement si « Se souvenir de moi » est coché.
- Depuis l’écran de connexion, une équipe peut envoyer une demande d’inscription Ambulance. Le mot de passe est transmis au service Auth pour être hashé et n’est utilisable qu’après approbation par un administrateur dans la page Utilisateurs du web-admin.
- Le contrat Ambulance ne fournit pas de recherche par utilisateur. Après connexion, l’app demande donc l’identifiant d’ambulance fourni par le responsable et vérifie que le `user_id` retourné correspond au compte connecté.
- Le serveur Auth actuel ne contient pas de gestionnaire pour `Logout` ou `UpdateProfile`, et aucun RPC de récupération de mot de passe n’est défini. L’app efface la session locale à la déconnexion et signale si le serveur ne peut pas confirmer la révocation.
- La carte affiche les coordonnées retournées par les services avec les tuiles OpenStreetMap et leur attribution. L’itinéraire s’ouvre dans Google Maps; aucune clé Google Maps n’est configurée dans le projet.
- La localisation est demandée uniquement lorsque l’app est active et les coordonnées sont envoyées au service Ambulance.

`flutter test`, `flutter analyze` et `flutter build apk --debug` sont les vérifications recommandées avant un essai sur émulateur. Les actions d’affectation nécessitent un compte Ambulance valide et des données présentes dans les vrais services.
