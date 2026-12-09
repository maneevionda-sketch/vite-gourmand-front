import { getUser, getRole } from "/assets/js/auth.js";

// Messages du formulaire de contact, gardés dans le navigateur
export const lireMessages = () => {
    try {
        return JSON.parse(localStorage.getItem("messages-contact")) || [];
    } catch {
        return [];
    }
};
export const ecrireMessages = (messages) => localStorage.setItem("messages-contact", JSON.stringify(messages));

// Messages non lus,seulement pour l'employé et l'admin, sans compter leurs propres envois
export function compterNonLus() {
    if (!["employe", "admin"].includes(getRole())) return 0;
    const monEmail = getUser()?.email?.toLowerCase();
    return lireMessages().filter((m) => !m.lu && m.auteur !== monEmail).length;
}

// Met à jour toutes les pastilles rouges du menu
export function majBadgeMessages() {
    const n = compterNonLus();
    document.querySelectorAll(".badge-messages").forEach((b) => {
        b.textContent = n > 99 ? "99+" : String(n);
        b.classList.toggle("d-none", n === 0);
    });
}

// Si un message arrive depuis un autre onglet, la pastille se met à jour toute seule
window.addEventListener("storage", majBadgeMessages);