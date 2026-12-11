// Exercice 16 - Formulaire d'inscription avec verification en direct


// ---------- Les expressions regulieres (regex) ----------

// Une regex decrit la "forme" que doit avoir un texte.
// ^ = debut, $ = fin, [...] = un caractere parmi la liste, {3,16} = de 3 a 16 fois
const REGEX_PSEUDO = /^[a-zA-Z0-9_-]{3,16}$/;

// quelque chose @ quelque chose . au moins 2 lettres
const REGEX_EMAIL = /^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/;

// 0 puis un chiffre de 1 a 9, puis 4 groupes de 2 chiffres
// (les espaces, points et tirets sont enleves avant le test)
const REGEX_TELEPHONE = /^0[1-9][0-9]{8}$/;

// Les regles du mot de passe : un objet { nom de la regle : regex }
const REGLES_MDP = {
    longueur: /.{8,}/,
    minuscule: /[a-z]/,
    majuscule: /[A-Z]/,
    chiffre: /[0-9]/,
    special: /[^a-zA-Z0-9]/
};

const AGE_MINIMUM = 15;


// ---------- Les elements de la page ----------

const formulaire = document.getElementById("formulaire");
const champs = {
    pseudo: document.getElementById("pseudo"),
    email: document.getElementById("email"),
    telephone: document.getElementById("telephone"),
    naissance: document.getElementById("naissance"),
    mdp: document.getElementById("mdp"),
    confirmation: document.getElementById("confirmation"),
    conditions: document.getElementById("conditions")
};
const boutonEnvoyer = document.getElementById("bouton-envoyer");
const jaugeBarre = document.getElementById("jauge-barre");


// ---------- Les fonctions de verification ----------

// Chaque fonction renvoie un message d'erreur, ou "" si tout va bien
const verifications = {
    pseudo: function (valeur) {
        if (valeur === "") {
            return "Le pseudo est obligatoire.";
        }
        if (!REGEX_PSEUDO.test(valeur)) {
            return "3 à 16 caractères, seulement lettres, chiffres, - ou _.";
        }
        return "";
    },

    email: function (valeur) {
        if (valeur === "") {
            return "L'adresse e-mail est obligatoire.";
        }
        if (!REGEX_EMAIL.test(valeur)) {
            return "Cette adresse e-mail n'est pas valide.";
        }
        return "";
    },

    telephone: function (valeur) {
        if (valeur === "") {
            return "";   // facultatif
        }
        // On enleve espaces, points et tirets avec une regex + replace
        const nettoye = valeur.replace(/[\s.-]/g, "");
        if (!REGEX_TELEPHONE.test(nettoye)) {
            return "Numéro français à 10 chiffres, commençant par 0.";
        }
        return "";
    },

    naissance: function (valeur) {
        if (valeur === "") {
            return "La date de naissance est obligatoire.";
        }
        const age = calculerAge(new Date(valeur));
        if (age < 0 || age > 120) {
            return "Cette date n'est pas possible.";
        }
        if (age < AGE_MINIMUM) {
            return "Il faut avoir au moins " + AGE_MINIMUM + " ans.";
        }
        return "";
    },

    mdp: function (valeur) {
        // every() renvoie true si TOUTES les regles sont respectees
        const toutesOk = Object.values(REGLES_MDP).every(function (regex) {
            return regex.test(valeur);
        });
        return toutesOk ? "" : "Le mot de passe ne respecte pas toutes les règles.";
    },

    confirmation: function (valeur) {
        if (valeur === "") {
            return "Confirme ton mot de passe.";
        }
        if (valeur !== champs.mdp.value) {
            return "Les deux mots de passe sont différents.";
        }
        return "";
    },

    conditions: function () {
        return champs.conditions.checked ? "" : "Il faut accepter les conditions.";
    }
};

// Calcule un age en annees a partir d'une date de naissance
function calculerAge(dateNaissance) {
    const aujourdhui = new Date();
    let age = aujourdhui.getFullYear() - dateNaissance.getFullYear();

    // Si l'anniversaire n'est pas encore passe cette annee, on enleve 1
    const moisPasse = aujourdhui.getMonth() - dateNaissance.getMonth();
    if (moisPasse < 0 || (moisPasse === 0 && aujourdhui.getDate() < dateNaissance.getDate())) {
        age = age - 1;
    }
    return age;
}


// ---------- Affichage de l'etat d'un champ ----------

// On garde le texte d'aide d'origine pour pouvoir le remettre
const aidesDeBase = {};
document.querySelectorAll(".aide").forEach(function (p) {
    aidesDeBase[p.id] = p.textContent;
});

