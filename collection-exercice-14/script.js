// Exercice 14 - Gestionnaire de collection de cartes (CRUD)
// CRUD = Create (ajouter), Read (afficher), Update (modifier), Delete (supprimer)


// ---------- La classe Carte ----------

// Une classe est un "moule" pour fabriquer des objets qui ont tous
// les memes proprietes et les memes methodes.
class Carte {
    constructor(id, nom, extension, rarete, quantite, prix) {
        this.id = id;
        this.nom = nom;
        this.extension = extension;
        this.rarete = rarete;
        this.quantite = quantite;
        this.prix = prix;
    }

    // Une methode : une fonction qui appartient a l'objet
    total() {
        return this.quantite * this.prix;
    }
}


// ---------- Les donnees ----------

// localStorage ne garde que du texte : on retransforme chaque objet
// lu en vraie Carte pour retrouver la methode total()
const donnees = JSON.parse(localStorage.getItem("collection")) || [];
let cartes = donnees.map(function (c) {
    return new Carte(c.id, c.nom, c.extension, c.rarete, c.quantite, c.prix);
});

let idEnModification = null;          // null = on ajoute, sinon = id de la carte modifiee
let tri = { colonne: "nom", sens: 1 }; // sens : 1 = croissant, -1 = decroissant

// Ordre des raretes pour le tri (une simple liste)
const ORDRE_RARETES = ["C", "UC", "R", "SR", "SEC", "L"];

// Pour afficher les prix a la francaise : 12,50 €
const formatEuro = new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" });


// ---------- Les elements de la page ----------

const formulaire = document.getElementById("formulaire");
const titreFormulaire = document.getElementById("titre-formulaire");
const champNom = document.getElementById("nom");
const champExtension = document.getElementById("extension");
const champRarete = document.getElementById("rarete");
const champQuantite = document.getElementById("quantite");
const champPrix = document.getElementById("prix");
const erreur = document.getElementById("erreur");
const boutonValider = document.getElementById("bouton-valider");
const boutonAnnuler = document.getElementById("bouton-annuler");
const recherche = document.getElementById("recherche");
const filtreRarete = document.getElementById("filtre-rarete");
const lignes = document.getElementById("lignes");
const vide = document.getElementById("vide");


// ---------- Sauvegarde ----------

function sauvegarder() {
    localStorage.setItem("collection", JSON.stringify(cartes));
}


// ---------- Create et Update : le formulaire ----------

formulaire.addEventListener("submit", function (evenement) {
    evenement.preventDefault();

    const nom = champNom.value.trim();
    const extension = champExtension.value.trim().toUpperCase();
    const rarete = champRarete.value;
    const quantite = Number(champQuantite.value);
    const prix = Number(champPrix.value);

    // Verifications (on ne fait jamais confiance a une saisie)
    if (nom === "" || extension === "") {
        erreur.textContent = "Le nom et l'extension sont obligatoires.";
        return;
    }
    if (!Number.isInteger(quantite) || quantite < 1) {
        erreur.textContent = "La quantité doit être un nombre entier d'au moins 1.";
        return;
    }
    if (isNaN(prix) || prix < 0) {
        erreur.textContent = "Le prix ne peut pas être négatif.";
        return;
    }

    if (idEnModification === null) {
        // Create : si la meme carte existe deja, on augmente la quantite
        const existante = cartes.find(function (c) {
            return c.nom.toLowerCase() === nom.toLowerCase()
                && c.extension === extension && c.rarete === rarete;
        });
        if (existante) {
            existante.quantite += quantite;
            existante.prix = prix;
        } else {
            cartes.push(new Carte(Date.now(), nom, extension, rarete, quantite, prix));
        }
    } else {
        // Update : on retrouve la carte par son id et on la remplace
        const index = cartes.findIndex(function (c) {
            return c.id === idEnModification;
        });
        cartes[index] = new Carte(idEnModification, nom, extension, rarete, quantite, prix);
    }

    sauvegarder();
    viderFormulaire();
    afficher();
});

// Remplit le formulaire avec la carte a modifier
function commencerModification(id) {
    const carte = cartes.find(function (c) {
        return c.id === id;
    });

    idEnModification = id;
    champNom.value = carte.nom;
    champExtension.value = carte.extension;
    champRarete.value = carte.rarete;
    champQuantite.value = carte.quantite;
    champPrix.value = carte.prix;

    titreFormulaire.textContent = "Modifier « " + carte.nom + " »";
    boutonValider.textContent = "Enregistrer";
    boutonAnnuler.classList.remove("cache");
    formulaire.classList.add("modification");
    champNom.focus();
}

function viderFormulaire() {
    formulaire.reset();
    idEnModification = null;
    erreur.textContent = "";
    titreFormulaire.textContent = "Ajouter une carte";
    boutonValider.textContent = "Ajouter";
    boutonAnnuler.classList.add("cache");
    formulaire.classList.remove("modification");
}

boutonAnnuler.addEventListener("click", viderFormulaire);


// ---------- Delete ----------

function supprimer(id) {
    const carte = cartes.find(function (c) {
        return c.id === id;
    });

    // confirm() affiche une fenetre OK / Annuler et renvoie true ou false
    if (!confirm("Supprimer « " + carte.nom + " » de la collection ?")) {
        return;
    }

    cartes = cartes.filter(function (c) {
        return c.id !== id;
    });
    if (idEnModification === id) {
        viderFormulaire();
    }
    sauvegarder();
    afficher();
}


// ---------- Read : recherche, filtre et tri ----------

