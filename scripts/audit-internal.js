// Audit internal v30. Memastikan setiap fungsi v30 yang dipanggil handler benar-benar diekspor.

import fs from "fs";
import * as antrean from "../lib/v30/antrean.js";
import * as proses from "../lib/v30/proses.js";
import * as cache from "../lib/v30/cache.js";
import * as log from "../lib/v30/log.js";
import * as quest from "../lib/v30/quest.js";
import * as saldo from "../lib/v30/saldo.js";
import * as data from "../lib/v30/data.js";
import * as waktu from "../lib/v30/waktu.js";
import * as state from "../lib/v30/state.js";

const ruang = { antrean, proses, cache, log, quest, saldo, data, waktu, state };
const handler = fs.readFileSync("handler.js", "utf8");
const masalah = [];
let diperiksa = 0;
for (const [nama, modul] of Object.entries(ruang)) {
	if (!handler.includes(`lib/v30/indeks.js`)) {
		masalah.push(`${nama}: registi tidak dipakai handler`);
		continue;
	}
	const pola = new RegExp(`${nama}V30\\.([A-Za-z0-9_]+)\\s*\\(`, "g");
	for (const cocok of handler.matchAll(pola)) {
		diperiksa++;
		if (typeof modul[cocok[1]] !== "function") masalah.push(`${nama}V30.${cocok[1]}: tidak diekspor`);
	}
}
console.log(JSON.stringify({ modul: Object.keys(ruang).length, diperiksa, masalah }, null, 2));
if (!diperiksa || masalah.length) process.exit(1);
