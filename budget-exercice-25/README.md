# Exercice 25 - Gestionnaire de budget

Une application pour suivre ses revenus et ses dépenses mois par mois, avec un graphique dessiné à la main dans un `canvas`.

👉 [Ouvrir le site](https://nyxatlas.github.io/projets-intermediaire/budget-exercice-25/)

## Fonctionnalités

- Ajouter une dépense ou un revenu : libellé, montant (la virgule est acceptée), catégorie, date
- Les catégories changent selon le type (Courses, Logement, Transport... ou Salaire, Aide, Vente...)
- Choix du mois : revenus, dépenses et solde du mois (solde en vert ou en rouge)
- Limite de dépenses par mois avec une jauge : bleue, orange à partir de 80 %, rouge si la limite est dépassée
- Graphique en anneau des dépenses par catégorie, avec la légende et les pourcentages
- Liste des opérations du mois (la plus récente en haut), filtre Tout / Revenus / Dépenses, suppression avec confirmation
- Export du mois en CSV, qui s'ouvre directement dans Excel avec les accents
- Tout est enregistré dans le navigateur (localStorage)
- Adapté au téléphone

## Ce que j'ai utilisé

- **Canvas** : `arc()`, `moveTo()`, `fill()` pour dessiner chaque part de l'anneau, `fillText()` pour le total au centre
- **Tableaux** : `filter()`, `reduce()` pour les totaux, `sort()` avec `localeCompare()`, `find()`
- **Map** pour regrouper les dépenses par catégorie, puis `[...map.entries()]` pour les trier
- **Intl.NumberFormat** pour afficher les montants en euros à la française
- **Délégation d'événement** : un seul écouteur sur la liste pour tous les boutons Supprimer (`closest()`, `dataset`)
- **Dates locales** (`getFullYear`, `getMonth`, `padStart`) plutôt que `toISOString()` qui est en heure UTC
- **Blob** + `URL.createObjectURL()` pour créer le fichier CSV

## Sécurité

- Les textes tapés sont affichés avec `textContent` : du HTML dans un libellé s'affiche comme du texte
- Dans le CSV, un libellé qui commence par `=`, `+`, `-` ou `@` reçoit une apostrophe devant : Excel ne l'exécute pas comme une formule (« injection CSV »)
- Si le localStorage contient des données abîmées, l'application repart de zéro au lieu de planter (`try / catch`)

## Tests réalisés

- Formulaire vide ou montant « abc » : message d'erreur, rien n'est ajouté
- 6 opérations en décembre et 1 en novembre : bons totaux pour chaque mois, l'ajout en novembre affiche novembre
- Graphique et légende : parts triées de la plus grosse à la plus petite, pourcentages corrects
- Limite à 800 € puis 700 € : jauge rouge et montant du dépassement
- Filtre Revenus, suppression, rechargement de la page : tout est conservé
- Export CSV : accents corrects dans Excel, formule neutralisée
- Affichage sur un écran de téléphone (390 px)
