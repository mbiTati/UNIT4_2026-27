-- ==================================================================
-- Unité 4 · S18 · Le cinéma : la base du rituel SQL
-- Trois requêtes chaque matin, de S18 à S29.
-- Films, réalisateurs et spectateurs sont inventés.
-- Ce script efface puis recrée la base : tu peux le relancer sans risque.
-- ==================================================================
SET NAMES utf8mb4;

DROP DATABASE IF EXISTS cinema;
CREATE DATABASE cinema CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE cinema;

CREATE TABLE genre (
  id_genre INT AUTO_INCREMENT PRIMARY KEY,
  nom      VARCHAR(30) NOT NULL UNIQUE
) ENGINE=InnoDB;

CREATE TABLE realisateur (
  id_realisateur INT AUTO_INCREMENT PRIMARY KEY,
  nom            VARCHAR(50) NOT NULL,
  prenom         VARCHAR(50) NOT NULL,
  pays           VARCHAR(30) NOT NULL
) ENGINE=InnoDB;

CREATE TABLE film (
  id_film        INT AUTO_INCREMENT PRIMARY KEY,
  titre          VARCHAR(100) NOT NULL,
  annee          SMALLINT     NOT NULL,
  duree_min      SMALLINT     NOT NULL CHECK (duree_min > 0),
  id_realisateur INT          NULL,          -- NULL : réalisateur inconnu
  FOREIGN KEY (id_realisateur) REFERENCES realisateur(id_realisateur)
) ENGINE=InnoDB;

-- Un film a plusieurs genres, un genre regroupe plusieurs films
CREATE TABLE classer (
  id_film  INT NOT NULL,
  id_genre INT NOT NULL,
  PRIMARY KEY (id_film, id_genre),
  FOREIGN KEY (id_film)  REFERENCES film(id_film),
  FOREIGN KEY (id_genre) REFERENCES genre(id_genre)
) ENGINE=InnoDB;

CREATE TABLE salle (
  id_salle INT AUTO_INCREMENT PRIMARY KEY,
  nom      VARCHAR(30) NOT NULL UNIQUE,
  places   SMALLINT    NOT NULL CHECK (places > 0)
) ENGINE=InnoDB;

CREATE TABLE seance (
  id_seance INT AUTO_INCREMENT PRIMARY KEY,
  id_film   INT          NOT NULL,
  id_salle  INT          NOT NULL,
  debut     DATETIME     NOT NULL,
  prix      DECIMAL(5,2) NOT NULL CHECK (prix >= 0),
  UNIQUE (id_salle, debut),
  FOREIGN KEY (id_film)  REFERENCES film(id_film),
  FOREIGN KEY (id_salle) REFERENCES salle(id_salle)
) ENGINE=InnoDB;

CREATE TABLE spectateur (
  id_spectateur INT AUTO_INCREMENT PRIMARY KEY,
  nom           VARCHAR(50)  NOT NULL,
  prenom        VARCHAR(50)  NOT NULL,
  email         VARCHAR(100) NOT NULL UNIQUE,
  ville         VARCHAR(50)  NULL,
  id_parrain    INT          NULL,           -- la personne qui l'a fait venir
  FOREIGN KEY (id_parrain) REFERENCES spectateur(id_spectateur)
) ENGINE=InnoDB;

CREATE TABLE billet (
  id_billet     INT AUTO_INCREMENT PRIMARY KEY,
  id_seance     INT     NOT NULL,
  id_spectateur INT     NOT NULL,
  date_achat    DATE    NOT NULL,
  annule        BOOLEAN NOT NULL DEFAULT FALSE,
  UNIQUE (id_seance, id_spectateur),
  FOREIGN KEY (id_seance)     REFERENCES seance(id_seance),
  FOREIGN KEY (id_spectateur) REFERENCES spectateur(id_spectateur)
) ENGINE=InnoDB;

INSERT INTO genre (nom) VALUES
  ('Comédie'),
  ('Drame'),
  ('Policier'),
  ('Science-fiction'),
  ('Documentaire'),
  ('Animation'),
  ('Western');

INSERT INTO realisateur (nom, prenom, pays) VALUES
  ('Mercier', 'Alba', 'Suisse'),
  ('Okafor', 'Daniel', 'Nigeria'),
  ('Lindqvist', 'Sara', 'Suède'),
  ('Moretti', 'Gianni', 'Italie'),
  ('Tanaka', 'Yuki', 'Japon'),
  ('Bauer', 'Hanna', 'Suisse');

INSERT INTO film (titre, annee, duree_min, id_realisateur) VALUES
  ('Le Dernier Funiculaire', 2019, 102, 1),
  ('Brume sur le Rhône', 2021, 118, 1),
  ('Lagos, minuit', 2022, 95, 2),
  ('La Maison des neiges', 2018, 131, 3),
  ('Trois cafés', 2024, 88, 4),
  ('Le Voisin du dessous', 2023, 97, 4),
  ('Station Kepler', 2025, 142, 5),
  ('Le Robot jardinier', 2024, 84, 5),
  ('Mémoire du lac', 2020, 76, NULL),
  ('Hiver nordique', 2016, 109, 3),
  ('Une carte postale', 2025, 91, 2),
  ('Le Silence des quais', 2017, 124, 1);

INSERT INTO classer (id_film, id_genre) VALUES
  (1, 1),
  (1, 2),
  (2, 3),
  (2, 2),
  (3, 3),
  (4, 2),
  (5, 1),
  (6, 1),
  (6, 3),
  (7, 4),
  (8, 6),
  (8, 4),
  (9, 5),
  (10, 2),
  (11, 1),
  (11, 2),
  (12, 3);

