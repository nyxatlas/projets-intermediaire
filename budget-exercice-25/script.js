// Exercice 25 - Gestionnaire de budget

// ---------- Donnees ----------

// Chaque categorie a une couleur, utilisee dans le graphique et la liste
const CATEGORIES = {
    depense: {
        "Courses": "#00adb5",
        "Logement": "#3f72af",
        "Transport": "#f9a826",
        "Loisirs": "#e84a5f",
        "Santé": "#6a4c93",
        "Abonnements": "#2a9d8f",
        "Autre": "#999999"
    },
    revenu: {
        "Salaire": "#1e8449",
        "Aide": "#52b788",
        "Vente": "#95d5b2",
        "Autre": "#999999"
    }
};

const CLE = "budget-exercice-25";
const euros = new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" });

// Toutes les operations sont gardees dans un tableau d'objets
let donnees = charger();

function charger() {
    try {
        const texte = localStorage.getItem(CLE);
        const objet = texte ? JSON.parse(texte) : null;
        if (objet && Array.isArray(objet.operations)) {
            return objet;
        }
    } catch (e) {
        // Donnees abimees : on repart de zero
    }
    return { operations: [], limite: null };
}

function sauvegarder() {
    localStorage.setItem(CLE, JSON.stringify(donnees));
}

// ---------- Dates (en heure locale, pas en UTC) ----------

function deuxChiffres(n) {
    return String(n).padStart(2, "0");
}

function aujourdhui() {
    const d = new Date();
    return d.getFullYear() + "-" + deuxChiffres(d.getMonth() + 1) + "-" + deuxChiffres(d.getDate());
}

// "2026-12-18" -> "18/12"
function dateCourte(iso) {
    const [annee, mois, jour] = iso.split("-");
    return jour + "/" + mois;
}

// ---------- Elements de la page ----------

const champMois = document.getElementById("mois");
const formulaire = document.getElementById("formulaire");
const champLibelle = document.getElementById("libelle");
const champMontant = document.getElementById("montant");
const champCategorie = document.getElementById("categorie");
const champDate = document.getElementById("date");
const zoneErreur = document.getElementById("erreur");
const champLimite = document.getElementById("limite");
const filtre = document.getElementById("filtre");
const liste = document.getElementById("operations");
const canvas = document.getElementById("graphique");
const ctx = canvas.getContext("2d");

champMois.value = aujourdhui().slice(0, 7);
champDate.value = aujourdhui();
if (donnees.limite !== null) {
    champLimite.value = donnees.limite;
}

// ---------- Formulaire ----------

function typeChoisi() {
    return formulaire.querySelector("input[name=type]:checked").value;
}

// La liste des categories change selon le type (depense ou revenu)
function remplirCategories() {
    champCategorie.innerHTML = "";
    for (const nom of Object.keys(CATEGORIES[typeChoisi()])) {
        const option = document.createElement("option");
        option.value = nom;
        option.textContent = nom;
        champCategorie.appendChild(option);
    }
}

formulaire.querySelectorAll("input[name=type]").forEach(function (radio) {
    radio.addEventListener("change", remplirCategories);
});

formulaire.addEventListener("submit", function (evenement) {
    evenement.preventDefault();

    const libelle = champLibelle.value.trim();
    // On accepte la virgule francaise : "42,50" -> 42.5
    const montant = Number(champMontant.value.trim().replace(",", "."));
    const date = champDate.value;

    let erreur = "";
    if (libelle.length === 0) {
        erreur = "Écris un libellé.";
    } else if (champMontant.value.trim() === "" || isNaN(montant) || montant <= 0) {
        erreur = "Le montant doit être un nombre plus grand que 0.";
    } else if (montant > 1000000) {
        erreur = "Le montant est trop grand.";
    } else if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
        erreur = "Choisis une date.";
    }
    zoneErreur.textContent = erreur;
    if (erreur !== "") {
        return;
    }

    donnees.operations.push({
        id: Date.now(),
        type: typeChoisi(),
        libelle: libelle,
        montant: Math.round(montant * 100) / 100,
        categorie: champCategorie.value,
        date: date
    });
    sauvegarder();

    // On affiche le mois de l'operation ajoutee
    champMois.value = date.slice(0, 7);
    champLibelle.value = "";
    champMontant.value = "";
    champLibelle.focus();
    afficher();
});

