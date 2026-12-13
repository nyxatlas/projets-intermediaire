// Exercice 20 - Minuteur Pomodoro


// ---------- Les reglages ----------

const NOMS = { travail: "Travail", pause: "Pause courte", longue: "Pause longue" };
const SESSIONS_AVANT_LONGUE = 4;

// Les reglages sont gardes dans localStorage
const reglages = JSON.parse(localStorage.getItem("pomodoroReglages")) || {
    travail: 25,
    pause: 5,
    longue: 15,
    son: true,
    notifications: false
};


// ---------- L'etat du minuteur ----------

let mode = "travail";
let dureeTotale = reglages.travail * 60;   // en secondes
let restant = dureeTotale;                 // secondes restantes
let finPrevue = null;                      // l'heure (en ms) a laquelle le minuteur doit finir
let intervalle = null;
let sessionsFaites = chargerSessions();


// ---------- Les elements de la page ----------

const affichage = document.getElementById("affichage");
const etiquette = document.getElementById("etiquette");
const boutonDemarrer = document.getElementById("bouton-demarrer");
const cercle = document.getElementById("progression");
const compteur = document.getElementById("compteur");

// Perimetre du cercle : 2 x pi x rayon
const PERIMETRE = 2 * Math.PI * 100;
cercle.style.strokeDasharray = PERIMETRE;


// ---------- Les sessions du jour ----------

// On garde le nombre de sessions avec la date du jour : le lendemain, on repart a 0
function dateDuJour() {
    // toISOString() donnerait la date en heure UTC : apres minuit en France, ce serait la veille.
    // On construit donc la date locale nous-memes.
    const d = new Date();
    return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate();   // ex. "2026-12-13"
}

function chargerSessions() {
    const donnees = JSON.parse(localStorage.getItem("pomodoroSessions"));
    if (donnees && donnees.date === dateDuJour()) {
        return donnees.nombre;
    }
    return 0;
}

function sauvegarderSessions() {
    localStorage.setItem("pomodoroSessions", JSON.stringify({ date: dateDuJour(), nombre: sessionsFaites }));
}


// ---------- Affichage ----------

// 125 secondes -> "02:05"
function formater(secondes) {
    const minutes = Math.floor(secondes / 60);
    const reste = secondes % 60;
    return String(minutes).padStart(2, "0") + ":" + String(reste).padStart(2, "0");
}

function afficher() {
    const texte = formater(restant);
    affichage.textContent = texte;

    // Le titre de l'onglet montre le temps : utile quand on est sur une autre page
    document.title = texte + " - " + NOMS[mode];

    // stroke-dashoffset : plus il est grand, moins le cercle est rempli
    const avancement = 1 - restant / dureeTotale;
    cercle.style.strokeDashoffset = PERIMETRE * avancement;

    compteur.textContent = sessionsFaites;
}


// ---------- Demarrer / arreter ----------

function demarrer() {
    // On ne compte pas les secondes une par une (setInterval peut prendre du retard,
    // surtout si l'onglet est en arriere-plan). On note l'heure de fin et on
    // recalcule le temps restant a partir de l'horloge a chaque tick.
    finPrevue = Date.now() + restant * 1000;
    intervalle = setInterval(tick, 250);
    boutonDemarrer.textContent = "Pause";
}

function arreter() {
    clearInterval(intervalle);
    intervalle = null;
    boutonDemarrer.textContent = "Reprendre";
}

function tick() {
    restant = Math.max(0, Math.round((finPrevue - Date.now()) / 1000));
    afficher();
    if (restant === 0) {
        terminer();
    }
}

function estEnCours() {
    return intervalle !== null;
}


// ---------- Fin d'une periode ----------

function terminer() {
    clearInterval(intervalle);
    intervalle = null;

    let prochainMode;
    if (mode === "travail") {
        sessionsFaites++;
        sauvegarderSessions();
        // Toutes les 4 sessions : pause longue
        prochainMode = sessionsFaites % SESSIONS_AVANT_LONGUE === 0 ? "longue" : "pause";
    } else {
        prochainMode = "travail";
    }

    if (reglages.son) {
        bip();
    }
    notifier(NOMS[mode] + " terminé", "Place à : " + NOMS[prochainMode]);

    changerMode(prochainMode);
}

