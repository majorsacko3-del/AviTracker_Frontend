-- Migration MySQL pour les nouveaux champs Lot/Vente.
-- A executer sur la base backend avant de relancer les tests backend.

DELIMITER $$

DROP PROCEDURE IF EXISTS add_column_if_missing $$
CREATE PROCEDURE add_column_if_missing(
  IN table_name_value VARCHAR(64),
  IN column_name_value VARCHAR(64),
  IN column_definition_value TEXT,
  IN after_column_value VARCHAR(64)
)
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM INFORMATION_SCHEMA.COLUMNS
    WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME = table_name_value
      AND COLUMN_NAME = column_name_value
  ) THEN
    SET @ddl = CONCAT(
      'ALTER TABLE `',
      table_name_value,
      '` ADD COLUMN `',
      column_name_value,
      '` ',
      column_definition_value,
      IF(after_column_value IS NULL OR after_column_value = '', '', CONCAT(' AFTER `', after_column_value, '`'))
    );
    PREPARE stmt FROM @ddl;
    EXECUTE stmt;
    DEALLOCATE PREPARE stmt;
  END IF;
END $$

CALL add_column_if_missing('lots', 'prix_achat_unitaire', 'DECIMAL(12,2) NOT NULL DEFAULT 0', 'quantite_initiale') $$
CALL add_column_if_missing('lots', 'date_sortie_prevue', 'DATE NULL', 'date_arrivee') $$
CALL add_column_if_missing('ventes', 'prix_vente_unitaire', 'DECIMAL(12,2) NOT NULL DEFAULT 0', 'quantite_vendue') $$
CALL add_column_if_missing('ventes', 'montant_total', 'DECIMAL(12,2) NOT NULL DEFAULT 0', 'prix_vente_unitaire') $$

DROP PROCEDURE IF EXISTS add_column_if_missing $$

DELIMITER ;

UPDATE ventes
SET montant_total = quantite_vendue * prix_vente_unitaire
WHERE montant_total = 0
  AND prix_vente_unitaire > 0;
