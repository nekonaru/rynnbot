import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "fs";
import { ringkasV29, statusV29, geografi, sejarah, bahasa, owner, keamanan, media } from "../lib/v29/indeks.js";
import { daftarCommandV2, jumlahCase } from "../lib/command-registry.js";

test("modul v29 tersedia", () => {
	assert.equal(statusV29().length, 6);
	assert.equal(ringkasV29([{ a: 1 }]).includes("a: 1"), true);
	assert.equal(ringkasV29(null), "");
});

test("geografi dan sejarah memakai data lokal", () => {
	assert.equal(Array.isArray(geografi.gunungCari("Merapi")), true);
	assert.equal(geografi.gunungDetail("Gunung Merapi") === null || typeof geografi.gunungDetail("Gunung Merapi") === "object", true);
	assert.equal(typeof geografi.gunungBanding("Merapi", "Semeru"), "object");
	assert.equal(typeof geografi.gunungAcak(), "object");
	assert.equal(Array.isArray(geografi.danauCari("Toba")), true);
	assert.equal(Array.isArray(geografi.pulauCari("Jawa")), true);
	assert.equal(Array.isArray(geografi.sungaiCari("Brantas")), true);
	assert.equal(Array.isArray(geografi.provinsiCari("Jawa")), true);
	assert.equal(Array.isArray(geografi.kotaCari("Jakarta")), true);
	assert.equal(Array.isArray(geografi.budayaCari("Batik")), true);
	assert.equal(Array.isArray(geografi.bahasaDaerahCari("Jawa")), true);
	assert.equal(Array.isArray(geografi.laguDaerahCari("Rasa")) || geografi.laguDaerahCari("Rasa") === null, true);
	assert.equal(Array.isArray(geografi.kulinerCari("nasi")), true);

	assert.equal(Array.isArray(sejarah.negaraCari("Indonesia")), true);
	assert.equal(typeof sejarah.negaraDetail("Indonesia"), "object");
	assert.equal(Array.isArray(sejarah.ibukotaCari("Jakarta")), true);
	assert.equal(Array.isArray(sejarah.mataUangCari("rupiah")), true);
	assert.equal(sejarah.mataUangKonversi("x", "y", 1), null);
	assert.equal(Array.isArray(sejarah.sejarahCari("1945")), true);
	assert.equal(Array.isArray(sejarah.sejarahTahun("1945")), true);
	assert.equal(Array.isArray(sejarah.tokohCari("Soekarno")), true);
	assert.equal(typeof sejarah.tokohDetail("Soekarno"), "object");
	assert.equal(typeof sejarah.hariBersejarahTanggal("17 Agustus"), "object");
	assert.equal(typeof sejarah.hariBersejarahHariIni(), "object");
	assert.equal(Array.isArray(sejarah.olahragaCari("sepak")), true);
});

test("bahasa dan owner aman", () => {
	assert.equal(Array.isArray(bahasa.peribahasaCari("padi")), true);
	assert.equal(typeof bahasa.peribahasaMakna("Bagai padi, kian berisi kian merunduk"), "object");
	assert.equal(typeof bahasa.peribahasaAcak(), "object");
	assert.equal(typeof bahasa.pantunBuat("halo"), "string");
	assert.equal(typeof bahasa.puisiBuat("halo"), "string");
	assert.equal(Array.isArray(bahasa.suratTemplat()), true);
	assert.equal(typeof bahasa.suratBuat("izin", "sakit"), "string");
	assert.equal(Array.isArray(bahasa.namaBayiCari("A")), true);
	assert.equal(Array.isArray(bahasa.namaBayiRekomendasi("A")), true);
	assert.equal(Array.isArray(bahasa.sinonimCari("senang")), true);
	assert.equal(Array.isArray(bahasa.antonimCari("senang")), true);
	assert.equal(Array.isArray(bahasa.singkatanCari("KTP")), true);
	assert.equal(typeof bahasa.kataAcak(), "string");
	assert.equal(typeof bahasa.kataStatistik({}), "object");
	assert.equal(bahasa.terjemahCepat("halo") === null || typeof bahasa.terjemahCepat("halo") === "string", true);

	const db = { users: {} };
	assert.equal(typeof owner.backupBuat(db), "object");
	assert.equal(typeof owner.backupVerifikasi(db), "object");
	assert.equal(Array.isArray(owner.backupDaftar(db)), true);
	assert.ok(owner.restoreUji(db, "x"));
	assert.equal(typeof owner.relayStatus(db), "object");
	assert.equal(typeof owner.deployStatus(db), "object");
	assert.equal(Array.isArray(owner.modeDaftar()), true);
	assert.equal(typeof owner.modePakai(db, "normal"), "object");
	assert.equal(typeof owner.modeSekarang(db), "object");
	assert.equal(typeof owner.cacheBersih(db), "object");
	assert.equal(Array.isArray(owner.logRingkas(db, 5)), true);
	assert.equal(Array.isArray(owner.logCari(db, "x")), true);
	assert.equal(typeof owner.diagnosaPenuh(globalThis, db), "object");
	assert.equal(typeof owner.waktuServer(globalThis), "object");
	assert.equal(typeof owner.papanOwner(db), "object");
});

