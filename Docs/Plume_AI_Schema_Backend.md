# Plume AI — Schéma backend

Architecture de l'API et des services

Version 1.0 — 21 décembre 2026 — Statut : brouillon de référence pour le développement

## 1. Conventions générales

- API REST en JSON, préfixe /api, protocole HTTPS uniquement.

- Authentification par session Supabase (cookie sécurisé ou jeton porteur). L'identité est toujours déduite de la session.

- Identifiants en UUID. Dates au format ISO 8601 en UTC.

- Réponses d'erreur homogènes : { "error": { "code": "...", "message": "..." } }.

- Pagination par curseur : paramètres limit et cursor.

## 2. Cycle de vie d'une feuille

| **Statut** | **Signification** | **Transition suivante** |
| --- | --- | --- |
| **uploaded** | **Feuille créée, photo téléversée** | **processing** |
| **processing** | **Extraction IA en cours** | **needs_review ou failed** |
| **needs_review** | **Lignes extraites, en attente de correction** | **validated** |
| **validated** | **Contenu confirmé, photo supprimée** | **(final ; modifiable par le propriétaire ou l'auteur selon les droits)** |
| **failed** | **Échec de lecture ou photo illisible** | **uploaded (nouvelle photo) ou suppression** |

## 3. Points d'entrée de l'API

### Compte

| **Méthode et chemin** | **Description** | **Rôle requis** |
| --- | --- | --- |
| **GET /api/me** | **Profil, quota du mois, préférences** | **Connecté** |
| **PATCH /api/me** | **Modifier nom, langue, mode de sortie par défaut** | **Connecté** |
| **DELETE /api/me** | **Supprimer le compte et toutes les données associées** | **Connecté** |
| **GET /api/usage** | **Feuilles utilisées et restantes ce mois-ci** | **Connecté** |

### Espaces et membres

| **Méthode et chemin** | **Description** | **Rôle requis** |
| --- | --- | --- |
| **GET /api/spaces** | **Liste des espaces dont je suis membre** | **Connecté** |
| **POST /api/spaces** | **Créer un espace (je deviens propriétaire)** | **Connecté** |
| **GET /api/spaces/:id** | **Détail, membres et compteurs** | **Membre** |
| **PATCH /api/spaces/:id** | **Renommer, décrire, mode de sortie** | **Propriétaire** |
| **DELETE /api/spaces/:id** | **Supprimer l'espace, les feuilles et les photos** | **Propriétaire** |
| **GET /api/spaces/:id/members** | **Liste des membres et rôles** | **Membre** |
| **DELETE /api/spaces/:id/members/:userId** | **Retirer un membre** | **Propriétaire** |
| **POST /api/spaces/:id/leave** | **Quitter l'espace** | **Contributeur** |

### Invitations

| **Méthode et chemin** | **Description** | **Rôle requis** |
| --- | --- | --- |
| **POST /api/spaces/:id/invitations** | **Inviter une personne par email (rôle contributeur)** | **Propriétaire** |
| **GET /api/spaces/:id/invitations** | **Invitations de l'espace et leur statut** | **Propriétaire** |
| **DELETE /api/spaces/:id/invitations/:invId** | **Révoquer une invitation** | **Propriétaire** |
| **GET /api/invitations** | **Mes invitations reçues** | **Connecté** |
| **POST /api/invitations/:id/accept** | **Accepter (l'email du compte doit correspondre)** | **Invité** |
| **POST /api/invitations/:id/decline** | **Refuser** | **Invité** |

### Feuilles et lignes

| **Méthode et chemin** | **Description** | **Rôle requis** |
| --- | --- | --- |
| **POST /api/spaces/:id/sheets** | **Créer une feuille, renvoie l'URL de téléversement signée** | **Membre** |
| **POST /api/sheets/:id/extract** | **Lancer l'extraction IA (vérifie quota et fichier)** | **Auteur ou propriétaire** |
| **GET /api/sheets/:id** | **Feuille, statut, lignes, URL signée de la photo si elle existe** | **Membre** |
| **PATCH /api/sheets/:id** | **Modifier titre, colonnes, type** | **Auteur ou propriétaire** |
| **POST /api/sheets/:id/validate** | **Valider et supprimer la photo** | **Auteur ou propriétaire** |
| **POST /api/sheets/:id/retry** | **Relancer l'extraction après un échec** | **Auteur ou propriétaire** |
| **DELETE /api/sheets/:id** | **Supprimer la feuille et la photo** | **Auteur ou propriétaire** |
| **PUT /api/sheets/:id/rows** | **Enregistrer en lot les lignes corrigées** | **Auteur ou propriétaire** |
| **PATCH /api/rows/:id** | **Modifier une ligne** | **Auteur ou propriétaire** |
| **DELETE /api/rows/:id** | **Supprimer une ligne** | **Auteur ou propriétaire** |

### Exports, historique et recherche

| **Méthode et chemin** | **Description** | **Rôle requis** |
| --- | --- | --- |
| **POST /api/spaces/:id/exports** | **Demander un export (format, mode un ou plusieurs fichiers, feuilles)** | **Membre** |
| **GET /api/exports/:id** | **Statut et lien signé temporaire** | **Demandeur** |
| **GET /api/search?q=** | **Recherche dans mes espaces, feuilles et noms extraits** | **Connecté** |

## 4. Exemples de charges utiles

### Création d'une feuille

`POST /api/spaces/{spaceId}/sheets`

`{ "title": "Présence du 20 décembre", "kind": "list", "mime": "image/jpeg", "bytes": 412345 }`

`201 -> { "sheetId": "...", "uploadUrl": "https://...", "expiresIn": 300 }`

### Enregistrement des lignes corrigées

`PUT /api/sheets/{sheetId}/rows`

`{ "columns": ["Nom"],`

`  "rows": [ { "id": "...", "position": 0, "cells": ["MBARGA-ONANA PAUL"] },`

`            { "position": 1, "cells": ["NGUÉMÉ ANDRÉ"] } ] }`

### Demande d'export

`POST /api/spaces/{spaceId}/exports`

`{ "format": "xlsx", "fileMode": "single", "sheetIds": ["..."] }`

`202 -> { "exportId": "...", "status": "pending" }`

## 5. Codes d'erreur

| **Code HTTP** | **Code applicatif** | **Cas** |
| --- | --- | --- |
| **400** | **invalid_input** | **Données invalides ou schéma non respecté** |
| **401** | **unauthenticated** | **Session absente ou expirée** |
| **403** | **forbidden** | **Rôle insuffisant pour l'action** |
| **404** | **not_found** | **Ressource inexistante ou non visible pour l'utilisateur** |
| **409** | **conflict** | **Statut de feuille incompatible, invitation déjà traitée** |
| **413** | **file_too_large** | **Photo au-delà de la limite** |
| **415** | **unsupported_media** | **Type de fichier non accepté** |
| **422** | **unreadable_image** | **Photo trop floue ou illisible** |
| **429** | **rate_limited** | **Trop de requêtes** |
| **402** | **quota_exceeded** | **Quota mensuel de feuilles atteint** |
| **502** | **ai_unavailable** | **Service IA indisponible ou réponse invalide après nouvelle tentative** |

## 6. Organisation du code serveur

| **Module** | **Responsabilité** |
| --- | --- |
| **auth** | **Lecture de la session, helpers d'autorisation (est_membre, est_propriétaire, est_auteur)** |
| **spaces** | **Espaces, membres, invitations** |
| **sheets** | **Création, statuts, lignes, validation, suppression** |
| **extraction** | **Prétraitement, appel à l'IA, validation du JSON, nettoyage du texte** |
| **ai-provider** | **Interface unique « extractSheet » et adaptateurs par fournisseur** |
| **storage** | **URL signées, suppression des photos** |
| **exports** | **Génération xlsx, csv, docx, pdf, archive ZIP, neutralisation des formules** |
| **quota** | **Compteurs, vérification, remboursement en cas d'échec** |
| **audit** | **Journal des actions sensibles** |
| **jobs** | **Purge des photos, expiration des invitations, nettoyage des exports** |

## 7. Tâches planifiées

| **Tâche** | **Fréquence** | **Action** |
| --- | --- | --- |
| **purge-photos** | **Toutes les heures** | **Supprimer les photos des feuilles validées ou restées sans validation depuis plus de 7 jours** |
| **expire-invitations** | **Chaque jour** | **Passer en « expired » les invitations de plus de 14 jours** |
| **clean-exports** | **Toutes les heures** | **Supprimer les fichiers d'export de plus de 24 heures** |
| **reset-usage** | **Début de mois** | **Nouveau compteur mensuel (nouvelle ligne par période)** |

## 8. Journalisation et audit

Sont journalisées : création, suppression et export d'un espace, invitation, retrait de membre, validation et suppression d'une feuille, suppression de compte. Le journal ne contient jamais de contenu extrait, seulement des identifiants et des actions.
