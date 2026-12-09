import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "fs";
import {
	statusV47, pecahan, persamaan, polinom, ujistat, akuntansi, puzzle, freelance,
	galang, ascii, mentor, piket, kebiasaan, jurnal, lokasi, kerangka, gaya, perluasan,
} from "../lib/v47/indeks.js";
import { Jimp, JimpMime } from "jimp";
import { daftarCommandV2, jumlahCase } from "../lib/command-registry.js";
import { resolusiAksi } from "../lib/menu-aksi.js";

const A = "a@s.whatsapp.net";
const B = "b@s.whatsapp.net";
const CHAT = "g";

function fixture() {
	return { users: { [A]: { money: 0, tugas: [{ id: "abc", tugas: "contoh" }] }, [B]: {} }, kasV41: {}, kontakV41: {}, promptV41: {}, reminders: {} };
}

test("v47 terdaftar", () => {
	assert.equal(statusV47().length, 17);
	const nama = new Set(daftarCommandV2().map((e) => e.command));
	for (const n of ["persamaan", "polinom", "ujistat", "akuntansi", "puzzle", "freelance", "galang", "ascii", "mentor", "piket", "kebiasaan", "jurnal", "lokasi", "kerangka", "gaya"]) {
		assert.ok(nama.has(n), n);
	}
	assert.equal(jumlahCase(), 2618);
});

test("v47 router aksi spasi", () => {
	assert.deepEqual(resolusiAksi("persamaan", ["kuadrat", "1", "-3", "2"]), { command: "persamaankuadrat", args: ["1", "-3", "2"] });
	assert.deepEqual(resolusiAksi("puzzle", ["labirin", "9"]), { command: "puzzlelabirin", args: ["9"] });
	assert.deepEqual(resolusiAksi("efek", ["circle"]), { command: "efekcircle", args: [] });
	assert.deepEqual(resolusiAksi("bot", ["info"]), { command: "botinfo", args: [] });
});

test("v47 pecahan", () => {
	assert.match(pecahan.jalankan("pecahantambah", "1/2 1/3"), /5\/6/);
	assert.match(pecahan.jalankan("pecahankurang", "3/4 1/4"), /= 1\/2/);
	assert.match(pecahan.jalankan("pecahankali", "2/3 3/4"), /= 1\/2/);
	assert.match(pecahan.jalankan("pecahanbagi", "1/2 1/4"), /= 2/);
	assert.match(pecahan.jalankan("pecahansederhana", "6/8"), /= 3\/4/);
	assert.match(pecahan.jalankan("pecahandesimal", "3/4"), /0,75/);
	assert.match(pecahan.jalankan("pecahanbagi", "1/2 0/4"), /nol/);
	assert.match(pecahan.jalankan("pecahantambah", "x"), /dua pecahan/);
});

test("v47 persamaan", () => {
	assert.match(persamaan.jalankan("persamaanlinear", "2 3 7"), /= 2$/);
	assert.match(persamaan.jalankan("persamaankuadrat", "1 -3 2"), /x1 = 2/);
	assert.match(persamaan.jalankan("persamaankuadrat", "1 0 1"), /tidak ada akar real/);
	assert.match(persamaan.jalankan("persamaansistem2", "1 1 3 2 -1 0"), /x = 1/);
	assert.match(persamaan.jalankan("persamaansistem3", "1 0 0 1 0 1 0 2 0 0 1 3"), /x = 1/);
	assert.match(persamaan.jalankan("persamaanlinear", "0 1 2"), /Format/);
});

test("v47 polinom", () => {
	assert.match(polinom.jalankan("polinomnilai", "1 -3 2 | 5"), /P\(5\) = 12/);
	assert.match(polinom.jalankan("polinomturunan", "1 -3 2"), /2x - 3/);
	assert.match(polinom.jalankan("polinomakar", "1 -3 2"), /x1 = 2/);
	assert.match(polinom.jalankan("polinomfaktor", "1 -3 2"), /\(x - 2\)/);
	assert.match(polinom.jalankan("polinomdiskriminan", "1 -3 2"), /4ac = 1/);
	assert.match(polinom.jalankan("polinomintegral", "3 2"), /1\.5x\^2 \+ 2x/);
	assert.match(polinom.jalankan("polinomakar", "1 2 3 4"), /derajat 1 dan 2/);
});

