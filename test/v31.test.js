import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "fs";
import { ringkasV31, statusV31, pengingat, acak, gamebaru, favorit, identitas, asuransi, lelang, keamanan } from "../lib/v31/indeks.js";
import { bangunAllMenuRingkas, daftarAksi, petunjukAksi, keluargaDari } from "../lib/menu-builder.js";
import { daftarCommandV2, jumlahCase } from "../lib/command-registry.js";

test("modul v31 tersedia", () => {
	assert.equal(statusV31().length, 8);
	assert.equal(ringkasV31([{ a: 1 }]).includes("a: 1"), true);
	assert.equal(ringkasV31(null), "");
});

test("pengingat acak dan game baru", () => {
	const u = {};
	const p = pengingat.pengingatBuat(u, "belajar", Date.now() + 3600000);
	assert.ok(p);
	assert.equal(typeof pengingat.pengingatLihat(u, p.id), "object");
	assert.ok(pengingat.pengingatUbah(u, p.id, "ubah"));
	assert.equal(typeof pengingat.pengingatUji(u, p.id), "object");
	assert.equal(pengingat.pengingatHapus(u, p.id), true);

	assert.equal(typeof acak.acakAngka(1, 5), "number");
	assert.equal(typeof acak.acakKata(), "string");
	assert.equal(typeof acak.acakWarna(), "string");
	assert.equal(typeof acak.acakNama(), "string");
	assert.equal(acak.acakSandi(12).length, 12);
	assert.equal(typeof acak.acakToken(), "string");
	assert.equal(typeof acak.acakKode(8), "string");
	assert.equal(typeof acak.acakPola(), "string");
	assert.equal(Array.isArray(acak.acakDaftar()), true);
	assert.equal(typeof acak.acakStatistik({}), "object");

	const db = { users: {} };
	assert.ok(gamebaru.tebakAngkaMulai(db, "a"));
	assert.equal(typeof gamebaru.tebakAngkaJawab(db, "a", 3), "object");
	assert.ok(gamebaru.tebakWarnaMulai(db, "a"));
	assert.equal(typeof gamebaru.tebakWarnaJawab(db, "a", "merah"), "object");
	assert.ok(gamebaru.tebakHurufMulai(db, "a"));
	assert.ok(gamebaru.puzzleAngkaBuat(db, "a"));
	assert.ok(gamebaru.puzzleKataBuat(db, "a"));
	assert.equal(typeof gamebaru.sudokuSpec(), "object");
	assert.equal(typeof gamebaru.spec2048(), "object");
	assert.equal(typeof gamebaru.wordleSpec(), "object");
});

test("favorit identitas asuransi lelang dan keamanan", () => {
	const u = { money: 20000 };
	const db = { users: { a: u }, groups: {} };
	assert.ok(favorit.favoritTambah(u, "makan", "rendang"));
	assert.equal(Array.isArray(favorit.favoritLihat(u, "makan")), true);
	assert.equal(Array.isArray(favorit.favoritKategori(u)), true);
	assert.equal(Array.isArray(favorit.favoritCari(u, "rendang")), true);
	assert.equal(typeof favorit.favoritPapan(db), "object");
	assert.equal(typeof favorit.favoritStatistik(u), "object");
	assert.equal(typeof favorit.favoritEkspor(u), "string");

	assert.ok(identitas.identitasBuat(u, "Rynn"));
	assert.equal(typeof identitas.identitasLihat(u), "object");
	assert.ok(identitas.identitasUbah(u, "kota", "Jakarta"));
	assert.equal(typeof identitas.identitasBagikan(u), "string");
	assert.equal(typeof identitas.identitasPapan(db), "object");
	assert.equal(Array.isArray(identitas.gelarDaftar()), true);
	assert.ok(identitas.gelarBeri(db, "a", "Pemula"));
	assert.equal(typeof identitas.gelarPapan(db), "object");

	assert.equal(Array.isArray(asuransi.asuransiDaftar()), true);
	assert.ok(asuransi.asuransiIkut(db, "a", "kesehatan"));
	assert.equal(typeof asuransi.asuransiKlaim(db, "a", "kesehatan"), "object");
	assert.equal(typeof asuransi.asuransiPolis(db, "a"), "object");
	assert.equal(typeof asuransi.pajakHitung(100), "object");
	assert.ok(asuransi.pajakBayar(db, "a", 10));
	assert.equal(Array.isArray(asuransi.pajakRiwayat(db, "a")), true);
	assert.equal(typeof asuransi.pajakSimulasi(100), "object");

	assert.ok(lelang.lelangBuat(db, "c", "buku", "a"));
	const id = Object.values(db.lelangV31?.["c"] || {})[0]?.id || "x";
	assert.equal(typeof lelang.lelangTawar(db, "c", id, "a", 5), "object");
	assert.equal(typeof lelang.lelangTutup(db, "c", id), "object");
	assert.equal(typeof lelang.lelangHasil(db, "c", id), "object");
	assert.equal(typeof lelang.lelangPapan(db, "c"), "object");
	assert.equal(Array.isArray(lelang.iuranDaftar()), true);
	assert.ok(lelang.iuranBayar(db, "a", 5));
	assert.equal(typeof lelang.koperasiDividen(db, "c"), "object");

	assert.equal(typeof keamanan.poliPasang(u, "1234"), "boolean");
	assert.equal(typeof keamanan.poliUji(u, "1234"), "boolean");
	assert.ok(keamanan.kunciAplikasiPasang(u, "menu", "1234"));
	assert.ok(keamanan.kunciAplikasiLepas(u, "menu", "1234"));
	assert.equal(Array.isArray(keamanan.daftarKunciLihat(u)), true);
	assert.equal(Array.isArray(keamanan.percobaanLihat(u)), true);
	assert.equal(typeof keamanan.kunciSementara(u, "menu", true), "boolean");
	assert.equal(typeof keamanan.pemulihanUji(u, "x"), "boolean");
});