// ---------- Limite de depenses ----------

champLimite.addEventListener("input", function () {
    const valeur = Number(champLimite.value);
    donnees.limite = champLimite.value === "" || valeur <= 0 ? null : valeur;
    sauvegarder();
    afficher();
});

function afficherLimite(depenses) {
    const jauge = document.getElementById("jauge");
    const remplissage = document.getElementById("jauge-remplissage");
    const texte = document.getElementById("limite-texte");

    if (donnees.limite === null) {
        jauge.hidden = true;
        texte.textContent = "";
        return;
    }
    const pourcentage = Math.round((depenses / donnees.limite) * 100);
    jauge.hidden = false;
    remplissage.style.width = Math.min(pourcentage, 100) + "%";
    remplissage.className = "jauge-remplissage";
    if (pourcentage >= 100) {
        remplissage.classList.add("depasse");
        texte.textContent = "Limite dépassée de " + euros.format(depenses - donnees.limite) + " !";
    } else if (pourcentage >= 80) {
        remplissage.classList.add("attention");
        texte.textContent = pourcentage + " % de la limite utilisés : attention, il reste " + euros.format(donnees.limite - depenses) + ".";
    } else {
        texte.textContent = pourcentage + " % de la limite utilisés, il reste " + euros.format(donnees.limite - depenses) + ".";
    }
}

// ---------- Graphique en anneau (dessine a la main dans le canvas) ----------

function dessinerGraphique(parCategorie, total) {
    const legende = document.getElementById("legende");
    const vide = document.getElementById("graphique-vide");
    const centre = canvas.width / 2;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    legende.innerHTML = "";

    const visible = total > 0;
    canvas.hidden = !visible;
    vide.hidden = visible;
    if (!visible) {
        return;
    }

    // On commence en haut du cercle (-90 degres = -PI/2)
    let angle = -Math.PI / 2;
    for (const [categorie, montant] of parCategorie) {
        const part = (montant / total) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(centre, centre);
        ctx.arc(centre, centre, 100, angle, angle + part);
        ctx.closePath();
        ctx.fillStyle = CATEGORIES.depense[categorie];
        ctx.fill();
        angle += part;

        const ligne = document.createElement("li");
        const pastille = document.createElement("span");
        pastille.className = "pastille";
        pastille.style.backgroundColor = CATEGORIES.depense[categorie];
        ligne.appendChild(pastille);
        ligne.append(categorie + " : " + euros.format(montant) + " (" + Math.round((montant / total) * 100) + " %)");
        legende.appendChild(ligne);
    }

    // Un disque blanc au milieu transforme le camembert en anneau
    ctx.beginPath();
    ctx.arc(centre, centre, 58, 0, Math.PI * 2);
    ctx.fillStyle = "white";
    ctx.fill();

    ctx.fillStyle = "#222831";
    ctx.font = "bold 15px Verdana, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(euros.format(total), centre, centre);
}

// ---------- Affichage general ----------

function operationsDuMois() {
    const mois = champMois.value;
    return donnees.operations.filter(function (op) {
        return op.date.startsWith(mois);
    });
}

