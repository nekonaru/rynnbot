import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "fs";
import { ringkasV30, statusV30, antrean, proses, cache, log, quest, saldo, data, waktu, state } from "../lib/v30/indeks.js";
import { daftarCommandV2, jumlahCase } from "../lib/command-registry.js";

test("modul v30 tersedia", () => {
	assert.equal(statusV30().length, 9);
	assert.equal(ringkasV30([{ a: 1 }]).includes("a: 1"), true);
	assert.equal(ringkasV30(null), "");
});

test("antrean dan proses", () => {
	const db = { users: {} };
	const a = antrean.antreanTambah(db, "cek", {});
	assert.ok(a);
	assert.equal(Array.isArray(antrean.antreanLihat(db)), true);
	assert.equal(typeof antrean.antreanJalan(db, a.id), "object");
	assert.equal(typeof antrean.antreanJeda(db, a.id), "object");
	assert.equal(typeof antrean.antreanLanjut(db, a.id), "object");
	assert.equal(typeof antrean.antreanStatistik(db), "object");
	assert.ok(antrean.antreanHapus(db, a.id));
	assert.equal(antrean.antreanUji(db, a.id), null);

	assert.ok(proses.prosesTambah(db, "bot", "utama"));
	assert.equal(typeof proses.prosesCek(db, "bot"), "object");
	assert.equal(typeof proses.prosesStatistik(db), "object");
	assert.equal(typeof proses.prosesUji(db, "bot"), "object");
	assert.ok(proses.prosesLepas(db, "bot"));
	assert.equal(typeof proses.jalurCek("db/aman.json"), "object");
	assert.equal(typeof proses.jalurBersih("../jejak"), "string");
	assert.equal(Array.isArray(proses.jalurDaftar(db)), true);
});

test("cache log dan quest", () => {
	const db = { users: { a: { money: 10 } }, groups: {} };
	const u = db.users.a;
	assert.equal(typeof cache.cacheInfo(db), "object");
	assert.equal(typeof cache.cacheUkuran(db), "number");
	assert.equal(Array.isArray(cache.cacheKunci(db)), true);
	assert.ok(log.logTambahV30(db, "tes", "detail"));
	assert.equal(Array.isArray(log.logRingkasV30(db, 5)), true);
	assert.equal(Array.isArray(log.logCariV30(db, "tes")), true);
	assert.equal(typeof log.logEksporV30(db), "string");
	assert.equal(typeof log.logStatistikV30(db), "object");
	assert.equal(typeof cache.logRingkasV30(db, 5), "object");
	assert.equal(typeof cache.logCariV30(db, "tes"), "object");
	assert.equal(typeof cache.logEkspor(db), "string");
	assert.equal(typeof cache.logStatistik(db), "object");

	assert.equal(typeof quest.questLihat(u), "object");
	assert.ok(quest.questTandai(u, "harian"));
	assert.equal(typeof quest.questKlaim(u, db, "a", "harian"), "object");
	assert.equal(Array.isArray(quest.questHarian(u)), true);
	assert.equal(Array.isArray(quest.questMingguan(u)), true);
	assert.equal(Array.isArray(quest.questPapan(db)), true);
	assert.equal(Array.isArray(quest.questHadiah()), true);
	assert.equal(typeof quest.questStatistik(u), "object");
});

test("saldo data waktu dan state", () => {
	const db = { users: { a: { money: 100, limit: 3, poin: 5, tabungan: 0 } }, groups: {} };
	const u = db.users.a;
	assert.equal(typeof saldo.saldoRingkas(u), "object");
	assert.equal(typeof saldo.saldoDetail(u, "money"), "object");
	assert.ok(saldo.saldoPindah(db, "a", "money", "tabungan", 10));
	assert.equal(Array.isArray(saldo.saldoRiwayat(db, "money")), true);
	assert.equal(Array.isArray(saldo.saldoRekap(db, "money")), true);
	assert.equal(Array.isArray(saldo.saldoRekonsiliasi(db)), true);
	assert.equal(typeof saldo.saldoLimit(u), "object");
	assert.equal(typeof saldo.saldoPoin(u), "object");

	assert.equal(Array.isArray(data.dataSumber()), true);
	assert.equal(Array.isArray(data.dataCari("air")), true);
	assert.equal(typeof data.dataDetail("data-v23"), "object");
	assert.equal(typeof data.dataAcak(), "object");
	assert.equal(typeof data.dataStatistik(), "object");
	assert.equal(typeof data.dataValidasi(), "object");
	assert.equal(Array.isArray(data.dataDuplikat()), true);
	assert.equal(typeof data.dataEkspor(), "string");

	assert.equal(typeof waktu.waktuLokal(), "object");
	assert.equal(typeof waktu.waktuServer(), "object");
	assert.equal(Array.isArray(waktu.waktuZona()), true);
	assert.equal(Array.isArray(waktu.jadwalInternal(db)), true);
	const j = waktu.jadwalTambah(db, "cek", Date.now());
	assert.ok(j);
	assert.equal(typeof waktu.jadwalStatus(db), "object");
	assert.equal(typeof waktu.jadwalUji(db, j.id), "object");
	assert.ok(waktu.jadwalHapus(db, j.id));

	assert.equal(Array.isArray(state.stateDaftar(db)), true);
	assert.equal(typeof state.stateUkuran(db), "object");
	assert.equal(typeof state.stateBersih(db), "object");
	assert.equal(typeof state.stateUji(db), "object");
	assert.equal(typeof state.stateBatas(), "object");
	assert.equal(Array.isArray(state.stateRiwayat(db)), true);
	assert.equal(Array.isArray(state.statePapan(db)), true);
	assert.equal(Array.isArray(state.stateAudit(db)), true);
});

