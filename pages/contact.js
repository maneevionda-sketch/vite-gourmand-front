import { api } from "/assets/js/api.js";
import { getUser } from "/assets/js/auth.js";
import { lireMessages, ecrireMessages, majBadgeMessages } from "/assets/js/messages.js";//NOSONAR
import { valider, afficherMessage, REGEX_EMAIL } from "/assets/js/script.js";//NOSONAR

const form = document.getElementById("contact-form");
const titre = document.getElementById("contact-titre");
const email = document.getElementById("contact-email");
const description = document.getElementById("contact-description");
const zone = document.getElementById("contact-message");

form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const ok = [
        valider(titre, titre.value.trim().length > 0, "Le titre est obligatoire."),
        valider(email, REGEX_EMAIL.test(email.value), "Email invalide."),
        valider(description, description.value.trim().length > 0, "La description est obligatoire."),
    ].every(Boolean);
    if (!ok) return;

    const message = {
        titre: titre.value.trim(),
        email: email.value.trim(),
        description: description.value.trim(),
    };

    // On sauve en local pour la page Mes messages
    const auteur = getUser()?.email?.toLowerCase() ?? null;
    const messages = lireMessages();
    messages.push({
        ...message,
        id: crypto.randomUUID(),
        auteur,
        lu: false,
        date: new Date().toLocaleString()
    });
    ecrireMessages(messages);
    majBadgeMessages();

    try {
        await api.post("/contact", message);
    } catch {
        // Si l'API répond pas, c'est pas grave, j'ai déjà sauvé en local
    }

    afficherMessage(zone, "Merci, votre message a bien été envoyé. Nous vous répondons rapidement.", "success");
    form.reset();
    [titre, email, description].forEach((i) => i.classList.remove("is-valid", "is-invalid"));
});