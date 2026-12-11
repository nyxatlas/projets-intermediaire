// Exercice 17 - Tableau Kanban avec glisser-deposer (drag and drop)


// ---------- Les donnees ----------

const COLONNES = ["afaire", "encours", "termine"];
const NOMS_PRIORITE = { basse: "Basse", moyenne: "Moyenne", haute: "Haute" };

// Chaque tache : { id, texte, priorite, colonne }
let taches = JSON.parse(localStorage.getItem("kanban")) || [
    { id: 1, texte: "Réviser le SQL (jointures)", priorite: "haute", colonne: "afaire" },
    { id: 2, texte: "Exercice GitHub du jour", priorite: "moyenne", colonne: "encours" },
    { id: 3, texte: "Lire le cours sur les regex", priorite: "basse", colonne: "termine" }
];


// ---------- Sauvegarde ----------

function sauvegarder() {
    localStorage.setItem("kanban", JSON.stringify(taches));
}


// ---------- Ajouter une tache ----------

document.getElementById("formulaire").addEventListener("submit", function (evenement) {
    evenement.preventDefault();
    const champ = document.getElementById("nouvelle-tache");
    const texte = champ.value.trim();
    if (texte === "") {
        return;
    }

    taches.push({
        id: Date.now(),
        texte: texte,
        priorite: document.getElementById("priorite").value,
        colonne: "afaire"
    });

    champ.value = "";
    sauvegarder();
    afficher();
});


// ---------- Deplacer une tache ----------

function deplacer(id, nouvelleColonne) {
    const tache = taches.find(function (t) {
        return t.id === id;
    });
    if (!tache || tache.colonne === nouvelleColonne) {
        return;
    }
    tache.colonne = nouvelleColonne;
    sauvegarder();
    afficher();
}

// Fleches : colonne precedente (-1) ou suivante (+1)
function decaler(id, sens) {
    const tache = taches.find(function (t) {
        return t.id === id;
    });
    const position = COLONNES.indexOf(tache.colonne) + sens;
    if (position >= 0 && position < COLONNES.length) {
        deplacer(id, COLONNES[position]);
    }
}


// ---------- Glisser-deposer : les colonnes (zones de depot) ----------

document.querySelectorAll(".colonne").forEach(function (colonne) {

    // dragover : la carte passe au-dessus de la colonne.
    // Par defaut le navigateur INTERDIT de deposer : preventDefault() l'autorise.
    colonne.addEventListener("dragover", function (evenement) {
        evenement.preventDefault();
        colonne.classList.add("survol");
    });

    // dragleave : la carte sort de la colonne
    colonne.addEventListener("dragleave", function (evenement) {
        // relatedTarget = l'element ou va la souris ; si c'est encore dans la colonne, on ignore
        if (!colonne.contains(evenement.relatedTarget)) {
            colonne.classList.remove("survol");
        }
    });

    // drop : on lache la carte dans la colonne
    colonne.addEventListener("drop", function (evenement) {
        evenement.preventDefault();
        colonne.classList.remove("survol");
        const id = Number(evenement.dataTransfer.getData("text/plain"));
        deplacer(id, colonne.dataset.colonne);
    });
});


// ---------- Modifier le texte (double-clic) ----------

function modifierTexte(paragraphe, tache) {
    // contenteditable rend un element modifiable comme un champ de texte
    paragraphe.contentEditable = "true";
    paragraphe.focus();

    // Selectionner tout le texte
    const selection = window.getSelection();
    const plage = document.createRange();
    plage.selectNodeContents(paragraphe);
    selection.removeAllRanges();
    selection.addRange(plage);

    function terminer(garder) {
        paragraphe.contentEditable = "false";
        const nouveauTexte = paragraphe.textContent.trim();
        if (garder && nouveauTexte !== "") {
            tache.texte = nouveauTexte.slice(0, 80);
            sauvegarder();
        }
        afficher();
    }

    paragraphe.addEventListener("keydown", function (evenement) {
        if (evenement.key === "Enter") {
            evenement.preventDefault();
            paragraphe.blur();            // Entree = valider
        } else if (evenement.key === "Escape") {
            paragraphe.dataset.annule = "oui";
            paragraphe.blur();            // Echap = annuler
        }
    });

    // blur : on clique ailleurs, le texte perd le focus
    paragraphe.addEventListener("blur", function () {
        terminer(paragraphe.dataset.annule !== "oui");
    }, { once: true });   // once : l'ecouteur ne sert qu'une fois
}


