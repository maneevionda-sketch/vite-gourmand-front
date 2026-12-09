import { api } from "/assets/js/api.js";
import { valider, afficherMessage, getParam, REGEX_MDP, MSG_MDP } from "/assets/js/script.js";

const mdp = document.getElementById("edit-mdp");
const mdp2 = document.getElementById("edit-mdp2");
const zone = document.getElementById("edit-message");

//le jeton vient du lien reçu par mail
const token = getParam("token");
if (!token) afficherMessage(zone, "Lien invalide. Refaites une demande de réinitialisation.");

document.getElementById("form-edit").addEventListener("submit", async (e) => {
    e.preventDefault();
    const ok = [valider(mdp, REGEX_MDP.test(mdp.value), MSG_MDP), valider(mdp2, mdp2.value === mdp.value && mdp2.value !== "", "Les mots de passe ne sont pas identiques.")].every(Boolean);
    if (!ok || !token) return;
    const { ok: reussi, data } = await api.post("/auth/reset", { token, password: mdp.value });
    if (!reussi) return afficherMessage(zone, data.message ?? "Impossible de modifier le mot de passe.");
    afficherMessage(zone, "Mot de passe modifié. Redirection vers la connexion...", "success");
    setTimeout(() => window.aller("/signin"), 1500);
});
