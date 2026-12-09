// Audit v48. Menjaga kelengkapan modul, batas state, dan media.

import fs from "fs";
import { statusV48 } from "../lib/v48/indeks.js";

const masalah = [];
for (const nama of statusV48()) {
	const berkas = `lib/v48/${nama}.js`;
	if (!fs.existsSync(berkas)) masalah.push(`${nama}: berkas tidak ada`);
	const indeks = fs.readFileSync("lib/v48/indeks.js", "utf8");
	if (!indeks.includes(`./${nama}.js`)) masalah.push(`${nama}: tidak diekspor`);
}
for (const nama of ["properti", "silsilah", "wishlist", "petualangan", "perluasan"]) {
	const s = fs.readFileSync(`lib/v48/${nama}.js`, "utf8");
	if (!/MAKS/.test(s)) masalah.push(`${nama}: tanpa batas ukuran`);
}
const handler = fs.readFileSync("handler.js", "utf8");
if (!/document: hasil\.buffer/.test(handler)) masalah.push("handler tidak mengirim PDF sebagai dokumen");
if (!/image: hasil\.buffer/.test(handler)) masalah.push("handler tidak mengirim hasil gambar");
for (const f of fs.readdirSync("lib/v48")) {
	const s = fs.readFileSync(`lib/v48/${f}`, "utf8");
	if (/from ["'][^"']*handler\.js["']/.test(s)) masalah.push(`${f}: mengimpor handler.js`);
}
const paket = JSON.parse(fs.readFileSync("package.json", "utf8"));
for (const d of ["pdfkit", "jspdf", "papaparse", "cheerio"]) if (paket.dependencies[d]) masalah.push(`dependency baru: ${d}`);

console.log(JSON.stringify({ modul: statusV48().length, masalah }, null, 2));
if (masalah.length) process.exit(1);
