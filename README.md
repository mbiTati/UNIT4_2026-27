# Unit 4 · Database Design & Development

Site de cours de l'Unité 4 (Pearson BTEC HND Computing, A/618/7400), École Schulz Genève, cohorte BI1, 2026-2027.

- `index.html` : accueil
- `Parcours_LO1.html` à `Parcours_LO4.html` : le plan de chaque LO
- `Point_1_1.html` à `Point_4_3.html` : un cours par point du référentiel (1.5 a quatre pages, 2.3 en a deux, 2.9 en a trois)
- `Immersion_LO1.html` : premier épisode de SportConnect
- `Du_Besoin_A_La_Base.html` : l'exercice suivi, du besoin à CREATE DATABASE
- `Outil_De_Dessin.html`, `modeles/` : draw.io et trois modèles
- `LO1_…` à `LO4_…` : leçons, exercices et ateliers. Les anciennes leçons renvoient vers les points
- `Essential_Content_Couverture.html` : les 28 points du référentiel et la leçon qui couvre chacun
- `app_gescom/` et `app_gescom.zip` : application PHP de l'application guidée
- `bibliotheque_mysql.sql`, `grande_bibliotheque_mysql.sql`, `gescom_mysql.sql` : bases d'exercice (MySQL 8 ou MariaDB)
- `tests/` : campagne de tests de la grande bibliothèque (quatre scripts à lancer dans l'ordre)
- `modele_dossier_de_tests.docx` : modèle à remplir pour LO3
- `modele_documentation_technique.docx`, `modele_guide_utilisateur.docx` : modèles à remplir pour LO4
- `nouveaux_livres.csv` : fichier avec erreurs volontaires, pour l'import contrôlé
- `sportconnect_dossier_eleve.docx`, `sportconnect_inscriptions.csv` : cas pratique SportConnect
- `assets/quiz-questions.js` : questions du quiz
- `Jeux.html`, `Jeu_…` : 34 jeux, rangés par point du référentiel (scripts dans `assets/jeux/`)
- `LO2_Labo_Anime.html` : labo SQL animé, 30 exercices (scripts dans `assets/labo-anime/`)
- `assets/` : scripts du labo SQL et des ateliers

## Ajouter une page

1. Déposer le fichier HTML à la racine du dépôt.
2. Dans `index.html`, copier un bloc du tableau `ROUTES` et changer `title`, `desc`, `href` et `tag`.
3. Vérifier que `href` est exactement le nom du fichier : majuscules comprises, et un seul `.html`.

## Changer l'adresse de réception des réponses

L'adresse se trouve dans chaque page, à la ligne `var DEST = "…"`.

Le labo utilise [sql.js](https://github.com/sql-js/sql.js) (licence MIT, voir `assets/LICENSE-sqljs.txt`).
