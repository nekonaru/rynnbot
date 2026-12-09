import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "fs";
import * as mod from "../lib/v48/indeks.js";
import { statistikku } from "../lib/v40/indeks.js";
import { peringkat } from "../lib/v42/indeks.js";
import { jumlahCase } from "../lib/command-registry.js";
import { tantangan as tantanganV47 } from "../lib/v47/perluasan.js";

const A = "a@s.whatsapp.net";

// PRNG deterministik.
function acak(seed) {
	let s = seed >>> 0;
	return () => {
		s = (s * 1664525 + 1013904223) >>> 0;
		return s / 4294967296;
	};
}

function fuzz(nama, fn, args, jumlah = 80, seed = 1) {
	const r = acak(seed);
	for (let i = 0; i < jumlah; i++) {
		const a = args[Math.floor(r() * args.length)];
		let h;
		try {
			h = fn(a);
		} catch (e) {
			assert.fail(`${nama} ${JSON.stringify(a)} melempar: ${e.message}`);
		}
		const teks = typeof h === "string" ? h : h?.teks || "";
		assert.equal(typeof teks, "string", `${nama} ${JSON.stringify(a)}`);
		assert.ok(teks.length < 20000, `${nama} terlalu panjang`);
		assert.equal(/NaN|\[object Object\]|undefined/.test(teks), false, `${nama} ${JSON.stringify(a)} -> ${teks.slice(0, 120)}`);
	}
}

function dbFuzz() {
	return {
		users: { [A]: { money: 100000, promptV41: {}, catatanV40: { [A]: [{ teks: "a", tag: "", at: Date.now() }] } } },
		kasV41: { g: { saldo: 1000, catatan: [{ jenis: "masuk", jumlah: 1000 }], utang: {}, at: Date.now() } },
		forumV41: { t: { judul: "T", isi: "x", pembuat: A, jawaban: [], tutup: false, laporan: [] } },
		tantanganV41: { t: { nama: "T", pembuat: A, peserta: [], selesai: [], tutup: false } },
		turnamen: { g: { peserta: ["a", "b"], hasil: [] } },
		warungV40: { g: { nama: "W", uang: 5000, stok: { kopi: { jumlah: 5, harga: 100 } }, level: 1, terjual: 0 } },
		klubV40: { k: { nama: "K", anggota: [A], acara: [], catatan: [], kas: 0 } },
		promptV41: { [A]: { satu: "x {{y}}" } },
	};
}

const ARGS = ["", "1", "2", "3", "kios", "kopi 2 100", "kopi 1", "upgrade", "sewa", "jual", "masuk 100 x", "keluar 50 y", "budi 100", "budi", "t | 10", "t", "t | pin", "topik | alasan", "999999"];

test("v49: fuzz modul murni v48", () => {
	fuzz("himpunan", (a) => mod.himpunan.jalankan(["himpunangabung", "himpunaniris", "himpunanselisih", "himpunanbagian", "himpunankomplemen", "himpunankardinal"][a.length % 6], a), ARGS);
	fuzz("relasi", (a) => mod.relasi.jalankan(["relasidomain", "relasirange", "relasiinvers", "relasikomposisi", "relasisifat"][a.length % 5], a), ARGS);
	fuzz("teorigraf", (a) => mod.teorigraf.jalankan(["teorigrafbfs", "teorigrafdfs", "teorigrafdijkstra", "teorigrafjalur", "teorigraftopologi"][a.length % 5], a), ARGS);
	fuzz("deteksi", (a) => mod.deteksi.jalankan(["deteksibahasa", "deteksiemosi", "deteksispam", "deteksiformalitas", "deteksikata"][a.length % 5], a), ARGS);
	fuzz("sandiklasik", (a) => mod.sandiklasik.jalankan(["sandiklasikcaesar", "sandiklasikvigenere", "sandiklasikatbash", "sandiklasikrailfence", "sandiklasiksubstitusi", "sandiklasikdaftar"][a.length % 6], a), ARGS);
	fuzz("csv", (a) => mod.csv.jalankan(["csvtabel", "csvformat", "csvinfo"][a.length % 3], a), ARGS);
	fuzz("html", (a) => mod.html.jalankan(["htmlescape", "htmlstrip", "htmltabel"][a.length % 3], a), ARGS);
	fuzz("bagan", (a) => mod.perluasan.bagan(["baganheat", "bagantabel"][a.length % 2], a), ARGS);
	fuzz("json", (a) => mod.perluasan.json(["jsonformat", "jsonminify", "jsonvalidasi"][a.length % 3], a), ARGS);
});

