<?php
// Exercice 24 - Fonctions communes a toutes les pages

// Cookie de session plus sur : inaccessible au JavaScript (httponly)
// et pas envoye depuis un autre site (samesite)
session_set_cookie_params([
    "httponly" => true,
    "samesite" => "Lax",
    "secure"   => !empty($_SERVER["HTTPS"]),
]);
session_start();

date_default_timezone_set("Europe/Paris");

const DUREE_BLOCAGE = 300;       // secondes (5 minutes)
const ESSAIS_MAX = 5;            // essais ratés avant blocage

const RARETES = ["C", "UC", "R", "SR", "SEC", "L"];

// ---------- Base de donnees ----------

function bdd(): PDO
{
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
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false,
        ]);
    } catch (PDOException $e) {
        error_log($e->getMessage());
        exit("Impossible de se connecter à la base de données.");
    }
    return $pdo;
}

// ---------- Affichage ----------

function e(string $texte): string
{
    return htmlspecialchars($texte, ENT_QUOTES, "UTF-8");
}

function euros(float $montant): string
{
    return number_format($montant, 2, ",", " ") . " €";
}

// ---------- Jeton CSRF ----------

function jeton(): string
{
    if (empty($_SESSION["jeton"])) {
        $_SESSION["jeton"] = bin2hex(random_bytes(32));
    }
    return $_SESSION["jeton"];
}

function verifierJeton(): void
{
    if (!hash_equals(jeton(), $_POST["jeton"] ?? "")) {
        http_response_code(400);
        exit("Jeton invalide. Recharge la page.");
    }
}

// ---------- Utilisateur connecte ----------

function utilisateurConnecte(): ?array
{
    return $_SESSION["utilisateur"] ?? null;
}

// A mettre en haut d'une page reservee aux membres
function exigerConnexion(): array
{
    $utilisateur = utilisateurConnecte();
    if ($utilisateur === null) {
        $_SESSION["message"] = "Connecte-toi pour gérer ta collection.";
        header("Location: connexion.php", true, 303);
        exit;
    }
    return $utilisateur;
}

function rediriger(string $page, ?string $message = null): void
{
    if ($message !== null) {
        $_SESSION["message"] = $message;
    }
    header("Location: " . $page, true, 303);
    exit;
}

// Message a afficher une seule fois (apres une redirection)
function prendreMessage(): ?string
{
    $message = $_SESSION["message"] ?? null;
    unset($_SESSION["message"]);
    return $message;
}
