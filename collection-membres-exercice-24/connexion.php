<?php
// Exercice 24 - Page de connexion

require __DIR__ . "/outils.php";

if (utilisateurConnecte() !== null) {
    rediriger("collection.php");
}

$identifiant = "";
$erreur = null;

// Anti force brute : apres 5 essais rates, on bloque 5 minutes
// (ici dans la session ; sur un vrai site on le ferait en base, par adresse IP et par compte)
$essais = $_SESSION["essais"] ?? ["nombre" => 0, "debut" => time()];
if (time() - $essais["debut"] > DUREE_BLOCAGE) {
    $essais = ["nombre" => 0, "debut" => time()];
}
$bloque = $essais["nombre"] >= ESSAIS_MAX;

if ($_SERVER["REQUEST_METHOD"] === "POST") {
    verifierJeton();
    $identifiant = trim($_POST["identifiant"] ?? "");
    $motDePasse = $_POST["mot_de_passe"] ?? "";

    if ($bloque) {
        $attente = ceil((DUREE_BLOCAGE - (time() - $essais["debut"])) / 60);
        $erreur = "Trop d'essais ratés. Réessaie dans " . $attente . " minute(s).";
    } else {
        // On accepte le pseudo OU l'e-mail
        $requete = bdd()->prepare("SELECT id, pseudo, email, mot_de_passe FROM utilisateur WHERE pseudo = ? OR email = ?");
        $requete->execute([$identifiant, strtolower($identifiant)]);
        $utilisateur = $requete->fetch();

        // password_verify compare le mot de passe tape avec l'empreinte enregistree
        if ($utilisateur && password_verify($motDePasse, $utilisateur["mot_de_passe"])) {

            // Si PHP conseille un algorithme plus recent, on met l'empreinte a jour
            if (password_needs_rehash($utilisateur["mot_de_passe"], PASSWORD_DEFAULT)) {
                $requete = bdd()->prepare("UPDATE utilisateur SET mot_de_passe = ? WHERE id = ?");
                $requete->execute([password_hash($motDePasse, PASSWORD_DEFAULT), $utilisateur["id"]]);
            }

            // Nouvel identifiant de session apres la connexion (contre le vol de session)
            session_regenerate_id(true);
            unset($_SESSION["essais"]);
            $_SESSION["utilisateur"] = [
                "id"     => (int) $utilisateur["id"],
                "pseudo" => $utilisateur["pseudo"],
            ];

            $requete = bdd()->prepare("UPDATE utilisateur SET derniere_connexion = CURRENT_TIMESTAMP WHERE id = ?");
            $requete->execute([$utilisateur["id"]]);

            rediriger("collection.php", "Bienvenue " . $utilisateur["pseudo"] . " !");
        }

        $essais["nombre"]++;
        $_SESSION["essais"] = $essais;
        // Meme message que le compte existe ou non : on ne donne pas d'indice a un pirate
        $erreur = "Identifiant ou mot de passe incorrect.";
    }
}

$titre = "Connexion";
require __DIR__ . "/haut.php";
?>

<h1>Connexion</h1>

<?php if ($erreur !== null): ?>
<p class="alerte"><?= e($erreur) ?></p>
<?php endif; ?>

<form method="post" class="formulaire" novalidate>
<input type="hidden" name="jeton" value="<?= e(jeton()) ?>">

<div class="champ">
<label for="identifiant">Pseudo ou adresse e-mail</label>
<input type="text" id="identifiant" name="identifiant" value="<?= e($identifiant) ?>" autocomplete="username">
</div>

<div class="champ">
<label for="mot_de_passe">Mot de passe</label>
<input type="password" id="mot_de_passe" name="mot_de_passe" autocomplete="current-password">
</div>

<button type="submit">Se connecter</button>
<p class="lien-bas">Pas encore de compte ? <a href="inscription.php">Créer un compte</a></p>
</form>

<?php require __DIR__ . "/bas.php"; ?>
