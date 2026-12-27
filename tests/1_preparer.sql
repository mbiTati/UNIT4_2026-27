-- Unit 4 · LO3 · Étape 1 sur 4 : préparer la campagne de tests
-- À lancer juste après grande_bibliotheque_mysql.sql (base d'EXERCICE uniquement).
SET NAMES utf8mb4;
USE grande_bibliotheque;

-- Le carnet de tests : une ligne par test exécuté
DROP TABLE IF EXISTS test_resultat;
CREATE TABLE test_resultat (
  id_test  CHAR(4)      PRIMARY KEY,
  exigence VARCHAR(5)   NOT NULL,
  famille  VARCHAR(20)  NOT NULL,
  objectif VARCHAR(100) NOT NULL,
  attendu  VARCHAR(40)  NOT NULL,
  obtenu   VARCHAR(40)  NULL,
  verdict  VARCHAR(10)  NOT NULL
) ENGINE=InnoDB;

-- Une case de passage : la dernière valeur lue par un test
DROP TABLE IF EXISTS test_lu;
CREATE TABLE test_lu (valeur VARCHAR(40) NULL) ENGINE=InnoDB;

DROP PROCEDURE IF EXISTS noter;
DROP PROCEDURE IF EXISTS tester_action;
DROP PROCEDURE IF EXISTS tester_valeur;
DROP FUNCTION  IF EXISTS penalite;

DELIMITER $$
-- Compare l'attendu et l'obtenu, puis écrit la ligne du carnet
CREATE PROCEDURE noter(IN p_id CHAR(4), IN p_ex VARCHAR(5), IN p_famille VARCHAR(20),
                       IN p_objectif VARCHAR(100), IN p_attendu VARCHAR(40), IN p_obtenu VARCHAR(40))
BEGIN
  REPLACE INTO test_resultat
  VALUES (p_id, p_ex, p_famille, p_objectif, p_attendu, p_obtenu,
          IF(p_attendu <=> p_obtenu, 'RÉUSSI', 'ÉCHOUÉ'));
END$$

-- Essaie une action, note le numéro d'erreur (ou « accepté »), puis annule tout
CREATE PROCEDURE tester_action(IN p_id CHAR(4), IN p_ex VARCHAR(5), IN p_famille VARCHAR(20),
                               IN p_objectif VARCHAR(100), IN p_sql TEXT, IN p_attendu VARCHAR(40))
BEGIN
  DECLARE v_erreur INT DEFAULT 0;
  BEGIN
    DECLARE CONTINUE HANDLER FOR SQLEXCEPTION
      GET DIAGNOSTICS CONDITION 1 v_erreur = MYSQL_ERRNO;
    START TRANSACTION;
    SET @requete = p_sql;
    PREPARE essai FROM @requete;
    EXECUTE essai;
    DEALLOCATE PREPARE essai;
  END;
  ROLLBACK;
  CALL noter(p_id, p_ex, p_famille, p_objectif, p_attendu,
             IF(v_erreur = 0, 'accepté', CONCAT('erreur ', v_erreur)));
END$$

-- Lit UNE valeur (requête d'une ligne et d'une colonne) et la compare à l'attendu
CREATE PROCEDURE tester_valeur(IN p_id CHAR(4), IN p_ex VARCHAR(5), IN p_famille VARCHAR(20),
                               IN p_objectif VARCHAR(100), IN p_sql TEXT, IN p_attendu VARCHAR(40))
BEGIN
  DECLARE v_obtenu VARCHAR(40);
  DELETE FROM test_lu;
  SET @requete = CONCAT('INSERT INTO test_lu SELECT CAST((', p_sql, ') AS CHAR)');
  PREPARE essai FROM @requete;
  EXECUTE essai;
  DEALLOCATE PREPARE essai;
  SELECT valeur INTO v_obtenu FROM test_lu;
  CALL noter(p_id, p_ex, p_famille, p_objectif, p_attendu, v_obtenu);
END$$

-- La fonction livrée par le développeur : c'est elle que l'on teste en boîte blanche
CREATE FUNCTION penalite(p_jours INT) RETURNS DECIMAL(5,2)
DETERMINISTIC NO SQL
BEGIN
  IF p_jours < 3 THEN
    RETURN 0;
  ELSEIF p_jours * 0.50 > 20 THEN
    RETURN 20;
  ELSE
    RETURN p_jours * 0.50;
  END IF;
END$$
DELIMITER ;
