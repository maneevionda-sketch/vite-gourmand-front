// Faux back pour tester sans API : données gardées dans le navigateur
import { calculerPrix, statutSuivant, REGEX_MDP } from "./script.js";

const CLE = "vg_db_v1";
export const ALLERGENES = ["gluten", "crustacés", "œufs", "poissons", "arachides", "soja", "lait", "fruits à coque", "céleri", "moutarde", "sésame", "sulfites", "lupin", "mollusques"];

// Raccourci pour créer un plat
const P = (id, nom, type, allergenes, description) => ({ id, nom, type, description, allergenes });
const PLATS = [
    P(1, "Velouté de potimarron et châtaignes", "entrée", ["lait", "céleri"], "Velouté onctueux, éclats de châtaignes grillées."),
    P(2, "Salade de chèvre chaud et miel", "entrée", ["gluten", "lait"], "Toasts de chèvre, noix, miel de fleurs, jeunes pousses."),
    P(3, "Foie gras de canard mi-cuit, chutney de figues", "entrée", ["gluten", "sulfites"], "Foie gras maison, pain d'épices toasté."),
    P(4, "Tartare de saumon à l'aneth", "entrée", ["poissons", "soja"], "Saumon frais, citron vert, aneth."),
    P(5, "Carpaccio de betterave et noix", "entrée", ["fruits à coque"], "Betteraves rôties, noix, vinaigrette à l'huile de noix."),
    P(6, "Verrines d'avocat et crevettes", "entrée", ["crustacés"], "Crème d'avocat citronnée, crevettes roses."),
    P(7, "Houmous de pois chiches et crudités", "entrée", ["sésame"], "Houmous maison, bâtonnets de légumes croquants."),
    P(8, "Tarte fine tomates et basilic", "entrée", ["gluten"], "Pâte croustillante, tomates anciennes, basilic frais."),
    P(9, "Mini-feuilletés apéritifs", "entrée", ["gluten", "lait", "œufs"], "Assortiment chaud : fromage, saucisse, olives."),
    P(10, "Huîtres d'Arcachon n°3", "entrée", ["mollusques"], "Six huîtres par personne, mignonnette d'échalote."),
    P(11, "Magret de canard sauce bordelaise", "plat", ["lait", "sulfites", "céleri"], "Magret rosé, gratin dauphinois."),
    P(12, "Entrecôte grillée, pommes sarladaises", "plat", ["sulfites", "céleri"], "Entrecôte de bœuf, sauce marchand de vin."),
    P(13, "Chapon rôti aux marrons", "plat", ["lait", "céleri"], "Chapon fermier rôti, purée de céleri, marrons."),
    P(14, "Dos de cabillaud, beurre blanc", "plat", ["poissons", "lait"], "Cabillaud nacré, riz sauvage, légumes de saison."),
    P(15, "Gigot d'agneau de sept heures", "plat", ["céleri", "sulfites"], "Agneau confit, flageolets à l'ail."),
    P(16, "Risotto aux champignons", "plat", ["lait", "céleri"], "Riz arborio, cèpes et champignons de Paris, parmesan."),
    P(17, "Curry de légumes au lait de coco", "plat", [], "Légumes de saison, lait de coco, riz basmati."),
    P(18, "Lasagnes de légumes du marché", "plat", ["gluten", "lait", "œufs"], "Courgettes, aubergines, ricotta, sauce tomate."),
    P(19, "Pièces cocktail salées assorties", "plat", ["gluten", "lait", "œufs", "poissons"], "Douze pièces par personne : blinis, wraps, navettes."),
    P(20, "Dahl de lentilles corail et riz", "plat", ["moutarde"], "Lentilles corail, épices douces, riz parfumé."),
    P(21, "Cannelé bordelais", "dessert", ["gluten", "lait", "œufs"], "Le classique de Bordeaux, rhum et vanille."),
    P(22, "Bûche chocolat-framboise", "dessert", ["gluten", "lait", "œufs", "soja"], "Biscuit moelleux, crémeux chocolat, framboises."),
    P(23, "Tarte aux pommes et caramel beurre salé", "dessert", ["gluten", "lait"], "Pommes fondantes, caramel maison."),
    P(24, "Mousse au chocolat noir vegan", "dessert", ["soja"], "Chocolat noir 70 %, sans œuf ni lait."),
    P(25, "Fondant au chocolat", "dessert", ["gluten", "lait", "œufs"], "Cœur coulant, crème anglaise."),
    P(26, "Salade de fruits frais de saison", "dessert", [], "Fruits de saison, menthe fraîche."),
    P(27, "Entremets citron meringué", "dessert", ["gluten", "lait", "œufs"], "Crémeux citron, meringue italienne."),
    P(28, "Nid de Pâques au praliné", "dessert", ["fruits à coque", "lait", "soja"], "Nid croustillant, œufs en chocolat."),
    P(29, "Panna cotta coco et fruits rouges", "dessert", [], "Lait de coco, coulis de fruits rouges."),
    P(30, "Macarons assortis", "dessert", ["fruits à coque", "œufs", "lait"], "Trois macarons par personne, parfums du moment."),
];

