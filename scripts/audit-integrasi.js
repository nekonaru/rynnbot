// Audit integrasi v42. Menjaga modul saling terhubung tanpa duplikasi rumus atau siklus.

import fs from "fs";
import path from "path";

const masalah = [];

const registry = fs.readFileSync("lib/command-registry.js", "utf8");
if (!/function versiSumber\(\)/.test(registry)) masalah.push("registry tidak punya invalidasi versi sumber");
if (!/cacheVersi === versi/.test(registry)) masalah.push("cache registry tidak dibandingkan dengan versi");
if (!/e\._cari = /.test(registry)) masalah.push("kolom pencarian belum dihitung sekali");
if (!/e\._cari\.includes\(q\)/.test(registry)) masalah.push("cariCommand belum memakai kolom pencarian");

const settings = fs.readFileSync("settings.js", "utf8");
if (!/get thumbnail\(\)/.test(settings) || !/get docs\(\)/.test(settings)) masalah.push("aset settings belum malas");
if (/docs: fs\.readFileSync/.test(settings)) masalah.push("fake.pdf masih dibaca saat import");

const peringkat = fs.readFileSync("lib/v42/peringkat.js", "utf8");
if (!/from "\.\.\/kekayaan\.js"/.test(peringkat)) masalah.push("peringkat tidak memakai rumus kekayaan terpadu");
const kekayaan = fs.readFileSync("lib/kekayaan.js", "utf8");
if (!/hargaSaham/.test(kekayaan) || !/hargaBarang/.test(kekayaan)) masalah.push("kekayaan tidak memakai harga modul v41");
if (/Math\.random\(\).*harga/.test(peringkat)) masalah.push("peringkat membuat harga sendiri");

const stat = fs.readFileSync("lib/v40/statistikku.js", "utf8");
if (!/skorKuiscepatV41/.test(stat) || !/skorCarikataV41/.test(stat)) masalah.push("statistikku belum terintegrasi skor v41");
if (!/klubV40/.test(stat)) masalah.push("statistikku belum terintegrasi klub");

// Tidak ada modul lib yang mengimpor handler.js (siklus).
const kumpulkan = (dir) => {
	const hasil = [];
	for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
		const p = path.join(dir, e.name);
		if (e.isDirectory()) hasil.push(...kumpulkan(p));
		else if (e.name.endsWith(".js")) hasil.push(p);
	}
	return hasil;
};
for (const f of kumpulkan("lib")) {
	const s = fs.readFileSync(f, "utf8");
	if (/from ["'][^"']*handler\.js["']/.test(s)) masalah.push(`${f}: mengimpor handler.js (siklus)`);
}

// Game v41 memakai helper hadiah terpusat.
for (const f of ["lib/v41/carikata.js", "lib/v41/kuiscepat.js"]) {
	const s = fs.readFileSync(f, "utf8");
	if (!/beriHadiah/.test(s)) masalah.push(`${f}: tidak memakai helper hadiah`);
}

console.log(JSON.stringify({ masalah }, null, 2));
if (masalah.length) process.exit(1);
