import { api } from "/assets/js/api.js";
import { euro, valider, afficherMessage, calculerPrix, estBordeaux, dateISO, getParam, REGEX_GSM, REGEX_CP } from "/assets/js/script.js";

const champ = (id) => document.getElementById(id);
const zone = champ("cmd-message");

// Horaires : Lundi à Vendredi 09:00-18:00, Samedi 08:30-17:00, Dimanche fermé
const HORAIRES = { 1: { ouverture: "09:00", fermeture: "18:00" }, 2: { ouverture: "09:00", fermeture: "18:00" }, 3: { ouverture: "09:00", fermeture: "18:00" }, 4: { ouverture: "09:00", fermeture: "18:00" }, 5: { ouverture: "09:00", fermeture: "18:00" }, 6: { ouverture: "08:30", fermeture: "17:00" }, 0: null };
// Distance calculée toute seule à partir du code postal
// Le client ne doit plus la taper
const DISTANCES_CP = {
    "33000": 0,  // Bordeaux centre
    "33100": 3,  // Bordeaux Bastide
    "33200": 4,  // Bordeaux Caudéran
    "33300": 4,  // Bordeaux Chartrons
    "33130": 5,  // Bègles
    "33150": 6,  // Cenon
    "33270": 8,  // Floirac
    "33370": 9,  // Artigues-près-Bordeaux
    "33400": 6,  // Talence
    "33520": 8,  // Bruges
    "33600": 7,  // Pessac
    "33700": 10, // Mérignac
    "33160": 10, // Saint-Médard-en-Jalles
    "33170": 11, // Gradignan
    "33140": 10, // Villenave-d'Ornon
    "33320": 9,  // Eysines
    "33560": 12, // Carbon-Blanc
    "default": 15 // Tous les autres 
};

function calculerKm() {
    const cp = champ("cmd-cp").value.trim();
    const ville = champ("cmd-ville").value.trim();

    // Bordeaux = 0, on ne calcule pas
    if (estBordeaux(ville)) {
        champ("cmd-km").value = 0;
        return 0;
    }

    const km = DISTANCES_CP[cp] ?? DISTANCES_CP["default"];
    champ("cmd-km").value = km;
    return km;
}
const [reponseMe, reponseMenus] = await Promise.all([api.get("/me"), api.get("/menus")]);
if (!reponseMe.ok || !reponseMenus.ok) {
    afficherMessage(zone, "Impossible de charger la page, réessayez plus tard.");
    throw new Error("chargement impossible");
}
const me = reponseMe.data;
const menus = reponseMenus.data.filter((m) => m.quantite_restante > 0);

["nom", "prenom", "email", "gsm", "adresse", "cp", "ville"].forEach((c) => (champ("cmd-" + c).value = me[c] ?? ""));

const selectMenu = champ("cmd-menu");
selectMenu.replaceChildren();
const optVide = document.createElement("option");
optVide.value = "";
optVide.textContent = "Choisissez un menu";
selectMenu.appendChild(optVide);
for (const m of menus) {
    const o = document.createElement("option");
    o.value = m.id;
    o.textContent = m.titre;
    selectMenu.appendChild(o);
}
const demande = getParam("menu");
if (demande && menus.some((m) => String(m.id) === demande)) selectMenu.value = demande;

const menuChoisi = () => menus.find((m) => String(m.id) === champ("cmd-menu").value);
function dateMin(m) { const d = new Date(); d.setDate(d.getDate() + m.delai_jours); return dateISO(d); }

function majMenu() {
    const m = menuChoisi();
    const zoneCond = champ("cmd-conditions");
    zoneCond.replaceChildren();
    if (!m) { champ("aide-nb").textContent = ""; return majPrix(); }
    const copie = document.getElementById("conditions-template").content.cloneNode(true);
    copie.querySelector(".conditions-texte").textContent = m.conditions;
    copie.querySelector(".conditions-delai").textContent = m.delai_jours + " jours";
    zoneCond.appendChild(copie);
    champ("cmd-nb").min = m.nombre_personne_minimum;
    if (!champ("cmd-nb").value || +champ("cmd-nb").value < m.nombre_personne_minimum) champ("cmd-nb").value = m.nombre_personne_minimum;
    champ("aide-nb").textContent = "Minimum " + m.nombre_personne_minimum + " personnes. Réduction de 10 % à partir de " + (m.nombre_personne_minimum + 5) + " personnes.";
    champ("cmd-date").min = dateMin(m);
    majPrix();
}

function majPrix() {
    const m = menuChoisi();
    calculerKm();
    const ville = champ("cmd-ville").value;
    champ("bloc-km").classList.toggle("d-none", ville.trim() === "" || estBordeaux(ville));
    const recap = champ("recap");
    if (!m) { recap.replaceChildren(); const p = document.createElement("p"); p.textContent = "Choisissez un menu pour voir le prix."; recap.appendChild(p); return; }
    const nb = +champ("cmd-nb").value || m.nombre_personne_minimum;
    const p = calculerPrix(m, nb, ville, champ("cmd-km").value);
    const copie = document.getElementById("recap-template").content.cloneNode(true);
    copie.querySelector(".recap-menu").textContent = m.titre + " (" + nb + " pers.)";
    copie.querySelector(".recap-prix-menu").textContent = euro(p.prix_menu);
    if (p.reduction > 0) {
        copie.querySelector(".recap-reduction-label").hidden = false;
        const red = copie.querySelector(".recap-reduction");
        red.hidden = false;
        red.textContent = "- " + euro(p.reduction);
    }
    copie.querySelector(".recap-livraison").textContent = p.prix_livraison > 0 ? euro(p.prix_livraison) : "Gratuite";
    copie.querySelector(".recap-total").textContent = euro(p.total);
    recap.replaceChildren(copie);
}

