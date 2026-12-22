# Plume AI — Journal UI/UX

Mémoire des discussions UI/UX. Procédure associée : `.claude/skills/plume-uiux-process/SKILL.md`.

---

## Entrée 01 — 21 décembre 2026

### Demande de l'utilisateur
- Proposer une direction d'interface : à quoi elle doit ressembler, pourquoi ce choix.
- Dire de qui / de quoi je m'inspire, et pourquoi.
- Générer une image d'exemple.
- Noter la procédure suivie, la demande de l'utilisateur et ma façon de traiter, dans un skill ou un artefact réutilisable pour les prochaines discussions UI/UX.

### Ce que j'ai fait
1. Relu la liste des écrans et les messages clés (`Docs/Plume_AI_Appflow.md`) et la vision (`Docs/Plume_AI_PRD.md`).
2. Consulté Modern Web Guidance : recherches `form design mobile`, `design tokens color accessibility` ; guides récupérés : `color`, `forms`, `responsive-design`, `skeleton`.
3. Règles retenues : contraste 4.5:1 pour le texte et 3:1 pour les composants ; ne jamais signaler un état par la couleur seule (icône + texte) ; cibles tactiles ≥ 48 px ; champs de formulaire à 16 px minimum ; squelettes de chargement qui réservent la place.
4. Généré une image d'exemple : `Docs/mockups/plume_ui_exemple_01.png`.
5. Créé le skill de procédure : `.claude/skills/plume-uiux-process/SKILL.md`.
6. Créé ce journal.

