-- ==============================================================
-- Unité 4 · Point 2.3 · Données du cabinet d’assurance
-- Crée d’abord ta base « assurance » et ses tables, avec les noms du dictionnaire.
-- Ensuite seulement, exécute ce fichier. Personnes et adresses inventées.
-- ==============================================================
SET NAMES utf8mb4;
USE assurance;

INSERT INTO courtier (id_courtier, nom, prenom, email, telephone, date_embauche, taux_commission) VALUES
  (1,'Girard','Philippe','philippe.girard@example.ch','079 000 00 01','2018-03-01',8.00),
  (2,'Morel','Sylvie','sylvie.morel@example.ch','079 000 00 02','2019-06-15',7.50),
  (3,'Pereira','Carlos','carlos.pereira@example.ch','079 000 00 03','2021-01-10',6.00),
  (4,'Weber','Nina','nina.weber@example.ch','079 000 00 04','2022-09-01',5.50);

INSERT INTO type_assurance (id_type, libelle, domaine, prime_min_annuelle, prime_max_annuelle, description) VALUES
  (1,'RC auto de base','Auto',480.00,2400.00,'Responsabilité civile automobile obligatoire'),
  (2,'Casco complète','Auto',960.00,4800.00,'Couverture tous risques véhicule'),
  (3,'Ménage et RC privée','Habitation',240.00,960.00,'Protection du mobilier et responsabilité civile'),
  (4,'Assurance bâtiment','Habitation',360.00,3600.00,'Protection structure immobilière'),
  (5,'Complémentaire santé','Santé',1200.00,6000.00,'Médecine complémentaire, hospitalisation privée'),
  (6,'Assurance vie mixte','Vie',2400.00,24000.00,'Épargne et couverture décès'),
  (7,'RC professionnelle','Responsabilité civile',600.00,12000.00,'Responsabilité civile professionnelle'),
  (8,'Voyage annuelle','Voyage',120.00,480.00,'Annulation, rapatriement, bagages'),
  (9,'Protection juridique','Responsabilité civile',300.00,900.00,'Frais juridiques et litiges');

INSERT INTO client (id_client, nom, prenom, date_naissance, email, telephone, adresse, ville, code_postal, type_client) VALUES
  (1,'Martin','Jean-Pierre','1975-03-15','jp.martin@example.ch','079 000 00 05','12 Rue du Lac','Genève','1201','Particulier'),
  (2,'Dubois','Marie','1982-07-22','marie.dubois@example.ch','079 000 00 06','5 Av. de la Gare','Lausanne','1003','Particulier'),
  (3,'Brasserie du Port','SA','2010-01-01','contact@example.ch','079 000 00 07','1 Quai du Port','Ouchy','1006','Entreprise'),
  (4,'Keller','Markus','1968-11-30','markus.keller@example.ch','079 000 00 08','8 Rue de Bourg','Lausanne','1003','Particulier'),
  (5,'Association Lac Propre','Comité','2015-06-01','info@example.ch','079 000 00 09','3 Ch. du Rivage','Nyon','1260','Association'),
  (6,'Fernandez','Carmen','1990-04-10','carmen.fern@example.ch','079 000 00 10','22 Bd de Grancy','Lausanne','1006','Particulier'),
  (7,'Garage Central','Sarl','2005-09-15','admin@example.ch','079 000 00 11','45 Route de Meyrin','Genève','1217','Entreprise'),
  (8,'Rochat','Pierre','1955-12-25','pierre.rochat@example.ch','079 000 00 12','7 Rue du Simplon','Montreux','1820','Particulier'),
  (9,'Bianchi','Laura','1988-08-18','laura.bianchi@example.ch','079 000 00 13','15 Av. du Théâtre','Lausanne','1005','Particulier'),
  (10,'Tech Solutions','SA','2018-02-20','bureau@example.ch','079 000 00 14','10 Rue de l''Industrie','Ecublens','1024','Entreprise');

INSERT INTO police (id_police, id_client, id_type, id_courtier, numero_police, date_debut, date_fin, prime_annuelle, franchise, statut) VALUES
  (1,1,1,1,'POL-2026-0001','2026-01-01','2027-12-31',720.00,500.00,'Active'),
  (2,1,3,1,'POL-2026-0002','2026-01-01','2027-12-31',380.00,200.00,'Active'),
  (3,1,5,2,'POL-2026-0003','2026-03-01','2028-02-28',2400.00,300.00,'Active'),
  (4,2,1,2,'POL-2026-0004','2026-04-01','2028-03-31',580.00,500.00,'Active'),
  (5,2,3,2,'POL-2026-0005','2026-04-01','2028-03-31',320.00,200.00,'Active'),
  (6,2,8,3,'POL-2026-0006','2026-06-01','2027-05-31',180.00,100.00,'Expirée'),
  (7,3,7,1,'POL-2026-0007','2026-01-15','2028-01-14',3600.00,1000.00,'Active'),
  (8,3,4,1,'POL-2026-0008','2026-01-15','2028-01-14',1200.00,2000.00,'Active'),
  (9,4,2,3,'POL-2026-0009','2026-07-01','2028-06-30',1440.00,1000.00,'Active'),
  (10,4,6,2,'POL-2027-0010','2027-01-01','2036-12-31',4800.00,0.00,'Active'),
  (11,5,9,3,'POL-2026-0011','2026-09-01','2028-08-31',360.00,200.00,'Active'),
  (12,6,1,4,'POL-2027-0012','2027-01-01','2028-12-31',620.00,500.00,'Active'),
  (13,6,5,4,'POL-2027-0013','2027-01-01','2028-12-31',1800.00,300.00,'Active'),
  (14,7,1,1,'POL-2027-0014','2027-02-01','2029-01-31',1800.00,1000.00,'Active'),
  (15,7,7,1,'POL-2027-0015','2027-02-01','2029-01-31',5400.00,2000.00,'Active'),
  (16,8,3,3,'POL-2026-0016','2026-10-01','2028-09-30',420.00,200.00,'Active'),
  (17,8,6,2,'POL-2027-0017','2027-03-01','2037-02-28',3600.00,0.00,'Active'),
  (18,9,1,4,'POL-2027-0018','2027-04-01','2029-03-31',680.00,500.00,'Active'),
  (19,9,5,4,'POL-2027-0019','2027-04-01','2029-03-31',2100.00,300.00,'Active'),
  (20,10,7,3,'POL-2027-0020','2027-05-01','2029-04-30',7200.00,5000.00,'Active');

