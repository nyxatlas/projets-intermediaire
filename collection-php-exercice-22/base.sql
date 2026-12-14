-- Exercice 22 - Creation de la base de donnees (MySQL / MariaDB)
-- A executer une fois, par exemple dans phpMyAdmin (onglet SQL)

CREATE DATABASE IF NOT EXISTS collection_cartes
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_general_ci;

USE collection_cartes;

CREATE TABLE IF NOT EXISTS carte (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT,
    nom VARCHAR(40) NOT NULL,
    extension VARCHAR(10) NOT NULL,
    rarete ENUM('C', 'UC', 'R', 'SR', 'SEC', 'L') NOT NULL,
    quantite SMALLINT UNSIGNED NOT NULL DEFAULT 1,
    prix DECIMAL(8, 2) NOT NULL DEFAULT 0,
    date_ajout DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    -- La meme carte (nom + extension + rarete) ne peut exister qu'une fois
    UNIQUE KEY carte_unique (nom, extension, rarete)
);

-- Quelques cartes pour tester
INSERT INTO carte (nom, extension, rarete, quantite, prix) VALUES
    ('Monkey D. Luffy', 'OP-01', 'L', 1, 4.50),
    ('Roronoa Zoro', 'OP-01', 'SR', 2, 3.00),
    ('Nami', 'OP-01', 'R', 3, 0.80);
