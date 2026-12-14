<?php
// Exercice 22 - Gestionnaire de collection de cartes en PHP + MySQL (CRUD)
// C'est l'exercice 14, mais les cartes sont enregistrees dans une base de donnees.

session_start();
require __DIR__ . "/connexion.php";

const RARETES = ["C", "UC", "R", "SR", "SEC", "L"];
const LIBELLES = ["nom" => "Nom", "extension" => "Extension", "rarete" => "Rareté", "quantite" => "Quantité", "prix" => "Prix"];

// Colonnes autorisees pour le tri (liste blanche : on ne met JAMAIS directement
// une valeur de l'URL dans une requete SQL)
const TRIS = [
    "nom"       => "nom",
    "extension" => "extension",
    "rarete"    => "CASE rarete WHEN 'C' THEN 1 WHEN 'UC' THEN 2 WHEN 'R' THEN 3 WHEN 'SR' THEN 4 WHEN 'SEC' THEN 5 ELSE 6 END",
    "quantite"  => "quantite",
    "prix"      => "prix",
    "total"     => "quantite * prix",
];

function e(string $texte): string
{
    return htmlspecialchars($texte, ENT_QUOTES, "UTF-8");
}

function euros(float $montant): string
{
    return number_format($montant, 2, ",", " ") . " €";
}

// Redirection apres une action (Post/Redirect/Get) avec un message a afficher
function rediriger(string $message): void
{
    $_SESSION["message"] = $message;
    header("Location: index.php", true, 303);
    exit;
}

if (empty($_SESSION["jeton"])) {
    $_SESSION["jeton"] = bin2hex(random_bytes(32));
}

$pdo = connexion();
$erreurs = [];
$valeurs = ["nom" => "", "extension" => "", "rarete" => "C", "quantite" => "1", "prix" => "0"];
$idModifie = null;


// ==================== CREATE / UPDATE / DELETE (formulaires POST) ====================

if ($_SERVER["REQUEST_METHOD"] === "POST") {
    if (!hash_equals($_SESSION["jeton"], $_POST["jeton"] ?? "")) {
        http_response_code(400);
        exit("Jeton invalide. Recharge la page.");
    }

    $action = $_POST["action"] ?? "";

    // ---------- DELETE ----------
    if ($action === "supprimer") {
        // Requete preparee : le ? est remplace par la valeur de facon securisee (pas d'injection SQL)
        $requete = $pdo->prepare("DELETE FROM carte WHERE id = ?");
        $requete->execute([(int) ($_POST["id"] ?? 0)]);
        rediriger($requete->rowCount() === 1 ? "Carte supprimée." : "Cette carte n'existe plus.");
    }

    // ---------- CREATE et UPDATE : verification des champs ----------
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
            try {
                if ($action === "ajouter") {
                    // ---------- CREATE ----------
                    // Marqueurs nommes (:nom, :extension...) : plus lisibles que des ?
                    $requete = $pdo->prepare(
                        "INSERT INTO carte (nom, extension, rarete, quantite, prix)
                         VALUES (:nom, :extension, :rarete, :quantite, :prix)"
                    );
                    $message = "Carte ajoutée.";
                } else {
                    // ---------- UPDATE ----------
                    $requete = $pdo->prepare(
                        "UPDATE carte
                         SET nom = :nom, extension = :extension, rarete = :rarete,
                             quantite = :quantite, prix = :prix
                         WHERE id = :id"
                    );
                    $requete->bindValue(":id", $idModifie, PDO::PARAM_INT);
                    $message = "Carte modifiée.";
                }
                $requete->bindValue(":nom", $valeurs["nom"]);
                $requete->bindValue(":extension", $valeurs["extension"]);
                $requete->bindValue(":rarete", $valeurs["rarete"]);
                $requete->bindValue(":quantite", $quantite, PDO::PARAM_INT);
                $requete->bindValue(":prix", round($prix, 2));
                $requete->execute();
                rediriger($message);
            } catch (PDOException $e) {
                // Code 23000 = violation de contrainte (ici la cle UNIQUE nom + extension + rarete)
                if ($e->getCode() === "23000") {
                    $erreurs["general"] = "Cette carte (même nom, extension et rareté) est déjà dans la collection : modifie sa quantité.";
                } else {
                    throw $e;
                }
            }
        }
    }
}


// ==================== READ : carte a modifier (lien ?modifier=id) ====================

