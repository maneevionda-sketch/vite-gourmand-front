import { api, USE_API } from "/assets/js/api.js";
import { valider, afficherMessage, esc, REGEX_EMAIL } from "/assets/js/script.js";

const email = document.getElementById("forget-email");
document.getElementById("form-forget").addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!valider(email, REGEX_EMAIL.test(email.value), "Email invalide.")) return;
    const { data } = await api.post("/auth/forgot", { email: email.value.trim() });
    const zone = document.getElementById("forget-message");

    //message identique que l'email existe ou non
    afficherMessage(zone, data.message ?? "Si un compte existe avec cet email, un lien vient d'être envoyé.", "success");
    
    //démo seulement (USE_API = false) : on affiche le lien qui partirait par mail
    if (!USE_API && data.lien_demo) zone.insertAdjacentHTML("beforeend", `<p class="small">Mode démo : <a href="${esc(data.lien_demo)}">ouvrir le lien reçu par mail</a></p>`);
});
