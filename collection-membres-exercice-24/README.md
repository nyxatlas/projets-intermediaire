# Exercice 24 - Une collection de cartes par membre (PHP + MySQL)

Ce projet réunit l'[exercice 22](../collection-php-exercice-22) (collection de cartes) et l'[exercice 23](../connexion-php-exercice-23) (espace membre) : chaque membre se crée un compte et gère **sa propre collection**. Une page publique affiche le **classement des collectionneurs**.

## La base de données

Deux tables liées par une **clé étrangère** (relation 1 membre → N cartes) :

```
utilisateur (id, pseudo, email, mot_de_passe, date_inscription, derniere_connexion)
     1
     │
     N
carte (id, #utilisateur_id, nom, extension, rarete, quantite, prix, date_ajout)
```

- `carte.utilisateur_id` fait référence à `utilisateur.id` (`FOREIGN KEY ... ON DELETE CASCADE` : si un membre est supprimé, ses cartes aussi)
- La clé `UNIQUE (utilisateur_id, nom, extension, rarete)` : un membre ne peut pas avoir deux fois la même carte, mais deux membres peuvent avoir la même

## Fichiers

| Fichier | Rôle |
|---|---|
| `base.sql` | Crée la base `collection_membres` et les deux tables |
| `config.exemple.php` | Modèle de configuration (à copier en `config.php`) |
| `outils.php` | Fonctions communes : session, connexion PDO, `e()`, `euros()`, jeton CSRF, `exigerConnexion()` |
| `haut.php` / `bas.php` | Début et fin de page communs (menu qui change si on est connecté) |
| `index.php` | Page publique : classement des membres et top 5 des cartes les plus chères |
| `inscription.php` / `connexion.php` / `deconnexion.php` | Comptes (repris de l'exercice 23) |
| `collection.php` | Page réservée : ajouter, modifier, supprimer, trier **ses** cartes, avec ses statistiques et son rang |

`config.php` n'est **pas** envoyé sur GitHub grâce au fichier `.gitignore`.

## Les requêtes SQL à retenir

- **LEFT JOIN + GROUP BY** (classement) : une ligne par membre avec `COUNT`, `SUM`, même pour les membres sans carte (`COALESCE(..., 0)`)
- **INNER JOIN** (top 5) : chaque carte avec le pseudo de son propriétaire
- **Sous-requête** (mon rang) : on calcule la valeur de chaque collection, puis on compte celles qui valent plus que la mienne
- **WHERE utilisateur_id = ?** sur chaque lecture, modification et suppression

## Sécurité

- Chaque requête de `collection.php` contient `AND utilisateur_id = ?` avec l'id **de la session** : un membre ne peut ni voir, ni modifier, ni supprimer les cartes d'un autre, même en trafiquant l'id dans l'URL ou dans le formulaire
- À l'ajout, le propriétaire est pris dans la session, jamais dans le formulaire
- Tout le reste de l'exercice 23 : `password_hash`, `session_regenerate_id`, jeton CSRF, blocage après 5 essais, requêtes préparées, `htmlspecialchars`

## Lancer l'exercice (XAMPP / WAMP)

1. Démarrer Apache et MySQL
2. Dans phpMyAdmin, onglet **SQL** : coller le contenu de `base.sql` et exécuter
3. Copier `config.exemple.php` en `config.php`
4. Copier le dossier dans `htdocs` et ouvrir http://localhost/collection-membres-exercice-24/

## Tests réalisés

Testé avec PHP 8.3 (base SQLite à la place de MySQL pour le test, le code PDO est le même) :

- Classement vide, puis avec 3 membres (dont un sans carte, affiché avec 0 €) dans le bon ordre
- `collection.php` sans être connecté : renvoi vers la connexion
- Ajout, modification, tri et suppression de ses cartes ; statistiques et rang à jour
- Deux membres peuvent avoir la même carte ; le même membre ne peut pas l'ajouter deux fois
- Membre B qui ouvre `?modifier=<id d'une carte de A>` : rien ne se charge
- Membre B qui envoie une suppression ou une modification avec l'id d'une carte de A : la carte de A n'est pas touchée
- Top 5 : les cartes les plus chères avec le bon propriétaire ; nom de carte contenant `<b>` affiché comme du texte
