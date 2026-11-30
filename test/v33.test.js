import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "fs";
import { ringkasV33, statusV33, datakata, datakreatif, datageo, databudaya, datasejarah, dataaudit, arcade, teki, edukuis, flashcard } from "../lib/v33/indeks.js";
import { daftarCommandV2, jumlahCase } from "../lib/command-registry.js";

test("modul v33 tersedia", () => {
	assert.equal(statusV33().length, 10);
	assert.equal(ringkasV33([{ a: 1 }]).includes("a: 1"), true);
	assert.equal(ringkasV33(null), "");
});

test("data kata kreatif dan geografi", () => {
	assert.equal(typeof datakata.datakataTambah("sinonim", "senang", "gembira"), "object");
	assert.equal(Array.isArray(datakata.datakataCari("senang")), true);
	assert.equal(typeof datakata.datakataValidasi(), "object");
	assert.equal(typeof datakata.datakataStatistik(), "object");
	assert.equal(Array.isArray(datakata.datakataContoh("sinonim")), true);
	assert.equal(Array.isArray(datakata.datakataDuplikat()), true);
	assert.equal(typeof datakata.datakataEkspor(), "string");
	assert.equal(Array.isArray(datakata.datakataSumber()), true);

	assert.equal(typeof datakreatif.datakreatifTambah("pantun", "contoh"), "object");
	assert.equal(Array.isArray(datakreatif.datakreatifCari("pantun")), true);
	assert.equal(typeof datakreatif.datakreatifAcak(), "object");
	assert.equal(typeof datakreatif.datakreatifValidasi(), "object");
	assert.equal(typeof datakreatif.datakreatifStatistik(), "object");
	assert.equal(Array.isArray(datakreatif.datakreatifDuplikat()), true);
	assert.equal(typeof datakreatif.datakreatifEkspor(), "string");
	assert.equal(Array.isArray(datakreatif.datakreatifSumber()), true);

	assert.equal(Array.isArray(datageo.datageoCari("Merapi")), true);
	assert.equal(typeof datageo.datageoDetail("Gunung Merapi"), "object");
	assert.equal(typeof datageo.datageoBanding("Merapi", "Semeru"), "object");
	assert.equal(typeof datageo.datageoValidasi(), "object");
	assert.equal(typeof datageo.datageoStatistik(), "object");
	assert.equal(Array.isArray(datageo.datageoDuplikat()), true);
	assert.equal(typeof datageo.datageoEkspor(), "string");
	assert.equal(Array.isArray(datageo.datageoSumber()), true);
});

test("data budaya sejarah dan audit", () => {
	assert.equal(typeof databudaya.databudayaTambah("budaya", "Batik", "info"), "object");
	assert.equal(Array.isArray(databudaya.databudayaCari("Batik")), true);
	assert.equal(typeof databudaya.databudayaDetail("Batik"), "object");
	assert.equal(typeof databudaya.databudayaAcak(), "object");
	assert.equal(typeof databudaya.databudayaValidasi(), "object");
	assert.equal(typeof databudaya.databudayaStatistik(), "object");
	assert.equal(Array.isArray(databudaya.databudayaDuplikat()), true);
	assert.equal(typeof databudaya.databudayaEkspor(), "string");

	assert.equal(typeof datasejarah.datasejarahTambah("tokoh", "Soekarno", "tokoh"), "object");
	assert.equal(Array.isArray(datasejarah.datasejarahCari("Soekarno")), true);
	assert.equal(Array.isArray(datasejarah.datasejarahTahun("1945")), true);
	assert.equal(Array.isArray(datasejarah.datasejarahTanggal("17 Agustus")), true);
	assert.equal(typeof datasejarah.datasejarahValidasi(), "object");
	assert.equal(typeof datasejarah.datasejarahStatistik(), "object");
	assert.equal(Array.isArray(datasejarah.datasejarahDuplikat()), true);
	assert.equal(typeof datasejarah.datasejarahEkspor(), "string");

	assert.equal(typeof dataaudit.dataAudit(), "object");
	assert.equal(Array.isArray(dataaudit.dataDuplikat()), true);
	assert.equal(Array.isArray(dataaudit.dataKosong()), true);
	assert.equal(Array.isArray(dataaudit.dataSumber()), true);
	assert.equal(Array.isArray(dataaudit.dataKelas()), true);
	assert.equal(typeof dataaudit.dataStatistik(), "object");
	assert.equal(typeof dataaudit.dataBanding("a", "b"), "object");
	assert.equal(typeof dataaudit.dataEkspor(), "string");
});

