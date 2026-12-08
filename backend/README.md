# Black Friday · Backend

API REST Spring Boot 3.5.7 qui stocke les produits dans SQL Server avec Spring Data JPA. Le service calcule le prix Black Friday selon la catégorie de chaque produit.

## Prérequis

- JDK 17 ou supérieur.
- SQL Server accessible en TCP sur le port 1433 par défaut, avec une base `BlackFriday` et un compte autorisé à y accéder.
- Le Maven Wrapper inclus dans `src/` télécharge Maven au premier lancement.

## Configurer SQL Server

La [configuration Spring](src/main/resources/application.properties) cible par défaut la base `BlackFriday` sur `localhost:1433`. Créez la base si nécessaire. Hibernate met à jour son schéma au démarrage.

Définissez ces variables d’environnement dans le terminal qui lance Spring Boot pour utiliser vos paramètres de connexion locaux.

| Variable | Valeur |
| --- | --- |
| `SPRING_DATASOURCE_URL` | URL JDBC. Modifiez-la si le serveur, le port ou la base diffère de la configuration du projet. |
| `SPRING_DATASOURCE_USERNAME` | Utilisateur SQL Server. |
| `SPRING_DATASOURCE_PASSWORD` | Mot de passe de cet utilisateur. |

## Démarrer l’API

Depuis le dossier qui contient ce README, exécutez les commandes suivantes sous Windows.

```powershell
cd src
.\mvnw.cmd spring-boot:run
```

Sous Linux ou macOS, utilisez `sh ./mvnw spring-boot:run` depuis `src/`. Vérifiez le démarrage sur [localhost:8080/produits/blackfriday](http://localhost:8080/produits/blackfriday). Si la base est vide, la réponse est `[]`.

L’interface Angular se trouve dans le dossier `frontend/` à côté du backend dans l’espace de travail.

## Routes

| Méthode et route | Résultat |
| --- | --- |
| `POST /produits` | Enregistre le produit et renvoie la fiche avec l’identifiant généré. |
| `GET /produits/{id}` | Renvoie la fiche du produit, dont son prix d’achat. |
| `GET /produits/blackfriday` | Renvoie tous les produits avec `id`, `nom`, `type`, `prixInitial` et `prixFinal`. |
| `DELETE /produits/{id}` | Supprime le produit et renvoie une réponse sans corps. |

Exemple de corps JSON pour `POST /produits` avec l’en-tête `Content-Type: application/json`.

```json
{
  "nomCommercial": "Casque audio",
  "type": "HIGH_TECH",
  "prixAchat": 60.00,
  "prixVenteInitial": 100.00,
  "description": "Casque sans fil"
}
```

## Remises Black Friday

| Catégorie | Remise |
| --- | ---: |
| `HIGH_TECH` | 15 % |
| `LIVRE` | 30 % |
| `MODE` | 40 % |
| `ELECTROMENAGER` | 20 % |
| `AUTRE` | 10 % |

Le prix final est arrondi à deux décimales. Le casque de l’exemple passe de 100 € à 85 €.

## Tests et compilation

Depuis `src/`, lancez le test de démarrage de Spring avec `.\mvnw.cmd test`. Ce test utilise la base configurée, qui doit être accessible.

Pour construire le WAR, exécutez `.\mvnw.cmd package`. Le fichier généré est `target/BlackFridayProductManagement-0.0.1-SNAPSHOT.war`.
