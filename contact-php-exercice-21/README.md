# Exercice 21 - Formulaire de contact en PHP

Premier exercice **back-end** : le formulaire est vérifié par le serveur en PHP, et plus seulement par le navigateur.

## Lancer l'exercice

GitHub Pages ne sait pas exécuter le PHP : il faut le lancer sur son ordinateur.

- **Avec PHP installé** : dans ce dossier, taper `php -S localhost:8000`, puis ouvrir http://localhost:8000
- **Avec XAMPP / WAMP / MAMP** : copier le dossier dans `htdocs` (ou `www`), démarrer Apache, puis ouvrir http://localhost/contact-php-exercice-21/

## Ce que fait le serveur

1. Vérifie le **jeton CSRF** (un code secret caché dans le formulaire, rangé dans la session)
2. Refuse l'envoi si le **pot de miel** (champ invisible pour les humains) est rempli : c'est un robot
3. Nettoie les champs avec `trim()` et vérifie chacun : nom (2 à 50 caractères), e-mail (`filter_var`), sujet (liste blanche), message (20 à 1000 caractères)
4. En cas d'erreur : réaffiche le formulaire avec les valeurs déjà tapées et un message rouge sous chaque champ
5. Si tout est bon : redirige vers `?envoye=1` (méthode **Post/Redirect/Get**) pour qu'une actualisation ne renvoie pas le formulaire

## Tests réalisés

- Formulaire vide ou mal rempli : 3 erreurs affichées (nom trop court, e-mail invalide, sujet non choisi), les valeurs tapées sont conservées
- Message contenant `<script>alert(1)</script>` : grâce à `htmlspecialchars`, il s'affiche comme du texte et ne s'exécute pas
- Envoi correct : redirection vers la page de succès ; si on actualise, le formulaire n'est pas renvoyé
- Envoi avec un faux jeton CSRF : refusé avec le code HTTP 400
