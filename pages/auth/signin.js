import { api } from "/assets/js/api.js";
import { setSession } from "/assets/js/auth.js";
import { valider, afficherMessage, getParam, REGEX_EMAIL } from "/assets/js/script.js";

const form = document.getElementById("form-signin");
const email = document.getElementById("signin-email");
const mdp = document.getElementById("signin-mdp");

//redirection après connexion : seulement vers une page de CE site (évite les redirections malveillantes)
function destination(role) {
    const demande = getParam("redirect");
    if (demande?.startsWith("/") && !demande.startsWith("//") && !demande.includes("\\")) return demande;
    return role === "utilisateur" ? "/" : "/admin";
}

form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const ok = [valider(email, REGEX_EMAIL.test(email.value), "Email invalide."), valider(mdp, mdp.value.length > 0, "Saisissez votre mot de passe.")].every(Boolean);
    if (!ok) return;

    const { ok: reussi, data } = await api.post("/auth/login", { email: email.value.trim(), password: mdp.value });
    if (!reussi) return afficherMessage(document.getElementById("signin-message"), data.message ?? "Connexion impossible.");
    setSession(data.token, data.user);
    //rechargement complet : le menu se met à jour avec le bon rôle
    window.location.assign(destination(data.user.role));
});
