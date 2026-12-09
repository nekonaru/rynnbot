import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "fs";
import {
	satuan, tanggal, tekslanjut, matematika, fisika, kimia, gizi,
	tebak, keuangan, warung, efek, sandi, klub, voting, catatan, statistikku,
	hadiah, kuisData, statusV40,
} from "../lib/v40/indeks.js";
import { daftarCommandV2, jumlahCase } from "../lib/command-registry.js";
import { resolusiAksi } from "../lib/menu-aksi.js";

function dbBaru() {
	return { users: { "a@s.whatsapp.net": { money: 0, limit: 5, poin: 0 } }, warungV40: {}, klubV40: {}, votingV40: {}, catatanV40: {} };
}

test("v40 terdaftar", () => {
	const nama = daftarCommandV2().map((e) => e.command);
	for (const base of ["satuan", "tanggal", "matematika", "fisika", "kimia", "gizi", "kuisdata", "keuangan", "warung", "efek", "sandi", "klub", "voting", "catatan", "statistikku"]) {
		assert.ok(nama.includes(base), base);
	}
	assert.equal(jumlahCase(), 2734);
	assert.equal(statusV40().length, 17);
});

test("router aksi spasi v40", () => {
	assert.deepEqual(resolusiAksi("satuan", ["suhu", "30", "c", "f"]), { command: "satuansuhu", args: ["30", "c", "f"] });
	assert.deepEqual(resolusiAksi("teks", ["pascal", "halo", "dunia"]), { command: "tekspascal", args: ["halo", "dunia"] });
	assert.deepEqual(resolusiAksi("kuisdata", ["planet"]), { command: "kuisdataplanet", args: [] });
	assert.equal(resolusiAksi("tanggal", []), null);
});

test("konversi satuan", () => {
	assert.match(satuan.jalankan("satuansuhu", "30 c f"), /86/);
	assert.match(satuan.jalankan("satuanpanjang", "1 km m"), /1\.000 m/);
	assert.match(satuan.jalankan("satuanwaktu", "2 jam menit"), /120/);
	assert.match(satuan.jalankan("satuan", ""), /Aksi/);
	assert.match(satuan.jalankan("satuanberat", "1 kg xyz"), /tidak dikenal/);
	assert.match(satuan.jalankan("satuanberat", "abc kg g"), /angka/);
	assert.equal(satuan.daftarSatuan().length, 11);
});

test("tanggal", () => {
	assert.match(tanggal.jalankan("tanggalhari", "2026-01-01"), /Kamis/);
	assert.match(tanggal.jalankan("tanggalpekan", "2026-01-01"), /pekan ke-1/);
	assert.match(tanggal.jalankan("tanggalharikerja", "2026-01-03"), /akhir pekan/);
	assert.match(tanggal.jalankan("tanggalbulan", "01-02-2024"), /Februari 2024/);
	assert.match(tanggal.jalankan("tanggalcuti", "2026-01-01 5"), /5 hari kerja/);
	assert.match(tanggal.jalankan("tanggalultah", "1995-08-17"), /Umur/);
	assert.match(tanggal.jalankan("tanggalhari", "2026-02-30"), /tidak valid/);
	assert.match(tanggal.jalankan("tanggal", ""), /Aksi/);
	assert.match(tanggal.jalankan("tanggalhari", "2026-01-01"), /hari/);
	assert.equal(tanggal.daftarTanggal().length, 6);
});

test("transformasi teks", () => {
	assert.equal(tekslanjut.jalankan("tekspascal", "halo dunia"), "HaloDunia");
	assert.equal(tekslanjut.jalankan("tekssnake", "Halo Dunia"), "halo_dunia");
	assert.equal(tekslanjut.jalankan("tekssortbaris", "b\na"), "a\nb");
	assert.equal(tekslanjut.jalankan("teksunik", "a\na\nb"), "a\nb");
	assert.match(tekslanjut.jalankan("tekshitungkata", "satu dua tiga"), /Kata: 3/);
	assert.equal(tekslanjut.jalankan("teksganti", "a | b | a-b-a"), "b-b-b");
	assert.match(tekslanjut.jalankan("tekspotongbaris", "10 | kata panjang sekali ya"), /\n/);
	assert.match(tekslanjut.jalankan("teks", ""), /Aksi/);
	assert.match(tekslanjut.jalankan("tekspascal", ""), /teksnya/);
});

