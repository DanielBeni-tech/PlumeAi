# Plume AI — PRD

Product Requirements Document

Version 1.0 — 21 décembre 2026 — Statut : brouillon de référence pour le développement

## 1. Vision et contexte

Plume AI est une application web qui transforme des photos de feuilles manuscrites (listes de noms, tableaux simples) en données numériques propres, corrigeables et exportables, seul ou en équipe.

Le projet est né d'un besoin concret : un aîné avait dénombré les personnes présentes à son meeting, chacune ayant écrit son nom sur papier, et il fallait tout saisir à la main pour obtenir une version numérique. Cet aîné n'était qu'un exemple : l'application s'adresse à tout le monde.

## 2. Problème

Recopier à la main des listes manuscrites (présences, inscriptions, contacts, notes) est lent, fastidieux et source d'erreurs. Les outils existants lisent mal l'écriture manuscrite et ne gèrent pas le travail collaboratif autour d'une même réunion.

## 3. Utilisateurs cibles

- Organisateurs de réunions, d'événements, de cérémonies et de formations.

- Églises, associations, écoles, clubs et petites entreprises.

- Toute personne qui collecte des noms ou des données sur papier et veut les récupérer en numérique.

Hypothèse d'usage : les personnes qui remplissent les feuilles écrivent en lettres majuscules.

## 4. Objectifs et non-objectifs de la V1

### Objectifs

- Convertir une photo de feuille en liste ou tableau en moins de 30 secondes.

- Permettre de corriger facilement les erreurs de lecture avant validation.

- Exporter en Excel/CSV (tableau) ou en Word/PDF (pages libres), selon le choix de l'utilisateur.

- Conserver un historique des espaces et des feuilles.

- Permettre à plusieurs personnes de contribuer à un même espace.

- Respecter la vie privée : les photos sont supprimées après validation.

### Non-objectifs

- Lecture de l'écriture cursive libre, de langues non latines ou de documents complexes.

- Application mobile native, mode hors ligne, vidéo, paiement en ligne.

## 5. Concepts clés

| **Concept** | **Définition** |
| --- | --- |
| **Espace** | **Un carnet de travail, par exemple une réunion ou un événement. Il contient plusieurs feuilles et des membres (inspiré de NotebookLM).** |
| **Feuille** | **Une photo, le contenu extrait par l'IA et son statut : à corriger ou validée. Une feuille par photo.** |
| **Ligne** | **Un élément extrait d'une feuille (un nom, ou une ligne de tableau), avec un indice de confiance.** |
| **Membre** | **Un utilisateur ayant un compte et un rôle dans un espace : propriétaire ou contributeur.** |

## 6. Fonctionnalités de la V1

| **#** | **Fonction** | **Détails** |
| --- | --- | --- |
| **F1** | **Compte** | **Inscription et connexion par email et mot de passe ou par Google. Réinitialisation du mot de passe.** |
| **F2** | **Espaces** | **Créer, renommer et supprimer un espace. Choix du mode de sortie préféré : tableau ou pages libres.** |
| **F3** | **Capture** | **Prendre une photo avec le téléphone ou importer une image. Guide de cadrage et contrôle de qualité (flou, luminosité, feuille coupée).** |
| **F4** | **Extraction IA** | **Lecture des noms et des tableaux simples par une IA multimodale. Caractères conservés tels qu'écrits (accents, tirets, noms camerounais). Indice de confiance par ligne.** |
| **F5** | **Correction** | **Écran avec la photo à côté du texte extrait. Les lignes douteuses sont surlignées. Ajouter, modifier, supprimer, réordonner les lignes.** |
| **F6** | **Validation** | **La feuille validée est figée côté contenu, la photo est supprimée automatiquement.** |
| **F7** | **Export** | **Excel/CSV si l'utilisateur choisit tableau, Word/PDF s'il choisit pages libres. Un seul fichier pour tout l'espace ou plusieurs fichiers, au choix.** |
| **F8** | **Historique** | **Liste des espaces et des feuilles passés, avec recherche simple par nom d'espace, titre de feuille ou nom extrait.** |
| **F9** | **Partage** | **Le propriétaire invite des utilisateurs ayant un compte (par email). Deux rôles : propriétaire et contributeur.** |
| **F10** | **Données personnelles** | **Suppression d'une feuille, d'un espace ou du compte, avec suppression définitive des données associées.** |
| **F11** | **Quotas** | **Nombre de feuilles gratuites par mois et compteur visible dans l'application.** |
| **F12** | **Retour d'erreur** | **Message clair si la photo est illisible, avec conseils pour la reprendre.** |

## 7. Rôles et permissions

Décision : pas de rôle « lecteur » en V1. Le propriétaire exporte les données, et le contributeur peut exporter lui aussi. Un contributeur voit les contributions des autres membres.

