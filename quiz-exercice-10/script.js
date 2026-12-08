// Exercice 10 - Quiz du developpeur web

// ---------- Les questions ----------

// Un tableau d'objets : la question, les choix, l'index de la bonne reponse
// et une petite explication affichee apres la reponse.
const questions = [
    {
        question: "Quelle balise HTML sert à faire un lien ?",
        choix: ["<link>", "<a>", "<href>", "<url>"],
        bonne: 1,
        explication: "La balise <a> avec l'attribut href crée un lien. <link> sert à relier un fichier CSS."
    },
    {
        question: "Quelle propriété CSS change la couleur du texte ?",
        choix: ["font-color", "text-color", "color", "background-color"],
        bonne: 2,
        explication: "C'est simplement color. background-color change le fond."
    },
    {
        question: "Que fait display: flex sur un bloc ?",
        choix: ["Il cache le bloc", "Il met ses enfants côte à côte", "Il agrandit le texte", "Il centre la page"],
        bonne: 1,
        explication: "Flexbox range les éléments enfants sur une ligne (par défaut)."
    },
    {
        question: "En JavaScript, quel mot crée une variable qu'on ne peut pas réassigner ?",
        choix: ["let", "var", "const", "fixed"],
        bonne: 2,
        explication: "const crée une constante. let permet de changer la valeur."
    },
    {
        question: "Que renvoie 2 + \"2\" en JavaScript ?",
        choix: ["4", "\"22\"", "Une erreur", "NaN"],
        bonne: 1,
        explication: "Le nombre est transformé en texte, donc on colle les deux : \"22\"."
    },
    {
        question: "Quelle commande SQL sert à lire des données ?",
        choix: ["GET", "SELECT", "READ", "SHOW"],
        bonne: 1,
        explication: "SELECT ... FROM ... permet de récupérer des lignes d'une table."
    },
    {
        question: "En SQL, comment garder seulement certaines lignes ?",
        choix: ["Avec WHERE", "Avec ORDER BY", "Avec GROUP", "Avec ONLY"],
        bonne: 0,
        explication: "WHERE filtre les lignes. ORDER BY sert à les trier."
    },
    {
        question: "Pourquoi utiliser textContent plutôt que innerHTML pour du texte tapé par l'utilisateur ?",
        choix: ["C'est plus rapide à écrire", "Pour éviter d'exécuter du code HTML injecté", "innerHTML n'existe plus", "Pour changer la couleur"],
        bonne: 1,
        explication: "textContent affiche le texte tel quel : un pirate ne peut pas glisser de balise <script>."
    }
];

const TEMPS_PAR_QUESTION = 15;


// ---------- Les elements de la page ----------

const ecranAccueil = document.getElementById("ecran-accueil");
const ecranQuestion = document.getElementById("ecran-question");
const ecranResultat = document.getElementById("ecran-resultat");

const numeroQuestion = document.getElementById("numero-question");
const chrono = document.getElementById("chrono");
const barreProgression = document.getElementById("barre-progression");
const texteQuestion = document.getElementById("texte-question");
const zoneReponses = document.getElementById("reponses");
const explication = document.getElementById("explication");
const boutonSuivant = document.getElementById("bouton-suivant");

const affichageScore = document.getElementById("score");
const messageScore = document.getElementById("message-score");
const meilleurScore = document.getElementById("meilleur-score");


// ---------- Les variables du jeu ----------

let indexQuestion = 0;   // la question en cours
let score = 0;
let tempsRestant = TEMPS_PAR_QUESTION;
let minuteur = null;     // l'identifiant renvoye par setInterval


// ---------- Les fonctions ----------

// Montre un seul ecran et cache les deux autres
function afficherEcran(ecran) {
    ecranAccueil.classList.add("cache");
    ecranQuestion.classList.add("cache");
    ecranResultat.classList.add("cache");
    ecran.classList.remove("cache");
}

// Remet tout a zero et lance la premiere question
function commencer() {
    indexQuestion = 0;
    score = 0;
    afficherEcran(ecranQuestion);
    afficherQuestion();
}

