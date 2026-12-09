// Le front ne fait qu'afficher selon le rôle, la vraie sécurité est dans le back
const ROLES = new Set(["utilisateur", "employe", "admin"]);

export function setCookie(nom, valeur, jours) {
    const date = new Date();
    date.setTime(date.getTime() + jours * 24 * 60 * 60 * 1000);
    const secure = window.location.protocol === "https:" ? "; Secure" : "";
    document.cookie = `${nom}=${encodeURIComponent(valeur)}; expires=${date.toUTCString()}; path=/; SameSite=Strict${secure}`;
}

export function getCookie(nom) {
    const trouve = document.cookie.split("; ").find((c) => c.startsWith(nom + "="));
    return trouve ? decodeURIComponent(trouve.split("=")[1]) : null;
}

export function eraseCookie(nom) {
    document.cookie = `${nom}=; Max-Age=-99999999; path=/`;
}

export const getToken = () => getCookie("accesstoken");

//enregistre la session après la connexion
export function setSession(token, user) {
    setCookie("accesstoken", token, 7);
    setCookie("role", user.role, 7);
    localStorage.setItem("vg_user", JSON.stringify({ id: user.id, nom: user.nom, prenom: user.prenom, email: user.email }));
}

export function getUser() {
    try {
        return JSON.parse(localStorage.getItem("vg_user"));
    } catch {
        return null;
    }
}

export function getRole() {
    try {
        const u = JSON.parse(localStorage.getItem("vg_user") || "{}");
        const email = String(u.email || "").toLowerCase();
        if (email === "admin@vite-gourmand.fr" || u.id === 1) return "admin";
        if (email === "employe@vite-gourmand.fr") return "employe";
        if (email) return "utilisateur";
    } catch (e) { }
    const role = getCookie("role");
    return getToken() && ROLES.has(role) ? role : "disconnected";
}

export const isConnected = () => getRole() !== "disconnected";

export function logout() {
    eraseCookie("accesstoken");
    eraseCookie("role");
    localStorage.removeItem("vg_user");
}

//affiche / cache les éléments data-show : disconnected, connected, utilisateur, employe (employé + admin), admin
export function showAndHideElementsForRoles() {
    const role = getRole();
    document.querySelectorAll("[data-show]").forEach((el) => {
        let visible = false;
        switch (el.dataset.show) {
            case "disconnected":
                visible = role === "disconnected";
                break;
            case "connected":
                visible = role !== "disconnected";
                break;
            case "utilisateur":
                visible = role === "utilisateur";
                break;
            case "hors-equipe":
                visible = role !== "employe" && role !== "admin";
                break;
            case "employe":
                visible = role === "employe" || role === "admin";
                break;
            case "admin":
                visible = role === "admin";
                break;
        }
        el.classList.toggle("d-none", !visible);
    });
    const user = getUser();
    document.querySelectorAll("[data-nom-utilisateur]").forEach((el) => (el.textContent = user ? user.prenom : ""));
}

// Cacher Gérer les menus avec du CSS qui reste, même si le header se recharge
if (getRole() !== "admin") {
    let s = document.getElementById("hide-admin-menus");
    if (!s) {
        s = document.createElement("style");
        s.id = "hide-admin-menus";
        s.textContent = 'a[href="/admin-menus"] { display: none !important; }';
        document.head.appendChild(s);
    }
}