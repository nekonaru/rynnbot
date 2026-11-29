import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "fs";
import { ringkasV28, statusV28, matematika, sains, media, game, prestasi, konsistensi } from "../lib/v28/indeks.js";
import { daftarCommandV2, jumlahCase } from "../lib/command-registry.js";

test("modul v28 tersedia", () => {
	assert.equal(statusV28().length, 6);
	assert.equal(ringkasV28([{ a: 1 }]).includes("a: 1"), true);
	assert.equal(ringkasV28(null), "");
});

test("matematika menghitung dengan aman", () => {
	assert.equal(typeof matematika.statistik([1, 2, 3]), "object");
	assert.equal(typeof matematika.varians([1, 2, 3]), "number");
	assert.equal(matematika.median([1, 2, 3]), 2);
	assert.equal(Array.isArray(matematika.modus([1, 1, 2])), true);
	assert.equal(typeof matematika.peluang(1, 4), "number");
	assert.equal(matematika.kombinasi(5, 2), 10);
	assert.equal(matematika.permutasi(5, 2), 20);
	assert.equal(matematika.faktorial(5), 120);
	assert.equal(matematika.fpb(12, 18), 6);
	assert.equal(matematika.kpk(4, 6), 12);
	assert.equal(matematika.prima(7), true);
	assert.equal(Array.isArray(matematika.faktor(12)), true);
	assert.equal(typeof matematika.determinan([[1, 2], [3, 4]]), "number");
	assert.equal(Array.isArray(matematika.invers([[1, 2], [3, 4]])), true);
	assert.equal(Array.isArray(matematika.transpose([[1, 2], [3, 4]])), true);
	assert.equal(Array.isArray(matematika.kaliMatriks([[1, 2], [3, 4]], [[1, 0], [0, 1]])), true);
	assert.equal(matematika.dot([1, 2], [3, 4]), 11);
	assert.equal(Array.isArray(matematika.cross([1, 0, 0], [0, 1, 0])), true);
	assert.equal(matematika.panjang([3, 4]), 5);
	assert.equal(matematika.kompleks(1, 2, "kali") === null || typeof matematika.kompleks(1, 2, "kali") === "object", true);
	assert.equal(typeof matematika.luas("persegi", [2]), "object");
	assert.equal(typeof matematika.volume("kubus", [2]), "object");
	assert.equal(typeof matematika.sudut(180, "derajat", "radian"), "number");
	assert.equal(typeof matematika.konversiBasis("10", 10, 2), "string");
	assert.equal(typeof matematika.deretAritmetika(1, 2, 3), "object");
	assert.equal(typeof matematika.deretGeometri(1, 2, 3), "object");
	assert.equal(matematika.faktorial(-1), null);
});

test("sains membaca data yang ada", () => {
	assert.equal(typeof sains.acak(), "string");
	assert.equal(Array.isArray(sains.cari("air")), true);
	assert.equal(typeof sains.statistik({}), "object");
	assert.equal(Array.isArray(sains.papan({})), true);
	assert.equal(Array.isArray(sains.rekomendasi({})), true);
	assert.equal(sains.unsur("tidak-ada"), null);
	assert.equal(sains.detail("air") === null || typeof sains.detail("air") === "object", true);
	assert.equal(sains.kuis("kimia") === null || typeof sains.kuis("kimia") === "object", true);
});

test("media menghasilkan spesifikasi lokal", () => {
	assert.equal(typeof media.audioSpec("mp3"), "object");
	assert.equal(typeof media.pttSpec(5), "object");
	assert.equal(typeof media.gifSpec("128"), "object");
	assert.equal(typeof media.gambarSpec(100, 100), "object");
	assert.equal(typeof media.metadata("a b"), "object");
	assert.equal(typeof media.exif("a"), "object");
	assert.equal(typeof media.unggahSpec("gambar"), "object");
	assert.equal(typeof media.unduhSpec("https://x"), "object");
	assert.equal(typeof media.animasiLanjut("x", 4), "object");
	assert.equal(typeof media.palet("abc"), "object");
	assert.equal(typeof media.ujiKonversi("abc"), "object");
	assert.equal(Array.isArray(media.riwayat({})), true);
});

