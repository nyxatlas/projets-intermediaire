<?php
// Exercice 24 - Page d'inscription

require __DIR__ . "/outils.php";

if (utilisateurConnecte() !== null) {
    rediriger("collection.php");
}

$valeurs = ["pseudo" => "", "email" => ""];
$erreurs = [];

if ($_SERVER["REQUEST_METHOD"] === "POST") {
    verifierJeton();

    $valeurs["pseudo"] = trim($_POST["pseudo"] ?? "");
    $valeurs["email"] = strtolower(trim($_POST["email"] ?? ""));
    $motDePasse = $_POST["mot_de_passe"] ?? "";
    $confirmation = $_POST["confirmation"] ?? "";

    // Les memes regles que l'exercice 16, mais verifiees par le serveur
    if (!preg_match('/^[a-zA-Z0-9_-]{3,16}$/', $valeurs["pseudo"])) {
        $erreurs["pseudo"] = "3 à 16 caractères : lettres, chiffres, - ou _.";
    }
    if (filter_var($valeurs["email"], FILTER_VALIDATE_EMAIL) === false) {
        $erreurs["email"] = "Adresse e-mail invalide.";
    }
    if (strlen($motDePasse) < 8
        || !preg_match('/[a-z]/', $motDePasse)
        || !preg_match('/[A-Z]/', $motDePasse)
        || !preg_match('/[0-9]/', $motDePasse)) {
        $erreurs["mot_de_passe"] = "Au moins 8 caractères, avec une minuscule, une majuscule et un chiffre.";
    }
    if ($motDePasse !== $confirmation) {
        $erreurs["confirmation"] = "Les deux mots de passe sont différents.";
    }

    if (empty($erreurs)) {
        // Le pseudo ou l'e-mail sont-ils deja pris ?
        $requete = bdd()->prepare("SELECT pseudo, email FROM utilisateur WHERE pseudo = ? OR email = ?");
        $requete->execute([$valeurs["pseudo"], $valeurs["email"]]);
        foreach ($requete->fetchAll() as $existant) {
            if (strcasecmp($existant["pseudo"], $valeurs["pseudo"]) === 0) {
                $erreurs["pseudo"] = "Ce pseudo est déjà pris.";
            }
            if ($existant["email"] === $valeurs["email"]) {
                $erreurs["email"] = "Un compte existe déjà avec cette adresse.";
            }
        }
    }

    if (empty($erreurs)) {
        // On n'enregistre JAMAIS le mot de passe en clair : password_hash le transforme
        // en une empreinte impossible a inverser (avec un sel au hasard a chaque fois)
        $empreinte = password_hash($motDePasse, PASSWORD_DEFAULT);

        $requete = bdd()->prepare("INSERT INTO utilisateur (pseudo, email, mot_de_passe) VALUES (?, ?, ?)");
        $requete->execute([$valeurs["pseudo"], $valeurs["email"], $empreinte]);

        rediriger("connexion.php", "Compte créé ! Tu peux maintenant te connecter.");
    }
}

$titre = "Inscription";
require __DIR__ . "/haut.php";
?>

<h1>Créer un compte</h1>

<form method="post" class="formulaire" novalidate>
<input type="hidden" name="jeton" value="<?= e(jeton()) ?>">

<div class="champ">
<label for="pseudo">Pseudo</label>
<input type="text" id="pseudo" name="pseudo" value="<?= e($valeurs["pseudo"]) ?>" autocomplete="username" class="<?= isset($erreurs["pseudo"]) ? "invalide" : "" ?>">
<?php if (isset($erreurs["pseudo"])): ?><p class="erreur"><?= e($erreurs["pseudo"]) ?></p><?php endif; ?>
</div>

<div class="champ">
<label for="email">Adresse e-mail</label>
<input type="email" id="email" name="email" value="<?= e($valeurs["email"]) ?>" autocomplete="email" class="<?= isset($erreurs["email"]) ? "invalide" : "" ?>">
<?php if (isset($erreurs["email"])): ?><p class="erreur"><?= e($erreurs["email"]) ?></p><?php endif; ?>
</div>

<div class="champ">
<label for="mot_de_passe">Mot de passe</label>
<!-- Le mot de passe n'est jamais renvoye dans la page (pas de value) -->
<input type="password" id="mot_de_passe" name="mot_de_passe" autocomplete="new-password" class="<?= isset($erreurs["mot_de_passe"]) ? "invalide" : "" ?>">
<?php if (isset($erreurs["mot_de_passe"])): ?><p class="erreur"><?= e($erreurs["mot_de_passe"]) ?></p><?php endif; ?>
</div>

<div class="champ">
<label for="confirmation">Confirmer le mot de passe</label>
<input type="password" id="confirmation" name="confirmation" autocomplete="new-password" class="<?= isset($erreurs["confirmation"]) ? "invalide" : "" ?>">
<?php if (isset($erreurs["confirmation"])): ?><p class="erreur"><?= e($erreurs["confirmation"]) ?></p><?php endif; ?>
</div>

<button type="submit">Créer mon compte</button>
<p class="lien-bas">Déjà inscrit ? <a href="connexion.php">Se connecter</a></p>
</form>

<?php require __DIR__ . "/bas.php"; ?>
