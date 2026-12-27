-- Unit 4 · LO3 · Étape 2 sur 4 : exécuter les 32 tests
-- Relançable autant de fois que nécessaire : chaque essai est annulé.
SET NAMES utf8mb4;
USE grande_bibliotheque;

-- MySQL et MariaDB n'ont pas le même numéro pour un CHECK refusé
SET @ck = IF(VERSION() LIKE '%MariaDB%', 'erreur 4025', 'erreur 3819');
DELETE FROM test_resultat;

-- A. Structure (boîte blanche)
CALL tester_valeur('T01','ES1','Structure','La base contient 9 tables',
 "SELECT COUNT(*) FROM information_schema.TABLES WHERE TABLE_SCHEMA = 'grande_bibliotheque' AND TABLE_NAME NOT LIKE 'test%'", '9');
CALL tester_valeur('T02','ES1','Structure','La base contient 8 clés étrangères',
 "SELECT COUNT(*) FROM information_schema.REFERENTIAL_CONSTRAINTS WHERE CONSTRAINT_SCHEMA = 'grande_bibliotheque'", '8');
CALL tester_valeur('T03','ES1','Structure','Aucune table sans clé primaire',
 "SELECT COUNT(*) FROM information_schema.TABLES t LEFT JOIN information_schema.TABLE_CONSTRAINTS c ON c.TABLE_SCHEMA = t.TABLE_SCHEMA AND c.TABLE_NAME = t.TABLE_NAME AND c.CONSTRAINT_TYPE = 'PRIMARY KEY' WHERE t.TABLE_SCHEMA = 'grande_bibliotheque' AND t.TABLE_NAME NOT LIKE 'test%' AND c.CONSTRAINT_NAME IS NULL", '0');
CALL tester_valeur('T04','ES8','Structure','Un index existe sur la date d''emprunt',
 "SELECT COUNT(DISTINCT INDEX_NAME) FROM information_schema.STATISTICS WHERE TABLE_SCHEMA = 'grande_bibliotheque' AND TABLE_NAME = 'emprunt' AND COLUMN_NAME = 'date_em'", '1');

-- B. Validation (boîte noire, valeurs limites)
CALL tester_action('T05','ES2','Validation','Année 1449, juste avant la borne',  "INSERT INTO livre (titre_l, annee_l, id_t) VALUES ('Test', 1449, 1)", @ck);
CALL tester_action('T06','ES2','Validation','Année 1450, borne basse',           "INSERT INTO livre (titre_l, annee_l, id_t) VALUES ('Test', 1450, 1)", 'accepté');
CALL tester_action('T07','ES2','Validation','Année 2100, borne haute',           "INSERT INTO livre (titre_l, annee_l, id_t) VALUES ('Test', 2100, 1)", 'accepté');
CALL tester_action('T08','ES2','Validation','Année 2101, juste après la borne',  "INSERT INTO livre (titre_l, annee_l, id_t) VALUES ('Test', 2101, 1)", @ck);
CALL tester_action('T09','ES3','Validation','Délai de 0 jour',  "INSERT INTO emprunt (date_em, delais_em, id_i, ref_e) VALUES ('2027-03-31', 0, 1, 'MIS-02')",  @ck);
CALL tester_action('T10','ES3','Validation','Délai de 1 jour',  "INSERT INTO emprunt (date_em, delais_em, id_i, ref_e) VALUES ('2027-03-31', 1, 1, 'MIS-02')",  'accepté');
CALL tester_action('T11','ES3','Validation','Délai de 60 jours',"INSERT INTO emprunt (date_em, delais_em, id_i, ref_e) VALUES ('2027-03-31', 60, 1, 'MIS-02')", 'accepté');
CALL tester_action('T12','ES3','Validation','Délai de 61 jours',"INSERT INTO emprunt (date_em, delais_em, id_i, ref_e) VALUES ('2027-03-31', 61, 1, 'MIS-02')", @ck);
CALL tester_action('T13','ES4','Validation','E-mail déjà utilisé', "INSERT INTO inscrit (nom_i, prenom_i, email_i) VALUES ('Test', 'Un', 'l.rochat@example.ch')", 'erreur 1062');
CALL tester_action('T14','ES4','Validation','E-mail absent',       "INSERT INTO inscrit (nom_i, prenom_i, email_i) VALUES ('Test', 'Un', NULL)", 'erreur 1048');
CALL tester_action('T15','ES4','Validation','E-mail sans @',       "INSERT INTO inscrit (nom_i, prenom_i, email_i) VALUES ('Test', 'Un', 'lina')", @ck);
CALL tester_action('T16','ES5','Validation','Nom vide',            "INSERT INTO inscrit (nom_i, prenom_i, email_i) VALUES ('', 'Un', 'un@example.ch')", @ck);