function afficherEtat(nom, afficherErreur) {
    const champ = champs[nom];
    const valeur = champ.type === "checkbox" ? "" : champ.value.trim();
    const erreur = verifications[nom](valeur);
    const aide = document.getElementById("aide-" + nom);

    // Le champ n'est colore qu'une fois que l'utilisateur y a touche
    if (afficherErreur) {
        champ.classList.toggle("invalide", erreur !== "");
        champ.classList.toggle("valide", erreur === "" && valeur !== "");
        // aria-invalid : les lecteurs d'ecran annoncent l'erreur
        champ.setAttribute("aria-invalid", erreur !== "");

        if (aide) {
            if (erreur !== "") {
                aide.textContent = erreur;
                aide.className = "aide erreur";
            } else if (valeur !== "") {
                aide.textContent = "C'est bon ✓";
                aide.className = "aide ok";
            } else {
                aide.textContent = aidesDeBase[aide.id];
                aide.className = "aide";
            }
        }
    }
    return erreur === "";
}

// Le bouton n'est actif que si tous les champs sont valides
function mettreAJourBouton() {
    const toutEstValide = Object.keys(verifications).every(function (nom) {
        return afficherEtat(nom, false);
    });
    boutonEnvoyer.disabled = !toutEstValide;
}


// ---------- Jauge et regles du mot de passe ----------

function mettreAJourMotDePasse() {
    const valeur = champs.mdp.value;
    let score = 0;

    // Object.entries donne des paires [nom, regex]
    for (const [nom, regex] of Object.entries(REGLES_MDP)) {
        const ok = regex.test(valeur);
        document.querySelector('[data-regle="' + nom + '"]').classList.toggle("ok", ok);
        if (ok) {
            score++;
        }
    }

    // Bonus pour un mot de passe long
    if (valeur.length >= 12 && score === 5) {
        score = 6;
    }

    const couleurs = ["#eeeeee", "crimson", "crimson", "#f9a826", "#f9a826", "#1e8449", "#145a32"];
    jaugeBarre.style.width = (score / 6 * 100) + "%";
    jaugeBarre.style.backgroundColor = couleurs[score];
}


// ---------- Les evenements ----------

// "input" se declenche a chaque caractere tape
Object.keys(champs).forEach(function (nom) {
    const champ = champs[nom];
    const evenement = champ.type === "checkbox" ? "change" : "input";

    champ.addEventListener(evenement, function () {
        afficherEtat(nom, true);
        if (nom === "mdp") {
            mettreAJourMotDePasse();
            // Si on change le mot de passe, la confirmation doit etre reverifiee
            if (champs.confirmation.value !== "") {
                afficherEtat("confirmation", true);
            }
        }
        mettreAJourBouton();
    });
});

// Afficher / cacher le mot de passe
document.getElementById("bouton-voir").addEventListener("click", function () {
    const cache = champs.mdp.type === "password";
    champs.mdp.type = cache ? "text" : "password";
    this.textContent = cache ? "Cacher" : "Afficher";
});

// Envoi du formulaire
formulaire.addEventListener("submit", function (evenement) {
    evenement.preventDefault();

    // On reverifie tout au moment de l'envoi (on ne fait pas confiance au bouton)
    let toutEstValide = true;
    Object.keys(verifications).forEach(function (nom) {
        if (!afficherEtat(nom, true)) {
            toutEstValide = false;
        }
    });
    if (!toutEstValide) {
        return;
    }

    // Recapitulatif (sans le mot de passe !)
    const recap = document.getElementById("recap");
    recap.innerHTML = "";
    const lignes = [
        "Pseudo : " + champs.pseudo.value.trim(),
        "E-mail : " + champs.email.value.trim(),
        "Téléphone : " + (champs.telephone.value.trim() || "non renseigné"),
        "Âge : " + calculerAge(new Date(champs.naissance.value)) + " ans",
        "Mot de passe : " + "•".repeat(champs.mdp.value.length)
    ];
    lignes.forEach(function (texte) {
        const li = document.createElement("li");
        li.textContent = texte;   // textContent : pas d'injection HTML
        recap.appendChild(li);
    });

    formulaire.classList.add("cache");
    document.getElementById("resultat").classList.remove("cache");
});

// Recommencer : on vide tout
document.getElementById("bouton-recommencer").addEventListener("click", function () {
    formulaire.reset();
    Object.values(champs).forEach(function (champ) {
        champ.classList.remove("valide", "invalide");
        champ.removeAttribute("aria-invalid");
    });
    document.querySelectorAll(".aide").forEach(function (p) {
        p.textContent = aidesDeBase[p.id];
        p.className = "aide";
    });
    mettreAJourMotDePasse();
    mettreAJourBouton();
    document.getElementById("resultat").classList.add("cache");
    formulaire.classList.remove("cache");
});

// La date maximale du calendrier = aujourd'hui
champs.naissance.max = new Date().toISOString().slice(0, 10);
