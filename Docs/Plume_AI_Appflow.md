# Plume AI — Appflow

Écrans, parcours et états de l'application

Version 1.0 — 21 décembre 2026 — Statut : brouillon de référence pour le développement

## 1. Objectif

L'Appflow décrit tous les écrans de Plume AI, la manière dont l'utilisateur passe de l'un à l'autre, et ce que l'application affiche dans chaque situation (chargement, vide, erreur, droits insuffisants). Il sert de base au design UI/UX et au découpage du code front-end.

## 2. Carte de navigation

`Bienvenue`

`  |-- Inscription ------.`

`  |-- Connexion --------+--> ACCUEIL (mes espaces)`

`  '-- Mot de passe oublié       |-- Nouvel espace`

`                                |-- Espace`

`                                |     |-- Onglet Feuilles`

`                                |     |     |-- Ajouter une feuille`

`                                |     |     |     (Capture > Contrôle > Traitement`

`                                |     |     |      > Correction > Validation)`

`                                |     |     '-- Ouvrir une feuille`

`                                |     |-- Onglet Membres (inviter, retirer, quitter)`

`                                |     |-- Exporter (format > fichier)`

`                                |     '-- Réglages de l'espace`

`                                |-- Historique et recherche`

`                                |-- Mes invitations`

`                                '-- Profil (quota, langue, compte)`

Navigation : sur téléphone, barre en bas avec 4 entrées (Espaces, Ajouter, Historique, Profil) ; sur ordinateur, menu latéral avec les mêmes entrées.

## 3. Liste des écrans

### Accès au compte

| **ID** | **Écran** | **Contenu et actions** |
| --- | --- | --- |
| **A1** | **Bienvenue** | **Présentation en une phrase, boutons « Créer un compte » et « Se connecter ».** |
| **A2** | **Inscription** | **Nom, email, mot de passe, ou continuer avec Google. Message de confirmation d'email.** |
| **A3** | **Connexion** | **Email et mot de passe, ou Google. Lien « Mot de passe oublié ».** |
| **A4** | **Mot de passe oublié** | **Saisie de l'email, confirmation d'envoi du lien, écran de nouveau mot de passe.** |

### Espaces

| **ID** | **Écran** | **Contenu et actions** |
| --- | --- | --- |
| **H1** | **Accueil** | **Liste des espaces (nom, nombre de feuilles, dernière activité). Bandeau d'invitations en attente. Compteur de quota. Bouton « Nouvel espace ».** |
| **H2** | **Nouvel espace** | **Nom, description facultative, mode de sortie préféré : tableau (Excel/CSV) ou pages libres (Word/PDF).** |
| **S1** | **Espace — Feuilles** | **Liste des feuilles avec statut (en traitement, à corriger, validée, échec), auteur, date. Bouton « Ajouter une feuille ». Bouton « Exporter ».** |
| **S2** | **Espace — Membres** | **Liste des membres et rôles. Propriétaire : champ d'invitation par email, retrait d'un membre, invitations en attente. Contributeur : bouton « Quitter l'espace ».** |
| **S3** | **Réglages de l'espace** | **Renommer, changer le mode de sortie, supprimer l'espace (propriétaire uniquement, avec confirmation).** |
| **H3** | **Historique et recherche** | **Tous mes espaces et feuilles, tri par date, recherche par espace, titre de feuille ou nom extrait.** |
| **I1** | **Mes invitations** | **Invitations reçues avec nom de l'espace et de l'invitant, boutons Accepter et Refuser.** |

### Feuilles

| **ID** | **Écran** | **Contenu et actions** |
| --- | --- | --- |
| **C1** | **Capture** | **Caméra ou import d'une image. Rappel : « Écrivez en majuscules, une personne par ligne ». Cadre de guidage.** |
| **C2** | **Contrôle de qualité** | **Aperçu de la photo avec alertes (flou, trop sombre, feuille coupée). Boutons « Reprendre » et « Utiliser cette photo ».** |
| **C3** | **Traitement** | **Barre de progression et message d'attente. Possibilité de quitter l'écran : le traitement continue et la feuille apparaît dans l'espace.** |
| **C4** | **Correction** | **Photo (zoomable) et liste des lignes. Lignes douteuses surlignées. Modifier, ajouter, supprimer, réordonner. Titre de la feuille. Bouton « Valider ».** |
| **C5** | **Confirmation de validation** | **Rappel que la photo sera supprimée et que le contenu reste modifiable selon les droits. Boutons « Valider » et « Continuer à corriger ».** |
| **C6** | **Échec de lecture** | **Message clair et conseils. Boutons « Reprendre la photo », « Réessayer » et « Supprimer la feuille ».** |
| **C7** | **Feuille validée** | **Lecture du contenu final, sans photo. Modifier (selon droits), supprimer, exporter cette feuille.** |

### Export, profil et compte

| **ID** | **Écran** | **Contenu et actions** |
| --- | --- | --- |
| **E1** | **Choix de l'export** | **Feuilles concernées (toutes ou sélection), format proposé selon le mode (Excel/CSV ou Word/PDF), un seul fichier ou plusieurs.** |
| **E2** | **Préparation** | **Indicateur de génération du fichier.** |
| **E3** | **Téléchargement** | **Bouton de téléchargement, rappel que le lien est temporaire, bouton « Exporter autre chose ».** |
| **P1** | **Profil** | **Nom, email, langue, mode de sortie par défaut, quota du mois.** |
| **P2** | **Quota** | **Feuilles utilisées et restantes, date de remise à zéro, message sur les offres futures.** |
| **P3** | **Suppression du compte** | **Explication des conséquences, confirmation par mot de passe.** |

