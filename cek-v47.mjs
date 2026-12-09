import { daftarCommandV2 } from "./lib/command-registry.js";
import { G, namaCase } from "./v47-rencana.mjs";
import fs from "fs";

const ada = new Set(daftarCommandV2().map((e) => e.command));
const handler = fs.readFileSync("handler.js", "utf8");
const bentrok = [];
const baseBaru = [];
for (const [fam, g] of Object.entries(G)) {
	for (const a of g.aksi) {
		const n = namaCase(fam, a);
		if (ada.has(n)) bentrok.push(n);
	}
	if (g.base !== false) {
		if (ada.has(fam)) baseBaru.push(fam + " (ADA)");
		else if (handler.includes(`\t\t\tcase "${fam}":`)) baseBaru.push(fam + " (case ADA)");
		else baseBaru.push(fam + " (baru)");
	}
}
console.log("BENTROK:", bentrok.join(" ") || "tidak ada");
console.log("BASE:", baseBaru.join(" | "));
let total = 0;
for (const g of Object.values(G)) total += g.aksi.length;
console.log("TOTAL AKSI:", total);
