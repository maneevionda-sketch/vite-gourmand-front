// Gestion des menus et des plats - page admin
// 1) menus + photos, 2) plats, 3) envoi des photos vers upload.php
import { api } from "/assets/js/api.js";
import { esc, euro, valider, afficherMessage, THEMES, REGIMES, TYPES_PLAT } from "/assets/js/script.js";
import { getToken } from "/assets//js/auth.js";

const champ = (id) => document.getElementById(id);
const msg = champ("gestion-message");


// Affiche le message en haut et remonte jusqu'à lui
const info = (reponse, succes) => {

  afficherMessage(msg, reponse.ok ? succes : (reponse.data.message ?? "Une erreur est survenue."), reponse.ok ? "success" : "danger");
  msg.scrollIntoView({ behavior: "smooth", block: "center" });
};

// Transforme une liste en <option>
const liste = (valeurs) => valeurs.map((v) => `<option value="${esc(v)}">${esc(v)}</option>`).join("");

champ("m-theme").innerHTML = liste(THEMES);
champ("m-regime").innerHTML = liste(REGIMES);
champ("p-type").innerHTML = liste(TYPES_PLAT);

let menus = [];
let plats = [];
let imagesExistantes = [];
let envoisEnCours = 0; // Pour ne pas enregistrer le menu tant qu'une photo part

const reponseAllergenes = await api.get("/allergenes");
const ALLERGENES = reponseAllergenes.ok ? reponseAllergenes.data : [];
champ("p-allergenes").innerHTML = ALLERGENES.map(
  (a, i) =>
    `<div class="col"><div class="form-check"><input type="checkbox" class="form-check-input" id="p-all-${i}" value="${esc(a)}" /><label for="p-all-${i}" class="form-check-label">${esc(a)}</label></div></div>`,
).join("");

// Photos 
function afficherPhotosExistantes() {
  const zone = champ("m-photos-actuelles");
  if (!zone) return;
  if (!imagesExistantes || imagesExistantes.length === 0) {
    zone.innerHTML = "<small>Aucune photo pour le moment.</small>";
    return;
  }
  zone.innerHTML = imagesExistantes.map((nom, index) => `
<div>
<img src="/assets/images/${nom}" width="120">
<br>
<small>${index === 0 ? "Couverture" : "Photo " + (index + 1)}<br>${esc(nom)}</small>
<br>
<button type="button" onclick="supprimerPhotoMenu(${index})">Supprimer</button>
</div>
`).join("");
}

function supprimerPhotoMenu(index) {
  imagesExistantes.splice(index, 1);
  champ("m-images-info").textContent = imagesExistantes.length ? "Images : " + imagesExistantes.join(", ") + " (pense a cliquer sur Enregistrer le menu)" : "Choisis une photo, elle sera envoyee dans assets/images toute seule.";
  afficherPhotosExistantes();
}
// Pour que le onclick dans le HTML trouve la fonction
window.supprimerPhotoMenu = supprimerPhotoMenu;


// Menus 
async function chargerMenus() {
  const { ok, data } = await api.get("/menus");
  if (!ok) return;
  menus = data;
  champ("table-menus").innerHTML = menus
    .map(
      (m) => `<tr><td>${esc(m.titre)}</td><td>${esc(m.theme)}</td><td>${esc(m.regime)}</td><td>${esc(m.nombre_personne_minimum)}</td><td>${euro(m.prix)}</td><td>${esc(m.quantite_restante)}</td>
<td><button class="btn btn-sm btn-secondary" data-action="modifier" data-id="${m.id}">Modifier</button> <button class="btn btn-sm btn-danger" data-action="supprimer" data-id="${m.id}">Supprimer</button></td></tr>`,
    )
    .join("");
}

// Cases à cocher des plats, cochés = id à cocher
function afficherChoixPlats(cochés = []) {
  champ("m-plats").innerHTML = plats
    .map(
      (p) =>
        `<div class="col"><div class="form-check"><input type="checkbox" class="form-check-input" id="m-plat-${p.id}" value="${p.id}" ${cochés.includes(p.id) ? "checked" : ""} /><label for="m-plat-${p.id}" class="form-check-label">${esc(p.nom)}</label></div></div>`,
    )
    .join("");
}

function reinitMenu() {
  champ("form-menu").reset();
  champ("m-id").value = "";
  champ("titre-form-menu").textContent = "Ajouter un menu";
  champ("btn-menu-annuler").classList.add("d-none");
  document.querySelectorAll("#form-menu .is-valid, #form-menu .is-invalid").forEach((i) => i.classList.remove("is-valid", "is-invalid"));

  imagesExistantes = [];
  champ("m-images-info").textContent = "Choisis une photo, elle sera envoyée dans assets/images toute seule.";
  afficherPhotosExistantes();
  afficherChoixPlats();
}

