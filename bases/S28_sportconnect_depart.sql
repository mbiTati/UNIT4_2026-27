-- ==================================================================
-- Unité 4 · S28 · Immersion : le point de départ
-- Le fichier de septembre, chargé tel quel. À vous de créer les vraies tables.
-- Ce script efface puis recrée la base : tu peux le relancer sans risque.
-- ==================================================================
SET NAMES utf8mb4;

DROP DATABASE IF EXISTS sportconnect;
CREATE DATABASE sportconnect CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE sportconnect;

-- Tout est en texte, avec les erreurs du fichier : ne corrige rien ici
CREATE TABLE import_septembre (
  no_ligne    INT AUTO_INCREMENT PRIMARY KEY,
  horodatage  VARCHAR(30),
  nom_complet VARCHAR(100),
  email       VARCHAR(100),
  sports      VARCHAR(200),
  libre       VARCHAR(200),
  telephone   VARCHAR(30)
) ENGINE=InnoDB;

INSERT INTO import_septembre (horodatage, nom_complet, email, sports, libre, telephone) VALUES
  ('02.09.2027 18:04', 'Nora Bianchi', 'n.bianchi@example.ch', 'tennis (moyen), natation (fort)', 'lundi 18h-20h, mercredi 12h-14h', '079 000 00 01'),
  ('02.09.2027 18:11', 'Theo Aubert', 't.aubert@example.ch', 'Tennis (débutant)', 'lundi 18h-21h', '079 000 00 02'),
  ('02.09.2027 19:30', 'AUBERT Theo', 'T.Aubert@example.ch', 'tennis (moyen)', 'lundi soir', NULL),
  ('03.09.2027 07:45', 'Ines Carvalho', 'i.carvalho@example.ch', 'badminton (moyen), tennis (moyen)', 'lundi 19h-21h, samedi 9h-12h', '079 000 00 03'),
  ('03.09.2027 08:02', 'Sam Dubuis', NULL, 'course (fort)', 'tous les jours', '079 000 00 04'),
  ('03.09.2027 12:20', 'Lea Egger', 'l.egger@example.ch', 'natation (moyen)', 'mercredi 12h-13h', '079 000 00 05'),
  ('03.09.2027 12:25', 'Marc Fontana', 'm.fontana@example.ch', 'padel (débutant), tennis (fort)', 'samedi 10h-12h', '079 000 00 06'),
  ('04.09.2027 10:00', 'Yasmine Gilliand', 'y.gilliand@example.ch', 'tennis (moyen)', 'lundi 18h-20h', '+41 79 000 00 07'),
  ('04.09.2027 10:15', 'Paul Henchoz', 'p.henchoz(at)example.ch', 'badminton (moyen)', 'jeudi 20h-18h', '079 000 00 08'),
  ('05.09.2027 21:40', 'Rita Imhof', 'r.imhof@example.ch', 'Badminton (Moyen), course (débutant)', 'samedi 9h-11h, jeudi 18h-20h', '079 000 00 09'),
  ('06.09.2027 06:30', 'Lina Jaquet', 'l.jaquet@example.ch', 'natation (fort), padel (moyen)', 'mercredi 12h-14h', '079 000 00 10'),
  ('06.09.2027 09:10', 'Omar Kunz', 'o.kunz@example.ch', 'tennis', 'lundi 18h-19h', '079 000 00 11');

SELECT * FROM import_septembre;
