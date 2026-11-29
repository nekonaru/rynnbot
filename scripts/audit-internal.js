// Audit internal v30. Memastikan modul v30 memiliki berkas dan dipakai handler.

import fs from "fs";

const mods = ["antrean", "proses", "cache", "log", "quest", "saldo", "data", "waktu", "state"];
const handler = fs.readFileSync("handler.js", "utf8");
const masalah = [];
for (const nama of mods) {
	const berkas = `lib/v30/${nama}.js`;
	if (!fs.existsSync(berkas)) {
		masalah.push(`${berkas}: tidak ada`);
		continue;
	}
	if (!handler.includes('lib/v30/indeks.js')) masalah.push(`${berkas}: registi tidak dipakai handler`);
}
console.log(JSON.stringify({ modul: mods.length, masalah }, null, 2));
if (masalah.length) process.exit(1);