champ("table-menus").addEventListener("click", async (e) => {
  const b = e.target.closest("button[data-action]");
  if (!b) return;
  const m = menus.find((x) => x.id === +b.dataset.id);
  if (b.dataset.action === "supprimer") {
    if (!window.confirm(`Supprimer le menu « ${m.titre} » ?`)) return;
    info(await api.del("/menus/" + m.id), "Menu supprimé.");
    await chargerMenus();
  } else {

    champ("m-id").value = m.id;
    champ("m-titre").value = m.titre;
    champ("m-prix").value = m.prix;
    champ("m-desc").value = m.description;
    champ("m-theme").value = m.theme;
    champ("m-regime").value = m.regime;
    champ("m-min").value = m.nombre_personne_minimum;
    champ("m-stock").value = m.quantite_restante;
    champ("m-delai").value = m.delai_jours;
    champ("m-cond").value = m.conditions;
    imagesExistantes = [...(m.images || [])];
    champ("m-images-file").value = "";
    champ("m-images-info").textContent = imagesExistantes.length ? "Images actuelles : " + imagesExistantes.join(", ") : "Choisis une photo, elle sera envoyée dans assets/images toute seule.";
    afficherPhotosExistantes();
    afficherChoixPlats(m.plat_ids);
    champ("titre-form-menu").textContent = "Modifier le menu";
    champ("btn-menu-annuler").classList.remove("d-none");
    champ("form-menu").scrollIntoView({ behavior: "smooth" });
  }
});


champ("btn-menu-annuler").addEventListener("click", reinitMenu);
champ("form-menu").addEventListener("submit", async (e) => {
  e.preventDefault();
  if (envoisEnCours > 0) {
    afficherMessage(msg, "Une photo est encore en cours d'envoi, réessaie dans un instant.", "danger");
    msg.scrollIntoView({ behavior: "smooth", block: "center" });
    return;
  }

  const images = imagesExistantes;
  const imagesOk = images.every((n) => /^[\w .-]+\.(jpg|jpeg|png|webp)$/i.test(n));
  const verifs = [
    valider(champ("m-titre"), champ("m-titre").value.trim() !== "", "Le titre est obligatoire."),
    valider(champ("m-desc"), champ("m-desc").value.trim() !== "", "La description est obligatoire."),
    valider(champ("m-prix"), +champ("m-prix").value > 0, "Le prix doit être supérieur à 0."),
    valider(champ("m-min"), +champ("m-min").value >= 1, "Au moins 1 personne."),
    valider(champ("m-stock"), champ("m-stock").value !== "" && +champ("m-stock").value >= 0, "Stock invalide."),
    valider(champ("m-delai"), champ("m-delai").value !== "" && +champ("m-delai").value >= 0, "Délai invalide."),
    valider(champ("m-cond"), champ("m-cond").value.trim() !== "", "Les conditions sont obligatoires."),
    valider(champ("m-images-file"), imagesOk, "Noms de fichiers images invalides (jpg, png ou webp)."),
  ];
  if (!verifs.every(Boolean)) return;
  const corps = {
    titre: champ("m-titre").value.trim(),
    description: champ("m-desc").value.trim(),
    theme: champ("m-theme").value,
    regime: champ("m-regime").value,
    nombre_personne_minimum: +champ("m-min").value,
    prix: +champ("m-prix").value,
    quantite_restante: +champ("m-stock").value,
    delai_jours: +champ("m-delai").value,
    conditions: champ("m-cond").value.trim(),
    images,

    plat_ids: [...document.querySelectorAll("#m-plats input:checked")].map((i) => +i.value),
  };
  // s'il y a un id caché, c'est une modification (PUT), sinon un nouveau menu (POST)
  const id = champ("m-id").value;
  const reponse = id ? await api.put("/menus/" + id, corps) : await api.post("/menus", corps);
  const photosEnregistrees = reponse.ok ? reponse.data.images || [] : [];
  const texteSucces = (id ? "Menu modifié." : "Menu ajouté.") + (photosEnregistrees.length ? " Photos enregistrées : " + photosEnregistrees.join(", ") + "." : " Aucune photo.");
  info(reponse, texteSucces);
  if (reponse.ok) {
    reinitMenu();
    await chargerMenus();
  }
});