test("jalan alternatif modul v31 tidak melempar", () => {
	const nilai = [null, undefined, "", 0, -1, 1, [], {}, "abc"];
	const db = { users: {}, groups: {} };
	assert.doesNotThrow(() => {
		for (const v of nilai) {
			pengingat.pengingatBuat({}, v, Date.now());
			pengingat.pengingatLihat({}, v);
			acak.acakAngka(v, v);
			acak.acakSandi(v);
			gamebaru.tebakAngkaJawab(db, v, v);
			favorit.favoritTambah({}, v, v);
			identitas.identitasBuat({}, v, v);
			asuransi.pajakHitung(v);
			asuransi.asuransiIkut(db, v, v);
			lelang.lelangTawar(db, v, v, v, v);
			keamanan.poliUji({}, v);
		}
	});
	assert.equal(nilai.length, 9);
	const db2 = { users: {}, groups: {}, lelangV31: {}, asuransiV31: {} };
	for (const v of [null, "", "abc", 1, [], {}]) {
		pengingat.pengingatLihat({}, v);
		pengingat.pengingatUbah({}, v, v);
		pengingat.pengingatRiwayat({});
		pengingat.pengingatDaftar({});
		acak.acakAngka(v, v);
		acak.acakSandi(v);
		acak.acakKode(v);
		gamebaru.tebakWarnaJawab(db2, v, v);
		gamebaru.tebakHurufMulai(db2, v);
		gamebaru.puzzleAngkaBuat(db2, v);
		favorit.favoritLihat({}, v);
		favorit.favoritCari({}, v);
		favorit.favoritEkspor({});
		identitas.identitasLihat({});
		identitas.identitasUbah({}, v, v);
		identitas.gelarPapan(db2);
		asuransi.asuransiPolis(db2, v);
		asuransi.pajakRiwayat(db2, v);
		asuransi.pajakSimulasi(v);
		lelang.lelangHasil(db2, v, v);
		lelang.lelangPapan(db2, v);
		lelang.koperasiDividen(db2, v);
		keamanan.daftarKunciLihat({});
		keamanan.percobaanLihat({});
		keamanan.pemulihanUji({}, v);
	}
	assert.equal(typeof acak.acakStatistik(null), "object");
	assert.equal(typeof acak.acakStatistik({ acakV31: ["a", 1, null] }), "object");
	assert.equal(typeof acak.acakStatistik({ acakV31: { x: 1, y: "z", b: true } }), "object");
	assert.equal(typeof pengingat.pengingatUji({}, "tidak-ada"), "object");
	assert.equal(typeof pengingat.pengingatAktif({}, "tidak-ada", false), "object");
	assert.equal(typeof favorit.favoritHapus({}, "x", "y"), "object");
	assert.equal(typeof identitas.identitasBagikan({}), "string");
	assert.equal(typeof asuransi.asuransiKlaim({ users: {} }, "x", "tidak-ada"), "object");
	assert.equal(typeof lelang.lelangTutup({ groups: {} }, "c", "tidak-ada"), "object");
	const db3 = { users: { a: {} }, groups: {}, gelarV31: {}, lelangV31: {} };
	assert.ok(identitas.gelarBeri(db3, "a", "Pemula"));
	assert.equal(typeof identitas.gelarPapan(db3), "object");
	assert.equal(typeof identitas.identitasPapan(db3), "object");
	assert.equal(typeof lelang.koperasiDividen(db3, "c"), "object");
	assert.equal(typeof gamebaru.tebakAngkaJawab(db3, "a", 1), "object");
	assert.equal(typeof pengingat.pengingatAktif({}, "x", true), "object");
	assert.equal(typeof identitas.gelarBeri({}, "x", "y"), "object");
	assert.equal(typeof identitas.gelarPapan({ gelarV31: { a: { nama: "Pemula" } } }), "object");
	assert.equal(typeof gamebaru.tebakWarnaJawab({}, "x", "merah"), "object");
	assert.equal(typeof lelang.lelangHasil({ lelangV31: { c: { x: { pemenang: "a" } } } }, "c", "x"), "object");
	assert.equal(typeof pengingat.pengingatDaftar({ pengingatV31: [{ isi: "a" }] }), "object");
	assert.equal(typeof asuransi.asuransiKlaim({ users: { a: { money: 100 } } }, "a", "kesehatan"), "object");
	assert.equal(typeof favorit.favoritKategori({ favoritV31: { makan: ["nasi"] } }), "object");
	assert.equal(typeof keamanan.percobaanLihat({ keamananV31: { percobaan: [{ at: 1 }] } }), "object");
	assert.equal(typeof identitas.identitasLihat({ identitasV31: { nama: "Rynn" } }), "object");
	const db4 = { users: {} };
	gamebaru.tebakWarnaMulai(db4, "x");
	for (let i = 0; i < 7; i++) gamebaru.tebakWarnaJawab(db4, "x", "ungu");
	gamebaru.tebakAngkaMulai(db4, "y");
	for (let i = 0; i < 7; i++) gamebaru.tebakAngkaJawab(db4, "y", -1);
	assert.equal(typeof keamanan.kunciSementara({}, "menu", false), "boolean");
	assert.equal(typeof asuransi.asuransiIkut({ users: {} }, "x", "tidak-ada"), "object");
	assert.equal(typeof lelang.lelangTawar({ groups: {} }, "c", "x", "a", 0), "object");
	assert.equal(typeof favorit.favoritTambah({}, "makan", "nasi"), "object");
	assert.equal(typeof pengingat.pengingatRiwayat({ pengingatV31: [], pengingatRiwayatV31: [{ aksi: "buat" }] }), "object");
	assert.equal(typeof identitas.gelarDaftar(), "object");
	assert.equal(keluargaDari(null), null);
	assert.equal(keluargaDari("tidak-ada"), null);
	assert.equal(typeof petunjukAksi("tidak-ada"), "string");
	assert.equal(Array.isArray(daftarAksi("tidak-ada")), true);
	assert.equal(typeof bangunAllMenuRingkas(">", ".").split("KATEGORI").length, "number");
	assert.equal(typeof acak.acakWarna(), "string");
	assert.equal(typeof acak.acakToken(), "string");
	assert.equal(bangunAllMenuRingkas(">", ".").includes("EKONOMI"), true);
	assert.equal(keluargaDari("PENGUMUMANBUAT"), "pengumuman");
	assert.equal(typeof petunjukAksi("petadopsi"), "string");
});

