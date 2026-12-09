import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "fs";
import { kas, kredit, forum, tantangan, kontak, prompt, saham, pasar, carikata, kuiscepat } from "../lib/v41/indeks.js";
import { hadiah, catatan, warung, voting, klub } from "../lib/v40/indeks.js";
import { jumlahCase } from "../lib/command-registry.js";

// PRNG deterministik agar kegagalan bisa diulang.
function buatAcak(seed) {
	let s = seed >>> 0;
	return () => {
		s = (s * 1664525 + 1013904223) >>> 0;
		return s / 4294967296;
	};
}

function pilih(acak, arr) {
	return arr[Math.floor(acak() * arr.length)];
}

function fuzz(nama, modul, prefix, aksi, argumen, buatKonteks, invariant, jumlah = 250, seed = 12345) {
	const acak = buatAcak(seed);
	const { konteks, db } = buatKonteks();
	for (let i = 0; i < jumlah; i++) {
		const cmd = prefix + pilih(acak, aksi);
		const arg = pilih(acak, argumen);
		let hasil;
		try {
			hasil = modul.jalankan(cmd, arg, konteks);
		} catch (e) {
			assert.fail(`${nama} ${cmd} ${JSON.stringify(arg)} melempar: ${e.message}`);
		}
		assert.equal(typeof hasil, "string", `${nama} ${cmd} mengembalikan non-string`);
		assert.ok(hasil.length < 20000, `${nama} ${cmd} terlalu panjang`);
		assert.equal(/NaN|\[object Object\]/.test(hasil), false, `${nama} ${cmd} ${JSON.stringify(arg)} -> ${hasil.slice(0, 140)}`);
		invariant(db, `${nama} setelah ${cmd} ${JSON.stringify(arg)}`);
	}
}

const SENDER = "a@s.whatsapp.net";
const CHAT = "g";
const dbDasar = () => ({
	users: { [SENDER]: { money: 500000, limit: 10, poin: 0 } },
	warungV40: {},
	kasV41: {},
	klubV40: {},
	votingV41: {},
	catatanV40: {},
	forumV41: {},
	tantanganV41: {},
	kontakV41: {},
	promptV41: {},
	gameBaruV31: {},
	arcadeV33: {},
});
const konteks = (db) => ({ db, chat: CHAT, sender: SENDER });

test("v46: stress warung tidak membuat saldo negatif", () => {
	fuzz("warung", warung, "warung", ["buka", "stok", "beli", "jual", "laporan", "upgrade", "tutup", "xyz"], ["", "Warung Uji", "kopi 5 100", "kopi 2", "kopi 999", "upgrade"], (db = dbDasar()) => ({ konteks: konteks(db), db }), (db, pesan) => {
		for (const w of Object.values(db.warungV40)) {
			assert.ok(w.uang >= 0, pesan + " uang negatif");
			for (const item of Object.values(w.stok || {})) assert.ok(item.jumlah >= 0 && item.jumlah <= 999, pesan + " stok rusak");
		}
		assert.ok(Object.keys(db.warungV40).length <= 50, pesan + " ruang warung melebihi batas");
	});
});

test("v46: stress kas tidak membuat saldo negatif", () => {
	fuzz("kas", kas, "kas", ["buka", "catat", "rekap", "utang", "lunas", "tutup", "xyz"], ["", "masuk 1000 iuran", "keluar 500", "budi 300", "budi", "budi 999999"], (db = dbDasar()) => ({ konteks: konteks(db), db }), (db, pesan) => {
		for (const k of Object.values(db.kasV41)) {
			assert.ok(k.saldo >= 0, pesan + " saldo negatif");
			for (const u of Object.values(k.utang || {})) assert.ok(u >= 0, pesan + " utang negatif");
		}
		assert.ok(Object.keys(db.kasV41).length <= 50, pesan + " ruang kas melebihi batas");
	});
});