test("matematika", () => {
	assert.match(matematika.jalankan("matematikatrig", "sin 30"), /0,5/);
	assert.match(matematika.jalankan("matematikalog", "1000 10"), /3/);
	assert.match(matematika.jalankan("matematikakombinatori", "5 2"), /10/);
	assert.match(matematika.jalankan("matematikapermutasi", "5 2"), /20/);
	assert.match(matematika.jalankan("matematikapeluang", "1 4"), /25 persen/);
	assert.match(matematika.jalankan("matematikakuartil", "1 2 3 4 5"), /Q2/);
	assert.match(matematika.jalankan("matematikakorelasi", "1 2 3 ; 2 4 6"), /1/);
	assert.match(matematika.jalankan("matematikaregresi", "1 2 3 ; 2 4 6"), /y =/);
	assert.match(matematika.jalankan("matematikalog", "-1"), /Format/);
	assert.match(matematika.jalankan("matematika", ""), /Aksi/);
});

test("fisika", () => {
	assert.match(fisika.jalankan("fisikakecepatan", "100 20"), /5 m\/s/);
	assert.match(fisika.jalankan("fisikagaya", "10 2"), /20 N/);
	assert.match(fisika.jalankan("fisikaenergi", "2 10"), /100 J/);
	assert.match(fisika.jalankan("fisikakalor", "2 10 4200"), /84\.000 J/);
	assert.match(fisika.jalankan("fisika", ""), /Aksi/);
	assert.match(fisika.jalankan("fisikagaya", "10"), /Format/);
});

test("kimia", () => {
	assert.match(kimia.jalankan("kimiamol", "18 18"), /1 mol/);
	assert.match(kimia.jalankan("kimiamolaritas", "0.5 2"), /0,25 M/);
	assert.match(kimia.jalankan("kimiapengenceran", "2 100 500"), /0,4 M/);
	assert.match(kimia.jalankan("kimiaph", "0.0001"), /4/);
	assert.match(kimia.jalankan("kimiagasideal", "1 300 24.5"), /atm/);
	assert.match(kimia.jalankan("kimia", ""), /Aksi/);
	assert.match(kimia.jalankan("kimiaph", "-1"), /konsentrasi/);
});

test("gizi", () => {
	assert.match(gizi.jalankan("gizikalori", "l 60 170 25"), /BMR/);
	assert.match(gizi.jalankan("giziair", "60"), /1,8 liter/);
	assert.match(gizi.jalankan("gizimakro", "2000"), /Protein/);
	assert.match(gizi.jalankan("gizilangkah", "10000 170"), /km/);
	assert.match(gizi.jalankan("gizidenyut", "25"), /bpm/);
	assert.match(gizi.jalankan("gizikaloribakar", "60 30 lari"), /kkal/);
	assert.match(gizi.jalankan("gizi", ""), /diagnosis/);
	assert.match(gizi.jalankan("gizikaloribakar", "60 30 duduk"), /Format/);
});

test("sejarah memakai dataset existing", async () => {
	const s = await import("../lib/v40/sejarah.js");
	assert.match(await s.jalankan("sejarahacak"), /Peristiwa|\*/);
	assert.match(await s.jalankan("sejarahbulan", "januari"), /Peristiwa/);
	assert.match(await s.jalankan("sejarahbulan", "tidakbulan"), /Tidak ada/);
});

test("kuis dari dataset", async () => {
	for (const jenis of kuisData.JENIS_KUIS) {
		const soal = await kuisData.buatSoal(jenis);
		assert.ok(soal && soal.tanya && soal.jawaban.length, jenis);
		assert.equal(kuisData.cocokJawaban(soal, soal.jawaban[0]), true, jenis);
		assert.equal(kuisData.cocokJawaban(soal, "zzz tidak mungkin"), false, jenis);
	}
	assert.equal(await kuisData.buatSoal("tidakada"), null);
});