test("arcade teki kuis dan kartu", () => {
	const db = { users: {} };
	assert.equal(Array.isArray(arcade.arcadeDaftar()), true);
	assert.ok(arcade.ularTanggaMulai(db, "a"));
	assert.equal(typeof arcade.ularTanggaLempar(db, "a"), "object");
	assert.ok(arcade.memoryMulai(db, "a"));
	assert.equal(typeof arcade.memoryPilih(db, "a", 1), "object");
	assert.ok(arcade.tebakKataMulai(db, "a"));
	assert.equal(typeof arcade.tebakKataJawab(db, "a", "x"), "object");
	assert.equal(typeof arcade.arcadeSkor(db, "a"), "object");

	assert.equal(typeof teki.tekiTebakan(db, "a"), "object");
	assert.equal(typeof teki.tekiJawab(db, "a", "x"), "object");
	assert.equal(typeof teki.tekiPeribahasa(db, "a"), "object");
	assert.equal(typeof teki.tekiTokoh(db, "a"), "object");
	assert.equal(typeof teki.tekiGunung(db, "a"), "object");
	assert.equal(typeof teki.tekiKuliner(db, "a"), "object");
	assert.equal(typeof teki.tekiPapan(db), "object");
	assert.equal(typeof teki.tekiHadiah(db, "a"), "object");

	assert.equal(typeof edukuis.edukuisMulai(db, "a", "bahasa"), "object");
	assert.equal(typeof edukuis.edukuisJawab(db, "a", "x"), "object");
	assert.equal(typeof edukuis.edukuisBahasa(db, "a"), "object");
	assert.equal(typeof edukuis.edukuisSejarah(db, "a"), "object");
	assert.equal(typeof edukuis.edukuisGeografi(db, "a"), "object");
	assert.equal(typeof edukuis.edukuisBudaya(db, "a"), "object");
	assert.equal(typeof edukuis.edukuisSkor(db, "a"), "object");
	assert.equal(typeof edukuis.edukuisPapan(db), "object");

	const u = {};
	assert.ok(flashcard.kartuDeck(u, "sinonim"));
	assert.equal(typeof flashcard.kartuBelajar(u), "object");
	assert.equal(typeof flashcard.kartuJawab(u, "x"), "object");
	assert.equal(typeof flashcard.kartuUlang(u), "object");
	assert.equal(typeof flashcard.kartuStatistik(u), "object");
	assert.ok(flashcard.mikroMulai(u, "bahasa"));
	assert.equal(typeof flashcard.mikroLanjut(u), "object");
	assert.equal(typeof flashcard.mikroSelesai(u, db), "object");
});

