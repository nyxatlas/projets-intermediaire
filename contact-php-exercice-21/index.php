<?php
// Exercice 21 - Formulaire de contact traite en PHP (cote serveur)
//
// Le navigateur envoie le formulaire au serveur (methode POST).
// Le serveur verifie TOUT : on ne fait jamais confiance a ce qui arrive du navigateur,
// car le JavaScript peut etre desactive et les requetes peuvent etre fabriquees a la main.

// La session sert a garder des informations d'une page a l'autre (jeton CSRF, message de succes)
session_start();

// Heure francaise pour date()
date_default_timezone_set("Europe/Paris");

// ---------- Les reglages ----------

const SUJETS = [
    "question" => "Une question",
    "devis"    => "Une demande de devis",
    "bug"      => "Un problème sur le site",
    "autre"    => "Autre chose",
];
const MESSAGE_MIN = 20;
const MESSAGE_MAX = 1000;

// ---------- Fonction d'affichage securise ----------

// htmlspecialchars transforme < > " ' & en codes HTML :
// si quelqu'un tape du code (<script>...), il s'affiche comme du texte au lieu de s'executer (faille XSS)
function e(string $texte): string
{
    return htmlspecialchars($texte, ENT_QUOTES, "UTF-8");
}

// ---------- Jeton CSRF ----------

// Le jeton est un code secret au hasard, cache dans le formulaire.
// Si un autre site essaie d'envoyer le formulaire a notre place, il ne connait pas le jeton.
if (empty($_SESSION["jeton"])) {
    $_SESSION["jeton"] = bin2hex(random_bytes(32));
}

// ---------- Valeurs par defaut ----------

$valeurs = ["nom" => "", "email" => "", "sujet" => "", "message" => ""];
$erreurs = [];

// ---------- Traitement du formulaire ----------

if ($_SERVER["REQUEST_METHOD"] === "POST") {

    // 1. Verifier le jeton CSRF (hash_equals compare sans laisser deviner le jeton par le temps de reponse)
    $jetonRecu = $_POST["jeton"] ?? "";
    if (!hash_equals($_SESSION["jeton"], $jetonRecu)) {
        http_response_code(400);
        $erreurs["general"] = "La page a expiré. Recharge-la et renvoie le formulaire.";
    }

    // 2. Pot de miel anti-robot : ce champ est cache aux humains, un robot le remplit
    if (($_POST["site_web"] ?? "") !== "") {
        $erreurs["general"] = "Envoi refusé.";
    }

    // 3. Recuperer et nettoyer les champs (?? "" : valeur vide si le champ n'existe pas)
    $valeurs["nom"]     = trim($_POST["nom"] ?? "");
    $valeurs["email"]   = trim($_POST["email"] ?? "");
    $valeurs["sujet"]   = $_POST["sujet"] ?? "";
    $valeurs["message"] = trim($_POST["message"] ?? "");

    // 4. Verifier chaque champ
    $longueurNom = mb_strlen($valeurs["nom"]);
    if ($longueurNom < 2 || $longueurNom > 50) {
        $erreurs["nom"] = "Le nom doit faire entre 2 et 50 caractères.";
    }

    // filter_var avec FILTER_VALIDATE_EMAIL : la verification d'e-mail fournie par PHP
    if (filter_var($valeurs["email"], FILTER_VALIDATE_EMAIL) === false) {
        $erreurs["email"] = "Cette adresse e-mail n'est pas valide.";
    }

    // Liste blanche : on accepte seulement les sujets prevus
    if (!array_key_exists($valeurs["sujet"], SUJETS)) {
        $erreurs["sujet"] = "Choisis un sujet dans la liste.";
    }

    $longueurMessage = mb_strlen($valeurs["message"]);
    if ($longueurMessage < MESSAGE_MIN || $longueurMessage > MESSAGE_MAX) {
        $erreurs["message"] = "Le message doit faire entre " . MESSAGE_MIN . " et " . MESSAGE_MAX
            . " caractères (actuellement " . $longueurMessage . ").";
    }

    // 5. Tout est bon
    if (empty($erreurs)) {
        // Sur un vrai site : envoi d'un e-mail ou enregistrement en base de donnees (prochain exercice).
        // Ici on garde un recapitulatif dans la session pour l'afficher apres la redirection.
        $_SESSION["recap"] = [
            "nom"   => $valeurs["nom"],
            "email" => $valeurs["email"],
            "sujet" => SUJETS[$valeurs["sujet"]],
            "taille" => $longueurMessage,
            "heure" => date("H:i"),
        ];

        // Nouveau jeton pour le prochain envoi
        $_SESSION["jeton"] = bin2hex(random_bytes(32));

        // Redirection (methode Post/Redirect/Get) : si on actualise la page,
        // le navigateur ne renvoie pas le formulaire une deuxieme fois
        header("Location: " . strtok($_SERVER["REQUEST_URI"], "?") . "?envoye=1", true, 303);
        exit;
    }
}