// ---------- Affichage ----------

function creerBouton(texte, titre, action) {
    const bouton = document.createElement("button");
    bouton.type = "button";
    bouton.textContent = texte;
    bouton.title = titre;
    bouton.setAttribute("aria-label", titre);
    bouton.addEventListener("click", action);
    return bouton;
}

function creerCarte(tache) {
    const carte = document.createElement("article");
    carte.className = "carte " + tache.priorite;
    if (tache.colonne === "termine") {
        carte.classList.add("termine");
    }

    // draggable : la carte peut etre attrapee avec la souris
    carte.draggable = true;

    carte.addEventListener("dragstart", function (evenement) {
        // dataTransfer transporte une information pendant le glisser
        evenement.dataTransfer.setData("text/plain", tache.id);
        evenement.dataTransfer.effectAllowed = "move";
        carte.classList.add("deplacee");
    });

    carte.addEventListener("dragend", function () {
        carte.classList.remove("deplacee");
        document.querySelectorAll(".colonne").forEach(function (c) {
            c.classList.remove("survol");
        });
    });

    const paragraphe = document.createElement("p");
    paragraphe.className = "texte";
    paragraphe.textContent = tache.texte;   // textContent : pas d'injection HTML
    paragraphe.title = "Double-clic pour modifier";
    paragraphe.addEventListener("dblclick", function () {
        modifierTexte(paragraphe, tache);
    });

    const bas = document.createElement("div");
    bas.className = "bas-carte";

    const etiquette = document.createElement("span");
    etiquette.className = "etiquette";
    etiquette.textContent = NOMS_PRIORITE[tache.priorite];

    const actions = document.createElement("div");
    actions.className = "actions";

    const position = COLONNES.indexOf(tache.colonne);
    const gauche = creerBouton("←", "Colonne précédente", function () {
        decaler(tache.id, -1);
    });
    gauche.disabled = position === 0;

    const droite = creerBouton("→", "Colonne suivante", function () {
        decaler(tache.id, 1);
    });
    droite.disabled = position === COLONNES.length - 1;

    const supprimer = creerBouton("✕", "Supprimer la tâche", function () {
        taches = taches.filter(function (t) {
            return t.id !== tache.id;
        });
        sauvegarder();
        afficher();
    });
    supprimer.classList.add("supprimer");

    actions.append(gauche, droite, supprimer);
    bas.append(etiquette, actions);
    carte.append(paragraphe, bas);
    return carte;
}

// Ordre d'affichage : haute, puis moyenne, puis basse
const ORDRE = { haute: 0, moyenne: 1, basse: 2 };

function afficher() {
    COLONNES.forEach(function (nomColonne) {
        const zone = document.getElementById("cartes-" + nomColonne);
        zone.innerHTML = "";

        const dansLaColonne = taches
            .filter(function (t) {
                return t.colonne === nomColonne;
            })
            .sort(function (a, b) {
                return ORDRE[a.priorite] - ORDRE[b.priorite];
            });

        dansLaColonne.forEach(function (tache) {
            zone.appendChild(creerCarte(tache));
        });

        document.getElementById("compteur-" + nomColonne).textContent = dansLaColonne.length;
    });
}


// ---------- Vider les taches terminees ----------

document.getElementById("bouton-vider").addEventListener("click", function () {
    const nombre = taches.filter(function (t) {
        return t.colonne === "termine";
    }).length;

    if (nombre === 0 || !confirm("Supprimer " + nombre + " tâche(s) terminée(s) ?")) {
        return;
    }
    taches = taches.filter(function (t) {
        return t.colonne !== "termine";
    });
    sauvegarder();
    afficher();
});


// ---------- Au chargement ----------

afficher();
