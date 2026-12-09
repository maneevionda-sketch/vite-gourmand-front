import { api } from "/assets/js/api.js";
import { euro, dateFR, dateHeureFR, valider, afficherMessage, etoiles, estBordeaux, dateISO, getParam, REGEX_CP } from "/assets/js/script.js";

const liste = document.getElementById("liste");
const msg = document.getElementById("msg");
const modeleCarte = document.getElementById("commande-card-template");
const modeleEdit = document.getElementById("form-edit-template");
const modeleSuivi = document.getElementById("suivi-template");
const modeleAvis = document.getElementById("form-avis-template");
let menus = [];

//function pour le badge
const BADGES = { "en attente": "bg-secondary", "accepté": "bg-info text-dark", "en préparation": "bg-primary", "en cours de livraison": "bg-primary", "livré": "bg-success", "en attente du retour de matériel": "bg-warning text-dark", "terminée": "bg-success", "annulée": "bg-danger" };
const AVIS_TEXTE = { "en attente": "en attente de validation", "valide": "publié sur la page d'accueil", "refuse": "non retenu" };

// Date la plus tôt possible = aujourd'hui + délai du menu
function dateMin(menu) {
    const d = new Date();
    d.setDate(d.getDate() + (menu?.delai_jours ?? 0));
    return dateISO(d);
}

function creerFormEdit(c) {
    const m = menus.find((x) => x.id === c.menu_id);
    const copie = modeleEdit.content.cloneNode(true);
    const wrap = copie.querySelector(".form-edit-wrap");
    wrap.id = "edit-" + c.id;
    const form = copie.querySelector(".form-edit");
    form.dataset.id = c.id;
    const set = (sel, val) => {
        const el = copie.querySelector(sel);
        if (el) el.value = val ?? "";
        return el;
    };
    set(".edit-adresse", c.adresse);
    set(".edit-cp", c.cp);
    set(".edit-ville", c.ville);
    set(".edit-km", c.km);
    const dateEl = set(".edit-date", c.date_prestation);
    if (dateEl) dateEl.min = dateMin(m);
    set(".edit-heure", c.heure_livraison);
    const nbEl = set(".edit-nb", c.nombre_personne);
    if (nbEl) nbEl.min = m?.nombre_personne_minimum ?? 1;
    const nbLabel = copie.querySelector(".edit-nb-label");
    if (nbLabel) nbLabel.textContent = "Nombre de personnes (min. " + (m?.nombre_personne_minimum ?? 1) + ")";
    const matEl = copie.querySelector(".edit-mat");
    if (matEl) matEl.checked = !!c.pret_materiel;
    const ids = [[".edit-adresse", "e-adresse"], [".edit-cp", "e-cp"], [".edit-ville", "e-ville"], [".edit-km", "e-km"], [".edit-date", "e-date"], [".edit-heure", "e-heure"], [".edit-nb", "e-nb"], [".edit-mat", "e-mat"]];
    for (const [sel, base] of ids) {
        const el = copie.querySelector(sel);
        if (el) el.id = base + "-" + c.id;
    }
    return copie;
}

function creerSuivi(c) {
    const copie = modeleSuivi.content.cloneNode(true);
    copie.querySelector(".suivi-wrap").id = "suivi-" + c.id;
    const ol = copie.querySelector(".suivi-liste");
    for (const h of c.historique) {
        const li = document.createElement("li");
        li.textContent = h.statut + " - " + dateHeureFR(h.date);
        ol.appendChild(li);
    }
    return copie;
}

function creerCarte(c) {
    const copie = modeleCarte.content.cloneNode(true);
    const carte = copie.querySelector(".commande-card");
    carte.dataset.id = c.id;
    copie.querySelector(".commande-numero").textContent = "Commande " + c.numero;
    const badge = copie.querySelector(".commande-statut");
    badge.className = "badge " + (BADGES[c.statut] ?? "bg-secondary");
    badge.textContent = c.statut;
    const infos = copie.querySelector(".commande-infos");
    infos.innerHTML = "";
    const strong = document.createElement("strong");
    strong.textContent = c.menu_titre;
    infos.append(strong, " pour " + c.nombre_personne + " personnes", document.createElement("br"), "Prestation le " + dateFR(c.date_prestation) + " à " + c.heure_livraison + ", " + c.adresse + ", " + c.cp + " " + c.ville, document.createElement("br"), "Commandée le " + dateFR(c.date_commande) + (c.pret_materiel ? " - Matériel prêté" : ""));
    const prix = copie.querySelector(".commande-prix");
    prix.textContent = "Menu " + euro(c.prix_menu) + (c.reduction > 0 ? " - réduction " + euro(c.reduction) : "") + " + livraison " + euro(c.prix_livraison) + " = ";
    const total = document.createElement("span");
    total.className = "prix fw-bold";
    total.textContent = euro(c.total);
    prix.appendChild(total);

    // Si en attente ,on peut modifier / annuler, ou on montre le suivi
    if (c.statut === "en attente du retour de matériel") copie.querySelector(".commande-alerte-materiel").hidden = false;
    const btnModif = copie.querySelector(".commande-btn-modifier");
    const btnAnnuler = copie.querySelector(".commande-btn-annuler");
    const btnSuivi = copie.querySelector(".commande-btn-suivi");
    if (c.statut === "en attente") {
        btnModif.setAttribute("data-bs-target", "#edit-" + c.id);
        btnAnnuler.dataset.id = c.id;
        btnSuivi.remove();
        copie.querySelector(".commande-formulaire").appendChild(creerFormEdit(c));
    } else {
        btnModif.remove();
        btnAnnuler.remove();
        btnSuivi.setAttribute("data-bs-target", "#suivi-" + c.id);
        copie.querySelector(".commande-suivi").appendChild(creerSuivi(c));
    }

    // Avis
    const zoneAvis = copie.querySelector(".commande-avis");
    if (c.statut === "terminée") {
        if (c.avis) {
            const p = document.createElement("p");
            p.className = "mt-3 mb-0";
            p.append("Votre avis : " + etoiles(c.avis.note) + " ");
            const small = document.createElement("span");
            small.className = "small";
            small.textContent = "(" + (AVIS_TEXTE[c.avis.statut] ?? "") + ")";
            p.appendChild(small);
            zoneAvis.appendChild(p);
        } else {
            const formAvis = modeleAvis.content.cloneNode(true);
            const form = formAvis.querySelector(".form-avis");
            form.dataset.id = c.id;
            form.querySelector(".avis-note").id = "a-note-" + c.id;
            form.querySelector(".avis-com").id = "a-com-" + c.id;
            zoneAvis.appendChild(formAvis);
        }
    }
    return copie;
}

