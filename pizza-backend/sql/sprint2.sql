-- A executer UNE fois dans MySQL (base pizza_petes), car ddl-auto=none.
-- Si une commande dit "Duplicate column", la colonne existe deja : passer a la suivante.

-- (Sprint 1) colonne details : necessaire seulement si elle n'existe pas encore
-- (absente du dump du 16/12). Voir aussi sql/ajout-details-ligne-commande.sql
ALTER TABLE ligne_commande ADD COLUMN details VARCHAR(1000) NULL;

-- US3 (profil) et US7 (adresse de livraison par defaut)
ALTER TABLE utilisateur ADD COLUMN telephone VARCHAR(30) NULL;
ALTER TABLE utilisateur ADD COLUMN adresse VARCHAR(255) NULL;

-- US7 : livraison ou retrait (les anciennes commandes passent en RETRAIT)
ALTER TABLE commande ADD COLUMN mode_reception VARCHAR(20) NOT NULL DEFAULT 'RETRAIT';
ALTER TABLE commande ADD COLUMN adresse_livraison VARCHAR(255) NULL;

-- US14 : favoris
CREATE TABLE IF NOT EXISTS favori (
    id INT AUTO_INCREMENT PRIMARY KEY,
    utilisateur_id INT NOT NULL,
    commande_id INT NOT NULL,
    nom VARCHAR(100) NULL,
    date_creation DATETIME NULL,
    UNIQUE KEY uk_favori_user_commande (utilisateur_id, commande_id),
    CONSTRAINT favori_ibfk_1 FOREIGN KEY (utilisateur_id) REFERENCES utilisateur (id),
    CONSTRAINT favori_ibfk_2 FOREIGN KEY (commande_id) REFERENCES commande (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