function cartesAffichees() {
    const texte = recherche.value.trim().toLowerCase();
    const rarete = filtreRarete.value;

    // 1. On garde les cartes qui correspondent a la recherche et au filtre
    const resultat = cartes.filter(function (c) {
        const correspondTexte = c.nom.toLowerCase().includes(texte)
            || c.extension.toLowerCase().includes(texte);
        const correspondRarete = rarete === "toutes" || c.rarete === rarete;
        return correspondTexte && correspondRarete;
    });

    // 2. On trie avec une fonction de comparaison :
    //    elle renvoie un nombre negatif si a passe avant b, positif sinon
    resultat.sort(function (a, b) {
        let valeurA;
        let valeurB;
        if (tri.colonne === "total") {
            valeurA = a.total();
            valeurB = b.total();
        } else if (tri.colonne === "rarete") {
            valeurA = ORDRE_RARETES.indexOf(a.rarete);
            valeurB = ORDRE_RARETES.indexOf(b.rarete);
        } else {
            valeurA = a[tri.colonne];
            valeurB = b[tri.colonne];
        }

        if (typeof valeurA === "string") {
            return valeurA.localeCompare(valeurB, "fr") * tri.sens;
        }
        return (valeurA - valeurB) * tri.sens;
    });

    return resultat;
}

// Clic sur un titre de colonne : trier, ou inverser le sens si deja trie
document.querySelectorAll("th[data-colonne]").forEach(function (th) {
    th.addEventListener("click", function () {
        const colonne = th.dataset.colonne;
        if (tri.colonne === colonne) {
            tri.sens = -tri.sens;
        } else {
            tri = { colonne: colonne, sens: 1 };
        }
        afficher();
    });
});

recherche.addEventListener("input", afficher);
filtreRarete.addEventListener("change", afficher);


// ---------- Affichage ----------

// Cree une cellule <td> avec un texte (textContent : pas d'injection HTML)
function cellule(texte, classe) {
    const td = document.createElement("td");
    td.textContent = texte;
    if (classe) {
        td.className = classe;
    }
    return td;
}

function afficher() {
    lignes.innerHTML = "";
    const liste = cartesAffichees();

    for (const carte of liste) {
        const tr = document.createElement("tr");

        tr.appendChild(cellule(carte.nom));
        tr.appendChild(cellule(carte.extension));

        const tdRarete = document.createElement("td");
        const etiquette = document.createElement("span");
        etiquette.className = "rarete " + carte.rarete;
        etiquette.textContent = carte.rarete;
        tdRarete.appendChild(etiquette);
        tr.appendChild(tdRarete);

        tr.appendChild(cellule(carte.quantite, "nombre"));
        tr.appendChild(cellule(formatEuro.format(carte.prix), "nombre"));
        tr.appendChild(cellule(formatEuro.format(carte.total()), "nombre"));

        const tdActions = document.createElement("td");
        tdActions.className = "actions";

        const boutonModifier = document.createElement("button");
        boutonModifier.textContent = "Modifier";
        boutonModifier.addEventListener("click", function () {
            commencerModification(carte.id);
        });

        const boutonSupprimer = document.createElement("button");
        boutonSupprimer.textContent = "Supprimer";
        boutonSupprimer.className = "supprimer";
        boutonSupprimer.addEventListener("click", function () {
            supprimer(carte.id);
        });

        tdActions.appendChild(boutonModifier);
        tdActions.append(" ");
        tdActions.appendChild(boutonSupprimer);
        tr.appendChild(tdActions);

        lignes.appendChild(tr);
    }

    // Message si rien a afficher
    if (cartes.length === 0) {
        vide.textContent = "Aucune carte pour l'instant.";
    } else if (liste.length === 0) {
        vide.textContent = "Aucune carte ne correspond à la recherche.";
    } else {
        vide.textContent = "";
    }

    // Fleche sur la colonne triee
    document.querySelectorAll("th[data-colonne]").forEach(function (th) {
        const nomColonne = th.textContent.replace(/ [▲▼]$/, "");
        if (th.dataset.colonne === tri.colonne) {
            th.textContent = nomColonne + (tri.sens === 1 ? " ▲" : " ▼");
        } else {
            th.textContent = nomColonne;
        }
    });

    afficherStats();
}

// reduce() parcourt le tableau et "accumule" un resultat
function afficherStats() {
    const totalCartes = cartes.reduce(function (somme, c) {
        return somme + c.quantite;
    }, 0);
    const valeur = cartes.reduce(function (somme, c) {
        return somme + c.total();
    }, 0);

    document.getElementById("stat-differentes").textContent = cartes.length;
    document.getElementById("stat-total").textContent = totalCartes;
    document.getElementById("stat-valeur").textContent = formatEuro.format(valeur);
}


// ---------- Export CSV ----------

// Met un texte entre guillemets (et double ceux qu'il contient)
function champCSV(valeur) {
    return '"' + String(valeur).replace(/"/g, '""') + '"';
}

document.getElementById("bouton-export").addEventListener("click", function () {
    if (cartes.length === 0) {
        alert("La collection est vide.");
        return;
    }

    const entete = ["Nom", "Extension", "Rareté", "Quantité", "Prix", "Total"];
    const contenu = [entete.join(";")];
    for (const c of cartes) {
        contenu.push([
            champCSV(c.nom), champCSV(c.extension), c.rarete, c.quantite,
            c.prix.toFixed(2).replace(".", ","), c.total().toFixed(2).replace(".", ",")
        ].join(";"));
    }

    // Blob = un fichier cree dans le navigateur ; "\uFEFF" pour que Excel lise les accents
    const fichier = new Blob(["\uFEFF" + contenu.join("\n")], { type: "text/csv;charset=utf-8" });
    const lien = document.createElement("a");
    lien.href = URL.createObjectURL(fichier);
    lien.download = "collection.csv";
    lien.click();
    URL.revokeObjectURL(lien.href);
});


// ---------- Au chargement ----------

afficher();
