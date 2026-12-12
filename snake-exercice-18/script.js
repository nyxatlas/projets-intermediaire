// Exercice 18 - Jeu Snake avec un canvas


// ---------- Le canvas ----------

const canvas = document.getElementById("jeu");
// getContext("2d") donne les outils pour dessiner (rectangles, cercles, texte...)
const ctx = canvas.getContext("2d");

const TAILLE_CASE = 20;                               // une case = 20 x 20 pixels
const NB_CASES = canvas.width / TAILLE_CASE;          // 400 / 20 = 20 cases par ligne
const VITESSE_DEPART = 150;                           // millisecondes entre deux mouvements
const VITESSE_MAX = 60;

// Les 4 directions : combien de cases on avance en x et en y
const DIRECTIONS = {
    haut: { x: 0, y: -1 },
    bas: { x: 0, y: 1 },
    gauche: { x: -1, y: 0 },
    droite: { x: 1, y: 0 }
};


// ---------- L'etat du jeu ----------

let serpent;          // tableau de cases { x, y } ; serpent[0] = la tete
let direction;        // direction actuelle
let prochaineDirection;
let pomme;
let score;
let vitesse;
let minuteur = null;  // l'identifiant renvoye par setTimeout
let enPause = false;
let enCours = false;

let record = Number(localStorage.getItem("recordSnake")) || 0;


// ---------- Les elements de la page ----------

const affichageScore = document.getElementById("score");
const affichageRecord = document.getElementById("record");
const message = document.getElementById("message");
const messageTexte = document.getElementById("message-texte");
const boutonJouer = document.getElementById("bouton-jouer");

affichageRecord.textContent = record;


// ---------- Demarrer une partie ----------

function nouvellePartie() {
    // Le serpent commence au milieu, avec 3 cases, vers la droite
    serpent = [
        { x: 10, y: 10 },
        { x: 9, y: 10 },
        { x: 8, y: 10 }
    ];
    direction = DIRECTIONS.droite;
    prochaineDirection = direction;
    score = 0;
    vitesse = VITESSE_DEPART;
    enPause = false;
    enCours = true;

    affichageScore.textContent = score;
    placerPomme();
    message.classList.add("cache");

    clearTimeout(minuteur);
    boucle();
}


// ---------- La pomme ----------

function placerPomme() {
    // On tire une case au hasard, jusqu'a en trouver une ou le serpent n'est pas
    do {
        pomme = {
            x: Math.floor(Math.random() * NB_CASES),
            y: Math.floor(Math.random() * NB_CASES)
        };
    } while (estSurLeSerpent(pomme));
}

function estSurLeSerpent(caseTestee) {
    // some() renvoie true si AU MOINS un element respecte la condition
    return serpent.some(function (morceau) {
        return morceau.x === caseTestee.x && morceau.y === caseTestee.y;
    });
}


// ---------- La boucle du jeu ----------

// A chaque tour : on deplace, on verifie, on dessine, puis on relance un tour
function boucle() {
    if (enPause || !enCours) {
        return;
    }
    avancer();
    if (enCours) {
        dessiner();
        // setTimeout (et pas setInterval) pour pouvoir changer la vitesse a chaque tour
        minuteur = setTimeout(boucle, vitesse);
    }
}

function avancer() {
    direction = prochaineDirection;

    // La nouvelle tete = l'ancienne tete + la direction
    const tete = {
        x: serpent[0].x + direction.x,
        y: serpent[0].y + direction.y
    };

    // Collision avec un mur
    const horsDuTerrain = tete.x < 0 || tete.x >= NB_CASES || tete.y < 0 || tete.y >= NB_CASES;

    // Collision avec lui-meme (on ignore le bout de la queue, qui va avancer)
    const surLuiMeme = serpent.slice(0, -1).some(function (morceau) {
        return morceau.x === tete.x && morceau.y === tete.y;
    });

    if (horsDuTerrain || surLuiMeme) {
        finDePartie();
        return;
    }

    // unshift ajoute la nouvelle tete au debut du tableau
    serpent.unshift(tete);

    if (tete.x === pomme.x && tete.y === pomme.y) {
        // Pomme mangee : on ne retire pas la queue, donc le serpent grandit
        score++;
        affichageScore.textContent = score;
        vitesse = Math.max(VITESSE_MAX, vitesse - 5);   // un peu plus rapide
        placerPomme();
    } else {
        // pop retire le dernier morceau : le serpent garde la meme longueur
        serpent.pop();
    }
}