test("jalan alternatif modul v33 tidak melempar", async () => {
	const nilai = [null, undefined, "", 0, -1, 1, [], {}, "abc"];
	const db = { users: {} };
	assert.doesNotThrow(() => {
		for (const v of nilai) {
			datakata.datakataTambah(v, v, v);
			datakata.datakataCari(v);
			datakreatif.datakreatifTambah(v, v);
			datageo.datageoCari(v);
			databudaya.databudayaCari(v);
			datasejarah.datasejarahCari(v);
			dataaudit.dataBanding(v, v);
			arcade.tebakKataJawab(db, v, v);
			teki.tekiJawab(db, v, v);
			edukuis.edukuisMulai(db, v, v);
			flashcard.mikroMulai({}, v);
		}
	});
	assert.equal(nilai.length, 9);
	const db2 = { users: {} };
	arcade.ularTanggaMulai(db2, "z");
	for (let i = 0; i < 20; i++) arcade.ularTanggaLempar(db2, "z");
	arcade.memoryMulai(db2, "z");
	for (let i = 1; i <= 9; i++) arcade.memoryPilih(db2, "z", i);
	arcade.tebakKataMulai(db2, "z");
	for (const s of ["a", "b", "c", "d", "e"]) arcade.tebakKataJawab(db2, "z", s);
	for (const f of [teki.tekiTebakan, teki.tekiPeribahasa, teki.tekiTokoh, teki.tekiGunung, teki.tekiKuliner]) f(db2, "y");
	for (let i = 0; i < 8; i++) teki.tekiJawab(db2, "y", "jawaban" + i);
	for (const f of [edukuis.edukuisBahasa, edukuis.edukuisSejarah, edukuis.edukuisGeografi, edukuis.edukuisBudaya]) f(db2, "x");
	for (let i = 0; i < 8; i++) edukuis.edukuisJawab(db2, "x", "a");
	const u2 = {};
	flashcard.kartuDeck(u2, "sinonim");
	for (let i = 0; i < 8; i++) {
		flashcard.kartuBelajar(u2);
		flashcard.kartuJawab(u2, "jawaban" + i);
	}
	flashcard.kartuUlang(u2);
	flashcard.kartuStatistik(u2);
	flashcard.mikroMulai(u2, "bahasa");
	for (let i = 0; i < 6; i++) flashcard.mikroLanjut(u2);
	flashcard.mikroSelesai(u2, db2);
	for (const v of [null, "", "a", 1, [], {}]) {
		flashcard.kartuJawab(u2, v);
		flashcard.mikroMulai(u2, v);
		flashcard.mikroLanjut(u2);
		edukuis.edukuisJawab(db2, "x", v);
		teki.tekiJawab(db2, "y", v);
		arcade.tebakKataJawab(db2, "z", v);
		arcade.memoryPilih(db2, "z", v);
		dataaudit.dataBanding(v, v);
		datakreatif.datakreatifTambah(v, v);
		databudaya.databudayaTambah(v, v, v);
		datasejarah.datasejarahTambah(v, v, v);
	}
	u2.flashcardV33 = [{ id: "K1", jenis: "kartu", kelas: "Sinonim", status: "berjalan", kartu: [{ depan: "a", belakang: "b", benar: 0, salah: 0 }], indek: 0, benar: 0, salah: 0, dibuatAt: Date.now() }];
	assert.ok(flashcard.kartuJawab(u2, "b"));
	assert.equal(typeof flashcard.kartuBelajar(u2), "object");
	u2.mikroV33 = [{ id: "M1", topik: "X", status: "selesai", sertifikat: "S", langkah: ["a"], indek: 1 }];
	assert.equal(typeof flashcard.mikroSelesai(u2, db2), "object");
	u2.mikroV33 = [{ id: "M2", topik: "X", status: "berjalan", langkah: [], indek: 0 }];
	assert.equal(typeof flashcard.mikroSelesai(u2, db2), "object");
	assert.equal(typeof flashcard.mikroLanjut(u2), "object");
	db2.edukuisV33 = { x: [{ id: "Q1", tema: "bahasa", jawaban: "air", tebakan: [], status: "berjalan", skor: 0 }] };
	assert.equal(typeof edukuis.edukuisJawab(db2, "x", "air"), "object");
	assert.equal(typeof dataaudit.dataAudit(), "object");
	assert.equal(typeof dataaudit.dataStatistik(), "object");
	assert.equal(Array.isArray(dataaudit.dataKosong()), true);
	assert.equal(typeof dataaudit.dataEkspor(), "string");
	assert.equal(typeof dataaudit.dataBanding("Sinonim", "Antonim"), "object");
	assert.equal(typeof flashcard.kartuStatistik({ flashcardV33: [] }), "object");
	assert.equal(typeof flashcard.kartuUlang({ flashcardV33: [] }), "object");
	assert.equal(typeof arcade.arcadeSkor({ users: {} }, "z"), "object");
	assert.equal(typeof teki.tekiHadiah({ users: {} }, "z"), "object");
	assert.equal(typeof edukuis.edukuisPapan({ edukuisV33: { x: [] } }), "object");
	assert.equal(datasejarah.datasejarahTambah("tokoh", "Tidak Ada", "x"), null);
	assert.equal(datageo.datageoDetail("Tidak Ada"), null);
	assert.equal(typeof datakreatif.datakreatifAcak(), "object");
	assert.equal(typeof databudaya.databudayaAcak(), "object");
	assert.equal(typeof arcade.arcadeDaftar(), "object");
	const reg = await import("../lib/command-registry.js");
	const mb = await import("../lib/menu-builder.js");
	assert.ok(reg.infoCommand("datakatatambah"));
	assert.equal(reg.infoCommand("tidak-ada"), null);
	assert.ok(Array.isArray(reg.cariCommand("data")));
	assert.equal(typeof reg.statistikRegistry(), "object");
	assert.equal(typeof mb.bangunMenu("STATISTIK", ">", "."), "string");
	assert.equal(mb.bangunMenu("TIDAKADA", ">", "."), null);
	assert.equal(typeof mb.bangunIndeksMenu(">", "."), "string");
	assert.equal(typeof mb.ringkasanKategori(), "string");
	assert.equal(mb.kategoriDariNama("uang"), "EKONOMI");
	assert.equal(mb.kategoriDariNama("tidak-ada"), null);
	const u3 = {};
	for (const kelas of ["sinonim", "antonim", "peribahasa", "tokoh", "sejarah", "kuliner", "gunung", "olahraga", "danau", "sungai"]) flashcard.kartuDeck(u3, kelas);
	assert.equal(typeof flashcard.kartuStatistik(u3), "object");
	assert.equal(typeof teki.tekiPapan({ users: { a: {} } }), "object");
	assert.equal(typeof teki.tekiHadiah({ users: { a: {} } }, "a"), "object");
	assert.equal(typeof edukuis.edukuisSkor({ users: { a: {} } }, "a"), "object");
	assert.equal(typeof arcade.arcadeSkor({ users: { a: {} } }, "a"), "object");
	assert.equal(typeof datakata.datakataValidasi(), "object");
});