async function charger() {
    const { ok, data } = await api.get("/commandes/mes");
    if (!ok) return afficherMessage(msg, "Impossible de charger vos commandes.");
    liste.replaceChildren();
    if (!data.length) {
        const p = document.createElement("p");
        p.className = "text-center";
        p.append("Vous n'avez pas encore de commande. ");
        const a = document.createElement("a");
        a.href = "/menus";
        a.textContent = "Découvrir nos menus";
        p.appendChild(a);
        liste.appendChild(p);
        return;
    }
    for (const c of data) liste.appendChild(creerCarte(c));
}

// On écoute toute la liste, pour annuler, modifier et laisser un avis
liste.addEventListener("click", async (e) => {
    const bouton = e.target.closest("[data-action='annuler'], .commande-btn-annuler");
    if (!bouton || !window.confirm("Annuler cette commande ?")) return;
    const { ok, data } = await api.post("/commandes/" + bouton.dataset.id + "/annuler", {});
    if (ok) afficherMessage(msg, "Commande annulée.", "success");
    else afficherMessage(msg, data?.message ?? "Annulation impossible.");
    charger();
});

liste.addEventListener("submit", async (e) => {
    e.preventDefault();
    const f = e.target;
    const id = f.dataset.id;
    const v = (nom) => document.getElementById(nom + "-" + id);
    if (f.classList.contains("form-edit")) {
        const verifs = [
            valider(v("e-adresse"), v("e-adresse").value.trim().length >= 5, "L'adresse est obligatoire."),
            valider(v("e-cp"), REGEX_CP.test(v("e-cp").value.trim()), "Code postal invalide."),
            valider(v("e-ville"), v("e-ville").value.trim().length >= 2, "La ville est obligatoire."),
            valider(v("e-date"), v("e-date").value !== "" && v("e-date").value >= v("e-date").min, "Date trop proche pour ce menu."),
            valider(v("e-heure"), v("e-heure").value !== "", "Choisissez une heure."),
            valider(v("e-nb"), +v("e-nb").value >= +v("e-nb").min, "Minimum " + v("e-nb").min + " personnes."),
        ];
        if (!verifs.every(Boolean)) return;
        const { ok, data } = await api.put("/commandes/" + id, { adresse: v("e-adresse").value.trim(), cp: v("e-cp").value.trim(), ville: v("e-ville").value.trim(), km: estBordeaux(v("e-ville").value) ? 0 : +v("e-km").value || 0, date_prestation: v("e-date").value, heure_livraison: v("e-heure").value, nombre_personne: +v("e-nb").value, pret_materiel: v("e-mat").checked });
        afficherMessage(msg, ok ? "Commande modifiée." : data?.message ?? "Modification impossible.", ok ? "success" : "danger");
        charger();
    }
    if (f.classList.contains("form-avis")) {
        const ok1 = valider(v("a-note"), v("a-note").value !== "", "Choisissez une note.");
        const ok2 = valider(v("a-com"), v("a-com").value.trim().length > 0, "Écrivez un commentaire.");
        if (!ok1 || !ok2) return;
        const { ok, data } = await api.post("/avis", { commande_id: +id, note: +v("a-note").value, commentaire: v("a-com").value.trim() });
        afficherMessage(msg, ok ? "Merci pour votre avis ! Il sera publié après validation par notre équipe." : data?.message ?? "Envoi impossible.", ok ? "success" : "danger");
        charger();
    }
});

const reponseMenus = await api.get("/menus");
menus = reponseMenus.ok ? reponseMenus.data : [];
// le numéro vient de l'URL : on l'affiche seulement s'il a la forme d'un numéro (lettres, chiffres, tirets), jamais du texte libre
const numeroNouvelle = getParam("nouvelle");
if (numeroNouvelle && /^[\w-]{1,30}$/.test(numeroNouvelle)) afficherMessage(msg, "Commande " + numeroNouvelle + " enregistrée. Un email de confirmation vous a été envoyé.", "success");
await charger();