test("v46: stress kredit tidak membuat sisa negatif", () => {
	fuzz("kredit", kredit, "kredit", ["ajukan", "status", "cicil", "riwayat", "lunas", "simulasi", "xyz"], ["", "100000 5", "1000 99", "50000 12"], (db = dbDasar()) => ({ konteks: konteks(db), db }), (db, pesan) => {
		const u = db.users[SENDER];
		assert.ok((u.money || 0) >= 0, pesan + " uang negatif");
		if (u.kreditV41) assert.ok(u.kreditV41.sisa >= 0, pesan + " sisa kredit negatif");
		assert.ok((u.kreditRiwayatV41 || []).length <= 20, pesan + " riwayat kredit melebihi batas");
	});
});

test("v46: stress voting menjaga suara valid", () => {
	fuzz("voting", voting, "voting", ["buat", "pilih", "hasil", "tutup", "ulang", "papan", "xyz"], ["", "Judul | a | b", "1", "x", "2"], (db = dbDasar()) => ({ konteks: konteks(db), db }), (db, pesan) => {
		assert.ok(Object.keys(db.votingV41).length <= 20, pesan + " ruang voting melebihi batas");
		for (const v of Object.values(db.votingV41)) {
			for (const s of Object.values(v.suara || {})) assert.ok(s in v.opsi, pesan + " suara pada opsi tidak valid");
		}
	});
});

test("v46: stress catatan klub forum tantangan kontak prompt", () => {
	const invarian = (db, pesan) => {
		assert.ok((db.catatanV40[SENDER] || []).length <= 50, pesan + " catatan melebihi batas");
		assert.ok(Object.keys(db.klubV40).length <= 20, pesan + " klub melebihi batas");
		for (const k of Object.values(db.klubV40)) {
			assert.ok(k.anggota.length <= 50, pesan + " anggota klub melebihi batas");
			assert.ok(k.catatan.length <= 20 && k.acara.length <= 20, pesan + " isi klub melebihi batas");
		}
		assert.ok(Object.keys(db.forumV41).length <= 30, pesan + " forum melebihi batas");
		for (const t of Object.values(db.forumV41)) assert.ok(t.jawaban.length <= 20, pesan + " jawaban forum melebihi batas");
		assert.ok(Object.keys(db.tantanganV41).length <= 20, pesan + " tantangan melebihi batas");
		assert.ok((db.kontakV41[SENDER] || []).length <= 100, pesan + " kontak melebihi batas");
		assert.ok(Object.keys(db.promptV41[SENDER] || {}).length <= 30, pesan + " prompt melebihi batas");
	};
	const setup = () => {
		const db = dbDasar();
		return { konteks: konteks(db), db };
	};
	fuzz("catatan", catatan, "catatan", ["tambah", "lihat", "pencarian", "tag", "hapus", "ekspor", "xyz"], ["", "isi catatan", "1", "99", "penting"], setup, invarian, 150, 11);
	fuzz("klub", klub, "klub", ["buat", "gabung", "keluar", "papan", "acara", "catatan", "anggota", "bubarkan", "xyz"], ["", "klub a", "a", "catatan a teks", "acara a teks", "anggota a"], setup, invarian, 150, 12);
	fuzz("forum", forum, "forum", ["buat", "jawab", "terima", "tutup", "papan", "cari", "xyz"], ["", "Topik | isi", "Topik | jawab", "Topik | 1", "papan", "cari topik"], setup, invarian, 150, 13);
	fuzz("tantangan", tantangan, "tantangan", ["buat", "ikut", "selesai", "papan", "tutup", "xyz"], ["", "Tantangan", "papan"], setup, invarian, 100, 14);
	fuzz("kontak", kontak, "kontak", ["tambah", "cari", "daftar", "hapus", "ekspor", "xyz"], ["", "Budi | 0812", "budi", "1", "99"], setup, invarian, 100, 15);
	fuzz("prompt", prompt, "prompt", ["daftar", "lihat", "isi", "simpan", "hapus", "xyz"], ["", "ringkas | isi", "kode | isi", "lihat kode", "hapus kode"], setup, invarian, 100, 16);
});

