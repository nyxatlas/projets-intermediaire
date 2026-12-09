// Exercice 12 - Jeu de memory

// ---------- Les donnees ----------

// 8 symboles differents : chacun sera present 2 fois (8 paires = 16 cartes)
const SYMBOLES = ["🍎", "🚀", "🎧", "⚽", "🐱", "🌵", "🎲", "💎"];


// ---------- Les elements de la page ----------

const plateau = document.getElementById("plateau");
const affichageCoups = document.getElementById("coups");
const affichagePaires = document.getElementById("paires");
const affichageTemps = document.getElementById("temps");
const blocVictoire = document.getElementById("victoire");
const resume = document.getElementById("resume");
const record = document.getElementById("record");


// ---------- Les variables du jeu ----------

let premiereCarte = null;   // la 1re carte retournee du tour
let secondeCarte = null;    // la 2e carte retournee du tour
let bloque = false;         // true pendant qu'on attend que 2 cartes se recachent
let coups = 0;
let paires = 0;
let secondes = 0;
let minuteur = null;        // le chrono (setInterval)
let attente = null;         // le delai avant de recacher deux cartes (setTimeout)


// ---------- Les fonctions ----------

// Melange un tableau (algorithme de Fisher-Yates) :
// on part de la fin et on echange chaque case avec une case au hasard avant elle
function melanger(tableau) {
    for (let i = tableau.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const temporaire = tableau[i];
        tableau[i] = tableau[j];
        tableau[j] = temporaire;
    }
    return tableau;
}

// Prepare une nouvelle partie
function nouvellePartie() {
    // On remet tout a zero
    clearInterval(minuteur);
    clearTimeout(attente);   // au cas ou on recommence pendant que 2 cartes se recachent
    minuteur = null;
    premiereCarte = null;
    secondeCarte = null;
    bloque = false;
    coups = 0;
    paires = 0;
    secondes = 0;
    mettreAJourInfos();
    blocVictoire.classList.add("cache");

    // On double la liste des symboles avec concat(), puis on melange
    const cartes = melanger(SYMBOLES.concat(SYMBOLES));

    // On cree les 16 cartes dans le plateau
    plateau.innerHTML = "";
    cartes.forEach(function (symbole) {
        const carte = document.createElement("div");
        carte.className = "carte";
        // On garde le symbole dans un attribut data- pour comparer plus tard
        carte.dataset.symbole = symbole;

        const interieur = document.createElement("div");
        interieur.className = "interieur";

        const dos = document.createElement("div");
        dos.className = "face dos";
        dos.textContent = "?";

        const devant = document.createElement("div");
        devant.className = "face devant";
        devant.textContent = symbole;

        interieur.appendChild(dos);
        interieur.appendChild(devant);
        carte.appendChild(interieur);

        carte.addEventListener("click", function () {
            retournerCarte(carte);
        });

        plateau.appendChild(carte);
    });
}

// Quand on clique sur une carte
function retournerCarte(carte) {
    // On ignore le clic si :
    // - on attend que deux cartes se recachent
    // - la carte est deja retournee ou deja trouvee
    if (bloque) return;
    if (carte.classList.contains("retournee")) return;

    // Le chrono demarre au premier clic de la partie
    if (minuteur === null) {
        demarrerChrono();
    }

    carte.classList.add("retournee");

    if (premiereCarte === null) {
        // C'est la 1re carte du tour : on la retient et on attend la 2e
        premiereCarte = carte;
        return;
    }

    // C'est la 2e carte du tour
    secondeCarte = carte;
    coups = coups + 1;
    mettreAJourInfos();
    comparerCartes();
}

// Compare les deux cartes retournees
function comparerCartes() {
    if (premiereCarte.dataset.symbole === secondeCarte.dataset.symbole) {
        // C'est une paire : les cartes restent visibles
        premiereCarte.classList.add("trouvee");
        secondeCarte.classList.add("trouvee");
        paires = paires + 1;
        mettreAJourInfos();
        finDuTour();

        if (paires === SYMBOLES.length) {
            victoire();
        }
    } else {
        // Ce n'est pas une paire : on bloque le jeu un instant,
        // puis setTimeout recache les deux cartes apres 900 ms
        bloque = true;
        attente = setTimeout(function () {
            premiereCarte.classList.remove("retournee");
            secondeCarte.classList.remove("retournee");
            finDuTour();
        }, 900);
    }
}

// Prepare le tour suivant
function finDuTour() {
    premiereCarte = null;
    secondeCarte = null;
    bloque = false;
}

function demarrerChrono() {
    minuteur = setInterval(function () {
        secondes = secondes + 1;
        mettreAJourInfos();
    }, 1000);
}

function mettreAJourInfos() {
    affichageCoups.textContent = coups;
    affichagePaires.textContent = paires;
    affichageTemps.textContent = secondes + " s";
}

// Fin de partie
function victoire() {
    clearInterval(minuteur);
    resume.textContent = "Tu as trouvé les 8 paires en " + coups + " coups et " + secondes + " secondes.";

    // Le record = le plus petit nombre de coups, garde dans le navigateur
    const ancienRecord = localStorage.getItem("recordMemory");

    if (ancienRecord === null || coups < Number(ancienRecord)) {
        localStorage.setItem("recordMemory", coups);
        record.textContent = "Nouveau record !";
    } else {
        record.textContent = "Ton record : " + ancienRecord + " coups.";
    }

    blocVictoire.classList.remove("cache");
}


// ---------- Les evenements ----------

document.getElementById("bouton-recommencer").addEventListener("click", nouvellePartie);

// On lance une premiere partie au chargement de la page
nouvellePartie();
