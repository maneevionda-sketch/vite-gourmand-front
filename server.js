//petit serveur local : sert les fichiers et renvoie index.html pour les routes du router (/menus, /signin...)
import express from "express";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.static(__dirname));
app.use((req, res) => res.sendFile(path.join(__dirname, "index.html")));

app.listen(PORT, () => console.log(`Vite & Gourmand : http://localhost:${PORT}`));