INSERT INTO sinistre (id_sinistre, id_police, date_sinistre, description, montant_declare, montant_rembourse, statut, date_resolution) VALUES
  (1,1,'2026-06-15','Accrochage parking souterrain',2800.00,2300.00,'Remboursé','2026-08-20'),
  (2,2,'2026-09-10','Dégât des eaux cuisine',4500.00,4300.00,'Remboursé','2026-11-15'),
  (3,4,'2027-01-20','Collision en chaîne sur autoroute A1',12000.00,11500.00,'Remboursé','2027-04-10'),
  (4,9,'2027-03-05','Vol de catalyseur sur parking',3200.00,2200.00,'Remboursé','2027-05-15'),
  (5,7,'2027-02-28','Client glisse dans restaurant - fracture',8500.00,7500.00,'Remboursé','2027-06-01'),
  (6,3,'2027-05-12','Hospitalisation privée 3 jours',6800.00,6500.00,'Accepté',NULL),
  (7,14,'2027-06-01','Véhicule de service endommagé par grêle',5200.00,NULL,'En expertise',NULL),
  (8,2,'2027-07-15','Cambriolage appartement',15000.00,NULL,'Déclaré',NULL),
  (9,18,'2027-08-01','Accident de la route - pare-chocs',4100.00,NULL,'En expertise',NULL),
  (10,15,'2027-08-20','Plainte client pour défaut de conseil',25000.00,NULL,'Déclaré',NULL);

INSERT INTO paiement_prime (id_paiement, id_police, montant, date_paiement, date_echeance, mode_paiement, statut) VALUES
  (1,1,360.00,'2027-01-05','2027-01-01','LSV','Payé'),
  (2,1,360.00,'2027-07-03','2027-07-01','LSV','Payé'),
  (3,2,190.00,'2027-01-05','2027-01-01','LSV','Payé'),
  (4,2,190.00,'2027-07-03','2027-07-01','LSV','Payé'),
  (5,3,600.00,'2027-03-02','2027-03-01','Virement','Payé'),
  (6,3,600.00,'2027-06-01','2027-06-01','Virement','Payé'),
  (7,3,600.00,'2027-09-02','2027-09-01','Virement','Payé'),
  (8,4,290.00,'2027-04-02','2027-04-01','E-banking','Payé'),
  (9,5,160.00,'2027-04-02','2027-04-01','E-banking','Payé'),
  (10,7,900.00,'2027-01-16','2027-01-15','Virement','Payé'),
  (11,7,900.00,'2027-04-16','2027-04-15','Virement','Payé'),
  (12,7,900.00,'2027-07-16','2027-07-15','Virement','Payé'),
  (13,8,300.00,'2027-01-16','2027-01-15','LSV','Payé'),
  (14,8,300.00,'2027-07-16','2027-07-15','LSV','Payé'),
  (15,9,720.00,'2027-07-02','2027-07-01','E-banking','Payé'),
  (16,10,1200.00,'2027-01-03','2027-01-01','Virement','Payé'),
  (17,12,310.00,'2027-01-03','2027-01-01','LSV','Payé'),
  (18,12,310.00,'2027-07-02','2027-07-01','LSV','Payé'),
  (19,13,450.00,'2027-01-03','2027-01-01','Carte','Payé'),
  (20,13,450.00,'2027-07-02','2027-07-01','Carte','Payé'),
  (21,14,450.00,'2027-02-02','2027-02-01','Virement','Payé'),
  (22,14,450.00,'2027-08-02','2027-08-01','Virement','Payé'),
  (23,15,1350.00,'2027-02-02','2027-02-01','Virement','Payé'),
  (24,15,1350.00,'2027-08-02','2027-08-01','Virement','Payé'),
  (25,16,210.00,'2027-10-02','2027-10-01','LSV','En retard'),
  (26,20,1800.00,'2027-05-02','2027-05-01','Virement','Payé'),
  (27,20,1800.00,'2027-08-15','2027-08-01','Virement','En retard');

-- Contrôle : le nombre de lignes de chaque table
SELECT 'courtier' AS nom_table, COUNT(*) AS nb_lignes FROM courtier
UNION ALL SELECT 'type_assurance' AS nom_table, COUNT(*) AS nb_lignes FROM type_assurance
UNION ALL SELECT 'client' AS nom_table, COUNT(*) AS nb_lignes FROM client
UNION ALL SELECT 'police' AS nom_table, COUNT(*) AS nb_lignes FROM police
UNION ALL SELECT 'sinistre' AS nom_table, COUNT(*) AS nb_lignes FROM sinistre
UNION ALL SELECT 'paiement_prime' AS nom_table, COUNT(*) AS nb_lignes FROM paiement_prime;
