# Black Friday Product Management

Application de gestion des offres Black Friday. Le backend Spring Boot stocke les produits et calcule les prix remisés. Le frontend Angular 21 permet de consulter le catalogue et de gérer les produits.

| Dossier | Contenu |
| --- | --- |
| [backend](backend/README.md) | API REST Spring Boot, persistance SQL Server et règles de remise. |
| [frontend](frontend/README.md) | Interface de gestion Angular, filtres et formulaires produits. |

## Démarrer en local

1. Configurez SQL Server et démarrez l’API sur le port 8080 en suivant le [guide du backend](backend/README.md).
2. Dans un autre terminal, installez les dépendances et démarrez Angular en suivant le [guide du frontend](frontend/README.md).
3. Ouvrez [localhost:4200](http://localhost:4200). Le serveur Angular transmet les requêtes vers l’API Spring Boot.
