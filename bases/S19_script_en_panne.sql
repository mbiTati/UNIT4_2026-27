-- ==================================================================
-- Unité 4 · S19 · Exercice BDD : ce script contient cinq erreurs
-- Corrige la première erreur, relance tout, lis la suivante.
-- Ce script efface puis recrée la base : tu peux le relancer sans risque.
-- ==================================================================
SET NAMES utf8mb4;

DROP DATABASE IF EXISTS atelier;
CREATE DATABASE atelier CHARACTER SET utf8mb4;
USE atelier;

CREATE TABLE velo (
  no_cadre  VARCHAR(12),
  marque    VARCHAR(30) NOT NULL,
  id_client VARCHAR(10) NOT NULL,
  FOREIGN KEY (id_client) REFERENCES client(id_client)
);
CREATE TABLE client (
  id_client INT AUTO_INCREMENT,
  nom       VARCHAR(50) NOT NULL,
  email     VARCHAR(100) NOT NULL UNIQUE
);
CREATE TABLE reparation (
  id_reparation INT AUTO_INCREMENT PRIMARY KEY,
  date_depot    DATE NOT NULL,
  prix          DECIMAL(6,2) NOT NULL,
  no_cadre      VARCHAR(12) NOT NULL,
  FOREIGN KEY (no_cadre) REFERENCES velo(no_cadre)
);
INSERT INTO client (nom, email) VALUES ('Rey', 'a.rey@example.ch');
INSERT INTO velo VALUES ('CH-0001', 'Alpina', 1);
INSERT INTO reparation (date_depot, prix, no_cadre)
VALUES ('17.03.2027', 85.50, 'CH-0001');
