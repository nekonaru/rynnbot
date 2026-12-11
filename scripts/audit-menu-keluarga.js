// Audit keluarga aksi v36. Menjaga menu tetap ringkas dan aksi spasi tetap terarah.

import fs from "fs";
import { daftarCommandV2 } from "../lib/command-registry.js";
import { keluargaDari } from "../lib/menu-builder.js";
import { resolusiAksi, daftarAksiDasar } from "../lib/menu-aksi.js";
import { execFileSync } from "child_process";

const meta = JSON.parse(execFileSync(process.execPath, ["scripts/gen-metadata.js", "--check"], { encoding: "utf8" }));
const metaCase = new Set(Object.keys(meta.meta));
const mentah = fs.readFileSync("lib/daftar-perintah.txt", "utf8");
const entriMentah = [...mentah.matchAll(/│\$\{setv\}\s+\$\{prefix\}([a-z0-9_]+)/g)].map((m) => m[1].toLowerCase());
const tanpaCaseMentah = [...new Set(entriMentah.filter((n) => !metaCase.has(n)))];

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
for (const nama of tanpaCaseMentah) masalah.push(`${nama}: baris menu mentah tanpa case`);

// allmenu harus menjadi bagian dari menu, bukan item terpisah.
if (!menu.has("allmenu")) masalah.push("allmenu tidak ada di dalam daftar kategori");

// Family petunjuk wajib punya case dasar dan router aksi spasi.
for (const dasar of daftarAksiDasar()) {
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
const iMenu = handler.indexOf("bangunAllMenuRingkas(setv, prefix, blokMusik)");
if (!(iUser >= 0 && iBot > iUser && iAbout > iBot && iMenu > iAbout)) {
	masalah.push("urutan allmenu bukan info user, info bot, about, lalu kategori");
}

const hasil = {
	menu: terlihat.length,
	entriMentah: entriMentah.length,
	keluarga: keluargaMenu.size,
	dasarAksi: daftarAksiDasar().length,
	tanpaCaseMentah,
	masalah,
};
console.log(JSON.stringify(hasil, null, 2));
if (masalah.length) process.exit(1);
