<?php
// Exercice 24 - Classement des collectionneurs (page publique)

require __DIR__ . "/outils.php";

// LEFT JOIN : on garde aussi les membres qui n'ont encore aucune carte (leurs totaux valent 0).
// GROUP BY : une ligne par membre, avec des totaux calcules sur toutes ses cartes.
$classement = bdd()->query(
    "SELECT u.pseudo,
            COUNT(c.id)                          AS differentes,
            COALESCE(SUM(c.quantite), 0)         AS total,
            COALESCE(SUM(c.quantite * c.prix), 0) AS valeur
     FROM utilisateur u
     LEFT JOIN carte c ON c.utilisateur_id = u.id
     GROUP BY u.id, u.pseudo
     ORDER BY valeur DESC, total DESC, u.pseudo ASC"
)->fetchAll();

// Les 5 cartes les plus cheres du site, avec le pseudo de leur proprietaire (INNER JOIN)
$top = bdd()->query(
    "SELECT c.nom, c.extension, c.rarete, c.prix, u.pseudo
     FROM carte c
     INNER JOIN utilisateur u ON u.id = c.utilisateur_id
     ORDER BY c.prix DESC, c.nom ASC
     LIMIT 5"
)->fetchAll();

$titre = "Classement";
$large = true;
require __DIR__ . "/haut.php";
?>

<h1>Classement des collectionneurs</h1>
<p class="intro">Chaque membre gère sa propre collection. Le classement se fait par valeur totale.</p>

<div class="tableau-conteneur">
<table>
<thead>
<tr><th>#</th><th>Membre</th><th class="nombre">Cartes différentes</th><th class="nombre">Cartes en tout</th><th class="nombre">Valeur</th></tr>
</thead>
<tbody>
<?php foreach ($classement as $rang => $ligne): ?>
<tr class="<?= $moi !== null && $ligne["pseudo"] === $moi["pseudo"] ? "moi" : "" ?>">
<td><?= $rang + 1 ?></td>
<td><?= e($ligne["pseudo"]) ?></td>
<td class="nombre"><?= (int) $ligne["differentes"] ?></td>
<td class="nombre"><?= (int) $ligne["total"] ?></td>
<td class="nombre"><?= euros((float) $ligne["valeur"]) ?></td>
</tr>
<?php endforeach; ?>
</tbody>
</table>
</div>
<?php if (empty($classement)): ?>
<p class="vide">Aucun membre pour l'instant. <a href="inscription.php">Sois le premier !</a></p>
<?php endif; ?>

<h2>Les 5 cartes les plus chères</h2>
<?php if (empty($top)): ?>
<p class="vide">Aucune carte pour l'instant.</p>
<?php else: ?>
<ol class="top">
<?php foreach ($top as $carte): ?>
<li>
<strong><?= e($carte["nom"]) ?></strong>
<span class="rarete <?= e($carte["rarete"]) ?>"><?= e($carte["rarete"]) ?></span>
<?= e($carte["extension"]) ?> - <?= euros((float) $carte["prix"]) ?> -
<span class="proprio">chez <?= e($carte["pseudo"]) ?></span>
</li>
<?php endforeach; ?>
</ol>
<?php endif; ?>

<?php require __DIR__ . "/bas.php"; ?>
