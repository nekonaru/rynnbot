import { test } from "node:test";
import assert from "node:assert/strict";
import { ringanAktif, ringanMati, ringanStatus, sistemMetadata, sistemAwal, statistikPerintah, statistikUkuran, statistikMemori } from "../lib/v34/ringan.js";
import { daftarCommandV2, jumlahCase } from "../lib/command-registry.js";

test("mode ringan", () => {
	const g = {};
	assert.equal(ringanAktif(g).mode, "ringkas");
	assert.equal(ringanStatus(g).status, "aktif");
	assert.equal(ringanMati(g).mode, "penuh");
	assert.equal(ringanStatus(g).status, "mati");
});

test("statistik internal", async () => {
	assert.ok((await sistemMetadata()).jumlah > 0);
	assert.equal(typeof sistemAwal().uptime, "number");
	assert.equal(statistikPerintah(daftarCommandV2()).total > 0, true);
	assert.equal(Array.isArray(await statistikUkuran(["handler.js"])), true);
	assert.equal(typeof statistikMemori().heapMB, "number");
});

test("jalan alternatif v34", async () => {
	assert.equal(statistikPerintah(null).total, 0);
	assert.equal(Array.isArray(await statistikUkuran(["tidak-ada.js"])), true);
	assert.equal((await sistemMetadata()).versi >= 34, true);
});

test("perintah v34 terdaftar", () => {
	const daftar = daftarCommandV2();
	const nama = "ringanaktif ringanmati ringanstatus sistemmetadata sistemawal statistikperintah34 statistikukuran statistikmemori".split(/\s+/);
	assert.equal(nama.length, 8);
	assert.equal(nama.every((n) => daftar.some((e) => e.command === n)), true);
	assert.equal(jumlahCase(), 2734);
});
