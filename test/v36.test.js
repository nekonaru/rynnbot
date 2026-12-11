import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "fs";
import { resolusiAksi, daftarAksiDasar } from "../lib/menu-aksi.js";
import { bangunAllMenuRingkas, bangunIndeksMenu, bangunMenu, petunjukAksi } from "../lib/menu-builder.js";
import { daftarCommandV2, jumlahCase } from "../lib/command-registry.js";

test("router aksi spasi", () => {
	assert.deepEqual(resolusiAksi("pengumuman", ["buat", "Judul"]), { command: "pengumumanbuat", args: ["Judul"] });
	assert.deepEqual(resolusiAksi("pet", ["adopsi", "Kucing"]), { command: "petadopsi", args: ["Kucing"] });
	assert.equal(resolusiAksi("pengumuman", []), null);
	assert.deepEqual(resolusiAksi("data", ["cari", "x"]), { command: "datacari", args: ["x"] });
	assert.equal(daftarAksiDasar().length, 202);
});

test("case dasar keluarga terpasang", () => {
	const daftar = daftarCommandV2();
	const cases = new Set(daftar.map((e) => e.command));
	for (const d of daftarAksiDasar()) assert.equal(cases.has(d), true, d);
	assert.equal(jumlahCase(), 2734);
});

test("petunjuk keluarga tanpa aksi", () => {
	const p = petunjukAksi("pengumuman");
	assert.match(p, /pengumuman/);
	assert.match(p, /buat/);
	assert.match(p, /\.pengumuman <aksi>/);
	assert.equal(p.includes("lihat,"), false);
});

test("menu ringkas dan allmenu dalam kategori", () => {
	const indeks = bangunIndeksMenu("", ".");
	assert.match(indeks, /allmenu/);
	assert.match(indeks, /KATEGORI MENU/);
	const semua = bangunAllMenuRingkas("", ".");
	assert.match(semua, /\.allmenu \(semua perintah\)/);
	assert.doesNotMatch(semua, /╰─┬────❍\n╭─┴❍╭/);
	assert.match(semua, /\.pengumuman\b/);
	assert.equal(semua.includes(".pengumumanbuat"), false);
	const ekonomi = bangunMenu("EKONOMI", "", ".");
	assert.match(ekonomi, /\.dompet\b/);
	assert.equal(ekonomi.includes(".dompetringkas"), false);
});

test("urutan allmenu dimulai dari info", () => {
	const h = fs.readFileSync("handler.js", "utf8");
	const i = [
		h.indexOf("「 *INFO USER* 」"),
		h.indexOf("「 *INFO BOT* 」"),
		h.indexOf("「 *ABOUT* 」"),
		h.indexOf("bangunAllMenuRingkas(setv, prefix, blokMusik)"),
	];
	assert.equal(i.every((x) => x >= 0), true);
	assert.equal(i[1] > i[0] && i[2] > i[1] && i[3] > i[2], true);
});

test("audit menu keluarga tersedia", () => {
	const p = JSON.parse(fs.readFileSync("package.json", "utf8"));
	assert.ok(p.scripts["audit:menu-keluarga"]);
	assert.ok(fs.existsSync("scripts/audit-menu-keluarga.js"));
});
