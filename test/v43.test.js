import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "fs";
import { kodewarna, logika, angkabasis, distribusi, algoritma, palet, sidik, totp, enkripsi, bagan } from "../lib/v41/indeks.js";
import { statusV42 } from "../lib/v42/indeks.js";
import { satuan, tanggal, tekslanjut, matematika, fisika, kimia, statistikku, hadiah } from "../lib/v40/indeks.js";
import * as peringkat from "../lib/v42/peringkat.js";
import { keluargaDari, ukuranKeluargaCache, keluargaCacheInvalidate } from "../lib/menu-builder.js";
import { checkStatus } from "../src/database.js";

let seed = 987654321;
const acak = () => {
	seed = (seed * 1103515245 + 12345) % 2147483648;
	return seed / 2147483648;
};
const pilih = (a) => a[Math.floor(acak() * a.length)];
const TEKS = ["", " ", "abc", "123", "-5", "0", "1 2 3", "#ff0000", "p and q", "1 km m", "@#$%", "x".repeat(200), "1/0", "sin 90", "5 3", "2026-01-01", "2 ; 4 ; 6", "255 0 0", "1 2 3 4 5"];
const teksAcak = () => pilih(TEKS);

function ujiModul(nama, modul, daftar, jumlah = 40) {
	for (let i = 0; i < jumlah; i++) {
		const aksi = pilih(daftar);
		const t = teksAcak();
		let hasil;
		try {
			hasil = modul.jalankan(aksi, t);
		} catch (e) {
			assert.fail(`${nama} ${aksi} melempar untuk ${JSON.stringify(t)}: ${e.message}`);
		}
		assert.equal(typeof hasil, "string", `${nama} ${aksi}`);
		assert.ok(hasil.length < 20000, `${nama} ${aksi} terlalu panjang`);
		assert.equal(/NaN|undefined|\[object Object\]/.test(hasil), false, `${nama} ${aksi} ${JSON.stringify(t)} -> ${hasil.slice(0, 120)}`);
	}
}

test("v43: semua modul murni tahan input acak", () => {
	ujiModul("kodewarna", kodewarna, kodewarna.daftarKodewarna());
	ujiModul("logika", logika, logika.daftarLogika());
	ujiModul("angkabasis", angkabasis, angkabasis.daftarAngkabasis());
	ujiModul("distribusi", distribusi, distribusi.daftarDistribusi());
	ujiModul("algoritma", algoritma, algoritma.daftarAlgoritma());
	ujiModul("palet", palet, palet.daftarPalet());
	ujiModul("sidik", sidik, ["md5", "sha1", "sha256", "sha512", "hmac", "banding"]);
	ujiModul("totp", totp, ["cek", "rahasia", "sisa"]);
	ujiModul("bagan", bagan, bagan.daftarBagan());
	ujiModul("satuan", satuan, satuan.daftarSatuan());
	ujiModul("tanggal", tanggal, tanggal.daftarTanggal());
	ujiModul("teks", tekslanjut, tekslanjut.daftarTeks());
	ujiModul("matematika", matematika, matematika.daftarMatematika());
	ujiModul("fisika", fisika, fisika.daftarFisika());
	ujiModul("kimia", kimia, kimia.daftarKimia());
});

test("v43: enkripsi bolak-balik tetap benar", () => {
	const data = enkripsi.jalankan("enkripsiaes", "pesan rahasia | sandi-kuat");
	const cipher = data.split("\n")[1];
	assert.equal(enkripsi.jalankan("enkripsidekripsi", `${cipher} | sandi-kuat`).split("\n")[1], "pesan rahasia");
	assert.match(enkripsi.jalankan("enkripsidekripsi", `${cipher} | salah`), /Gagal/);
});

test("v43: cache keluarga berbatas", () => {
	keluargaCacheInvalidate();
	for (let i = 0; i < 2100; i++) keluargaDari("perintah-unik-" + i);
	assert.ok(ukuranKeluargaCache() <= 2000, `ukuran ${ukuranKeluargaCache()}`);
	assert.equal(keluargaDari("pengumumanbuat"), "pengumuman");
});

test("v43: cache status mengikuti perubahan array", () => {
	const dir = [{ id: "a" }, { id: "b" }];
	assert.equal(checkStatus("a", dir), true);
	assert.equal(checkStatus("c", dir), false);
	dir.push({ id: "c" });
	assert.equal(checkStatus("c", dir), true);
	dir.splice(0, dir.length);
	assert.equal(checkStatus("a", dir), false);
});

test("v43: aktivitas hadiah terintegrasi", () => {
	const db = { users: { "a@s.whatsapp.net": { money: 0, poin: 0 } } };
	const jid = "a@s.whatsapp.net";
	hadiah.beriHadiah(db, jid, { poin: 3, uang: 10, sumber: "uji" });
	assert.equal(db.users[jid].aktivitasV43.length, 1);
	assert.equal(db.users[jid].aktivitasV43[0].sumber, "uji");
	assert.match(statistikku.jalankan("statistikkuringkas", "", { db, sender: jid }), /Aktivitas hadiah: 1/);
	const hari = new Date().toISOString().slice(0, 10);
	db.users[jid].hadiahV40 = { hari, poin: 3, uang: 10 };
	const lama = global.db;
	global.db = db;
	try {
		assert.match(peringkat.jalankan("peringkathadiah", ""), /a: 3 poin/);
	} finally {
		global.db = lama;
	}
});

test("v43: audit anomali tersedia", () => {
	const p = JSON.parse(fs.readFileSync("package.json", "utf8"));
	assert.ok(p.scripts["audit:anomali"]);
	assert.ok(fs.existsSync("scripts/audit-anomali.js"));
	assert.deepEqual(statusV42(), ["peringkat"]);
});
