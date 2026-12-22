// Code partagé  constantes, formatage, validation, prix, partials, cookies
export const THEMES = ["Noël", "Pâques", "classique", "évènement"];
export const REGIMES = ["classique", "végétarien", "vegan"];
export const TYPES_PLAT = ["entrée", "plat", "dessert"];
export const STATUTS = ["en attente", "accepté", "en préparation", "en cours de livraison", "livré", "en attente du retour de matériel", "terminée", "annulée"];

// Échappe le HTML pour éviter le XSS
export const esc = (t) => String(t ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

// Formatage
export const euro = (n) => new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" }).format(n);
export const dateFR = (iso) => new Date(iso).toLocaleDateString("fr-FR");
export const dateHeureFR = (iso) => new Date(iso).toLocaleString("fr-FR", { dateStyle: "short", timeStyle: "short" });
export const dateISO = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export const getParam = (nom) => new URLSearchParams(window.location.search).get(nom);
const API_BASE = location.hostname === 'localhost' || location.hostname === '127.0.0.1' ? 'http://localhost:8000' : 'https://vite-gourmand-back-production.up.railway.app';
export const imageUrl = (nom) => nom ? API_BASE + '/image.php?fichier=' + encodeURIComponent(nom) : '';
export const etoiles = (n) => "★".repeat(n) + "☆".repeat(5 - n);

// Règles de validation
export const REGEX_MDP = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{10,}$/;
export const REGEX_EMAIL = /^[^\s@]+@[^.\s@]+(?:\.[^.\s@]+)+$/;
export const REGEX_GSM = /^(?:\+33|0)[1-9](?:[ .-]?\d{2}){4}$/;
export const REGEX_CP = /^\d{5}$/;
export const MSG_MDP = "10 caractères minimum avec une majuscule, une minuscule, un chiffre et un caractère spécial.";

// Met l'input en vert / rouge + message sous le champ
export function valider(input, ok, message = "") {
    input.classList.toggle("is-valid", ok);
    input.classList.toggle("is-invalid", !ok);

    let aide = document.getElementById(input.id + "-erreur");
    if (!aide) {
        aide = document.createElement("div");
        aide.id = input.id + "-erreur";
        aide.className = "invalid-feedback";
        input.after(aide);
        input.setAttribute("aria-describedby", aide.id);
    }
    aide.textContent = ok ? "" : message;
    input.setAttribute("aria-invalid", String(!ok));
    return ok;
}

// Message d'alerte dans un conteneur (succès ou erreur)
export function afficherMessage(conteneur, texte, type = "danger") {
    const alerte = document.createElement("div");
    alerte.className = "alert alert-" + type;
    alerte.setAttribute("role", "alert");
    alerte.textContent = texte;
    conteneur.replaceChildren(alerte);
        alerte.scrollIntoView({ behavior: "smooth", block: "center" });
}

// Prix d'une commande (le back refait le même calcul)
const sansAccent = (t) => String(t).normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim().toLowerCase();
export const estBordeaux = (ville) => sansAccent(ville) === "bordeaux";
export function calculerPrix(menu, nb, ville, km = 0) {
    const nbPersonnes = Math.max(1, Math.floor(Number(nb) || 1));
    const prixBase = Number(menu?.prix) || 0;
    const minimum = Number(menu?.nombre_personne_minimum) || 1;
    const prixMenu = (prixBase / minimum) * nbPersonnes;
    const reduction = nbPersonnes >= minimum + 5 ? prixMenu * 0.1 : 0;
    const livraison = estBordeaux(ville) ? 0 : 5 + 0.59 * (Number(km) || 0);
    const arrondi = (n) => Math.round(n * 100) / 100;
    return { prix_menu: arrondi(prixMenu), reduction: arrondi(reduction), prix_livraison: arrondi(livraison), total: arrondi(prixMenu - reduction + livraison) };
}

// Statut suivant d'une commande (null = plus rien à faire)
export function statutSuivant(commande) {
    const suite = { "en attente": "accepté", "accepté": "en préparation", "en préparation": "en cours de livraison", "en cours de livraison": "livré", "livré": commande.pret_materiel ? "en attente du retour de matériel" : "terminée", "en attente du retour de matériel": "terminée" };
    return suite[commande.statut] ?? null;
}

// Partials (header / footer) 
export async function chargerPartials() {
    const partials = await Promise.all(
        [["header", "/pages/partials/header.html"], ["footer", "/pages/partials/footer.html"]].map(async ([id, chemin]) => {
            try {
                const reponse = await fetch(chemin);
                if (!reponse.ok) return [id, ""];
                return [id, await reponse.text()];
            } catch {
                return [id, ""];
            }
        }),
    );
    partials.forEach(([id, html]) => {
        const conteneur = document.getElementById(id);
        if (conteneur) conteneur.innerHTML = html;
    });
}

// Cookies (RGPD) + image de secours si une photo manque
const PLACEHOLDER = "data:image/svg+xml;utf8,[STRIPPED]";

export function init() {
    const modaleCookie = document.getElementById("modal-cookie");
    if (modaleCookie && !localStorage.getItem("cookies")) {
        const modale = new bootstrap.Modal(modaleCookie);
        modale.show();
        [["accepter", "accepte"], ["refuser", "refuse"]].forEach(([bouton, valeur]) => {
            const btn = document.getElementById(`btn-${bouton}-cookie`);
            if (btn) {
                btn.addEventListener("click", () => {
                    localStorage.setItem("cookies", valeur);
                    modale.hide();
                }, { once: true });
            }
        });
    }
    document.addEventListener("error", (e) => {
        if (e.target.tagName === "IMG" && e.target.src !== PLACEHOLDER) e.target.src = PLACEHOLDER;
    }, true);
}

// Distance de livraison estimée à partir du code postal (Bordeaux = 0)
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

export function calculerKmCp(cp, ville) {
    if (estBordeaux(ville)) return 0;
    return DISTANCES_CP[String(cp).trim()] ?? DISTANCES_CP["default"];
}