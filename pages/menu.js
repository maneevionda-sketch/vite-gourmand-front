import { api } from "/assets/js/api.js";
import { euro, imageUrl, THEMES, REGIMES } from "/assets/js/script.js";

const form = document.getElementById("form-filtres");
const liste = document.getElementById("menus-list");
const compteur = document.getElementById("menus-compteur");
const modele = document.getElementById("menu-card-template");

// Remplit une liste déroulante, sans HTML en texte
function remplirSelect(select, valeurs) {
  select.replaceChildren();
  const tout = document.createElement("option");
  tout.value = "";
  tout.textContent = "Tous";
  select.appendChild(tout);
  for (const v of valeurs) {
    const opt = document.createElement("option");
    opt.value = v;
    opt.textContent = v;
    select.appendChild(opt);
  }
}
remplirSelect(document.getElementById("f-theme"), THEMES);
remplirSelect(document.getElementById("f-regime"), REGIMES);

// Une carte de menu
function creerCarte(m) {
  const copie = modele.content.cloneNode(true);
  const carte = copie.querySelector(".menu-card");
  const photo = copie.querySelector(".menu-photo");
  photo.src = imageUrl(m.images[0] ?? "");
  photo.alt = m.titre;
  copie.querySelector(".menu-titre").textContent = m.titre;
  copie.querySelector(".menu-theme").textContent = m.theme;
  copie.querySelector(".menu-regime").textContent = m.regime;
  if (m.quantite_restante <= 0) {
    copie.querySelector(".menu-epuise").hidden = false;
  }
  copie.querySelector(".menu-description").textContent = m.description;
  copie.querySelector(".menu-personnes").textContent = `${m.nombre_personne_minimum} personnes`;
  copie.querySelector(".menu-prix").textContent = euro(m.prix);
  const lien = `/menu-detail?id=${encodeURIComponent(m.id)}`;
  copie.querySelector(".menu-lien").href = lien;

  // Toute la carte est cliquable, photo + texte + bouton
  carte.style.cursor = "pointer";
  carte.addEventListener("click", () => {
    if (typeof window.aller === "function") window.aller(lien);
    else window.location.href = lien;
  });
  return copie;
}

// Recharge les menus avec les filtres, sans recharger la page
async function chargerMenus() {
  const params = new URLSearchParams();
  for (const [cle, valeur] of new FormData(form)) {
    if (valeur !== "") params.append(cle, valeur);
  }
  const { ok, data } = await api.get("/menus?" + params);
  if (!ok) {
    compteur.textContent = "Impossible de charger les menus.";
    return;
  }
  if (data.length === 0) {
    compteur.textContent = "Aucun menu ne correspond à votre recherche.";
  } else {
    const suffixe = data.length > 1 ? "s" : "";
    compteur.textContent = `${data.length} menu${suffixe} trouvé${suffixe}.`;
  }
  liste.replaceChildren();
  for (const m of data) {
    liste.appendChild(creerCarte(m));
  }
}

let minuteur;
form.addEventListener("input", () => {
  clearTimeout(minuteur);
  minuteur = setTimeout(chargerMenus, 250);
});
form.addEventListener("change", chargerMenus);
form.addEventListener("reset", () => setTimeout(chargerMenus));
form.addEventListener("submit", (e) => e.preventDefault());

await chargerMenus();