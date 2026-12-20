-- A executer UNE fois dans MySQL (base pizza_petes), car ddl-auto=none.
ALTER TABLE ligne_commande ADD COLUMN details VARCHAR(1000) NULL;
