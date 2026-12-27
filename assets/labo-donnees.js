var BASE="PRAGMA foreign_keys=ON;\nCREATE TABLE auteur(id_auteur INTEGER PRIMARY KEY AUTOINCREMENT,nom VARCHAR(100) NOT NULL,prenom VARCHAR(100) NOT NULL,nationalite VARCHAR(50) DEFAULT 'Suisse');\nCREATE TABLE livre(isbn CHAR(13) PRIMARY KEY NOT NULL,titre VARCHAR(255) NOT NULL,annee_pub INT NOT NULL CHECK(annee_pub BETWEEN 1450 AND 2100),genre TEXT NOT NULL CHECK(genre IN('Roman','Théâtre','Récit','Jeunesse','Recueil')));\nCREATE TABLE emprunteur(id_emprunteur INTEGER PRIMARY KEY AUTOINCREMENT,nom VARCHAR(100) NOT NULL,prenom VARCHAR(100) NOT NULL,email VARCHAR(255) NOT NULL UNIQUE,actif BOOLEAN NOT NULL DEFAULT 1);\nCREATE TABLE ecrire(id_auteur INT NOT NULL REFERENCES auteur(id_auteur) ON DELETE CASCADE,isbn CHAR(13) NOT NULL REFERENCES livre(isbn) ON DELETE CASCADE,PRIMARY KEY(id_auteur,isbn));\nCREATE TABLE emprunt(id_emprunt INTEGER PRIMARY KEY AUTOINCREMENT,isbn CHAR(13) NOT NULL REFERENCES livre(isbn) ON DELETE RESTRICT,id_emprunteur INT NOT NULL REFERENCES emprunteur(id_emprunteur) ON DELETE RESTRICT,date_emprunt DATE NOT NULL,date_retour DATE,CHECK(date_retour IS NULL OR date_retour>=date_emprunt));\nINSERT INTO auteur (id_auteur, nom, prenom, nationalite) VALUES\n  (1, 'Ramuz', 'Charles Ferdinand', 'Suisse'),\n  (2, 'Frisch', 'Max', 'Suisse'),\n  (3, 'Dürrenmatt', 'Friedrich', 'Suisse'),\n  (4, 'Bouvier', 'Nicolas', 'Suisse'),\n  (5, 'Kristof', 'Agota', 'Hongroise'),\n  (6, 'Spyri', 'Johanna', 'Suisse'),\n  (7, 'Maillart', 'Ella', 'Suisse');\n\nINSERT INTO livre (isbn, titre, annee_pub, genre) VALUES\n  ('9780000000101', 'Derborence', 1934, 'Roman'),\n  ('9780000000102', 'La Grande Peur dans la montagne', 1926, 'Roman'),\n  ('9780000000103', 'Homo faber', 1957, 'Roman'),\n  ('9780000000104', 'Stiller', 1954, 'Roman'),\n  ('9780000000105', 'La Visite de la vieille dame', 1956, 'Théâtre'),\n  ('9780000000106', 'La Promesse', 1958, 'Roman'),\n  ('9780000000107', 'L''Usage du monde', 1963, 'Récit'),\n  ('9780000000108', 'Le Poisson-scorpion', 1982, 'Récit'),\n  ('9780000000109', 'Le Grand Cahier', 1986, 'Roman'),\n  ('9780000000110', 'Heidi', 1880, 'Jeunesse'),\n  ('9780000000111', 'Anthologie romande', 1990, 'Recueil');\n\nINSERT INTO emprunteur (id_emprunteur, nom, prenom, email, actif) VALUES\n  (1, 'Rochat', 'Lina', 'l.rochat@example.ch', 1),\n  (2, 'Meier', 'Jonas', 'j.meier@example.ch', 1),\n  (3, 'Favre', 'Amina', 'a.favre@example.ch', 1),\n  (4, 'Da Silva', 'Hugo', 'h.dasilva@example.ch', 1),\n  (5, 'Monnier', 'Paul', 'p.monnier@example.ch', 0),\n  (6, 'Keller', 'Sofia', 's.keller@example.ch', 1);\n\nINSERT INTO ecrire (id_auteur, isbn) VALUES\n  (1, '9780000000101'),\n  (1, '9780000000102'),\n  (1, '9780000000111'),\n  (2, '9780000000103'),\n  (2, '9780000000104'),\n  (3, '9780000000105'),\n  (3, '9780000000106'),\n  (4, '9780000000107'),\n  (4, '9780000000108'),\n  (4, '9780000000111'),\n  (5, '9780000000109'),\n  (6, '9780000000110');\n\nINSERT INTO emprunt (id_emprunt, isbn, id_emprunteur, date_emprunt, date_retour) VALUES\n  (1, '9780000000101', 1, '2027-01-11', '2027-01-25'),\n  (2, '9780000000107', 2, '2027-01-12', '2027-02-10'),\n  (3, '9780000000110', 3, '2027-01-18', '2027-01-30'),\n  (4, '9780000000111', 1, '2027-02-01', '2027-02-20'),\n  (5, '9780000000105', 4, '2027-02-03', '2027-02-17'),\n  (6, '9780000000101', 2, '2027-02-15', '2027-03-01'),\n  (7, '9780000000107', 3, '2027-02-16', '2027-03-05'),\n  (8, '9780000000103', 5, '2027-02-01', '2027-02-12'),\n  (9, '9780000000103', 2, '2027-02-22', NULL),\n  (10, '9780000000109', 1, '2027-03-02', NULL),\n  (11, '9780000000106', 4, '2027-03-08', '2027-03-22'),\n  (12, '9780000000101', 3, '2027-03-18', NULL);";
var DEFIS=[
 {
  "n": "Lire",
  "t": "Affiche le titre et l'année de tous les livres, du plus ancien au plus récent.",
  "c": "P3",
  "h": "ORDER BY trie du plus petit au plus grand par défaut.",
  "o": 1,
  "e": "256jih5viv4",
  "k": 2,
  "l": 11
 },
 {
  "n": "Lire",
  "t": "Affiche le titre des romans publiés après 1950.",
  "c": "P3",
  "h": "Deux conditions à la fois : AND.",
  "o": 0,
  "e": "2aj1r0xbgj4",
  "k": 1,
  "l": 4
 },
 {
  "n": "Lire",
  "t": "Affiche le nom et le prénom des emprunteurs dont le nom commence par M.",
  "c": "P3",
  "h": "LIKE avec le caractère %.",
  "o": 0,
  "e": "21tg0d919lm",
  "k": 2,
  "l": 2
 },
 {
  "n": "Lire",
  "t": "Affiche le titre et l'année des livres publiés entre 1930 et 1960, bornes comprises.",
  "c": "P3",
  "h": "BETWEEN inclut les deux bornes.",
  "o": 0,
  "e": "18ufwoi6742",
  "k": 2,
  "l": 5
 },
 {
  "n": "Lire",
  "t": "Affiche le numéro et la date des emprunts qui ne sont pas encore rendus.",
  "c": "P3",
  "h": "Une valeur absente se teste avec IS NULL.",
  "o": 0,
  "e": "107mgurpzed",
  "k": 2,
  "l": 3
 },
 {
  "n": "Relier",
  "t": "Affiche le titre de chaque livre et le nom de chacun de ses auteurs.",
  "c": "P2",
  "h": "Il faut passer par la table ecrire : deux jointures.",
  "o": 0,
  "e": "ast1haiomh",
  "k": 2,
  "l": 12
 },
 {
  "n": "Relier",
  "t": "Affiche le nom de l'emprunteur, le titre et la date des prêts en cours, du plus ancien au plus récent.",
  "c": "P2",
  "h": "Pars de la table emprunt : elle contient les deux clés étrangères.",
  "o": 1,
  "e": "2b3ylunehg9",
  "k": 3,
  "l": 3
 },
 {
  "n": "Relier",
  "t": "Affiche le nom des auteurs qui n'ont aucun livre au catalogue.",
  "c": "P2",
  "h": "LEFT JOIN garde les auteurs sans correspondance.",
  "o": 0,
  "e": "1ujgyig7qko",
  "k": 1,
  "l": 1
 },
 {
  "n": "Relier",
  "t": "Affiche le titre des livres jamais empruntés.",
  "c": "P2",
  "h": "LEFT JOIN et IS NULL, ou NOT EXISTS.",
  "o": 0,
  "e": "gg1vggzjvl",
  "k": 1,
  "l": 3
 },
 {
  "n": "Résumer",
  "t": "Affiche chaque genre et son nombre de livres.",
  "c": "P3",
  "h": "Une ligne par genre : GROUP BY.",
  "o": 0,
  "e": "25s2yribx23",
  "k": 2,
  "l": 5
 },
 {
  "n": "Résumer",
  "t": "Affiche le nom de chaque emprunteur et son nombre d'emprunts, y compris ceux qui en ont zéro.",
  "c": "P2",
  "h": "Compte une colonne de la table emprunt, pas COUNT(*).",
  "o": 0,
  "e": "1dygc8nbpgx",
  "k": 2,
  "l": 6
 },
 {
  "n": "Résumer",
  "t": "Affiche les genres empruntés au moins 2 fois, avec le nombre d'emprunts.",
  "c": "M3",
  "h": "HAVING filtre après le regroupement.",
  "o": 0,
  "e": "ll0attg3zd",
  "k": 2,
  "l": 2
 },
 {
  "n": "Résumer",
  "t": "Affiche la durée moyenne, en jours, des emprunts déjà rendus, arrondie à une décimale.",
  "c": "M3",
  "h": "DATEDIFF(fin, début), puis AVG, puis ROUND(valeur, 1).",
  "o": 0,
  "e": "16wuvilz410",
  "k": 1,
  "l": 1
 },
 {
  "n": "Approfondir",
  "t": "Affiche le nom des emprunteurs qui ont fait plus d'emprunts que Da Silva.",
  "c": "P3",
  "h": "Écris d'abord la requête qui compte les emprunts de Da Silva : c'est ta sous-requête.",
  "o": 0,
  "e": "1hml21yy7fw",
  "k": 1,
  "l": 3
 },
 {
  "n": "Approfondir",
  "t": "Affiche le titre de chaque livre et une période : « Ancien » avant 1950, « Récent » à partir de 1950.",
  "c": "P3",
  "h": "CASE WHEN … THEN … ELSE … END.",
  "o": 0,
  "e": "1jy0goxeb5e",
  "k": 2,
  "l": 11
 },
 {
  "n": "Modifier",
  "t": "Ajoute l'emprunteuse Nadia Blanc, adresse n.blanc@example.ch.",
  "c": "M2",
  "h": "L'identifiant et la colonne actif se remplissent seuls.",
  "o": 0,
  "v": "SELECT nom, prenom, email, actif FROM emprunteur",
  "e": "1m05287f8u0",
  "k": 4,
  "l": 7
 },
 {
  "n": "Modifier",
  "t": "Enregistre le retour du prêt n° 9 à la date du 31 mars 2027.",
  "c": "M2",
  "h": "UPDATE … SET … WHERE. Date au format AAAA-MM-JJ.",
  "o": 0,
  "v": "SELECT id_emprunt, date_retour FROM emprunt",
  "e": "46k6rocvv6",
  "k": 2,
  "l": 12
 },
 {
  "n": "Modifier",
  "t": "Supprime du catalogue le livre « Stiller », sans toucher aux autres.",
  "c": "M2",
  "h": "Vérifie d'abord avec un SELECT et le même WHERE.",
  "o": 0,
  "v": "SELECT isbn FROM livre",
  "e": "ajxsufdgkz",
  "k": 1,
  "l": 10
 }
];
