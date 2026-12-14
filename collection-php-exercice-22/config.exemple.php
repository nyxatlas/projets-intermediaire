<?php
// Exercice 22 - Exemple de configuration
//
// 1. Copier ce fichier et le renommer en config.php
// 2. Mettre ses propres identifiants MySQL
//
// config.php n'est PAS envoye sur GitHub (voir .gitignore) : un mot de passe
// ne doit jamais se retrouver dans un depot public.

return [
    "dsn"          => "mysql:host=localhost;dbname=collection_cartes;charset=utf8mb4",
    "utilisateur"  => "root",
    "mot_de_passe" => "",
];