### Décisions proposées (à valider par l'utilisateur)
- **Idée directrice** : « Le papier, pas la machine » — interface de carnet : fond papier chaud, encre bleu nuit, un seul accent vert, beaucoup d'air.
- **Palette proposée** : papier `#FAF7F0`, carte `#FFFFFF`, encre `#1B2430`, texte secondaire `#55606E`, vert action `#1B7F5A`, ambre « à vérifier » `#B45309` sur `#FEF3C7`, rouge échec `#B42318`.
- **Typographie** : une seule famille lisible (type Inter / Source Sans), titres moyens, texte 16 px minimum, chiffres et noms en gras.
- **Formes** : cartes à coins arrondis (12–16 px), bordures fines, ombres douces, pas de dégradés.
- **Navigation** : barre en bas à 4 entrées sur téléphone, menu latéral sur ordinateur (conforme à l'Appflow).
- **Écran clé C4** : photo zoomable en haut, lignes en dessous sur téléphone ; côte à côte sur ordinateur ; lignes douteuses surlignées en ambre avec une icône, jamais par la couleur seule.
- **Statuts** : chaque statut = pastille + texte + icône.
- **Inspirations** : Google Drive / Microsoft Lens (parcours de capture guidé), Notion / Airtable (listes et tableaux propres), WhatsApp (simplicité mobile, un bouton principal par écran), papeterie / cahier de texte (matière, encre, confiance).

### Questions ouvertes
- Valider ou ajuster la palette et l'ambiance.
- Choisir la police définitive.
- Décider si le mode sombre est dans la V1 ou plus tard.
- Décider du nom et du logo (plume) avant la maquette.

### Prochaine étape
- Attendre la réaction de l'utilisateur à l'image et à la direction. Puis produire une maquette de l'écran C4 (correction) ou une nouvelle image selon son choix.

---

## Entrée 02 — 21 décembre 2026

### Demande de l'utilisateur
- Direction artistique validée. Rappeler que l'application est web et mobile.
- Commencer désormais par le **logo** pour les prochaines étapes : proposer des pistes, dire pourquoi, citer les inspirations.
- Montrer toute la palette et justifier chaque couleur.
- Produire une maquette de l'écran C4 (correction).

### Ce que j'ai fait
1. Consulté Modern Web Guidance : guides `dialog`, `form-factor-adaptation`, `responsive-design` (en plus de `color`, `forms`, `skeleton`).
   - Règles retenues : dialogue natif `<dialog>` (pas de `role="dialog"` ni de piège à focus manuel) ; cibles tactiles 44–48 px ; `dvh` au lieu de `vh` ; requêtes de conteneur pour l'éditeur ; `env(safe-area-inset-*)` pour la barre du bas.
2. Calculé les contrastes de toute la palette avec un script (WCAG 2.1).
3. Généré la planche de logos `Docs/mockups/plume_logo_pistes_01.png` (3 pistes).
4. Construit la maquette C4 responsive : `Docs/mockups/c4/index.html` (HTML/CSS/JS autonome, sans dépendance).
5. Mis à jour le skill : le logo devient une étape obligatoire avant la direction visuelle ; ajout de la palette complète et du point web + mobile.

### Décisions prises
- **Direction artistique validée par l'utilisateur** : « Le papier, pas la machine ».
- **Web et mobile confirmés** : une seule base de code responsive. Téléphone : une colonne, photo en haut, liste dessous, barre d'action collée en bas, barre de navigation en bas sur les autres écrans. Ordinateur : deux colonnes (photo collante à gauche, lignes à droite), menu latéral sur les autres écrans. L'écran C4 est en mode « tâche ciblée » : la barre de navigation du bas est remplacée par la barre d'action.
- **Palette complète (contrastes vérifiés)** :

| Rôle | Code | Contraste | Pourquoi |
| --- | --- | --- | --- |
| Papier (fond) | `#FAF7F0` | — | Fond chaud de cahier, moins fatigant qu'un blanc pur, donne la matière « papier ». |
| Surface (cartes) | `#FFFFFF` | — | Détache les zones de travail (photo, lignes) sans bordure lourde. |
| Encre (texte) | `#1B2430` | 14,6:1 sur papier ; 15,7:1 sur blanc | Bleu nuit : plus doux qu'un noir pur, contraste très élevé. |
| Texte secondaire | `#55606E` | 6,0:1 sur papier | Indices, méta, aide ; lisible sans concurrencer le contenu. |
| Texte désactivé | `#5F6B7A` | 5,4:1 sur blanc | Reste lisible à 200 % de zoom. |
| Bordure douce | `#E4DED2` | déco seulement | Séparateurs et contours de cartes, jamais pour un champ. |
| Bordure forte | `#8A93A0` | 3,1:1 sur blanc | Contour des champs : seule couleur de bordure qui atteint 3:1. |
| Vert action | `#1B7F5A` | 5,0:1 avec blanc | Action principale, unique par écran. Évoque la confiance, le « fait / validé ». |
| Vert foncé (survol, texte vert) | `#14664A` | 6,9:1 avec blanc ; 5,99:1 sur vert clair | État survol et texte des pastilles vertes. |
| Vert clair (fond) | `#E3F2EA` | — | Fond des pastilles « Validée ». |
| Ambre (icône/bordure) | `#B45309` | 4,7:1 sur papier | Signale les lignes à vérifier, sans crier comme un rouge. |
| Ambre texte | `#92400E` | 6,4:1 sur ambre clair | Texte « À vérifier » lisible. |
| Ambre clair (fond) | `#FEF3C7` | — | Fond des lignes douteuses. |
| Rouge | `#B42318` | 6,6:1 sur blanc ; 5,75:1 sur rouge clair | Échec, suppression, actions destructives. |
| Rouge clair (fond) | `#FDECEA` | — | Fond des messages d'échec et des boutons supprimer. |
| Bleu | `#1D5FA8` | 6,0:1 sur papier | Information, lien, focus clavier, « en traitement ». |
| Bleu clair (fond) | `#E8F0FA` | — | Fond des messages d'information et du niveau de zoom. |
| Focus clavier | `#1D5FA8` | 3:1 minimum | Anneau de 3 px visible sur papier et sur blanc. |

- **Pistes de logo proposées** :
  1. **La plume-liste** : plume d'encre dont la pointe se termine par une coche verte ; les barbes évoquent les lignes d'une liste. Lisible, raconte le nom et la fonction.
  2. **La tuile** : carré vert arrondi, plume blanche traversée par une ligne horizontale. Version icône d'application, très simple, lisible en petit.
  3. **Le P-plume** : monogramme P formé par une plume, trait vert pour la hampe. Pour un usage « signature » ou favicon.
  - Inspirations : icône Plume / Feather Icons (trait simple), Notion et Linear (marque sobre, un symbole + un mot), Google Workspace (tuile colorée lisible), papeterie et signature (plume + encre).
  - Recommandation : **piste 1** pour la marque, **piste 2** pour l'icône d'application et le favicon.
- **Maquette C4** : photo simulée (pas de vraie photo), lignes modifiables, lignes douteuses en ambre avec icône + texte, ajout/suppression de lignes, dialogue natif d'agrandissement avec zoom, dialogue de confirmation C5, barre d'action fixe. Le réordonnancement (poignée) est visuel seulement dans cette maquette.

### Questions ouvertes
- Choisir la piste de logo (1, 2 ou 3) et le mot-symbole.
- Choisir la police définitive (la maquette utilise la police système).
- Mode sombre : plus tard ou dans la V1 ?
- Valider le comportement « tâche ciblée » de C4 (barre de navigation remplacée par la barre d'action sur téléphone).

### Prochaine étape
- Attendre le retour sur le logo, la palette et la maquette C4. Ensuite : écran C1 (Capture) ou C7 (Feuille validée) selon le choix de l'utilisateur.

---

## Entrée 03 — 21 décembre 2026

### Demande de l'utilisateur
- Logo dans l'esprit de Manus AI, mais avec une plume à la place de la main.
- Valide tout le reste (palette, web + mobile, mode « tâche ciblée » de C4).
- Demande si on peut commencer le code ou s'il reste quelque chose à ajouter.

### Ce que j'ai fait
1. Recherche sur le logo Manus : glyphe encre `#34322D` en forme de main dessinée à la main (claquement de doigts) avec 3 traits courts au-dessus, mot-symbole « manus » en bas de casse en Libre Baskerville Bold (sources : dblogo, devicons, page marque Manus, Dribbble du designer).
2. Dessiné le glyphe Plume en SVG : plume d'encre inclinée (hampe + entailles), 3 traits courts au-dessus de la pointe. Trois itérations sur les largeurs et la profondeur des entailles après contrôle visuel.
3. Téléchargé la police Libre Baskerville (licence OFL) dans `Docs/brand/fonts/` et converti le mot-symbole « plume » + « AI » en courbes.
4. Produit les assets dans `Docs/brand/` : `plume-glyphe.svg`, `plume-glyphe-clair.svg`, `plume-icone.svg`, `plume-icone-encre.svg`, `plume-logo-horizontal.svg`, `plume-logo-horizontal-clair.svg`, `plume-logo-horizontal-fond-papier.svg`, la planche `planche.html` et sa capture `Docs/mockups/plume_logo_final_01.png`.
5. Vérifié la planche dans le navigateur : symbole, version horizontale, tuiles papier et encre, version sombre, petites tailles 48 / 32 / 24 / 16 px (la tuile encre reste lisible à 16 px).

### Décisions prises
- **Logo** : piste « esprit Manus » validée par l'utilisateur (plume à la place de la main) ; les SVG finaux sont dans `Docs/brand/` et restent à confirmer visuellement.
- **Mot-symbole** : « plume » en bas de casse, Libre Baskerville Bold, suivi de « AI » en plus petit.
- **Favicon / icône** : tuile encre `#1B2430` avec plume papier `#FAF7F0` (lisible en petit) ; tuile papier pour l'icône d'application sur fond clair.
- **Police UI** : Source Sans 3 (OFL) pour l'interface ; le logo garde Libre Baskerville.
- **Mode sombre** : plus tard ; la V1 est en clair, la version sombre du logo est prête.
- **Validé par l'utilisateur** : palette complète, web + mobile, mode « tâche ciblée » de C4.

### Questions ouvertes
- Aucune bloquante pour commencer le code.
- À prévoir au moment du back-end : compte Supabase (Auth, base, stockage) et clé du fournisseur d'IA.

### Prochaine étape
- Initialiser le projet Next.js + TypeScript + Tailwind (TRD), poser les tokens de la palette, importer le logo dans `public/`, puis construire l'écran C4 comme première vraie page (données d'exemple) avant de brancher Supabase.

---

## Entrée 04 — 21 décembre 2026

### Demande de l'utilisateur
- « GO » : commencer le code (socle Next.js, couleurs, logo, écran C4 sur données d'exemple).

### Ce que j'ai fait
1. Initialisé le projet à la racine : Next.js 16.5.3 (App Router, Turbopack), TypeScript, Tailwind CSS 4, ESLint. Pas de dépôt git. `create-next-app` a été lancé dans un sous-dossier `plume-app` car le nom du dossier racine (« Plume AI ») est refusé par npm, puis les fichiers ont été remontés à la racine (`name` = `plume-ai`).
2. Lu les guides embarqués de Next.js 16 (`AGENTS.md`, icônes `icon.svg`, polices `next/font`).
3. Posé les tokens de la palette dans `src/app/globals.css` (variables CSS + `@theme inline` Tailwind) et la police d'interface `Source Sans 3` via `next/font/google` dans `src/app/layout.tsx` (`lang="fr"`, `viewport-fit=cover`, thème `#FAF7F0`).
4. Copié le logo dans `public/brand/` et l'icône d'application dans `src/app/icon.svg` (tuile encre). Redirection `/` → `/c4` dans `next.config.ts`.
5. Construit l'écran C4 en vraie page : `src/app/c4/page.tsx`, `src/components/correction-screen.tsx` (composant client), `src/components/icons.tsx`, données d'exemple dans `src/lib/sample-sheet.ts`. Même comportement que la maquette : titre modifiable, lignes douteuses en ambre (icône + texte), correction d'une ligne douteuse qui efface l'alerte, compteur et pastille mis à jour, ajout / suppression de lignes, indicateur d'enregistrement, dialogue natif d'agrandissement avec zoom 75–250 %, dialogue de confirmation C5, barre d'action fixe, 1 colonne sur téléphone / 2 colonnes sur ordinateur (requête de conteneur).
6. Vérifié : `npm run build` OK, `npm run lint` OK, serveur de dev sur `http://127.0.0.1:3010/c4` (le port 3000 était déjà pris par un autre programme), redirection `/` → `/c4` OK, icône et logo servis. Dans le navigateur : correction de la ligne 5 → pastille « 1 ligne à vérifier sur 8 », dialogue photo ouvert, zoom à 125 %, Échap ferme, dialogue de confirmation C5 s'ouvre, aucune erreur console. Captures contrôlées à 390 px et 1280 px.

### Décisions prises
- **Code de départ** : Next.js 16 + TypeScript + Tailwind 4, un seul dépôt, routes API à venir dans le même projet (conforme au TRD).
- **Écran d'entrée provisoire** : `/c4` (l'accueil H1 et la connexion viendront ensuite).
- **Données** : exemple local dans `src/lib/sample-sheet.ts`, en attendant Supabase.
- **Validation C5** : le bouton « Valider » ferme le dialogue pour l'instant ; la feuille validée (C7) n'existe pas encore.

### Questions ouvertes
- Compte Supabase (Auth, base, stockage) et clé du fournisseur d'IA à créer pour brancher le back-end.
- Prochain écran à construire : C7 (Feuille validée) ou C1 (Capture).

### Prochaine étape
- Construire C7 (Feuille validée) pour boucler le parcours C4 → C5 → C7, puis S1 (liste des feuilles) et l'accueil ; brancher Supabase quand les clés seront disponibles.

---

## Entrée 05 — 21 décembre 2026

### Demande de l'utilisateur
- Construire toute l'application, pas seulement C4, mais **étape par étape** et en commençant par le **frontend**.

### Ce que j'ai fait
1. Retiré le code serveur ébauché (base, auth, IA, exports) et les paquets `exceljs`, `docx`, `pdf-lib`, `jszip` : le frontend est autonome avec des données d'exemple dans `src/lib/mock.ts`.
2. Retiré les options Next `cacheComponents` et `partialPrefetching` (pages dynamiques classiques à venir) et ajouté `turbopack.root`.
3. Construit la coquille de l'application (`src/components/app-shell.tsx`, `app-nav.tsx`, `offline-banner.tsx`) : menu latéral sur ordinateur, barre du bas à 4 entrées sur téléphone (Espaces, Ajouter, Historique, Profil), en-tête mobile avec logo et initiales, bandeau « Connexion requise » hors connexion. Composants réutilisables dans `src/components/ui.tsx` (boutons, pastilles de statut, en-tête de page, état vide, carte, avatar) et `src/components/space-tabs.tsx`.
4. Construit l'étape 1 du frontend (données d'exemple) : H1 Accueil (`/accueil`), H2 Nouvel espace (`/espaces/nouveau`), S1 Espace — Feuilles (`/espaces/[id]`), S2 Membres (`/espaces/[id]/membres`), S3 Réglages (`/espaces/[id]/reglages`), H3 Historique et recherche (`/historique?q=`), I1 Mes invitations (`/invitations`), P1 Profil (`/profil`), P2 Quota (`/profil/quota`), P3 Suppression du compte (`/profil/supprimer`), `/ajouter` (choix de l'espace). `/` redirige vers `/accueil`. Formulaires et confirmations dans `src/components/mock-forms.tsx` (dialogues natifs `<dialog>`).
5. Vérifié : `npm run build` et `npm run lint` OK. Serveur de dev sur `http://127.0.0.1:3010` : toutes les routes répondent 200 (307 pour `/`). Contrôlé dans le navigateur : Accueil et Espace en 1280 px et 390 px ; accepter une invitation retire la carte, affiche « Invitations traitées » et le message « Invitation à « Tontine des mamans » acceptée. » ; aucune erreur console.

### Décisions prises
- **Frontend d'abord**, avec des données d'exemple locales ; le back-end (base, comptes, IA, exports) sera branché après.
- **S1** : seule la feuille « à corriger » ouvre l'écran C4 existant (`/c4`) ; les autres statuts seront reliés à C3, C6 et C7 à l'étape suivante. Les boutons « Ajouter une feuille » et « Exporter » pointent vers `/espaces/[id]/ajouter` et `/espaces/[id]/exporter`, construits à l'étape suivante.

### Questions ouvertes
- Aucune pour l'étape suivante.

### Prochaine étape (étape 2)
- Parcours feuille : C1 Capture + C2 Contrôle de qualité (`/espaces/[id]/ajouter`), C3 Traitement, C6 Échec, C7 Feuille validée (`/feuilles/[id]`), puis brancher C4 → C5 → C7. Ensuite étape 3 : exports (E1–E3), comptes (A1–A4), puis back-end.

## Entrée 06 — 21 décembre 2026

### Demande de l'utilisateur
- « oui on y va » : lancer l'étape 2, le parcours feuille C1 → C7 côté frontend.

### Ce que j'ai fait
1. Stockage local d'exemple `src/lib/sheet-store.ts` (`plume.mock.sheets.v1`, `plume.mock.deleted.v1`, photos en mémoire) : lecture d'une feuille d'exemple ou créée, enregistrement automatique, `simulationRows()` (8 noms, doutes lignes 2 et 5), création depuis une capture, suppression avec pierre tombale (une feuille d'exemple supprimée ne revient pas), abonnement `useSyncExternalStore` pour les listes.
2. `src/components/task-topbar.tsx` : barre du haut des écrans tâche (retour, espace + section, titre, logo).
3. `/espaces/[id]/ajouter` (`src/components/capture-flow.tsx`) : C1 Capture (« Prendre une photo », « Importer une image », conseils) et C2 Contrôle de qualité par analyse canvas (netteté, luminosité, feuille coupée) avec « Reprendre » et « Utiliser cette photo ».
4. `/feuilles/[id]` (`src/components/sheet-view.tsx`) selon le statut : C3 Traitement (~1,8 s puis passage à corriger), C6 Échec (« Nous n'avons pas pu lire cette feuille. Votre quota n'a pas été utilisé. », conseils, Réessayer, Reprendre la photo, Supprimer), C4 Correction (photo réelle ou feuille papier simulée, titre et lignes éditables, doute effacé à la correction, compteur, ajout/suppression de ligne, dialogue d'agrandissement avec zoom 75–250 %, enregistrement automatique, barre d'action Valider → C5), C7 Feuille validée (sans photo, lignes numérotées, Modifier + Enregistrer, Exporter cette feuille, Supprimer). Lecture seule si l'utilisateur n'est ni auteur ni propriétaire (pas de barre d'action, champs désactivés, mention explicite). Feuille inconnue : écran « Feuille introuvable ».
5. `src/components/sheet-list.tsx` pour S1 : toutes les cartes sont des liens vers `/feuilles/[id]`, pastille de statut, « N lignes à vérifier », état vide avec lien vers `/espaces/[id]/ajouter`. `/historique` pointe vers `/feuilles/[id]` ; `/ajouter` pointe vers `/espaces/[id]/ajouter`. `/c4` redirige vers `/feuilles/s1`. Anciens fichiers `correction-screen.tsx` et `sample-sheet.ts` supprimés. Page d'attente `/espaces/[id]/exporter` (« L'export arrive à la prochaine étape ») pour éviter un lien mort.
6. Vérifié : `npm run lint` et `npm run build` OK. Dans le navigateur (390 px et 1280 px) : C3 (carte « Lecture de la feuille en cours… »), C6 → Réessayer → C3 → C4, C4 d'une feuille d'exemple (correction d'une ligne douteuse : le doute disparaît, compteur « 1 ligne à vérifier sur 8 », ajout de ligne avec focus automatique, zoom 100 → 150 %, enregistrement automatique), C5 (Continuer à corriger / Valider), C7 (photo retirée, lignes numérotées, Modifier + Enregistrer, titre persisté), suppression depuis C7 (retour à l'espace, feuille absente de la liste), lecture seule (C4 et C7), C1 → import d'une image PNG générée (C2 « Photo nette et bien éclairée ») → « Utiliser cette photo » → C3 → C4 avec la photo réelle affichée et zoomée → validation → C7 sans photo. Feuille inconnue affichée. Aucune erreur console.

