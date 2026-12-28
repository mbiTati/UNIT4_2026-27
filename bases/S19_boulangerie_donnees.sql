-- ==============================================================
-- Unité 4 · Point 2.3 · Données de la boulangerie de luxe
-- Crée d’abord ta base « boulangerie » et ses tables, avec les noms du dictionnaire.
-- Ensuite seulement, exécute ce fichier. Personnes et adresses inventées.
-- ==============================================================
SET NAMES utf8mb4;
USE boulangerie;

INSERT INTO categorie (id_categorie, nom_categorie, description) VALUES
  (1,'Pains artisanaux','Pains au levain et spécialités'),
  (2,'Viennoiseries','Croissants, brioches et feuilletages'),
  (3,'Pâtisseries fines','Gâteaux et entremets haut de gamme'),
  (4,'Pièces montées','Créations sur mesure pour événements'),
  (5,'Chocolaterie','Pralines et tablettes artisanales');

INSERT INTO produit (id_produit, id_categorie, nom_produit, prix_unitaire, disponible, temps_preparation_min, allergenes) VALUES
  (1,1,'Pain au levain tradition',6.50,1,240,'Gluten'),
  (2,1,'Pain aux noix et figues',8.90,1,280,'Gluten, Fruits à coque'),
  (3,1,'Focaccia romarin',7.50,1,180,'Gluten'),
  (4,2,'Croissant pur beurre',3.50,1,120,'Gluten, Lait, Oeufs'),
  (5,2,'Pain au chocolat',4.20,1,120,'Gluten, Lait, Oeufs, Soja'),
  (6,2,'Brioche feuilletée',4.80,1,150,'Gluten, Lait, Oeufs'),
  (7,3,'Tarte au citron meringuée',42.00,1,180,'Gluten, Lait, Oeufs'),
  (8,3,'Opéra grand cru',55.00,1,240,'Gluten, Lait, Oeufs, Fruits à coque'),
  (9,3,'Fraisier saison',48.00,1,200,'Gluten, Lait, Oeufs'),
  (10,3,'Millefeuille vanille',38.00,1,160,'Gluten, Lait, Oeufs'),
  (11,4,'Pièce montée classique (30 pers.)',320.00,1,480,'Gluten, Lait, Oeufs, Fruits à coque'),
  (12,4,'Wedding cake 3 étages',580.00,1,720,'Gluten, Lait, Oeufs'),
  (13,5,'Boîte 12 pralines',32.00,1,90,'Lait, Soja, Fruits à coque'),
  (14,5,'Tablette noir 72%',12.50,1,60,'Soja'),
  (15,5,'Coffret découverte (24 pcs)',58.00,1,120,'Lait, Soja, Fruits à coque');

INSERT INTO ingredient (id_ingredient, nom_ingredient, unite, prix_kg, bio, allergene_principal) VALUES
  (1,'Farine T65','kg',2.80,1,'Gluten'),
  (2,'Beurre fermier','kg',18.50,1,'Lait'),
  (3,'Oeufs fermiers','pièce',0.85,1,'Oeufs'),
  (4,'Sucre de canne','kg',4.20,1,NULL),
  (5,'Chocolat noir 70%','kg',42.00,0,'Soja'),
  (6,'Crème fraîche','litre',8.50,1,'Lait'),
  (7,'Levain naturel','kg',1.50,1,'Gluten'),
  (8,'Noix du Perigord','kg',28.00,0,'Fruits à coque'),
  (9,'Fraises Suisses','kg',15.00,1,NULL),
  (10,'Citrons Menton','kg',6.50,0,NULL),
  (11,'Vanille Bourbon','gousse',8.00,0,NULL),
  (12,'Amandes Marcona','kg',32.00,0,'Fruits à coque'),
  (13,'Romarin frais','botte',3.50,1,NULL),
  (14,'Figues séchées','kg',22.00,0,NULL),
  (15,'Praliné noisette','kg',35.00,0,'Fruits à coque');

INSERT INTO produit_ingredient (id_produit, id_ingredient, quantite) VALUES
  (1,1,0.500),
  (1,7,0.100),
  (1,4,0.020),
  (2,1,0.450),
  (2,7,0.080),
  (2,8,0.150),
  (2,14,0.100),
  (3,1,0.350),
  (3,13,0.030),
  (3,4,0.010),
  (4,1,0.200),
  (4,2,0.150),
  (4,3,2),
  (4,4,0.030),
  (5,1,0.200),
  (5,2,0.120),
  (5,3,2),
  (5,5,0.080),
  (6,1,0.250),
  (6,2,0.200),
  (6,3,3),
  (6,4,0.050),
  (7,1,0.180),
  (7,2,0.150),
  (7,3,4),
  (7,4,0.120),
  (7,10,0.200),
  (8,1,0.120),
  (8,2,0.180),
  (8,3,6),
  (8,5,0.300),
  (8,12,0.100),
  (8,6,0.200),
  (9,1,0.150),
  (9,2,0.180),
  (9,3,5),
  (9,6,0.300),
  (9,9,0.400),
  (9,4,0.100),
  (10,1,0.200),
  (10,2,0.250),
  (10,3,4),
  (10,6,0.200),
  (10,11,1),
  (10,4,0.080),
  (13,5,0.200),
  (13,6,0.100),
  (13,15,0.150),
  (13,2,0.050),
  (14,5,0.300),
  (14,4,0.050),
  (15,5,0.400),
  (15,6,0.150),
  (15,15,0.200),
  (15,12,0.100);