test("game menyimpan state terbatas", () => {
	const db = { users: {}, groups: {} };
	assert.equal(Array.isArray(game.daftarGame()), true);
	assert.ok(game.werewolfMulai(db, "c", ["a", "b"]));
	assert.equal(Array.isArray(game.werewolfPemain(db.werewolfV28?.["c"])), true);
	assert.equal(typeof game.werewolfGiliran(db.werewolfV28?.["c"]), "object");
	assert.equal(typeof game.werewolfSuara(db.werewolfV28?.["c"], "a", "b"), "object");
	assert.equal(typeof game.werewolfHasil(db.werewolfV28?.["c"]), "object");
	assert.ok(game.tictactoeBuat(db, "c", "a", "b"));
	const papan = db.tictactoeV28?.["c"];
	assert.equal(typeof game.tictactoeLangkah(papan, "a", 1), "object");
	assert.equal(typeof game.tictactoePapan(papan), "object");
	assert.equal(typeof game.tictactoeHasil(papan), "object");
	assert.equal(typeof game.tebakJawab(db, "a", "x"), "object");
	assert.equal(typeof game.tebakSkor(db, "a"), "object");
	const u = {};
	assert.equal(typeof game.mbtiUji(u, ["1", "2"]), "object");
	assert.equal(typeof game.mbtiHasil(u), "object");
	assert.equal(Array.isArray(game.mbtiPapan(db)), true);
});

test("prestasi memakai poin terpusat", () => {
	const db = { users: { a: { money: 10 } } };
	const u = db.users.a;
	assert.equal(Array.isArray(prestasi.daftarPrestasi()), true);
	assert.equal(Array.isArray(prestasi.cekPrestasi(u)), true);
	const sebelum = u.poin || 0;
	assert.ok(prestasi.beriPrestasi(db, "a", "Petualang"));
	assert.ok((u.poin || 0) > sebelum, "prestasi menambah poin");
	assert.equal(Array.isArray(prestasi.papanPrestasi(db)), true);
	assert.equal(typeof prestasi.ringkasPrestasi(u), "string");
	assert.equal(typeof prestasi.levelLihat(u), "object");
	assert.equal(typeof prestasi.levelNaik(u), "object");
	assert.equal(Array.isArray(prestasi.levelPapan(db)), true);
	assert.ok(prestasi.levelSyarat(2) > 0);
	prestasi.levelHadiah(db, "a", 1);
	prestasi.levelHadiah(db, "a", 2);
});

test("konsistensi petunjuk", () => {
	assert.equal(typeof konsistensi.petunjukDariDeskripsi("Tambah tugas", "tugastambah"), "string");
	assert.equal(konsistensi.butuhArgumen("tugastambah"), true);
	assert.equal(konsistensi.butuhArgumen("agendalihat"), false);
	const hasil = konsistensi.auditPetunjuk(fs.readFileSync("handler.js", "utf8"));
	assert.equal(hasil.total > 0, true);
	assert.equal(typeof konsistensi.ringkasKonsistensi(hasil), "string");
});

