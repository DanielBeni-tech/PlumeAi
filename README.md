# Plume AI

Plume AI transforme les photos de feuilles manuscrites (listes de noms, tableaux simples) en données numériques propres, corrigeables et exportables.

Interface web responsive (téléphone et ordinateur) construite avec Next.js, TypeScript et Tailwind CSS.

## Démarrer

```bash
npm install
npm run dev
```

Ouvrir [http://127.0.0.1:3000](http://127.0.0.1:3000).

## Pages

- `/` — landing page publique
- `/accueil` — accueil de l'application (données de démonstration)
- `/feuilles/[id]` — parcours d'une feuille (traitement, correction, feuille validée)
- `/espaces/[id]/ajouter` — capture et contrôle de qualité d'une photo
- `/espaces/[id]/exporter` — export (Excel, CSV, Word, PDF)
- `/connexion`, `/inscription`, `/mot-de-passe-oublie`, `/bienvenue` — comptes

Les données de démonstration sont stockées dans le navigateur (localStorage). Le back-end (base, comptes, IA, exports réels) n'est pas encore branché.

## Documentation

Le dossier `Docs/` contient le PRD, l'Appflow, le TRD, le schéma back-end, le plan de tests de sécurité et le journal UI/UX.

## Vérifier

```bash
npm run lint
npm run build
```