// Affiche la question numero "indexQuestion"
function afficherQuestion() {
    const q = questions[indexQuestion];

    numeroQuestion.textContent = "Question " + (indexQuestion + 1) + " / " + questions.length;
    barreProgression.style.width = (indexQuestion / questions.length * 100) + "%";
    texteQuestion.textContent = q.question;
    explication.textContent = "";
    boutonSuivant.classList.add("cache");

    // On cree un bouton par choix
    zoneReponses.innerHTML = "";
    q.choix.forEach(function (texteChoix, index) {
        const bouton = document.createElement("button");
        bouton.className = "reponse";
        bouton.textContent = texteChoix;
        bouton.addEventListener("click", function () {
            verifierReponse(index);
        });
        zoneReponses.appendChild(bouton);
    });

    lancerChrono();
}

// Lance le compte a rebours de la question
function lancerChrono() {
    tempsRestant = TEMPS_PAR_QUESTION;
    afficherChrono();

    // setInterval repete la fonction toutes les 1000 ms (1 seconde)
    minuteur = setInterval(function () {
        tempsRestant = tempsRestant - 1;
        afficherChrono();

        if (tempsRestant <= 0) {
            // Temps ecoule : on compte comme une mauvaise reponse
            verifierReponse(-1);
        }
    }, 1000);
}

function afficherChrono() {
    chrono.textContent = tempsRestant + " s";
    if (tempsRestant <= 5) {
        chrono.classList.add("urgent");
    } else {
        chrono.classList.remove("urgent");
    }
}

// Verifie la reponse choisie (-1 = temps ecoule)
function verifierReponse(indexChoisi) {
    // On arrete le chrono
    clearInterval(minuteur);

    const q = questions[indexQuestion];
    const boutons = zoneReponses.querySelectorAll(".reponse");

    // On bloque tous les boutons et on montre la bonne reponse en vert
    boutons.forEach(function (bouton, index) {
        bouton.disabled = true;
        if (index === q.bonne) {
            bouton.classList.add("bonne");
        }
    });

    if (indexChoisi === q.bonne) {
        score = score + 1;
        explication.textContent = "Bonne réponse ! " + q.explication;
    } else {
        // La mauvaise reponse choisie passe en rouge
        if (indexChoisi >= 0) {
            boutons[indexChoisi].classList.add("mauvaise");
            explication.textContent = "Raté. " + q.explication;
        } else {
            explication.textContent = "Temps écoulé ! " + q.explication;
        }
    }

    // Le texte du bouton change a la derniere question
    if (indexQuestion === questions.length - 1) {
        boutonSuivant.textContent = "Voir mon score";
    } else {
        boutonSuivant.textContent = "Question suivante";
    }
    boutonSuivant.classList.remove("cache");
}

// Passe a la question suivante, ou au resultat
function questionSuivante() {
    indexQuestion = indexQuestion + 1;

    if (indexQuestion < questions.length) {
        afficherQuestion();
    } else {
        afficherResultat();
    }
}

// Affiche le score final et le meilleur score
function afficherResultat() {
    barreProgression.style.width = "100%";
    afficherEcran(ecranResultat);
    affichageScore.textContent = score + " / " + questions.length;

    // Un message different selon le score
    const pourcentage = score / questions.length * 100;
    if (pourcentage === 100) {
        messageScore.textContent = "Parfait, tu es prêt pour le BTS !";
    } else if (pourcentage >= 70) {
        messageScore.textContent = "Très bien, encore un petit effort.";
    } else if (pourcentage >= 40) {
        messageScore.textContent = "Pas mal, revois les explications et retente.";
    } else {
        messageScore.textContent = "Il faut réviser, mais tu vas y arriver !";
    }

    // Le meilleur score est garde dans le navigateur
    // Number() transforme le texte en nombre (0 s'il n'y a rien)
    const ancienRecord = Number(localStorage.getItem("meilleurScoreQuiz"));
    if (score > ancienRecord) {
        localStorage.setItem("meilleurScoreQuiz", score);
        meilleurScore.textContent = "Nouveau record !";
    } else {
        meilleurScore.textContent = "Ton meilleur score : " + ancienRecord + " / " + questions.length;
    }
}


// ---------- Les evenements ----------

document.getElementById("bouton-commencer").addEventListener("click", commencer);
document.getElementById("bouton-rejouer").addEventListener("click", commencer);
boutonSuivant.addEventListener("click", questionSuivante);