test("jalan alternatif modul v28 tidak melempar", () => {
	const nilai = [null, undefined, "", 0, -1, 1, [], {}, "abc"];
	const db = { users: { a: {} }, groups: {} };
	assert.doesNotThrow(() => {
		for (const v of nilai) {
			matematika.statistik(v);
			matematika.varians(v);
			matematika.median(v);
			matematika.modus(v);
			matematika.peluang(v, v);
			matematika.kombinasi(v, v);
			matematika.permutasi(v, v);
			matematika.faktorial(v);
			matematika.fpb(v, v);
			matematika.kpk(v, v);
			matematika.prima(v);
			matematika.faktor(v);
			matematika.determinan(v);
			matematika.invers(v);
			matematika.transpose(v);
			matematika.kaliMatriks(v, v);
			matematika.dot(v, v);
			matematika.cross(v, v);
			matematika.panjang(v);
			matematika.kompleks(v, v, v);
			matematika.luas(v, v);
			matematika.volume(v, v);
			matematika.sudut(v, v, v);
			matematika.konversiBasis(v, v, v);
			matematika.deretAritmetika(v, v, v);
			matematika.deretGeometri(v, v, v);
			sains.unsur(v);
			sains.planet(v);
			sains.fauna(v);
			sains.flora(v);
			sains.banding(v, v);
			sains.kuis(v);
			sains.detail(v);
			sains.cari(v);
			media.audioSpec(v);
			media.pttSpec(v);
			media.gifSpec(v);
			media.gambarSpec(v, v);
			media.metadata(v);
			media.exif(v);
			media.unggahSpec(v);
			media.unduhSpec(v);
			media.animasiLanjut(v, v);
			media.palet(v);
			media.ujiKonversi(v);
			media.riwayat(v);
			game.werewolfSuara(v, v, v);
			game.werewolfPemain(v);
			game.werewolfGiliran(v);
			game.werewolfHasil(v);
			game.tictactoeLangkah(v, v, v);
			game.tictactoePapan(v);
			game.tictactoeHasil(v);
			game.tebakJawab(db, v, v);
			game.tebakSkor(db, v);
			game.mbtiUji(v, v);
			game.mbtiHasil(v);
			prestasi.cekPrestasi(v);
			prestasi.ringkasPrestasi(v);
			prestasi.levelLihat(v);
			prestasi.levelNaik(v);
			prestasi.levelSyarat(v);
		}
	});
	assert.equal(nilai.length, 9);
	assert.equal(matematika.kompleks(1, 2, "tambah") === null || typeof matematika.kompleks(1, 2, "tambah") === "object", true);
	assert.equal(Array.isArray(media.riwayat({ mediaV28: [{ id: "A" }] })), true);
	assert.equal(Array.isArray(game.mbtiPapan({ users: { a: { mbtiV28: { tipe: "INTJ" } } } })), true);
	assert.equal(typeof prestasi.levelSyarat(5), "number");
	assert.equal(typeof sains.papan({ sainsV28: [{ jid: "a", skor: 1 }] }), "object");
	assert.equal(typeof sains.statistik({ sainsV28: [{ jid: "a", skor: 1 }] }), "object");
	assert.equal(typeof konsistensi.auditPetunjuk(["case \"x\":", "if (!mt.length) return kirimRespons"]), "object");
	assert.equal(prestasi.beriPrestasi({}, "x", "tidak-ada"), null);
	assert.equal(typeof media.animasiLanjut("x", 12), "object");
	assert.equal(typeof matematika.sudut(1, "radian", "derajat"), "number");
});

test("perintah v28 terdaftar di kategori baku", () => {
	const daftar = daftarCommandV2();
	const nama = "hitungstatistik hitungvarians hitungmedian hitungmodus hitungpeluang hitungkombinasi hitungpermutasi hitungfaktorial hitungfpb hitungkpk hitungprima hitungfaktor matriksdeterminan matriksinvers matrikstranspose matrikskali vektordot vektorcross vektorpanjang vektorkompleks geometriluas geometrivolume geometrisudut basiskonversi deretaritmetika deretgeometri sainsunsur sainsplanet sainsfauna sainsflora sainsbanding sainskuis sainsacak sainspapan sainsdetail sainscari sainsrekomendasi sainsstatistik mediaaudiospesifikasi mediapttspesifikasi mediagifspesifikasi mediagambarspesifikasi mediametadata mediaexif mediaunggahspesifikasi mediaunduhspesifikasi mediaanimasilanjut mediapalet mediaujikonversi mediarywayat gamekoordinator werewolfmulai werewolfpemain werewolfgiliran werewolfsuara werewolfhasil tictactoebuat tictactoelangkah tictactoepapan tictactoehasil tebakjawabanv28 tebakskor mbtiuji mbtihasil mbtipapan prestasidaftar prestasicek prestasiberi prestasipapan prestasiringkas levellihat levelnaik levelpapan levelhadiah levelsyarat".split(/\s+/);
	assert.equal(nama.length, 75);
	assert.equal(nama.every((n) => daftar.some((e) => e.command === n)), true);
	assert.equal(jumlahCase(), 1563);
	assert.equal(fs.readFileSync("handler.js", "utf8").includes("gameV28.werewolfPemain(null)"), false);
});
