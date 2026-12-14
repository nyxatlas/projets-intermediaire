<?php
// Exercice 23 - Deconnexion
// Seulement en POST avec le jeton : un lien piege ne peut pas deconnecter quelqu'un

require __DIR__ . "/outils.php";

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    rediriger("index.php");
}
verifierJeton();

// On vide toutes les donnees de la session...
$_SESSION = [];
// ...et on change d'identifiant de session en supprimant l'ancienne (true)
session_regenerate_id(true);

rediriger("connexion.php", "Tu es déconnecté.");
