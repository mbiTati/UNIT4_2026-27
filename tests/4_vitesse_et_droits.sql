-- Unit 4 · LO3 · Étape 4 sur 4 : vitesse et droits d'accès
-- À lancer avec un compte administrateur, sur ta machine d'exercice.
SET NAMES utf8mb4;
USE grande_bibliotheque;

-- Vitesse : 50 000 emprunts fictifs dans une table à part
SET SESSION cte_max_recursion_depth = 50000;
DROP TABLE IF EXISTS test_volume;
CREATE TABLE test_volume AS
WITH RECURSIVE n AS (SELECT 1 AS i UNION ALL SELECT i + 1 FROM n WHERE i < 50000)
SELECT i AS id_em, DATE_ADD(DATE '2020-01-01', INTERVAL i % 2500 DAY) AS date_em,
       21 AS delais_em, 1 + i % 2 AS id_i
FROM n;

EXPLAIN SELECT * FROM test_volume WHERE date_em = '2026-10-01';   -- type ALL : toute la table est lue
CREATE INDEX idx_test_volume ON test_volume(date_em);
EXPLAIN SELECT * FROM test_volume WHERE date_em = '2026-10-01';   -- type ref : 20 lignes lues

SET @debut = NOW(6);
SELECT COUNT(*) AS emprunts_du_jour FROM test_volume WHERE date_em = '2026-10-01';
SELECT ROUND(TIMESTAMPDIFF(MICROSECOND, @debut, NOW(6)) / 1000, 1) AS duree_ms;   -- attendu : moins de 2000
DROP TABLE test_volume;

-- Droits : un compte qui peut lire, mais rien changer
DROP USER IF EXISTS 'lecture_biblio'@'localhost';
CREATE USER 'lecture_biblio'@'localhost' IDENTIFIED BY 'Exercice_2027!';
GRANT SELECT ON grande_bibliotheque.livre  TO 'lecture_biblio'@'localhost';
GRANT SELECT ON grande_bibliotheque.auteur TO 'lecture_biblio'@'localhost';
SHOW GRANTS FOR 'lecture_biblio'@'localhost';

-- Connecte-toi ensuite avec lecture_biblio et essaie :
--   SELECT titre_l FROM livre;                      attendu : 3 lignes
--   DELETE FROM livre WHERE id_l = 1;               attendu : erreur 1142
--   SELECT email_i FROM inscrit;                    attendu : erreur 1142
-- Après le test, supprime le compte :
--   DROP USER 'lecture_biblio'@'localhost';
