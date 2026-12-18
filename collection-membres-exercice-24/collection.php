<?php
// Exercice 24 - Ma collection (page reservee au membre connecte)
// Le CRUD de l'exercice 22, mais chaque requete est limitee aux cartes du membre connecte.

require __DIR__ . "/outils.php";

$moi = exigerConnexion();
$monId = $moi["id"];

const LIBELLES = ["nom" => "Nom", "extension" => "Extension", "rarete" => "Rareté", "quantite" => "Quantité", "prix" => "Prix"];
const TRIS = [
    "nom"       => "nom",
    "extension" => "extension",
    "rarete"    => "CASE rarete WHEN 'C' THEN 1 WHEN 'UC' THEN 2 WHEN 'R' THEN 3 WHEN 'SR' THEN 4 WHEN 'SEC' THEN 5 ELSE 6 END",
    "quantite"  => "quantite",
    "prix"      => "prix",
];

$erreurs = [];
$valeurs = ["nom" => "", "extension" => "", "rarete" => "C", "quantite" => "1", "prix" => "0"];
$idModifie = null;

if ($_SERVER["REQUEST_METHOD"] === "POST") {
    verifierJeton();
    $action = $_POST["action"] ?? "";

    // ---------- DELETE ----------
    if ($action === "supprimer") {
        // "AND utilisateur_id = ?" : impossible de supprimer la carte d'un autre membre,
        // meme en changeant l'id dans le formulaire avec les outils du navigateur
        $requete = bdd()->prepare("DELETE FROM carte WHERE id = ? AND utilisateur_id = ?");
        $requete->execute([(int) ($_POST["id"] ?? 0), $monId]);
        rediriger("collection.php", $requete->rowCount() === 1 ? "Carte supprimée." : "Carte introuvable.");
    }

    // ---------- CREATE et UPDATE ----------
    if ($action === "ajouter" || $action === "modifier") {
        $valeurs = [
            "nom"       => trim($_POST["nom"] ?? ""),
            "extension" => strtoupper(trim($_POST["extension"] ?? "")),
            "rarete"    => $_POST["rarete"] ?? "",
            "quantite"  => trim($_POST["quantite"] ?? ""),
            "prix"      => str_replace(",", ".", trim($_POST["prix"] ?? "")),
        ];

        if (mb_strlen($valeurs["nom"]) < 1 || mb_strlen($valeurs["nom"]) > 40) {
            $erreurs["nom"] = "Le nom doit faire entre 1 et 40 caractères.";
        }
        if (!preg_match('/^[A-Z0-9-]{2,10}$/', $valeurs["extension"])) {
            $erreurs["extension"] = "2 à 10 caractères : lettres, chiffres ou tiret (ex. OP-09).";
        }
        if (!in_array($valeurs["rarete"], RARETES, true)) {
            $erreurs["rarete"] = "Rareté inconnue.";
        }
        $quantite = filter_var($valeurs["quantite"], FILTER_VALIDATE_INT, ["options" => ["min_range" => 1, "max_range" => 999]]);
        if ($quantite === false) {
            $erreurs["quantite"] = "Nombre entier entre 1 et 999.";
        }
        $prix = filter_var($valeurs["prix"], FILTER_VALIDATE_FLOAT);
        if ($prix === false || $prix < 0 || $prix > 99999) {
            $erreurs["prix"] = "Prix entre 0 et 99 999 €.";
        }
        if ($action === "modifier") {
            $idModifie = (int) ($_POST["id"] ?? 0);
        }

        if (empty($erreurs)) {
            $parametres = [
                ":nom"       => $valeurs["nom"],
                ":extension" => $valeurs["extension"],
                ":rarete"    => $valeurs["rarete"],
                ":quantite"  => $quantite,
                ":prix"      => round($prix, 2),
                ":membre"    => $monId,
            ];
            try {
                if ($action === "ajouter") {
                    // L'id du proprietaire vient de la SESSION, jamais du formulaire
                    $requete = bdd()->prepare(
                        "INSERT INTO carte (utilisateur_id, nom, extension, rarete, quantite, prix)
                         VALUES (:membre, :nom, :extension, :rarete, :quantite, :prix)"
                    );
                    $requete->execute($parametres);
                    rediriger("collection.php", "Carte ajoutée.");
                }
                $parametres[":id"] = $idModifie;
                $requete = bdd()->prepare(
                    "UPDATE carte
                     SET nom = :nom, extension = :extension, rarete = :rarete, quantite = :quantite, prix = :prix
                     WHERE id = :id AND utilisateur_id = :membre"
                );
                $requete->execute($parametres);
                rediriger("collection.php", "Carte modifiée.");
            } catch (PDOException $e) {
                if ($e->getCode() === "23000") {
                    $erreurs["general"] = "Cette carte (même nom, extension et rareté) est déjà dans ta collection : modifie sa quantité.";
                } else {
                    throw $e;
                }
            }
        }
    }
}

