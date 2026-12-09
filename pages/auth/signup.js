import { api } from "/assets/js/api.js";
import { valider, afficherMessage, REGEX_MDP, REGEX_EMAIL, REGEX_GSM, REGEX_CP, MSG_MDP } from "/assets/js/script.js";

const form = document.getElementById("form-signup");
const champ = (id) => document.getElementById(id);

//chaque champ : sa règle et son message d'erreur
const regles = [
    ["su-nom", (v) => v.trim().length >= 2, "Le nom est obligatoire."],
    ["su-prenom", (v) => v.trim().length >= 2, "Le prénom est obligatoire."],
    ["su-gsm", (v) => REGEX_GSM.test(v.trim()), "Numéro de GSM invalide (ex : 06 12 34 56 78)."],
    ["su-email", (v) => REGEX_EMAIL.test(v.trim()), "Adresse email invalide."],
    ["su-adresse", (v) => v.trim().length >= 5, "L'adresse est obligatoire."],
    ["su-cp", (v) => REGEX_CP.test(v.trim()), "Code postal invalide (5 chiffres)."],
    ["su-ville", (v) => v.trim().length >= 2, "La ville est obligatoire."],
    ["su-pays", (v) => v.trim().length >= 2, "Le pays est obligatoire."],
    ["su-mdp", (v) => REGEX_MDP.test(v), MSG_MDP],
    ["su-mdp2", (v) => v === champ("su-mdp").value && v !== "", "Les mots de passe ne sont pas identiques."],
];

//validation en direct (vert / rouge)
regles.forEach(([id, regle, message]) => {
    champ(id).addEventListener("input", () => valider(champ(id), regle(champ(id).value), message));
});

form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const champsOk = regles.map(([id, regle, message]) => valider(champ(id), regle(champ(id).value), message)).every(Boolean);
    const rgpd = champ("su-rgpd").checked;
    champ("su-rgpd-erreur").textContent = rgpd ? "" : "Vous devez accepter pour créer un compte.";
    if (!champsOk || !rgpd) return;

    const { ok, data } = await api.post("/auth/register", {
        nom: champ("su-nom").value.trim(),
        prenom: champ("su-prenom").value.trim(),
        gsm: champ("su-gsm").value.trim(),
        email: champ("su-email").value.trim(),
        adresse: champ("su-adresse").value.trim(),
        cp: champ("su-cp").value.trim(),
        ville: champ("su-ville").value.trim(),
        pays: champ("su-pays").value.trim(),
        password: champ("su-mdp").value,
    });
    const zone = champ("signup-message");
    if (!ok) return afficherMessage(zone, data.message ?? "Inscription impossible.");
    afficherMessage(zone, "Compte créé ! Un email de bienvenue vous a été envoyé. Redirection vers la connexion...", "success");
    setTimeout(() => window.aller("/signin"), 1800);
});
