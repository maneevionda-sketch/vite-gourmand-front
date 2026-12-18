import { api } from "/assets/js/api.js";
import { imageUrl } from "/assets/js/script.js";

//Affiche toutes les photos des menus, et quand on clique sur une photo, ça ouvre le menu
const zone = document.getElementById("galerie");
const modele = document.getElementById("galerie-item-template");
const { ok, data } = await api.get("/menus");

if (ok) {
    zone.replaceChildren();
    const vues = new Set();
    for (const m of data) {
        for (const img of m.images) {
            if (vues.has(img)) continue;
            vues.add(img);
            const copie = modele.content.cloneNode(true);
            const lien = copie.querySelector(".galerie-lien");
            lien.href = "/menu-detail?id=" + encodeURIComponent(m.id);
            const photo = copie.querySelector(".galerie-photo");
            photo.src = imageUrl(img);
            photo.alt = m.titre;
            copie.querySelector(".galerie-titre").textContent = m.titre;
            zone.appendChild(copie);
        }
    }
}