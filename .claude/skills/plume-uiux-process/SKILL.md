---
name: plume-uiux-process
description: Procédure UI/UX de Plume AI. À suivre à chaque discussion UI/UX ou création d'écran pour Plume AI (proposition de design, maquette, image d'exemple, code d'interface). Définit l'ordre des étapes, ce qu'il faut demander à l'utilisateur, comment traiter la demande et où noter les décisions.
---

# Procédure UI/UX — Plume AI

S'applique dès que l'utilisateur parle d'interface, d'écran, de design, de maquette, de sous-direction UI/UX de Plume AI.
Objectif : une direction claire, justifiée par le contexte du projet, validée par l'utilisateur avant d'écrire du code, et une trace écrite à chaque étape.

## Règle d'or

1. Comprendre la demande et la rattacher aux écrans de `Docs/Plume_AI_Appflow.md` (IDs A1–A4, H1–H3, S1–S3, I1, C1–C7, E1–E3, P1–P3) et au `Docs/Plume_AI_PRD.md`.
2. Consulter d'abord les guides Modern Web Guidance avant toute proposition de code ou de composant :
   `npx -y modern-web-guidance@latest search "<mot-clé>"` puis `retrieve "<id>"`.
   Le skill `modern-web-guidance` est obligatoire pour tout HTML/CSS/JS client.
3. Ne jamais coder un écran avant que l'utilisateur ait validé la direction visuelle (image ou maquette).
4. Écrire en français, messages courts, phrases simples.
5. Ne pas ajouter de fonctionnalité non demandée (pas de page, pas de back-end, pas de test) pendant une discussion UI/UX.

## Déroulé standard d'une discussion UI/UX

### Étape 0 — Reprise du contexte (toujours)
- Relire la liste des écrans concernés et les messages clés dans `Docs/Plume_AI_Appflow.md`.
- Relire le journal UI/UX : `Docs/Plume_AI_UIUX_Journal.md`. Reprendre les décisions déjà prises (palette, typo, composants, écrans validés) et ne pas les rediscuter sans raison.
- Vérifier si un mockup existe déjà dans `Docs/mockups/`.

### Étape 1 — Reformuler la demande
- En une ou deux phrases : quel écran ou quel sujet, quel objectif, quelle contrainte.
- Si la demande est ambiguë, poser une seule question ciblée avec 2 ou 3 options. Sinon, faire un choix raisonnable et l'annoncer.
- La plupart du temps, ne pas demander d'autorisation : proposer directement.

### Étape 2 — Chercher les bonnes pratiques
- Lancer `npx -y modern-web-guidance@latest search` sur les besoins réels (ex. `"form design mobile"`, `"color accessibility"`, `"responsive design"`, `"skeleton"`).
- Lire les guides utiles (`retrieve`). En tirer 2 ou 3 règles concrètes à appliquer (contraste 4.5:1, cibles tactiles 48 px, état par texte/icône en plus de la couleur, etc.).
- Citer brièvement Modern Web Guidance dans la réponse quand les guides ont servi.