// ---------- READ : carte a modifier ----------
if ($_SERVER["REQUEST_METHOD"] === "GET" && isset($_GET["modifier"])) {
    $requete = bdd()->prepare("SELECT * FROM carte WHERE id = ? AND utilisateur_id = ?");
    $requete->execute([(int) $_GET["modifier"], $monId]);
    $carte = $requete->fetch();
    if ($carte) {
        $idModifie = (int) $carte["id"];
        $valeurs = [
            "nom"       => $carte["nom"],
            "extension" => $carte["extension"],
            "rarete"    => $carte["rarete"],
            "quantite"  => (string) $carte["quantite"],
            "prix"      => (string) $carte["prix"],
        ];
    }
}

// ---------- READ : mes cartes ----------
$tri = array_key_exists($_GET["tri"] ?? "", TRIS) ? $_GET["tri"] : "nom";
$sens = ($_GET["sens"] ?? "") === "desc" ? "DESC" : "ASC";

$requete = bdd()->prepare(
    "SELECT id, nom, extension, rarete, quantite, prix, quantite * prix AS total
     FROM carte
     WHERE utilisateur_id = ?
     ORDER BY " . TRIS[$tri] . " " . $sens . ", nom ASC"
);
$requete->execute([$monId]);
$cartes = $requete->fetchAll();

// Mes statistiques + mon rang : on compte les membres dont la collection vaut plus que la mienne
$requete = bdd()->prepare(
    "SELECT COUNT(*) AS differentes, COALESCE(SUM(quantite), 0) AS total, COALESCE(SUM(quantite * prix), 0) AS valeur
     FROM carte WHERE utilisateur_id = ?"
);
$requete->execute([$monId]);
$stats = $requete->fetch();

// Sous-requete : la valeur de chaque collection, puis on compte celles plus grandes que la mienne
$requete = bdd()->prepare(
    "SELECT COUNT(*) + 1 FROM (
         SELECT u.id, COALESCE(SUM(c.quantite * c.prix), 0) AS valeur
         FROM utilisateur u LEFT JOIN carte c ON c.utilisateur_id = u.id
         GROUP BY u.id
     ) collections
     WHERE valeur > ?"
);
$requete->execute([round((float) $stats["valeur"], 2)]);
$rang = (int) $requete->fetchColumn();

function lienTri(string $colonne, string $titre, string $tri, string $sens): string
{
    $nouveauSens = ($tri === $colonne && $sens === "ASC") ? "desc" : "asc";
    $fleche = $tri === $colonne ? ($sens === "ASC" ? " ▲" : " ▼") : "";
    return '<a href="?' . e(http_build_query(["tri" => $colonne, "sens" => $nouveauSens])) . '">' . e($titre) . $fleche . "</a>";
}

$titre = "Ma collection";
$large = true;
require __DIR__ . "/haut.php";
?>

<h1>Ma collection</h1>

<div class="stats">
<p>Cartes différentes : <strong><?= (int) $stats["differentes"] ?></strong></p>
<p>Cartes en tout : <strong><?= (int) $stats["total"] ?></strong></p>
<p>Valeur : <strong><?= euros((float) $stats["valeur"]) ?></strong></p>
<p>Classement : <strong><?= $rang ?><sup><?= $rang === 1 ? "er" : "e" ?></sup></strong></p>
</div>

<?php if (isset($erreurs["general"])): ?>
<p class="alerte"><?= e($erreurs["general"]) ?></p>
<?php endif; ?>

