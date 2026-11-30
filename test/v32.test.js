import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "fs";
import { ringkasV32, statusV32, progres, skor, belajar, ekonomi, komunitas, media, sistem, asisten, lapor } from "../lib/v32/indeks.js";
import { daftarCommandV2, jumlahCase } from "../lib/command-registry.js";

test("modul v32 tersedia", () => {
	assert.equal(statusV32().length, 9);
	assert.equal(ringkasV32([{ a: 1 }]).includes("a: 1"), true);
	assert.equal(ringkasV32(null), "");
});

test("progres skor dan belajar", () => {
	const u = { money: 100, poin: 20 };
	const db = { users: { a: u }, groups: {} };
	assert.equal(typeof progres.progresLihat(u, db), "object");
	assert.equal(typeof progres.progresRincian(u), "object");
	assert.equal(typeof progres.progresTarget(u), "object");
	assert.equal(typeof progres.progresHadiah(u), "object");
	assert.equal(typeof progres.progresPapan(db), "object");
	assert.equal(typeof progres.progresRiwayat(u), "object");
	assert.equal(typeof progres.progresStatistik(u), "object");

	assert.equal(typeof skor.skorGabungan(db, "a"), "object");
	assert.equal(typeof skor.skorSumber(u), "object");
	assert.equal(Array.isArray(skor.skorPapanTerpadu(db)), true);
	assert.equal(typeof skor.skorMusim(db, "a"), "object");
	assert.equal(typeof skor.ligaKlasemen(db, "c"), "object");
	assert.equal(typeof skor.ligaJadwal(db, "c"), "object");
	assert.equal(typeof skor.ligaTransfer(db, "c", "a", "b", "x"), "object");
	assert.equal(typeof skor.ligaJuara(db, "c"), "object");

	assert.equal(typeof belajar.belajarJalur(u, db), "object");
	assert.equal(typeof belajar.belajarMateri(db, "air"), "object");
	assert.equal(typeof belajar.belajarKuis(db, "ipa"), "object");
	assert.equal(typeof belajar.belajarNilai(u), "object");
	assert.equal(typeof belajar.belajarSertifikat(u), "object");
	assert.equal(typeof belajar.kartuStatistik(u), "object");
	assert.equal(typeof belajar.kartuLanjut(u), "object");
	assert.equal(typeof belajar.bahasaHarian(), "object");
});

test("ekonomi komunitas dan media", () => {
	const u = { money: 100, poin: 5 };
	const db = { users: { a: u }, groups: {} };
	assert.equal(typeof ekonomi.ekonomiRingkas(u), "object");
	assert.equal(Array.isArray(ekonomi.ekonomiArus(db, "money")), true);
	assert.equal(typeof ekonomi.ekonomiProyeksi(u, 30), "object");
	assert.equal(typeof ekonomi.ekonomiUtang(db, "a"), "object");
	assert.equal(typeof ekonomi.ekonomiAsuransi(db, "a"), "object");
	assert.equal(typeof ekonomi.ekonomiPajak(db, "a"), "object");
	assert.equal(typeof ekonomi.ekonomiKoperasi(db, "c", "a"), "object");
	assert.equal(typeof ekonomi.ekonomiRekap(db, "a"), "object");

	assert.equal(typeof komunitas.komunitasPapan(db, "c"), "object");
	assert.equal(typeof komunitas.komunitasAnggota(db, "c"), "object");
	assert.equal(typeof komunitas.komunitasReputasi(db, "a"), "object");
	assert.equal(typeof komunitas.komunitasProyek(db, "c"), "object");
	assert.equal(typeof komunitas.komunitasSurvei(db, "c"), "object");
	assert.equal(typeof komunitas.komunitasApresiasi(db, "c"), "object");
	assert.equal(typeof komunitas.komunitasAturan(db, "c"), "object");
	assert.equal(typeof komunitas.komunitasStatistik(db, "c"), "object");

	assert.equal(typeof media.mediaPapan(db), "object");
	assert.equal(typeof media.mediaAlbum(u), "object");
	assert.equal(typeof media.mediaStiker(u), "object");
	assert.equal(typeof media.mediaFavorit(u), "object");
	assert.equal(typeof media.mediaKartu(u), "object");
	assert.equal(typeof media.mediaAnimasi(u), "object");
	assert.equal(typeof media.mediaKonversi(), "object");
	assert.equal(typeof media.mediaStatistik(u), "object");
});

