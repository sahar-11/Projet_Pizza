-- phpMyAdmin SQL Dump
-- version 5.2.3
-- https://www.phpmyadmin.net/
--
-- Hôte : 127.0.0.1
-- Généré le : dim. 20 déc. 2026 à 21:36
-- Version du serveur : 10.11.20-MariaDB
-- Version de PHP : 8.2.37

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Base de données : `bd_pizzapetes`
--

-- --------------------------------------------------------

--
-- Structure de la table `commande`
--

CREATE TABLE `commande` (
  `id` int(11) NOT NULL,
  `utilisateur_id` int(11) NOT NULL,
  `date_commande` datetime DEFAULT current_timestamp(),
  `total` decimal(10,2) NOT NULL,
  `statut` varchar(30) DEFAULT 'EN_ATTENTE',
  `mode_reception` varchar(20) NOT NULL DEFAULT 'RETRAIT',
  `adresse_livraison` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `commande`
--

INSERT INTO `commande` (`id`, `utilisateur_id`, `date_commande`, `total`, `statut`, `mode_reception`, `adresse_livraison`) VALUES
(1, 3, '2026-12-03 18:36:24', 23.00, 'EN_ATTENTE', 'RETRAIT', NULL),
(2, 5, '2026-12-04 12:24:07', 14.00, 'EN_ATTENTE', 'RETRAIT', NULL),
(3, 6, '2026-12-20 15:11:21', 48.00, 'EN_ATTENTE', 'RETRAIT', NULL);

-- --------------------------------------------------------

--
-- Structure de la table `favori`
--

CREATE TABLE `favori` (
  `id` int(11) NOT NULL,
  `utilisateur_id` int(11) NOT NULL,
  `commande_id` int(11) NOT NULL,
  `nom` varchar(100) DEFAULT NULL,
  `date_creation` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Structure de la table `garniture`
--

CREATE TABLE `garniture` (
  `id` int(11) NOT NULL,
  `nom` varchar(100) NOT NULL,
  `prix_supplement` decimal(8,2) DEFAULT 0.00
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `garniture`
--

INSERT INTO `garniture` (`id`, `nom`, `prix_supplement`) VALUES
(1, 'Champignons', 2.00),
(2, 'peperoni', 2.50),
(3, 'Olives', 1.50),
(4, 'poivrons', 1.50),
(5, 'basilic', 1.00);

-- --------------------------------------------------------

--
-- Structure de la table `ligne_commande`
--

CREATE TABLE `ligne_commande` (
  `id` int(11) NOT NULL,
  `commande_id` int(11) NOT NULL,
  `produit_id` int(11) NOT NULL,
  `taille_id` int(11) NOT NULL,
  `quantite` int(11) NOT NULL,
  `prix_unitaire` decimal(10,2) NOT NULL,
  `details` varchar(1000) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `ligne_commande`
--

INSERT INTO `ligne_commande` (`id`, `commande_id`, `produit_id`, `taille_id`, `quantite`, `prix_unitaire`, `details`) VALUES
(1, 1, 5, 3, 1, 23.00, NULL),
(2, 2, 5, 2, 1, 14.00, NULL),
(3, 3, 5, 3, 1, 27.50, 'Pâte : Fine | Sauce : Crème | Garnitures : Mozzarella (extra), Pepperoni, Cheddar (extra)'),
(4, 3, 5, 1, 1, 20.50, 'Pâte : Classique | Sauce : Pesto | Garnitures : Feta, Burrata, Merguez, Champignons (léger)');

-- --------------------------------------------------------

--
-- Structure de la table `ligne_panier`
--

CREATE TABLE `ligne_panier` (
  `id` int(11) NOT NULL,
  `panier_id` int(11) NOT NULL,
  `produit_id` int(11) NOT NULL,
  `taille_id` int(11) NOT NULL,
  `quantite` int(11) NOT NULL DEFAULT 1,
  `prix_unitaire` decimal(10,2) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `ligne_panier`
--

INSERT INTO `ligne_panier` (`id`, `panier_id`, `produit_id`, `taille_id`, `quantite`, `prix_unitaire`) VALUES
(1, 1, 5, 3, 1, 23.00),
(2, 2, 5, 2, 1, 14.00);

-- --------------------------------------------------------

--
-- Structure de la table `ligne_panier_garniture`
--

CREATE TABLE `ligne_panier_garniture` (
  `ligne_panier_id` int(11) NOT NULL,
  `garniture_id` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `ligne_panier_garniture`
--

INSERT INTO `ligne_panier_garniture` (`ligne_panier_id`, `garniture_id`) VALUES
(1, 2),
(1, 4),
(1, 5);

-- --------------------------------------------------------

--
-- Structure de la table `panier`
--

CREATE TABLE `panier` (
  `id` int(11) NOT NULL,
  `utilisateur_id` int(11) NOT NULL,
  `date_creation` datetime DEFAULT current_timestamp(),
  `statut` varchar(30) DEFAULT 'EN_COURS'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `panier`
--

INSERT INTO `panier` (`id`, `utilisateur_id`, `date_creation`, `statut`) VALUES
(1, 3, '2026-12-03 18:36:24', 'VALIDE'),
(2, 5, '2026-12-04 12:24:07', 'VALIDE');

-- --------------------------------------------------------

--
-- Structure de la table `produit`
--

CREATE TABLE `produit` (
  `id` int(11) NOT NULL,
  `nom` varchar(100) NOT NULL,
  `description` text DEFAULT NULL,
  `prix` decimal(8,2) NOT NULL,
  `disponible` tinyint(1) DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `produit`
--

INSERT INTO `produit` (`id`, `nom`, `description`, `prix`, `disponible`) VALUES
(1, 'Margherita', 'Tomate et mozzarella et basilic frais', 20.00, 1),
(2, 'Pepperoni', 'Tomate et mozzarella et Pepperoni', 15.00, 1),
(3, 'Royal', 'Pepperoni et olive et chambignion', 17.00, 1),
(4, 'Vegétarienne ', 'Poivrons et chambignion et olive', 17.00, 1),
(5, 'Pizza personnalisée', 'Pizza composée par le client', 0.00, 1);

-- --------------------------------------------------------

--
-- Structure de la table `taille`
--

CREATE TABLE `taille` (
  `id` int(11) NOT NULL,
  `nom` varchar(50) NOT NULL,
  `supplement` decimal(8,2) DEFAULT 0.00
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `taille`
--

INSERT INTO `taille` (`id`, `nom`, `supplement`) VALUES
(1, 'Petite', 10.00),
(2, 'Moyenne', 14.00),
(3, 'Grande', 18.00);

-- --------------------------------------------------------

--
-- Structure de la table `utilisateur`
--

CREATE TABLE `utilisateur` (
  `id` int(11) NOT NULL,
  `nom` varchar(100) NOT NULL,
  `prenom` varchar(100) NOT NULL,
  `email` varchar(150) NOT NULL,
  `mot_de_passe` varchar(255) NOT NULL,
  `telephone` varchar(30) DEFAULT NULL,
  `adresse` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `utilisateur`
--

INSERT INTO `utilisateur` (`id`, `nom`, `prenom`, `email`, `mot_de_passe`, `telephone`, `adresse`) VALUES
(1, 'tassnim', 'maatougi', 'tassnim@gmail.com', '12345678', NULL, NULL),
(2, 'takoua', 'kochbati', 'takoua@gmail.com', '12345678', NULL, NULL),
(3, 'arij', 'theljeni', 'arij@gmail.com', '11447788', NULL, NULL),
(4, 'eya', 'chebi', 'eya@gmail.com', '12345678', NULL, NULL),
(5, 'yomna', 'khtrchi', 'yomna@gmail.com', '12345678', NULL, NULL),
(6, 'Bouali', 'Farah', 'farah@gmail.com', 'farahfarah', NULL, NULL);

--
-- Index pour les tables déchargées
--

--
-- Index pour la table `commande`
--
ALTER TABLE `commande`
  ADD PRIMARY KEY (`id`),
  ADD KEY `utilisateur_id` (`utilisateur_id`);

--
-- Index pour la table `favori`
--
ALTER TABLE `favori`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uk_favori_user_commande` (`utilisateur_id`,`commande_id`),
  ADD KEY `favori_ibfk_2` (`commande_id`);

--
-- Index pour la table `garniture`
--
ALTER TABLE `garniture`
  ADD PRIMARY KEY (`id`);

--
-- Index pour la table `ligne_commande`
--
ALTER TABLE `ligne_commande`
  ADD PRIMARY KEY (`id`),
  ADD KEY `commande_id` (`commande_id`),
  ADD KEY `produit_id` (`produit_id`),
  ADD KEY `taille_id` (`taille_id`);

--
-- Index pour la table `ligne_panier`
--
ALTER TABLE `ligne_panier`
  ADD PRIMARY KEY (`id`),
  ADD KEY `panier_id` (`panier_id`),
  ADD KEY `produit_id` (`produit_id`),
  ADD KEY `taille_id` (`taille_id`);

--
-- Index pour la table `ligne_panier_garniture`
--
ALTER TABLE `ligne_panier_garniture`
  ADD PRIMARY KEY (`ligne_panier_id`,`garniture_id`),
  ADD KEY `garniture_id` (`garniture_id`);

--
-- Index pour la table `panier`
--
ALTER TABLE `panier`
  ADD PRIMARY KEY (`id`),
  ADD KEY `utilisateur_id` (`utilisateur_id`);

--
-- Index pour la table `produit`
--
ALTER TABLE `produit`
  ADD PRIMARY KEY (`id`);

--
-- Index pour la table `taille`
--
ALTER TABLE `taille`
  ADD PRIMARY KEY (`id`);

--
-- Index pour la table `utilisateur`
--
ALTER TABLE `utilisateur`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `email` (`email`);

--
-- AUTO_INCREMENT pour les tables déchargées
--

--
-- AUTO_INCREMENT pour la table `commande`
--
ALTER TABLE `commande`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT pour la table `favori`
--
ALTER TABLE `favori`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT pour la table `garniture`
--
ALTER TABLE `garniture`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT pour la table `ligne_commande`
--
ALTER TABLE `ligne_commande`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT pour la table `ligne_panier`
--
ALTER TABLE `ligne_panier`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT pour la table `panier`
--
ALTER TABLE `panier`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT pour la table `produit`
--
ALTER TABLE `produit`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT pour la table `taille`
--
ALTER TABLE `taille`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT pour la table `utilisateur`
--
ALTER TABLE `utilisateur`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- Contraintes pour les tables déchargées
--

--
-- Contraintes pour la table `commande`
--
ALTER TABLE `commande`
  ADD CONSTRAINT `commande_ibfk_1` FOREIGN KEY (`utilisateur_id`) REFERENCES `utilisateur` (`id`);

--
-- Contraintes pour la table `favori`
--
ALTER TABLE `favori`
  ADD CONSTRAINT `favori_ibfk_1` FOREIGN KEY (`utilisateur_id`) REFERENCES `utilisateur` (`id`),
  ADD CONSTRAINT `favori_ibfk_2` FOREIGN KEY (`commande_id`) REFERENCES `commande` (`id`);

--
-- Contraintes pour la table `ligne_commande`
--
ALTER TABLE `ligne_commande`
  ADD CONSTRAINT `ligne_commande_ibfk_1` FOREIGN KEY (`commande_id`) REFERENCES `commande` (`id`),
  ADD CONSTRAINT `ligne_commande_ibfk_2` FOREIGN KEY (`produit_id`) REFERENCES `produit` (`id`),
  ADD CONSTRAINT `ligne_commande_ibfk_3` FOREIGN KEY (`taille_id`) REFERENCES `taille` (`id`);

--
-- Contraintes pour la table `ligne_panier`
--
ALTER TABLE `ligne_panier`
  ADD CONSTRAINT `ligne_panier_ibfk_1` FOREIGN KEY (`panier_id`) REFERENCES `panier` (`id`),
  ADD CONSTRAINT `ligne_panier_ibfk_2` FOREIGN KEY (`produit_id`) REFERENCES `produit` (`id`),
  ADD CONSTRAINT `ligne_panier_ibfk_3` FOREIGN KEY (`taille_id`) REFERENCES `taille` (`id`);

--
-- Contraintes pour la table `ligne_panier_garniture`
--
ALTER TABLE `ligne_panier_garniture`
  ADD CONSTRAINT `ligne_panier_garniture_ibfk_1` FOREIGN KEY (`ligne_panier_id`) REFERENCES `ligne_panier` (`id`),
  ADD CONSTRAINT `ligne_panier_garniture_ibfk_2` FOREIGN KEY (`garniture_id`) REFERENCES `garniture` (`id`);

--
-- Contraintes pour la table `panier`
--
ALTER TABLE `panier`
  ADD CONSTRAINT `panier_ibfk_1` FOREIGN KEY (`utilisateur_id`) REFERENCES `utilisateur` (`id`);
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