test("tebak dengan hadiah berbatas", async () => {
	const db = dbBaru();
	const jid = "a@s.whatsapp.net";
	const soal = await tebak.jalankan("kuisdataplanet", "", { db, sender: jid, chat: "c" });
	assert.match(soal, /Tebak planet/);
	const jawabSalah = await tebak.jalankan("kuisdatajawab", "jawaban salah", { db, sender: jid, chat: "c" });
	assert.match(jawabSalah, /Belum tepat/);
	const nama = db.tebakV40.c.jawaban[0];
	const benar = await tebak.jalankan("kuisdatajawab", nama, { db, sender: jid, chat: "c" });
	assert.match(benar, /Benar/);
	assert.equal(db.users[jid].skorTebakV40, 1);
	assert.match(await tebak.jalankan("kuisdataskor", "", { db, sender: jid, chat: "c" }), /1 benar/);
	assert.match(await tebak.jalankan("kuisdatapapan", "", { db, sender: jid, chat: "c" }), /Papan/);
	assert.match(await tebak.jalankan("kuisdata", "", { db, sender: jid, chat: "c" }), /Jenis/);
});

test("hadiah harian berbatas", () => {
	const db = dbBaru();
	const jid = "a@s.whatsapp.net";
	assert.deepEqual(hadiah.beriHadiah(db, jid, { poin: 10, uang: 100 }), { poin: 10, uang: 100 });
	assert.deepEqual(hadiah.beriHadiah(db, jid, { poin: 100, uang: 999999 }), { poin: 40, uang: 9900 });
	assert.deepEqual(hadiah.beriHadiah(db, jid, { poin: 5 }), { poin: 0, uang: 0 });
	assert.equal(hadiah.sisaHadiah(db, jid).poin, 0);
	assert.equal(hadiah.beriHadiah(db, "tidak-ada", { poin: 5 }), null);
});

test("simulator keuangan", () => {
	assert.match(keuangan.jalankan("keuanganbunga", "1000000 6 5"), /Bunga total/);
	assert.match(keuangan.jalankan("keuangandarurat", "3000000"), /6 bulan/);
	assert.match(keuangan.jalankan("keuanganpensiun", "25 55 5000000 4"), /korpus/);
	assert.match(keuangan.jalankan("keuanganzakat", "200000000 1500000"), /mencapai nisab/);
	assert.match(keuangan.jalankan("keuangankpr", "500000000 8 15"), /Cicilan per bulan/);
	assert.match(keuangan.jalankan("keuangantabungan", "24000000 12"), /2\.000\.000/);
	assert.match(keuangan.jalankan("keuangan", ""), /bukan nasihat/);
});

test("simulasi warung", () => {
	const db = dbBaru();
	const chat = "g";
	assert.match(warung.jalankan("warungbuka", "Warung Kopi", { db, chat }), /dibuka/);
	assert.match(warung.jalankan("warungbeli", "kopi 10 50", { db, chat }), /Beli/);
	assert.match(warung.jalankan("warungjual", "kopi 2", { db, chat }), /Jual/);
	assert.match(warung.jalankan("warunglaporan", "", { db, chat }), /Terjual/);
	assert.match(warung.jalankan("warungupgrade", "", { db, chat }), /level 2/);
	assert.match(warung.jalankan("warungtutup", "", { db, chat }), /ditutup/);
	assert.match(warung.jalankan("warungstok", "", { db, chat }), /belum dibuka/);
});

test("efek gambar lokal", async () => {
	const { Jimp, JimpMime } = await import("jimp");
	const img = new Jimp({ width: 20, height: 20, color: 0xff0000ff });
	const buffer = await img.getBuffer(JimpMime.png);
	const hasil = await efek.jalankan("efekmirror", "", buffer);
	assert.ok(Buffer.isBuffer(hasil.buffer));
	const hasil2 = await efek.jalankan("efekborder", "3", buffer);
	assert.ok(Buffer.isBuffer(hasil2.buffer));
	const hasil3 = await efek.jalankan("efekblur", "2", buffer);
	assert.ok(Buffer.isBuffer(hasil3.buffer));
	assert.match((await efek.jalankan("efekmirror", "", null)).teks, /gambar/);
	assert.match(efek.petunjuk(), /Aksi/);
	assert.equal(efek.daftarEfek().length, 18);
});

test("alat sandi", () => {
	assert.match(sandi.jalankan("sandibuat", "20"), /20 karakter/);
	assert.match(sandi.jalankan("sandibuat", "8 huruf"), /Sandi/);
	assert.match(sandi.jalankan("sandicek", "Rahasia123!"), /Kekuatan/);
	assert.match(sandi.jalankan("sandicek", "123456"), /lemah/);
	assert.match(sandi.jalankan("sandifrasa", "4"), /Frasa/);
	assert.match(sandi.jalankan("sandipola", "Aa1!"), /Huruf besar: 1/);
	assert.match(sandi.jalankan("sandiacak", ""), /Token/);
	assert.match(sandi.jalankan("sanditips", ""), /Tips/);
	assert.match(sandi.jalankan("sandi", ""), /Aksi/);
});

