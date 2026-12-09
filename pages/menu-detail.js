import { api } from "/assets/js/api.js";
import { euro, getParam, TYPES_PLAT } from "/assets/js/script.js";

const zone = document.getElementById("detail");
const carouselItemModele = document.getElementById("carousel-item-template");
const groupeModele = document.getElementById("plat-groupe-template");
const platModele = document.getElementById("plat-item-template");
const conditionsModele = document.getElementById("conditions-template");

function lireUtilisateur() {
  try { return JSON.parse(localStorage.getItem("vg_user") || "{}"); }
  catch (e) { return {}; }
}
const u = lireUtilisateur();
const email = String(u.email || "").toLowerCase();
const isAdmin = email === "admin@vite-gourmand.fr" || u.id === 1;
const isEmploye = email === "employe@vite-gourmand.fr";
const isStaff = isAdmin || isEmploye;

const { ok, data: m } = await api.get("/menus/" + encodeURIComponent(getParam("id") ?? ""));

if (!ok) {
  const alerte = document.createElement("div");
  alerte.className = "alert alert-danger";
  alerte.setAttribute("role", "alert");
  alerte.textContent = "Ce menu est introuvable.";
  zone.replaceChildren(alerte);
} else {
  const images = m.images && m.images.length ? m.images : [];
  const epuise = m.quantite_restante <= 0;

  // Ligne photo + infos
  const ligne = document.createElement("div");
  ligne.className = "row g-4";

  const colPhoto = document.createElement("div");
  colPhoto.className = "col-lg-7";
  const carousel = document.createElement("div");
  carousel.id = "carousel-menu";
  carousel.className = "carousel mb-4";
  carousel.setAttribute("aria-label", "Photos du menu " + m.titre);
  const inner = document.createElement("div");
  inner.className = "carousel-inner rounded";
  images.forEach((img, i) => {
    const copie = carouselItemModele.content.cloneNode(true);
    const item = copie.querySelector(".carousel-item");
    if (i === 0) item.classList.add("active");
    const photo = copie.querySelector("img");
    photo.src = "/assets/images/" + img;
    photo.alt = m.titre + " - photo " + (i + 1);
    inner.appendChild(copie);
  });
  carousel.appendChild(inner);
  if (images.length > 1) {
    const prev = document.createElement("button");
    prev.className = "carousel-control-prev";
    prev.type = "button";
    prev.setAttribute("data-bs-target", "#carousel-menu");
    prev.setAttribute("data-bs-slide", "prev");
    prev.innerHTML = '<span class="carousel-control-prev-icon" aria-hidden="true"></span><span class="visually-hidden">Photo précédente</span>';
    const next = document.createElement("button");
    next.className = "carousel-control-next";
    next.type = "button";
    next.setAttribute("data-bs-target", "#carousel-menu");
    next.setAttribute("data-bs-slide", "next");
    next.innerHTML = '<span class="carousel-control-next-icon" aria-hidden="true"></span><span class="visually-hidden">Photo suivante</span>';
    carousel.appendChild(prev);
    carousel.appendChild(next);
  }
  colPhoto.appendChild(carousel);
  ligne.appendChild(colPhoto);

  const colInfo = document.createElement("div");
  colInfo.className = "col-lg-5";
  const titre = document.createElement("h2");
  titre.textContent = m.titre;
  colInfo.appendChild(titre);
  const badges = document.createElement("p");
  const b1 = document.createElement("span");
  b1.className = "badge text-bg-secondary";
  b1.textContent = m.theme;
  const b2 = document.createElement("span");
  b2.className = "badge bg-dark";
  b2.textContent = m.regime;
  badges.append(b1, " ", b2);
  colInfo.appendChild(badges);
  const pDescription = document.createElement("p");
  pDescription.textContent = m.description;
  colInfo.appendChild(pDescription);
  const pPers = document.createElement("p");
  const strongPers = document.createElement("strong");
  strongPers.textContent = m.nombre_personne_minimum;
  pPers.append(strongPers, " personnes minimum");
  colInfo.appendChild(pPers);
  const pPrix = document.createElement("p");
  pPrix.append("Pour ", strongPers.cloneNode(true), " personnes minimum : ");
  const spanPrix = document.createElement("span");
  spanPrix.className = "prix fw-bold fs-4";
  spanPrix.textContent = euro(m.prix);
  pPrix.appendChild(spanPrix);
  colInfo.appendChild(pPrix);
  const pStock = document.createElement("p");
  if (epuise) {
    const b = document.createElement("span");
    b.className = "badge bg-danger";
    b.textContent = "Épuisé";
    pStock.appendChild(b);
  } else {
    pStock.append("Il reste ", Object.assign(document.createElement("strong"), { textContent: m.quantite_restante }), " commande(s) " + (m.quantite_restante > 1 ? "possibles" : "possible"));
  }
  colInfo.appendChild(pStock);
  if (!isStaff && !epuise) {
    const pCmd = document.createElement("p");
    const lienCmd = document.createElement("a");
    lienCmd.href = "/commander?menu=" + m.id;
    lienCmd.className = "btn btn-primary btn-lg";
    lienCmd.textContent = "Commander ce menu";
    pCmd.appendChild(lienCmd);
    colInfo.appendChild(pCmd);
  }
  ligne.appendChild(colInfo);
  zone.replaceChildren(ligne);

  // Conditions : le HTML est dans le template conditions-template, le JS remplit seulement les textes
  if (conditionsModele) {
    const copieCond = conditionsModele.content.cloneNode(true);
    copieCond.querySelector(".conditions-texte").textContent = m.conditions;
    copieCond.querySelector(".conditions-delai").textContent = m.delai_jours;
    copieCond.querySelector(".conditions-jours").textContent = m.delai_jours > 1 ? "jours" : "jour";
    zone.appendChild(copieCond);
  } else {
    console.error('Template "conditions-template" introuvable : ajoute-le dans le HTML de la page détail menu.');
  }

  // Composition
  const compTitreWrap = document.createElement("div");
  compTitreWrap.className = "mt-4 mb-3";
  const compTitre = document.createElement("h2");
  compTitre.textContent = "Composition du menu";
  compTitreWrap.appendChild(compTitre);
  zone.appendChild(compTitreWrap);
  const platsWrap = document.createElement("div");
  platsWrap.className = "row row-cols-1 row-cols-md-3 g-4";
  for (const type of TYPES_PLAT) {
    const listePlats = m.plats.filter((p) => p.type === type);
    if (!listePlats.length) continue;
    const copieGroupe = groupeModele.content.cloneNode(true);
    copieGroupe.querySelector(".plat-type").textContent = type;
    const ul = copieGroupe.querySelector(".plat-liste");
    for (const p of listePlats) {
      const copiePlat = platModele.content.cloneNode(true);
      copiePlat.querySelector(".plat-nom").textContent = p.nom;
      copiePlat.querySelector(".plat-description").textContent = p.description;
      const allerg = copiePlat.querySelector(".plat-allergenes");
      if (p.allergenes.length) {
        allerg.append("Allergènes : ");
        p.allergenes.forEach((a, i) => {
          if (i > 0) allerg.append(" ");
          const badge = document.createElement("span");
          badge.className = "badge bg-warning text-dark";
          badge.textContent = a;
          allerg.appendChild(badge);
        });
      } else {
        allerg.textContent = "Aucun allergène déclaré";
      }
      ul.appendChild(copiePlat);
    }
    platsWrap.appendChild(copieGroupe);
  }
  zone.appendChild(platsWrap);

  // Bouton Modifier : visible seulement pour l'admin
  const btnModifier = document.getElementById("btn-modifier-detail");
  if (btnModifier && isAdmin) {
    btnModifier.classList.remove("d-none");
    btnModifier.href = "/admin-menus?edit=" + m.id;
  }
}