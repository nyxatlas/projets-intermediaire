-- Exercice 23 - Creation de la base de donnees (MySQL / MariaDB)
-- A executer une fois, par exemple dans phpMyAdmin (onglet SQL)

CREATE DATABASE IF NOT EXISTS espace_membre
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_general_ci;

USE espace_membre;

CREATE TABLE IF NOT EXISTS utilisateur (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT,
    pseudo VARCHAR(16) NOT NULL,
    email VARCHAR(255) NOT NULL,
    -- password_hash() donne une chaine d'environ 60 caracteres ;
    -- 255 laisse de la place si l'algorithme change un jour
    mot_de_passe VARCHAR(255) NOT NULL,
    date_inscription DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    derniere_connexion DATETIME NULL,
    PRIMARY KEY (id),
    UNIQUE KEY pseudo_unique (pseudo),
    UNIQUE KEY email_unique (email)
);