<form method="post" action="collection.php" class="formulaire <?= $idModifie !== null ? "modification" : "" ?>" novalidate>
<h2><?= $idModifie !== null ? "Modifier une carte" : "Ajouter une carte" ?></h2>
<input type="hidden" name="jeton" value="<?= e(jeton()) ?>">
<input type="hidden" name="action" value="<?= $idModifie !== null ? "modifier" : "ajouter" ?>">
<?php if ($idModifie !== null): ?>
<input type="hidden" name="id" value="<?= $idModifie ?>">
<?php endif; ?>

<div class="champs">
<label>Nom
<input type="text" name="nom" value="<?= e($valeurs["nom"]) ?>" maxlength="40" class="<?= isset($erreurs["nom"]) ? "invalide" : "" ?>">
</label>
<label>Extension
<input type="text" name="extension" value="<?= e($valeurs["extension"]) ?>" maxlength="10" placeholder="ex. OP-09" class="<?= isset($erreurs["extension"]) ? "invalide" : "" ?>">
</label>
<label>Rareté
<select name="rarete">
<?php foreach (RARETES as $r): ?>
<option value="<?= $r ?>" <?= $valeurs["rarete"] === $r ? "selected" : "" ?>><?= $r ?></option>
<?php endforeach; ?>
</select>
</label>
<label>Quantité
<input type="number" name="quantite" value="<?= e($valeurs["quantite"]) ?>" min="1" max="999" class="<?= isset($erreurs["quantite"]) ? "invalide" : "" ?>">
</label>
<label>Prix (€)
<input type="text" name="prix" value="<?= e($valeurs["prix"]) ?>" inputmode="decimal" class="<?= isset($erreurs["prix"]) ? "invalide" : "" ?>">
</label>
</div>

<?php foreach (LIBELLES as $champ => $libelle): ?>
<?php if (isset($erreurs[$champ])): ?><p class="erreur"><?= e($libelle) ?> : <?= e($erreurs[$champ]) ?></p><?php endif; ?>
<?php endforeach; ?>

<div class="boutons">
<button type="submit"><?= $idModifie !== null ? "Enregistrer" : "Ajouter" ?></button>
<?php if ($idModifie !== null): ?>
<a class="bouton gris" href="collection.php">Annuler</a>
<?php endif; ?>
</div>
</form>

<div class="tableau-conteneur">
<table>
<thead>
<tr>
<th><?= lienTri("nom", "Nom", $tri, $sens) ?></th>
<th><?= lienTri("extension", "Extension", $tri, $sens) ?></th>
<th><?= lienTri("rarete", "Rareté", $tri, $sens) ?></th>
<th class="nombre"><?= lienTri("quantite", "Qté", $tri, $sens) ?></th>
<th class="nombre"><?= lienTri("prix", "Prix", $tri, $sens) ?></th>
<th class="nombre">Total</th>
<th>Actions</th>
</tr>
</thead>
<tbody>
<?php foreach ($cartes as $carte): ?>
<tr>
<td><?= e($carte["nom"]) ?></td>
<td><?= e($carte["extension"]) ?></td>
<td><span class="rarete <?= e($carte["rarete"]) ?>"><?= e($carte["rarete"]) ?></span></td>
<td class="nombre"><?= (int) $carte["quantite"] ?></td>
<td class="nombre"><?= euros((float) $carte["prix"]) ?></td>
<td class="nombre"><?= euros((float) $carte["total"]) ?></td>
<td class="actions">
<a class="bouton petit" href="?modifier=<?= (int) $carte["id"] ?>">Modifier</a>
<form method="post" action="collection.php" onsubmit="return confirm('Supprimer cette carte ?');">
<input type="hidden" name="jeton" value="<?= e(jeton()) ?>">
<input type="hidden" name="action" value="supprimer">
<input type="hidden" name="id" value="<?= (int) $carte["id"] ?>">
<button type="submit" class="petit rouge">Supprimer</button>
</form>
</td>
</tr>
<?php endforeach; ?>
</tbody>
</table>
</div>
<?php if (empty($cartes)): ?>
<p class="vide">Ta collection est vide : ajoute ta première carte avec le formulaire.</p>
<?php endif; ?>

<?php require __DIR__ . "/bas.php"; ?>