test("v49: fuzz modul ber-state v48", () => {
	const db = dbFuzz();
	const ctx = { db, chat: "g", sender: A };
	fuzz("petualangan", (a) => mod.petualangan.jalankan(["petualanganmulai", "petualanganpilih", "petualanganstatus", "petualanganpeta", "petualanganakhir"][a.length % 5], a, ctx), ARGS);
	fuzz("properti", (a) => mod.properti.jalankan(["propertibeli", "propertisewa", "propertijual", "propertinilai", "propertilaporan", "propertiupgrade"][a.length % 6], a, ctx), ARGS);
	fuzz("silsilah", (a) => mod.silsilah.jalankan(["silsilahtambah", "silsilahlihat", "silsilahcari", "silsilahhapus", "silsilahekspor"][a.length % 5], a, ctx), ARGS);
	fuzz("wishlist", (a) => mod.wishlist.jalankan(["wishlisttambah", "wishlistlihat", "wishlisthapus", "wishlistacak"][a.length % 4], a, ctx), ARGS);
	fuzz("kas", (a) => mod.perluasan.kas(["kastutupbuku", "kasimpor"][a.length % 2], a, ctx), ARGS);
	fuzz("forum", (a) => mod.perluasan.forum(["forumlapor", "forummoderasi", "forumarsip"][a.length % 3], a, { ...ctx, isCreator: true }), ARGS);
	assert.ok(Object.keys(db.warungV40).length <= 50);
});

test("v49: klaim tantangan memakai hadiah yang disetel", () => {
	const db = dbFuzz();
	db.users[A].poin = 0;
	db.tantanganV41.t.hadiah = 10;
	db.tantanganV41.t.selesai = [A];
	const hasil = tantanganV47("tantanganklaim", "t", { db, sender: A });
	assert.match(hasil, /\+10 poin/);
	assert.equal(db.users[A].poin, 10);
	assert.match(tantanganV47("tantanganklaim", "t", { db, sender: A }), /sudah diklaim/);
});

test("v49: statistikku terintegrasi state v48", () => {
	const db = dbFuzz();
	const u = db.users[A];
	u.propertiV48 = { kios: { level: 1 } };
	u.silsilahV48 = [{ nama: "Budi" }];
	u.wishlistV48 = [{ nama: "Headset", harga: 1000 }];
	db.petualanganV48 = { g: { pos: "hutan", nyawa: 90 } };
	const teks = statistikku.jalankan("statistikkuringkas", "", { db, sender: A, chat: "g" });
	assert.match(teks, /Properti:/);
	assert.match(teks, /Silsilah: 1/);
	assert.match(teks, /Wishlist: 1/);
	assert.match(teks, /Petualangan: hutan \(90 nyawa\)/);
});

test("v49: peringkat properti memakai nilai aset v48", () => {
	const db = { users: { [A]: { propertiV48: { kios: { level: 1 } } }, "b@s.whatsapp.net": { propertiV48: {} } } };
	const lama = global.db;
	global.db = db;
	try {
		const teks = peringkat.jalankan("peringkatproperti", "");
		assert.match(teks, /Peringkat Properti/);
		assert.match(teks, /a:/);
	} finally {
		global.db = lama;
	}
});

test("v49: ensiklopedia tetap konsisten setelah cache", async () => {
	const a = await mod.ensiklopedia.jalankan("ensiklopediacari", "rendang");
	const b = await mod.ensiklopedia.jalankan("ensiklopediacari", "rendang");
	assert.equal(a, b);
	assert.match(a, /Rendang/i);
});

test("v49: audit tersedia", () => {
	const p = JSON.parse(fs.readFileSync("package.json", "utf8"));
	assert.ok(p.scripts["audit:v49"]);
	assert.ok(fs.existsSync("scripts/audit-v49.js"));
	assert.equal(jumlahCase(), 2619);
});
