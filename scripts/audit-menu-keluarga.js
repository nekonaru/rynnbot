// Audit keluarga aksi v36. Menjaga menu tetap ringkas dan aksi spasi tetap terarah.

import fs from "fs";
import { daftarCommandV2 } from "../lib/command-registry.js";
import { keluargaDari } from "../lib/menu-builder.js";
import { resolusiAksi, DASAR_AKSI } from "../lib/menu-aksi.js";

const semua = daftarCommandV2();
const terlihat = semua.filter((e) => !e.hidden);
const menu = new Set(terlihat.map((e) => e.command));
const cases = new Set(semua.map((e) => e.command));

const masalah = [];

// Satu keluarga tidak boleh memunculkan entri aksi di menu.
const keluargaMenu = new Map();
for (const e of terlihat) {
	const k = keluargaDari(e.command) || e.command;
	if (!keluargaMenu.has(k)) keluargaMenu.set(k, []);
	keluargaMenu.get(k).push(e.command);
}
for (const [k, anggota] of keluargaMenu) {
	const aksi = anggota.filter((n) => n !== k);
	if (aksi.length) masalah.push(`${k}: masih ada entri aksi di menu (${aksi.slice(0, 3).join(", ")})`);
}

// Setiap dasar yang ditampilkan harus punya case.
for (const nama of menu) {
	if (!cases.has(nama)) masalah.push(`${nama}: entri menu tanpa case`);
}

// allmenu harus menjadi bagian dari menu, bukan item terpisah.
if (!menu.has("allmenu")) masalah.push("allmenu tidak ada di dalam daftar kategori");

// Family petunjuk wajib punya case dasar dan router aksi spasi.
for (const dasar of DASAR_AKSI) {
	if (!cases.has(dasar)) masalah.push(`${dasar}: case dasar tidak ada`);
	const anggota = semua.filter((e) => e.command.startsWith(dasar) && e.command !== dasar);
	if (!anggota.length) continue;
	for (const e of anggota) {
		const hasil = resolusiAksi(dasar, [e.command.slice(dasar.length)]);
		if (!hasil || hasil.command !== e.command) masalah.push(`${dasar} ${e.command.slice(dasar.length)}: aksi tidak terarah`);
	}
}

// Urutanallmenu: info user, info bot, about, lalu kategori.
const handler = fs.readFileSync("handler.js", "utf8");
const iUser = handler.indexOf("「 *INFO USER* 」");
const iBot = handler.indexOf("「 *INFO BOT* 」");
const iAbout = handler.indexOf("「 *ABOUT* 」");
const iMenu = handler.indexOf("bangunAllMenuRingkas(setv, prefix)");
if (!(iUser >= 0 && iBot > iUser && iAbout > iBot && iMenu > iAbout)) {
	masalah.push("urutan allmenu bukan info user, info bot, about, lalu kategori");
}

const hasil = {
	menu: terlihat.length,
	keluarga: keluargaMenu.size,
	dasarAksi: DASAR_AKSI.size,
	masalah,
};
console.log(JSON.stringify(hasil, null, 2));
if (masalah.length) process.exit(1);
