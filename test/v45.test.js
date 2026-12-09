import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "fs";
import { kodewarna, palet, kas, distribusi } from "../lib/v41/indeks.js";
import { peringkat } from "../lib/v42/indeks.js";
import { statistikku } from "../lib/v40/indeks.js";
import { hargaSaham } from "../lib/v41/saham.js";
import { hargaBarang } from "../lib/v41/pasar.js";
import { hitungKekayaan } from "../lib/kekayaan.js";
import { jumlahCase } from "../lib/command-registry.js";

const A = "a@s.whatsapp.net";

test("v45: kodewarna menjadi satu sumber rumus", () => {
	for (const n of ["heksKeRgb", "rgbKeHeks", "rgbKeHsl", "hslKeRgb", "luminansi"]) {
		assert.equal(typeof kodewarna[n], "function", n);
	}
	assert.deepEqual(kodewarna.heksKeRgb("#ff0000"), [255, 0, 0]);
	assert.equal(kodewarna.rgbKeHeks(255, 0, 0), "#ff0000");
	assert.equal(palet.jalankan("paletharmonis", "#ff0000").split("\n").length, 4);
});

test("v45: kas utang tidak mengubah saldo, pelunasan menambah", () => {
	const db = { users: {} };
	const chat = "g";
	kas.jalankan("kasbuka", "", { db, chat, sender: A });
	kas.jalankan("kascatat", "masuk 1000 iuran", { db, chat, sender: A });
	const utang = kas.jalankan("kasutang", "budi 500", { db, chat, sender: A });
	assert.match(utang, /Saldo kas tetap 1\.000/);
	assert.equal(db.kasV41[chat].saldo, 1000);
	const lunas = kas.jalankan("kaslunas", "budi", { db, chat, sender: A });
	assert.match(lunas, /Saldo: 1\.500/);
	assert.equal(db.kasV41[chat].saldo, 1500);
});

test("v45: distribusi normal menerima satu argumen", () => {
	const hasil = distribusi.jalankan("distribusinormal", "1.96");
	assert.match(hasil, /P\(X <= 1\.96\) = 0,975/);
	assert.match(distribusi.jalankan("distribusinormal", "0 1 1.96"), /0,975/);
});

test("v45: kekayaan terpadu dipakai peringkat dan statistikku", () => {
	const u = { money: 1000, tabungan: 500, sahamV41: { BBCA: { lot: 1 } }, pasarV41: { kopi: 2 } };
	const harap = 1500 + hargaSaham("BBCA") * 100 + hargaBarang("kopi") * 2;
	assert.equal(hitungKekayaan(u), harap);
	const db = { users: { [A]: u } };
	const lama = global.db;
	global.db = db;
	try {
		assert.match(peringkat.jalankan("peringkatkekayaan", ""), new RegExp(harap.toLocaleString("id-ID")));
	} finally {
		global.db = lama;
	}
	assert.match(statistikku.jalankan("statistikkuringkas", "", { db, sender: A }), new RegExp("Kekayaan: " + harap.toLocaleString("id-ID")));
});

test("v45: audit rumus tersedia", () => {
	const p = JSON.parse(fs.readFileSync("package.json", "utf8"));
	assert.ok(p.scripts["audit:rumus"]);
	assert.ok(fs.existsSync("scripts/audit-rumus.js"));
	assert.equal(jumlahCase(), 2734);
});
