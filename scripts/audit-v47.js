// Audit v47. Menjaga kelengkapan modul, batas state, dan pemakaian media.

import fs from "fs";
import { statusV47 } from "../lib/v47/indeks.js";

const masalah = [];
for (const nama of statusV47()) {
	const berkas = nama === "perluasan" ? "lib/v47/perluasan.js" : `lib/v47/${nama}.js`;
	if (!fs.existsSync(berkas)) masalah.push(`${nama}: berkas tidak ada`);
	const indeks = fs.readFileSync("lib/v47/indeks.js", "utf8");
	if (!indeks.includes(`"${nama}"`) && !indeks.includes(`./${nama}.js`)) masalah.push(`${nama}: tidak diekspor di indeks`);
}

const stateful = ["freelance", "galang", "mentor", "piket", "kebiasaan", "jurnal", "lokasi", "perluasan"];
for (const nama of stateful) {
	const s = fs.readFileSync(`lib/v47/${nama}.js`, "utf8");
	if (!/MAKS/.test(s)) masalah.push(`${nama}: tidak ada batas ukuran`);
}

const puzzle = fs.readFileSync("lib/v47/puzzle.js", "utf8");
if (!/n - \(horizontal \? panjang : 1\)/.test(puzzle) || !/n - \(horizontal \? 1 : panjang\)/.test(puzzle)) {
	masalah.push("puzzle silang tidak menjaga batas grid");
}

const handler = fs.readFileSync("handler.js", "utf8");
if (!/document: hasil\.buffer/.test(handler)) masalah.push("handler tidak mengirim dokumen hasil enkripsi");

for (const f of fs.readdirSync("lib/v47")) {
	const s = fs.readFileSync(`lib/v47/${f}`, "utf8");
	if (/from ["'][^"']*handler\.js["']/.test(s)) masalah.push(`${f}: mengimpor handler.js`);
}

console.log(JSON.stringify({ modul: statusV47().length, masalah }, null, 2));
if (masalah.length) process.exit(1);
