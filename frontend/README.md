# Black Friday · Frontend

Interface Angular 21.2 en français pour gérer le catalogue Black Friday. Elle affiche les prix initiaux et remisés, permet de rechercher et de filtrer les offres, puis de consulter, d’ajouter ou de supprimer un produit.

## Prérequis

- Node.js 20.x à partir de 20.19, 22.x à partir de 22.12, ou 24.x, avec npm.
- API Spring Boot démarrée sur le port 8080. Consultez le [guide du backend](../backend/README.md) pour configurer SQL Server et lancer l’API.

## Démarrer en local

Depuis la racine du projet, dans un autre terminal que celui du backend, exécutez les commandes suivantes.

```powershell
cd frontend
npm ci
npm start
```

Ouvrez [localhost:4200](http://localhost:4200). Le [proxy de développement](proxy.conf.json) transmet les requêtes `/produits` à `http://127.0.0.1:8080`. Si l’API est indisponible, vérifiez qu’elle répond sur [localhost:8080/produits/blackfriday](http://localhost:8080/produits/blackfriday), puis cliquez sur **Actualiser**.

## Fonctionnement

- [Composant et état de l’interface](src/app/app.ts)
- [Client HTTP de l’API produits](src/app/produits-api.ts)
- [Styles et mise en page responsive](src/styles.css)

## Compiler pour la production

Depuis `frontend`, lancez `npm run build`. Servez les fichiers de `dist/blackfriday/browser` et configurez le serveur web pour transmettre `/produits` et ses sous-routes à Spring Boot sur la même origine.
