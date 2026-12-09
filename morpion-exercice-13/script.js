// Exercice 13 - Morpion contre l'ordinateur

// ---------- Les donnees ----------

// La grille est un tableau de 9 cases : "" (vide), "X" ou "O".
// Les cases sont numerotees comme ceci :
//  0 | 1 | 2
//  3 | 4 | 5
//  6 | 7 | 8
let grille = ["", "", "", "", "", "", "", "", ""];

// Les 8 facons de gagner (3 lignes, 3 colonnes, 2 diagonales)
const LIGNES_GAGNANTES = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8],
    [0, 3, 6], [1, 4, 7], [2, 5, 8],
    [0, 4, 8], [2, 4, 6]
];

const JOUEUR = "X";
const ORDI = "O";

let partieFinie = false;
let attenteOrdi = null;   // le setTimeout du coup de l'ordinateur

// Les scores sont gardes dans le navigateur (un objet transforme en texte)
let scores = JSON.parse(localStorage.getItem("scoresMorpion")) || { joueur: 0, egalite: 0, ordi: 0 };


// ---------- Les elements de la page ----------

const zoneGrille = document.getElementById("grille");
const message = document.getElementById("message");
const choixDifficulte = document.getElementById("difficulte");
const scoreJoueur = document.getElementById("score-joueur");
const scoreEgalite = document.getElementById("score-egalite");
const scoreOrdi = document.getElementById("score-ordi");


// ---------- La logique du jeu ----------

// Renvoie la ligne gagnante pour ce symbole, ou null s'il n'a pas gagne
function chercherGagnant(symbole) {
    for (const ligne of LIGNES_GAGNANTES) {
        const a = ligne[0];
        const b = ligne[1];
        const c = ligne[2];
        if (grille[a] === symbole && grille[b] === symbole && grille[c] === symbole) {
            return ligne;
        }
    }
    return null;
}

// Renvoie la liste des numeros de cases vides
function casesVides() {
    const vides = [];
    for (let i = 0; i < grille.length; i++) {
        if (grille[i] === "") {
            vides.push(i);
        }
    }
    return vides;
}

// Cherche une case qui fait gagner ce symbole tout de suite (ou -1)
function caseQuiGagne(symbole) {
    for (const ligne of LIGNES_GAGNANTES) {
        // On compte combien de cases de la ligne ont deja ce symbole
        const valeurs = ligne.map(function (i) { return grille[i]; });
        const nbSymbole = valeurs.filter(function (v) { return v === symbole; }).length;
        const indexVide = valeurs.indexOf("");

        // 2 symboles + 1 case vide = coup gagnant
        if (nbSymbole === 2 && indexVide !== -1) {
            return ligne[indexVide];
        }
    }
    return -1;
}

function caseAuHasard(liste) {
    return liste[Math.floor(Math.random() * liste.length)];
}

// Choisit la case de l'ordinateur
function choisirCoupOrdi() {
    const vides = casesVides();

    // En facile, l'ordinateur joue au hasard
    if (choixDifficulte.value === "facile") {
        return caseAuHasard(vides);
    }

    // En normal, il suit des regles dans l'ordre :
    // 1) gagner s'il peut
    const gagner = caseQuiGagne(ORDI);
    if (gagner !== -1) return gagner;

    // 2) bloquer le joueur s'il va gagner
    const bloquer = caseQuiGagne(JOUEUR);
    if (bloquer !== -1) return bloquer;

    // 3) prendre le centre
    if (grille[4] === "") return 4;

    // 4) prendre un coin libre
    const coins = [0, 2, 6, 8].filter(function (i) { return grille[i] === ""; });
    if (coins.length > 0) return caseAuHasard(coins);

    // 5) sinon, n'importe quelle case
    return caseAuHasard(vides);
}

