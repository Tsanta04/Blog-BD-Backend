# Blog-BD-Backend

Backend pour une application de blog développé avec le framework NestJS. Ce projet gère l'authentification des utilisateurs, la gestion des données et intègre des solutions de base de données et de cache performantes.

## Fonctionnalités

- **Authentification JWT** : Inscription, connexion et déconnexion sécurisées à l'aide de JSON Web Tokens.
- **Gestion des utilisateurs** : Récupération et mise à jour des profils utilisateurs.
- **Validation des données** : Utilisation de `class-validator` et `class-transformer` pour valider les données entrantes (DTOs).
- **Documentation d'API** : Génération automatique d'une documentation interactive avec Swagger.
- **Mise en cache** : Intégration de Redis pour mettre en cache les données fréquemment consultées et améliorer les performances.
- **Base de données NoSQL** : Utilisation de MongoDB avec Mongoose pour une gestion flexible des données.
- **Sécurité** : Limitation du nombre de requêtes (rate limiting) avec `@nestjs/throttler` pour prévenir les attaques par force brute.
- **Qualité du code** : Configuration avec ESLint, Prettier, Husky et lint-staged pour garantir un code propre et cohérent.

## Technologies utilisées

- **Framework** : NestJS (basé sur Node.js)
- **Langage** : TypeScript
- **Base de données principale** : MongoDB avec l'ODM Mongoose
- **Cache** : Redis via `cache-manager` et `ioredis`
- **Authentification** : Passport.js avec les stratégies `passport-jwt`.
- **Validation** : `class-validator`, `class-transformer`
- **Documentation API** : `Swagger`
- **Qualité du code** : `ESLint`, `Prettier`, `Husky`, `lint-staged`

## Structure du projet

Le projet suit l'architecture modulaire standard de NestJS, favorisant la séparation des préoccupations.

```
src/
├── app.module.ts         # Module racine de l'application
├── main.ts               # Point d'entrée de l'application
├── auth/                 # Module d'authentification
│   ├── auth.controller.ts  # Gestion des routes (/login, /register)
│   ├── auth.service.ts     # Logique métier (validation, création de token)
│   ├── auth.module.ts      # Définition du module
│   └── dto/                # Data Transfer Objects pour la validation
│       └── ...
├── common/               # Éléments partagés
│   ├── guards/             # Guards pour la protection des routes
│   └── middlewares/        # Middlewares (gestion des erreurs, formatage des réponses)
└── users/                # (Exemple) Module pour la gestion des utilisateurs
    ├── users.schema.ts     # Schéma Mongoose pour le modèle User
    ├── users.service.ts    # Logique métier (CRUD)
    └── ...
```

## Configuration

Le projet utilise le module `@nestjs/config` pour gérer les variables d'environnement. Créez un fichier `.env` à la racine du projet en vous basant sur l'exemple ci-dessous.

#### `.env.example`

```env
# Application
PORT=3000

# Base de données MongoDB
MONGO_URI=mongodb://localhost:27017/blog-db

# Cache Redis
REDIS_HOST=localhost
REDIS_PORT=6379

# Authentification JWT
JWT_SECRET=VOTRE_SECRET_TRES_SECRET
JWT_EXPIRATION_TIME=3600s
```

## Installation et Lancement

1.  **Cloner le dépôt**
    ```bash
    git clone <votre-repo>
    cd Blog-BD-Backend
    ```

2.  **Installer les dépendances**
    Le projet utilise `yarn` comme gestionnaire de paquets (défini dans `package.json`).
    ```bash
    yarn install
    ```

3.  **Configurer les variables d'environnement**
    Créez un fichier `.env` à la racine et remplissez-le avec vos propres valeurs.

4.  **Lancer le serveur de développement**
    ```bash
    yarn start:dev
    ```
    Le serveur sera accessible à l'adresse `http://localhost:3000`.

