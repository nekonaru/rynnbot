import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "fs";
import { kategoriDariNama, bangunIndeksMenu, bangunAllMenuRingkas, ringkasanKategori } from "../lib/menu-builder.js";
import { menuMusik, ringkasanMusik, daftarMusik, ALIAS_MUSIK, jalankan } from "../lib/v50/musik.js";
import { jumlahCase, statistikRegistry, infoCommand } from "../lib/command-registry.js";

test("fix: kategori musik terpetakan", () => {
	assert.equal(kategoriDariNama("musik"), "MUSIK");
	assert.equal(kategoriDariNama("MUSIK"), "MUSIK");
});

test("rapi: menu musik satu aksi per baris seperti kategori lain", () => {
	const daftar = daftarMusik();
	assert.equal(daftar.length, 81);
	const teks = menuMusik("", ".");
	for (const aksi of daftar) assert.ok(teks.includes(`│ .musik ${aksi}\n`) || teks.endsWith(`│ .musik ${aksi}`), `aksi hilang: ${aksi}`);
	for (const alias of ALIAS_MUSIK) assert.ok(teks.includes(`│ .${alias}\n`), `alias hilang: ${alias}`);
	assert.equal(ALIAS_MUSIK.length, 6);
	assert.match(teks, /81 aksi/);
	assert.match(teks, /├ \*Dasar nada\*/);
	assert.match(teks, /├ \*Alias\*/);
	assert.equal(teks.split("\n").filter((l) => l.startsWith("╭")).length, 1, "tidak boleh ada sub-kotak bersarang");
	assert.equal(teks.split("\n").filter((l) => l.startsWith("╰")).length, 1);
	for (const baris of teks.split("\n")) assert.equal(baris.length <= 40, true, `baris kepanjangan wrap: ${baris}`);
});

test("rapi: indeks dan ringkasan melabeli musik sebagai 81 aksi", () => {
	const indeks = bangunIndeksMenu("", ".");
	assert.match(indeks, /\.menu musik \(81 aksi\)/);
	assert.equal(indeks.includes(".menu musik (1 perintah)"), false);
	assert.match(ringkasanKategori(), /\*MUSIK\*: 81 aksi/);
});

test("sempurna: .musik tanpa aksi memakai format menu yang sama", () => {
	const hub = jalankan("musik", "");
	assert.match(hub, /^╭──❍「 \*MUSIK\* 」❍/);
	assert.ok(hub.includes("│ .musik nada\n"));
	assert.equal(hub.includes("nada, midi"), false);
	assert.equal(hub, menuMusik("", "."));
});

test("sempurna: ringkasan musik untuk allmenu pendek dan sejajar blok lain", () => {
	const ringkas = ringkasanMusik("", ".");
	const baris = ringkas.split("\n");
	assert.ok(baris.length <= 19, `ringkasan terlalu panjang: ${baris.length} baris`);
	for (const b of baris) assert.ok(b.length <= 40, `baris kepanjangan wrap: ${b}`);
	assert.match(ringkas, /81 aksi/);
	assert.match(ringkas, /│ \.menu musik \(semua aksi\)/);
	for (const label of ["Dasar nada", "Tangga nada", "Akor", "Harmoni", "Ritme", "Notasi", "Alat", "Lagu dan audio"]) assert.ok(ringkas.includes(`├ *${label}* (`), `kelompok hilang: ${label}`);
	for (const alias of ALIAS_MUSIK) assert.ok(ringkas.includes(`│ .${alias}\n`) || ringkas.endsWith(`│ .${alias}`), `alias hilang: ${alias}`);
	assert.equal(baris.filter((l) => l.startsWith("╭")).length, 1);
	assert.equal(baris.filter((l) => l.startsWith("╰")).length, 1);
});

test("rapi: blok MUSIK di allmenu memakai ringkasan, bukan menu penuh", () => {
	const blok = ringkasanMusik("", ".");
	const semua = bangunAllMenuRingkas("", ".", blok);
	const mulai = semua.indexOf("「 *MUSIK* 」");
	const sesudah = semua.indexOf("「 *OWNER* 」", mulai);
	const bagianMusik = semua.slice(mulai, sesudah > mulai ? sesudah : mulai + 2000);
	assert.match(bagianMusik, /81 aksi/);
	assert.match(bagianMusik, /├ \*Dasar nada\* \(10\)/);
	assert.match(bagianMusik, /│ \.menu musik \(semua aksi\)/);
	assert.equal(bagianMusik.includes("│ .musik nada"), false);
	assert.equal(bagianMusik.split("\n").filter((l) => l.startsWith("╭")).length, 1);
	// Tanpa blok musik, perilaku lama tetap tersedia untuk pemanggil lain.
	const polos = bangunAllMenuRingkas(">", ".");
	assert.equal(typeof polos, "string");
	assert.match(polos, /\.menu musik \(81 aksi\)/);
});

test("fix: handler .menu musik dan allmenu memakai menuMusik lazy", () => {
	const handler = fs.readFileSync("handler.js", "utf8");
	assert.match(handler, /submenu === "MUSIK" \? \(await ambilModul\(50\)\)\.musik\.menuMusik\(setv, prefix\)/);
	assert.match(handler, /const blokMusik = \(await ambilModul\(50\)\)\.musik\.ringkasanMusik\(setv, prefix\);/);
	assert.match(handler, /bangunAllMenuRingkas\(setv, prefix, blokMusik\)/);
});

test("sempurna: deskripsi musik menyebut 81 aksi dan semua kelompok", () => {
	const info = infoCommand("musik");
	assert.match(info.deskripsi, /81 aksi/);
	assert.match(info.deskripsi, /ritme/);
	assert.match(info.deskripsi, /notasi/);
});

test("sempurna: hub .musik memakai prefix aktif bot", () => {
	const hub = jalankan("musik", "", "#");
	assert.ok(hub.includes("│ #musik nada\n"));
	assert.equal(hub.includes("│ .musik nada"), false);
	assert.equal(hub, menuMusik("", "#"));
});

test("sempurna: menu penuh melabeli jumlah tiap kelompok", () => {
	const teks = menuMusik("", ".");
	assert.match(teks, /├ \*Dasar nada\* \(10\)/);
	assert.match(teks, /├ \*Akor\* \(14\)/);
	assert.match(teks, /├ \*Lagu dan audio\* \(12\)/);
});

test("sempurna: explore, jelajah, dan cmdlist musik membuka menu penuh", () => {
	const handler = fs.readFileSync("handler.js", "utf8");
	assert.ok((handler.split('k === "MUSIK"').length - 1) >= 3);
	assert.match(handler, /musik\.jalankan\(command, text, prefix\)/);
});

test("dokumen: .grupmenu terdaftar sebagai alias yang berfungsi", () => {
	const handler = fs.readFileSync("handler.js", "utf8");
	assert.match(handler, /case "grupmenu":\s*\n\s*case "groupmenu":/);
	assert.equal(jumlahCase(), 2735);
});

test("fix: jumlah perintah terdaftar menu tidak berubah", () => {
	assert.equal(jumlahCase(), 2735);
	assert.equal(statistikRegistry().terdaftar, 957);
});
