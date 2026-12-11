import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "fs";
import { kategoriDariNama } from "../lib/menu-builder.js";
import { menuMusik, daftarMusik, ALIAS_MUSIK } from "../lib/v50/musik.js";
import { jumlahCase, statistikRegistry } from "../lib/command-registry.js";

test("fix: kategori musik terpetakan", () => {
	assert.equal(kategoriDariNama("musik"), "MUSIK");
	assert.equal(kategoriDariNama("MUSIK"), "MUSIK");
});

test("fix: menu musik memuat 81 aksi dan 6 alias dalam satu pesan", () => {
	const daftar = daftarMusik();
	assert.equal(daftar.length, 81);
	const teks = menuMusik("", ".");
	for (const aksi of daftar) assert.ok(teks.includes(`.musik ${aksi}`), `aksi hilang: ${aksi}`);
	for (const alias of ALIAS_MUSIK) assert.ok(teks.includes(`.${alias}`), `alias hilang: ${alias}`);
	assert.equal(ALIAS_MUSIK.length, 6);
	assert.match(teks, /81 aksi/);
});

test("fix: handler .menu musik memakai menuMusik lazy", () => {
	const handler = fs.readFileSync("handler.js", "utf8");
	assert.match(handler, /submenu === "MUSIK" \? \(await ambilModul\(50\)\)\.musik\.menuMusik\(setv, prefix\)/);
});

test("fix: jumlah perintah tidak berubah", () => {
	assert.equal(jumlahCase(), 2734);
	assert.equal(statistikRegistry().terdaftar, 957);
});
