-- ==================================================================
-- Unité 4 · S16 · Cas pratique : le registre de la ludothèque, avant normalisation
-- Le même tableau que sur la fiche « Le coffre de la ludothèque ».
-- Ce script efface puis recrée la base : tu peux le relancer sans risque.
-- ==================================================================
SET NAMES utf8mb4;

DROP DATABASE IF EXISTS ludotheque_registre;
CREATE DATABASE ludotheque_registre CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE ludotheque_registre;

CREATE TABLE registre (
  no_pret   INT PRIMARY KEY,
  date_pret DATE,
  no_membre INT,
  membre    VARCHAR(60),
  npa       CHAR(4),
  localite  VARCHAR(50),
  jeux      VARCHAR(300)
) ENGINE=InnoDB;

INSERT INTO registre VALUES
  (101, '2027-03-02', 7, 'Rosa Keller', '1227', 'Carouge', 'J3 Pirates du Léman, 21 j, complet ; J5 Cols et vallées, 7 j, complet'),
  (102, '2027-03-03', 4, 'Malik Perrin', '1205', 'Genève', 'J2 Mémo des Alpes, 21 j, carte perdue'),
  (103, '2027-03-05', 7, 'Rosa Keller', '1227', 'Carouge', 'J1 Le Phare perdu, 14 j, complet ; J2 Mémo des Alpes, 21 j, complet ; J5 Cols et vallées, 7 j, complet'),
  (104, '2027-03-09', 9, 'Inès Favre', '1227', 'Carouge', 'J3 Pirates du Léman, 21 j, boîte abîmée'),
  (105, '2027-03-10', 4, 'Malik Perrin', '1205', 'Genève', 'J1 Le Phare perdu, 14 j, complet ; J3 Pirates du Léman, 21 j, complet');

SELECT * FROM registre;

-- Essaie de répondre avec cette table : combien de fois chaque jeu a-t-il été prêté ?
-- Qu'est-ce qui rend la réponse difficile ?
SELECT no_pret, jeux FROM registre WHERE jeux LIKE '%J2%';
