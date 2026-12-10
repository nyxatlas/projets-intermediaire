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

---
Auteur : Théo Dorival (nyxatlas)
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

---
Auteur : Théo Dorival (nyxatlas)