// Raccourci pour créer un menu
const M = (...menu) => {
    const [id, titre, theme, regime, min, prix, stock, delai, images, plat_ids, description, conditions] = menu;
    return {
        id,
        titre,
        theme,
        regime,
        nombre_personne_minimum: min,
        prix,
        quantite_restante: stock,
        delai_jours: delai,
        images,
        plat_ids,
        description,
        conditions,
    };
};
const MENUS = [
    M(
        1,
        "Menu Classique Bordelais",
        "classique",
        "classique",
        6,
        90,
        12,
        3,
        ["menu-classique.jpg", "menu-classique-2.jpg"],
        [2, 5, 11, 12, 21, 25],
        "Les grands classiques de notre cuisine, parfaits pour un déjeuner entre amis ou en famille.",
        "À commander au moins 3 jours avant la prestation. À conserver entre 0 et 4 °C et à consommer dans les 24 h.",
    ),
    M(
        2,
        "Menu Noël Traditionnel",
        "Noël",
        "classique",
        8,
        160,
        6,
        14,
        ["menu-noel.jpg", "menu-noel-2.jpg"],
        [3, 10, 13, 15, 22, 30],
        "Le repas de fête complet : foie gras, chapon aux marrons et bûche maison.",
        "À commander au moins 14 jours avant la prestation. À conserver au réfrigérateur (4 °C maximum), consommer sous 24 h. Chapon à réchauffer 45 min à 160 °C.",
    ),
    M(
        3,
        "Menu Noël Végétarien",
        "Noël",
        "végétarien",
        6,
        110,
        5,
        10,
        ["menu-noel-vegetarien.jpg"],
        [1, 5, 16, 18, 22, 29],
        "Un repas de Noël généreux, sans viande ni poisson.",
        "À commander au moins 10 jours avant la prestation. À conserver au réfrigérateur (4 °C maximum).",
    ),
    M(
        4,
        "Menu Pâques Gourmand",
        "Pâques",
        "classique",
        6,
        120,
        8,
        7,
        ["menu-paques.jpg"],
        [2, 6, 14, 15, 27, 28],
        "Agneau de Pâques, entremets citron et nids en chocolat.",
        "À commander au moins 7 jours avant la prestation. À conserver au réfrigérateur (4 °C maximum).",
    ),
    M(
        5,
        "Menu Pâques Vegan",
        "Pâques",
        "vegan",
        4,
        80,
        8,
        7,
        ["menu-paques-vegan.jpg"],
        [7, 8, 17, 20, 24, 29],
        "Un menu de printemps 100 % végétal, sans produit laitier ni œuf.",
        "À commander au moins 7 jours avant la prestation. À conserver au réfrigérateur (4 °C maximum).",
    ),
    M(
        6,
        "Menu Cocktail Événement",
        "évènement",
        "classique",
        20,
        260,
        4,
        10,
        ["menu-cocktail.jpg"],
        [4, 6, 9, 19, 30],
        "Pièces apéritives et desserts mignons pour vos anniversaires et réceptions.",
        "À commander au moins 10 jours avant la prestation. Prévoir un réfrigérateur sur place.",
    ),
    M(
        7,
        "Menu Végétarien du Marché",
        "classique",
        "végétarien",
        4,
        64,
        10,
        3,
        ["menu-vegetarien.jpg"],
        [5, 8, 16, 18, 23, 26],
        "Les légumes de saison de nos producteurs girondins.",
        "À commander au moins 3 jours avant la prestation. À consommer dans les 24 h.",
    ),
    M(
        8,
        "Menu Grande Fête de Famille",
        "évènement",
        "classique",
        30,
        540,
        3,
        21,
        ["menu-fete.jpg", "menu-fete-2.jpg"],
        [3, 4, 10, 11, 12, 14, 21, 27, 30],
        "Mariage, baptême, grand anniversaire : un buffet complet pour 30 personnes et plus.",
        "À commander au moins 21 jours avant la prestation. Du matériel (vaisselle, chafing dishes) peut être prêté : il doit être rendu sous 10 jours ouvrés, sinon 600 € de frais.",
    ),
];