function changerMode(nouveauMode) {
    clearInterval(intervalle);
    intervalle = null;

    mode = nouveauMode;
    dureeTotale = reglages[mode] * 60;
    restant = dureeTotale;

    // La classe du body change la couleur (variable CSS --couleur)
    document.body.className = mode === "travail" ? "" : mode;
    document.querySelectorAll(".mode").forEach(function (bouton) {
        bouton.classList.toggle("actif", bouton.dataset.mode === mode);
    });
    etiquette.textContent = NOMS[mode];
    boutonDemarrer.textContent = "Démarrer";
    afficher();
}


// ---------- Son (Web Audio API) ----------

// On fabrique le son avec un oscillateur : pas besoin de fichier mp3
let contexteAudio = null;

function bip() {
    if (!contexteAudio) {
        contexteAudio = new AudioContext();
    }
    // 3 petits bips
    for (let i = 0; i < 3; i++) {
        const debut = contexteAudio.currentTime + i * 0.3;
        const oscillateur = contexteAudio.createOscillator();
        const volume = contexteAudio.createGain();

        oscillateur.frequency.value = 880;   // note La (en hertz)
        volume.gain.setValueAtTime(0.2, debut);
        volume.gain.exponentialRampToValueAtTime(0.001, debut + 0.25);

        oscillateur.connect(volume);
        volume.connect(contexteAudio.destination);
        oscillateur.start(debut);
        oscillateur.stop(debut + 0.25);
    }
}


// ---------- Notifications ----------

function notifier(titre, texte) {
    // On verifie que le navigateur connait les notifications et qu'on a la permission
    if (reglages.notifications && "Notification" in window && Notification.permission === "granted") {
        new Notification(titre, { body: texte });
    }
}


// ---------- Les evenements ----------

boutonDemarrer.addEventListener("click", function () {
    // Le navigateur n'autorise le son qu'apres une action de l'utilisateur :
    // on cree le contexte audio ici, au premier clic
    if (!contexteAudio && reglages.son) {
        contexteAudio = new AudioContext();
    }
    if (estEnCours()) {
        arreter();
    } else {
        demarrer();
    }
});

document.getElementById("bouton-reset").addEventListener("click", function () {
    changerMode(mode);
});

document.getElementById("bouton-passer").addEventListener("click", function () {
    restant = 0;
    afficher();
    terminer();
});

document.querySelectorAll(".mode").forEach(function (bouton) {
    bouton.addEventListener("click", function () {
        if (estEnCours() && !confirm("Le minuteur tourne. Changer de mode quand même ?")) {
            return;
        }
        changerMode(bouton.dataset.mode);
    });
});

// Espace = demarrer / mettre en pause
document.addEventListener("keydown", function (evenement) {
    if (evenement.key === " " && evenement.target.tagName !== "INPUT") {
        evenement.preventDefault();
        boutonDemarrer.click();
    }
});


// ---------- Reglages ----------

function sauvegarderReglages() {
    localStorage.setItem("pomodoroReglages", JSON.stringify(reglages));
}

["travail", "pause", "longue"].forEach(function (nom) {
    const champ = document.getElementById("duree-" + nom);
    champ.value = reglages[nom];

    champ.addEventListener("change", function () {
        // On garde la valeur entre le min et le max du champ
        const valeur = Math.min(Number(champ.max), Math.max(1, Math.round(Number(champ.value)) || 1));
        champ.value = valeur;
        reglages[nom] = valeur;
        sauvegarderReglages();
        // Si on modifie la duree du mode affiche et qu'il ne tourne pas, on met a jour
        if (nom === mode && !estEnCours()) {
            changerMode(mode);
        }
    });
});

const caseSon = document.getElementById("son");
caseSon.checked = reglages.son;
caseSon.addEventListener("change", function () {
    reglages.son = caseSon.checked;
    sauvegarderReglages();
});

const caseNotif = document.getElementById("notifications");
caseNotif.checked = reglages.notifications;
caseNotif.addEventListener("change", async function () {
    if (caseNotif.checked) {
        if (!("Notification" in window)) {
            alert("Ce navigateur ne gère pas les notifications.");
            caseNotif.checked = false;
            return;
        }
        // requestPermission affiche la question "Autoriser les notifications ?"
        const reponse = await Notification.requestPermission();
        if (reponse !== "granted") {
            caseNotif.checked = false;
        }
    }
    reglages.notifications = caseNotif.checked;
    sauvegarderReglages();
});


// ---------- Au chargement ----------

changerMode("travail");
