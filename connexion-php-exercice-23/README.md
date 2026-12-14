# Exercice 23 - Espace membre en PHP + MySQL

Un système complet d'**inscription**, de **connexion** et de **déconnexion**, avec une page réservée aux membres connectés.

## Fichiers

| Fichier | Rôle |
|---|---|
| `base.sql` | Crée la base `espace_membre` et la table `utilisateur` |
| `config.exemple.php` | Modèle de configuration (à copier en `config.php`) |
| `outils.php` | Fonctions communes : session, connexion PDO, `e()`, jeton CSRF, `exigerConnexion()` |
| `haut.php` / `bas.php` | Début et fin de page communs (menu qui change si on est connecté) |
| `inscription.php` | Création de compte |
| `connexion.php` | Connexion avec le pseudo ou l'e-mail |
| `espace.php` | Page réservée aux membres |
| `deconnexion.php` | Déconnexion |
| `index.php` | Renvoie vers l'espace ou la connexion |

`config.php` n'est **pas** envoyé sur GitHub grâce au fichier `.gitignore`.

## Lancer l'exercice (XAMPP / WAMP)

1. Démarrer Apache et MySQL
2. Dans phpMyAdmin, onglet **SQL** : coller le contenu de `base.sql` et exécuter
3. Copier `config.exemple.php` en `config.php`
4. Copier le dossier dans `htdocs` et ouvrir http://localhost/connexion-php-exercice-23/

## Sécurité

- **Mots de passe jamais stockés en clair** : `password_hash()` à l'inscription, `password_verify()` à la connexion, et `password_needs_rehash()` pour mettre l'empreinte à jour
- **Nouvel identifiant de session** après la connexion et la déconnexion (`session_regenerate_id`) contre le vol de session
- **Cookie de session protégé** : `httponly` (illisible en JavaScript) et `samesite`
- **Même message d'erreur** que le compte existe ou non : on ne donne pas d'indice à un pirate
- **Anti force brute** : après 5 essais ratés, la connexion est bloquée 5 minutes
- **Requêtes préparées** partout (pas d'injection SQL), **htmlspecialchars** à l'affichage (pas de XSS)
- **Jeton CSRF** sur tous les formulaires, et déconnexion uniquement en **POST**
- Pseudo et e-mail **uniques** (vérifiés en PHP et par la base avec `UNIQUE`)

## Tests réalisés

Testé avec PHP 8.3 (base SQLite à la place de MySQL pour le test, le code PDO est le même) :

- Ouvrir `espace.php` sans être connecté : renvoi vers la connexion avec un message
- Inscription avec des champs faux : 4 erreurs, le mot de passe n'est pas réaffiché
- Inscription correcte, puis même pseudo (en minuscules) et même e-mail : refusés
- En base, le mot de passe est une empreinte `$2y$10$...`, jamais le texte tapé
- Connexion ratée (mauvais mot de passe ou compte inconnu) : même message
- Connexion avec l'e-mail en majuscules : acceptée ; arrivée sur l'espace membre
- Déconnexion : retour à la connexion, `espace.php` n'est plus accessible
- `deconnexion.php` ouvert en GET : ne déconnecte pas
- 5 essais ratés : blocage, même avec le bon mot de passe
- Envoi avec un faux jeton CSRF : refusé (code 400)
