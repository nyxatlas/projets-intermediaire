// Exercice 9 - Ma to-do list

// ---------- Les elements de la page ----------

const formulaire = document.getElementById("formulaire");
const champTache = document.getElementById("champ-tache");
const erreur = document.getElementById("erreur");
const liste = document.getElementById("liste");
const listeVide = document.getElementById("liste-vide");
const compteur = document.getElementById("compteur");
const boutonVider = document.getElementById("vider");
const boutonsFiltre = document.querySelectorAll(".filtre");


// ---------- Les donnees ----------

// Chaque tache est un objet : { id, texte, faite }
// On recupere les taches enregistrees dans le navigateur (localStorage).
// S'il n'y a rien, on part d'un tableau vide.
let taches = JSON.parse(localStorage.getItem("taches")) || [];

// Le filtre choisi : "toutes", "a-faire" ou "faites"
let filtreActuel = "toutes";


// ---------- Les fonctions ----------

// Enregistre le tableau dans le navigateur (localStorage ne garde que du texte)
function sauvegarder() {
    localStorage.setItem("taches", JSON.stringify(taches));
}

// Redessine toute la liste a partir du tableau "taches"
function afficherTaches() {
    // On vide la liste avant de la remplir
    liste.innerHTML = "";

    // On garde seulement les taches qui correspondent au filtre
    const tachesAffichees = taches.filter(function (tache) {
        if (filtreActuel === "a-faire") {
            return tache.faite === false;
        } else if (filtreActuel === "faites") {
            return tache.faite === true;
        }
        return true;
    });

    // Pour chaque tache, on cree un element <li>
    tachesAffichees.forEach(function (tache) {
        const li = document.createElement("li");
        if (tache.faite) {
            li.classList.add("faite");
        }

        // La case a cocher
        const caseACocher = document.createElement("input");
        caseACocher.type = "checkbox";
        caseACocher.checked = tache.faite;
        caseACocher.addEventListener("change", function () {
            basculerTache(tache.id);
        });

        // Le texte (textContent evite que du code HTML soit execute)
        const texte = document.createElement("span");
        texte.className = "texte";
        texte.textContent = tache.texte;

        // Le bouton pour supprimer
        const boutonSupprimer = document.createElement("button");
        boutonSupprimer.className = "supprimer";
        boutonSupprimer.textContent = "✕";
        boutonSupprimer.title = "Supprimer";
        boutonSupprimer.addEventListener("click", function () {
            supprimerTache(tache.id);
        });

        // On met les 3 elements dans le <li>, puis le <li> dans la liste
        li.appendChild(caseACocher);
        li.appendChild(texte);
        li.appendChild(boutonSupprimer);
        liste.appendChild(li);
    });

    // Message si rien a afficher
    if (tachesAffichees.length === 0) {
        listeVide.classList.remove("cache");
    } else {
        listeVide.classList.add("cache");
    }

    mettreAJourCompteur();
}

// Affiche le nombre de taches qui restent a faire
function mettreAJourCompteur() {
    const restantes = taches.filter(function (tache) {
        return tache.faite === false;
    }).length;

    // "tache" au singulier ou au pluriel
    if (restantes <= 1) {
        compteur.textContent = restantes + " tâche à faire";
    } else {
        compteur.textContent = restantes + " tâches à faire";
    }
}

// Ajoute une nouvelle tache
function ajouterTache(texte) {
    const nouvelleTache = {
        id: Date.now(),   // un nombre unique (l'heure en millisecondes)
        texte: texte,
        faite: false
    };
    taches.push(nouvelleTache);
    sauvegarder();
    afficherTaches();
}

// Coche ou decoche une tache
function basculerTache(id) {
    taches.forEach(function (tache) {
        if (tache.id === id) {
            tache.faite = !tache.faite;
        }
    });
    sauvegarder();
    afficherTaches();
}

// Supprime une tache
function supprimerTache(id) {
    taches = taches.filter(function (tache) {
        return tache.id !== id;
    });
    sauvegarder();
    afficherTaches();
}


// ---------- Les evenements ----------

// Quand on envoie le formulaire (bouton Ajouter ou touche Entree)
formulaire.addEventListener("submit", function (evenement) {
    // Empeche la page de se recharger
    evenement.preventDefault();

    // trim() enleve les espaces au debut et a la fin
    const texte = champTache.value.trim();

    if (texte === "") {
        erreur.textContent = "Écris d'abord une tâche !";
        return;
    }

    erreur.textContent = "";
    ajouterTache(texte);
    champTache.value = "";
    champTache.focus();
});

// Les boutons de filtre
boutonsFiltre.forEach(function (bouton) {
    bouton.addEventListener("click", function () {
        // On enleve "actif" de tous les boutons, puis on le met sur celui clique
        boutonsFiltre.forEach(function (b) {
            b.classList.remove("actif");
        });
        bouton.classList.add("actif");

        // data-filtre="..." dans le HTML se lit avec dataset.filtre
        filtreActuel = bouton.dataset.filtre;
        afficherTaches();
    });
});

// Supprime toutes les taches faites
boutonVider.addEventListener("click", function () {
    taches = taches.filter(function (tache) {
        return tache.faite === false;
    });
    sauvegarder();
    afficherTaches();
});


// ---------- Au chargement de la page ----------
afficherTaches();