function afficher() {
    const duMois = operationsDuMois();

    // Totaux avec reduce
    const revenus = duMois.filter(op => op.type === "revenu").reduce((somme, op) => somme + op.montant, 0);
    const depenses = duMois.filter(op => op.type === "depense").reduce((somme, op) => somme + op.montant, 0);
    const solde = revenus - depenses;

    document.getElementById("total-revenus").textContent = euros.format(revenus);
    document.getElementById("total-depenses").textContent = euros.format(depenses);
    const zoneSolde = document.getElementById("solde");
    zoneSolde.textContent = euros.format(solde);
    zoneSolde.className = "montant " + (solde >= 0 ? "vert" : "rouge");

    afficherLimite(depenses);

    // Depenses regroupees par categorie avec un objet Map, triees de la plus grosse a la plus petite
    const parCategorie = new Map();
    for (const op of duMois) {
        if (op.type === "depense") {
            parCategorie.set(op.categorie, (parCategorie.get(op.categorie) || 0) + op.montant);
        }
    }
    const tri = [...parCategorie.entries()].sort((a, b) => b[1] - a[1]);
    dessinerGraphique(tri, depenses);

    // Liste des operations, de la plus recente a la plus ancienne
    const choix = filtre.value;
    const affichees = duMois
        .filter(op => choix === "tout" || op.type === choix)
        .sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id);

    liste.innerHTML = "";
    for (const op of affichees) {
        const ligne = document.createElement("li");
        ligne.className = op.type;

        const pastille = document.createElement("span");
        pastille.className = "pastille";
        pastille.style.backgroundColor = CATEGORIES[op.type][op.categorie] || "#999999";

        const infos = document.createElement("div");
        infos.className = "infos";
        const titre = document.createElement("strong");
        titre.textContent = op.libelle; // textContent : pas d'injection de HTML
        const detail = document.createElement("span");
        detail.textContent = dateCourte(op.date) + " · " + op.categorie;
        infos.append(titre, detail);

        const montant = document.createElement("span");
        montant.className = "montant-ligne";
        montant.textContent = (op.type === "depense" ? "- " : "+ ") + euros.format(op.montant);

        const bouton = document.createElement("button");
        bouton.type = "button";
        bouton.className = "supprimer";
        bouton.textContent = "×";
        bouton.title = "Supprimer";
        bouton.setAttribute("aria-label", "Supprimer " + op.libelle);
        bouton.dataset.id = op.id;

        ligne.append(pastille, infos, montant, bouton);
        liste.appendChild(ligne);
    }
    document.getElementById("liste-vide").hidden = affichees.length > 0;
}

// Suppression : un seul ecouteur sur la liste (delegation d'evenement)
liste.addEventListener("click", function (evenement) {
    const bouton = evenement.target.closest(".supprimer");
    if (!bouton) {
        return;
    }
    const id = Number(bouton.dataset.id);
    const op = donnees.operations.find(o => o.id === id);
    if (op && confirm("Supprimer « " + op.libelle + " » ?")) {
        donnees.operations = donnees.operations.filter(o => o.id !== id);
        sauvegarder();
        afficher();
    }
});

champMois.addEventListener("change", function () {
    if (champMois.value === "") {
        champMois.value = aujourdhui().slice(0, 7);
    }
    afficher();
});
filtre.addEventListener("change", afficher);

// ---------- Export CSV (ouvrable dans Excel) ----------

document.getElementById("export").addEventListener("click", function () {
    const duMois = operationsDuMois().sort((a, b) => a.date.localeCompare(b.date));
    if (duMois.length === 0) {
        alert("Aucune opération à exporter pour ce mois.");
        return;
    }
    // Chaque texte est entoure de guillemets (les guillemets a l'interieur sont doubles).
    // Un texte qui commence par = + - ou @ serait lu comme une formule par Excel : on ajoute une apostrophe devant.
    const protege = function (texte) {
        let t = String(texte);
        if (/^[=+\-@]/.test(t)) {
            t = "'" + t;
        }
        return '"' + t.replace(/"/g, '""') + '"';
    };
    const lignes = ["Date;Type;Catégorie;Libellé;Montant"];
    for (const op of duMois) {
        lignes.push([
            op.date,
            op.type === "depense" ? "Dépense" : "Revenu",
            protege(op.categorie),
            protege(op.libelle),
            (op.type === "depense" ? -op.montant : op.montant).toFixed(2).replace(".", ",")
        ].join(";"));
    }
    // \uFEFF au debut : Excel comprend que le fichier est en UTF-8 (accents)
    const fichier = new Blob(["\uFEFF" + lignes.join("\r\n")], { type: "text/csv;charset=utf-8" });
    const lien = document.createElement("a");
    lien.href = URL.createObjectURL(fichier);
    lien.download = "budget-" + champMois.value + ".csv";
    lien.click();
    URL.revokeObjectURL(lien.href);
});

remplirCategories();
afficher();
