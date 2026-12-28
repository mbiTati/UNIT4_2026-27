-- Onde Bleue, un label de musique inventé. Base commune à plusieurs jeux de l'Unité 4.
-- À exécuter en entier dans HeidiSQL ou MySQL Workbench.
DROP DATABASE IF EXISTS onde_bleue;
CREATE DATABASE onde_bleue CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE onde_bleue;

-- Niveau 1 : aucune clé étrangère
CREATE TABLE genre (
  id_genre  INT AUTO_INCREMENT PRIMARY KEY,
  nom_genre VARCHAR(50) NOT NULL UNIQUE
) ENGINE=InnoDB;

CREATE TABLE salle (
  id_salle  INT AUTO_INCREMENT PRIMARY KEY,
  nom_salle VARCHAR(100) NOT NULL,
  ville     VARCHAR(80) NOT NULL,
  capacite  SMALLINT UNSIGNED NOT NULL,
  CONSTRAINT ck_salle_capacite CHECK (capacite > 0)
) ENGINE=InnoDB;

CREATE TABLE boutique (
  id_boutique  INT AUTO_INCREMENT PRIMARY KEY,
  nom_boutique VARCHAR(100) NOT NULL,
  ville        VARCHAR(80) NOT NULL
) ENGINE=InnoDB;

-- Niveau 2
CREATE TABLE artiste (
  id_artiste INT AUTO_INCREMENT PRIMARY KEY,
  nom_scene  VARCHAR(100) NOT NULL,
  email      VARCHAR(150) UNIQUE,
  telephone  VARCHAR(20) NULL,
  actif      BOOLEAN NOT NULL DEFAULT TRUE,
  id_genre   INT NOT NULL,
  CONSTRAINT fk_artiste_genre FOREIGN KEY (id_genre) REFERENCES genre(id_genre)
) ENGINE=InnoDB;

-- Niveau 3
CREATE TABLE album (
  id_album    INT AUTO_INCREMENT PRIMARY KEY,
  titre       VARCHAR(150) NOT NULL,
  date_sortie DATE NOT NULL,
  prix        DECIMAL(6,2) NOT NULL,
  id_artiste  INT NOT NULL,
  CONSTRAINT ck_album_prix CHECK (prix > 0),
  CONSTRAINT fk_album_artiste FOREIGN KEY (id_artiste) REFERENCES artiste(id_artiste)
) ENGINE=InnoDB;

CREATE TABLE concert (
  id_concert   INT AUTO_INCREMENT PRIMARY KEY,
  date_concert DATE NOT NULL,
  cachet       DECIMAL(8,2) NOT NULL,
  spectateurs  INT NULL,
  id_artiste   INT NOT NULL,
  id_salle     INT NOT NULL,
  CONSTRAINT ck_concert_cachet CHECK (cachet >= 0),
  CONSTRAINT fk_concert_artiste FOREIGN KEY (id_artiste) REFERENCES artiste(id_artiste),
  CONSTRAINT fk_concert_salle FOREIGN KEY (id_salle) REFERENCES salle(id_salle)
) ENGINE=InnoDB;

-- Niveau 4 : l'association n,n devient une table
CREATE TABLE stocker (
  id_album    INT NOT NULL,
  id_boutique INT NOT NULL,
  quantite    INT UNSIGNED NOT NULL DEFAULT 0,
  PRIMARY KEY (id_album, id_boutique),
  CONSTRAINT fk_stocker_album FOREIGN KEY (id_album) REFERENCES album(id_album) ON DELETE CASCADE,
  CONSTRAINT fk_stocker_boutique FOREIGN KEY (id_boutique) REFERENCES boutique(id_boutique)
) ENGINE=InnoDB;

INSERT INTO genre (nom_genre) VALUES ('Rock'), ('Folk'), ('Électro'), ('Jazz');
INSERT INTO salle (nom_salle, ville, capacite) VALUES
  ('Le Ponton', 'Vevey', 300), ('La Grange', 'Nyon', 450), ('Studio 21', 'Genève', 180), ('Théâtre du Quai', 'Genève', 800);
INSERT INTO boutique (nom_boutique, ville) VALUES
  ('Disques du Lac', 'Genève'), ('Vinyle et Compagnie', 'Lausanne'), ('Le Sillon', 'Nyon');
INSERT INTO artiste (nom_scene, email, telephone, actif, id_genre) VALUES
  ('Lou Marais', 'lou@example.ch', '079 000 00 01', TRUE, 2),
  ('Kairn', 'kairn@example.ch', '079 000 00 02', TRUE, 1),
  ('Nova Sel', 'nova@example.ch', '079 000 00 03', TRUE, 3),
  ('Les Bises', 'bises@example.ch', '079 000 00 04', FALSE, 2),
  ('Ambre K.', 'ambre@example.ch', NULL, TRUE, 3);
INSERT INTO album (titre, date_sortie, prix, id_artiste) VALUES
  ('Rive droite', '2025-03-14', 22.00, 1), ('Rive gauche', '2026-10-02', 24.00, 1),
  ('Granit', '2024-11-08', 19.50, 2), ('Basse tension', '2026-05-22', 26.00, 3), ('Trois fois non', '2023-09-01', 15.00, 4);
-- spectateurs reste NULL tant que le concert n'a pas eu lieu
INSERT INTO concert (date_concert, cachet, spectateurs, id_artiste, id_salle) VALUES
  ('2026-11-06', 1200.00, 240, 1, 1), ('2026-11-14', 1500.00, 410, 1, 2),
  ('2026-11-20', 900.00, 165, 2, 3), ('2026-12-04', 2200.00, 610, 3, 4),
  ('2026-12-12', 1800.00, 520, 3, 4), ('2027-01-16', 1000.00, 150, 2, 3),
  ('2027-04-30', 1300.00, NULL, 1, 4), ('2027-05-14', 2400.00, NULL, 3, 2);
INSERT INTO stocker (id_album, id_boutique, quantite) VALUES
  (1, 1, 12), (1, 2, 4), (2, 1, 20), (2, 3, 6), (3, 2, 0), (4, 1, 9), (4, 2, 15), (5, 3, 2);
