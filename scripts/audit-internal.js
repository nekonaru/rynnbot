// Audit internal. Memastikan setiap fungsi v30 dan v33 yang dipanggil handler benar-benar diekspor.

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
import * as datakata from "../lib/v33/datakata.js";
import * as datakreatif from "../lib/v33/datakreatif.js";
import * as datageo from "../lib/v33/datageo.js";
import * as databudaya from "../lib/v33/databudaya.js";
import * as datasejarah from "../lib/v33/datasejarah.js";
import * as dataaudit from "../lib/v33/dataaudit.js";
import * as arcade from "../lib/v33/arcade.js";
import * as teki from "../lib/v33/teki.js";
import * as edukuis from "../lib/v33/edukuis.js";
import * as flashcard from "../lib/v33/flashcard.js";

const ruang = {
	V30: { antrean, proses, cache, log, quest, saldo, data, waktu, state },
	V33: { datakata, datakreatif, datageo, databudaya, datasejarah, dataaudit, arcade, teki, edukuis, flashcard },
};
const handler = fs.readFileSync("handler.js", "utf8");
const masalah = [];
let diperiksa = 0;
for (const [versi, mods] of Object.entries(ruang)) {
	for (const [nama, modul] of Object.entries(mods)) {
		const angka = versi.slice(1);
		const pola = new RegExp(`(?:${nama}${versi}|ambilModul\\(${angka}\\)\\)(?:\\.${nama}))\\.([A-Za-z0-9_]+)\\s*\\(`, "g");
		const indeksFungsi = 1;
		for (const cocok of handler.matchAll(pola)) {
			diperiksa++;
			if (typeof modul[cocok[indeksFungsi]] !== "function") masalah.push(`${nama}${versi}.${cocok[indeksFungsi]}: tidak diekspor`);
		}
	}
}
console.log(JSON.stringify({ modul: Object.values(ruang).reduce((n, m) => n + Object.keys(m).length, 0), diperiksa, masalah }, null, 2));
if (!diperiksa || masalah.length) process.exit(1);
