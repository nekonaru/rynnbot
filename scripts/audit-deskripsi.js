// Audit deskripsi v30. Memastikan metadata perintah v30 lengkap dan menu tanpa keterangan.

import fs from "fs";
import { DESKRIPSI } from "../lib/deskripsi-perintah.js";
import { daftarCommandV2 } from "../lib/command-registry.js";

const baris = fs.readFileSync("handler.js", "utf8").replace(/\r\n/g, "\n").split("\n");
const v30 = new Set();
for (let i = 0; i < baris.length; i++) {
	const m = baris[i].match(/^\t\t\tcase "([a-z0-9_]+)":/);
	if (!m) continue;
	let j = i + 1;
	while (j < baris.length && !baris[j].startsWith("\t\t\tcase ") && !baris[j].startsWith("\t\t}")) {
		if (baris[j].includes("V30.") || baris[j].includes("V31.") || baris[j].includes("V32.") || baris[j].includes("V33.") || /ringanAktif|ringanMati|ringanStatus|sistemMetadata|sistemAwal|statistikPerintah|statistikUkuran|statistikMemori/.test(baris[j])) v30.add(m[1]);
		j++;
	}
}
const tanpaDeskripsi = [...v30].filter((nama) => !DESKRIPSI[nama]);
const deskripsiRusak = daftarCommandV2().filter((e) => e.deskripsi === "|").map((e) => e.command);
const berdeskripsi = daftarCommandV2().filter((e) => e.deskripsi && e.deskripsi !== "|").length;
const keteranganMenu = baris.filter((x) => /^\│\$\{setv\} \$\{prefix\}[a-z0-9_]+ \(/.test(x)).length;
console.log(JSON.stringify({ perintahV30: v30.size, berdeskripsi, tanpaDeskripsi, deskripsiRusak, keteranganMenu }, null, 2));
if (v30.size < 285 || tanpaDeskripsi.length || deskripsiRusak.length || keteranganMenu) process.exit(1);
