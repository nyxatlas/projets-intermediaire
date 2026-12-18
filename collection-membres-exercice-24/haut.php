<?php
// Exercice 24 - Debut de page commun (inclus par chaque page)
// $titre doit etre defini avant d'inclure ce fichier ; $large = true pour une page large (tableaux)
$moi = utilisateurConnecte();
?>
<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Exercice 24 - <?= e($titre) ?></title>
<link rel="stylesheet" href="style.css">
</head>
<body>

<div class="entete">
<p class="logo">Théo<span>.dev</span></p>
<nav>
<a href="index.php">Classement</a>
<?php if ($moi !== null): ?>
<a href="collection.php">Ma collection</a>
<form method="post" action="deconnexion.php">
<input type="hidden" name="jeton" value="<?= e(jeton()) ?>">
<button type="submit" class="lien">Déconnexion (<?= e($moi["pseudo"]) ?>)</button>
</form>
<?php else: ?>
<a href="connexion.php">Connexion</a>
<a href="inscription.php">Inscription</a>
<?php endif; ?>
</nav>
</div>

<div class="contenu<?= !empty($large) ? " large" : "" ?>">
<?php $message = prendreMessage(); if ($message !== null): ?>
<p class="info"><?= e($message) ?></p>
<?php endif; ?>