## 4. Parcours détaillés

### Parcours 1 : première utilisation

1. Bienvenue (A1), puis inscription (A2) ou connexion (A3).

1. Confirmation de l'email.

1. Accueil vide : message « Créez votre premier espace » et bouton unique.

1. Nouvel espace (H2).

1. Espace vide (S1) : invitation à ajouter la première feuille, avec un court mode d'emploi en 3 étapes.

### Parcours 2 : convertir une feuille

1. Depuis l'espace, « Ajouter une feuille » (C1).

1. Prise de photo ou import, puis contrôle de qualité (C2).

1. Si la qualité est mauvaise : « Reprendre » ramène à C1. Sinon « Utiliser cette photo » lance le traitement (C3).

1. Succès : écran de correction (C4). Échec : écran d'échec (C6).

1. Correction des lignes surlignées, ajout ou suppression de lignes.

1. « Valider » ouvre la confirmation (C5), puis la feuille devient validée (C7) et la photo est supprimée.

1. Retour à l'espace (S1) avec la feuille au statut « validée ».

### Parcours 3 : exporter

1. Depuis l'espace, « Exporter » (E1).

1. Choix des feuilles, du format et de un ou plusieurs fichiers.

1. Préparation (E2), puis téléchargement (E3).

1. Si certaines feuilles ne sont pas validées : avertissement avec choix d'inclure ou d'exclure ces feuilles.

### Parcours 4 : inviter et rejoindre

1. Le propriétaire ouvre l'onglet Membres (S2) et saisit un email.

1. Si l'email correspond à un compte : une invitation apparaît dans « Mes invitations » de la personne.

1. Si aucun compte n'existe avec cet email : le propriétaire voit « Cette personne doit d'abord créer un compte avec cet email ». L'invitation reste en attente et s'affichera à la création du compte.

1. L'invité accepte (I1) et l'espace apparaît dans son Accueil avec le rôle contributeur.

1. Le propriétaire peut révoquer l'invitation ou retirer le membre à tout moment.

### Parcours 5 : retrouver une donnée

1. Historique (H3), champ de recherche.

1. Résultats groupés par espace et par feuille.

1. Ouverture directe de la feuille concernée (C4 si à corriger, C7 si validée).

## 5. États de chaque écran

| **Situation** | **Comportement attendu** |
| --- | --- |
| **Chargement** | **Squelettes d'écran (pas de page blanche), progression visible pour le traitement et l'export.** |
| **Vide** | **Message d'aide et bouton d'action principal (créer un espace, ajouter une feuille, inviter).** |
| **Hors connexion** | **Bandeau « Connexion requise ». Les actions d'envoi sont désactivées et reprennent au retour du réseau.** |
| **Erreur réseau ou serveur** | **Message simple, bouton « Réessayer », aucune perte des corrections en cours.** |
| **Quota atteint** | **Écran P2 avec explication. Les feuilles déjà traitées restent consultables et exportables.** |
| **Droits insuffisants** | **Les actions interdites sont masquées ou désactivées avec une explication courte.** |
| **Session expirée** | **Retour à la connexion puis retour à l'écran précédent.** |
| **Fermeture pendant une correction** | **Sauvegarde automatique des modifications et reprise au même endroit.** |

## 6. Différences selon le rôle

| **Écran ou action** | **Propriétaire** | **Contributeur** |
| --- | --- | --- |
| **Voir toutes les feuilles de l'espace** | **Oui** | **Oui** |
| **Corriger et valider ses feuilles** | **Oui** | **Oui** |
| **Corriger les feuilles des autres** | **Oui** | **Lecture seule** |
| **Onglet Membres : inviter et retirer** | **Oui** | **Liste uniquement et « Quitter »** |
| **Réglages de l'espace** | **Oui** | **Non visible** |
| **Exporter** | **Oui** | **Oui** |

## 7. Règles de navigation

- Le bouton « Retour » du téléphone ou du navigateur ramène toujours à l'écran précédent logique, sans perdre le travail en cours.

- Tout écran de correction est accessible par un lien direct, avec contrôle des droits à l'ouverture.

- Les actions destructives (supprimer une feuille, un espace, retirer un membre, supprimer le compte) demandent toujours une confirmation.

- Le bouton principal de chaque écran est unique et visible sans défilement sur téléphone.

- Après validation ou export, l'utilisateur voit une confirmation et une action suivante claire.

## 8. Messages clés à rédiger

| **Moment** | **Message** |
| --- | --- |
| **Conseil de capture** | **Écrivez en majuscules, une personne par ligne. Photographiez la feuille bien à plat et en pleine lumière.** |
| **Photo trop floue** | **La photo est floue. Reprenez-la en tenant le téléphone stable.** |
| **Lecture partielle** | **Certaines lignes sont à vérifier. Elles sont surlignées.** |
| **Avant validation** | **La photo sera supprimée. Vous pourrez encore modifier le texte.** |
| **Échec de lecture** | **Nous n'avons pas pu lire cette feuille. Votre quota n'a pas été utilisé.** |
| **Quota atteint** | **Vous avez utilisé toutes vos feuilles gratuites ce mois-ci.** |
