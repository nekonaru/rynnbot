import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "fs";
import { peringkat, statusV42 } from "../lib/v42/indeks.js";
import { hargaSaham } from "../lib/v41/saham.js";
import { hargaBarang } from "../lib/v41/pasar.js";
import { cariCommand, infoCommand, jumlahCase } from "../lib/command-registry.js";
import { statistikku } from "../lib/v40/indeks.js";

const A = "a@s.whatsapp.net";
const B = "b@s.whatsapp.net";

function denganDb(db, fn) {
	const lama = global.db;
	global.db = db;
	try {
		return fn();
	} finally {
		global.db = lama;
	}
}

function fixture() {
	return {
		users: {
			[A]: { poin: 30, money: 5000, skorTebakV40: 2, skorKuiscepatV41: 3, skorCarikataV41: 4, sahamV41: { BBCA: { lot: 2, total: 1000 } }, pasarV41: { kopi: 3 }, riwayat: ["menu"] },
			[B]: { poin: 10, money: 9000, skorTebakV40: 1, sahamV41: {}, pasarV41: {} },
		},
		klubV40: { kopi: { nama: "Kopi", anggota: [A, B] } },
		tantanganV41: { t: { selesai: [A, A, B] } },
		warungV40: { g: { nama: "Warung A", uang: 7000 } },
	};
}

test("v42 terdaftar", () => {
	assert.deepEqual(statusV42(), ["peringkat"]);
	assert.equal(jumlahCase(), 2282);
});

test("peringkat dasar dan semua aksi", () => {
	denganDb(fixture(), () => {
		assert.match(peringkat.jalankan("peringkat", ""), /Aksi/);
		assert.match(peringkat.jalankan("peringkatpoin", ""), /Peringkat Poin[\s\S]*a: 30/);
		assert.match(peringkat.jalankan("peringkatkuis", ""), /a: 9/);
		assert.match(peringkat.jalankan("peringkattebak", ""), /a: 2/);
		assert.match(peringkat.jalankan("peringkatklub", ""), /Kopi: 2 anggota/);
		assert.match(peringkat.jalankan("peringkattantangan", ""), /a: 2 selesai/);
		assert.match(peringkat.jalankan("peringkatwarung", ""), /Warung A/);
		assert.match(peringkat.jalankan("peringkatxyz", ""), /tidak dikenal/);
	});
});

test("peringkat saham dan pasar memakai modul v41", () => {
	denganDb(fixture(), () => {
		const harapSaham = (hargaSaham("BBCA") * 200).toLocaleString("id-ID");
		assert.ok(peringkat.jalankan("peringkatsaham", "").includes(harapSaham));
		const harapPasar = (hargaBarang("kopi") * 3).toLocaleString("id-ID");
		assert.ok(peringkat.jalankan("peringkatpasar", "").includes(harapPasar));
	});
});

test("peringkat kosong tidak gagal", () => {
	denganDb({ users: {} }, () => {
		assert.match(peringkat.jalankan("peringkatpoin", ""), /Belum ada data/);
		assert.match(peringkat.jalankan("peringkatklub", ""), /Belum ada data/);
	});
});

test("registry: pencarian memakai kolom terhitung", () => {
	const hasil = cariCommand("pengumuman");
	assert.ok(hasil.length > 0);
	assert.ok(hasil.every((e) => typeof e._cari === "string"));
	assert.deepEqual(cariCommand(""), []);
	assert.equal(infoCommand("pengumumanbuat")?.command, "pengumumanbuat");
});

test("statistikku terintegrasi dengan data v40 dan v41", () => {
	const db = fixture();
	assert.match(statistikku.jalankan("statistikkuringkas", "", { db, sender: A }), /Klub: 1/);
	assert.match(statistikku.jalankan("statistikkuringkas", "", { db, sender: A }), /Jenis saham: 1/);
	assert.match(statistikku.jalankan("statistikkugame", "", { db, sender: A }), /Kuis cepat: 3/);
	assert.match(statistikku.jalankan("statistikkugame", "", { db, sender: A }), /Cari kata: 4/);
});

test("audit integrasi tersedia", () => {
	const p = JSON.parse(fs.readFileSync("package.json", "utf8"));
	assert.ok(p.scripts["audit:integrasi"]);
	assert.ok(fs.existsSync("scripts/audit-integrasi.js"));
});
