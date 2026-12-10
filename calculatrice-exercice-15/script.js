// Exercice 15 - Calculatrice (souris + clavier) avec historique


// ---------- L'etat de la calculatrice ----------

// On garde tout dans un seul objet : c'est "l'etat" de l'application
const etat = {
    nombreAffiche: "0",       // le nombre en cours (en texte, pour pouvoir ajouter des chiffres)
    premierNombre: null,      // le nombre tape avant l'operateur
    operateur: null,          // "+", "-", "*" ou "/"
    attendNouveauNombre: false // true juste apres un operateur ou un "="
};

const SYMBOLES = { "+": "+", "-": "−", "*": "×", "/": "÷" };
const TAILLE_MAX = 15;        // nombre de caracteres maximum a l'ecran

let historique = JSON.parse(localStorage.getItem("historiqueCalculatrice")) || [];


// ---------- Les elements de la page ----------

const affichage = document.getElementById("affichage");
const calcul = document.getElementById("calcul");
const touches = document.getElementById("touches");
const listeHistorique = document.getElementById("liste-historique");
const historiqueVide = document.getElementById("historique-vide");


// ---------- Le calcul ----------

// On n'utilise PAS eval() : eval execute n'importe quel texte comme du code,
// c'est dangereux. Un switch suffit pour 4 operations.
function calculer(a, b, operateur) {
    switch (operateur) {
        case "+":
            return a + b;
        case "-":
            return a - b;
        case "*":
            return a * b;
        case "/":
            if (b === 0) {
                return null;   // division par zero impossible
            }
            return a / b;
        default:
            return b;
    }
}

// 0.1 + 0.2 donne 0.30000000000000004 en JavaScript (les nombres a virgule
// sont stockes en binaire). On arrondit a 10 chiffres pour corriger.
function arrondir(nombre) {
    return Math.round(nombre * 1e10) / 1e10;
}

// Transforme un nombre en texte affichable (virgule a la francaise)
function enTexte(nombre) {
    let texte = String(arrondir(nombre));
    if (texte.length > TAILLE_MAX) {
        texte = nombre.toExponential(6);   // tres grand ou tres petit : 1.234568e+20
    }
    return texte.replace(".", ",");
}

// Le texte de l'ecran ("12,5") redevient un nombre (12.5)
function enNombre(texte) {
    return Number(texte.replace(",", "."));
}


// ---------- Les actions ----------

function taperChiffre(chiffre) {
    if (etat.attendNouveauNombre || etat.nombreAffiche === "0") {
        etat.nombreAffiche = chiffre;
        etat.attendNouveauNombre = false;
    } else if (etat.nombreAffiche.length < TAILLE_MAX) {
        etat.nombreAffiche += chiffre;
    }
}

function taperVirgule() {
    if (etat.attendNouveauNombre) {
        etat.nombreAffiche = "0,";
        etat.attendNouveauNombre = false;
    } else if (!etat.nombreAffiche.includes(",")) {
        etat.nombreAffiche += ",";
    }
}

function choisirOperateur(operateur) {
    const nombre = enNombre(etat.nombreAffiche);

    // Calcul en chaine : 2 + 3 + ... calcule deja 2 + 3
    if (etat.operateur !== null && !etat.attendNouveauNombre) {
        const resultat = calculer(etat.premierNombre, nombre, etat.operateur);
        if (resultat === null) {
            afficherErreur();
            return;
        }
        etat.premierNombre = arrondir(resultat);
        etat.nombreAffiche = enTexte(resultat);
    } else {
        etat.premierNombre = nombre;
    }

    etat.operateur = operateur;
    etat.attendNouveauNombre = true;
}

function egal() {
    if (etat.operateur === null || etat.attendNouveauNombre) {
        return;   // rien a calculer
    }

    const a = etat.premierNombre;
    const b = enNombre(etat.nombreAffiche);
    const resultat = calculer(a, b, etat.operateur);

    if (resultat === null) {
        afficherErreur();
        return;
    }

    const operation = enTexte(a) + " " + SYMBOLES[etat.operateur] + " " + enTexte(b);
    ajouterHistorique(operation, enTexte(resultat));

    calcul.textContent = operation + " =";
    etat.nombreAffiche = enTexte(resultat);
    etat.premierNombre = null;
    etat.operateur = null;
    etat.attendNouveauNombre = true;
}

function effacer() {
    etat.nombreAffiche = "0";
    etat.premierNombre = null;
    etat.operateur = null;
    etat.attendNouveauNombre = false;
    calcul.textContent = "";
}

function retour() {
    if (etat.attendNouveauNombre) {
        return;
    }
    // slice(0, -1) enleve le dernier caractere
    etat.nombreAffiche = etat.nombreAffiche.slice(0, -1);
    if (etat.nombreAffiche === "" || etat.nombreAffiche === "-") {
        etat.nombreAffiche = "0";
    }
}

