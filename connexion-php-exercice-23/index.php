<?php
// Exercice 23 - Page d'accueil : envoie vers l'espace membre ou la connexion

require __DIR__ . "/outils.php";

rediriger(utilisateurConnecte() !== null ? "espace.php" : "connexion.php");