const JOURS = ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi", "Dimanche"];
const HORAIRES = JOURS.map((jour, i) => ({ id: i + 1, jour, ouverture: "09:00", fermeture: i < 5 ? "18:00" : "17:00", ferme: i === 6 }));

const U = (id, nom, prenom, email, password, role) => ({
    id,
    nom,
    prenom,
    email,
    password,
    role,
    actif: true,
    gsm: "06 12 34 56 78",
    adresse: "12 cours de l'Intendance",
    cp: "33000",
    ville: "Bordeaux",
    pays: "France",
});

function seed() {
    const users = [
        U(1, "Martin", "José", "admin@vite-gourmand.fr", "Admin!2026-vg", "admin"),
        U(2, "Bernard", "Camille", "employe@vite-gourmand.fr", "Employe!2026-vg", "employe"),
        U(3, "Durand", "Sophie", "client@vite-gourmand.fr", "Client!2026-vg", "utilisateur"),
        U(4, "Lefebvre", "Marc", "marc@example.fr", "Client!2026-vg", "utilisateur"),
    ];
    const C = (id, user_id, menu_id, nb, statut, date_prestation, options = {}) => {
        const menu = MENUS.find((m) => m.id === menu_id);
        const u = users.find((x) => x.id === user_id);
        const { historique, pret_materiel = false } = options;
        return {
            id,
            numero: `VG-2026-${String(id).padStart(3, "0")}`,
            user_id,
            menu_id,
            date_commande: historique[0][1],
            date_prestation,
            heure_livraison: "12:00",
            adresse: u.adresse,
            cp: u.cp,
            ville: u.ville,
            km: 0,
            nombre_personne: nb,
            pret_materiel,
            ...calculerPrix(menu, nb, u.ville),
            statut,
            historique: historique.map(([s, d]) => ({ statut: s, date: d })),
        };
    };
    const fin = (d) => [
        ["en attente", d + "T09:00:00"],
        ["accepté", d + "T10:00:00"],
        ["en préparation", d + "T14:00:00"],
        ["en cours de livraison", d + "T11:00:00"],
        ["livré", d + "T12:00:00"],
        ["terminée", d + "T18:00:00"],
    ];
    return {
        users,
        menus: MENUS,
        plats: PLATS,
        horaires: HORAIRES,
        commandes: [
            C(1, 3, 1, 8, "terminée", "2026-10-10", fin("2026-10-02")),
            C(2, 3, 2, 8, "en attente", "2026-12-24", [["en attente", "2026-11-20T15:30:00"]]),
            C(3, 3, 6, 25, "en préparation", "2026-11-28", [
                ["en attente", "2026-11-12T10:00:00"],
                ["accepté", "2026-11-12T16:00:00"],
                ["en préparation", "2026-11-26T08:00:00"],
            ]),
            C(4, 4, 3, 6, "terminée", "2026-09-18", fin("2026-09-10")),
            C(5, 4, 7, 4, "terminée", "2026-10-20", fin("2026-10-15")),
        ],
        avis: [
            { id: 1, commande_id: 4, user_id: 4, note: 5, commentaire: "Un repas de fête délicieux, tout le monde a adoré le chapon !", date: "2026-09-19", statut: "valide" },
            { id: 2, commande_id: 5, user_id: 4, note: 4, commentaire: "Très bon, livraison à l'heure. Un peu plus de dessert serait parfait.", date: "2026-10-21", statut: "valide" },
        ],
        messages: [],
        resets: {},
    };
}

