// Audit v50. Menjaga kelengkapan modul, batas state, dan media.

import fs from "fs";
import { statusV50 } from "../lib/v50/indeks.js";

const masalah = [];
for (const nama of statusV50()) {
	const berkas = `lib/v50/${nama}.js`;
	if (!fs.existsSync(berkas)) masalah.push(`${nama}: berkas tidak ada`);
	if (!fs.readFileSync("lib/v50/indeks.js", "utf8").includes(`./${nama}.js`)) masalah.push(`${nama}: tidak diekspor`);
}
for (const nama of ["fokus", "perjalanan", "perluasan"]) {
	const s = fs.readFileSync(`lib/v50/${nama}.js`, "utf8");
	if (!/MAKS/.test(s)) masalah.push(`${nama}: tanpa batas ukuran`);
}
const handler = fs.readFileSync("handler.js", "utf8");
if (!/document: hasil\.buffer/.test(handler)) masalah.push("handler tidak mengirim dokumen");
if (!/image: hasil\.buffer/.test(handler)) masalah.push("handler tidak mengirim gambar");
for (const f of fs.readdirSync("lib/v50")) {
	if (/from ["'][^"']*handler\.js["']/.test(fs.readFileSync(`lib/v50/${f}`, "utf8"))) masalah.push(`${f}: mengimpor handler.js`);
}
if (!/unzipper/.test(fs.readFileSync("lib/v50/zip.js", "utf8"))) masalah.push("zip tidak memakai unzipper");
if (!/zlib/.test(fs.readFileSync("lib/v50/kompresi.js", "utf8"))) masalah.push("kompresi tidak memakai zlib");
const paket = JSON.parse(fs.readFileSync("package.json", "utf8"));
for (const d of ["pdfkit", "jspdf", "papaparse", "cheerio", "archiver"]) if (paket.dependencies[d]) masalah.push(`dependency baru: ${d}`);

console.log(JSON.stringify({ modul: statusV50().length, masalah }, null, 2));
if (masalah.length) process.exit(1);
