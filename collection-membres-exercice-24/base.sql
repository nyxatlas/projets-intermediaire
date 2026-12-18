-- Exercice 24 - Creation de la base de donnees (MySQL / MariaDB)
-- A executer une fois, par exemple dans phpMyAdmin (onglet SQL)

CREATE DATABASE IF NOT EXISTS collection_membres
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_general_ci;

USE collection_membres;

-- Table des membres (la meme que dans l'exercice 23)
CREATE TABLE IF NOT EXISTS utilisateur (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT,
    pseudo VARCHAR(16) NOT NULL,
    email VARCHAR(255) NOT NULL,
    mot_de_passe VARCHAR(255) NOT NULL,
    date_inscription DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    derniere_connexion DATETIME NULL,
    PRIMARY KEY (id),
    UNIQUE KEY pseudo_unique (pseudo),
    UNIQUE KEY email_unique (email)
) ENGINE = InnoDB;

-- Table des cartes : chaque carte appartient a UN membre (relation 1 membre -> N cartes)
CREATE TABLE IF NOT EXISTS carte (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT,
    utilisateur_id INT UNSIGNED NOT NULL,
    nom VARCHAR(40) NOT NULL,
    extension VARCHAR(10) NOT NULL,
    rarete ENUM('C', 'UC', 'R', 'SR', 'SEC', 'L') NOT NULL,
    quantite SMALLINT UNSIGNED NOT NULL DEFAULT 1,
    prix DECIMAL(8, 2) NOT NULL DEFAULT 0,
    date_ajout DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    -- Un membre ne peut pas avoir deux fois la meme carte, mais deux membres peuvent avoir la meme
    UNIQUE KEY carte_unique (utilisateur_id, nom, extension, rarete),
    -- Cle etrangere : utilisateur_id doit exister dans la table utilisateur.
    -- ON DELETE CASCADE : si un membre est supprime, ses cartes le sont aussi.
    CONSTRAINT fk_carte_utilisateur FOREIGN KEY (utilisateur_id)
        REFERENCES utilisateur (id) ON DELETE CASCADE
) ENGINE = InnoDB;