test("jalan alternatif modul v30 tidak melempar", () => {
	const nilai = [null, undefined, "", 0, -1, 1, [], {}, "abc"];
	const db = { users: {}, groups: {} };
	assert.doesNotThrow(() => {
		for (const v of nilai) {
			antrean.antreanTambah(db, v, v);
			antrean.antreanJalan(db, v);
			proses.prosesCek(db, v);
			proses.jalurCek(v);
			cache.cacheHapus(db, v);
			log.logCariV30(db, v);
			quest.questTandai({}, v);
			saldo.saldoDetail({}, v);
			saldo.saldoPindah(db, v, v, v, v);
			data.dataCari(v);
			data.dataDetail(v);
			waktu.jadwalTambah(db, v, v);
			waktu.jadwalUji(db, v);
			state.stateBersih(db);
			antrean.antreanLihat(db);
			antrean.antreanJeda(db, v);
			antrean.antreanLanjut(db, v);
			antrean.antreanUji(db, v);
			proses.prosesLepas(db, v);
			proses.prosesStatistik(db);
			cache.cacheInfo(db);
			cache.cacheKunci(db);
			log.logAmbilV30(db, v);
			log.logBersihV30(db, v);
			quest.questPapan(db);
			saldo.saldoRiwayat(db, v);
			saldo.saldoRekap(db, v);
			data.dataStatistik();
			data.dataValidasi();
			waktu.jadwalStatus(db);
			state.stateUji(db);
			state.stateBatas();
			state.statePapan(db);
			state.stateAudit(db);
		}
	});
	assert.equal(nilai.length, 9);
});

test("regresi review v30", () => {
	const h = fs.readFileSync("handler.js", "utf8");
	for (const c of ["saldopindah", "proseslepas", "questklaim", "antreanhapus", "cachehapus", "jadwalhapus", "statebersihv30"]) {
		const idx = h.indexOf(`case "${c}":`);
		assert.match(h.slice(idx, idx + 500), /confirm/);
	}
	assert.equal(h.includes(".statebersih confirm"), false);
	assert.equal(requireFs("scripts/audit-internal.js").includes("typeof modul"), true);
	assert.equal(requireFs("scripts/audit-deskripsi.js").includes("v30.size < 64"), true);
	assert.equal(saldo.saldoPindah({ users: { x: { limit: 5 } } }, "x", "limit", "money", 1), null);
	assert.equal(typeof state.stateAudit({ users: { a: {} } }).length, "number");
	const dbAudit = { logV30: [] };
	assert.equal(typeof cache.logStatistik(dbAudit), "object");
	assert.equal(typeof cache.logEkspor(dbAudit), "string");
	assert.equal(state.stateBersih({ stateV30: [{ dicatat: true, at: Date.now() - 99999999 }] }).dihapus, 1);
});

function requireFs(path) { return fs.readFileSync(path, "utf8"); }

test("perintah v30 terdaftar di kategori baku", () => {
	const daftar = daftarCommandV2();
	const nama = "antreantambah antreanlihat antreanjalan antreanjeda antreanlanjut antreanhapus antreanstatistik antreanuji prosescek prosestambah proseslepas prosesstatistik prosesuji jalurcek jalurbbersih jalurdftar cacheinfov30 cacheukuran cachekunci cachehapus logringkasv30 logcariv30 logeksporv30 logstatistik questlihat questtandai questklaim questharian questminggu questpapan questhadiah queststatistik saldoringkas saldodetail saldopindah saldoriwayat saldorekap saldorekonsiliasi saldolimit saldopoin datasumberv30 datacari datadetail dataacak datastatistik datavalidasiv30 dataduplikat dataeksporv30 waktulokal waktuserver30 waktuzona jadwalinternal jadwaltambah jadwalhapus jadwalstatus jadwaluji statedaftar stateukuran statebersihv30 stateuji statebatas stateriwayat statepapan stateaudit".split(/\s+/);
	assert.equal(nama.length, 64);
	assert.equal(nama.every((n) => daftar.some((e) => e.command === n)), true);
	assert.equal(jumlahCase(), 1714);
});