// On charge la base, ou on crée les données de départ si c'est la première fois
function charger() {
    const brut = localStorage.getItem(CLE);
    if (brut) return JSON.parse(brut);
    const db = seed();
    localStorage.setItem(CLE, JSON.stringify(db));
    return db;
}
const sauver = (db) => localStorage.setItem(CLE, JSON.stringify(db));

// On charge la base, ou on crée les données de départ si c'est la première fois
export function mock(methode, chemin, corps, token) {
    const db = charger();
    const [path, qs] = chemin.split("?");
    const q = Object.fromEntries(new URLSearchParams(qs || ""));
    const b = corps || {};
    const user = token ? db.users.find((u) => "mock-" + u.id === token && u.actif) : null;
    const staff = !!user && (user.role === "employe" || user.role === "admin");
    const admin = !!user && user.role === "admin";
    const rep = (data, status = 200) => ({ ok: status < 400, status, data });
    const err = (status, message) => rep({ message }, status);
    const route = (m, re) => (methode === m ? path.match(re) : null);
    const maintenant = () => new Date().toISOString();
    const menuDe = (id) => db.menus.find((m) => m.id === id);
    const publicUser = (u) => ({ id: u.id, nom: u.nom, prenom: u.prenom, email: u.email, role: u.role });
    let r;

    // Connexion et inscription
    if (route("POST", /^\/auth\/register$/)) {
        if (!b.email || !b.nom || !b.prenom || !b.gsm || !b.adresse || !b.cp || !b.ville) return err(400, "Champs obligatoires manquants.");
        if (!REGEX_MDP.test(b.password || "")) return err(400, "Mot de passe trop faible.");
        if (db.users.some((u) => u.email.toLowerCase() === b.email.toLowerCase())) return err(409, "Un compte existe déjà avec cet email.");
        const nouveau = {
            id: Math.max(...db.users.map((u) => u.id)) + 1,
            nom: b.nom,
            prenom: b.prenom,
            email: b.email,
            password: b.password,
            gsm: b.gsm,
            adresse: b.adresse,
            cp: b.cp,
            ville: b.ville,
            pays: b.pays || "France",
            role: "utilisateur",
            actif: true,
        };
        db.users.push(nouveau);
        sauver(db);
        console.info("[mock] mail de bienvenue envoyé à", b.email);
        return rep({ message: "Compte créé." }, 201);
    }
    if (route("POST", /^\/auth\/login$/)) {
        const u = db.users.find((x) => x.email.toLowerCase() === (b.email || "").toLowerCase() && x.password === b.password);
        if (!u) return err(401, "Email ou mot de passe incorrect.");
        if (!u.actif) return err(403, "Ce compte est désactivé.");
        return rep({ token: "mock-" + u.id, user: publicUser(u) });
    }
    if (route("POST", /^\/auth\/forgot$/)) {
        //même réponse si l'email existe ou non (on ne révèle rien)
        const u = db.users.find((x) => x.email.toLowerCase() === (b.email || "").toLowerCase());
        const data = { message: "Si un compte existe avec cet email, un lien de réinitialisation vient d'être envoyé." };
        if (u) {
            const octets = new Uint8Array(32);
            window.crypto.getRandomValues(octets);
            const jeton = "reset-" + Array.from(octets, (octet) => octet.toString(16).padStart(2, "0")).join("");
            db.resets[jeton] = u.id;
            sauver(db);
            data.lien_demo = "/edit-password?token=" + jeton; //mock seulement : en vrai ce lien part par mail
        }
        return rep(data);
    }
    if (route("POST", /^\/auth\/reset$/)) {
        const id = db.resets[b.token];
        if (!id) return err(400, "Lien invalide ou expiré.");
        if (!REGEX_MDP.test(b.password || "")) return err(400, "Mot de passe trop faible.");
        db.users.find((u) => u.id === id).password = b.password;
        delete db.resets[b.token];
        sauver(db);
        return rep({ message: "Mot de passe modifié." });
    }

    // Mon compte
    if (route("GET", /^\/me$/)) return user ? rep({ ...user, password: undefined }) : err(401, "Non connecté.");
    if (route("PUT", /^\/me$/)) {
        if (!user) return err(401, "Non connecté.");
        ["nom", "prenom", "gsm", "adresse", "cp", "ville", "pays"].forEach((k) => b[k] && (user[k] = b[k]));
        if (b.password) {
            if (!REGEX_MDP.test(b.password)) return err(400, "Mot de passe trop faible.");
            user.password = b.password;
        }
        sauver(db);
        return rep({ ...user, password: undefined });
    }

    // Menus : tout le monde peut les voir
    if (route("GET", /^\/menus$/)) {
        const l = db.menus.filter(
            (m) =>
                (!q.prix_max || m.prix <= +q.prix_max) &&
                (!q.fourchette_min || m.prix >= +q.fourchette_min) &&
                (!q.fourchette_max || m.prix <= +q.fourchette_max) &&
                (!q.theme || m.theme === q.theme) &&
                (!q.regime || m.regime === q.regime) &&
                (!q.personnes_min || m.nombre_personne_minimum <= +q.personnes_min),
        );
        return rep(l);
    }
    r = route("GET", /^\/menus\/(\d+)$/);
    if (r) {
        const m = menuDe(+r[1]);
        return m ? rep({ ...m, plats: m.plat_ids.map((id) => db.plats.find((p) => p.id === id)).filter(Boolean) }) : err(404, "Menu introuvable.");
    }
    if (route("POST", /^\/menus$/)) {
        if (!staff) return err(403, "Accès refusé.");
        const m = { ...b, id: Math.max(0, ...db.menus.map((x) => x.id)) + 1 };
        db.menus.push(m);
        sauver(db);
        return rep(m, 201);
    }
    r = route("PUT", /^\/menus\/(\d+)$/);
    if (r) {
        if (!staff) return err(403, "Accès refusé.");
        const m = menuDe(+r[1]);
        if (!m) return err(404, "Menu introuvable.");
        Object.assign(m, b, { id: m.id });
        sauver(db);
        return rep(m);
    }
    r = route("DELETE", /^\/menus\/(\d+)$/);
    if (r) {
        if (!staff) return err(403, "Accès refusé.");
        db.menus = db.menus.filter((m) => m.id !== +r[1]);
        sauver(db);
        return rep({ message: "Menu supprimé." });
    }

    // Plats et allergènes
    if (route("GET", /^\/allergenes$/)) return rep(ALLERGENES);
    if (route("GET", /^\/plats$/)) return rep(db.plats);
    if (route("POST", /^\/plats$/)) {
        if (!staff) return err(403, "Accès refusé.");
        const p = { ...b, id: Math.max(0, ...db.plats.map((x) => x.id)) + 1 };
        db.plats.push(p);
        sauver(db);
        return rep(p, 201);
    }
    r = route("PUT", /^\/plats\/(\d+)$/);
    if (r) {
        if (!staff) return err(403, "Accès refusé.");
        const p = db.plats.find((x) => x.id === +r[1]);
        if (!p) return err(404, "Plat introuvable.");
        Object.assign(p, b, { id: p.id });
        sauver(db);
        return rep(p);
    }
    r = route("DELETE", /^\/plats\/(\d+)$/);
    if (r) {
        if (!staff) return err(403, "Accès refusé.");
        db.plats = db.plats.filter((p) => p.id !== +r[1]);
        db.menus.forEach((m) => (m.plat_ids = m.plat_ids.filter((id) => id !== +r[1])));
        sauver(db);
        return rep({ message: "Plat supprimé." });
    }

    // Horaires
    if (route("GET", /^\/horaires$/)) return rep(db.horaires);
    if (route("PUT", /^\/horaires$/)) {
        if (!staff) return err(403, "Accès refusé.");
        db.horaires = b.horaires;
        sauver(db);
        return rep(db.horaires);
    }

    // Commandes
    const detailCommande = (c) => {
        const u = db.users.find((x) => x.id === c.user_id);
        const a = db.avis.find((x) => x.commande_id === c.id);
        return { ...c, menu_titre: menuDe(c.menu_id)?.titre ?? "Menu supprimé", client: { nom: u.nom, prenom: u.prenom, email: u.email, gsm: u.gsm }, avis: a ?? null };
    };
    const verifierCommande = (menu, d) => {
        if (!menu) return "Menu introuvable.";
        if (+d.nombre_personne < menu.nombre_personne_minimum) return `Ce menu se commande pour ${menu.nombre_personne_minimum} personnes minimum.`;
        const min = new Date();
        min.setDate(min.getDate() + menu.delai_jours);
        min.setHours(0, 0, 0, 0);
        if (!d.date_prestation || new Date(d.date_prestation) < min) return `Ce menu se commande au moins ${menu.delai_jours} jours à l'avance.`;
        if (!d.adresse || !d.cp || !d.ville || !d.heure_livraison) return "Adresse, date et heure de la prestation obligatoires.";
        return null;
    };
    if (route("POST", /^\/commandes$/)) {
        if (user?.role !== "utilisateur") return err(403, "Accès refusé.");
        const menu = menuDe(+b.menu_id);
        const e = verifierCommande(menu, b);
        if (e) return err(400, e);
        if (menu.quantite_restante <= 0) return err(409, "Ce menu n'est plus disponible.");
        const id = Math.max(0, ...db.commandes.map((c) => c.id)) + 1;
        const c = {
            id,
            numero: `VG-2026-${String(id).padStart(3, "0")}`,
            user_id: user.id,
            menu_id: menu.id,
            date_commande: maintenant(),
            date_prestation: b.date_prestation,
            heure_livraison: b.heure_livraison,
            adresse: b.adresse,
            cp: b.cp,
            ville: b.ville,
            km: +b.km || 0,
            nombre_personne: +b.nombre_personne,
            pret_materiel: !!b.pret_materiel,
            ...calculerPrix(menu, +b.nombre_personne, b.ville, b.km),
            statut: "en attente",
            historique: [{ statut: "en attente", date: maintenant() }],
        };
        menu.quantite_restante -= 1;
        db.commandes.push(c);
        sauver(db);
        console.info("[mock] mail de confirmation de commande envoyé à", user.email);
        return rep(detailCommande(c), 201);
    }
    if (route("GET", /^\/commandes\/mes$/)) {
        if (!user) return err(401, "Non connecté.");
        return rep(
            db.commandes
                .filter((c) => c.user_id === user.id)
                .sort((a, z) => z.id - a.id)
                .map(detailCommande),
        );
    }
    if (route("GET", /^\/commandes$/)) {
        if (!staff) return err(403, "Accès refusé.");
        const t = (q.client || "").toLowerCase();
        const l = db.commandes.map(detailCommande).filter((c) => (!q.statut || c.statut === q.statut) && (!t || `${c.client.nom} ${c.client.prenom} ${c.client.email}`.toLowerCase().includes(t)));
        return rep(l.sort((a, z) => z.id - a.id));
    }
    r = route("PUT", /^\/commandes\/(\d+)$/);
    if (r) {
        const c = db.commandes.find((x) => x.id === +r[1]);
        if (!user || !c || c.user_id !== user.id) return err(403, "Accès refusé.");
        if (c.statut !== "en attente") return err(409, "Cette commande ne peut plus être modifiée.");
        const menu = menuDe(c.menu_id);
        const nouveau = { ...c, ...b, menu_id: c.menu_id };
        const e = verifierCommande(menu, nouveau);
        if (e) return err(400, e);
        Object.assign(
            c,
            {
                adresse: b.adresse,
                cp: b.cp,
                ville: b.ville,
                km: +b.km || 0,
                date_prestation: b.date_prestation,
                heure_livraison: b.heure_livraison,
                nombre_personne: +b.nombre_personne,
                pret_materiel: !!b.pret_materiel,
            },
            calculerPrix(menu, +b.nombre_personne, b.ville, b.km),
        );
        sauver(db);
        return rep(detailCommande(c));
    }
    r = route("POST", /^\/commandes\/(\d+)\/annuler$/);
    if (r) {
        const c = db.commandes.find((x) => x.id === +r[1]);
        if (!user || !c) return err(403, "Accès refusé.");
        if (staff) {
            if (!["gsm", "mail"].includes(b.contact_mode) || !(b.motif || "").trim()) return err(400, "Indiquez le mode de contact (GSM ou mail) et le motif.");
            if (!["en attente", "accepté", "en préparation"].includes(c.statut)) return err(409, "Cette commande ne peut plus être annulée.");
            c.motif_annulation = { contact_mode: b.contact_mode, motif: b.motif };
        } else if (c.user_id !== user.id || c.statut !== "en attente") return err(409, "Cette commande ne peut plus être annulée.");
        c.statut = "annulée";
        c.historique.push({ statut: "annulée", date: maintenant() });
        const menu = menuDe(c.menu_id);
        if (menu) menu.quantite_restante += 1;
        sauver(db);
        return rep(detailCommande(c));
    }
    r = route("PUT", /^\/commandes\/(\d+)\/statut$/);
    if (r) {
        if (!staff) return err(403, "Accès refusé.");
        const c = db.commandes.find((x) => x.id === +r[1]);
        if (!c) return err(404, "Commande introuvable.");
        if (statutSuivant(c) !== b.statut) return err(409, "Changement de statut non autorisé.");
        c.statut = b.statut;
        c.historique.push({ statut: b.statut, date: maintenant() });
        sauver(db);
        if (b.statut === "en attente du retour de matériel") console.info("[mock] mail : matériel à rendre sous 10 jours ouvrés, sinon 600 € de frais");
        if (b.statut === "terminée") console.info("[mock] mail : vous pouvez donner votre avis");
        return rep(detailCommande(c));
    }

    // Avis
    if (route("POST", /^\/avis$/)) {
        const c = db.commandes.find((x) => x.id === +b.commande_id);
        if (!user || !c || c.user_id !== user.id) return err(403, "Accès refusé.");
        if (c.statut !== "terminée") return err(409, "Vous pourrez donner votre avis quand la commande sera terminée.");
        if (db.avis.some((a) => a.commande_id === c.id)) return err(409, "Vous avez déjà donné votre avis.");
        const note = +b.note;
        if (!(note >= 1 && note <= 5) || !(b.commentaire || "").trim()) return err(400, "Une note de 1 à 5 et un commentaire sont obligatoires.");
        const a = { id: Math.max(0, ...db.avis.map((x) => x.id)) + 1, commande_id: c.id, user_id: user.id, note, commentaire: b.commentaire.trim(), date: maintenant(), statut: "en attente" };
        db.avis.push(a);
        sauver(db);
        return rep(a, 201);
    }
    if (route("GET", /^\/avis$/)) {
        const auteur = (a) => {
            const u = db.users.find((x) => x.id === a.user_id);
            return staff ? `${u.prenom} ${u.nom}` : `${u.prenom} ${u.nom[0]}.`;
        };
        if (q.statut === "valide") return rep(db.avis.filter((a) => a.statut === "valide").map((a) => ({ ...a, auteur: auteur(a) })));
        if (!staff) return err(403, "Accès refusé.");
        return rep(db.avis.filter((a) => !q.statut || a.statut === q.statut).map((a) => ({ ...a, auteur: auteur(a) })));
    }
    r = route("PUT", /^\/avis\/(\d+)$/);
    if (r) {
        if (!staff) return err(403, "Accès refusé.");
        const a = db.avis.find((x) => x.id === +r[1]);
        if (!a || !["valide", "refuse"].includes(b.statut)) return err(400, "Requête invalide.");
        a.statut = b.statut;
        sauver(db);
        return rep(a);
    }

    // Contact
    if (route("POST", /^\/contact$/)) {
        if (!b.titre || !b.description || !b.email) return err(400, "Tous les champs sont obligatoires.");
        db.messages.push({ ...b, date: maintenant() });
        sauver(db);
        console.info("[mock] mail envoyé à l'entreprise :", b.titre);
        return rep({ message: "Message envoyé." }, 201);
    }

    // Admin , employés et chiffres
    if (!admin && path.startsWith("/admin/")) return err(403, "Accès refusé.");
    if (route("GET", /^\/admin\/employes$/)) return rep(db.users.filter((u) => u.role === "employe").map((u) => ({ ...publicUser(u), actif: u.actif })));
    if (route("POST", /^\/admin\/employes$/)) {
        if (!REGEX_MDP.test(b.password || "") || !b.email) return err(400, "Email et mot de passe valide obligatoires.");
        if (db.users.some((u) => u.email.toLowerCase() === b.email.toLowerCase())) return err(409, "Cet email existe déjà.");
        const e = { id: Math.max(...db.users.map((u) => u.id)) + 1, nom: "", prenom: "", email: b.email, password: b.password, role: "employe", actif: true };
        db.users.push(e);
        sauver(db);
        console.info("[mock] mail envoyé à l'employé (sans le mot de passe) :", b.email);
        return rep(publicUser(e), 201);
    }
    r = route("PUT", /^\/admin\/employes\/(\d+)$/);
    if (r) {
        const e = db.users.find((u) => u.id === +r[1] && u.role === "employe");
        if (!e) return err(404, "Employé introuvable.");
        e.actif = !!b.actif;
        sauver(db);
        return rep({ id: e.id, actif: e.actif });
    }
    // Chiffres qui ça vient de MongoDB
    if (route("GET", /^\/admin\/stats\/menus$/)) {
        const valides = db.commandes.filter((c) => c.statut !== "annulée");
        return rep(db.menus.map((m) => ({ menu_id: m.id, titre: m.titre, nombre_commandes: valides.filter((c) => c.menu_id === m.id).length })));
    }
    if (route("GET", /^\/admin\/stats\/ca$/)) {
        const l = db.commandes.filter(
            (c) => c.statut !== "annulée" && (!q.menu || c.menu_id === +q.menu) && (!q.du || c.date_commande.slice(0, 10) >= q.du) && (!q.au || c.date_commande.slice(0, 10) <= q.au),
        );
        const details = db.menus
            .filter((m) => !q.menu || m.id === +q.menu)
            .map((m) => {
                const cm = l.filter((c) => c.menu_id === m.id);
                return { menu_id: m.id, titre: m.titre, commandes: cm.length, ca: Math.round(cm.reduce((s, c) => s + c.total, 0) * 100) / 100 };
            });
        return rep({ total: Math.round(details.reduce((s, d) => s + d.ca, 0) * 100) / 100, details });
    }

    return err(404, "Route inconnue : " + methode + " " + path);
}
