-- ==============================================================
-- Unité 4 · Point 2.3 · Données de la location de bateaux
-- Crée d’abord ta base « bateaux » et ses tables, avec les noms du dictionnaire.
-- Ensuite seulement, exécute ce fichier. Personnes et adresses inventées.
-- ==============================================================
SET NAMES utf8mb4;
USE bateaux;

INSERT INTO port (id_port, nom_port, ville, nb_places) VALUES
  (1,'Port des Eaux-Vives','Genève',45),
  (2,'Port du Jardin','Genève',30),
  (3,'Port de Nyon','Nyon',25),
  (4,'Port d''Ouchy','Lausanne',50),
  (5,'Port de Montreux','Montreux',20);

INSERT INTO type_bateau (id_type, libelle, capacite_max, permis_requis, tarif_journee, tarif_demi_journee, caution) VALUES
  (1,'Pédalo 4 places',4,0,45.00,25.00,50.00),
  (2,'Barque à rames',4,0,55.00,30.00,100.00),
  (3,'Canot moteur 6CV',6,0,120.00,70.00,500.00),
  (4,'Vedette 15CV',8,1,250.00,150.00,1000.00),
  (5,'Voilier Surprise',5,1,280.00,160.00,1500.00),
  (6,'Stand-up Paddle',1,0,30.00,18.00,50.00);

INSERT INTO bateau (id_bateau, id_type, id_port, nom_bateau, annee_construction, longueur_m, motorise, etat) VALUES
  (1,1,1,'Soleil',2022,3.2,0,'Disponible'),
  (2,1,1,'Étoile',2023,3.2,0,'Disponible'),
  (3,2,1,'Léman I',2020,4.0,0,'Disponible'),
  (4,2,3,'Nymphe',2019,3.8,0,'Maintenance'),
  (5,3,1,'Jet Bleu',2021,5.5,1,'Disponible'),
  (6,3,2,'Mouette',2022,5.2,1,'Disponible'),
  (7,3,4,'Perle du Lac',2023,5.8,1,'En location'),
  (8,4,2,'Vent du Large',2020,7.5,1,'Disponible'),
  (9,4,4,'Capitaine',2021,8.0,1,'Disponible'),
  (10,5,2,'Régate Junior',2019,7.6,0,'Disponible'),
  (11,5,5,'Mistral',2022,7.8,0,'Hors service'),
  (12,6,1,'SUP Alpha',2024,3.2,0,'Disponible'),
  (13,6,1,'SUP Beta',2024,3.2,0,'Disponible'),
  (14,6,4,'SUP Gamma',2023,3.0,0,'Disponible');

INSERT INTO client (id_client, nom, prenom, email, telephone, ville, permis_bateau, date_inscription) VALUES
  (1,'Favre','Pierre','pierre.favre@example.ch','079 000 00 01','Genève',1,'2026-04-10'),
  (2,'Rochat','Claire','claire.rochat@example.ch','079 000 00 02','Lausanne',0,'2026-06-15'),
  (3,'Berger','Marc','marc.berger@example.ch','079 000 00 03','Nyon',1,'2026-08-20'),
  (4,'Nguyen','Linh','linh.nguyen@example.ch','079 000 00 04','Genève',0,'2027-01-05'),
  (5,'Vuille','Sandrine','sandrine.vuille@example.ch','079 000 00 05','Montreux',1,'2027-02-14'),
  (6,'Schmid','Hans','hans.schmid@example.ch','079 000 00 06','Genève',0,'2027-03-20'),
  (7,'Costa','Ana','ana.costa@example.ch','079 000 00 07','Lausanne',1,'2027-05-01'),
  (8,'Blanc','Jérôme','jerome.blanc@example.ch','079 000 00 08','Vevey',0,'2027-06-10');

INSERT INTO reservation (id_reservation, id_client, id_bateau, date_debut, date_fin, duree_type, montant_total, statut, date_reservation) VALUES
  (1,1,5,'2027-06-15','2027-06-15','Journée',120.00,'Terminée','2027-06-10'),
  (2,1,8,'2027-07-20','2027-07-20','Journée',250.00,'Terminée','2027-07-15'),
  (3,2,1,'2027-06-20','2027-06-20','Demi-journée',25.00,'Terminée','2027-06-18'),
  (4,2,12,'2027-07-10','2027-07-10','Journée',30.00,'Terminée','2027-07-08'),
  (5,3,10,'2027-07-01','2027-07-03','Multi-jours',840.00,'Terminée','2027-06-25'),
  (6,3,6,'2027-08-05','2027-08-05','Journée',120.00,'Terminée','2027-08-01'),
  (7,4,1,'2027-07-15','2027-07-15','Journée',45.00,'Terminée','2027-07-12'),
  (8,4,12,'2027-08-10','2027-08-10','Demi-journée',18.00,'Terminée','2027-08-08'),
  (9,5,9,'2027-07-25','2027-07-27','Multi-jours',750.00,'Terminée','2027-07-20'),
  (10,5,10,'2027-08-15','2027-08-15','Journée',280.00,'Confirmée','2027-08-10'),
  (11,6,2,'2027-08-01','2027-08-01','Journée',45.00,'Terminée','2027-07-28'),
  (12,6,13,'2027-08-20','2027-08-20','Demi-journée',18.00,'Confirmée','2027-08-18'),
  (13,7,7,'2027-08-12','2027-08-14','Multi-jours',360.00,'En cours','2027-08-08'),
  (14,7,5,'2027-09-01','2027-09-01','Journée',120.00,'Confirmée','2027-08-25'),
  (15,8,3,'2027-08-18','2027-08-18','Demi-journée',30.00,'Confirmée','2027-08-15'),
  (16,1,9,'2027-09-10','2027-09-12','Multi-jours',750.00,'Confirmée','2027-09-01'),
  (17,2,14,'2027-09-05','2027-09-05','Journée',30.00,'Annulée','2027-09-02');

-- Contrôle : le nombre de lignes de chaque table
SELECT 'port' AS nom_table, COUNT(*) AS nb_lignes FROM port
UNION ALL SELECT 'type_bateau' AS nom_table, COUNT(*) AS nb_lignes FROM type_bateau
UNION ALL SELECT 'bateau' AS nom_table, COUNT(*) AS nb_lignes FROM bateau
UNION ALL SELECT 'client' AS nom_table, COUNT(*) AS nb_lignes FROM client
UNION ALL SELECT 'reservation' AS nom_table, COUNT(*) AS nb_lignes FROM reservation;