INSERT INTO client (id_client, nom, prenom, email, telephone, ville, client_regulier) VALUES
  (1,'Dufour','Isabelle','isabelle.dufour@example.ch','079 000 00 01','Lausanne',1),
  (2,'Meylan','François','f.meylan@example.ch','079 000 00 02','Pully',1),
  (3,'Oliveira','Sofia','sofia.oliveira@example.ch','079 000 00 03','Lausanne',0),
  (4,'Zimmermann','Urs','urs.zimm@example.ch','079 000 00 04','Morges',0),
  (5,'Chen','Wei','wei.chen@example.ch','079 000 00 05','Lausanne',1),
  (6,'Müller','Catherine','c.muller@example.ch','079 000 00 06','Lutry',1),
  (7,'Hôtel des Quais','Service traiteur','traiteur@example.ch','079 000 00 07','Lausanne',1),
  (8,'Restaurant du Pont','Cuisine','cuisine@example.ch','079 000 00 08','Lausanne',0),
  (9,'Tartini','Elena','elena.tartini@example.ch','079 000 00 09','Renens',0),
  (10,'Berthoud','Alain','alain.berthoud@example.ch','079 000 00 10','Lausanne',1);

INSERT INTO commande (id_commande, id_client, id_produit, quantite, date_commande, date_livraison, personnalisation, montant_total, statut) VALUES
  (1,1,4,6,'2027-06-01','2027-06-02',NULL,21.00,'Livrée'),
  (2,1,1,2,'2027-06-01','2027-06-02',NULL,13.00,'Livrée'),
  (3,2,8,1,'2027-06-05','2027-06-08','Inscription Happy Birthday',55.00,'Livrée'),
  (4,3,7,1,'2027-06-10','2027-06-12',NULL,42.00,'Livrée'),
  (5,4,13,2,'2027-06-15','2027-06-16','Emballage cadeau',64.00,'Livrée'),
  (6,5,11,1,'2027-06-20','2027-06-28','30 personnes, thème tropical',320.00,'Livrée'),
  (7,5,15,3,'2027-07-01','2027-07-02',NULL,174.00,'Livrée'),
  (8,6,9,1,'2027-07-05','2027-07-07','Sans lactose si possible',48.00,'Livrée'),
  (9,7,12,1,'2027-07-10','2027-07-20','Wedding cake blanc et or, 80 parts',580.00,'Livrée'),
  (10,7,4,50,'2027-07-15','2027-07-16','Petit-déjeuner hôtel',175.00,'Livrée'),
  (11,7,5,30,'2027-07-15','2027-07-16','Petit-déjeuner hôtel',126.00,'Livrée'),
  (12,8,1,5,'2027-08-01','2027-08-02',NULL,32.50,'Livrée'),
  (13,8,3,3,'2027-08-01','2027-08-02',NULL,22.50,'Livrée'),
  (14,9,10,1,'2027-08-10','2027-08-12',NULL,38.00,'Livrée'),
  (15,10,13,1,'2027-08-15','2027-08-16',NULL,32.00,'Livrée'),
  (16,10,14,3,'2027-08-15','2027-08-16',NULL,37.50,'Livrée'),
  (17,1,4,10,'2027-09-01','2027-09-02',NULL,35.00,'En préparation'),
  (18,2,11,1,'2027-09-05','2027-09-15','Anniversaire 50 ans, thème jazz',320.00,'En attente'),
  (19,5,8,2,'2027-09-10','2027-09-14','Coffret entreprise',110.00,'En attente'),
  (20,7,4,40,'2027-09-12','2027-09-13','Brunch dimanche',140.00,'En préparation');

-- Contrôle : le nombre de lignes de chaque table
SELECT 'categorie' AS nom_table, COUNT(*) AS nb_lignes FROM categorie
UNION ALL SELECT 'produit' AS nom_table, COUNT(*) AS nb_lignes FROM produit
UNION ALL SELECT 'ingredient' AS nom_table, COUNT(*) AS nb_lignes FROM ingredient
UNION ALL SELECT 'produit_ingredient' AS nom_table, COUNT(*) AS nb_lignes FROM produit_ingredient
UNION ALL SELECT 'client' AS nom_table, COUNT(*) AS nb_lignes FROM client
UNION ALL SELECT 'commande' AS nom_table, COUNT(*) AS nb_lignes FROM commande;