INSERT INTO salle (nom, places) VALUES
  ('Salle Léman', 12),
  ('Salle Jura', 8),
  ('Salle Rhône', 5);

INSERT INTO seance (id_film, id_salle, debut, prix) VALUES
  (1, 1, '2027-03-01 18:00:00', 16),
  (5, 2, '2027-03-01 20:30:00', 16),
  (7, 1, '2027-03-02 20:00:00', 18),
  (8, 2, '2027-03-03 14:00:00', 12),
  (3, 3, '2027-03-03 20:30:00', 16),
  (2, 1, '2027-03-04 20:00:00', 16),
  (6, 2, '2027-03-05 18:30:00', 16),
  (7, 1, '2027-03-05 21:00:00', 18),
  (9, 3, '2027-03-06 16:00:00', 10),
  (8, 1, '2027-03-06 14:00:00', 12),
  (4, 3, '2027-03-06 20:30:00', 16),
  (5, 2, '2027-03-07 17:00:00', 16),
  (1, 2, '2027-03-08 18:00:00', 16),
  (2, 3, '2027-03-09 20:00:00', 16),
  (7, 1, '2027-03-12 20:00:00', 18),
  (11, 2, '2027-03-12 18:00:00', 16);

INSERT INTO spectateur (nom, prenom, email, ville, id_parrain) VALUES
  ('Amsler', 'Nadia', 'n.amsler@example.ch', 'Genève', NULL),
  ('Bertholet', 'Karim', 'k.bertholet@example.ch', 'Carouge', 1),
  ('Cattin', 'Elodie', 'e.cattin@example.ch', 'Genève', 1),
  ('Droz', 'Sven', 's.droz@example.ch', 'Lancy', NULL),
  ('Emery', 'Alice', 'a.emery@example.ch', 'Nyon', 3),
  ('Frei', 'Tobias', 't.frei@example.ch', NULL, 4),
  ('Girod', 'Leïla', 'l.girod@example.ch', 'Genève', 4),
  ('Huber', 'Rémi', 'r.huber@example.ch', 'Carouge', 7),
  ('Iseli', 'Clara', 'c.iseli@example.ch', 'Lancy', NULL),
  ('Joye', 'Marco', 'm.joye@example.ch', NULL, 2);

INSERT INTO billet (id_seance, id_spectateur, date_achat, annule) VALUES
  (1, 1, '2027-02-24', 0),
  (1, 3, '2027-02-26', 0),
  (1, 4, '2027-02-27', 0),
  (1, 5, '2027-02-28', 0),
  (1, 8, '2027-02-22', 0),
  (2, 1, '2027-02-27', 0),
  (2, 3, '2027-02-20', 1),
  (2, 6, '2027-02-23', 0),
  (2, 7, '2027-02-24', 0),
  (3, 1, '2027-02-21', 0),
  (3, 2, '2027-02-22', 0),
  (3, 3, '2027-02-23', 0),
  (3, 4, '2027-02-24', 0),
  (3, 5, '2027-02-25', 0),
  (3, 6, '2027-02-26', 0),
  (3, 7, '2027-02-27', 0),
  (3, 8, '2027-02-28', 0),
  (4, 1, '2027-02-24', 0),
  (4, 3, '2027-02-26', 0),
  (4, 7, '2027-02-21', 1),
  (5, 1, '2027-02-27', 0),
  (5, 2, '2027-02-28', 0),
  (5, 3, '2027-02-20', 0),
  (5, 5, '2027-02-22', 0),
  (5, 8, '2027-02-25', 0),
  (6, 2, '2027-02-22', 0),
  (6, 3, '2027-02-23', 0),
  (6, 4, '2027-02-24', 0),
  (6, 6, '2027-02-26', 0),
  (7, 1, '2027-02-24', 0),
  (7, 5, '2027-02-28', 0),
  (7, 6, '2027-02-20', 0),
  (8, 1, '2027-02-27', 0),
  (8, 2, '2027-02-28', 1),
  (8, 3, '2027-02-20', 0),
  (8, 4, '2027-02-21', 0),
  (8, 5, '2027-02-22', 0),
  (8, 6, '2027-02-23', 0),
  (8, 8, '2027-02-25', 0),
  (10, 1, '2027-02-24', 0),
  (10, 3, '2027-02-26', 0),
  (10, 5, '2027-02-28', 0),
  (10, 8, '2027-02-22', 0),
  (11, 1, '2027-02-27', 0),
  (11, 5, '2027-02-22', 0),
  (12, 5, '2027-02-25', 0),
  (12, 6, '2027-02-26', 0),
  (12, 8, '2027-02-28', 0),
  (14, 2, '2027-02-28', 0),
  (14, 5, '2027-02-22', 0),
  (14, 7, '2027-02-24', 0),
  (14, 8, '2027-02-25', 0),
  (16, 7, '2027-02-21', 0);

-- Contrôle : le nombre de lignes de chaque table
SELECT 'genre' AS nom_table, COUNT(*) AS nb_lignes FROM genre
UNION ALL SELECT 'realisateur' AS nom_table, COUNT(*) AS nb_lignes FROM realisateur
UNION ALL SELECT 'film' AS nom_table, COUNT(*) AS nb_lignes FROM film
UNION ALL SELECT 'classer' AS nom_table, COUNT(*) AS nb_lignes FROM classer
UNION ALL SELECT 'salle' AS nom_table, COUNT(*) AS nb_lignes FROM salle
UNION ALL SELECT 'seance' AS nom_table, COUNT(*) AS nb_lignes FROM seance
UNION ALL SELECT 'spectateur' AS nom_table, COUNT(*) AS nb_lignes FROM spectateur
UNION ALL SELECT 'billet' AS nom_table, COUNT(*) AS nb_lignes FROM billet;