test("klub komunitas", () => {
	const db = dbBaru();
	const a = "a@s.whatsapp.net";
	const b = "b@s.whatsapp.net";
	assert.match(klub.jalankan("klubbuat", "pecinta kopi", { db, sender: a }), /dibuat/);
	assert.match(klub.jalankan("klubbuat", "pecinta kopi", { db, sender: a }), /sudah ada/);
	assert.match(klub.jalankan("klubgabung", "pecinta kopi", { db, sender: b }), /bergabung/);
	assert.match(klub.jalankan("klubanggota", "pecinta kopi", { db, sender: a }), /2 anggota/);
	assert.match(klub.jalankan("klubacara", "pecinta kopi kopdar", { db, sender: b }), /Acara/);
	assert.match(klub.jalankan("klubpapan", "", { db, sender: a }), /Papan/);
	assert.match(klub.jalankan("klubkeluar", "pecinta kopi", { db, sender: a }), /Pemilik/);
	assert.match(klub.jalankan("klubbubarkan", "pecinta kopi", { db, sender: a }), /dibubarkan/);
	assert.match(klub.jalankan("klubgabung", "tidak", { db, sender: a }), /tidak ditemukan/);
});

test("voting grup", () => {
	const db = dbBaru();
	const chat = "g";
	const a = "a@s.whatsapp.net";
	assert.match(voting.jalankan("votingbuat", "Makan apa? | nasi | mie", { db, chat, sender: a }), /Voting dibuat/);
	assert.match(voting.jalankan("votingpilih", "1", { db, chat, sender: a }), /nasi/);
	assert.match(voting.jalankan("votinghasil", "", { db, chat, sender: a }), /nasi: 1 suara/);
	assert.match(voting.jalankan("votingulang", "", { db, chat, sender: a }), /direset/);
	assert.match(voting.jalankan("votingtutup", "", { db, chat, sender: a }), /ditutup/);
	assert.match(voting.jalankan("votingpilih", "1", { db, chat, sender: a }), /ditutup/);
	assert.match(voting.jalankan("votingbuat", "x", { db, chat, sender: a }), /Format/);
});