function changerSigne() {
    if (etat.nombreAffiche === "0") {
        return;
    }
    if (etat.nombreAffiche.startsWith("-")) {
        etat.nombreAffiche = etat.nombreAffiche.slice(1);
    } else {
        etat.nombreAffiche = "-" + etat.nombreAffiche;
    }
}

function pourcent() {
    etat.nombreAffiche = enTexte(enNombre(etat.nombreAffiche) / 100);
}

function afficherErreur() {
    effacer();
    calcul.textContent = "Division par zéro impossible";
    etat.nombreAffiche = "Erreur";
    etat.attendNouveauNombre = true;
}


// ---------- Mise a jour de l'ecran ----------

function mettreAJourEcran() {
    affichage.textContent = etat.nombreAffiche;

    // Pendant un calcul, on montre "12 +" en petit au-dessus
    if (etat.operateur !== null) {
        calcul.textContent = enTexte(etat.premierNombre) + " " + SYMBOLES[etat.operateur];
    }

    // L'operateur choisi est entoure
    document.querySelectorAll("[data-operateur]").forEach(function (bouton) {
        const actif = bouton.dataset.operateur === etat.operateur && etat.attendNouveauNombre;
        bouton.classList.toggle("actif", actif);
    });
}


// ---------- Souris : delegation d'evenement ----------

// Au lieu de mettre un ecouteur sur chacune des 20 touches,
// on en met UN seul sur leur parent, et on regarde quel bouton a ete clique.
touches.addEventListener("click", function (evenement) {
    const bouton = evenement.target.closest("button");
    if (!bouton) {
        return;
    }
    traiter(bouton.dataset);
});

// Une seule fonction pour la souris et le clavier
function traiter(donnees) {
    // Apres une erreur, la prochaine touche repart de zero
    if (etat.nombreAffiche === "Erreur") {
        effacer();
    }

    if (donnees.chiffre !== undefined) {
        taperChiffre(donnees.chiffre);
    } else if (donnees.operateur !== undefined) {
        choisirOperateur(donnees.operateur);
    } else {
        switch (donnees.action) {
            case "virgule":
                taperVirgule();
                break;
            case "egal":
                egal();
                break;
            case "effacer":
                effacer();
                break;
            case "retour":
                retour();
                break;
            case "signe":
                changerSigne();
                break;
            case "pourcent":
                pourcent();
                break;
        }
    }
    mettreAJourEcran();
}


// ---------- Clavier ----------

document.addEventListener("keydown", function (evenement) {
    const touche = evenement.key;
    let selecteur = null;

    if (touche >= "0" && touche <= "9") {
        selecteur = '[data-chiffre="' + touche + '"]';
    } else if (["+", "-", "*", "/"].includes(touche)) {
        selecteur = '[data-operateur="' + touche + '"]';
    } else if (touche === "Enter" || touche === "=") {
        selecteur = '[data-action="egal"]';
    } else if (touche === "Backspace") {
        selecteur = '[data-action="retour"]';
    } else if (touche === "Escape" || touche === "Delete") {
        selecteur = '[data-action="effacer"]';
    } else if (touche === "," || touche === ".") {
        selecteur = '[data-action="virgule"]';
    } else if (touche === "%") {
        selecteur = '[data-action="pourcent"]';
    }

    if (selecteur === null) {
        return;   // touche qui ne concerne pas la calculatrice
    }

    evenement.preventDefault();   // ex. "/" ouvre la recherche rapide de Firefox
    const bouton = touches.querySelector(selecteur);
    traiter(bouton.dataset);

    // Petit effet visuel sur la touche correspondante
    bouton.classList.add("appuye");
    setTimeout(function () {
        bouton.classList.remove("appuye");
    }, 100);
});


// ---------- Historique ----------

function ajouterHistorique(operation, resultat) {
    // unshift ajoute au debut ; on garde les 10 derniers avec slice
    historique.unshift({ operation: operation, resultat: resultat });
    historique = historique.slice(0, 10);
    localStorage.setItem("historiqueCalculatrice", JSON.stringify(historique));
    afficherHistorique();
}

function afficherHistorique() {
    listeHistorique.innerHTML = "";

    historique.forEach(function (ligne) {
        const li = document.createElement("li");
        li.textContent = ligne.operation + " = ";
        const fort = document.createElement("strong");
        fort.textContent = ligne.resultat;
        li.appendChild(fort);
        li.title = "Cliquer pour reprendre ce résultat";

        // Cliquer sur une ligne reprend le resultat
        li.addEventListener("click", function () {
            effacer();
            etat.nombreAffiche = ligne.resultat;
            etat.attendNouveauNombre = true;
            mettreAJourEcran();
        });

        listeHistorique.appendChild(li);
    });

    historiqueVide.textContent = historique.length === 0 ? "Aucun calcul pour l'instant." : "";
}

document.getElementById("bouton-vider").addEventListener("click", function () {
    historique = [];
    localStorage.removeItem("historiqueCalculatrice");
    afficherHistorique();
});


// ---------- Au chargement ----------

mettreAJourEcran();
afficherHistorique();