| **Action** | **Propriétaire** | **Contributeur** |
| --- | --- | --- |
| **Ajouter une feuille (photo)** | **Oui** | **Oui** |
| **Voir toutes les feuilles et lignes de l'espace** | **Oui** | **Oui** |
| **Corriger et valider ses propres feuilles** | **Oui** | **Oui** |
| **Corriger ou valider les feuilles des autres** | **Oui** | **Non** |
| **Supprimer ses propres feuilles** | **Oui** | **Oui** |
| **Supprimer les feuilles des autres** | **Oui** | **Non** |
| **Exporter l'espace ou des feuilles** | **Oui** | **Oui** |
| **Inviter ou retirer des membres** | **Oui** | **Non** |
| **Renommer ou supprimer l'espace** | **Oui** | **Non** |
| **Quitter l'espace** | **Non (il doit supprimer l'espace)** | **Oui** |

## 8. Parcours principaux

### Convertir une feuille

1. L'utilisateur crée ou ouvre un espace.

1. Il prend une photo de la feuille (ou importe une image).

1. L'application contrôle la qualité et envoie la photo au traitement.

1. L'IA renvoie les lignes avec un indice de confiance (moins de 30 secondes).

1. L'utilisateur corrige sur l'écran photo/texte, puis valide.

1. La photo est supprimée. Les données restent dans l'espace.

1. Il exporte en fichier au format de son choix.

### Travailler à plusieurs

1. Le propriétaire invite une personne par email (elle doit avoir un compte).

1. L'invité accepte l'invitation depuis son compte.

1. Chaque contributeur ajoute ses feuilles et voit celles des autres.

1. N'importe quel membre peut exporter.

## 9. Exigences non fonctionnelles

| **Domaine** | **Exigence** |
| --- | --- |
| **Performance** | **Résultat d'extraction en moins de 30 secondes par feuille dans des conditions normales de connexion.** |
| **Sécurité** | **Chiffrement en transit et au repos, accès cloisonné par espace, protection contre l'injection de formules dans les exports, limitation de débit.** |
| **Vie privée** | **Photos supprimées après validation, suppression définitive sur demande, aucune réutilisation des données pour l'entraînement.** |
| **Compatibilité** | **Navigateurs récents sur téléphone et ordinateur, interface responsive, connexion internet requise.** |
| **Accessibilité** | **Contrastes suffisants, zones tactiles confortables, textes lisibles sur petit écran.** |
| **Langues** | **Interface en français et en anglais ; données conservées telles qu'écrites.** |
| **Fiabilité** | **Reprise possible si l'extraction échoue, sans perte de la feuille ni consommation de quota.** |

## 10. Hors périmètre de la V1

- Écriture cursive libre et notes longues.

- Langues non latines.

- Application mobile native et mode hors ligne.

- Paiement en ligne (prévu après la V1 en Mobile Money).

- Entrée vidéo.

- Rôle lecteur et liens de partage publics.

- Transfert de propriété d'un espace.

## 11. Indicateurs de succès

- Taux de lignes correctes sans correction.

- Temps moyen entre la photo et l'export.

- Nombre d'espaces actifs par semaine.

- Part des feuilles validées par rapport aux feuilles importées.

- Taux d'export par espace.

- Coût moyen de traitement par feuille.

## 12. Modèle économique

Gratuit au début avec un quota mensuel de feuilles. Ensuite, packs de feuilles ou abonnement payés en Mobile Money (MTN MoMo, Orange Money). Idée de découpage : export simple gratuit ; plus de feuilles, exports Word/PDF mis en forme et historique long en offre payante. À arrêter après la V1, mais l'architecture prévoit dès maintenant un système de quotas.

Hypothèse à confirmer : le quota est décompté sur le compte de la personne qui ajoute la feuille.

## 13. Risques et réponses

| **Risque** | **Réponse prévue** |
| --- | --- |
| **Écriture illisible ou serrée** | **Écran de correction central, surlignage des lignes douteuses, conseils d'écriture en majuscules.** |
| **Photo de mauvaise qualité** | **Guide de cadrage, contrôle de qualité avant envoi, possibilité de reprendre la photo.** |
| **Coût par photo** | **Quotas, compression des images avant envoi, choix du modèle IA après comparaison sur de vraies feuilles.** |
| **Données personnelles** | **Suppression des photos après validation, chiffrement, droit de suppression, accès cloisonné.** |
| **Promesse de précision trop forte** | **Message honnête : lecture assistée à vérifier, pas de garantie à 100 %.** |
| **Nom de marque déjà utilisé** | **Plume AI est le nom retenu ; vérifier domaine et marques avant le lancement public.** |

## 14. Journal des décisions

- Nom de l'application : Plume AI.

- Moteur de lecture V1 : IA multimodale via API.

- Entrée : photos uniquement, une feuille par photo.

- Comptes utilisateurs obligatoires, invitation réservée aux personnes ayant un compte.

- Sortie : tableau Excel/CSV ou pages libres Word/PDF selon le choix de l'utilisateur ; un ou plusieurs fichiers.

- Rôles : propriétaire et contributeur. Pas de lecteur. Le contributeur voit les contributions des autres et peut exporter.

- Photos supprimées après validation de la feuille.

- Plateformes : téléphone et ordinateur, avec connexion internet.

- Modèle économique : gratuit au début, quotas prévus.

## 15. Points encore ouverts

- Validation de l'Appflow et du design UI/UX (documents séparés).

- Décompte du quota : compte du contributeur ou du propriétaire.

- Limites exactes du quota gratuit et tarifs après la V1.

- Vérification de la disponibilité du nom de domaine et des comptes sociaux.