test("catatan pribadi", () => {
	const db = dbBaru();
	const a = "a@s.whatsapp.net";
	assert.match(catatan.jalankan("catatantambah", "beli susu", { db, sender: a }), /#1/);
	assert.match(catatan.jalankan("catatantambah", "bayar listrik", { db, sender: a }), /#2/);
	assert.match(catatan.jalankan("catatanlihat", "", { db, sender: a }), /beli susu/);
	assert.match(catatan.jalankan("catatanpencarian", "listrik", { db, sender: a }), /bayar listrik/);
	assert.match(catatan.jalankan("catatantag", "1 penting", { db, sender: a }), /penting/);
	assert.match(catatan.jalankan("catatanekspor", "", { db, sender: a }), /Ekspor/);
	assert.match(catatan.jalankan("catatanhapus", "1", { db, sender: a }), /dihapus/);
	assert.match(catatan.jalankan("catatanhapus", "99", { db, sender: a }), /Format/);
	assert.match(catatan.jalankan("catatanpencarian", "tidakada", { db, sender: a }), /Tidak ada/);
});

test("statistik pribadi", () => {
	const db = dbBaru();
	const a = "a@s.whatsapp.net";
	db.users[a].riwayat = ["menu", "menu", "ping"];
	db.users[a].poin = 10;
	assert.match(statistikku.jalankan("statistikkuringkas", "", { db, sender: a }), /Poin: 10/);
	assert.match(statistikku.jalankan("statistikkuperintah", "", { db, sender: a }), /menu: 2x/);
	assert.match(statistikku.jalankan("statistikkugrafik", "", { db, sender: a }), /#/);
	assert.match(statistikku.jalankan("statistikkubanding", "", { db, sender: a }), /rata-rata/);
	assert.match(statistikku.jalankan("statistikkugame", "", { db, sender: a }), /Game/);
	assert.match(statistikku.jalankan("statistikkuwaktu", "", { db, sender: a }), /Waktu/);
	assert.match(statistikku.jalankan("statistikku", "", { db, sender: a }), /Aksi/);
	assert.match(statistikku.jalankan("statistikkuringkas", "", { db, sender: "z@s.whatsapp.net" }), /belum ada/);
});

test("modul v40 bebas dependency baru dan state berbatas", () => {
	const p = JSON.parse(fs.readFileSync("package.json", "utf8"));
	for (const d of ["lodash", "moment", "axios", "mathjs"]) assert.equal(Boolean(p.dependencies[d]), false, d);
	const warung = fs.readFileSync("lib/v40/warung.js", "utf8");
	assert.match(warung, /MAKS_ROOM/);
	const voting = fs.readFileSync("lib/v40/voting.js", "utf8");
	assert.match(voting, /MAKS_ROOM/);
	const catatan = fs.readFileSync("lib/v40/catatan.js", "utf8");
	assert.match(catatan, /MAKS = 50/);
});

import { serialisasiJson } from "../lib/db-serializer.js";

function dbPenuh() {
	const db = dbBaru();
	const a = "a@s.whatsapp.net";
	return { db, a };
}

test("cabang satuan dan tanggal", () => {
	assert.match(satuan.jalankan("satuanluas", "1 ha m2"), /10\.000/);
	assert.match(satuan.jalankan("satuandata", "1 mb kb"), /1\.024/);
	assert.match(satuan.jalankan("satuanvolume", "1 l ml"), /1\.000/);
	assert.match(satuan.jalankan("satuankecepatan", "36 km/jam m/s"), /10/);
	assert.match(satuan.jalankan("satuanpanjang", "1 mi km"), /1,609344/);
	assert.match(satuan.jalankan("satuansuhu", "100 c k"), /373,15/);
	assert.match(satuan.jalankan("satuansuhu", "0 c r"), /0/);
	assert.match(satuan.jalankan("satuansuhu", "32 f c"), /0/);
	assert.match(satuan.jalankan("satuansuhu", "273,15 k c"), /0/);
	assert.match(satuan.jalankan("satusuhu", "1 c f"), /tidak dikenal/);
	assert.match(satuan.jalankan("satuanpanjang", "1"), /nilai/);
	assert.match(tanggal.jalankan("tanggalpekan", "2025-12-31"), /pekan/);
	assert.match(tanggal.jalankan("tanggalcuti", "2026-01-01 0"), /Format/);
	assert.match(tanggal.jalankan("tanggalultah", "2030-01-01"), /Umur -?\d/);
	assert.match(tanggal.jalankan("tanggaltidakada", "2024-01-01"), /tidak dikenal/);
	assert.match(tanggal.jalankan("tanggalhari", "2024-13-01"), /tidak valid/);
});

test("cabang teks dan matematika", () => {
	assert.equal(tekslanjut.jalankan("teksganti", "a|b"), "Format: .teks ganti <cari> | <ganti> | <teks>");
	assert.match(tekslanjut.jalankan("tekspotongbaris", "5 | x"), /Format/);
	assert.equal(tekslanjut.jalankan("teksjudul", "halo dunia"), "Halo Dunia");
	assert.equal(tekslanjut.jalankan("tekskapital", "abc"), "ABC");
	assert.equal(tekslanjut.jalankan("tekskecil", "ABC"), "abc");
	assert.equal(tekslanjut.jalankan("tekskebab", "Halo Dunia"), "halo-dunia");
	assert.equal(tekslanjut.jalankan("tekscamel", "halo dunia"), "haloDunia");
	assert.match(tekslanjut.jalankan("tekstidakada", "x"), /tidak dikenal/);
	assert.match(matematika.jalankan("matematikatrig", "sin"), /Format/);
	assert.match(matematika.jalankan("matematikaeksponen", "a b"), /Format/);
	assert.match(matematika.jalankan("matematikapeluang", "5 2"), /Format/);
	assert.match(matematika.jalankan("matematikakombinatori", "2 5"), /Format/);
	assert.match(matematika.jalankan("matematikasimpangan", "1"), /Format/);
	assert.match(matematika.jalankan("matematikakorelasi", "1 2 ; 1"), /Format/);
	assert.match(matematika.jalankan("matematikaregresi", "1 2 3 ; 2 4 6"), /Korelasi/);
	assert.match(matematika.jalankan("matematikaeksponen", "2 10"), /1\.024/);
	assert.match(matematika.jalankan("matematikakuartil", "4 1 3 2"), /Q1/);
	assert.match(matematika.jalankan("matematikatidakada", "1"), /tidak dikenal/);
});

test("cabang fisika kimia gizi", () => {
	for (const aksi of fisika.daftarFisika()) {
		assert.equal(typeof fisika.jalankan("fisika" + aksi, ""), "string", aksi);
	}
	assert.match(fisika.jalankan("fisikakecepatan", "10 0"), /Format/);
	assert.match(fisika.jalankan("fisikatekanan", "10 0"), /Format/);
	assert.match(fisika.jalankan("fisikamassajenis", "10 2"), /5/);
	assert.match(fisika.jalankan("fisikagelombang", "10 2"), /20/);
	assert.match(fisika.jalankan("fisikadayaa", "1 2"), /tidak dikenal/);
	for (const aksi of kimia.daftarKimia()) assert.equal(typeof kimia.jalankan("kimia" + aksi, ""), "string", aksi);
	assert.match(kimia.jalankan("kimiamol", "10 0"), /Format/);
	assert.match(kimia.jalankan("kimiamolaritas", "1 0"), /Format/);
	assert.match(kimia.jalankan("kimiapengenceran", "1 1 0"), /Format/);
	assert.match(kimia.jalankan("kimiagasideal", "1 300 0"), /Format/);
	assert.match(kimia.jalankan("kimiaxyz", "1"), /tidak dikenal/);
	for (const aksi of gizi.daftarGizi()) assert.equal(typeof gizi.jalankan("gizi" + aksi, ""), "string", aksi);
	assert.match(gizi.jalankan("gizikalori", "x"), /Format/);
	assert.match(gizi.jalankan("giziair", "0"), /Format/);
	assert.match(gizi.jalankan("gizimakro", "0"), /Format/);
	assert.match(gizi.jalankan("gizilangkah", "0"), /Format/);
	assert.match(gizi.jalankan("gizidenyut", "200"), /Format/);
	assert.match(gizi.jalankan("gizixyz", ""), /tidak dikenal/);
});

test("cabang kuis tebak dan sejarah", async () => {
	const { db, a } = dbPenuh();
	const chat = "c";
	await tebak.jalankan("kuisdataplanet", "", { db, sender: a, chat });
	db.tebakV40[chat].at = 1;
	assert.match(await tebak.jalankan("kuisdatajawab", "x", { db, sender: a, chat }), /Belum ada soal/);
	assert.match(await tebak.jalankan("kuisdataplanet", "", { db, sender: a, chat }), /Tebak/);
	assert.match(await tebak.jalankan("kuisdatajawab", "", { db, sender: a, chat }), /Soal:/);
	assert.match(await tebak.jalankan("kuisdatajenisaneh", "", { db, sender: a, chat }), /tidak dikenal/);
	assert.match(await tebak.jalankan("kuisdata", "tidakada", { db, sender: a, chat }), /tidak dikenal/);
	const s = await import("../lib/v40/sejarah.js");
	assert.match(await s.jalankan("sejarahxyz", ""), /tidak dikenal/);
});

test("cabang keuangan dan warung", () => {
	for (const aksi of keuangan.daftarKeuangan()) assert.equal(typeof keuangan.jalankan("keuangan" + aksi, ""), "string", aksi);
	assert.match(keuangan.jalankan("keuanganbunga", "0"), /Format/);
	assert.match(keuangan.jalankan("keuangandarurat", "0"), /Format/);
	assert.match(keuangan.jalankan("keuanganpensiun", "55 25 100"), /Format/);
	assert.match(keuangan.jalankan("keuanganzakat", "0 0"), /Format/);
	assert.match(keuangan.jalankan("keuangankpr", "0 0 0"), /Format/);
	assert.match(keuangan.jalankan("keuangantabungan", "0 0"), /Format/);
	assert.match(keuangan.jalankan("keuanganxyz", ""), /tidak dikenal/);
	const { db } = dbPenuh();
	const chat = "w";
	assert.match(warung.jalankan("warungbeli", "x 1 1", { db, chat }), /belum dibuka/);
	warung.jalankan("warungbuka", "", { db, chat });
	assert.match(warung.jalankan("warungbeli", "kopi 100 100000", { db, chat }), /tidak cukup/i);
	assert.match(warung.jalankan("warungjual", "kopi 1", { db, chat }), /tidak ada/);
	warung.jalankan("warungbeli", "kopi 2 10", { db, chat });
	assert.match(warung.jalankan("warungjual", "kopi 99", { db, chat }), /Jumlah tidak valid/);
	assert.match(warung.jalankan("warungbeli", "x", { db, chat }), /Format/);
	assert.match(warung.jalankan("warungupgrade", "", { db, chat }), /level 2/);
	warung.jalankan("warungtutup", "", { db, chat });
	warung.jalankan("warungbuka", "", { db, chat });
	db.warungV40[chat].uang = 0;
	assert.match(warung.jalankan("warungupgrade", "", { db, chat }), /butuh/);
	assert.match(warung.jalankan("warungxyz", "", { db, chat }), /tidak dikenal/);
});

test("cabang efek dan sandi", async () => {
	assert.match((await efek.jalankan("efekxyz", "", null)).teks, /tidak dikenal/);
	assert.match((await efek.jalankan("efekmirror", "")).teks, /gambar/);
	const { Jimp } = await import("jimp");
	const img = new Jimp({ width: 12, height: 12, color: 0x00ff00ff });
	const buf = await img.getBuffer("image/png");
	for (const [aksi, arg] of [["efekputar", "45"], ["efekpotong", "2 2 5 5"], ["efektajam", ""], ["efekkontras", "-20"], ["efeksaturasi", "20"], ["efekvignette", ""], ["efekpixelate", "2"]]) {
		assert.ok(Buffer.isBuffer((await efek.jalankan(aksi, arg, buf)).buffer), aksi);
	}
	assert.match(sandi.jalankan("sandipola", ""), /Format/);
	assert.match(sandi.jalankan("sandi", ""), /Aksi/);
	assert.match(sandi.jalankan("sandixyz", ""), /tidak dikenal/);
});

test("cabang klub voting catatan", () => {
	const { db, a } = dbPenuh();
	const b = "b@s.whatsapp.net";
	assert.match(klub.jalankan("klubgabung", "x", { db, sender: a }), /tidak ditemukan/);
	klub.jalankan("klubbuat", "satu", { db, sender: a });
	assert.match(klub.jalankan("klubacara", "satu x", { db, sender: b }), /Khusus anggota/);
	assert.match(klub.jalankan("klubkeluar", "satu", { db, sender: b }), /bukan anggota/);
	assert.match(klub.jalankan("klubacara", "satu", { db, sender: a }), /Format/);
	assert.match(klub.jalankan("klubxyz", "satu", { db, sender: a }), /tidak dikenal/);
	assert.match(voting.jalankan("votingpilih", "1", { db, chat: "g", sender: a }), /Tidak ada voting/);
	voting.jalankan("votingbuat", "Judul | a | b", { db, chat: "g", sender: a });
	assert.match(voting.jalankan("votingpilih", "x", { db, chat: "g", sender: a }), /Opsi tidak ditemukan/);
	assert.match(voting.jalankan("votingpilih", "", { db, chat: "g", sender: a }), /Format/);
	assert.match(voting.jalankan("votingpapan", "", { db, chat: "g", sender: a }), /Judul/);
	assert.match(voting.jalankan("votingxyz", "", { db, chat: "g", sender: a }), /tidak dikenal/);
	for (let i = 0; i < 51; i++) catatan.jalankan("catatantambah", "isi " + i, { db, sender: a });
	assert.match(catatan.jalankan("catatantambah", "lebih", { db, sender: a }), /penuh/);
	assert.match(catatan.jalankan("catatantag", "99 x", { db, sender: a }), /Format/);
	assert.match(catatan.jalankan("catatanxyz", "", { db, sender: a }), /tidak dikenal/);
});

test("cabang statistikku dan serializer", async () => {
	const { db, a } = dbPenuh();
	db.users[a].riwayat = [];
	assert.match(statistikku.jalankan("statistikkuperintah", "", { db, sender: a }), /kosong/);
	assert.match(statistikku.jalankan("statistikkugrafik", "", { db, sender: a }), /kosong/);
	assert.match(statistikku.jalankan("statistikkuxyz", "", { db, sender: a }), /tidak dikenal/);
	const t = new Date("2026-01-01T00:00:00Z");
	const s = await serialisasiJson({ t, b: Buffer.from("ab") });
	assert.match(s, /2026-01-01/);
	assert.match(s, /Buffer/);
	const bulat = {};
	bulat.diri = bulat;
	assert.match(await serialisasiJson(bulat), /"diri":null/);
	assert.equal(await serialisasiJson([{ _id: "x", a: 1 }]), '[{"a":1}]');
});