test("matriks input luas v33", async () => {
	const nilai = [null, undefined, 0, 1, -1, 2, "", "0", "abc", true, false, [], {}, [1, 2], { a: 1 }, { a: [1, 2] }];
	const db = { users: {} };
	for (const v of nilai) {
		datakata.datakataTambah(v, v, v);
		datakata.datakataCari(v);
		datakata.datakataContoh(v);
		datakreatif.datakreatifTambah(v, v);
		datakreatif.datakreatifCari(v);
		datageo.datageoCari(v);
		datageo.datageoDetail(v);
		datageo.datageoBanding(v, v);
		databudaya.databudayaCari(v);
		databudaya.databudayaDetail(v);
		datasejarah.datasejarahCari(v);
		datasejarah.datasejarahTahun(v);
		datasejarah.datasejarahTanggal(v);
		dataaudit.dataBanding(v, v);
		arcade.tebakKataJawab(db, v, v);
		arcade.memoryPilih(db, v, v);
		teki.tekiJawab(db, v, v);
		edukuis.edukuisMulai(db, v, v);
		edukuis.edukuisJawab(db, v, v);
		flashcard.kartuDeck({}, v);
		flashcard.kartuJawab({}, v);
		flashcard.mikroMulai({}, v);
	}
	assert.equal(nilai.length, 16);
});

test("perintah v33 terdaftar", () => {
	const daftar = daftarCommandV2();
	const nama = "datakatatambah datakatacari datakatavalidasi datakatastatistik datakatacontoh datakataduplikat datakataekspor datakatasumber datakreatiftambah datakreatifcari datakreatifacak datakreatifvalidasi datakreatifstatistik datakreatifduplikat datakreatifekspor datakreatifsumber datageocari datageodetail datageobanding datageovalidasi datageostatistik datageoduplikat datageoekspor datageosumber databudayatambah databudayacari databudayadetail databudayaacak databudayavalidasi databudayastatistik databudayaduplikat databudayaekspor datasejarahtambah datasejarahcari datasejarahtahun33 datasejarahtanggal33 datasejarahvalidasi datasejarahstatistik datasejarahduplikat datasejarahekspor dataaudit dataduplikat33 datakosong datasumber33 datakelas33 datastatistik33 databanding dataekspor33 arcadedaftar ulartanggamulai ulartanggalempar memorymulai memorypilih tebakkatamulai33 tebakkatajawab33 arcadeskor tekitebakan tekijawab tekiperibahasa tekitokoh tekigunung tekikuliner tekipapan tekihadiah edukuismulai edukuisjawab edukuisbahasa edukuissejarah edukuisgeografi edukuisbudaya edukuisskor edukuispapan kartudeck kartubelajar33 kartujawab33 kartuulang33 kartustatistik33 mikromulai mikrolanjut mikroselesai".split(/\s+/);
	assert.equal(nama.length, 80);
	assert.equal(nama.every((n) => daftar.some((e) => e.command === n)), true);
	assert.equal(jumlahCase(), 1935);
});
