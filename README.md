# SUPDECO - Comité Professeur (Vue 3 + TypeScript)

Projet front-end pour le portail du comité professeur. Basé sur Vue 3, Vite, TypeScript, Vue Router et Pinia.

## Démarrage

1. Copier la configuration de l'API

```bash
cp .env.example .env
```

Puis ajuster `VITE_API_BASE_URL` vers l'URL de `Bundu_project` (ex. `http://localhost/SUPDECO/Bundu_project/public/api`).

2. Installer les dépendances

```bash
npm install
```

3. Lancer le projet

```bash
npm run dev
```

Le projet écoute par défaut sur `http://localhost:5176`.

## Structure

- `src/api`: configuration Axios
- `src/interfaces`: interfaces TypeScript communes
- `src/services`: appels API regroupés (auth, etc.)
- `src/stores`: Pinia stores (auth)
- `src/router`: routes et guards
- `src/views`: pages (Login, Admin)
- `src/components`: composants (AdminLayout)

## Authentification

- Page d'accueil: `/` (Login)
- Après connexion: `/admin` (portail)
- Le token est stocké dans `localStorage` (`sp_token`).

Les endpoints attendus côté Bundu_project:
- `POST /auth/login` -> `{ token, user }`
- `GET /auth/me` -> `{ id, name, email, role? }`
- `POST /auth/logout` -> 204

Adaptez `src/services/authService.ts` si vos endpoints diffèrent.