if ($_SERVER["REQUEST_METHOD"] === "GET" && isset($_GET["modifier"])) {
    $requete = $pdo->prepare("SELECT * FROM carte WHERE id = ?");
    $requete->execute([(int) $_GET["modifier"]]);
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


// ==================== READ : liste, recherche, tri, statistiques ====================

$recherche = trim($_GET["q"] ?? "");
$tri = array_key_exists($_GET["tri"] ?? "", TRIS) ? $_GET["tri"] : "nom";
$sens = ($_GET["sens"] ?? "") === "desc" ? "DESC" : "ASC";

// La colonne de tri vient de notre liste blanche, la recherche passe par un marqueur
$sql = "SELECT id, nom, extension, rarete, quantite, prix, quantite * prix AS total
        FROM carte
        WHERE nom LIKE :recherche OR extension LIKE :recherche2
        ORDER BY " . TRIS[$tri] . " " . $sens . ", nom ASC";
$requete = $pdo->prepare($sql);
$requete->execute([":recherche" => "%" . $recherche . "%", ":recherche2" => "%" . $recherche . "%"]);
$cartes = $requete->fetchAll();

// Les statistiques sont calculees par la base de donnees (fonctions d'agregation)
$stats = $pdo->query(
    "SELECT COUNT(*) AS differentes, COALESCE(SUM(quantite), 0) AS total, COALESCE(SUM(quantite * prix), 0) AS valeur
     FROM carte"
)->fetch();

// Message apres une redirection (affiche une seule fois)
$message = $_SESSION["message"] ?? null;
unset($_SESSION["message"]);

// Lien d'en-tete de colonne : clique = tri, deuxieme clic = sens inverse
function lienTri(string $colonne, string $titre, string $tri, string $sens, string $recherche): string
{
    $nouveauSens = ($tri === $colonne && $sens === "ASC") ? "desc" : "asc";
    $fleche = $tri === $colonne ? ($sens === "ASC" ? " ▲" : " ▼") : "";
    $url = "?" . http_build_query(["tri" => $colonne, "sens" => $nouveauSens, "q" => $recherche]);
    return '<a href="' . e($url) . '">' . e($titre) . $fleche . "</a>";
}
?>
<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Exercice 22 - Collection de cartes (PHP + MySQL)</title>
<link rel="stylesheet" href="style.css">
</head>
<body>

<div class="entete">
<p class="logo">Théo<span>.dev</span></p>
</div>

<div class="contenu">

<h1>Collection de cartes</h1>
<p class="intro">Les cartes sont enregistrées dans une base de données MySQL.</p>

<?php if ($message !== null): ?>
<p class="succes"><?= e($message) ?></p>
<?php endif; ?>
<?php if (isset($erreurs["general"])): ?>
<p class="alerte"><?= e($erreurs["general"]) ?></p>
<?php endif; ?>

<!-- ========== Formulaire : ajouter ou modifier ========== -->
<form method="post" action="index.php" class="formulaire <?= $idModifie !== null ? "modification" : "" ?>" novalidate>
<h2><?= $idModifie !== null ? "Modifier une carte" : "Ajouter une carte" ?></h2>
<input type="hidden" name="jeton" value="<?= e($_SESSION["jeton"]) ?>">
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
<a class="bouton gris" href="index.php">Annuler</a>
<?php endif; ?>
</div>
</form>

<!-- ========== Recherche ========== -->
<form method="get" action="index.php" class="recherche">
<input type="search" name="q" value="<?= e($recherche) ?>" placeholder="Rechercher un nom ou une extension">
<input type="hidden" name="tri" value="<?= e($tri) ?>">
<input type="hidden" name="sens" value="<?= strtolower($sens) ?>">
<button type="submit" class="gris">Rechercher</button>
</form>

<!-- ========== Tableau ========== -->
<div class="tableau-conteneur">
<table>
<thead>
<tr>
<th><?= lienTri("nom", "Nom", $tri, $sens, $recherche) ?></th>
<th><?= lienTri("extension", "Extension", $tri, $sens, $recherche) ?></th>
<th><?= lienTri("rarete", "Rareté", $tri, $sens, $recherche) ?></th>
<th><?= lienTri("quantite", "Qté", $tri, $sens, $recherche) ?></th>
<th><?= lienTri("prix", "Prix", $tri, $sens, $recherche) ?></th>
<th><?= lienTri("total", "Total", $tri, $sens, $recherche) ?></th>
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
<!-- La suppression passe par un formulaire POST (un simple lien GET pourrait etre declenche par erreur) -->
<form method="post" action="index.php" onsubmit="return confirm('Supprimer cette carte ?');">
<input type="hidden" name="jeton" value="<?= e($_SESSION["jeton"]) ?>">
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
<p class="vide"><?= $recherche !== "" ? "Aucune carte ne correspond à la recherche." : "Aucune carte pour l'instant." ?></p>
<?php endif; ?>

<div class="stats">
<p>Cartes différentes : <strong><?= (int) $stats["differentes"] ?></strong></p>
<p>Cartes en tout : <strong><?= (int) $stats["total"] ?></strong></p>
<p>Valeur : <strong><?= euros((float) $stats["valeur"]) ?></strong></p>
</div>

</div>

<div class="pied">
<p>Exercice 22 - Théo Dorival - BTS SIO SLAM</p>
</div>

</body>
</html>
