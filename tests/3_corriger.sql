-- Unit 4 · LO3 · Étape 3 sur 4 : corriger les trois défauts, puis relancer 2_executer.sql
-- À lancer une seule fois : une contrainte ne peut pas être ajoutée deux fois.
SET NAMES utf8mb4;
USE grande_bibliotheque;

-- D01 : un e-mail sans @ était accepté
ALTER TABLE inscrit ADD CONSTRAINT ck_inscrit_email CHECK (email_i LIKE '_%@_%._%');

-- D02 : un nom vide était accepté (NOT NULL refuse l'absence, pas le texte vide)
ALTER TABLE inscrit ADD CONSTRAINT ck_inscrit_nom CHECK (CHAR_LENGTH(TRIM(nom_i)) >= 1);

-- D03 : au 3e jour, la fonction faisait déjà payer (< au lieu de <=)
DROP FUNCTION IF EXISTS penalite;
DELIMITER $$
CREATE FUNCTION penalite(p_jours INT) RETURNS DECIMAL(5,2)
DETERMINISTIC NO SQL
BEGIN
  IF p_jours <= 3 THEN
    RETURN 0;
  ELSEIF p_jours * 0.50 > 20 THEN
    RETURN 20;
  ELSE
    RETURN p_jours * 0.50;
  END IF;
END$$
DELIMITER ;