5.  **Consulter la documentation API**
    Une fois le serveur lancé, accédez à `http://localhost:3000/api` pour voir la documentation Swagger.

## Points d'accès de l'API (Endpoints)

### Authentification (`/auth`)

- `POST /register` : Inscription d'un nouvel utilisateur.
- `POST /login` : Connexion d'un utilisateur et récupération d'un token JWT.
- `GET /moi` : (Protégé) Récupère les informations de l'utilisateur actuellement connecté.
- `POST /logout` : (Protégé) Déconnexion de l'utilisateur.
- `PATCH /update_user/:id` : (Protégé) Met à jour les informations d'un utilisateur.

## Base de données et Cache

### MongoDB (Base de données principale)

Ce projet utilise **MongoDB** comme base de données NoSQL pour stocker les données persistantes (utilisateurs, articles, etc.). L'interaction avec la base de données est gérée par **Mongoose**, un ODM (Object-Document Mapper) qui facilite la modélisation des données.

**Structure et utilisation :**
1.  **Connexion** : La connexion à la base de données est configurée dans le module racine (`app.module.ts`) en utilisant `MongooseModule.forRoot(process.env.MONGO_URI)`.
2.  **Schémas** : Pour chaque collection (ex: `users`), un schéma Mongoose est défini (ex: `src/users/users.schema.ts`). Ce schéma décrit la structure des documents, les types de données, les validateurs et les valeurs par défaut.
3.  **Modèles** : À partir d'un schéma, un modèle Mongoose est créé. Ce modèle est ensuite injecté dans les **Services** (ex: `UsersService`) pour effectuer les opérations CRUD (Create, Read, Update, Delete).

Cette approche permet de bénéficier de la flexibilité de MongoDB tout en ayant une structure de données bien définie et validée au niveau de l'application.

### Redis (Mise en cache)

**Redis** est utilisé comme un système de cache en mémoire pour améliorer les performances de l'application en réduisant le nombre d'appels à la base de données.

**Structure et utilisation :**
1.  **Configuration** : Le module de cache (`CacheModule`) est configuré dans `app.module.ts` pour utiliser `redisStore` avec les informations de connexion (`host`, `port`) provenant du fichier `.env`.
2.  **Injection du cache** : Le `CacheManager` est injecté dans les services où la mise en cache est nécessaire (par exemple, pour récupérer des articles ou des profils utilisateurs).
3.  **Utilisation** :
    -   **Mise en cache (Set)** : Lorsqu'une donnée est récupérée de la base de données pour la première fois, elle est stockée dans Redis avec une clé unique et une durée d'expiration (TTL).
    -   **Récupération (Get)** : Avant d'interroger la base de données, le service vérifie d'abord si la donnée existe dans le cache Redis. Si c'est le cas, elle est retournée directement, ce qui est beaucoup plus rapide.
    -   **Invalidation** : Lorsque des données sont mises à jour ou supprimées (ex: un utilisateur met à jour son profil), la clé correspondante dans le cache Redis est invalidée (supprimée) pour garantir que les prochaines requêtes récupèrent les données à jour depuis MongoDB.

Cette stratégie de cache (Cache-Aside) est très efficace pour les opérations de lecture fréquentes.

## Scripts disponibles

- `yarn start:dev` : Lance le serveur en mode développement avec rechargement automatique.
- `yarn build` : Compile le code TypeScript en JavaScript.
- `yarn start:prod` : Lance le serveur en mode production (après un `build`).
- `yarn lint` : Analyse le code pour détecter les erreurs de style.
- `yarn format` : Formate automatiquement le code avec Prettier.

## Qualité du code

Le projet est configuré pour maintenir une haute qualité de code :
- **ESLint** et **Prettier** sont utilisés pour le formatage et l'analyse statique.
- **Husky** et **lint-staged** sont configurés pour exécuter automatiquement `eslint --fix` et `prettier --write` sur les fichiers modifiés avant chaque `commit`.