// ---------- Message de succes (apres la redirection) ----------

$recap = null;
if (isset($_GET["envoye"]) && isset($_SESSION["recap"])) {
    $recap = $_SESSION["recap"];
    unset($_SESSION["recap"]);   // on ne l'affiche qu'une seule fois
}

?>
<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Exercice 21 - Formulaire de contact en PHP</title>
<link rel="stylesheet" href="style.css">
</head>
<body>

<div class="entete">
<p class="logo">Théo<span>.dev</span></p>
</div>

<div class="contenu">

<h1>Formulaire de contact</h1>
<p class="intro">Ce formulaire est vérifié par le serveur en PHP, pas par le navigateur.</p>

<?php if ($recap !== null): ?>

<!-- Page de succes -->
<div class="succes">
<h2>Message envoyé, merci <?= e($recap["nom"]) ?> !</h2>
<ul>
<li>Réponse à : <?= e($recap["email"]) ?></li>
<li>Sujet : <?= e($recap["sujet"]) ?></li>
<li>Message de <?= $recap["taille"] ?> caractères, reçu à <?= e($recap["heure"]) ?></li>
</ul>
<p class="note">Exercice : le message n'est envoyé nulle part. L'enregistrement en base de données viendra dans le prochain exercice.</p>
<a class="bouton" href="<?= e(strtok($_SERVER["REQUEST_URI"], "?")) ?>">Envoyer un autre message</a>
</div>

<?php else: ?>

<?php if (isset($erreurs["general"])): ?>
<p class="alerte"><?= e($erreurs["general"]) ?></p>
<?php elseif (!empty($erreurs)): ?>
<p class="alerte">Le formulaire contient <?= count($erreurs) ?> erreur(s). Corrige les champs en rouge.</p>
<?php endif; ?>

<!-- novalidate : on desactive la verification du navigateur pour voir celle du serveur -->
<form method="post" class="formulaire" novalidate>

<input type="hidden" name="jeton" value="<?= e($_SESSION["jeton"]) ?>">

<!-- Pot de miel : invisible pour les humains -->
<div class="pot-de-miel" aria-hidden="true">
<label>Ne pas remplir <input type="text" name="site_web" tabindex="-1" autocomplete="off"></label>
</div>

<div class="champ">
<label for="nom">Nom</label>
<input type="text" id="nom" name="nom" value="<?= e($valeurs["nom"]) ?>"
    class="<?= isset($erreurs["nom"]) ? "invalide" : "" ?>" maxlength="50">
<?php if (isset($erreurs["nom"])): ?><p class="erreur"><?= e($erreurs["nom"]) ?></p><?php endif; ?>
</div>

<div class="champ">
<label for="email">Adresse e-mail</label>
<input type="email" id="email" name="email" value="<?= e($valeurs["email"]) ?>"
    class="<?= isset($erreurs["email"]) ? "invalide" : "" ?>">
<?php if (isset($erreurs["email"])): ?><p class="erreur"><?= e($erreurs["email"]) ?></p><?php endif; ?>
</div>

<div class="champ">
<label for="sujet">Sujet</label>
<select id="sujet" name="sujet" class="<?= isset($erreurs["sujet"]) ? "invalide" : "" ?>">
<option value="">-- Choisir --</option>
<?php foreach (SUJETS as $cle => $libelle): ?>
<option value="<?= e($cle) ?>" <?= $valeurs["sujet"] === $cle ? "selected" : "" ?>><?= e($libelle) ?></option>
<?php endforeach; ?>
</select>
<?php if (isset($erreurs["sujet"])): ?><p class="erreur"><?= e($erreurs["sujet"]) ?></p><?php endif; ?>
</div>

<div class="champ">
<label for="message">Message (<?= MESSAGE_MIN ?> à <?= MESSAGE_MAX ?> caractères)</label>
<textarea id="message" name="message" rows="6"
    class="<?= isset($erreurs["message"]) ? "invalide" : "" ?>"><?= e($valeurs["message"]) ?></textarea>
<?php if (isset($erreurs["message"])): ?><p class="erreur"><?= e($erreurs["message"]) ?></p><?php endif; ?>
</div>

<button type="submit">Envoyer</button>
</form>

<?php endif; ?>

</div>

<div class="pied">
<p>Exercice 21 - Théo Dorival - BTS SIO SLAM</p>
</div>

</body>
</html>
