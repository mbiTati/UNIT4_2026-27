-- ==================================================================
-- Unité 4 · S15 · Exercice BDD : le registre du refuge, dans un seul tableau
-- Regarde ce qui se répète avant de proposer trois tables.
-- Ce script efface puis recrée la base : tu peux le relancer sans risque.
-- ==================================================================
SET NAMES utf8mb4;

DROP DATABASE IF EXISTS refuge_registre;
CREATE DATABASE refuge_registre CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE refuge_registre;

CREATE TABLE registre (
  numero   INT PRIMARY KEY,
  animal   VARCHAR(30),
  espece   VARCHAR(30),
  arrivee  DATE,
  adoptant VARCHAR(60),
  email    VARCHAR(100),
  adopte_le DATE
) ENGINE=InnoDB;

INSERT INTO registre VALUES
  (1, 'Moka', 'Chat', '2027-01-05', 'Luc Berset', 'l.berset@example.ch', '2027-01-26'),
  (2, 'Rex', 'Chien', '2027-01-09', 'Mai Nguyen', 'm.nguyen@example.ch', '2027-02-13'),
  (3, 'Plume', 'Chat', '2027-01-20', 'Luc Berset', 'l.berset@example.ch', '2027-02-20'),
  (4, 'Noisette', 'Lapin', '2027-02-02', 'Elena Rossi', 'e.rossi@example.ch', '2027-03-10'),
  (5, 'Oslo', 'Chien', '2027-02-11', NULL, NULL, NULL);

SELECT * FROM registre;

-- Luc change d'adresse e-mail. Combien de lignes faut-il corriger ?
SELECT numero, animal, email FROM registre WHERE adoptant = 'Luc Berset';
