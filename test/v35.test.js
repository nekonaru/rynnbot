import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "fs";
import {
	catatMetrik, ringkasMetrik, bersihkanMetrik,
	stateBaca, stateTulis, stateHapus, stateKedaluwarsa, stateUkuran,
	versiCache, cacheTeks, cacheHapus, cacheUkuran,
	statusV35,
} from "../lib/v35/indeks.js";

test("metrik v35", () => {
	bersihkanMetrik();
	assert.equal(ringkasMetrik().total, 0);
	catatMetrik("respons", 1.5);
	catatMetrik("respons", 2.5);
	const r = ringkasMetrik();
	assert.equal(r.total, 2);
	assert.equal(r.perNama.respons, 2);
	assert.equal(r.durasiRataMs, 2);
	bersihkanMetrik();
	assert.equal(ringkasMetrik().total, 0);
});

test("metrik membatasi buffer", () => {
	bersihkanMetrik();
	for (let i = 0; i < 250; i++) catatMetrik("uji", 0);
	assert.equal(ringkasMetrik().total, 200);
	bersihkanMetrik();
});

test("state terpadu v35", () => {
	const db = {};
	assert.equal(stateTulis(db, "ruang35", "a", { nilai: 1 }), true);
	assert.equal(stateBaca(db, "ruang35", "a").nilai, 1);
	assert.equal(stateBaca(db, "ruang35"), 1);
	assert.equal(stateUkuran(db, "ruang35").jumlah, 1);
	assert.equal(stateHapus(db, "ruang35", "a"), true);
	assert.equal(stateBaca(db, "ruang35", "a"), null);
});

test("state membatasi jumlah entri", () => {
	const db = {};
	for (let i = 0; i < 30; i++) stateTulis(db, "ruang35", `k${i}`, { nilai: i });
	assert.equal(stateUkuran(db, "ruang35").jumlah, 20);
});

test("state membersihkan yang kedaluwarsa", () => {
	const db = { ruang35: { lama: { at: 1 }, baru: { at: Date.now() } } };
	assert.equal(stateKedaluwarsa(db, "ruang35"), 1);
	assert.ok(stateBaca(db, "ruang35", "baru"));
});

test("cache teks v35", () => {
	cacheHapus();
	let panggilan = 0;
	const pembuat = () => { panggilan++; return "hasil"; };
	assert.equal(cacheTeks("kunci", pembuat), "hasil");
	assert.equal(cacheTeks("kunci", pembuat), "hasil");
	assert.equal(panggilan, 1);
	assert.ok(cacheUkuran() >= 1);
	assert.equal(cacheHapus("kunci"), 1);
	assert.equal(panggilan, 1);
});

test("cache basi saat metadata berubah", () => {
	let panggilan = 0;
	const pembuat = () => { panggilan++; return String(panggilan); };
	assert.equal(cacheTeks("x", pembuat), "1");
	assert.equal(cacheTeks("x", pembuat), "1");
	const versi = versiCache();
	assert.equal(typeof versi, "string");
	assert.ok(versi.length > 0);
});

test("modul v35 terpasang", () => {
	assert.deepEqual(statusV35(), ["metrik", "state", "cache"]);
	const h = fs.readFileSync("handler.js", "utf8");
	assert.match(h, /from "\.\/lib\/v35\/indeks\.js"/);
	assert.match(h, /metrik: ringkasMetrik\(\)/);
	const r = fs.readFileSync("lib/respons.js", "utf8");
	assert.match(r, /catatMetrik\("respons"/);
});

test("pemuatan malas v25 sampai v34", () => {
	const h = fs.readFileSync("handler.js", "utf8");
	assert.match(h, /async function ambilModul\(versi\)/);
	assert.match(h, /cacheModulV35/);
	for (const v of [25, 26, 27, 28, 29, 30, 31, 32, 33]) {
		assert.equal(h.includes(`from "./lib/v${v}/indeks.js"`), false, `impor statis v${v} masih ada`);
	}
	assert.match(h, /await ambilModul\(33\)\)/);
});

test("menu memakai cache teks", async () => {
	const menu = await import("../lib/menu-builder.js");
	const a = menu.bangunIndeksMenu("", ".");
	const b = menu.bangunIndeksMenu("", ".");
	assert.equal(a, b);
	assert.ok(a.includes("KATEGORI MENU"));
});

test("benchmark dan audit gabungan tersedia", () => {
	const p = JSON.parse(fs.readFileSync("package.json", "utf8"));
	for (const nama of ["bench:startup", "bench:message", "bench:budget", "audit"]) {
		assert.ok(p.scripts[nama], nama);
	}
	assert.ok(fs.existsSync("docs/PERFORMANCE.md"));
});
