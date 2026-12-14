<?php
// Exercice 23 - Page reservee aux membres connectes

require __DIR__ . "/outils.php";

// Si personne n'est connecte, exigerConnexion() renvoie vers connexion.php
$moi = exigerConnexion();

$requete = bdd()->prepare("SELECT pseudo, email, date_inscription, derniere_connexion FROM utilisateur WHERE id = ?");
$requete->execute([$moi["id"]]);
$compte = $requete->fetch();

// Le compte a pu etre supprime entre-temps
if (!$compte) {
    $_SESSION = [];
    session_destroy();
    header("Location: connexion.php", true, 303);
    exit;
}

// Date au format francais : 14/12/2026 a 22:15
function dateFr(?string $date): string
{
    return $date === null ? "-" : date("d/m/Y à H:i", strtotime($date));
}

$titre = "Mon espace";
require __DIR__ . "/haut.php";
?>

<h1>Mon espace</h1>

<div class="carte-profil">
<p class="avatar"><?= e(mb_strtoupper(mb_substr($compte["pseudo"], 0, 1))) ?></p>
<div>
<h2><?= e($compte["pseudo"]) ?></h2>
<ul>
<li>E-mail : <?= e($compte["email"]) ?></li>
<li>Inscrit le : <?= e(dateFr($compte["date_inscription"])) ?></li>
<li>Dernière connexion : <?= e(dateFr($compte["derniere_connexion"])) ?></li>
</ul>
</div>
</div>

<p class="note">Cette page n'est visible que par les membres connectés. Essaie d'ouvrir <code>espace.php</code> après t'être déconnecté : tu seras renvoyé vers la page de connexion.</p>

<?php require __DIR__ . "/bas.php"; ?>