-- C. Cohérence (intégrité référentielle)
CALL tester_action('T17','ES6','Cohérence','Emprunt d''un inscrit inconnu',    "INSERT INTO emprunt (date_em, id_i, ref_e) VALUES ('2027-03-31', 999, 'MIS-02')", 'erreur 1452');
CALL tester_action('T18','ES6','Cohérence','Emprunt d''un exemplaire inconnu', "INSERT INTO emprunt (date_em, id_i, ref_e) VALUES ('2027-03-31', 1, 'ZZZ-99')", 'erreur 1452');
CALL tester_action('T19','ES6','Cohérence','Supprimer un exemplaire emprunté', "DELETE FROM exemplaire WHERE ref_e = 'MIS-01'", 'erreur 1451');
CALL tester_action('T20','ES6','Cohérence','Supprimer un exemplaire jamais emprunté', "DELETE FROM exemplaire WHERE ref_e = 'SAI-01'", 'accepté');

-- D. Fonctions attendues par le client (boîte noire)
CALL tester_action('T21','EU1','Fonctionnel','Enregistrer un emprunt normal', "INSERT INTO emprunt (date_em, id_i, ref_e) VALUES ('2027-03-31', 2, 'MIS-02')", 'accepté');
CALL tester_valeur('T22','EU2','Fonctionnel','Retour prévu : 1er mars + 21 jours',
 "SELECT DATE_ADD(date_em, INTERVAL delais_em DAY) FROM emprunt WHERE id_em = 1", '2027-03-22');
CALL tester_valeur('T23','EU3','Fonctionnel','Retards au 22 mars, dernier jour permis',
 "SELECT COUNT(*) FROM emprunt WHERE DATEDIFF('2027-03-22', date_em) > delais_em", '0');
CALL tester_valeur('T24','EU3','Fonctionnel','Retards au 23 mars, premier jour de retard',
 "SELECT COUNT(*) FROM emprunt WHERE DATEDIFF('2027-03-23', date_em) > delais_em", '1');

-- E. Une œuvre anonyme reste visible : il faut la créer, lire, puis annuler
START TRANSACTION;
INSERT INTO livre (titre_l, annee_l, id_t) VALUES ('Contes sans auteur', 1700, 3);
SELECT COUNT(*) INTO @obtenu
FROM livre l LEFT JOIN rediger r ON r.id_l = l.id_l LEFT JOIN auteur a ON a.id_a = r.id_a
WHERE l.titre_l = 'Contes sans auteur';
ROLLBACK;
CALL noter('T25','EU4','Fonctionnel','Une œuvre anonyme apparaît dans la recherche','1',@obtenu);

-- F. Une transaction annulée ne laisse aucune trace
SELECT COUNT(*) INTO @avant FROM emprunt;
START TRANSACTION;
INSERT INTO emprunt (date_em, id_i, ref_e) VALUES ('2027-03-31', 1, 'MIS-02');
INSERT INTO emprunt (date_em, id_i, ref_e) VALUES ('2027-03-31', 1, 'SAI-01');
ROLLBACK;
SELECT COUNT(*) - @avant INTO @obtenu FROM emprunt;
CALL noter('T26','ES7','Fonctionnel','Après ROLLBACK, aucun emprunt en plus','0',@obtenu);

-- G. La fonction penalite, branche par branche (boîte blanche)
CALL tester_valeur('T27','ES9','Boîte blanche','Pénalité pour 0 jour',   "SELECT penalite(0)", '0.00');
CALL tester_valeur('T28','ES9','Boîte blanche','Pénalité pour 2 jours',  "SELECT penalite(2)", '0.00');
CALL tester_valeur('T29','ES9','Boîte blanche','Pénalité pour 3 jours, fin de la tolérance', "SELECT penalite(3)", '0.00');
CALL tester_valeur('T30','ES9','Boîte blanche','Pénalité pour 4 jours',  "SELECT penalite(4)", '2.00');
CALL tester_valeur('T31','ES9','Boîte blanche','Pénalité pour 40 jours, maximum atteint', "SELECT penalite(40)", '20.00');
CALL tester_valeur('T32','ES9','Boîte blanche','Pénalité pour 41 jours, maximum dépassé', "SELECT penalite(41)", '20.00');

-- Le carnet, puis la matrice de traçabilité, puis le bilan
SELECT id_test, exigence, objectif, attendu, obtenu, verdict FROM test_resultat ORDER BY id_test;
SELECT exigence, COUNT(*) AS tests, SUM(verdict = 'RÉUSSI') AS reussis, SUM(verdict = 'ÉCHOUÉ') AS echoues,
       GROUP_CONCAT(id_test ORDER BY id_test SEPARATOR ', ') AS liste
FROM test_resultat GROUP BY exigence ORDER BY exigence;
SELECT COUNT(*) AS tests, SUM(verdict = 'RÉUSSI') AS reussis, SUM(verdict = 'ÉCHOUÉ') AS echoues FROM test_resultat;
