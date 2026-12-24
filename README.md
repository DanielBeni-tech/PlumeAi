# Plume AI

Plume AI transforme les photos, scans ou captures de feuilles (manuscrites ou imprimées : listes de noms, tableaux simples) en données numériques propres, corrigeables et exportables.

Interface web responsive (téléphone et ordinateur) construite avec Next.js, TypeScript et Tailwind CSS. Back-end intégré : PostgreSQL en local ou Cloudflare D1 en production, comptes, espaces partagés, lecture IA, exports réels.

## Démarrer

```bash
npm install
cp .env.example .env.local      # renseigner DATABASE_URL, SIGNING_SECRET, AI_*…
npm run db:migrate              # crée les tables (db/migrations)
npm run dev
```

Ouvrir [http://127.0.0.1:3000](http://127.0.0.1:3000).

Avec Docker pour la base locale :

```bash
docker run -d --name plume-postgres -e POSTGRES_PASSWORD=plume -e POSTGRES_DB=plume -p 55432:5432 postgres:16
```

## Docker (application complète)

```bash
cp .env.example .env.local      # renseigner SIGNING_SECRET, AI_*… (DATABASE_URL est ignoré ici)
docker compose up -d --build
```

Ouvrir [http://127.0.0.1:3010](http://127.0.0.1:3010). Le port se change avec `APP_PORT=8080 docker compose up -d`.

La pile lance PostgreSQL 16, applique les migrations (service `migrate`, qui s'arrête ensuite) puis démarre l'application (image `runner` basée sur la sortie Next.js `standalone`). La base et les photos sont dans les volumes Docker `plume-db` et `plume-photos`. `.env.local` est lu par Compose pour les variables `AI_*`, `SIGNING_SECRET`, `QUOTA_MONTHLY_LIMIT`, `CRON_SECRET`, `EXPOSE_RESET_TOKEN` ; `DATABASE_URL` pointe toujours vers le service `db`.

- `docker compose logs -f app` — journaux de l'application
- `docker compose down` — arrête la pile (ajouter `-v` pour effacer les données)
- `docker compose up -d --build` — reconstruit après une modification du code

En production (`NODE_ENV=production`), le cookie de session a l'attribut `Secure` : utiliser HTTPS derrière un reverse proxy. `http://127.0.0.1` fonctionne dans les navigateurs récents.

## Base de données

- **Production (Freebuff Sites / Cloudflare Workers)** : base D1 (binding `DB`). Le schéma SQLite (`src/server/d1-schema.ts`) est créé automatiquement au premier accès ; aucune migration manuelle n'est nécessaire.
- **Local (Docker / `next dev`)** : PostgreSQL via `DATABASE_URL` et `npm run db:migrate`.

Les requêtes sont écrites pour les deux moteurs ; `src/server/db.ts` choisit D1 dès que le binding `DB` existe, sinon PostgreSQL.

## Variables d'environnement

Voir `.env.example` : `DATABASE_URL`, `DATABASE_SSL`, `SIGNING_SECRET`, `PHOTO_DIR`, `AI_API_URL`, `AI_API_KEY`, `AI_MODEL`, `QUOTA_MONTHLY_LIMIT`, `EXPOSE_RESET_TOKEN`, `CRON_SECRET`.

## Pages

- `/` — landing page publique
- `/accueil` — accueil de l'application (espaces et feuilles du compte)
- `/feuilles/[id]` — parcours d'une feuille (traitement, correction, feuille validée)
- `/espaces/[id]/ajouter` — capture ou import d'une image de feuille
- `/espaces/[id]/exporter` — export (Excel, CSV, Word, PDF)
- `/connexion`, `/inscription`, `/mot-de-passe-oublie`, `/bienvenue` — comptes

Les écrans sont branchés sur l’API réelle : les pages lisent les données côté serveur (`src/server/views.ts`) après contrôle de session (`src/server/page-auth.ts`), et les formulaires, la capture photo, la correction, les exports et les invitations appellent les routes `src/app/api/` via `src/lib/api.ts`. Sans session, `/accueil` et les autres écrans protégés redirigent vers `/connexion`.

## API (back-end)

- **Auth** : `POST /api/auth/signup`, `login`, `logout`, `forgot-password`, `reset-password`, `GET /api/auth/session`. Session par cookie `plume_session` (HttpOnly, SameSite=Lax, Secure en production), jetons hachés SHA-256 en base, mots de passe scrypt.
- **Compte** : `GET/PATCH/DELETE /api/me`, `GET /api/usage`.
- **Espaces** : `GET/POST /api/spaces`, `GET/PATCH/DELETE /api/spaces/[id]`, `GET/DELETE /api/spaces/[id]/members[/userId]`, `POST /api/spaces/[id]/leave`, `GET/POST /api/spaces/[id]/invitations`, `DELETE .../invitations/[invId]`, `GET /api/invitations`, `POST /api/invitations/[id]/accept|decline`.
- **Feuilles** : `GET/POST /api/spaces/[id]/sheets`, `PUT /api/uploads/[sheetId]` (URL signée), `GET /api/photos/[sheetId]` (URL signée), `GET/PATCH/DELETE /api/sheets/[id]`, `POST /api/sheets/[id]/extract|retry|validate|ask`, `PUT /api/sheets/[id]/rows`, `PATCH/DELETE /api/rows/[id]`. « ask » demande à l'IA de modifier toute la feuille selon une consigne libre (titre, colonnes, lignes) sans consommer le quota de feuilles (20 requêtes/minute et 50 par jour et par compte).
- **Exports** : `POST /api/spaces/[id]/exports` (xlsx/csv pour les espaces « tableau », docx/pdf pour « pages » ; `fileMode=multiple` → ZIP), `GET /api/exports/[id]`, `GET /api/exports/[id]/download?exp=&sig=`.
- **Divers** : `GET /api/search?q=`, `POST /api/jobs/purge` (en-tête `Authorization: Bearer $CRON_SECRET`).

### Lecture IA

- Fournisseur : API compatible OpenAI « chat completions » avec entrée image (`AI_API_URL`, `AI_API_KEY`, `AI_MODEL`). Essais réels faits avec Google Gemini (`https://generativelanguage.googleapis.com/v1beta/openai/chat/completions`, `gemini-3.5-flash-lite`).
- Préparation de la photo avant l'envoi (`sharp`) : redressement EXIF, fond blanc, 1 600 px sur le grand côté, JPEG qualité 85. Une photo de 1,5 Mo part à environ 150 Ko, soit environ 1 650 jetons d'entrée ; la réponse arrive en 5 à 8 s.
- Le modèle détecte liste ou tableau, reprend les en-têtes comme colonnes, conserve l'orthographe, les accents et les zéros des téléphones, ignore titre, date d'en-tête, pieds de page et lignes barrées, et note chaque ligne d'une confiance (doute en dessous de 0,8). Le titre manuscrit, s'il existe, devient le titre de la feuille.
- Mode JSON strict, jusqu'à 3 essais (reprise avec consigne de correction si la sortie est invalide, attente progressive si le fournisseur limite ou tombe), délai de 45 s par appel.
- Le modèle lit aussi les feuilles imprimées et les images imparfaites (flou, lumière, angle, cadrage) : il donne toujours sa meilleure lecture au lieu de refuser.
- Image sans aucun texte lisible : erreur 422 `unreadable_image`, feuille en échec et quota remboursé. Autre panne : feuille en échec, quota remboursé, bouton « Réessayer ».
- Chaque lecture écrit une ligne de journal `[ai]` (modèle, lignes, durée, tailles d'image, jetons, essai) sans contenu transcrit. Les lignes sont enregistrées en un seul aller-retour SQL.

### Sécurité et règles

- Photos stockées hors du dossier public (`PHOTO_DIR`, par défaut `.data/photos`), servies seulement via URL signée HMAC à durée courte et après contrôle d'appartenance. Le type est détecté par les premiers octets (JPEG, PNG, WebP), 8 Mo maximum.
- La photo est supprimée du disque dès la validation de la feuille.
- Rôles : le propriétaire gère l'espace et les membres ; l'auteur ou le propriétaire modifie une feuille ; les autres membres lisent seulement. Un non-membre reçoit 404.
- Quota mensuel (`QUOTA_MONTHLY_LIMIT`, défaut 10) réservé atomiquement avant l'appel IA et remboursé en cas d'échec.
- Exports : CSV avec BOM et `;`, cellules neutralisées contre l'injection de formules (`=`, `+`, `-`, `@`) ; seules les feuilles validées sont exportées.
- Contrôle d'origine strict (CSRF), limitation de débit partagée en base (D1 / PostgreSQL), erreurs homogènes sans trace technique, journal d'audit sans contenu extrait.
- Changement de mot de passe via `PATCH /api/me` : mot de passe actuel exigé (`currentPassword`), autres sessions fermées.
- Réinitialisation de mot de passe : jeton à usage unique (1 h), toutes les sessions sont invalidées. L'envoi d'email réel reste à brancher ; `EXPOSE_RESET_TOKEN=true` renvoie le jeton en développement.

## Documentation

Le dossier `Docs/` contient le PRD, l'Appflow, le TRD, le schéma back-end, le plan de tests de sécurité et le journal UI/UX.

## Vérifier

```bash
npm run lint
npm run build
```