test("sistem asisten dan lapor", () => {
	const u = { money: 10 };
	const db = { users: { a: u }, groups: {} };
	assert.equal(typeof sistem.sistemGambaran(globalThis, db), "object");
	assert.equal(typeof sistem.sistemKesehatan(globalThis, db), "object");
	assert.equal(typeof sistem.sistemModul(), "object");
	assert.equal(typeof sistem.sistemState(db), "object");
	assert.equal(typeof sistem.sistemAntrean(db), "object");
	assert.equal(typeof sistem.sistemOtomasi(db), "object");
	assert.equal(typeof sistem.sistemBackup(db), "object");
	assert.equal(typeof sistem.sistemLaporan(globalThis, db), "object");

	assert.equal(typeof asisten.asistenRingkas(u, db), "object");
	assert.equal(typeof asisten.asistenSaran(u, db), "object");
	assert.equal(typeof asisten.asistenRencana(u, db), "object");
	assert.ok(asisten.asistenCatat(u, "halo"));
	assert.ok(asisten.asistenPengingat(u, "besok"));
	assert.equal(typeof asisten.asistenPersona(u), "object");
	assert.equal(typeof asisten.asistenKuota(u), "object");
	assert.equal(typeof asisten.asistenRiwayat(u), "object");

	assert.equal(typeof lapor.laporHarian(db, "a"), "object");
	assert.equal(typeof lapor.laporMingguan(db, "a"), "object");
	assert.equal(typeof lapor.laporBulanan(db, "a"), "object");
	assert.equal(typeof lapor.laporEkspor(db, "a"), "string");
	assert.equal(Array.isArray(lapor.cariSemua("air")), true);
	assert.equal(Array.isArray(lapor.cariPerintah("menu")), true);
	assert.equal(Array.isArray(lapor.cariData("Gunung")), true);
	assert.equal(Array.isArray(lapor.cariAksi("pengumuman")), true);
});

