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

---

# Guide Utilisateur

Ce guide explique comment utiliser l'interface « Comité Professeur » pour gérer les candidats, les invitations, les entretiens, les délibérations et la liste finale.

Public visé: membres du comité et administrateurs habilités.

Pré-requis:
- Disposer d’un compte utilisateur actif (fourni par l’administrateur).
- L’API Bundu_project doit être accessible (voir section Démarrage ci-dessus pour la configuration locale).

## Accès et Connexion

1. Ouvrez l’URL de l’application (ex. http://localhost:5176).
2. Saisissez vos identifiants et validez.
3. En cas de succès, vous êtes redirigé vers le tableau de bord `/admin`.

Astuce: la session est stockée localement. En cas de problème d’accès, essayez de vous déconnecter puis de vous reconnecter ou de vider le stockage local du navigateur.

## Navigation générale

- Le menu latéral donne accès aux principales sections:
  - Tableau de bord
  - Candidats
  - Entretiens (Planning)
  - Invitations
  - Délibérations
  - Liste finale
  - Paramètres (Domaines d’expertise)
- Un fil d’Ariane (breadcrumb) affiche votre position et permet de revenir en arrière.

## Candidats

Chemin: Admin > Candidats

Fonctionnalités principales:
- Lister les candidats: tri et recherche de base (selon l’implémentation backend).
- Détails d’un candidat: informations d’identité, pièces et statut.
- Ajouter un candidat: bouton « Ajouter » ou « Créer » selon l’écran.

Bonnes pratiques:
- Vérifiez les informations avant la planification d’un entretien.
- Passez par la fiche candidat pour accéder rapidement à son historique.

## Invitations (enseignants/jurés)

Chemin: Admin > Invitations

Ce module permet de préparer/envoyer des invitations à des enseignants/jurés.

- Lister: affiche nom, prénom, email, statut et date d’envoi.
- Rechercher: par nom, prénom ou email.
- Ajouter: bouton « ➕ Ajouter » ouvre l’écran de création (ajout unitaire ou en lot selon votre flux).

Statuts possibles (indicatif):
- pending: en attente de traitement/envoi
- sent: invitation envoyée
- error: une erreur est survenue (consultez les logs backend)

Remarque: les actions d’envoi effectif d’email dépendent de l’API Bundu_project. Si votre instance n’envoie pas d’emails, le statut peut rester à « pending » après création.

## Entretiens (Planning)

Chemin: Admin > Entretiens > Planning

Deux vues sont disponibles:
- Liste: vue tabulaire des entretiens, avec filtre par texte et par type (présentiel / en ligne).
- Calendrier: affichage des entretiens sur un calendrier (FullCalendar).

Créer un entretien depuis le planning:
1. Cliquez sur « Ajouter un entretien ».
2. Choisissez un candidat non encore convoqué.
3. Renseignez la date, l’heure de début et de fin.
4. Choisissez le type:
   - Présentiel: sélectionnez un campus.
   - En ligne: renseignez le lien de réunion (ex. Teams/Zoom).
5. Validez pour enregistrer.

Astuce: depuis la liste, cliquez sur le nom du candidat pour ouvrir sa fiche détaillée.

## Délibérations

Chemin: Admin > Délibérations

- Lister toutes les fiches de délibération.
- Créer une fiche: bouton « + Nouvelle fiche de délibération ».
- Consulter une fiche: affiche les décisions/notes (selon les données fournies par l’API).

## Liste finale

Chemin: Admin > Liste finale

- Affiche la liste finale des candidats retenus (lecture seule dans la plupart des configurations).
- Lien rapide vers la fiche candidat pour plus de détails.

## Paramètres > Domaines d’expertise

Chemin: Admin > Paramètres > Domaines d’expertise

- Gérer les domaines d’expertise des membres/jurés (création, édition, suppression selon droits).
- Utilisé pour filtrer/affecter les membres lors d’évaluations.

## Déconnexion

- Depuis le menu, utilisez l’option « Se déconnecter ».
- En cas d’inactivité prolongée ou d’expiration du token, reconnectez-vous.

## Dépannage

- Erreur de chargement: vérifiez que VITE_API_BASE_URL pointe vers une API Bundu_project accessible.
- 401/403: votre session a expiré ou vos droits sont insuffisants. Reconnectez-vous ou contactez l’administrateur.
- Calendrier vide: assurez-vous que des entretiens existent et que le filtre n’est pas trop restrictif.
- Les liens de réunion ne s’ouvrent pas: vérifiez que le lien a été saisi correctement et que votre navigateur n’a pas bloqué l’ouverture.

## Foire aux questions (FAQ)

- Où trouver mes identifiants? Ils sont fournis par l’administrateur.
- Puis-je modifier un entretien? Oui, ouvrez l’entretien depuis la liste/calendrier (selon capacités implémentées) et mettez à jour les champs.
- Comment importer plusieurs invitations? Utilisez l’écran « Ajouter » des Invitations et suivez les instructions d’ajout en lot si activé par votre API.

## Support

- Pour une demande fonctionnelle: contactez le responsable du comité.
- Pour un problème technique: rapprochez-vous de l’équipe IT SUPDECO et fournissez:
  - L’URL de l’application
  - Les étapes pour reproduire
  - Le message d’erreur affiché (capture d’écran si possible)
