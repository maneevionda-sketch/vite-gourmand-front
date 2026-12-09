import { api } from "/assets/js/api.js";
import { etoiles } from "/assets/js/script.js";

// Avis validés par l'équipe
const zone = document.getElementById("avis-list");
const modele = document.getElementById("avis-card-template");
const { ok, data } = await api.get("/avis?statut=valide");

if (ok && data.length > 0) {
    zone.className = "row row-cols-1 row-cols-md-2 g-4 text-start";
    zone.replaceChildren();
    for (const a of data) {
        const copie = modele.content.cloneNode(true);
        copie.querySelector(".avis-etoiles").textContent = etoiles(a.note);
        copie.querySelector(".avis-commentaire").textContent = a.commentaire;
        copie.querySelector(".avis-auteur").textContent = a.auteur;
        zone.appendChild(copie);
    }
}

