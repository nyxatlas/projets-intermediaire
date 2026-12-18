# Projets intermédiaire

Mes projets web de niveau intermédiaire, réalisés pendant ma préparation au BTS SIO option SLAM. Ils font suite aux exercices du dépôt [projets-debutant](https://github.com/nyxatlas/projets-debutant).

## Liste des projets

| Projet | Description | Langages | Voir le site |
|---|---|---|---|
| [todo-list-exercice-9](./todo-list-exercice-9) | 9e site : une to-do list (ajouter, cocher, supprimer, filtrer) qui garde les tâches en mémoire | HTML, CSS, JavaScript | [Ouvrir](https://nyxatlas.github.io/projets-intermediaire/todo-list-exercice-9/) |
| [quiz-exercice-10](./quiz-exercice-10) | 10e site : un quiz de 8 questions (HTML, CSS, JS, SQL) avec chrono, correction et meilleur score | HTML, CSS, JavaScript | [Ouvrir](https://nyxatlas.github.io/projets-intermediaire/quiz-exercice-10/) |
| [meteo-exercice-11](./meteo-exercice-11) | 11e site : une appli météo qui interroge une vraie API (météo actuelle + 5 jours) | HTML, CSS, JavaScript | [Ouvrir](https://nyxatlas.github.io/projets-intermediaire/meteo-exercice-11/) |
| [memory-exercice-12](./memory-exercice-12) | 12e site : un jeu de memory (8 paires, cartes qui se retournent en 3D, coups, chrono et record) | HTML, CSS, JavaScript | [Ouvrir](https://nyxatlas.github.io/projets-intermediaire/memory-exercice-12/) |
| [morpion-exercice-13](./morpion-exercice-13) | 13e site : un morpion contre l'ordinateur (2 difficultés, ligne gagnante, scores enregistrés) | HTML, CSS, JavaScript | [Ouvrir](https://nyxatlas.github.io/projets-intermediaire/morpion-exercice-13/) |
| [collection-exercice-14](./collection-exercice-14) | 14e site : un gestionnaire de collection de cartes (ajouter, modifier, supprimer, rechercher, trier, exporter en CSV) | HTML, CSS, JavaScript | [Ouvrir](https://nyxatlas.github.io/projets-intermediaire/collection-exercice-14/) |
| [calculatrice-exercice-15](./calculatrice-exercice-15) | 15e site : une calculatrice utilisable à la souris et au clavier, avec historique des calculs | HTML, CSS, JavaScript | [Ouvrir](https://nyxatlas.github.io/projets-intermediaire/calculatrice-exercice-15/) |
| [inscription-exercice-16](./inscription-exercice-16) | 16e site : un formulaire d'inscription vérifié pendant la frappe (regex, âge minimum, solidité du mot de passe) | HTML, CSS, JavaScript | [Ouvrir](https://nyxatlas.github.io/projets-intermediaire/inscription-exercice-16/) |
| [kanban-exercice-17](./kanban-exercice-17) | 17e site : un tableau Kanban (À faire / En cours / Terminé) avec glisser-déposer, priorités et modification au double-clic | HTML, CSS, JavaScript | [Ouvrir](https://nyxatlas.github.io/projets-intermediaire/kanban-exercice-17/) |
| [snake-exercice-18](./snake-exercice-18) | 18e site : le jeu Snake dessiné dans un canvas (clavier, manette tactile, pause, vitesse qui augmente, record) | HTML, CSS, JavaScript | [Ouvrir](https://nyxatlas.github.io/projets-intermediaire/snake-exercice-18/) |
| [motdepasse-exercice-19](./motdepasse-exercice-19) | 19e site : un générateur de mots de passe sécurisé (hasard cryptographique, réglages, entropie, copie en un clic) | HTML, CSS, JavaScript | [Ouvrir](https://nyxatlas.github.io/projets-intermediaire/motdepasse-exercice-19/) |
| [pomodoro-exercice-20](./pomodoro-exercice-20) | 20e site : un minuteur Pomodoro (travail / pauses, cercle de progression, son, notifications, sessions du jour) | HTML, CSS, JavaScript | [Ouvrir](https://nyxatlas.github.io/projets-intermediaire/pomodoro-exercice-20/) |
| [contact-php-exercice-21](./contact-php-exercice-21) | 21e site, premier en PHP : un formulaire de contact vérifié par le serveur (CSRF, anti-robot, XSS, Post/Redirect/Get) | PHP, HTML, CSS | [Code et lancement](./contact-php-exercice-21#readme) |
| [collection-php-exercice-22](./collection-php-exercice-22) | 22e site : la collection de cartes de l'exercice 14, enregistrée dans une base MySQL (CRUD complet avec PDO, recherche, tri) | PHP, MySQL, HTML, CSS | [Code et lancement](./collection-php-exercice-22#readme) |
| [connexion-php-exercice-23](./connexion-php-exercice-23) | 23e site : un espace membre (inscription, connexion, déconnexion, page réservée aux membres) | PHP, MySQL, HTML, CSS | [Code et lancement](./connexion-php-exercice-23#readme) |
| [collection-membres-exercice-24](./collection-membres-exercice-24) | 24e site : les exercices 22 et 23 réunis, chaque membre gère sa propre collection et un classement public compare les collections (clé étrangère, jointures) | PHP, MySQL, HTML, CSS | [Code et lancement](./collection-membres-exercice-24#readme) |
| [budget-exercice-25](./budget-exercice-25) | 25e site : un gestionnaire de budget (revenus / dépenses par mois, limite mensuelle, graphique en anneau, export CSV) | HTML, CSS, JavaScript | [Ouvrir](https://nyxatlas.github.io/projets-intermediaire/budget-exercice-25/) |

Les exercices en PHP ne peuvent pas tourner sur GitHub Pages : leur dossier explique comment les lancer sur son ordinateur et liste les tests réalisés.

## Ce que j'ai appris

**Exercice 9**
- Gérer un formulaire en JavaScript avec l'événement `submit` et `preventDefault()`
- Ranger les données dans un tableau d'objets (`{ id, texte, faite }`)
- Créer des éléments HTML depuis le JavaScript avec `createElement()` et `appendChild()`
- Parcourir et trier un tableau avec `forEach()` et `filter()`
- Enregistrer les données dans le navigateur avec `localStorage` et `JSON.stringify()` / `JSON.parse()`
- Lire un attribut `data-` avec `dataset`
- Afficher du texte tapé par l'utilisateur avec `textContent` (et pas `innerHTML`) pour éviter d'exécuter du code
- Nettoyer une saisie avec `trim()`

**Exercice 10**
- Stocker les questions dans un tableau d'objets (question, choix, bonne réponse, explication)
- Passer d'un écran à l'autre (accueil, question, résultat) en ajoutant ou enlevant une classe
- Faire un compte à rebours avec `setInterval()` et l'arrêter avec `clearInterval()`
- Récupérer l'index dans une boucle avec `forEach(function (element, index) { ... })`
- Désactiver des boutons avec `disabled` une fois la réponse donnée
- Faire avancer une barre de progression en changeant `style.width`
- Calculer un pourcentage et afficher un message différent avec `if` / `else if`
- Garder le meilleur score avec `localStorage` et convertir le texte avec `Number()`

**Exercice 11**
- Interroger une API (Open-Meteo, gratuite et sans clé) avec `fetch()`
- Attendre la réponse du serveur avec `async` / `await`
- Transformer la réponse en objet JavaScript avec `.json()`
- Enchaîner deux appels : d'abord trouver la ville (latitude / longitude), puis sa météo
- Gérer les erreurs (ville introuvable, serveur indisponible) avec `try` / `catch` et `throw new Error()`
- Protéger le texte dans une adresse avec `encodeURIComponent()`
- Parcourir les tableaux de prévisions avec une boucle `for`
- Utiliser les dates avec `new Date()` et `getDay()`

**Exercice 12**
- Mélanger un tableau avec l'algorithme de Fisher-Yates et `Math.random()`
- Doubler une liste avec `concat()` pour créer les paires
- Ranger les cartes dans une grille CSS (`display: grid` et `grid-template-columns`)
- Faire retourner une carte en 3D avec `transform: rotateY()`, `perspective` et `backface-visibility`
- Garder des informations dans un élément avec `dataset` pour comparer deux cartes
- Retarder une action avec `setTimeout()` et l'annuler avec `clearTimeout()`
- Bloquer les clics pendant une animation avec une variable `bloque`
- Sortir tôt d'une fonction avec `return` quand un clic doit être ignoré

**Exercice 13**
- Représenter le plateau avec un tableau de 9 cases et les 8 lignes gagnantes avec un tableau de tableaux
- Parcourir un tableau avec une boucle `for...of`
- Transformer et filtrer avec `map()`, `filter()` et chercher avec `indexOf()`
- Programmer une petite intelligence pour l'ordinateur : gagner, sinon bloquer, sinon prendre le centre, puis un coin
- Lire un menu déroulant (`select`) et réagir à l'événement `change`
- Séparer la logique du jeu (le tableau) et l'affichage (les boutons)
- Enregistrer un objet de scores avec `localStorage` et `JSON.stringify()` / `JSON.parse()`

**Exercice 14**
- Écrire un CRUD complet : ajouter (Create), afficher (Read), modifier (Update) et supprimer (Delete)
- Créer une classe avec `class`, un `constructor` et une méthode, puis des objets avec `new`
- Utiliser le même formulaire pour ajouter et pour modifier (variable `idEnModification`)
- Retrouver un élément avec `find()` et sa position avec `findIndex()`
- Trier un tableau avec `sort()` et une fonction de comparaison, et comparer du texte avec `localeCompare()`
- Additionner des valeurs avec `reduce()`
- Vérifier une saisie avant de l'enregistrer (`Number.isInteger()`, `isNaN()`)
- Demander une confirmation avec `confirm()` avant de supprimer
- Afficher des prix en euros avec `Intl.NumberFormat`
- Créer et télécharger un fichier CSV avec `Blob` et `URL.createObjectURL()`

**Exercice 15**
- Garder tout l'état de l'application dans un seul objet (`etat`)
- Calculer sans `eval()` (dangereux : il exécute n'importe quel texte comme du code), avec un `switch` / `case`
- Mettre un seul écouteur sur le parent des touches (délégation d'événement) et retrouver le bouton cliqué avec `closest()`
- Réagir au clavier avec l'événement `keydown` et `evenement.key`
- Utiliser la même fonction pour la souris et le clavier
- Corriger les erreurs d'arrondi des nombres à virgule (`0.1 + 0.2`) avec `Math.round()`
- Gérer les cas spéciaux : division par zéro, nombres trop longs (`toExponential()`)
- Manipuler du texte avec `slice()`, `startsWith()`, `includes()` et `replace()`
- Ajouter au début d'un tableau avec `unshift()` et garder les 10 derniers éléments avec `slice()`
- Activer ou désactiver une classe selon une condition avec `classList.toggle()`

**Exercice 16**
- Vérifier la forme d'un texte avec une expression régulière (regex) et `test()` : pseudo, e-mail, téléphone français
- Nettoyer une saisie avec une regex et `replace()` (espaces, points, tirets)
- Vérifier chaque champ pendant la frappe avec l'événement `input`
- Ranger les fonctions de vérification dans un objet, une par champ
- Vérifier que toutes les règles sont respectées avec `every()`, et parcourir un objet avec `Object.keys()`, `Object.values()` et `Object.entries()`
- Calculer un âge à partir d'une date de naissance (`getFullYear()`, `getMonth()`, `getDate()`)
- Afficher une jauge de solidité du mot de passe et cocher les règles respectées
- Afficher / cacher un mot de passe en changeant `type` entre `password` et `text`
- Activer le bouton seulement quand tout est valide (`disabled`) et signaler les erreurs aux lecteurs d'écran (`aria-invalid`)
- Comprendre que la vérification en JavaScript ne suffit pas : le serveur doit tout revérifier

**Exercice 17**
- Faire un glisser-déposer avec l'API Drag and Drop : `draggable`, événements `dragstart`, `dragover`, `dragleave`, `drop` et `dragend`
- Autoriser le dépôt dans une zone avec `preventDefault()` dans `dragover`
- Transporter l'identifiant de la carte pendant le glisser avec `dataTransfer.setData()` / `getData()`
- Prévoir une autre façon de déplacer les cartes (boutons flèches) pour le clavier et les écrans tactiles
- Modifier un texte directement dans la page avec `contenteditable`, valider avec Entrée et annuler avec Échap
- Réagir à la perte du focus avec l'événement `blur` et un écouteur qui ne sert qu'une fois (`{ once: true }`)
- Enchaîner `filter()` puis `sort()` pour afficher chaque colonne triée par priorité
- Ajouter plusieurs éléments d'un coup avec `append()`
- Passer les colonnes l'une sous l'autre sur téléphone avec une media query

**Exercice 18**
- Dessiner dans un `canvas` avec `getContext("2d")` : rectangles (`fillRect`), lignes (`moveTo`, `lineTo`, `stroke`) et cercles (`arc`)
- Écrire une boucle de jeu : déplacer, vérifier les collisions, redessiner, puis relancer avec `setTimeout()`
- Utiliser `setTimeout()` plutôt que `setInterval()` pour changer la vitesse à chaque tour
- Représenter le serpent par un tableau de cases : `unshift()` ajoute la tête, `pop()` retire la queue
- Détecter les collisions avec les murs et avec le serpent lui-même grâce à `some()`
- Placer la pomme au hasard sur une case libre avec une boucle `do...while`
- Empêcher le demi-tour en comparant la nouvelle direction à l'inverse de l'actuelle
- Diriger au clavier (flèches et ZQSD) avec un objet de correspondance, et bloquer le défilement de la page avec `preventDefault()`
- Mettre le jeu en pause quand on change d'onglet avec l'événement `visibilitychange`
- Afficher la manette tactile seulement sur téléphone avec la media query `(hover: hover) and (pointer: fine)`

**Exercice 19**
- Comprendre pourquoi `Math.random()` ne convient pas à la sécurité, et utiliser `crypto.getRandomValues()` avec un `Uint32Array`
- Éviter le biais du modulo en rejetant les valeurs de la dernière tranche (boucle `do...while`)
- Garantir au moins un caractère de chaque type coché, puis mélanger avec Fisher-Yates
- Échanger deux cases d'un tableau en une ligne avec la déstructuration `[a, b] = [b, a]`
- Transformer un texte en tableau de caractères avec `[...texte]`, filtrer puis recoller avec `join()`
- Calculer l'entropie d'un mot de passe avec `Math.log2()` et l'afficher sous forme de jauge
- Lire un curseur (`input type="range"`) en direct avec l'événement `input`
- Copier dans le presse-papiers avec `navigator.clipboard.writeText()`, `async` / `await` et un plan B si le navigateur refuse
- Garder l'historique en mémoire seulement : un mot de passe ne doit jamais être stocké en clair

**Exercice 20**
- Faire un minuteur précis en notant l'heure de fin avec `Date.now()` plutôt qu'en comptant les secondes (`setInterval` peut prendre du retard)
- Formater un temps en `mm:ss` avec `padStart()`
- Dessiner un cercle de progression en SVG avec `stroke-dasharray` et `stroke-dashoffset`
- Changer la couleur de toute la page avec une variable CSS (`--couleur`) et une classe sur le `body`
- Afficher le temps restant dans le titre de l'onglet avec `document.title`
- Créer un son sans fichier avec la Web Audio API (`AudioContext`, oscillateur, volume)
- Envoyer une notification du navigateur après avoir demandé la permission (`Notification.requestPermission()`)
- Remettre le compteur de sessions à zéro chaque jour en enregistrant la date avec le nombre
- Garder une saisie entre un minimum et un maximum avec `Math.min()` et `Math.max()`
- Cacher des réglages dans un bloc dépliable avec `details` et `summary`, sans JavaScript

**Exercice 21 (PHP)**
- Recevoir un formulaire côté serveur avec `$_SERVER["REQUEST_METHOD"]` et `$_POST`, et éviter les erreurs avec l'opérateur `??`
- Ne jamais faire confiance au navigateur : tout revérifier en PHP (`trim()`, `mb_strlen()`, `filter_var()` avec `FILTER_VALIDATE_EMAIL`)
- Accepter seulement les valeurs prévues avec une liste blanche (`array_key_exists()`)
- Se protéger de la faille XSS en affichant les saisies avec `htmlspecialchars()`
- Se protéger de la faille CSRF avec un jeton secret (`random_bytes()`, `bin2hex()`) rangé dans la session et comparé avec `hash_equals()`
- Bloquer les robots avec un champ « pot de miel » invisible
- Garder des informations d'une page à l'autre avec `session_start()` et `$_SESSION`
- Éviter le double envoi avec la méthode Post/Redirect/Get : `header("Location: ...")` puis `exit`
- Mélanger PHP et HTML avec `<?= ?>`, `if / endif` et `foreach / endforeach`

**Exercice 22 (PHP + MySQL)**
- Créer une base et une table en SQL (`CREATE TABLE`, clé primaire, `UNIQUE`, `ENUM`, `DECIMAL`)
- Se connecter à MySQL avec PDO et un fichier de configuration qui ne va pas sur GitHub (`.gitignore`)
- Faire un CRUD complet : `INSERT`, `SELECT`, `UPDATE`, `DELETE`
- Utiliser des requêtes préparées (`prepare` + `execute`) pour bloquer l'injection SQL
- Trier sans danger grâce à une liste blanche de colonnes, chercher avec `LIKE`
- Calculer des statistiques avec `COUNT` et `SUM`, et gérer l'erreur de doublon (code 23000)

**Exercice 23 (PHP + MySQL)**
- Enregistrer un mot de passe avec `password_hash()` et le vérifier avec `password_verify()`
- Garder un utilisateur connecté avec `$_SESSION`, et protéger une page avec une fonction `exigerConnexion()`
- Changer l'identifiant de session à la connexion (`session_regenerate_id`) et sécuriser le cookie (`httponly`, `samesite`)
- Limiter les essais de connexion contre la force brute
- Découper un site en fichiers réutilisables avec `require` (haut de page, bas de page, fonctions)

**Exercice 24 (PHP + MySQL)**
- Relier deux tables avec une clé étrangère (`FOREIGN KEY ... REFERENCES ... ON DELETE CASCADE`)
- Faire une clé `UNIQUE` sur plusieurs colonnes (un membre ne peut pas avoir deux fois la même carte)
- Assembler des tables avec `INNER JOIN` et `LEFT JOIN`, et regrouper avec `GROUP BY`
- Écrire une sous-requête pour calculer le rang d'un membre
- Protéger les données de chaque membre : `AND utilisateur_id = ?` avec l'id de la session dans chaque requête, pour qu'on ne puisse pas modifier les cartes d'un autre en changeant l'id

**Exercice 25**
- Dessiner un graphique en anneau dans un `canvas` avec `arc()`, `fill()` et `fillText()`
- Calculer des totaux avec `reduce()` et regrouper des données avec un objet `Map`
- Afficher des montants en euros avec `Intl.NumberFormat`
- Filtrer les opérations par mois avec `<input type="month">` et `startsWith()`
- Protéger un export CSV contre l'injection de formules dans Excel

---
Auteur : Théo Dorival (nyxatlas)