### Décisions prises
- **C5** reste un dialogue de confirmation sur C4 (inchangé), la validation retire la photo et bascule vers C7.
- **Suppression** : pierre tombale locale pour que les feuilles d'exemple supprimées ne réapparaissent pas.
- **Export** : E1–E3 non construits ; les deux entrées « Exporter » mènent à une page d'attente.
- **Données locales** : remises à zéro dans le navigateur de test après vérification (état de démonstration d'origine).

### Questions ouvertes
- Aucune pour l'étape suivante.

### Prochaine étape (étape 3)
- Exports E1–E3 (choix des feuilles, format Excel/CSV/Word/PDF, téléchargement simulé), comptes A1–A4 (connexion, inscription, mot de passe oublié, vérification e-mail), puis back-end (base, auth, IA, exports réels).

---

## Entrée 07 — 21 décembre 2026

### Demande de l'utilisateur
- « go go » : lancer l'étape 3 du frontend (exports E1–E3 et comptes A1–A4).

### Ce que j'ai fait
1. Consulté Modern Web Guidance : recherches `download file blob progress`, `authentication forms password` ; guides récupérés : `progress`, `autofill-sign-in-form`, `autofill-sign-up-form`, `validate-input-after-interaction`.
   - Règles retenues : élément natif `<progress>` avec `aria-label` et texte de statut à part ; barre personnalisée avec `appearance: none` et pseudo-éléments séparés WebKit/Firefox ; formulaires de compte avec `<label>`, `autocomplete` (`username`, `current-password`, `new-password`, `name`), `required`, bouton « Afficher / Masquer » le mot de passe, bouton de soumission explicite (« Se connecter », « Créer mon compte ») ; erreurs affichées après soumission.
2. `src/lib/export-build.ts` : génération des fichiers de démonstration dans le navigateur (CSV réel avec BOM et points-virgules, neutralisation des débuts de formule `= + - @` ; Excel/Word/PDF simulés en texte avec le contenu des feuilles), un seul fichier ou un fichier par feuille, noms `espace-AAAA-MM-JJ.ext` ou `feuille-AAAA-MM-JJ.ext`, téléchargement par lien temporaire `Blob` + `URL.createObjectURL`.
3. `/espaces/[id]/exporter` (remplace la page d'attente) : `src/components/export-flow.tsx` avec E1 (feuilles validées présélectionnées, sélection libre, lien `?feuilles=` venant de C7, avertissement ambre pour les feuilles non validées avec « Les inclure quand même » / « Exclure ces feuilles », format selon le mode de l'espace, un seul fichier ou un par feuille, barre d'action collante), E2 (barre de progression native 0 → 35 → 70 → 100 % puis génération), E3 (liste des fichiers avec taille, bouton « Télécharger », rappel que le lien expire dans 24 heures, « Exporter autre chose », retour à l'espace). États vides si l'espace n'a aucune feuille exportable.
4. Comptes A1–A4 : `src/components/auth-shell.tsx` (cadre commun centré, logo, sans la coquille de l'application), `src/components/auth-forms.tsx` (inscription avec confirmation d'email, connexion avec « Connexion… » puis redirection vers `/accueil`, mot de passe oublié en 4 étapes : email → confirmation d'envoi → nouveau mot de passe → confirmation ; bouton « Continuer avec Google » simulé sur A2 et A3), pages `/bienvenue`, `/inscription`, `/connexion`, `/mot-de-passe-oublie`. Lien « Se déconnecter » ajouté dans la carte Compte du profil vers `/bienvenue`.
5. Style `.plume-progress` ajouté dans `src/app/globals.css`.
6. Vérifié : `npm run lint` et `npm run build` OK (17 pages statiques, routes `/bienvenue`, `/inscription`, `/connexion`, `/mot-de-passe-oublie`, `/espaces/[id]/exporter`). Dans le navigateur (1280 px et 390 px) : E1 avec 2 feuilles validées présélectionnées sur 3 ; cocher la feuille « À corriger » affiche l'avertissement et bloque « Préparer l'export » ; « Les inclure quand même » + CSV + un fichier par feuille → E2 à 35 % → E3 avec 3 fichiers CSV (noms, tailles) ; « Télécharger » lance le téléchargement simulé et son message, le contenu CSV est correct (`N°;Nom` + lignes) ; « Exporter autre chose » revient à E1 ; lien `?feuilles=s2` présélectionne une seule feuille ; espace « Chorale Saint-Michel » (mode pages) : Word par défaut, PDF sélectionnable, un seul fichier PDF avec les deux feuilles ; 390 px : barre d'action collante au-dessus de la barre de navigation, pas de débordement horizontal. Comptes : A1 → A2 (erreurs de champs, affichage du mot de passe, confirmation d'email, Google simulé), A3 (erreurs, « Connexion… », redirection vers `/accueil`), A4 (erreur d'email, confirmation d'envoi, nouveau mot de passe trop court refusé, confirmation finale). Profil : lien « Se déconnecter » présent. Aucune erreur console.

### Décisions prises
- **Exports de démonstration** : les fichiers générés contiennent le vrai texte des feuilles (CSV réel) ; Excel, Word et PDF sont des fichiers texte de démonstration clairement annoncés à l'écran E3, en attendant le back-end.
- **Comptes** : écrans A1–A4 autonomes, sans blocage de la coquille (l'application reste utilisable sans connexion réelle) ; n'importe quel email valide et un mot de passe quelconque ouvrent `/accueil`.
- **Feuilles non validées** : exclues par défaut ; l'utilisateur doit confirmer explicitement leur inclusion avant de lancer l'export.

### Questions ouvertes
- Aucune pour l'étape suivante.

### Prochaine étape (étape 4)
- Back-end : base de données et stockage, authentification réelle (Supabase), lecture IA des photos, exports réels, puis branchement des écrans sur les données du serveur.

---

## Entrée 08 — 21 décembre 2026

### Demande de l'utilisateur
- « Parlons landing page, il nous faut une page landing. On va s'inspirer de quel app ou site ? Choisis-en une et commence. »

### Ce que j'ai fait
1. Choisi une inspiration : **Granola (granola.ai)**. Ce qu'on reprend : fond papier chaud, très grand titre en serif, sous-titre court qui répond à l'objection, une seule couleur d'action (le vert), produit montré en vrai dans le hero (feuille manuscrite + liste corrigée), étapes simples, bandeau sombre, FAQ, pied de page avec mot-symbole géant. Ce qu'on rejette : le téléchargement d'application native (Plume AI est une web app), la palette olive/lime (on garde la nôtre).
2. Consulté Modern Web Guidance : recherches `landing page hero responsive header` ; guides `navbar`, `optimize-image-priority`.
   - Règles retenues : une seule navigation sémantique par taille (liens d'ancre masqués sous 1024 px, CTA toujours visible) ; logo du header en `priority`, logo du pied de page en `loading="lazy"` ; cibles tactiles ≥ 48 px ; FAQ en `<details>` natif (zéro JavaScript).
3. Ajouté la serif d'affichage **Libre Baskerville** (même famille que le mot-symbole du logo) via `next/font/google` : variable `--font-display` dans `src/app/globals.css` et classe `font-display` Tailwind.
4. Remplacé `src/app/page.tsx` (qui redirigeait vers `/accueil`) par la landing, servie sur `/` : en-tête collant, hero (titre serif, promesse, deux boutons, trois preuves, collage feuille + liste avec une ligne « À vérifier »), section « Trois gestes » (Photographiez, Corrigez, Exportez), section « Pensé pour les listes du terrain » (4 atouts), bandeau encre confidentialité, FAQ (4 questions, réponses honnêtes sur l'écriture cursive et le quota), dernier appel, pied de page avec « plume » géant.
5. Styles `.landing-paper` ajoutés dans `globals.css` (feuille lignée décorative, police manuscrite existante `--hand`).
6. Vérifié : `npm run lint` et `npm run build` OK (`/` en statique). Dans le navigateur à 1280 px et 390 px : hiérarchie, collage du hero (feuille visible et alignée sur ses lignes), FAQ ouverte (chevron qui tourne), pied de page sans débordement du mot-symbole, aucun débordement horizontal (`scrollWidth` 375 ≤ 390) et aucune erreur console.

### Décisions prises
- **Inspiration** : Granola, choisie par moi à la demande de l'utilisateur.
- **Landing sur `/`** : c'est désormais la page d'entrée du site ; l'application de démonstration reste sur `/accueil` (bouton « Voir la démonstration ») ; « Essayer » et « Créer mon compte » mènent à `/inscription`, « Se connecter » à `/connexion`.
- **Page 100 % statique** : aucune interaction JavaScript (ancre + `<details>` natif).
- **Textes** : cohérents avec le PRD (30 secondes, photo supprimée après validation, lecture des majuscules uniquement, quota mensuel offert, rôles propriétaire/contributeur) ; pas de chiffre de quota ni de tarif tant que ce n'est pas décidé.

### Questions ouvertes
- Faut-il une version anglaise de la landing (le PRD prévoit FR + EN) ?
- Faut-il des captures réelles de l'application à la place du collage HTML du hero ?
- Quota gratuit exact à afficher quand il sera décidé.

### Prochaine étape
- Attendre le retour sur la landing, puis l'accord pour l'étape 4 (back-end).

---

## Entrée 09 — 21 décembre 2026

### Demande de l'utilisateur
- « push ca sur github https://github.com/DanielBeni-tech/PlumeAi.git » puis « ensuite tu passe direct a l'etape 2 et tu push aussi » (étape 2 = back-end).

### Ce que j'ai fait
1. Poussé le frontend (landing + application de démonstration) sur `origin/main` : commit `eed649f`.
2. Back-end PostgreSQL (schéma `db/migrations/001_init.sql` : profils, sessions, réinitialisations, espaces, membres, invitations, feuilles, lignes, exports, compteur de quota, journal d'audit) + script `npm run db:migrate` (`scripts/migrate.mjs`).
3. Couche serveur `src/server/` : `db` (pool `pg`), `http` (erreurs homogènes, contrôle d'origine, limitation de débit, lecture JSON), `auth` (scrypt, sessions hachées, cookie `plume_session`), `access` (rôles, 404 pour non-membre, audit), `quota` (réservation atomique + remboursement), `storage` (photos privées sur disque, type détecté par les octets, URL signées HMAC), `ai` (fournisseur compatible OpenAI configurable, sortie validée, doute sous 0,8), `exports` (xlsx, csv, docx, pdf, zip), `sheets` (cycle de vie de la feuille).
4. Routes API complètes sous `src/app/api/` : auth, compte, espaces, membres, invitations (accept/decline), feuilles, téléversement et photo signés, lignes, exports et téléchargement signé, recherche, purge planifiée.
5. Exports réels : ExcelJS (xlsx), CSV avec BOM `;` et neutralisation des formules, docx, pdf-lib, ZIP si mode multiple. Formats limités au mode de l'espace (tableau → xlsx/csv, pages → docx/pdf). Seules les feuilles validées sont exportées.
6. `.env.example` ajouté (exception dans `.gitignore`) ; `.env.local` local créé pour les essais (non commité).
7. Vérifié : migration appliquée, `npm run lint` sans erreur, `npm run build` OK (29 routes API). Test de fumée réel (script hors projet, serveur dev + faux fournisseur IA local) : 70 vérifications OK — inscription/connexion/déconnexion, espace, téléversement JPEG et refus (texte, signature), photo signée (accès non-membre refusé), lecture illisible (422, quota remboursé), lecture OK (doute, colonnes), droits auteur/propriétaire/contributeur (403/404), invitation et acceptation, modification des lignes, validation (photo supprimée en base et sur disque), exports xlsx/csv/docx/pdf et ZIP multiple téléchargés, quota atteint (402, feuille laissée téléversée), recherche limitée aux espaces du compte, purge protégée par `CRON_SECRET`, réinitialisation de mot de passe (session invalidée, jeton à usage unique).
8. Corrigé en route : `PHOTO_DIR` vide retombait sur la racine du projet au lieu de `.data/photos` (`||` au lieu de `??`).

### Décisions prises
- **PostgreSQL via `pg` + auth maison**, pas Supabase pour l'instant (aucune instance ni clé disponible). Le schéma reste compatible avec une migration ultérieure.
- **Photos privées sur disque** (`.data/photos`), accès uniquement par URL signée HMAC de courte durée, supprimées à la validation.
- **IA** : appel serveur vers une API compatible OpenAI (`AI_API_URL`, `AI_API_KEY`, `AI_MODEL`). Clé réelle non fournie ; les essais utilisent un faux fournisseur local. L'envoi réel d'emails (invitations, réinitialisation) reste à brancher.
- **Écrans encore en démonstration** : le branchement du frontend sur l'API est l'étape suivante.

### Questions ouvertes
- Quel fournisseur IA et quelles clés pour la production (BytePlus/ModelArk repéré, ou autre) ?
- Quel service pour l'envoi des emails transactionnels ?

### Prochaine étape
- Brancher les écrans (comptes, espaces, feuilles, exports, historique) sur les routes API réelles, puis valider avec une vraie clé IA.

## Entrée 10 — Branchement des écrans sur l'API réelle

### Ce qui a été fait
1. Lecture serveur pour les pages : `src/server/views.ts` (espaces, détail d'espace + membres, feuilles avec nombre de lignes et de doutes, invitations reçues/envoyées, recherche) et `src/server/page-auth.ts` (redirection vers `/connexion` sans session).
2. Coquille protégée : `(app)/layout.tsx` vérifie la session et transmet le nom réel de l'utilisateur à `AppShell` (avatar = initiales). Les pages `/feuilles/[id]` et `/espaces/[id]/ajouter` vérifient aussi la session.
3. Authentification branchée : inscription, connexion, déconnexion, mot de passe oublié et réinitialisation (`/mot-de-passe-oublie?token=…`) appellent les routes `/api/auth/*`. Le bouton Google simulé et les mentions « démonstration » sont retirés.
4. Formulaires réels (`src/components/app-forms.tsx`) : nouvel espace, membres (inviter, retirer, révoquer, quitter), réglages et suppression d'espace, invitations reçues (accepter/refuser), profil, déconnexion, suppression de compte (confirmation par l'email du compte, comme l'exige l'API).
5. Parcours photo : `CaptureFlow` crée la feuille (`POST /api/spaces/[id]/sheets`), envoie l'image sur l'URL signée (`PUT`), puis ouvre `/feuilles/[id]` qui lance la lecture IA et suit l'état par interrogation toutes les 2 s.
6. Correction (`SheetViewClient`) : lignes multi-colonnes éditables, titre modifiable, enregistrement automatique différé (700 ms) via `PATCH /api/sheets/[id]` et `PUT /api/sheets/[id]/rows`, validation (photo supprimée), nouvelle tentative, suppression. Back-end ajusté : `replaceRows` conserve l'identifiant, la confiance et le doute des lignes dont le texte n'a pas changé.
7. Export (`ExportFlow`) : seules les feuilles validées sont sélectionnables ; `POST /api/spaces/[id]/exports` génère le vrai fichier (xlsx/csv ou docx/pdf, ZIP si un fichier par feuille) ; lien de téléchargement signé valable 24 h.
8. Historique et recherche : `searchForUser` filtre espaces, titres, auteurs et contenu des lignes ; les lignes trouvées sont listées avec lien vers la feuille.
9. Supprimés : `src/lib/mock.ts`, `src/lib/sheet-store.ts`, `src/lib/export-build.ts`, `src/components/mock-forms.tsx` (plus aucune donnée de démonstration).
10. Vérifié : `tsc --noEmit` et `npm run lint` OK ; test de bout en bout réel (serveur dev + faux fournisseur IA local, 42 vérifications) : redirection sans session, inscription, espace, téléversement, extraction et doute, édition d'une ligne sans effacer le doute des autres, quota, validation et suppression de photo, exports xlsx/csv→ZIP/pdf/docx téléchargés, invitation et acceptation, lecture seule d'un contributeur, toutes les pages protégées en 200, déconnexion.

### Décisions prises
- **Pages en composants serveur** lisant directement la base via `src/server/views.ts` ; les mutations et parcours interactifs passent par les routes API existantes.
- **Suppression de compte** : confirmation par saisie de l'email (alignée sur `DELETE /api/me`), au lieu du mot de passe affiché en démonstration.
- **Exports** : seules les feuilles validées sont proposées (règle du back-end) ; l'option « inclure les feuilles non validées » de la démonstration est retirée.

### Limites
- Les interactions purement navigateur (saisie dans les formulaires, autosave, clic sur le lien de téléchargement, suivi de lecture en direct) n'ont pas été cliquées dans un vrai navigateur : seuls les appels API et le rendu serveur des pages ont été vérifiés.
- Envoi réel des emails (invitations, réinitialisation) toujours non branché ; `EXPOSE_RESET_TOKEN=true` reste pour le développement.
- Clé IA réelle toujours à fournir ; les essais utilisent un faux fournisseur local.

### Prochaine étape
- Valider avec une vraie clé IA et brancher l'envoi des emails transactionnels.

## Entrée 11 — IA réelle branchée et optimisée

### Ce qui a été fait
1. Configuration réelle : `.env.local` pointe vers Google Gemini (`https://generativelanguage.googleapis.com/v1beta/openai/chat/completions`, `gemini-3.5-flash-lite`). La pile Docker a été reconstruite pour recevoir ces variables (elle tournait encore avec l'ancien faux fournisseur). `Dockerfile` : `npm ci` plus tolérant (`--maxsockets=4`, reprises et délai plus longs) après un échec `Exit handler never called!` de npm.
2. `src/server/ai.ts` réécrit :
   - préparation de l'image avec `sharp` (redressement EXIF, fond blanc, 1 600 px sur le grand côté, JPEG 85) : une photo de 1,5 Mo part à 125–170 Ko ;
   - prompt plus précis : listes et tableaux, en-têtes repris comme colonnes, orthographe et accents conservés, zéros des téléphones, titres/dates/pieds de page exclus des lignes, lignes barrées ignorées, confiance par ligne, détection de photo illisible, protection contre les consignes écrites dans l'image ;
   - titre manuscrit repris dans le champ `title` et appliqué à la feuille ;
   - lecture robuste des réponses (contenu texte ou blocs, confiance en pourcentage, ligne d'en-tête recopiée retirée, colonnes complétées si besoin, type liste/tableau déduit du nombre de colonnes) ;
   - 3 essais : reprise avec consigne de correction si le JSON est invalide, attente progressive sur limite de débit ou panne passagère (429/5xx), délai de 45 s par appel ;
   - journalisation `[ai]` : modèle, lignes, colonnes, durée, taille image avant/après, jetons, essai, sans contenu transcrit.
3. `src/server/sheets.ts` : lignes enregistrées en un seul `INSERT` groupé ; titre de la feuille mis à jour depuis le titre manuscrit.
4. `sharp` ajouté aux dépendances ; textes de capture et d'échec mis à jour ; README (section Lecture IA) et `.env.example` complétés.

### Vérifications réelles (modèle Gemini)
- Liste manuscrite de 10 noms (photo 1,58 Mo) : 10/10 noms, titre « Liste des présents » repris, date d'en-tête ignorée, accents et orthographe de la photo conservés (`Aîcha`, `Luass`, `Clare`), 5,3–6,4 s, 1 606–1 678 jetons d'entrée, 168 Ko envoyés.
- Tableau manuscrit à 3 colonnes et 5 lignes (photo 1,44 Mo) : colonnes `NOM`, `PRÉNOM`, `TÉLÉPHONE`, 5 lignes exactes, téléphones avec zéro initial, cellule vide conservée, 8,2 s, 125 Ko envoyés.
- Image vide : réponse 422 `unreadable_image`, feuille en échec (`unreadable_image`), quota remboursé (0 consommé).
- Liste puis validation : quota 1 consommé, feuille `validated`, photo supprimée.
- `tsc --noEmit` et `npm run lint` : OK. Image Docker `plumeai-app` reconstruite et pile relancée : OK ; le conteneur `plumeai-app-1` reçoit bien Gemini et `sharp` y fonctionne sur Alpine.
- Parcours réel en production (`http://127.0.0.1:3010`, pile Docker) : inscription, espace, téléversement et lecture d'une liste (10/10 lignes, titre « Liste des présents » repris, 2,9 s, 168 Ko envoyés), d'un tableau (3 colonnes, 5 lignes, `MOREAU | 068655 | vide` conservé, 2,5 s, 125 Ko envoyés), validation (photo supprimée). Journal : `[ai] lecture ok modèle=gemini-3.5-flash-lite ... essai=1`.
- Données de test supprimées des bases locales et photos de test retirées.

### Limites
- La qualité dépend de la photo : écriture très claire et phonétique parfaite sur les essais ; les noms ambigus restent signalés par la confiance.
- Envoi réel des emails toujours non branché.

---

## Entrée 12 — 22 décembre 2026

### Demande de l'utilisateur
- Auditer le parcours capture → correction.

### Ce que j'ai fait
1. Relu l'Appflow, le journal UI/UX, la capture et la correction actuellement implémentées, ainsi que les routes de téléversement et le cycle de vie des feuilles.
2. Consulté Modern Web Guidance (`forms`, `accessibility`) pour les critères de champs, retours d'erreur, états accessibles et cibles tactiles.
3. Installé les dépendances (`npm ci`) et démarré la preview. Contrôle navigateur à 390 × 844 : l'ouverture directe de `/espaces/{id}/ajouter` sans session renvoie vers `/connexion`; l'écran de connexion s'affiche sans débordement horizontal.
4. Tenté de préparer l'exécution complète. Aucun `.env.development.local`, accès PostgreSQL, binaire `psql` ou daemon Docker n'est disponible dans cet environnement. Le test navigateur ne peut donc pas créer de compte, téléverser réellement une photo, lancer l'IA ou ouvrir C4. Vidéo QA jointe à la conversation; elle ne couvre que le contrôle d'accès.
5. Revue statique ciblée des cas non exécutables :
   - **P2 — Contrôle de la photo incomplet** : l'étape C2 affiche un aperçu et permet de continuer, mais ne signale pas flou, luminosité faible ou cadrage coupé comme le prévoit l'Appflow.
   - **P1 — Formats d'image incohérents** : les champs acceptent `image/*`, tandis que l'API ne reconnaît que JPEG, PNG et WebP. Un format tel que HEIC peut être choisi puis refusé après le début du parcours, sans conversion ni validation préalable côté client.
   - **P1 — Échec de téléversement avec feuille orpheline** : la feuille est créée avant l'envoi de l'image. Si l'envoi échoue, l'état de l'écran conserve la photo mais pas l'identifiant de la feuille créée; une nouvelle tentative peut créer une seconde feuille et laisser la première sans photo.
   - **P1 — Risque de perte pendant l'enregistrement automatique** : une édition faite pendant une requête de sauvegarde peut déclencher un second enregistrement alors que le premier est encore actif. Le second appel retourne immédiatement, puis la réponse précédente peut effacer le marqueur « modifié » sans enregistrer la version la plus récente. À confirmer par un test lent réseau une fois la base de test disponible.

### Vérifications et limites
- Vérifié dans le navigateur : garde d'accès vers la connexion et rendu mobile sans débordement horizontal.
- Non vérifiés dans le navigateur : choix de fichier/caméra, erreurs d'upload, extraction, autosauvegarde, validation et état C4 après traitement.
- Les quatre constats ci-dessus sont des écarts ou risques de revue de code; ils ne sont pas présentés comme reproduits en conditions réelles.

### Décisions prises
- Aucune décision produit prise; l'audit n'a pas modifié l'interface ni le comportement applicatif.
- L'environnement de test doit disposer d'une base isolée et d'un compte jetable avant une validation E2E complète.

### Prochaine étape
- Corriger en priorité la persistance des modifications et la reprise après échec d'upload, puis harmoniser les formats acceptés et ajouter le retour qualité C2. Rejouer ensuite l'ensemble du parcours sur téléphone et bureau.

---

## Entrée 13 — 22 décembre 2026

### Demande de l'utilisateur
- Rejouer le parcours capture → correction avec un compte de test.

### Ce que j'ai fait
1. Utilisé la branche Neon isolée `plume-ai-test` et le compte jetable déjà créé; la base source `main` n'a pas été modifiée.
2. Configuré un fournisseur IA simulé localement. Il renvoie trois noms de test et une confiance faible pour la deuxième ligne; aucune requête n'est envoyée à un modèle externe.
3. Rejoué sur téléphone (390 × 844, preview de développement) : espace vide → ajout/import d'une image → aperçu → téléversement → lecture simulée → C4 Correction.
4. Corrigé la ligne signalée, attendu l'état « Enregistré automatiquement », puis rechargé la feuille : la valeur corrigée est toujours présente.
5. Pendant la préparation, corrigé la priorité locale de `DATABASE_URL` (l'environnement injecté pointait d'abord sur la branche principale) et retiré le journal temporaire de diagnostic du code.

### Résultat et limites
- Parcours capture → C4 et persistance après rechargement : réussis avec le mock IA.
- La lecture IA réelle, la qualité OCR et les performances du fournisseur ne sont pas évaluées.
- Les données sont fictives et restent dans la branche Neon de test. La configuration et le fournisseur simulé sont locaux et exclus de Git.
- Compte, espace et feuilles de test laissés dans la branche dédiée pour permettre une inspection ultérieure.

### Décisions prises
- Le test utilise un fournisseur simulé; ce résultat ne vaut pas validation de Gemini ou d'un autre fournisseur réel.
- Aucune interface produit n'a été modifiée.

### Prochaine étape
- Reprendre l'audit UX à partir des constats de l'entrée 12; ne pas confondre la lecture simulée avec l'évaluation de la précision IA réelle.

---

## Entrée 14 — 22 décembre 2026

### Demande de l'utilisateur
- Ajouter le bouton obturateur Uiverse à la landing et le mettre en scène comme appel à l'action pour inciter à prendre une première photo.

### Ce que j'ai fait
1. Relu le parcours de première utilisation et les décisions UI/UX existantes; la landing reste mobile-first et suit l'identité « Le papier, pas la machine ».
2. Consulté Modern Web Guidance (`motion`, `natural-interactions`, `accessibility`) : transitions courtes, états hover/press/focus distincts, navigation clavier et respect de `prefers-reduced-motion`.
3. Créé `ShutterCta` avec les huit lames, l'anneau et l'effet d'obturateur issus du code Uiverse fourni, styles isolés dans un CSS Module et crédit/licence conservés.
4. Remplacé le CTA principal « Essayer gratuitement » du hero par le bouton « Prendre ma première photo »; il mène à l'inscription, étape obligatoire avant de créer un espace et d'ajouter une feuille. Le lien vers la démonstration est conservé.

### Vérifications et limites
- Preview vérifiée à 1280 × 840 et 390 × 844; aucun débordement horizontal sur mobile.
- Le lien CTA ouvre `/inscription`. Le parcours clavier atteint le lien et affiche son anneau de focus.
- ESLint ciblé sur les fichiers modifiés : réussi. `npm run lint` global signale encore une erreur préexistante dans `freebuff.open-next.config.ts` (`no-explicit-any`), hors du périmètre de cette modification.

### Décisions prises
- Le motif circulaire reste un lien de navigation, pas un `<button>` sans action, afin de conserver les comportements clavier/navigateur natifs.
- Le bouton explique visiblement la prochaine étape (« Un compte gratuit, puis votre première feuille »); l'aperçu et les autres sections de la landing restent inchangés.

### Prochaine étape
- Observer les clics sur ce CTA et poursuivre les améliorations UX de la landing ou du parcours C1–C4 selon les retours.
