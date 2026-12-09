import Route from "./Route.js";
import { allRoutes, websiteName } from "./allRoutes.js";
import { getRole, logout, showAndHideElementsForRoles } from "../assets/js/auth.js";
import { api } from "../assets/js/api.js";
import { chargerPartials, init } from "../assets/js/script.js";
import { majBadgeMessages } from "/assets/js/messages.js";

const routes = { "/": "home.js", "/contact": "contact.js", "/signin": "signin.js", "/forgot-password": "forgot-password.js", };

const route404 = new Route("404", "Page introuvable", "/pages/404.html", []);

const getRouteByUrl = (url) => allRoutes.find((r) => r.url === url) ?? route404;

// Horaires du pied de page (venant de la base)
const afficherHoraires = async () => {
    const liste = document.getElementById("footer-horaires");
    if (!liste) return;
    const { ok, data } = await api.get("/horaires");
    if (!ok) return;
    liste.replaceChildren();
    for (const h of data) {
        const li = document.createElement("li");
        li.textContent = h.jour + " : " + (h.ferme ? "Fermé" : h.ouverture + " - " + h.fermeture);
        liste.appendChild(li);
    }
};

// Lien actif dans le menu
const marquerLienActif = () => {
    document.querySelectorAll("#header a.nav-link").forEach((a) => {
        const actif = a.pathname === window.location.pathname;
        a.classList.toggle("active", actif);
        if (actif) a.setAttribute("aria-current", "page");
        else a.removeAttribute("aria-current");
    });
};

// Change d'url sans recharger la page
const aller = (url, remplace = false) => {
    if (remplace) window.history.replaceState({}, "", url);
    else window.history.pushState({}, "", url);
    return LoadContentPage();
};

const LoadContentPage = async () => {
    const actualRoute = getRouteByUrl(window.location.pathname);
    const roles = actualRoute.authorize;
    const role = getRole();

    // Droits d'accès c'est seulement pour l'affichage
    if (roles.length > 0) {
        if (roles.length === 1 && roles.includes("disconnected")) {
            if (role !== "disconnected") return aller("/", true);
        } else if (!roles.includes(role)) {
            if (role === "disconnected") return aller("/signin?redirect=" + encodeURIComponent(window.location.pathname + window.location.search), true);
            return aller("/", true);
        }
    }

    const reponse = await fetch(actualRoute.pathHtml);
    const main = document.getElementById("main-page");
    if (reponse.ok) {
        // On charge le HTML de la page
        main.innerHTML = await reponse.text();
    } else {
        main.replaceChildren();
        const p = document.createElement("p");
        p.className = "container my-5";
        p.textContent = "Page introuvable.";
        main.appendChild(p);
    }

    // On recharge le js de la page (?t= pour forcer la ré-exécution du module)
    document.getElementById("script-page")?.remove();
    if (actualRoute.pathJS) {
        const scriptTag = document.createElement("script");
        scriptTag.id = "script-page";
        scriptTag.type = "module";
        scriptTag.src = actualRoute.pathJS + "?t=" + Date.now();
        document.body.appendChild(scriptTag);
    }

    document.title = actualRoute.title + " - " + websiteName;
    showAndHideElementsForRoles();
    marquerLienActif();
    window.scrollTo(0, 0);
};

// Clic sur un lien interne, pas de rechargement
document.addEventListener("click", (e) => {
    const deconnexion = e.target.closest("[data-action='logout']");
    if (deconnexion) {
        logout();
        aller("/");
        return;
    }
    const a = e.target.closest("a");
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || a.target === "_blank" || a.hasAttribute("download")) return;
    const lien = a.getAttribute("href");
    if (!lien || lien.startsWith("#")) return;
    const url = new URL(a.href, window.location.origin);
    if (url.origin !== window.location.origin || /\.[a-z0-9]+$/i.test(url.pathname)) return;
    e.preventDefault();
    aller(url.pathname + url.search);
});

window.onpopstate = LoadContentPage;

// Démarrage du header + footer, cookies, puis la page
await chargerPartials();
init();
await afficherHoraires();
await LoadContentPage();
showAndHideElementsForRoles();
majBadgeMessages();
marquerLienActif();

// Permet aux pages de changer d'url (ex : après une commande)
window.aller = aller;
