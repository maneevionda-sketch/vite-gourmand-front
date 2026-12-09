import { api } from "/assets/js/api.js";
import { valider, afficherMessage, REGEX_GSM, REGEX_CP, REGEX_MDP, MSG_MDP } from "/assets/js/script.js";

const champ = (id) => document.getElementById(id);
const zone = champ("account-message");
const CHAMPS = ["nom", "prenom", "email", "gsm", "adresse", "cp", "ville", "pays"];

//remplit le formulaire avec les infos du compte
const { ok, data: me } = await api.get("/me");
if (ok) CHAMPS.forEach((c) => (champ("ac-" + c).value = me[c] ?? ""));
else afficherMessage(zone, "Impossible de charger votre compte.");
// Quand on envoie le formulaire
champ("form-account").addEventListener("submit", async (e) => {
    e.preventDefault();
    const verifs = [
        // On vérifie tous les champs obligatoires
        valider(champ("ac-nom"), champ("ac-nom").value.trim().length >= 2, "Le nom est obligatoire."),
        valider(champ("ac-prenom"), champ("ac-prenom").value.trim().length >= 2, "Le prénom est obligatoire."),
        valider(champ("ac-gsm"), REGEX_GSM.test(champ("ac-gsm").value.trim()), "Numéro de GSM invalide."),
        valider(champ("ac-adresse"), champ("ac-adresse").value.trim().length >= 5, "L'adresse est obligatoire."),
        valider(champ("ac-cp"), REGEX_CP.test(champ("ac-cp").value.trim()), "Code postal invalide."),
        valider(champ("ac-ville"), champ("ac-ville").value.trim().length >= 2, "La ville est obligatoire."),
        valider(champ("ac-pays"), champ("ac-pays").value.trim().length >= 2, "Le pays est obligatoire."),
    ];
    // Vérifie le mot de passe seulement si l'utilisateur en a tapé un, si il est vide on change pas
    const mdp = champ("ac-mdp").value;
    const mdpActuel = champ("ac-mdp-actuel").value;
    if (mdp !== "") {
        verifs.push(valider(champ("ac-mdp"), REGEX_MDP.test(mdp), MSG_MDP));
        verifs.push(valider(champ("ac-mdp-actuel"), mdpActuel !== "", "Entrez votre mot de passe actuel pour changer de mot de passe."));
    }
    if (!verifs.every(Boolean)) return;
 //On prépare les données à envoyer, sans l'email qui ne se change pas ici
    const corps = {};
    CHAMPS.filter((c) => c !== "email").forEach((c) => (corps[c] = champ("ac-" + c).value.trim()));
    if (mdp !== "") {
        corps.password = mdp;
        corps.current_password = mdpActuel;
    }
    const reponse = await api.put("/me", corps);
    if (reponse.ok) {
        champ("ac-mdp").value = "";
        champ("ac-mdp-actuel").value = "";
        afficherMessage(zone, "Vos informations ont été enregistrées.", "success");
    } else afficherMessage(zone, reponse.data.message ?? "Enregistrement impossible.");
});