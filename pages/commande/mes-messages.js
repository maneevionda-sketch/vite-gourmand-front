import { getUser, getRole, getToken } from "/assets/js/auth.js";
import { API_URL } from "/assets/js/api.js";
import { lireMessages, ecrireMessages, majBadgeMessages } from "/assets/js/messages.js";

const liste = document.getElementById("liste");
const msg = document.getElementById("msg");
const template = document.getElementById("message-card-template");

const monEmail = getUser()?.email?.toLowerCase();
const roleNettoye = (getRole() || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const estPersonnel = ["employe", "employee", "admin", "administrateur", "gerant", "gerante"].includes(roleNettoye);

if (estPersonnel) {
    const titre = document.querySelector(".hero-scene h1");
    if (titre) titre.textContent = "Messages reçus";
}

async function afficher() {
    liste.replaceChildren();
    msg.textContent = "";

    let visibles = [];

    if (estPersonnel) {
        // Camille voit les messages REÇUS en base
        const reponse = await fetch(API_URL + '/api/contact', {
            headers: { 'Authorization': 'Bearer ' + getToken() }
        });
        if (!reponse.ok) {
            msg.textContent = "Accès réservé au gérant et aux employés.";
            return;
        }
        const data = await reponse.json();
        ecrireMessages(lireMessages().map((m) => ({ ...m, lu: true })));
        visibles = (data.messages || []).map(m => ({ ...m, date: m.date_message, sens: "Reçu" }));
    } else {
        // Cliente voit les messages qu'ELLE a envoyés, gardés en localStorage
        visibles = lireMessages().filter((m) => m.auteur && m.auteur === monEmail)
            .map(m => ({ ...m, sens: "Envoyé par vous" }));
    }

    if (visibles.length === 0) {
        msg.textContent = estPersonnel ? "Aucun message reçu pour le moment." : "Vous n'avez aucun message pour le moment.";
        majBadgeMessages();
        return;
    }

    // Plus récents en haut, comme une boîte mail
    [...visibles].sort((a, b) => new Date(b.date) - new Date(a.date)).forEach((m) => {
        const carte = template.content.cloneNode(true);
        carte.querySelector(".message-titre").textContent = m.titre;
        carte.querySelector(".message-email").textContent = estPersonnel ? `De : ${m.email}` : m.email;
        carte.querySelector(".message-description").textContent = m.description;
        carte.querySelector(".message-date").textContent = m.date;
        const recent = (Date.now() - new Date(m.date).getTime()) < 48 * 60 * 60 * 1000;
        carte.querySelector(".message-sens").textContent = estPersonnel && recent ? "Nouveau" : m.sens;
        carte.querySelector(".message-sens").className = estPersonnel && recent ? "badge bg-warning text-dark message-sens" : m.sens === "Reçu" ? "badge bg-success message-sens" : "badge bg-primary message-sens";

        if (estPersonnel) {
            carte.querySelector(".message-btn-repondre").href =
                `mailto:${m.email}?subject=${encodeURIComponent("Re: " + m.titre)}`;
        } else {
            carte.querySelector(".message-btn-repondre").remove();
        }
        carte.querySelector(".message-btn-supprimer")?.remove();
        liste.appendChild(carte);
    });

    majBadgeMessages();
}

afficher();