test("keamanan dan media tidak menimpa data asli", () => {
	const db = { users: { a: { money: 10 } }, groups: {} };
	const u = db.users.a;
	assert.equal(Array.isArray(keamanan.aksesDaftar(db)), true);
	assert.equal(typeof keamanan.aksesCek(db, "menu"), "object");
	assert.equal(typeof keamanan.aksesAtur(db, "menu", "admin"), "object");
	assert.equal(Array.isArray(keamanan.blacklistDaftar(db)), true);
	assert.ok(keamanan.blacklistTambah(db, "b", "spam"));
	assert.ok(keamanan.blacklistLepas(db, "b"));
	assert.equal(Array.isArray(keamanan.whitelistDaftar(db)), true);
	assert.equal(Array.isArray(keamanan.filterDaftar(db, "c")), true);
	assert.ok(keamanan.filterTambah(db, "c", "kata"));
	assert.ok(keamanan.filterLepas(db, "c", "kata"));
	assert.equal(typeof keamanan.aturanGrup(db, "c"), "object");
	assert.equal(typeof keamanan.spamStatistik(db, "c"), "object");

	assert.equal(typeof media.ytInfo("https://x"), "object");
	assert.equal(Array.isArray(media.ytDaftarFormat()), true);
	assert.equal(typeof media.uploadInfo(), "object");
	assert.equal(Array.isArray(media.uploadRiwayat(u)), true);
	assert.equal(Array.isArray(media.konversiDaftar()), true);
	assert.equal(typeof media.konversiInfo("mp3"), "object");
	assert.equal(typeof media.gambarInfo("abc"), "object");
	assert.equal(Array.isArray(media.stikerPaket(u)), true);
	assert.ok(media.stikerTambah(u, "A", "buku"));
	assert.equal(typeof media.wallpaperTeks("halo"), "string");
	assert.equal(typeof media.kartuPosBuat("a", "halo"), "string");
	assert.equal(typeof media.mediaStatistik(u), "object");
	assert.equal(db.users.a.money, 10, "tidak ada perubahan saldo");
});

test("jalan alternatif modul v29 tidak melempar", () => {
	const nilai = [null, undefined, "", 0, -1, 1, [], {}, "abc"];
	const db = { users: {}, groups: {} };
	assert.doesNotThrow(() => {
		for (const v of nilai) {
			geografi.gunungCari(v);
			geografi.gunungDetail(v);
			geografi.gunungBanding(v, v);
			geografi.danauCari(v);
			geografi.pulauCari(v);
			geografi.sungaiCari(v);
			sejarah.negaraCari(v);
			sejarah.sejarahTahun(v);
			sejarah.mataUangKonversi(v, v, v);
			bahasa.peribahasaCari(v);
			bahasa.suratBuat(v, v);
			bahasa.terjemahCepat(v);
			owner.restoreUji(db, v);
			owner.modePakai(db, v);
			owner.logCari(db, v);
			keamanan.aksesCek(db, v);
			keamanan.blacklistTambah(db, v, v);
			keamanan.filterTambah(db, v, v);
			media.ytInfo(v);
			media.konversiInfo(v);
			media.stikerTambah({}, v, v);
		}
	});
	assert.equal(nilai.length, 9);
	const db2 = { users: {}, groups: {}, access: {} };
	assert.ok(keamanan.aksesAtur(db2, "menu", "admin"));
	assert.equal(typeof keamanan.aksesCek(db2, "menu"), "object");
	assert.ok(keamanan.blacklistTambah(db2, "x", "alasan"));
	assert.equal(typeof keamanan.spamStatistik(db2, "c"), "object");
	assert.equal(typeof media.ytInfo("bukan-url"), "object");
	assert.equal(typeof media.gambarInfo(null), "object");
	assert.equal(typeof owner.modePakai(db2, "tidak-ada"), "object");
	assert.equal(typeof owner.backupVerifikasi({ backup: [{ nama: "a" }] }), "object");
	assert.equal(typeof owner.logCari({ log: [{ teks: "halo" }] }, "halo"), "object");
	assert.equal(typeof media.konversiInfo("tidak-ada"), "object");
	for (const v of [null, "", "abc", 1, [], {}]) {
		bahasa.peribahasaCari(v);
		bahasa.peribahasaMakna(v);
		bahasa.pantunBuat(v);
		bahasa.puisiBuat(v);
		bahasa.suratBuat(v, v);
		bahasa.namaBayiCari(v);
		bahasa.namaBayiRekomendasi(v);
		bahasa.sinonimCari(v);
		bahasa.antonimCari(v);
		bahasa.singkatanCari(v);
		bahasa.terjemahCepat(v);
		owner.backupBuat({});
		owner.modeSekarang({});
		owner.cacheBersih({});
		owner.waktuServer(globalThis);
		keamanan.aksesDaftar({});
		keamanan.aksesCek({}, v);
		keamanan.filterDaftar({}, v);
		keamanan.spamStatistik({}, v);
		media.ytDaftarFormat();
		media.uploadInfo();
		media.konversiDaftar();
		media.mediaStatistik({});
	}
});