test("v47 uji statistik", () => {
	assert.match(ujistat.jalankan("ujistatttest", "1 2 3 4 5 | 3"), /t = 0/);
	assert.match(ujistat.jalankan("ujistatttest", "1 2 3 | 2 3 4"), /Rata A/);
	assert.match(ujistat.jalankan("ujistatchisquare", "10 20 ; 15 15"), /Chi-kuadrat/);
	assert.match(ujistat.jalankan("ujistatanova", "1 2 3 ; 2 3 4"), /F =/);
	assert.match(ujistat.jalankan("ujistatinterval", "1 2 3 4 5 | 95"), /Rata-rata: 3/);
	assert.match(ujistat.jalankan("ujistatsampel", "5"), /sampel minimum/);
	assert.match(ujistat.jalankan("ujistatchisquare", "1 ; 0"), /harapan/);
});

test("v47 akuntansi", () => {
	assert.match(akuntansi.jalankan("akuntansineraca", "5000 ; 2000"), /Ekuitas: 3\.000/);
	assert.match(akuntansi.jalankan("akuntansilabarugi", "5000 1000 500"), /Laba bersih: 3\.500/);
	assert.match(akuntansi.jalankan("akuntansijurnal", "1000 500 ; 1500"), /seimbang/);
	assert.match(akuntansi.jalankan("akuntansijurnal", "1000 ; 500"), /tidak seimbang/);
	assert.match(akuntansi.jalankan("akuntansibuku", "1000 -200 50"), /850/);
	assert.match(akuntansi.jalankan("akuntansiaruskas", "1000 500 ; 200"), /1\.300/);
	assert.match(akuntansi.jalankan("akuntansirasio", "5000 2000 3000 1000"), /Rasio lancar/);
});

test("v47 puzzle tidak keluar batas grid", () => {
	for (let i = 0; i < 5; i++) {
		const s = puzzle.jalankan("puzzlesilang", "");
		assert.match(s, /silang/i);
	}
	const lab = puzzle.jalankan("puzzlelabirin", "9");
	assert.match(lab, /S/);
	assert.match(lab, /T/);
	assert.match(puzzle.jalankan("puzzleurut", "5 3 1"), /Urutkan: 5 3 1/);
	assert.match(puzzle.jalankan("puzzlekunci", ""), /1 3 5/);
	assert.match(puzzle.jalankan("puzzlecariangka", "7"), /Cari angka 7/);
	assert.match(puzzle.jalankan("puzzlekunci", ""), /baris \d+, kolom \d+/);
	assert.match(puzzle.jalankan("puzzlegeser", ""), /---------/);
	assert.match(puzzle.jalankan("puzzlekunci", ""), /Tujuan/);
});

test("v47 freelance membayar sekali", () => {
	const db = fixture();
	assert.match(freelance.jalankan("freelanceproyek", "", { db, sender: A }), /Proyek Tersedia/);
	assert.match(freelance.jalankan("freelanceambil", "1", { db, sender: A }), /diambil/);
	for (let i = 0; i < 3; i++) freelance.jalankan("freelancekerjakan", "", { db, sender: A });
	assert.match(freelance.jalankan("freelancekirim", "", { db, sender: A }), /Dibayar/);
	assert.equal(db.users[A].money, 3000);
	assert.match(freelance.jalankan("freelancekirim", "", { db, sender: A }), /Belum ada proyek/);
	assert.match(freelance.jalankan("freelanceriwayat", "", { db, sender: A }), /Tulis 5 caption/);
});

test("v47 galang dana", () => {
	const db = fixture();
	assert.match(galang.jalankan("galangbuka", "Renovasi 1000", { db, chat: CHAT, sender: A }), /dibuka/);
	assert.match(galang.jalankan("galangcatat", "500", { db, chat: CHAT, sender: A }), /500/);
	assert.match(galang.jalankan("galangtarget", "", { db, chat: CHAT, sender: A }), /50 persen/);
	assert.match(galang.jalankan("galangrekap", "", { db, chat: CHAT, sender: A }), /Rekap/);
	assert.match(galang.jalankan("galangtutup", "", { db, chat: CHAT, sender: A }), /ditutup/);
	assert.match(galang.jalankan("galangtarget", "", { db, chat: "lain", sender: A }), /Belum ada/);
});

