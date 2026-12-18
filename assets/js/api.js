import { getToken } from "./auth.js";
import { mock } from "./mock.js";

export const USE_API = true;
export const API_URL =
    location.hostname === 'localhost' || location.hostname === '127.0.0.1'
        ? 'http://localhost:8000'
        : 'https://vite-gourmand-back-production.up.railway.app';

//appel générique , renvoie toujours { ok, status, data }
export async function appel(methode, chemin, corps = null) {
    const token = getToken();
    if (!USE_API) return mock(methode, chemin, corps, token);

    const options = { method: methode, headers: { "Content-Type": "application/json" }, credentials: "include" };
    if (token) options.headers["Authorization"] = "Bearer " + token;
    if (corps) options.body = JSON.stringify(corps);
    try {
        const reponse = await fetch(API_URL + chemin, options);
        const data = await reponse.json().catch(() => ({}));
        return { ok: reponse.ok, status: reponse.status, data };
    } catch {
        return { ok: false, status: 0, data: { message: "Serveur injoignable, réessayez plus tard." } };
    }
}

//del accepte un corps (annulation par un employé , contact_mode + motif)
export const api = {
    get: (chemin) => appel("GET", chemin),
    post: (chemin, corps) => appel("POST", chemin, corps ?? {}),
    put: (chemin, corps) => appel("PUT", chemin, corps ?? {}),
    del: (chemin, corps) => appel("DELETE", chemin, corps),
};