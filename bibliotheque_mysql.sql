-- Unit 4 · Database Design & Development · École Schulz Genève
-- Base d'exemple du cours : une bibliothèque. MySQL 8.0.16 ou plus récent.
-- ATTENTION : ce script efface puis recrée la base « bibliotheque ».
-- Les ISBN et les emprunteurs sont fictifs.

DROP DATABASE IF EXISTS bibliotheque;
CREATE DATABASE bibliotheque
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE bibliotheque;

-- Niveau 1 : tables parentes, sans clé étrangère
CREATE TABLE auteur (
  id_auteur   INT          AUTO_INCREMENT,
  nom         VARCHAR(100) NOT NULL,
  prenom      VARCHAR(100) NOT NULL,
  nationalite VARCHAR(50)  DEFAULT 'Suisse',
  PRIMARY KEY (id_auteur)
) ENGINE=InnoDB;

CREATE TABLE livre (
  isbn      CHAR(13)     NOT NULL,
  titre     VARCHAR(255) NOT NULL,
  annee_pub INT          NOT NULL,
  genre     ENUM('Roman','Théâtre','Récit','Jeunesse','Recueil') NOT NULL,
  PRIMARY KEY (isbn),
  CONSTRAINT ck_annee CHECK (annee_pub BETWEEN 1450 AND 2100)
) ENGINE=InnoDB;

CREATE TABLE emprunteur (
  id_emprunteur INT          AUTO_INCREMENT,
  nom           VARCHAR(100) NOT NULL,
  prenom        VARCHAR(100) NOT NULL,
  email         VARCHAR(255) NOT NULL UNIQUE,
  actif         BOOLEAN      NOT NULL DEFAULT TRUE,
  PRIMARY KEY (id_emprunteur)
) ENGINE=InnoDB;

-- Niveau 2 : tables enfants, avec clés étrangères
CREATE TABLE ecrire (
  id_auteur INT      NOT NULL,
  isbn      CHAR(13) NOT NULL,
  PRIMARY KEY (id_auteur, isbn),
  FOREIGN KEY (id_auteur) REFERENCES auteur(id_auteur) ON DELETE CASCADE,
  FOREIGN KEY (isbn)      REFERENCES livre(isbn)       ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE emprunt (
  id_emprunt    INT      AUTO_INCREMENT,
  isbn          CHAR(13) NOT NULL,
  id_emprunteur INT      NOT NULL,
  date_emprunt  DATE     NOT NULL,
  date_retour   DATE     NULL,
  PRIMARY KEY (id_emprunt),
  FOREIGN KEY (isbn)          REFERENCES livre(isbn)               ON DELETE RESTRICT,
  FOREIGN KEY (id_emprunteur) REFERENCES emprunteur(id_emprunteur) ON DELETE RESTRICT,
  CONSTRAINT ck_retour CHECK (date_retour IS NULL OR date_retour >= date_emprunt)
) ENGINE=InnoDB;

-- Index sur une colonne souvent filtrée
CREATE INDEX idx_emprunt_date ON emprunt(date_emprunt);

-- Données : les parents d'abord, les enfants ensuite
INSERT INTO auteur (id_auteur, nom, prenom, nationalite) VALUES
  (1, 'Ramuz', 'Charles Ferdinand', 'Suisse'),
  (2, 'Frisch', 'Max', 'Suisse'),
  (3, 'Dürrenmatt', 'Friedrich', 'Suisse'),
  (4, 'Bouvier', 'Nicolas', 'Suisse'),
  (5, 'Kristof', 'Agota', 'Hongroise'),
  (6, 'Spyri', 'Johanna', 'Suisse'),
  (7, 'Maillart', 'Ella', 'Suisse');

INSERT INTO livre (isbn, titre, annee_pub, genre) VALUES
  ('9780000000101', 'Derborence', 1934, 'Roman'),
  ('9780000000102', 'La Grande Peur dans la montagne', 1926, 'Roman'),
  ('9780000000103', 'Homo faber', 1957, 'Roman'),
  ('9780000000104', 'Stiller', 1954, 'Roman'),
  ('9780000000105', 'La Visite de la vieille dame', 1956, 'Théâtre'),
  ('9780000000106', 'La Promesse', 1958, 'Roman'),
  ('9780000000107', 'L''Usage du monde', 1963, 'Récit'),
  ('9780000000108', 'Le Poisson-scorpion', 1982, 'Récit'),
  ('9780000000109', 'Le Grand Cahier', 1986, 'Roman'),
  ('9780000000110', 'Heidi', 1880, 'Jeunesse'),
  ('9780000000111', 'Anthologie romande', 1990, 'Recueil');

INSERT INTO emprunteur (id_emprunteur, nom, prenom, email, actif) VALUES
  (1, 'Rochat', 'Lina', 'l.rochat@example.ch', 1),
  (2, 'Meier', 'Jonas', 'j.meier@example.ch', 1),
  (3, 'Favre', 'Amina', 'a.favre@example.ch', 1),
  (4, 'Da Silva', 'Hugo', 'h.dasilva@example.ch', 1),
  (5, 'Monnier', 'Paul', 'p.monnier@example.ch', 0),
  (6, 'Keller', 'Sofia', 's.keller@example.ch', 1);

INSERT INTO ecrire (id_auteur, isbn) VALUES
  (1, '9780000000101'),
  (1, '9780000000102'),
  (1, '9780000000111'),
  (2, '9780000000103'),
  (2, '9780000000104'),
  (3, '9780000000105'),
  (3, '9780000000106'),
  (4, '9780000000107'),
  (4, '9780000000108'),
  (4, '9780000000111'),
  (5, '9780000000109'),
  (6, '9780000000110');

INSERT INTO emprunt (id_emprunt, isbn, id_emprunteur, date_emprunt, date_retour) VALUES
  (1, '9780000000101', 1, '2027-01-11', '2027-01-25'),
  (2, '9780000000107', 2, '2027-01-12', '2027-02-10'),
  (3, '9780000000110', 3, '2027-01-18', '2027-01-30'),
  (4, '9780000000111', 1, '2027-02-01', '2027-02-20'),
  (5, '9780000000105', 4, '2027-02-03', '2027-02-17'),
  (6, '9780000000101', 2, '2027-02-15', '2027-03-01'),
  (7, '9780000000107', 3, '2027-02-16', '2027-03-05'),
  (8, '9780000000103', 5, '2027-02-01', '2027-02-12'),
  (9, '9780000000103', 2, '2027-02-22', NULL),
  (10, '9780000000109', 1, '2027-03-02', NULL),
  (11, '9780000000106', 4, '2027-03-08', '2027-03-22'),
  (12, '9780000000101', 3, '2027-03-18', NULL);

-- Vue utilisée par les rapports
CREATE VIEW v_rapport_genre AS
SELECT l.genre,
       COUNT(p.id_emprunt)                                      AS nb_prets,
       SUM(CASE WHEN p.id_emprunt IS NOT NULL
                 AND p.date_retour IS NULL THEN 1 ELSE 0 END)   AS en_cours
FROM livre l
LEFT JOIN emprunt p ON p.isbn = l.isbn
GROUP BY l.genre;