test("menu ringkas dan aksi", async () => {
	const mb = await import("../lib/menu-builder.js");
	assert.equal(typeof mb.bangunMenu("EKONOMI", ">", "."), "string");
	assert.equal(mb.bangunMenu("TIDAKADA", ">", "."), null);
	assert.equal(typeof mb.bangunIndeksMenu(">", "."), "string");
	assert.equal(typeof mb.ringkasanKategori(), "string");
	assert.equal(mb.kategoriDariNama("uang"), "EKONOMI");
	assert.equal(mb.kategoriDariNama("tidak-ada"), null);
	const ringkas = bangunAllMenuRingkas(">", ".");
	assert.match(ringkas, /INDEKS KATEGORI/);
	assert.match(ringkas, /\.pengumuman\b/);
	assert.equal(keluargaDari("pengumumanbuat"), "pengumuman");
	assert.ok(daftarAksi("pengumuman").length > 0);
	assert.match(petunjukAksi("pengumuman"), /buat/);
	const handler = fs.readFileSync("handler.js", "utf8");
	assert.match(handler, /petunjukAksi\(command\)/);
	assert.match(handler, /thumbnailUrl: gambar/);
});

test("perintah v31 terdaftar", () => {
	const daftar = daftarCommandV2();
	const nama = "pengingatbuat pengingatlihat pengingatubah pengingathapus pengingatdaftar pengingataktif pengingatmati pengingatriwayat pengingatuji acakangka acakkata31 acakwarna acaknama acaksandi acaktoken acakkode acakpola acakdaftar acakstatistik tebakangkamulai tebakangkjawab tebakwarnamulai tebakwarnajawab tebakhurufmulai puzzleangkabuat puzzlekatabuat sudokuspec spec2048 wordlespec favorittambah favorithapus favoritlihat favoritkategori favoritcari favoritpapan favoritstatistik favoritekspor identitasbuat identitaslihat identitasubah identitasbagikan identitaspapan gelardaftar gelarberi gelarpapan asuransidaftar asuransiikut asuransiklaim31 asuransipolis pajakhitung pajakbayar pajakriwayat pajaksimulasi31 lelangbuat lelangtawar lelangtutup lelanghasil lelangpapan iurandaftar iuranbayar koperasidividen31 polipasang poliuji kunciaplikasipasang kunciaplikasilepas daftarkunci percobaanlihat kuncisementara pemulihanuji".split(/\s+/);
	assert.equal(nama.length, 69);
	assert.equal(nama.every((n) => daftar.some((e) => e.command === n)), true);
	assert.equal(jumlahCase(), 1783);
});