// ---------- Le dessin ----------

function dessiner() {
    // On efface tout le canvas
    ctx.fillStyle = "#222831";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Quadrillage leger
    ctx.strokeStyle = "#2c333d";
    for (let i = 1; i < NB_CASES; i++) {
        ctx.beginPath();
        ctx.moveTo(i * TAILLE_CASE, 0);
        ctx.lineTo(i * TAILLE_CASE, canvas.height);
        ctx.moveTo(0, i * TAILLE_CASE);
        ctx.lineTo(canvas.width, i * TAILLE_CASE);
        ctx.stroke();
    }

    // La pomme : un cercle rouge
    ctx.fillStyle = "crimson";
    ctx.beginPath();
    ctx.arc(
        pomme.x * TAILLE_CASE + TAILLE_CASE / 2,
        pomme.y * TAILLE_CASE + TAILLE_CASE / 2,
        TAILLE_CASE / 2 - 2,
        0,
        Math.PI * 2
    );
    ctx.fill();

    // Le serpent : la tete plus claire que le corps
    serpent.forEach(function (morceau, index) {
        ctx.fillStyle = index === 0 ? "#7ee8ec" : "#00adb5";
        ctx.fillRect(
            morceau.x * TAILLE_CASE + 1,
            morceau.y * TAILLE_CASE + 1,
            TAILLE_CASE - 2,
            TAILLE_CASE - 2
        );
    });
}


// ---------- Fin de partie ----------

function finDePartie() {
    enCours = false;
    clearTimeout(minuteur);

    let texte = "Perdu ! Score : " + score;
    if (score > record) {
        record = score;
        localStorage.setItem("recordSnake", record);
        affichageRecord.textContent = record;
        texte = "Nouveau record : " + score + " !";
    }

    messageTexte.textContent = texte;
    boutonJouer.textContent = "Rejouer";
    message.classList.remove("cache");
}


// ---------- Pause ----------

function basculerPause() {
    if (!enCours) {
        return;
    }
    enPause = !enPause;
    if (enPause) {
        clearTimeout(minuteur);
        messageTexte.textContent = "Pause";
        boutonJouer.textContent = "Reprendre";
        message.classList.remove("cache");
    } else {
        message.classList.add("cache");
        boucle();
    }
}


// ---------- Changer de direction ----------

function changerDirection(nom) {
    const nouvelle = DIRECTIONS[nom];
    // Interdit de faire demi-tour : la nouvelle direction ne doit pas etre l'inverse
    const estDemiTour = nouvelle.x === -direction.x && nouvelle.y === -direction.y;
    if (!estDemiTour) {
        prochaineDirection = nouvelle;
    }
}

// Clavier : fleches et ZQSD
const TOUCHES = {
    ArrowUp: "haut", z: "haut", Z: "haut",
    ArrowDown: "bas", s: "bas", S: "bas",
    ArrowLeft: "gauche", q: "gauche", Q: "gauche",
    ArrowRight: "droite", d: "droite", D: "droite"
};

document.addEventListener("keydown", function (evenement) {
    if (evenement.key === " ") {
        evenement.preventDefault();   // sinon Espace fait defiler la page
        if (enCours) {
            basculerPause();
        } else {
            nouvellePartie();
        }
        return;
    }

    const nom = TOUCHES[evenement.key];
    if (nom && enCours && !enPause) {
        evenement.preventDefault();   // sinon les fleches font defiler la page
        changerDirection(nom);
    }
});

// Boutons tactiles
document.querySelectorAll("[data-direction]").forEach(function (bouton) {
    bouton.addEventListener("click", function () {
        if (enCours && !enPause) {
            changerDirection(bouton.dataset.direction);
        }
    });
});

// Bouton Jouer / Rejouer / Reprendre
boutonJouer.addEventListener("click", function () {
    if (enPause) {
        basculerPause();
    } else {
        nouvellePartie();
    }
});

// Si on change d'onglet, le jeu se met en pause
document.addEventListener("visibilitychange", function () {
    if (document.hidden && enCours && !enPause) {
        basculerPause();
    }
});


// ---------- Au chargement : on dessine un serpent de demonstration ----------

serpent = [{ x: 10, y: 10 }, { x: 9, y: 10 }, { x: 8, y: 10 }];
pomme = { x: 15, y: 10 };
dessiner();