test("v47 ascii", () => {
	assert.equal(ascii.jalankan("asciiangka", "2026").split("\n").length, 5);
	assert.match(ascii.jalankan("asciibingkai", "halo"), /╔/);
	assert.match(ascii.jalankan("asciiteks", "ab"), /a b/);
	assert.match(ascii.jalankan("asciidaftar", ""), /Aksi ASCII/);
	assert.match(ascii.jalankan("asciiangka", "abc"), /Format/);
});

test("v47 mentor", () => {
	const db = fixture();
	assert.match(mentor.jalankan("mentordaftar", "matematika", { db, sender: A }), /terdaftar/);
	assert.match(mentor.jalankan("mentorcari", "matematika", { db, sender: B }), /a \(matematika\)/);
	assert.match(mentor.jalankan("mentorjadwal", "1 besok sore", { db, sender: B }), /dijadwalkan/);
	assert.match(mentor.jalankan("mentorsesi", "", { db, sender: B }), /#1/);
	assert.match(mentor.jalankan("mentorselesai", "1", { db, sender: B }), /selesai/);
	assert.match(mentor.jalankan("mentorulasan", "1 5 bagus", { db, sender: B }), /5\/5/);
	assert.match(mentor.jalankan("mentorjadwal", "9 x", { db, sender: B }), /tidak ditemukan/);
});

test("v47 piket", () => {
	const db = fixture();
	assert.match(piket.jalankan("piketbuat", "senin Budi", { db, chat: CHAT, sender: A }), /senin: Budi/);
	assert.match(piket.jalankan("piketbuat", "selasa Ani", { db, chat: CHAT, sender: A }), /selasa: Ani/);
	assert.match(piket.jalankan("pikettukar", "senin selasa", { db, chat: CHAT, sender: A }), /ditukar/);
	assert.match(piket.jalankan("piketdaftar", "", { db, chat: CHAT, sender: A }), /senin: Ani/);
	assert.match(piket.jalankan("piketselesai", "senin", { db, chat: CHAT, sender: A }), /selesai/);
	assert.match(piket.jalankan("piketbuat", "senin X", { db, chat: CHAT, sender: A }), /sudah ada/);
});

test("v47 kebiasaan", () => {
	const db = fixture();
	assert.match(kebiasaan.jalankan("kebiasaanbuat", "minum air", { db, sender: A }), /ditambahkan/);
	assert.match(kebiasaan.jalankan("kebiasaancatat", "1", { db, sender: A }), /Streak 1/);
	assert.match(kebiasaan.jalankan("kebiasaancatat", "1", { db, sender: A }), /Sudah dicatat/);
	db.users[A].kebiasaanV47[0].terakhir = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
	assert.match(kebiasaan.jalankan("kebiasaancatat", "1", { db, sender: A }), /Streak 2/);
	assert.match(kebiasaan.jalankan("kebiasaanstreak", "1", { db, sender: A }), /Streak: 2/);
	assert.match(kebiasaan.jalankan("kebiasaanpapan", "", { db, sender: A }), /Papan/);
	assert.match(kebiasaan.jalankan("kebiasaanhapus", "1", { db, sender: A }), /dihapus/);
});

test("v47 jurnal", () => {
	const db = fixture();
	assert.match(jurnal.jalankan("jurnaltulis", "hari tenang", { db, sender: A }), /disimpan/);
	assert.match(jurnal.jalankan("jurnalmood", "5 senang", { db, sender: A }), /sangat baik/);
	assert.match(jurnal.jalankan("jurnallihat", "", { db, sender: A }), /hari tenang/);
	assert.match(jurnal.jalankan("jurnalrekap", "", { db, sender: A }), /sangat baik: 1/);
	assert.match(jurnal.jalankan("jurnalekspor", "", { db, sender: A }), /Ekspor/);
	assert.match(jurnal.jalankan("jurnalhapus", "1", { db, sender: A }), /dihapus/);
	assert.match(jurnal.jalankan("jurnalmood", "9 x", { db, sender: A }), /Format/);
});

test("v47 lokasi", () => {
	const db = fixture();
	assert.match(lokasi.jalankan("lokasisimpan", "rumah -6.2 106.8", { db, sender: A }), /disimpan/);
	assert.match(lokasi.jalankan("lokasisimpan", "kantor -6.9 107.6", { db, sender: A }), /disimpan/);
	assert.match(lokasi.jalankan("lokasijarak", "rumah kantor", { db, sender: A }), /km/);
	assert.match(lokasi.jalankan("lokasijarak", "-6.2 106.8 -6.2 106.8", { db, sender: A }), /0 km/);
	assert.match(lokasi.jalankan("lokasidaftar", "", { db, sender: A }), /rumah/);
	assert.match(lokasi.jalankan("lokasihapus", "rumah", { db, sender: A }), /dihapus/);
	assert.match(lokasi.jalankan("lokasijarak", "rumah kantor", { db, sender: A }), /Format/);
});

test("v47 kerangka dan gaya", () => {
	for (const a of kerangka.daftarKerangka()) {
		const h = kerangka.jalankan("kerangka" + a, "topik uji");
		assert.match(h, /1\./, a);
		assert.match(h, /Tips/, a);
	}
	for (const a of gaya.daftarGaya()) {
		const h = gaya.jalankan("gaya" + a, "contoh teks");
		assert.match(h, /Ciri:/, a);
		assert.match(h, /Hindari:/, a);
	}
});

test("v47 perluasan geometri dadar tebak palet", async () => {
	assert.match(perluasan.geometri("geometrikubus", "5"), /Volume: 125/);
	assert.match(perluasan.geometri("geometribola", "1"), /12,5664/);
	assert.match(perluasan.geometri("geometriprisma", "10 3"), /Volume: 30/);
	assert.match(perluasan.geometri("geometrilimas", "10 3"), /Volume: 10/);
	assert.match(perluasan.dadu("dadupoker", "", { db: fixture(), sender: A }), /Dadu:/);
	assert.match(perluasan.dadu("daduyahtzee", "", { db: fixture(), sender: A }), /Jumlah:/);
	assert.match(perluasan.dadu("dadupapan", "", { db: fixture(), sender: A }), /Papan/);
	await import("../lib/data-state.js").then((d) => d.siapkanData());
	assert.match(await perluasan.tebak("tebaksoal", ""), /Soal/);
	assert.match(await perluasan.tebak("tebakharibersejarah", ""), /\*/);
	assert.match(await perluasan.tebak("tebaksurat", ""), /Templat|\*/);
	assert.equal(perluasan.palet("paletgelap", "#ff0000").split("\n").length, 5);
	assert.match(perluasan.palet("paletkomplementer", "#ff0000"), /#00ffff/i);
	assert.equal(perluasan.palet("palettetradik", "#ff0000").split("\n").length, 5);
});

test("v47 perluasan efek gambar", async () => {
	const img = new Jimp({ width: 16, height: 16, color: 0x336699ff });
	const buffer = await img.getBuffer(JimpMime.png);
	for (const a of ["efekcircle", "efekcontain", "efekcover", "efekautocrop", "efekthreshold", "efekquantize", "efekdither", "efekscale"]) {
		const hasil = await perluasan.efek(a, "128", buffer);
		assert.ok(Buffer.isBuffer(hasil.buffer), a);
	}
	assert.match((await perluasan.efek("efekcircle", "", null)).teks, /gambar/);
});

test("v47 perluasan enkripsi dan totp", () => {
	const isi = Buffer.from("berkas rahasia");
	const enc = perluasan.enkripsi("enkripsifile", "sandi-ku", isi);
	assert.ok(Buffer.isBuffer(enc.buffer));
	const dec = perluasan.enkripsi("enkripsidekripsifile", "sandi-ku", enc.buffer);
	assert.equal(dec.buffer.toString(), "berkas rahasia");
	assert.match(perluasan.enkripsi("enkripsidekripsifile", "salah", enc.buffer).teks, /Gagal/);
	assert.match(perluasan.enkripsi("enkripsiuri", "halo | sandi"), /^data:text\/plain;base64,/);
	assert.match(perluasan.totp("totpuri", "JBSWY3DPEHPK3PXP akun"), /^otpauth:\/\/totp\//);
	assert.match(perluasan.totp("totpuri", ""), /Format/);
});

test("v47 perluasan pasar saham kredit", () => {
	const db = fixture();
	db.users[A].sahamV41 = { BBCA: { lot: 1 } };
	db.users[A].kreditV41 = { pokok: 100000, tenor: 5, sisa: 42000, cicilan: 21000, dibayar: 63000 };
	assert.match(perluasan.pasar("pasarbuka", "", { db, chat: CHAT }), /dibuka/);
	assert.match(perluasan.pasar("pasarupgrade", "", { db, chat: CHAT }), /level 2/);
	assert.match(perluasan.pasar("pasarlaporan", "", { db, chat: CHAT }), /Modal: 500/);
	assert.match(perluasan.saham("sahamdividen", "", { db, sender: A }), /dividen/i);
	assert.match(perluasan.saham("sahamanalis", "BBCA", { db, sender: A }), /Analis BBCA/);
	assert.match(perluasan.saham("sahamwatch", "BBCA", { db, sender: A }), /watchlist/);
	assert.match(perluasan.saham("sahamwatch", "", { db, sender: A }), /BBCA/);
	assert.match(perluasan.kredit("kredittagihan", "", { db, sender: A }), /Sisa: 42\.000/);
	assert.match(perluasan.kredit("kreditjadwal", "", { db, sender: A }), /Bulan 1/);
});

test("v47 perluasan forum tantangan klub", () => {
	const db = fixture();
	db.forumV41 = { topik: { judul: "Topik", isi: "isi", pembuat: A, jawaban: [], tutup: false } };
	db.tantanganV41 = { t: { nama: "T", pembuat: A, peserta: [A], selesai: [A], tutup: false } };
	db.klubV40 = { klub: { nama: "Klub", pemilik: A, anggota: [A], acara: [], catatan: [], kas: 100 } };
	assert.match(perluasan.forum("forumpin", "topik | penting", { db, sender: A }), /Pin/);
	assert.match(perluasan.forum("forumtag", "topik | belajar", { db, sender: A }), /Tag/);
	assert.match(perluasan.forum("forumedit", "topik | isi baru", { db, sender: A }), /diperbarui/);
	assert.match(perluasan.forum("forumstatistik", "", { db, sender: A }), /Topik: 1/);
	assert.match(perluasan.forum("forumhapus", "topik", { db, sender: A }), /dihapus/);
	assert.match(perluasan.tantangan("tantanganprogres", "t", { db, sender: A }), /Selesai: 1/);
	assert.match(perluasan.tantangan("tantanganklaim", "t", { db, sender: A }), /5 poin/);
	assert.match(perluasan.tantangan("tantanganklaim", "t", { db, sender: A }), /sudah diklaim/);
	assert.match(perluasan.tantangan("tantanganstatistik", "", { db, sender: A }), /Tantangan: 1/);
	assert.match(perluasan.klub("klubkas", "klub 50", { db, sender: A }), /150/);
	assert.match(perluasan.klub("klubtugas", "klub bersih-bersih", { db, sender: A }), /Tugas ditambah/);
	assert.match(perluasan.klub("klubpoll", "klub opsi a", { db, sender: A }), /opsi a ditambah/);
	assert.match(perluasan.klub("klubpoll", "klub opsi a", { db, sender: A }), /dicatat/);
	assert.match(perluasan.klub("klubperingkat", "", { db, sender: A }), /Peringkat Klub/);
});

test("v47 perluasan grup", () => {
	const db = fixture();
	db.kasV41[CHAT] = { saldo: 1000, catatan: [{ jenis: "masuk", jumlah: 1000 }, { jenis: "keluar", jumlah: 200 }], utang: { budi: 300 }, at: Date.now() };
	assert.match(perluasan.kas("kasanggota", "", { db, chat: CHAT }), /budi: 300/);
	assert.match(perluasan.kas("kaslaporan", "", { db, chat: CHAT }), /Saldo: 1\.000/);
	assert.match(perluasan.kas("kasgrafik", "", { db, chat: CHAT }), /#/);
	assert.match(perluasan.absen("absenizin", "", { db, chat: CHAT, sender: A }), /izin/);
	assert.match(perluasan.absen("absensakit", "", { db, chat: CHAT, sender: B }), /sakit/);
	assert.match(perluasan.absen("absensemua", "", { db, chat: CHAT, sender: A }), /Presensi/);
	assert.match(perluasan.tugas("tugassub", "abc beli bahan", { db, sender: A }), /Subtugas/);
	assert.match(perluasan.tugas("tugasprioritas", "abc tinggi", { db, sender: A }), /Prioritas tinggi/);
	assert.match(perluasan.tugas("tugasdeadline", "abc 2026-12-31", { db, sender: A }), /Deadline/);
	assert.match(perluasan.tugas("tugasprioritas", "abc xyz", { db, sender: A }), /Prioritas/);
	assert.match(perluasan.tugas("tugassub", "zzz x", { db, sender: A }), /Format/);
});

test("v47 perluasan umum dan prompt", () => {
	const db = fixture();
	db.kontakV41[A] = [{ nama: "Budi", nomor: "0812" }];
	assert.match(perluasan.kontak("kontakubah", "1 Budi Baru | 0813", { db, sender: A }), /diperbarui/);
	assert.match(perluasan.kontak("kontakgrup", "1 teman", { db, sender: A }), /teman/);
	assert.match(perluasan.kontak("kontakfavorit", "1", { db, sender: A }), /aktif/);
	db.reminders = { [A]: [{ id: "r1", text: "minum", due: 1 }] };
	assert.match(perluasan.pengingat("pengingatulang", "1 30", { db, sender: A }), /30 menit/);
	assert.match(perluasan.pengingat("pengingatselesai", "1", { db, sender: A }), /dihapus/);
	db.promptV41[A] = { "kode-uji": "Review {{teks}} dengan {{gaya}}" };
	assert.match(perluasan.prompt("promptvariabel", "kode-uji", { db, sender: A }), /teks, gaya/);
	assert.match(perluasan.prompt("promptkategori", "", { db, sender: A }), /kode/);
	assert.match(perluasan.prompt("promptfavorit", "kode-uji", { db, sender: A }), /difavoritkan/);
	assert.match(perluasan.prompt("promptfavorit", "", { db, sender: A }), /kode-uji/);
	assert.match(perluasan.prompt("promptimpor", "a | satu ;; b | dua", { db, sender: A }), /2 prompt/);
	assert.match(perluasan.prompt("promptacak", "", { db, sender: A }), /Prompt acak/);
});

test("v47 perluasan statistik dan bagan", () => {
	const db = fixture();
	const u = db.users[A];
	u.riwayat = ["menu", "menu", "ping"];
	const hari = new Date().toISOString().slice(0, 10);
	u.riwayatTanggal = { [hari]: ["menu"] };
	u.hadiahV40 = { hari, poin: 5, uang: 10 };
	assert.match(perluasan.statistikku("statistikkubulan", "", { db, sender: A }), /bulan ini/);
	assert.match(perluasan.statistikku("statistikkuhari", "", { db, sender: A }), /hari ini/);
	assert.match(perluasan.statistikku("statistikkukategori", "", { db, sender: A }), /BOT|UMUM|Lain/);
	assert.match(perluasan.statistikku("statistikkuhadiah", "", { db, sender: A }), /Poin: 5/);
	assert.match(perluasan.bagan("baganhistogram", "1 2 3 4 5"), /#/);
	assert.match(perluasan.bagan("bagankurva", "1 2 3 4 5"), /Kurva normal/);
	assert.match(perluasan.bagan("baganarea", "1 2 3"), /#/);
});

test("v47 perluasan cari turnamen bot", () => {
	assert.match(perluasan.cari("carifuzzy", "pernguman"), /Mirip/);
	assert.match(perluasan.cari("carikategori", "GAME"), /\*GAME\*/);
	assert.match(perluasan.cari("carikategori", ""), /Kategori/);
	assert.match(perluasan.cari("caricontoh", "allmenu"), /Contoh/);
	assert.match(perluasan.cari("caritag", "GAME"), /GAME/);
	const db = { turnamen: { g: { peserta: ["a", "b"], hasil: [] } } };
	assert.match(perluasan.turnamen("turnamenstatistik", "", { db, chat: "g" }), /Peserta: 2/);
	assert.match(perluasan.turnamen("turnamenulang", "", { db, chat: "g" }), /direset/);
	assert.match(perluasan.turnamen("turnamenbatal", "", { db, chat: "g" }), /dibatalkan/);
	assert.equal(Object.keys(db.turnamen).length, 0);
	assert.match(perluasan.bot("botinfo", ""), /Versi/);
	assert.match(perluasan.bot("botfitur", ""), /Perintah terdaftar/);
	assert.match(perluasan.bot("botversi", ""), /Versi bot/);
	assert.match(perluasan.bot("botwaktu", ""), /Uptime/);
	assert.match(perluasan.bot("botzona", ""), /Zona waktu/);
	assert.match(perluasan.bot("botdependensi", ""), /Dependency/);
});

test("v47 audit tersedia", () => {
	const p = JSON.parse(fs.readFileSync("package.json", "utf8"));
	assert.ok(p.scripts["audit:v47"]);
	assert.ok(fs.existsSync("scripts/audit-v47.js"));
});
