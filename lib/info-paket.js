// Info paket v47. Dibaca sekali dan di-cache, dipisah dari modul fitur.
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
let paket = null;

export function infoPaket() {
	if (!paket) paket = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "package.json"), "utf8"));
	return paket;
}
