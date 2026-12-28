-- ==================================================================
-- Unité 4 · S20 · La jointure vivante : les neuf cartes, dans la base
-- Les mêmes personnes et les mêmes prêts que sur les cartes.
-- Ce script efface puis recrée la base : tu peux le relancer sans risque.
-- ==================================================================
SET NAMES utf8mb4;

DROP DATABASE IF EXISTS jointure_vivante;
CREATE DATABASE jointure_vivante CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE jointure_vivante;

CREATE TABLE personne (
  id     INT PRIMARY KEY,
  prenom VARCHAR(20) NOT NULL
) ENGINE=InnoDB;

CREATE TABLE pret (
  no          CHAR(2) PRIMARY KEY,
  objet       VARCHAR(20) NOT NULL,
  rendu       CHAR(3)     NOT NULL,
  id_personne INT         NOT NULL,
  FOREIGN KEY (id_personne) REFERENCES personne(id)
) ENGINE=InnoDB;

INSERT INTO personne VALUES
  (1,'Amina'),(2,'Jonas'),(3,'Lina'),(4,'Paul');
INSERT INTO pret VALUES
  ('P1','Roman','oui',1),('P2','BD','non',1),('P3','Roman','non',2),('P4','Atlas','oui',3),('P5','BD','non',2);

-- Contrôle : le nombre de lignes de chaque table
SELECT 'personne' AS nom_table, COUNT(*) AS nb_lignes FROM personne
UNION ALL SELECT 'pret' AS nom_table, COUNT(*) AS nb_lignes FROM pret;
