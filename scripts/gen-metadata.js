// Generator metadata case v34. Menghasilkan lib/metadata-case.json dari handler.js
// agar command-registry tidak perlu mem-parse file handler yang besar saat runtime.

import fs from "fs";

const sumber = fs.readFileSync("handler.js", "utf8").replace(/\r\n/g, "\n");
const baris = sumber.split("\n");
const grup = [];
let aktif = null;
let masihHeader = true;
for (const barisSumber of baris) {
	const cocok = barisSumber.match(/^\t\t\tcase\s+["']([a-z0-9_]+)["']:/);
	if (cocok) {
		if (!aktif || !masihHeader) {
			aktif = { nama: [], teks: [] };
			grup.push(aktif);
		}
		aktif.nama.push(cocok[1]);
		aktif.teks.push(barisSumber);
		masihHeader = true;
		continue;
	}
	if (!aktif) continue;
	aktif.teks.push(barisSumber);
	if (!/^\s*(\/\/.*)?$/.test(barisSumber)) masihHeader = false;
}
const meta = {};
for (const g of grup) {
	const isi = g.teks.join("\n");
	const adminBersama = /!isCreator\s*&&\s*!m\.isAdmin/.test(isi);
	const role = adminBersama ? "admin" : /\bisCreator\b/.test(isi) ? "owner" : /\bm\.isAdmin\b/.test(isi) ? "admin" : /\bm\.isGroup\b/.test(isi) ? "grup" : "semua";
	const biayaLimit = /setLimit\(m, db\)/.test(isi) ? 1 : 0;
	for (const nama of g.nama) {
		meta[nama] = { alias: g.nama.filter((x) => x !== nama), role, biayaLimit };
	}
}
const hasil = { versi: 35, jumlah: Object.keys(meta).length, ukuranHandler: fs.statSync("handler.js").size, meta };
const tujuan = process.argv.includes("--check") ? null : "lib/metadata-case.json";
if (tujuan) {
	fs.writeFileSync(tujuan, JSON.stringify(hasil, null, "\t") + "\n");
	console.log("metadata ditulis:", hasil.jumlah, "case");
} else {
	console.log(JSON.stringify(hasil));
}