### Étape 3 — Logo d'abord (règle ajoutée le 21 décembre 2026)
- Pour toute nouvelle marque, toute nouvelle piste ou tout nouveau projet : **commencer par le logo**, avant la palette, les images et les maquettes.
- Proposer 2 ou 3 pistes de logo (symbole seul, tuile d'application, monogramme), chacune avec : le nom de la piste, ce qu'elle représente, pourquoi elle convient à Plume AI, et ses inspirations.
- Générer une planche visuelle des pistes (`generate_image`), la ranger dans `Docs/mockups/` (`plume_logo_pistes_XX.png`), puis attendre le choix de l'utilisateur avant de décliner la marque.
- Le logo validé devient la référence : symbole seul, tuile d'application (icône), version horizontale avec le mot « Plume AI », version claire et version sombre.
- Une fois la piste validée par l'utilisateur, dessiner le logo en SVG (pas de nouvelle image générée par IA) et ranger les fichiers dans `Docs/brand/` : `plume-glyphe.svg`, `plume-glyphe-clair.svg`, `plume-icone.svg`, `plume-icone-encre.svg`, `plume-logo-horizontal.svg`, `plume-logo-horizontal-clair.svg`, plus la planche `Docs/brand/planche.html` et sa capture dans `Docs/mockups/`.
- Exemple validé (Plume AI, 21 décembre 2026) : logo « esprit Manus » — glyphe encre dessiné à la main (plume + 3 traits courts au-dessus de la pointe), mot-symbole « plume » en bas de casse en Libre Baskerville Bold suivi de « AI » ; favicon conseillé : tuile encre avec glyphe papier. Le mot-symbole est converti en courbes pour ne pas dépendre de la police.

### Étape 4 — Proposer une direction visuelle, une seule
Répondre à ces points dans l'ordre :
1. **Idée directrice** : un nom et une phrase (« quoi » et « pourquoi »).
2. **Ambiance** : palette (rôles + codes), typographie, formes, densité.
3. **Inspirations** : 3 à 4 références nommées, avec ce qu'on reprend et ce qu'on rejette pour chaque.
4. **Pourquoi ce choix pour Plume AI** : usage sur téléphone, terrain, réseau faible, français/anglais, noms camerounais, photo → correction rapide.
5. **Écrans clés** : comment la direction s'applique à l'écran principal (souvent C4 Correction, C1 Capture, S1 Feuilles).
6. **Palette complète** : un tableau avec, pour chaque couleur, son code, son rôle, son usage et son taux de contraste vérifié (texte ≥ 4.5:1, composants ≥ 3:1).
7. **Web et mobile** : dire explicitement comment la direction s'adapte aux deux (téléphone et ordinateur), puisque Plume AI est une application web utilisable sur mobile.
8. **Limites / à trancher** : ce qui reste ouvert et ce que l'utilisateur doit choisir.

### Étape 5 — Image d'exemple
- Générer une image avec `generate_image` (mockup téléphone, écran clé), la télécharger dans `Docs/mockups/` avec un nom numéroté (`plume_ui_exemple_01.png`).
- Regarder l'image avant de l'annoncer. Signaler honnêtement si le texte généré est approximatif.
- L'image est une illustration de direction, pas une maquette contractuelle.

### Étape 6 — Attendre la réaction et itérer
- Proposer 2 ou 3 choix concrets pour la suite (garder la direction, l'ajuster, changer de piste).
- Chaque itération produit une nouvelle image numérotée, jamais d'écrasement des précédentes.

### Étape 7 — Maquette puis code (après validation visuelle)
- D'abord une maquette HTML/CSS statique (ou directement Next.js + Tailwind quand le projet sera initialisé), un écran à la fois, en commençant par l'écran clé validé.
- Respecter les états de l'Appflow : chargement (squelette), vide, hors connexion, erreur, quota, droits, session expirée.
- Vérifier : contraste, cibles ≥ 48 px, navigation clavier/focus, `lang`, libellés visibles, pas de couleur seule pour un état.
- Mobile d'abord, puis adaptation bureau (menu latéral) selon l'Appflow.

### Étape 8 — Mettre à jour le journal (obligatoire à chaque tour)
À la fin de chaque échange UI/UX, ajouter une entrée datée dans `Docs/Plume_AI_UIUX_Journal.md` avec :
- **Demande de l'utilisateur** (reformulée).
- **Ce que j'ai fait** (étapes, guides consultés, image produite).
- **Décisions prises** (et par qui).
- **Questions ouvertes**.
- **Prochaine étape**.

## Journal
Le journal de référence est `Docs/Plume_AI_UIUX_Journal.md`. Les mockups sont dans `Docs/mockups/`.
Le journal est la mémoire de l'UI/UX : toujours le lire avant, toujours l'écrire après.
