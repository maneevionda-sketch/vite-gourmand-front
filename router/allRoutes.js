import Route from "./Route.js";

//authorize : [] = tout le monde / ["disconnected"] = visiteurs seulement / sinon liste des rôles (utilisateur, employe, admin)
export const allRoutes = [

    //pages
    new Route("/", "Accueil", "/pages/home.html", [], "/pages/home.js"),
    new Route("/index.html", "Accueil", "/pages/home.html", [], "/pages/home.js"),
    new Route("/menus", "Nos menus", "/pages/menu.html", [], "/pages/menu.js"),
    new Route("/menu-detail", "Détail du menu", "/pages/menu-detail.html", [], "/pages/menu-detail.js"),
    new Route("/galerie", "Galerie", "/pages/galerie.html", [], "/pages/galerie.js"),
    new Route("/contact", "Contact", "/pages/contact.html", ["disconnected", "utilisateur"], "/pages/contact.js"),
    new Route("/mentions-legales", "Mentions légales", "/pages/mentions-legales.html", []),
    new Route("/cgv", "Conditions générales de vente", "/pages/cgv.html", []),

    //auth
    new Route("/signin", "Connexion", "/pages/auth/signin.html", ["disconnected"], "/pages/auth/signin.js"),
    new Route("/signup", "Inscription", "/pages/auth/signup.html", ["disconnected"], "/pages/auth/signup.js"),
    new Route("/forgot-password", "Mot de passe oublié", "/pages/auth/forgot-password.html", ["disconnected"], "/pages/auth/forgot-password.js"),
    new Route("/edit-password", "Nouveau mot de passe", "/pages/auth/edit-password.html", ["disconnected"], "/pages/auth/edit-password.js"),
    new Route("/account", "Mon compte", "/pages/auth/account.html", ["utilisateur", "employe", "admin"], "/pages/auth/account.js"),

    //commandes
    new Route("/commander", "Commander", "/pages/commande/commander.html", ["utilisateur"], "/pages/commande/commander.js"),
    new Route("/mes-commandes", "Mes commandes", "/pages/commande/mes-commandes.html", ["utilisateur"], "/pages/commande/mes-commandes.js"),

    //messages
    new Route("/mes-messages", "Mes messages", "/pages/commande/mes-messages.html", ["utilisateur", "employe", "admin"], "/pages/commande/mes-messages.js"),


    //admin
    new Route("/admin", "Espace employé", "/pages/admin/admin.html", ["employe", "admin"], "/pages/admin/admin.js"),
    new Route("/admin-menus", "Gestion des menus", "/pages/admin/menu.html", ["employe", "admin"], "/pages/admin/menu.js"),
];


export const websiteName = "Vite & Gourmand";
