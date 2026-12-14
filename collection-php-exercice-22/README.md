# Exercice 22 - Collection de cartes en PHP + MySQL

Le gestionnaire de collection de l'[exercice 14](../collection-exercice-14), mais les cartes sont enregistrées dans une **base de données MySQL** au lieu du navigateur. C'est un **CRUD** complet : ajouter (Create), afficher (Read), modifier (Update), supprimer (Delete).

## Fichiers

| Fichier | Rôle |
|---|---|
| `base.sql` | Crée la base `collection_cartes`, la table `carte` et 3 cartes d'exemple |
| `config.exemple.php` | Modèle de configuration (à copier en `config.php`) |
| `connexion.php` | Connexion à la base avec PDO |
| `index.php` | La page : formulaire, recherche, tableau trié, statistiques |
| `style.css` | La mise en page |

`config.php` (qui contient le mot de passe de la base) n'est **pas** envoyé sur GitHub grâce au fichier `.gitignore`.

## Lancer l'exercice (XAMPP / WAMP)

1. Démarrer Apache et MySQL
2. Dans phpMyAdmin, onglet **SQL** : coller le contenu de `base.sql` et exécuter
3. Copier `config.exemple.php` en `config.php` (avec XAMPP, l'utilisateur `root` sans mot de passe fonctionne directement)
4. Copier le dossier dans `htdocs` et ouvrir http://localhost/collection-php-exercice-22/

## Sécurité

- **Requêtes préparées** (`prepare` + `execute`) : les valeurs tapées ne sont jamais collées dans le SQL, donc pas d'injection SQL
- **Liste blanche** pour la colonne de tri : `?tri=...` ne peut prendre que des valeurs prévues
- **htmlspecialchars** à chaque affichage contre la faille XSS
- **Jeton CSRF** sur tous les formulaires qui modifient la base
- La suppression passe par un formulaire **POST** (jamais par un simple lien)
- Les erreurs de connexion ne sont pas affichées en détail à l'utilisateur
- Une clé **UNIQUE** empêche d'enregistrer deux fois la même carte (nom + extension + rareté)

## Tests réalisés

Testé avec PHP 8.3 (base SQLite à la place de MySQL pour le test, le code PDO est le même) :

- Ajout avec des champs faux : 4 erreurs affichées, rien n'est enregistré
- Ajout correct, avec un prix tapé « 45,90 » : la virgule est acceptée
- Ajout d'une carte déjà présente : message « déjà dans la collection »
- Modification de la quantité, suppression avec confirmation
- Tri par chaque colonne (rareté dans l'ordre C → L), dans les deux sens
- Recherche par nom ou extension ; recherche `' OR 1=1 --` : aucun résultat (pas d'injection)
- Paramètre de tri trafiqué (`?tri=id;DROP TABLE carte`) : ignoré, tri par nom
- Nom contenant `<b>` : affiché comme du texte