//Plats
async function chargerPlats() {
  const { ok, data } = await api.get("/plats");
  if (!ok) return;
  plats = data;
  champ("table-plats").innerHTML = plats
    .map(
      (p) => `<tr><td><strong>${esc(p.nom)}</strong><br /><span class="small">${esc(p.description)}</span></td><td>${esc(p.type)}</td>
<td>${p.allergenes.length ? p.allergenes.map((a) => `<span class="badge bg-warning text-dark">${esc(a)}</span>`).join(" ") : "-"}</td>
<td><button class="btn btn-sm btn-secondary" data-action="modifier" data-id="${p.id}">Modifier</button> <button class="btn btn-sm btn-danger" data-action="supprimer" data-id="${p.id}">Supprimer</button></td></tr>`,
    )
    .join("");
  afficherChoixPlats([...document.querySelectorAll("#m-plats input:checked")].map((i) => +i.value));
}

function reinitPlat() {
  champ("form-plat").reset();
  champ("p-id").value = "";
  champ("titre-form-plat").textContent = "Ajouter un plat";
  champ("btn-plat-annuler").classList.add("d-none");
  champ("p-nom").classList.remove("is-valid", "is-invalid");
}

champ("table-plats").addEventListener("click", async (e) => {
  const b = e.target.closest("button[data-action]");
  if (!b) return;
  const p = plats.find((x) => x.id === +b.dataset.id);
  if (b.dataset.action === "supprimer") {
    if (!window.confirm(`Supprimer le plat « ${p.nom} » ? Il sera retiré de tous les menus.`)) return;
    info(await api.del("/plats/" + p.id), "Plat supprimé.");
    await chargerPlats();
    await chargerMenus();
  } else {

    champ("p-id").value = p.id;
    champ("p-nom").value = p.nom;
    champ("p-type").value = p.type;
    champ("p-desc").value = p.description;
    ALLERGENES.forEach((a, i) => (champ("p-all-" + i).checked = p.allergenes.includes(a)));
    champ("titre-form-plat").textContent = "Modifier le plat";
    champ("btn-plat-annuler").classList.remove("d-none");
    champ("form-plat").scrollIntoView({ behavior: "smooth" });
  }
});

champ("btn-plat-annuler").addEventListener("click", reinitPlat);
// clic sur "Enregistrer le plat"
champ("form-plat").addEventListener("submit", async (e) => {
  e.preventDefault();

  if (!valider(champ("p-nom"), champ("p-nom").value.trim() !== "", "Le nom du plat est obligatoire.")) return;
  const corps = {
    nom: champ("p-nom").value.trim(),
    type: champ("p-type").value,
    description: champ("p-desc").value.trim(),

    allergenes: [...document.querySelectorAll("#p-allergenes input:checked")].map((i) => i.value),
  };
  // id caché = modification (PUT), sinon nouveau plat (POST)
  const id = champ("p-id").value;
  const reponse = id ? await api.put("/plats/" + id, corps) : await api.post("/plats", corps);
  info(reponse, id ? "Plat modifié." : "Plat ajouté.");
  if (reponse.ok) {
    reinitPlat();
    await chargerPlats();
  }
});

// Demarrage
await chargerPlats();
await chargerMenus();

// Upload photo , dès que tu choisis un fichier, il part vers upload.php
const inputPhoto = document.getElementById("m-images-file");
if (inputPhoto) {
  inputPhoto.addEventListener("change", async () => {
    const infoImages = document.getElementById("m-images-info");
    const fichiers = [...inputPhoto.files];
    envoisEnCours++;
    for (const file of fichiers) {
      const data = new FormData();
      data.append("photo", file);
      try {
        // on envoie le token comme partout ailleurs, sinon le back dit 401
        const token = getToken();
        const res = await fetch("http://localhost:8000/upload.php", {
          method: "POST",
          body: data,
          headers: token ? { Authorization: "Bearer " + token } : {},
        });
        const json = await res.json();
        if (json.ok) {
          if (!imagesExistantes.includes(json.file)) imagesExistantes.push(json.file);
          if (infoImages) infoImages.textContent = "Images : " + imagesExistantes.join(", ") + " (pense à cliquer sur « Enregistrer le menu »)";
        } else {
          if (infoImages) infoImages.textContent = "Erreur : " + json.error;
        }
      } catch (e) {
        console.error("Upload :", e );
        if (infoImages) infoImages.textContent = "Serveur back injoignable. Vérifie que php -S tourne.";
      }
    }
    envoisEnCours--;
    inputPhoto.value = "";
    afficherPhotosExistantes();
  });
}

// Si on arrive avec ?edit=5, on ouvre direct le menu 5 en modification
const idAModifier = new URLSearchParams(window.location.search).get("edit");
if (idAModifier) {
  const btnModifier = document.querySelector(`[data-action="modifier"][data-id="${idAModifier}"]`);
  if (btnModifier) btnModifier.click();
}