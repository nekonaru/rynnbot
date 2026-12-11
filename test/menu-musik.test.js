import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "fs";
import { kategoriDariNama, bangunIndeksMenu, bangunAllMenuRingkas, ringkasanKategori } from "../lib/menu-builder.js";
import { menuMusik, daftarMusik, ALIAS_MUSIK } from "../lib/v50/musik.js";
import { jumlahCase, statistikRegistry } from "../lib/command-registry.js";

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

test("rapi: blok MUSIK di allmenu bukan satu baris perintah", () => {
	const blok = menuMusik("", ".");
	const semua = bangunAllMenuRingkas("", ".", blok);
	const mulai = semua.indexOf("「 *MUSIK* 」");
	const sesudah = semua.indexOf("「 *AKOR* 」", mulai);
	const bagianMusik = semua.slice(mulai, sesudah > mulai ? sesudah : mulai + 2000);
	assert.match(bagianMusik, /81 aksi/);
	assert.match(bagianMusik, /├ \*Dasar nada\*/);
	for (const aksi of daftarMusik()) assert.ok(bagianMusik.includes(`│ .musik ${aksi}`), `aksi hilang di allmenu: ${aksi}`);
	assert.equal(bagianMusik.split("\n").filter((l) => l.startsWith("╭")).length, 1);
	// Tanpa blok musik, perilaku lama tetap tersedia untuk pemanggil lain.
	const polos = bangunAllMenuRingkas(">", ".");
	assert.equal(typeof polos, "string");
	assert.match(polos, /\.menu musik \(81 aksi\)/);
});

test("fix: handler .menu musik dan allmenu memakai menuMusik lazy", () => {
	const handler = fs.readFileSync("handler.js", "utf8");
	assert.match(handler, /submenu === "MUSIK" \? \(await ambilModul\(50\)\)\.musik\.menuMusik\(setv, prefix\)/);
	assert.match(handler, /const blokMusik = \(await ambilModul\(50\)\)\.musik\.menuMusik\(setv, prefix\);/);
	assert.match(handler, /bangunAllMenuRingkas\(setv, prefix, blokMusik\)/);
});

test("fix: jumlah perintah tidak berubah", () => {
	assert.equal(jumlahCase(), 2734);
	assert.equal(statistikRegistry().terdaftar, 957);
});