// Pose un symbole sur une case et verifie si la partie est finie
function jouer(index, symbole) {
    grille[index] = symbole;
    afficherGrille();

    const ligneGagnante = chercherGagnant(symbole);

    if (ligneGagnante !== null) {
        if (symbole === JOUEUR) {
            terminer("Bravo, tu as gagné !", "gagne", "joueur");
        } else {
            terminer("L'ordinateur a gagné...", "perdu", "ordi");
        }
        surlignerLigne(ligneGagnante);
        return true;
    }

    if (casesVides().length === 0) {
        terminer("Égalité !", "", "egalite");
        return true;
    }

    return false;
}

// Quand le joueur clique sur une case
function clicJoueur(index) {
    if (partieFinie || grille[index] !== "") return;

    const fini = jouer(index, JOUEUR);
    if (fini) return;

    // On bloque la grille pendant que l'ordinateur "reflechit"
    message.textContent = "L'ordinateur réfléchit...";
    bloquerGrille(true);

    attenteOrdi = setTimeout(function () {
        const coup = choisirCoupOrdi();
        const finiOrdi = jouer(coup, ORDI);
        if (!finiOrdi) {
            message.textContent = "À toi de jouer !";
            bloquerGrille(false);
        }
    }, 500);
}

function terminer(texte, classe, gagnant) {
    partieFinie = true;
    message.textContent = texte;
    message.className = "message " + classe;
    bloquerGrille(true);

    // On ajoute 1 au bon score, puis on sauvegarde
    scores[gagnant] = scores[gagnant] + 1;
    localStorage.setItem("scoresMorpion", JSON.stringify(scores));
    afficherScores();
}


// ---------- L'affichage ----------

// On cree les 9 cases une seule fois
function creerGrille() {
    for (let i = 0; i < 9; i++) {
        const bouton = document.createElement("button");
        bouton.className = "case";
        bouton.setAttribute("aria-label", "Case " + (i + 1));
        bouton.addEventListener("click", function () {
            clicJoueur(i);
        });
        zoneGrille.appendChild(bouton);
    }
}

// Met a jour le texte et la couleur des cases selon le tableau "grille"
function afficherGrille() {
    const boutons = zoneGrille.querySelectorAll(".case");
    boutons.forEach(function (bouton, i) {
        bouton.textContent = grille[i];
        bouton.classList.remove("x", "o");
        if (grille[i] === JOUEUR) bouton.classList.add("x");
        if (grille[i] === ORDI) bouton.classList.add("o");
    });
}

function bloquerGrille(bloquer) {
    const boutons = zoneGrille.querySelectorAll(".case");
    boutons.forEach(function (bouton) {
        bouton.disabled = bloquer;
    });
}

function surlignerLigne(ligne) {
    const boutons = zoneGrille.querySelectorAll(".case");
    ligne.forEach(function (i) {
        boutons[i].classList.add("gagnante");
    });
}

function afficherScores() {
    scoreJoueur.textContent = scores.joueur;
    scoreEgalite.textContent = scores.egalite;
    scoreOrdi.textContent = scores.ordi;
}

function nouvellePartie() {
    clearTimeout(attenteOrdi);
    grille = ["", "", "", "", "", "", "", "", ""];
    partieFinie = false;
    message.textContent = "À toi de jouer !";
    message.className = "message";
    zoneGrille.querySelectorAll(".case").forEach(function (bouton) {
        bouton.classList.remove("gagnante");
    });
    afficherGrille();
    bloquerGrille(false);
}


// ---------- Les evenements ----------

document.getElementById("bouton-rejouer").addEventListener("click", nouvellePartie);

document.getElementById("bouton-reset").addEventListener("click", function () {
    scores = { joueur: 0, egalite: 0, ordi: 0 };
    localStorage.removeItem("scoresMorpion");
    afficherScores();
});

// Changer la difficulte relance une partie
choixDifficulte.addEventListener("change", nouvellePartie);


// ---------- Au chargement ----------
creerGrille();
afficherScores();
nouvellePartie();
