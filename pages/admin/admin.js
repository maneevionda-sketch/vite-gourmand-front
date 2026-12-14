import { api } from "/assets/js/api.js";
import { getRole } from "/assets/js/auth.js";
import { euro, dateFR, valider, afficherMessage, etoiles, statutSuivant, STATUTS, REGEX_MDP, REGEX_EMAIL, MSG_MDP } from "/assets/js/script.js";

const champ = (id) => document.getElementById(id);
const msg = champ("admin-message");
const estAdmin = getRole() === "admin";
const info = (reponse, succes) => afficherMessage(msg, reponse.ok ? succes : (reponse.data.message ?? "Une erreur est survenue."), reponse.ok ? "success" : "danger");

// Commandes
const selectStatut = champ("fc-statut");
selectStatut.replaceChildren();
const optTous = document.createElement("option");
optTous.value = "";
optTous.textContent = "Tous les statuts";
selectStatut.appendChild(optTous);
for (const s of STATUTS) {
    const o = document.createElement("option");
    o.value = s;
    o.textContent = s;
    selectStatut.appendChild(o);
}
const modeleCmd = document.getElementById("ligne-commande-template");
const normaliser = (t) => String(t ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const correspondClient = (commande, recherche) => {
    const texte = normaliser([commande.client?.prenom, commande.client?.nom, commande.client?.email].join(" "));
    return normaliser(recherche).split(/\s+/).filter(Boolean).every((mot) => texte.includes(mot));
};



function creerLigneCommande(c) {
    const copie = modeleCmd.content.cloneNode(true);
    const suivant = statutSuivant(c);
    const annulable = ["en attente", "accepté", "en préparation"].includes(c.statut);
    copie.querySelector(".cmd-numero").textContent = c.numero;
    copie.querySelector(".cmd-menu").textContent = c.menu_titre;
    copie.querySelector(".cmd-personnes").textContent = c.nombre_personne + " pers." + (c.pret_materiel ? " - matériel prêté" : "");
    copie.querySelector(".cmd-client").textContent = c.client.prenom + " " + c.client.nom;
    copie.querySelector(".cmd-client-contact").textContent = c.client.gsm + " - " + c.client.email;
    copie.querySelector(".cmd-date").textContent = dateFR(c.date_prestation) + " à " + c.heure_livraison;
    copie.querySelector(".cmd-ville").textContent = c.ville;
    copie.querySelector(".cmd-total").textContent = euro(c.total);
    copie.querySelector(".cmd-statut").textContent = c.statut;
    const btnStatut = copie.querySelector(".cmd-btn-statut");
    if (suivant) {
        btnStatut.hidden = false;
        btnStatut.textContent = "Passer en « " + suivant + " »";
        btnStatut.dataset.action = "statut";
        btnStatut.dataset.id = c.id;
        btnStatut.dataset.statut = suivant;
    }
    const wrapAnnuler = copie.querySelector(".cmd-annuler-wrap");
    if (annulable) {
        wrapAnnuler.hidden = false;
        const form = copie.querySelector(".form-annuler");
        form.dataset.id = c.id;
        form.querySelector(".cmd-ann-mode").id = "ann-mode-" + c.id;
        form.querySelector(".cmd-ann-motif").id = "ann-motif-" + c.id;
    }
    return copie;
}

async function chargerCommandes() {
    const params = new URLSearchParams();
    if (champ("fc-statut").value) params.set("statut", champ("fc-statut").value);
    if (champ("fc-client").value.trim()) params.set("client", champ("fc-client").value.trim());
    const reponse = await api.get("/commandes?" + params);
    if (!reponse.ok) return info(reponse, "");
    const tbody = champ("liste-commandes");
    tbody.replaceChildren();
    if (!reponse.data.length) {
        const tr = document.createElement("tr");
        const td = document.createElement("td");
        td.colSpan = 6;
        td.className = "text-center";
        td.textContent = "Aucune commande.";
        tr.appendChild(td);
        tbody.appendChild(tr);
        return;
    }
    for (const c of reponse.data) tbody.appendChild(creerLigneCommande(c));
}
const formFiltre = champ("form-filtre-commandes");
formFiltre.addEventListener("input", chargerCommandes);
formFiltre.addEventListener("reset", () => setTimeout(chargerCommandes));
formFiltre.addEventListener("submit", (e) => e.preventDefault());
champ("liste-commandes").addEventListener("click", async (e) => {
    const b = e.target.closest("[data-action='statut']");
    if (!b || b.disabled) return;
    b.disabled = true;
    const reponse = await api.put("/commandes/" + b.dataset.id + "/statut", { statut: b.dataset.statut });
    info(reponse, "Statut mis à jour (le client est prévenu par mail si besoin).");
    await chargerCommandes();
});

champ("liste-commandes").addEventListener("submit", async (e) => {
    e.preventDefault();
    const id = e.target.dataset.id;
    const mode = champ("ann-mode-" + id);
    const motif = champ("ann-motif-" + id);
    const ok = [valider(mode, mode.value !== "", "Indiquez comment le client a été contacté."), valider(motif, motif.value.trim() !== "", "Indiquez le motif.")].every(Boolean);
    if (!ok) return;
    const reponse = await api.post("/commandes/" + id + "/annuler", { contact_mode: mode.value, motif: motif.value.trim() });
    info(reponse, "Commande annulée.");
    await chargerCommandes();
});

// Avis
const modeleAvis = document.getElementById("avis-admin-template");
async function chargerAvis() {
    const statut = champ("fa-statut").value;
    const reponse = await api.get("/avis" + (statut ? "?statut=" + encodeURIComponent(statut) : ""));
    if (!reponse.ok) return info(reponse, "");
    const zone = champ("liste-avis");
    zone.replaceChildren();
    if (!reponse.data.length) {
        const p = document.createElement("p");
        p.textContent = "Aucun avis.";
        zone.appendChild(p);
        return;
    }
    for (const a of reponse.data) {
        const copie = modeleAvis.content.cloneNode(true);
        copie.querySelector(".avis-etoiles").textContent = etoiles(a.note);
        copie.querySelector(".avis-auteur").textContent = a.auteur;
        copie.querySelector(".avis-meta").textContent = dateFR(a.date) + " - " + a.statut;
        copie.querySelector(".avis-commentaire").textContent = a.commentaire;
        const boutons = copie.querySelector(".avis-boutons");
        if (a.statut === "en attente") {
            boutons.querySelector(".avis-valider").dataset.id = a.id;
            boutons.querySelector(".avis-valider").dataset.statut = "valide";
            boutons.querySelector(".avis-refuser").dataset.id = a.id;
            boutons.querySelector(".avis-refuser").dataset.statut = "refuse";
        } else {
            boutons.remove();
        }
        zone.appendChild(copie);
    }
}
champ("fa-statut").addEventListener("change", chargerAvis);
champ("liste-avis").addEventListener("click", async (e) => {
    const b = e.target.closest("button[data-id]");
    if (!b) return;
    const reponse = await api.put("/avis/" + b.dataset.id, { statut: b.dataset.statut });
    info(reponse, b.dataset.statut === "valide" ? "Avis validé : il apparaît sur la page d'accueil." : "Avis refusé.");
    await chargerAvis();
});

// Horaires
const modeleHoraire = document.getElementById("horaire-template");
async function chargerHoraires() {
    const { ok, data } = await api.get("/horaires");
    if (!ok) return;
    const zone = champ("liste-horaires");
    zone.replaceChildren();
    for (const h of data) {
        const copie = modeleHoraire.content.cloneNode(true);
        const ligne = copie.querySelector(".horaire-ligne");
        ligne.dataset.id = h.id;
        ligne.dataset.jour = h.jour;
        copie.querySelector(".horaire-jour").textContent = h.jour;
        const ouv = copie.querySelector(".horaire-ouv");
        ouv.id = "h-ouv-" + h.id;
        ouv.value = h.ouverture;
        const fer = copie.querySelector(".horaire-fer");
        fer.id = "h-fer-" + h.id;
        fer.value = h.fermeture;
        const ferme = copie.querySelector(".horaire-ferme");
        ferme.id = "h-closed-" + h.id;
        ferme.checked = !!h.ferme;
        zone.appendChild(copie);
    }
}
champ("form-horaires").addEventListener("submit", async (e) => {
    e.preventDefault();
    const horaires = [...document.querySelectorAll("#liste-horaires [data-id]")].map((l) => ({ id: +l.dataset.id, jour: l.dataset.jour, ouverture: champ("h-ouv-" + l.dataset.id).value, fermeture: champ("h-fer-" + l.dataset.id).value, ferme: champ("h-closed-" + l.dataset.id).checked }));
    if (horaires.some((h) => !h.ferme && (!h.ouverture || !h.fermeture || h.ouverture >= h.fermeture))) return afficherMessage(msg, "Vérifiez les horaires : l'ouverture doit être avant la fermeture.");
    info(await api.put("/horaires", { horaires }), "Horaires enregistrés (visibles dans le pied de page).");
});

// Employés
const modeleEmploye = document.getElementById("employe-template");
async function chargerEmployes() {
    const { ok, data } = await api.get("/admin/employes");
    if (!ok) return;
    const zone = champ("liste-employes");
    zone.replaceChildren();
    if (!data.length) {
        const li = document.createElement("li");
        li.className = "list-group-item";
        li.textContent = "Aucun employé.";
        zone.appendChild(li);
        return;
    }
    for (const u of data) {
        const copie = modeleEmploye.content.cloneNode(true);
        copie.querySelector(".employe-email").textContent = (u.prenom ? u.prenom + " " + u.nom + " - " : "") + u.email;
        const badge = copie.querySelector(".employe-badge");
        badge.className = "badge " + (u.actif ? "bg-success" : "bg-secondary");
        badge.textContent = u.actif ? "actif" : "désactivé";
        const btn = copie.querySelector(".employe-btn");
        btn.dataset.id = u.id;
        btn.dataset.actif = u.actif ? "0" : "1";
        btn.textContent = u.actif ? "Désactiver" : "Réactiver";
        zone.appendChild(copie);
    }
}
champ("liste-employes").addEventListener("click", async (e) => {
    const b = e.target.closest("button[data-id]");
    if (!b) return;
    info(await api.put("/admin/employes/" + b.dataset.id, { actif: b.dataset.actif === "1" }), "Compte mis à jour.");
    void chargerEmployes();
});
champ("form-employe").addEventListener("submit", async (e) => {
    e.preventDefault();
    const prenom = champ("emp-prenom");
    const nom = champ("emp-nom");
    const email = champ("emp-email");
    const mdp = champ("emp-mdp");
    if (![valider(prenom, prenom.value.trim().length >= 2, "Le prénom est obligatoire."), valider(nom, nom.value.trim().length >= 2, "Le nom est obligatoire."), valider(email, REGEX_EMAIL.test(email.value), "Email invalide."), valider(mdp, REGEX_MDP.test(mdp.value), MSG_MDP)].every(Boolean)) return;
    const reponse = await api.post("/admin/employes", { prenom: prenom.value.trim(), nom: nom.value.trim(), email: email.value.trim(), password: mdp.value });
    info(reponse, "Compte employé créé : il reçoit un mail, sans le mot de passe.");
    if (reponse.ok) {
        e.target.reset();
        [prenom, nom, email, mdp].forEach((i) => i.classList.remove("is-valid", "is-invalid"));
        void chargerEmployes();
    }
});

// Statiques
function ajouterLigneStats(tbodyId, titre, commandes, ca) {
    const tbody = champ(tbodyId);
    const tr = document.createElement("tr");
    const td1 = document.createElement("td"); td1.textContent = titre;
    const td2 = document.createElement("td"); td2.textContent = String(commandes);
    tr.append(td1, td2);
    if (ca !== undefined) {
        const td3 = document.createElement("td"); td3.textContent = euro(ca);
        tr.appendChild(td3);
    }
    tbody.appendChild(tr);
    return tr;
}
async function chargerStats() {
    let data = [];
    const resStats = await api.get("/admin/stats/menus");
    if (resStats.ok) {
        data = resStats.data;
    } else {
        const resMenus = await api.get("/menus");
        const resCmd = await api.get("/commandes");
        const menusList = resMenus.data || [];
        const commandesList = resCmd.data || [];
        data = menusList.map((m) => ({ menu_id: m.id, titre: m.titre, nombre_commandes: commandesList.filter((c) => c.menu_titre === m.titre && c.statut !== "annulée" && c.statut !== "annulee").length }));
    }
    const tbodyStats = champ("stats-menus");
    tbodyStats.replaceChildren();
    for (const m of data) ajouterLigneStats("stats-menus", m.titre, m.nombre_commandes);
    const selectCA = champ("ca-menu");
    selectCA.replaceChildren();
    const optTousCA = document.createElement("option");
    optTousCA.value = "";
    optTousCA.textContent = "Tous les menus";
    selectCA.appendChild(optTousCA);
    for (const m of data) {
        const o = document.createElement("option");
        o.value = String(m.menu_id);
        o.textContent = m.titre;
        selectCA.appendChild(o);
    }
    void chargerCA();
}
async function chargerCA() {
    const params = new URLSearchParams();
    if (champ("ca-menu").value) params.set("menu", champ("ca-menu").value);
    if (champ("ca-du").value) params.set("du", champ("ca-du").value);
    if (champ("ca-au").value) params.set("au", champ("ca-au").value);
    const resCA = await api.get("/admin/stats/ca?" + params);
    const tbody = champ("stats-ca");
    tbody.replaceChildren();
    if (resCA.ok) {
        for (const d of resCA.data.details) ajouterLigneStats("stats-ca", d.titre, d.commandes, d.ca);
        const tr = document.createElement("tr");
        tr.className = "fw-bold";
        const td1 = document.createElement("td"); td1.colSpan = 2; td1.textContent = "Total";
        const td2 = document.createElement("td"); td2.textContent = euro(resCA.data.total);
        tr.append(td1, td2);
        tbody.appendChild(tr);
        return;
    }
    const resCmd = await api.get("/commandes");
    let commandesList = resCmd.data || [];
    const resMenus = await api.get("/menus");
    const menusList = resMenus.data || [];
    const idMenuChoisi = champ("ca-menu").value;
    const titreMenuChoisi = idMenuChoisi ? menusList.find((m) => String(m.id) === String(idMenuChoisi))?.titre : "";
    const dateDu = champ("ca-du").value;
    const dateAu = champ("ca-au").value;
    commandesList = commandesList.filter((c) => {
        if (titreMenuChoisi && c.menu_titre !== titreMenuChoisi) return false;
        if (c.statut === "annulée" || c.statut === "annulee") return false;
        const dateC = String(c.date_commande || "").slice(0, 10);
        if (dateDu && dateC && dateC < dateDu) return false;
        if (dateAu && dateC && dateC > dateAu) return false;
        return true;
    });
    const parMenu = {};
    commandesList.forEach((c) => {
        const titre = c.menu_titre || "Menu";
        if (!parMenu[titre]) parMenu[titre] = { titre, commandes: 0, ca: 0 };
        parMenu[titre].commandes += 1;
        parMenu[titre].ca += +c.total || 0;
    });
    const totalGeneral = Object.values(parMenu).reduce((somme, d) => somme + d.ca, 0);
    if (!Object.values(parMenu).length) {
        const tr = document.createElement("tr");
        const td = document.createElement("td");
        td.colSpan = 3;
        td.textContent = "Aucune commande pour ces filtres";
        tr.appendChild(td);
        tbody.appendChild(tr);
    } else {
        for (const d of Object.values(parMenu)) ajouterLigneStats("stats-ca", d.titre, d.commandes, d.ca);
    }
    const trTotal = document.createElement("tr");
    trTotal.className = "fw-bold";
    const td1 = document.createElement("td"); td1.colSpan = 2; td1.textContent = "Total";
    const td2 = document.createElement("td"); td2.textContent = euro(totalGeneral);
    trTotal.append(td1, td2);
    tbody.appendChild(trTotal);
}
champ("form-ca").addEventListener("submit", (e) => { e.preventDefault(); void chargerCA(); });

// Demarrage
await chargerCommandes();
await chargerAvis();
await chargerHoraires();
if (estAdmin) {
    await chargerEmployes();
    champ("btn-tab-stats").addEventListener("shown.bs.tab", chargerStats);
}