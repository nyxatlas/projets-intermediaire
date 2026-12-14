<?php
// Exercice 22 - Connexion a la base de donnees avec PDO

function connexion(): PDO
{
    // static : la connexion est creee une seule fois, puis reutilisee
    static $pdo = null;
    if ($pdo !== null) {
        return $pdo;
    }

    if (!file_exists(__DIR__ . "/config.php")) {
        exit("Fichier config.php manquant : copie config.exemple.php en config.php et remplis-le.");
    }
    $config = require __DIR__ . "/config.php";

    try {
        $pdo = new PDO($config["dsn"], $config["utilisateur"], $config["mot_de_passe"], [
            // En cas d'erreur SQL, PDO lance une exception (au lieu de rester silencieux)
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            // Les resultats arrivent sous forme de tableaux associatifs : $ligne["nom"]
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            // Vraies requetes preparees cote serveur
            PDO::ATTR_EMULATE_PREPARES => false,
        ]);
    } catch (PDOException $e) {
        // On n'affiche pas le detail de l'erreur (il peut contenir des informations sensibles)
        error_log($e->getMessage());
        exit("Impossible de se connecter à la base de données.");
    }

    return $pdo;
}