test("v46: stress saham dan pasar menjaga uang tidak negatif", () => {
	const inv = (db, pesan) => {
		const u = db.users[SENDER];
		assert.ok((u.money || 0) >= 0, pesan + " uang negatif");
		for (const v of Object.values(u.sahamV41 || {})) assert.ok(v.lot >= 0, pesan + " lot negatif");
		for (const v of Object.values(u.pasarV41 || {})) assert.ok(v >= 0, pesan + " stok pasar negatif");
	};
	const setup = () => {
		const db = dbDasar();
		db.users[SENDER].money = 2000000;
		return { konteks: konteks(db), db };
	};
	fuzz("saham", saham, "saham", ["harga", "beli", "jual", "portofolio", "riwayat", "xyz"], ["", "BBCA 1", "BBCA 999", "GOTO 2"], setup, inv, 150, 17);
	fuzz("pasar", pasar, "pasar", ["harga", "beli", "jual", "tren", "papan", "xyz"], ["", "kopi 2", "kopi 999", "tren kopi"], setup, inv, 150, 18);
});

test("v46: stress permainan menjaga ruang berbatas", () => {
	const inv = (db, pesan) => {
		assert.ok(Object.keys(db.carikataV41 || {}).length <= 20, pesan + " ruang carikata melebihi batas");
		assert.ok(Object.keys(db.kuiscepatV41 || {}).length <= 20, pesan + " ruang kuiscepat melebihi batas");
	};
	const setup = () => {
		const db = dbDasar();
		return { konteks: konteks(db), db };
	};
	fuzz("carikata", carikata, "carikata", ["buat", "cek", "bantu", "skor", "xyz"], ["", "abc", "buku"], setup, inv, 120, 19);
	fuzz("kuiscepat", kuiscepat, "kuiscepat", ["mulai", "jawab", "skor", "papan", "xyz"], ["", "1", "2", "999"], setup, inv, 120, 20);
});

test("v46: hadiah selalu berbatas harian", () => {
	const db = dbDasar();
	const acak = buatAcak(21);
	for (let i = 0; i < 300; i++) {
		hadiah.beriHadiah(db, SENDER, { poin: Math.floor(acak() * 20), uang: Math.floor(acak() * 2000), sumber: "uji" });
		const u = db.users[SENDER];
		assert.ok(u.hadiahV40.poin <= 50, "poin harian melebihi batas");
		assert.ok(u.hadiahV40.uang <= 10000, "uang harian melebihi batas");
		assert.ok(u.aktivitasV43.length <= 20, "aktivitas melebihi batas");
	}
});

test("v46: statistikku ekonomi merinci kekayaan", async () => {
	const { statistikku } = await import("../lib/v40/indeks.js");
	const { hargaSaham } = await import("../lib/v41/saham.js");
	const { hargaBarang } = await import("../lib/v41/pasar.js");
	const u = { money: 2000, tabungan: 1000, sahamV41: { BBCA: { lot: 1 } }, pasarV41: { kopi: 1 }, kreditV41: { sisa: 500 } };
	const db = { users: { [SENDER]: u } };
	const teks = statistikku.jalankan("statistikkuekonomi", "", { db, sender: SENDER });
	const harap = 3000 + hargaSaham("BBCA") * 100 + hargaBarang("kopi");
	assert.match(teks, /Saham:/);
	assert.match(teks, /Barang pasar:/);
	assert.match(teks, /Sisa kredit: 500/);
	assert.match(teks, new RegExp("Kekayaan: " + harap.toLocaleString("id-ID")));
});

test("v46: audit jumlah case", () => {
	assert.equal(jumlahCase(), 2618);
});
