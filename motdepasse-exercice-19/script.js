// Exercice 19 - Generateur de mots de passe securise


// ---------- Les familles de caracteres ----------

const FAMILLES = {
    minuscules: "abcdefghijklmnopqrstuvwxyz",
    majuscules: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
    chiffres: "0123456789",
    symboles: "!@#$%&*?-_=+;:,.()[]{}"
};

// Caracteres faciles a confondre a l'ecran
const AMBIGUS = "0Oo1lI|";


// ---------- Les elements de la page ----------

const affichage = document.getElementById("mot-de-passe");
const champLongueur = document.getElementById("longueur");
const valeurLongueur = document.getElementById("valeur-longueur");
const caseAmbigus = document.getElementById("sans-ambigus");
const erreur = document.getElementById("erreur");
const boutonCopier = document.getElementById("bouton-copier");
const listeHistorique = document.getElementById("liste-historique");

// L'historique reste en memoire (dans une variable), jamais dans localStorage
let historique = [];


// ---------- Le hasard securise ----------

// Math.random() n'est PAS fait pour la securite : ses nombres peuvent etre devines.
// crypto.getRandomValues() utilise le generateur securise du systeme.
function nombreAuHasard(max) {
    // On veut un nombre entre 0 et max - 1.
    // Probleme : un simple "% max" favorise les petits nombres (biais du modulo).
    // Solution : on rejette les valeurs de la derniere tranche incomplete.
    const tableau = new Uint32Array(1);
    const limite = Math.floor(0x100000000 / max) * max;   // 0x100000000 = 2 puissance 32
    let valeur;
    do {
        crypto.getRandomValues(tableau);
        valeur = tableau[0];
    } while (valeur >= limite);
    return valeur % max;
}

function caractereAuHasard(texte) {
    return texte[nombreAuHasard(texte.length)];
}

// Melange de Fisher-Yates avec le hasard securise
function melanger(tableau) {
    for (let i = tableau.length - 1; i > 0; i--) {
        const j = nombreAuHasard(i + 1);
        [tableau[i], tableau[j]] = [tableau[j], tableau[i]];   // echange de deux cases
    }
    return tableau;
}


// ---------- Creation du mot de passe ----------

// Renvoie la liste des familles cochees, sans les caracteres ambigus si demande
function famillesChoisies() {
    const choisies = [];
    for (const nom of Object.keys(FAMILLES)) {
        if (document.getElementById(nom).checked) {
            let caracteres = FAMILLES[nom];
            if (caseAmbigus.checked) {
                // On garde seulement les caracteres absents de AMBIGUS
                caracteres = [...caracteres].filter(function (c) {
                    return !AMBIGUS.includes(c);
                }).join("");
            }
            choisies.push(caracteres);
        }
    }
    return choisies;
}

function genererMotDePasse() {
    const longueur = Number(champLongueur.value);
    const familles = famillesChoisies();

    if (familles.length === 0) {
        erreur.textContent = "Coche au moins un type de caractères.";
        return null;
    }
    erreur.textContent = "";

    // 1. Un caractere de chaque famille cochee (pour etre sur qu'il y en ait au moins un)
    const caracteres = familles.map(caractereAuHasard);

    // 2. Le reste au hasard parmi toutes les familles reunies
    const tous = familles.join("");
    while (caracteres.length < longueur) {
        caracteres.push(caractereAuHasard(tous));
    }

    // 3. On melange pour que les caracteres "obligatoires" ne soient pas toujours au debut
    return melanger(caracteres).join("");
}


// ---------- Solidite (entropie) ----------

// L'entropie mesure le nombre d'essais qu'il faudrait pour deviner le mot de passe :
// bits = longueur x log2(nombre de caracteres possibles)
function calculerEntropie(longueur, nbCaracteres) {
    return Math.round(longueur * Math.log2(nbCaracteres));
}

function afficherSolidite(bits) {
    let niveau;
    let couleur;
    if (bits < 40) {
        niveau = "Très faible";
        couleur = "crimson";
    } else if (bits < 60) {
        niveau = "Faible";
        couleur = "#e67e22";
    } else if (bits < 80) {
        niveau = "Correct";
        couleur = "#f9a826";
    } else if (bits < 110) {
        niveau = "Fort";
        couleur = "#1e8449";
    } else {
        niveau = "Très fort";
        couleur = "#145a32";
    }

    document.getElementById("niveau").textContent = niveau;
    document.getElementById("entropie").textContent = bits;
    const barre = document.getElementById("jauge-barre");
    barre.style.width = Math.min(100, bits / 128 * 100) + "%";
    barre.style.backgroundColor = couleur;
}


// ---------- Mise a jour de la page ----------

function nouveau() {
    const motDePasse = genererMotDePasse();
    if (motDePasse === null) {
        affichage.textContent = "";
        afficherSolidite(0);
        return;
    }

    affichage.textContent = motDePasse;
    const nbCaracteres = famillesChoisies().join("").length;
    afficherSolidite(calculerEntropie(motDePasse.length, nbCaracteres));
    ajouterHistorique(motDePasse);
    remettreBoutonCopier();
}

function ajouterHistorique(motDePasse) {
    historique.unshift(motDePasse);
    historique = historique.slice(0, 5);

    listeHistorique.innerHTML = "";
    historique.forEach(function (mdp) {
        const li = document.createElement("li");
        li.textContent = mdp;
        li.title = "Cliquer pour copier";
        li.addEventListener("click", function () {
            copier(mdp);
        });
        listeHistorique.appendChild(li);
    });
}


// ---------- Copier dans le presse-papiers ----------

async function copier(texte) {
    try {
        // navigator.clipboard est asynchrone : on attend la fin avec await
        await navigator.clipboard.writeText(texte);
        boutonCopier.textContent = "Copié ✓";
        boutonCopier.classList.add("copie");
    } catch (e) {
        // Si le navigateur refuse (page non securisee, permission...), on selectionne le texte
        const plage = document.createRange();
        plage.selectNodeContents(affichage);
        window.getSelection().removeAllRanges();
        window.getSelection().addRange(plage);
        boutonCopier.textContent = "Ctrl+C";
    }
    setTimeout(remettreBoutonCopier, 1500);
}

function remettreBoutonCopier() {
    boutonCopier.textContent = "Copier";
    boutonCopier.classList.remove("copie");
}


// ---------- Les evenements ----------

// "input" sur un curseur : se declenche pendant qu'on le fait glisser
champLongueur.addEventListener("input", function () {
    valeurLongueur.textContent = champLongueur.value;
    nouveau();
});

document.querySelectorAll(".cases input").forEach(function (caseACocher) {
    caseACocher.addEventListener("change", nouveau);
});

document.getElementById("bouton-generer").addEventListener("click", nouveau);

boutonCopier.addEventListener("click", function () {
    if (affichage.textContent !== "") {
        copier(affichage.textContent);
    }
});


// ---------- Au chargement ----------

nouveau();
