// Exercice 11 - Ma meteo
// Les donnees viennent de l'API gratuite Open-Meteo (pas besoin de cle).

// ---------- Les elements de la page ----------

const formulaire = document.getElementById("formulaire");
const champVille = document.getElementById("champ-ville");
const boutonRechercher = formulaire.querySelector("button");
const message = document.getElementById("message");

const carteActuelle = document.getElementById("meteo-actuelle");
const nomVille = document.getElementById("nom-ville");
const icone = document.getElementById("icone");
const temperature = document.getElementById("temperature");
const description = document.getElementById("description");
const ressenti = document.getElementById("ressenti");
const humidite = document.getElementById("humidite");
const vent = document.getElementById("vent");
const zonePrevisions = document.getElementById("previsions");


// ---------- Les codes meteo ----------

// L'API renvoie un numero (le "weather code") : on le traduit en texte + emoji
function traduireCode(code) {
    if (code === 0) return { texte: "Ciel dégagé", emoji: "☀️" };
    if (code <= 2) return { texte: "Peu nuageux", emoji: "🌤️" };
    if (code === 3) return { texte: "Couvert", emoji: "☁️" };
    if (code <= 48) return { texte: "Brouillard", emoji: "🌫️" };
    if (code <= 57) return { texte: "Bruine", emoji: "🌦️" };
    if (code <= 67) return { texte: "Pluie", emoji: "🌧️" };
    if (code <= 77) return { texte: "Neige", emoji: "❄️" };
    if (code <= 82) return { texte: "Averses", emoji: "🌧️" };
    if (code <= 86) return { texte: "Averses de neige", emoji: "🌨️" };
    return { texte: "Orage", emoji: "⛈️" };
}

const NOMS_JOURS = ["Dim", "Lun", "Mar", "Mer", "Jeu", "Ven", "Sam"];


// ---------- Les appels a l'API ----------

// "async" permet d'utiliser "await" : on attend la reponse du serveur
// avant de passer a la ligne suivante.

// 1) Trouver la latitude et la longitude d'une ville
async function chercherVille(nom) {
    // encodeURIComponent protege les espaces et les accents dans l'adresse
    const url = "https://geocoding-api.open-meteo.com/v1/search?count=1&language=fr&name="
        + encodeURIComponent(nom);

    const reponse = await fetch(url);
    if (!reponse.ok) {
        throw new Error("Le serveur ne répond pas.");
    }

    // .json() transforme le texte recu en objet JavaScript
    const donnees = await reponse.json();

    // Si la ville n'existe pas, "results" est absent
    if (!donnees.results || donnees.results.length === 0) {
        throw new Error("Ville introuvable. Vérifie l'orthographe.");
    }

    return donnees.results[0];
}

// 2) Recuperer la meteo pour ces coordonnees
async function chercherMeteo(latitude, longitude) {
    const url = "https://api.open-meteo.com/v1/forecast"
        + "?latitude=" + latitude
        + "&longitude=" + longitude
        + "&current=temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code"
        + "&daily=weather_code,temperature_2m_max,temperature_2m_min"
        + "&timezone=auto&forecast_days=5";

    const reponse = await fetch(url);
    if (!reponse.ok) {
        throw new Error("Impossible de récupérer la météo.");
    }
    return await reponse.json();
}


// ---------- L'affichage ----------

function afficherMeteo(ville, meteo) {
    const actuel = meteo.current;
    const infos = traduireCode(actuel.weather_code);

    // On affiche la ville avec sa region et son pays s'ils existent
    let lieu = ville.name;
    if (ville.admin1) {
        lieu = lieu + ", " + ville.admin1;
    }
    if (ville.country) {
        lieu = lieu + " (" + ville.country + ")";
    }
    nomVille.textContent = lieu;

    icone.textContent = infos.emoji;
    // Math.round arrondit a l'entier le plus proche
    temperature.textContent = Math.round(actuel.temperature_2m) + " °C";
    description.textContent = infos.texte;
    ressenti.textContent = Math.round(actuel.apparent_temperature) + " °C";
    humidite.textContent = actuel.relative_humidity_2m + " %";
    vent.textContent = Math.round(actuel.wind_speed_10m) + " km/h";

    carteActuelle.classList.remove("cache");

    // Les previsions : l'API donne des tableaux (un element par jour)
    const jours = meteo.daily;
    zonePrevisions.innerHTML = "";

    for (let i = 0; i < jours.time.length; i++) {
        // On ajoute midi pour eviter un decalage de jour avec les fuseaux horaires
        const date = new Date(jours.time[i] + "T12:00");
        const infosJour = traduireCode(jours.weather_code[i]);

        const carteJour = document.createElement("div");
        carteJour.className = "jour";

        const nomJour = document.createElement("p");
        nomJour.className = "nom-jour";
        // Le premier jour, c'est aujourd'hui
        if (i === 0) {
            nomJour.textContent = "Auj.";
        } else {
            nomJour.textContent = NOMS_JOURS[date.getDay()];
        }

        const emojiJour = document.createElement("p");
        emojiJour.className = "icone-jour";
        emojiJour.textContent = infosJour.emoji;
        emojiJour.title = infosJour.texte;

        const max = document.createElement("p");
        max.textContent = Math.round(jours.temperature_2m_max[i]) + "°";

        const min = document.createElement("p");
        min.className = "min";
        min.textContent = Math.round(jours.temperature_2m_min[i]) + "°";

        carteJour.appendChild(nomJour);
        carteJour.appendChild(emojiJour);
        carteJour.appendChild(max);
        carteJour.appendChild(min);
        zonePrevisions.appendChild(carteJour);
    }
}

function afficherMessage(texte, estUneErreur) {
    message.textContent = texte;
    if (estUneErreur) {
        message.classList.add("erreur");
    } else {
        message.classList.remove("erreur");
    }
}


// ---------- La recherche complete ----------

async function rechercher(nom) {
    afficherMessage("Chargement...", false);
    boutonRechercher.disabled = true;

    // try / catch : si une erreur arrive dans "try", on passe dans "catch"
    try {
        const ville = await chercherVille(nom);
        const meteo = await chercherMeteo(ville.latitude, ville.longitude);
        afficherMeteo(ville, meteo);
        afficherMessage("", false);

        // On retient la derniere ville pour la prochaine visite
        localStorage.setItem("derniereVille", ville.name);
    } catch (erreur) {
        afficherMessage(erreur.message, true);
    }

    // Dans tous les cas, on reactive le bouton
    boutonRechercher.disabled = false;
}


// ---------- Les evenements ----------

formulaire.addEventListener("submit", function (evenement) {
    evenement.preventDefault();
    const nom = champVille.value.trim();

    if (nom === "") {
        afficherMessage("Écris d'abord le nom d'une ville.", true);
        return;
    }
    rechercher(nom);
});

// Au chargement : on affiche la derniere ville cherchee, sinon Paris
const villeDeDepart = localStorage.getItem("derniereVille") || "Paris";
champVille.value = villeDeDepart;
rechercher(villeDeDepart);