champ("cmd-menu").addEventListener("change", majMenu);
["cmd-nb", "cmd-ville"].forEach((id) => champ(id).addEventListener("input", majPrix));
champ("cmd-cp").addEventListener("input", () => { calculerKm(); majPrix(); });
champ("cmd-ville").addEventListener("input", () => { calculerKm(); majPrix(); });

// Quand on choisit une date, on met à jour les heures possibles, un seul endroit
champ("cmd-date").addEventListener("change", () => {
    const inputHeure = champ("cmd-heure");
    const jour = new Date(champ("cmd-date").value).getDay();
    const horaire = HORAIRES[jour];
    if (!horaire) {
        inputHeure.value = "";
        inputHeure.setAttribute("disabled", "disabled");
        afficherMessage(zone, "Nous sommes fermés le dimanche, choisissez un autre jour.");
        return;
    }
    inputHeure.removeAttribute("disabled");
    inputHeure.min = horaire.ouverture;
    inputHeure.max = horaire.fermeture;
    if (inputHeure.value && (inputHeure.value < horaire.ouverture || inputHeure.value > horaire.fermeture)) inputHeure.value = "";
});
majMenu();

// Remplace tout l'ancien champ("form-commande").addEventListener("submit", ...)
let envoiEnCours = false;

champ("form-commande").addEventListener("submit", async (e) => {
    e.preventDefault();
    if (envoiEnCours) return; // 2e Entrée ignorée

    const m = menuChoisi();
    const nb = +champ("cmd-nb").value;
    const heureChoisie = champ("cmd-heure").value;
    const horaireChoisi = HORAIRES[new Date(champ("cmd-date").value).getDay()];

    // Vérifications des horaires
    if (!horaireChoisi) {
        return afficherMessage(zone, "Nous sommes fermés le dimanche, choisissez un autre jour.");
    }
    if (!heureChoisie || heureChoisie < horaireChoisi.ouverture || heureChoisie > horaireChoisi.fermeture) {
        return afficherMessage(
            zone,
            "Choisissez une heure entre " + horaireChoisi.ouverture + " et " + horaireChoisi.fermeture + ", nous sommes fermés à " + (heureChoisie || "cette heure-là") + ".",
        );
    }

    // Vérifications des champs
    const verifs = [
        valider(champ("cmd-gsm"), REGEX_GSM.test(champ("cmd-gsm").value.trim()), "Numéro de GSM invalide."),
        valider(champ("cmd-adresse"), champ("cmd-adresse").value.trim().length >= 5, "L'adresse est obligatoire."),
        valider(champ("cmd-cp"), REGEX_CP.test(champ("cmd-cp").value.trim()), "Code postal invalide."),
        valider(champ("cmd-ville"), champ("cmd-ville").value.trim().length >= 2, "La ville est obligatoire."),
        valider(champ("cmd-menu"), !!m, "Choisissez un menu."),
        valider(champ("cmd-heure"), heureChoisie !== "", "Choisissez une heure de livraison."),
        valider(
            champ("cmd-date"),
            !!m && champ("cmd-date").value >= dateMin(m),
            m ? "Ce menu se commande au moins " + m.delai_jours + " jours à l'avance." : "Choisissez d'abord un menu.",
        ),
        valider(
            champ("cmd-nb"),
            !!m && Number.isInteger(nb) && nb >= m.nombre_personne_minimum,
            m ? "Minimum " + m.nombre_personne_minimum + " personnes pour ce menu." : "Choisissez d'abord un menu.",
        ),
    ];
    const lu = champ("cmd-lu").checked;
    champ("cmd-lu-erreur").textContent = lu ? "" : "Vous devez confirmer avoir lu les conditions du menu.";
    if (!verifs.every(Boolean) || !lu) {
        return afficherMessage(zone, "Merci de corriger les champs en rouge.");
    }

    // Envoi , on bloque le formulaire pendant la requête
    envoiEnCours = true;
    const bouton = e.submitter ?? champ("form-commande").querySelector("[type=submit]");
    if (bouton) bouton.disabled = true;

    let reussi = false;
    try {
        const { ok, data } = await api.post("/commandes", {
            menu_id: m.id,
            nombre_personne: nb,
            date_prestation: champ("cmd-date").value,
            heure_livraison: heureChoisie,
            adresse: champ("cmd-adresse").value.trim(),
            cp: champ("cmd-cp").value.trim(),
            ville: champ("cmd-ville").value.trim(),
            km: calculerKm(),
            pret_materiel: champ("cmd-materiel").checked,
        });
        if (!ok) {
            afficherMessage(zone, data?.message ?? "La commande a échoué.");
            return;
        }
        reussi = true;
        window.aller("/mes-commandes?nouvelle=" + encodeURIComponent(data.numero));
    } catch (err) {
        console.error("Commande :", err);
        afficherMessage(zone, "Serveur injoignable, réessayez plus tard.");
    } finally {
        // En cas de succès, on reste bloqué jusqu'au changement de page
        if (!reussi) {
            envoiEnCours = false;
            if (bouton) bouton.disabled = false;
        }
    }
});