test("jalan alternatif modul v32 tidak melempar", () => {
	const nilai = [null, undefined, "", 0, -1, 1, [], {}, "abc"];
	const db = { users: {}, groups: {} };
	assert.doesNotThrow(() => {
		for (const v of nilai) {
			progres.progresLihat({}, db);
			progres.progresTarget({});
			skor.skorGabungan(db, v);
			skor.ligaTransfer(db, v, v, v, v);
			belajar.belajarMateri(db, v);
			belajar.belajarKuis(db, v);
			ekonomi.ekonomiArus(db, v);
			ekonomi.ekonomiProyeksi({}, v);
			komunitas.komunitasPapan(db, v);
			komunitas.komunitasReputasi(db, v);
			media.mediaAlbum({});
			media.mediaFavorit({});
			sistem.sistemGambaran(globalThis, db);
			sistem.sistemState(db);
			asisten.asistenCatat({}, v);
			asisten.asistenPersona({});
			lapor.cariSemua(v);
			lapor.cariAksi(v);
		}
	});
	assert.equal(nilai.length, 9);
	const kaya = {
		users: { a: { money: 100, poin: 50, skor: 10, skorBelajar: 8, questV30: { poin: 5 }, prestasiV28: { a: 1 }, mediaV26: [{ id: "A" }], paketStiker: { P: { stiker: ["x"] } }, favoritV31: { makan: ["nasi"] }, kursusV27: { a: 1 }, kartuV25: { a: 1 } } },
		groups: { c: { anggota: ["a"], peraturan: ["aturan"], proyekGrup: { p: { tugas: [] } }, surveiV27: { s: { opsi: [] } } } },
		transaksiLog: [{ field: "money", nominal: 5, sumber: "x", at: Date.now() }],
		utangV25: { a: { x: { nama: "x", sisa: 5 } } },
		prestasiV28: { a: { jumlah: 1 } },
	};
	const ukaya = kaya.users.a;
	progres.progresLihat(ukaya, kaya);
	progres.progresRincian(ukaya);
	progres.progresTarget(ukaya);
	progres.progresHadiah(ukaya);
	progres.progresRiwayat(ukaya);
	progres.progresStatistik(ukaya);
	skor.skorGabungan(kaya, "a");
	skor.skorSumber(ukaya);
	skor.skorPapanTerpadu(kaya);
	skor.skorMusim(kaya, "a");
	skor.ligaKlasemen(kaya, "c");
	skor.ligaJadwal(kaya, "c");
	skor.ligaJuara(kaya, "c");
	belajar.belajarJalur(ukaya, kaya);
	belajar.belajarNilai(ukaya);
	belajar.belajarSertifikat(ukaya);
	belajar.kartuStatistik(ukaya);
	ekonomi.ekonomiRingkas(ukaya);
	ekonomi.ekonomiArus(kaya, "money");
	ekonomi.ekonomiUtang(kaya, "a");
	ekonomi.ekonomiAsuransi(kaya, "a");
	ekonomi.ekonomiRekap(kaya, "a");
	komunitas.komunitasPapan(kaya, "c");
	komunitas.komunitasAnggota(kaya, "c");
	komunitas.komunitasProyek(kaya, "c");
	komunitas.komunitasSurvei(kaya, "c");
	komunitas.komunitasStatistik(kaya, "c");
	media.mediaPapan(kaya);
	media.mediaAlbum(ukaya);
	media.mediaStiker(ukaya);
	media.mediaFavorit(ukaya);
	media.mediaKartu(ukaya);
	media.mediaStatistik(ukaya);
	for (const v of [null, "", "abc", 1, [], {}]) {
		progres.progresRincian({});
		progres.progresPapan(db);
		progres.progresKlaim({}, db, "a");
		skor.skorSumber({});
		skor.skorPapanTerpadu(db);
		skor.ligaKlasemen(db, v);
		skor.ligaJadwal(db, v);
		skor.ligaJuara(db, v);
		belajar.belajarNilai({});
		belajar.belajarSertifikat({});
		belajar.kartuStatistik({});
		belajar.bahasaHarian();
		ekonomi.ekonomiRingkas({});
		ekonomi.ekonomiUtang(db, v);
		ekonomi.ekonomiAsuransi(db, v);
		ekonomi.ekonomiRekap(db, v);
		komunitas.komunitasAnggota(db, v);
		komunitas.komunitasProyek(db, v);
		komunitas.komunitasSurvei(db, v);
		komunitas.komunitasStatistik(db, v);
		media.mediaPapan(db);
		media.mediaKonversi();
		media.mediaStatistik({});
		sistem.sistemKesehatan(globalThis, db);
		sistem.sistemModul();
		sistem.sistemAntrean(db);
		sistem.sistemLaporan(globalThis, db);
		asisten.asistenSaran({}, db);
		asisten.asistenRencana({}, db);
		asisten.asistenKuota({});
		asisten.asistenRiwayat({});
		lapor.laporHarian(db, v);
		lapor.cariSemua(v);
		lapor.cariData(v);
	}
});

test("perintah v32 terdaftar", () => {
	const daftar = daftarCommandV2();
	const nama = "progreslihat progresrincian progrestarget progreshadiah progresklaim progrespapan progresriwayat progresstatistik skorgabungan skorsumber skorpapantepadu skormusim32 ligaklasemen ligajadwal ligatransfer ligajuara belajarjalur32 belajarmateri32 belajarkuis32 belajarnilai32 belajarsertifikat32 kartustatistik32 kartulanju bahasaharian32 ekonomiringkas ekonomiarus ekonomiproyek ekonomiutang ekonomiasuransi ekonomipajak ekonomikoperasi ekonomirekap komunitaspapan komunitasanggota komunitasreputasi komunitasproyek komunitassurvei komunitasapresiasi komunitasaturan komunitasstatistik32 mediapapan mediaalbum mediastiker32 mediafavorit32 mediakartu32 mediaanimasi32 mediakonversi mediastatistik32 sistemgambaran sistemkesehatan sistemmodul sistemstate sistemantrean sistemotomasi sistembackup sistemlaporan asistenringkas asistensaran asistenrencana asistencatat asistenpengingat asistenpersona asistenkuota asistenriwayat laporharian32 lapormingguan32 laporbulanan32 laporekspor32 carisemua cariperintah32 caridata32 cariaksi".split(/\s+/);
	assert.equal(nama.length, 72);
	assert.equal(nama.every((n) => daftar.some((e) => e.command === n)), true);
	assert.equal(jumlahCase(), 1855);
});
