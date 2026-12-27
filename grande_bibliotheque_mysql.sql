-- Grande bibliothèque : script de la leçon « Du MLD au MPD » (MySQL 8)
-- Il supprime puis recrée la base grande_bibliotheque.

DROP DATABASE IF EXISTS grande_bibliotheque;
CREATE DATABASE grande_bibliotheque CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE grande_bibliotheque;

-- Niveau 1
CREATE TABLE pays (
  id_p  INT AUTO_INCREMENT PRIMARY KEY,
  nom_p VARCHAR(50) NOT NULL UNIQUE
) ENGINE=InnoDB;
CREATE TABLE type_livre (
  id_t      INT AUTO_INCREMENT PRIMARY KEY,
  libelle_t VARCHAR(30) NOT NULL UNIQUE
) ENGINE=InnoDB;
CREATE TABLE edition (
  id_ed  INT AUTO_INCREMENT PRIMARY KEY,
  nom_ed VARCHAR(60) NOT NULL
) ENGINE=InnoDB;
CREATE TABLE inscrit (
  id_i     INT AUTO_INCREMENT PRIMARY KEY,
  nom_i    VARCHAR(30)  NOT NULL,
  prenom_i VARCHAR(30)  NOT NULL,
  rue_i    VARCHAR(50)  NULL,
  cp_i     VARCHAR(5)   NULL,
  ville_i  VARCHAR(50)  NULL,
  email_i  VARCHAR(100) NOT NULL UNIQUE,
  tel_i    VARCHAR(15)  NULL
) ENGINE=InnoDB;

-- Niveau 2
CREATE TABLE auteur (
  id_a             INT AUTO_INCREMENT PRIMARY KEY,
  nom_a            VARCHAR(30) NOT NULL,
  prenom_a         VARCHAR(30) NOT NULL,
  date_naissance_a DATE        NULL,
  id_p             INT         NOT NULL,
  CONSTRAINT fk_auteur_pays FOREIGN KEY (id_p) REFERENCES pays(id_p)
) ENGINE=InnoDB;
CREATE TABLE livre (
  id_l     INT AUTO_INCREMENT PRIMARY KEY,
  titre_l  VARCHAR(150) NOT NULL,
  annee_l  SMALLINT     NOT NULL,
  resume_l TEXT         NULL,
  id_t     INT          NOT NULL,
  CONSTRAINT ck_livre_annee CHECK (annee_l BETWEEN 1450 AND 2100),
  CONSTRAINT fk_livre_type  FOREIGN KEY (id_t) REFERENCES type_livre(id_t)
) ENGINE=InnoDB;

-- Niveau 3
CREATE TABLE rediger (
  id_a INT NOT NULL,
  id_l INT NOT NULL,
  PRIMARY KEY (id_a, id_l),
  CONSTRAINT fk_rediger_auteur FOREIGN KEY (id_a) REFERENCES auteur(id_a) ON DELETE CASCADE,
  CONSTRAINT fk_rediger_livre  FOREIGN KEY (id_l) REFERENCES livre(id_l)  ON DELETE CASCADE
) ENGINE=InnoDB;
CREATE TABLE exemplaire (
  ref_e VARCHAR(15) PRIMARY KEY,
  id_l  INT NOT NULL,
  id_ed INT NOT NULL,
  CONSTRAINT fk_exemplaire_livre   FOREIGN KEY (id_l)  REFERENCES livre(id_l),
  CONSTRAINT fk_exemplaire_edition FOREIGN KEY (id_ed) REFERENCES edition(id_ed)
) ENGINE=InnoDB;

-- Niveau 4
CREATE TABLE emprunt (
  id_em     INT AUTO_INCREMENT PRIMARY KEY,
  date_em   DATE             NOT NULL,
  delais_em TINYINT UNSIGNED NOT NULL DEFAULT 21,
  id_i      INT              NOT NULL,
  ref_e     VARCHAR(15)      NOT NULL,
  CONSTRAINT ck_emprunt_delai CHECK (delais_em BETWEEN 1 AND 60),
  CONSTRAINT fk_emprunt_inscrit    FOREIGN KEY (id_i)  REFERENCES inscrit(id_i),
  CONSTRAINT fk_emprunt_exemplaire FOREIGN KEY (ref_e) REFERENCES exemplaire(ref_e)
) ENGINE=InnoDB;

CREATE INDEX idx_livre_titre ON livre(titre_l);
CREATE INDEX idx_emprunt_date ON emprunt(date_em);


INSERT INTO pays (nom_p) VALUES ('Suisse'), ('France');
INSERT INTO type_livre (libelle_t) VALUES ('Roman'), ('Poésie'), ('Récit');
INSERT INTO edition (nom_ed) VALUES ('Éditions du Lac'), ('Éditions du Pont');
INSERT INTO inscrit (nom_i, prenom_i, email_i) VALUES
  ('Rochat', 'Lina', 'l.rochat@example.ch'), ('Meier', 'Jonas', 'j.meier@example.ch');
INSERT INTO auteur (nom_a, prenom_a, date_naissance_a, id_p) VALUES
  ('Hugo', 'Victor', '1802-02-26', 2), ('Rimbaud', 'Arthur', '1854-10-20', 2),
  ('Ramuz', 'Charles Ferdinand', '1878-09-24', 1);
INSERT INTO livre (titre_l, annee_l, id_t) VALUES
  ('Les Misérables', 1862, 1), ('Une saison en enfer', 1873, 2), ('Derborence', 1934, 1);
INSERT INTO rediger VALUES (1, 1), (2, 2), (3, 3);
INSERT INTO exemplaire VALUES ('MIS-01', 1, 1), ('MIS-02', 1, 2), ('SAI-01', 2, 2), ('DER-01', 3, 1);
INSERT INTO emprunt (date_em, delais_em, id_i, ref_e) VALUES
  ('2027-03-01', 21, 1, 'MIS-01'), ('2027-03-08', 42, 2, 'DER-01');

-- Une question du client traverse tout le modèle
SELECT i.nom_i, l.titre_l, a.nom_a, pa.nom_p, em.date_em,
       DATE_ADD(em.date_em, INTERVAL em.delais_em DAY) AS retour_prevu
FROM emprunt em
JOIN inscrit i     ON i.id_i  = em.id_i
JOIN exemplaire ex ON ex.ref_e = em.ref_e
JOIN livre l       ON l.id_l  = ex.id_l
LEFT JOIN rediger r ON r.id_l = l.id_l      -- LEFT : une œuvre anonyme reste visible
LEFT JOIN auteur a  ON a.id_a = r.id_a
LEFT JOIN pays pa   ON pa.id_p = a.id_p;