test("regresi review v29", () => {
	const h = fs.readFileSync("handler.js", "utf8");
	assert.match(h, /sejarahV29\.hariBersejarahTanggal\(mt\.join\(' '\)/);
	const cache = h.indexOf('case "cachebersihv29":');
	assert.match(h.slice(cache, cache + 200), /if \(!isCreator\)/);
	for (const c of ["blacklisttambah", "blacklistlepas"]) {
		const i = h.indexOf(`case "${c}":`);
		assert.match(h.slice(i, i + 400), /mt\[mt\.length - 1\] !== "confirm"/);
	}
	assert.equal(media.ytInfo("https://example.com/halo"), null);
	assert.notEqual(media.ytInfo("https://www.youtube.com/watch?v=dQw4w9WgXcQ"), null);
	assert.equal(owner.backupVerifikasi({ users: {}, groups: {} }).length >= 0, true);
	assert.equal(owner.deployStatus({}).versi === "0.0.0", false);
	const akses = keamanan.aksesDaftar({ access: { menu: "admin" }, accessV29: { baru: { role: "owner", at: 1 } } });
	assert.equal(akses.length, 2);
	const u = {};
	media.stikerTambah(u, "Paket", "buku");
	assert.equal(media.stikerPaket(u).length > 0, true);
	assert.ok(keamanan.filterTambah({ groups: {} }, "c", "judi"));
});

test("perintah v29 terdaftar di kategori baku", () => {
	const daftar = daftarCommandV2();
	const nama = "gunungcari gunungdetail gunungbanding gunungacak danaucari danaudetail pulaucari pulaudetail sungaicari sungaidetail provinsicari provinsidetail kotacari budayacari budayadetail bahasadaerahcari bahasadaerahdetail lagudaerahcari kulinercari kulinerdetail negaracari negaradetail ibukotacari matauangcari matauangkonversi sejarahcari sejarahtahun tokohcari tokohdetail haribersejarahtanggal haribersejarahhariini olahragacari olahragadetail peribahasacari peribahasamakna peribahasaacak pantunbaru puisibaru surattemplat suratbuat namabayicariv29 namabayirekomendasi sinonimcariv29 antonimcariv29 singkatancariv29 kataacak katastatistik terjemahcepat backupbuat backupverifikasiv29 backupdaftar restoreuji relaystatusv29 deploystatusv29 modedaftar modepakai modesekarang cachebersihv29 logringkasv29 logcari diagnosapenuhv29 waktuserver papanowner aksesdaftar aksescek aksesatur blacklistdaftar blacklisttambah blacklistlepas whitelistdaftar filterdaftar filtertambah filterlepas aturangrup spamstatistik ytinfo ytdaftarformat uploadinfo uploadriwayat konversidaftar konversiinfo gambarinfo stikerpaketv29 stikertambah wallpaperteksv29 kartuposbuat mediastatistik".split(/\s+/);
	assert.equal(nama.length, 87);
	assert.equal(nama.every((n) => daftar.some((e) => e.command === n)), true);
	assert.equal(jumlahCase(), 1714);
	assert.equal(daftar.some((e) => e.command === "gunungcari"), true);
	assert.equal(daftar.some((e) => e.command === "pantunbaru"), true);
	assert.equal(daftar.some((e) => e.command === "levelsyarat"), true);
});
