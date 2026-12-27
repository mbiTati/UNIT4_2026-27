-- À exécuter une seule fois, avec un compte administrateur, après gescom_mysql.sql
CREATE DATABASE IF NOT EXISTS gescom_app CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS gescom_app.utilisateur (
  id_utilisateur INT AUTO_INCREMENT PRIMARY KEY,
  login          VARCHAR(50)  NOT NULL UNIQUE,
  mot_de_passe   VARCHAR(255) NOT NULL          -- toujours haché, jamais en clair
) ENGINE=InnoDB;

-- Compte 1 : utilisé par les pages de gestion
CREATE USER IF NOT EXISTS 'app_gescom'@'localhost' IDENTIFIED BY 'Change-Moi_2027!';
GRANT SELECT, INSERT, UPDATE, DELETE ON gescom.* TO 'app_gescom'@'localhost';
GRANT SELECT, INSERT ON gescom_app.utilisateur TO 'app_gescom'@'localhost';

-- Compte 2 : utilisé par la page « Requête SQL », lecture seule
CREATE USER IF NOT EXISTS 'lecture_gescom'@'localhost' IDENTIFIED BY 'Lecture-Seule_2027!';
GRANT SELECT ON gescom.* TO 'lecture_gescom'@'localhost';
