import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "fs";
import {
	statusV41, kodewarna, logika, angkabasis, distribusi, algoritma, carikata,
	kuiscepat, saham, pasar, kredit, palet, sidik, totp, enkripsi, forum,
	tantangan, kas, kontak, prompt, bagan,
} from "../lib/v41/indeks.js";
import { daftarCommandV2, jumlahCase } from "../lib/command-registry.js";
import { resolusiAksi } from "../lib/menu-aksi.js";
import { kodeTotp } from "../lib/v41/totp.js";
import { JENIS_KUIS } from "../lib/v40/kuis-data.js";

const A = "a@s.whatsapp.net";
const B = "b@s.whatsapp.net";

function fixture() {
	return { users: { [A]: { money: 10000000, limit: 10, poin: 0 }, [B]: { money: 0 } } };
}

test("v41 terdaftar", () => {
	assert.equal(statusV41().length, 20);
	const nama = new Set(daftarCommandV2().map((e) => e.command));
	for (const n of statusV41()) assert.ok(nama.has(n), n);
	assert.equal(jumlahCase(), 2283);
});

test("router aksi spasi v41", () => {
	assert.deepEqual(resolusiAksi("kodewarna", ["campur", "#ff0000", "#0000ff"]), { command: "kodewarnacampur", args: ["#ff0000", "#0000ff"] });
	assert.deepEqual(resolusiAksi("bagan", ["batang", "1", "2"]), { command: "baganbatang", args: ["1", "2"] });
	assert.deepEqual(resolusiAksi("forum", ["buat", "x"]), { command: "forumbuat", args: ["x"] });
	assert.equal(resolusiAksi("sidik", []), null);
});

test("kode warna", () => {
	assert.match(kodewarna.jalankan("kodewarnaheksargb", "#ff0000"), /255, 0, 0/);
	assert.match(kodewarna.jalankan("kodewarnargbhex", "255 0 0"), /#ff0000/);
	assert.match(kodewarna.jalankan("kodewarnahsl", "#ff0000"), /HSL/);
	assert.match(kodewarna.jalankan("kodewarnacampur", "#ff0000 #0000ff"), /#800080/);
	assert.match(kodewarna.jalankan("kodewarnakontras", "#ffffff #000000"), /21\.00:1 \(AAA\)/);
	assert.equal(kodewarna.jalankan("kodewarnapalet", "#336699").split("\n").length, 6);
	assert.match(kodewarna.jalankan("kodewarnaheksargb", "zzz"), /Format/);
	assert.match(kodewarna.jalankan("kodewarna", ""), /Aksi/);
});

test("logika proposisi", () => {
	assert.match(logika.jalankan("logikatabel", "p and q"), /p q \| hasil/);
	assert.match(logika.jalankan("logikagerbang", "and 1 0"), /= 0/);
	assert.match(logika.jalankan("logikagerbang", "not 0"), /= 1/);
	assert.match(logika.jalankan("logikaimplikasi", "p => q"), /setara dengan not/);
	assert.match(logika.jalankan("logikakontraposisi", "p => q"), /not \(q\) => not \(p\)/);
	assert.match(logika.jalankan("logikaekuivalen", "p => q ; not p or q"), /Ekuivalen/);
	assert.match(logika.jalankan("logikaekuivalen", "p and q ; p or q"), /Tidak ekuivalen/);
	assert.match(logika.jalankan("logikatabel", "p ^^"), /tidak valid/);
	assert.match(logika.jalankan("logikagerbang", "x 1 1"), /Format/);
	assert.match(logika.jalankan("logika", ""), /Aksi/);
});

test("basis angka", () => {
	assert.match(angkabasis.jalankan("angkabasisbiner", "255"), /11111111/);
	assert.match(angkabasis.jalankan("angkabasisoktal", "8"), /= 10/);
	assert.match(angkabasis.jalankan("angkabasisheksa", "255"), /FF/);
	assert.match(angkabasis.jalankan("angkabasisromawi", "1994"), /MCMXCIV/);
	assert.match(angkabasis.jalankan("angkabasisdesimal", "MCMXCIV"), /= 1994/);
	assert.match(angkabasis.jalankan("angkabasisromawi", "4000"), /1 sampai 3999/);
	assert.match(angkabasis.jalankan("angkabasisbiner", "-5"), /tidak negatif/);
	assert.match(angkabasis.jalankan("angkabasis", ""), /Aksi/);
});

test("distribusi", () => {
	assert.match(distribusi.jalankan("distribusibinomial", "10 0.5 3"), /P\(X = 3\)/);
	assert.match(distribusi.jalankan("distribusinormal", "0 1 1.96"), /0,975/);
	assert.match(distribusi.jalankan("distribusipoisson", "3 2"), /P\(X <= 2\)/);
	assert.match(distribusi.jalankan("distribusizscore", "85 70 10"), /Z = 1,5/);
	assert.match(distribusi.jalankan("distribusipersentil", "1 2 3 4 5"), /P75/);
	assert.match(distribusi.jalankan("distribusibinomial", "0 0.5 1"), /Format/);
	assert.match(distribusi.jalankan("distribusi", ""), /Aksi/);
});

test("algoritma", () => {
	assert.match(algoritma.jalankan("algoritmaurut", "bubble 5 3 1"), /1 3 5/);
	assert.match(algoritma.jalankan("algoritmaurut", "sisip 3 1 2"), /1 2 3/);
	assert.match(algoritma.jalankan("algoritmacari", "linear 1 2 3 | 2"), /indeks 1/);
	assert.match(algoritma.jalankan("algoritmacari", "biner 1 2 3 4 | 4"), /Ditemukan/);
	assert.match(algoritma.jalankan("algoritmabigo", "n log n"), /linearitmik/);
	assert.match(algoritma.jalankan("algoritmarekursi", "faktorial 5"), /120/);
	assert.match(algoritma.jalankan("algoritmarekursi", "fibonacci 10"), /F\(10\) = 55/);
	assert.match(algoritma.jalankan("algoritmastack", "1 2 push 3 pop"), /Isi stack: 1 2/);
	assert.match(algoritma.jalankan("algoritma", ""), /Aksi/);
});

test("pencarian kata", () => {
	const db = fixture();
	const chat = "g";
	const buat = carikata.jalankan("carikatabuat", "", { db, chat, sender: A });
	assert.match(buat, /Cari Kata/);
	const s = db.carikataV41[chat];
	assert.equal(s.grid.length, 10);
	assert.match(carikata.jalankan("carikatabantu", "", { db, chat, sender: A }), /Bantuan/);
	assert.match(carikata.jalankan("carikatacek", "zzz", { db, chat, sender: A }), /bukan bagian/);
	assert.match(carikata.jalankan("carikatacek", s.kata[0], { db, chat, sender: A }), /Benar/);
	assert.match(carikata.jalankan("carikatacek", s.kata[0], { db, chat, sender: A }), /sudah ditemukan/);
	for (const k of s.kata.slice(1)) carikata.jalankan("carikatacek", k, { db, chat, sender: A });
	assert.equal(db.carikataV41[chat], undefined);
	assert.match(carikata.jalankan("carikataskor", "", { db, chat, sender: A }), /5 kata/);
	assert.match(carikata.jalankan("carikatacek", "x", { db, chat: "lain", sender: A }), /Belum ada permainan/);
});

test("kuis cepat", () => {
	const db = fixture();
	const chat = "g";
	assert.match(kuiscepat.jalankan("kuiscepatmulai", "", { db, chat, sender: A }), /60 detik/);
	const s = db.kuiscepatV41[chat];
	assert.match(kuiscepat.jalankan("kuiscepatjawab", String(s.jawaban + 1), { db, chat, sender: A }), /Salah/);
	assert.match(kuiscepat.jalankan("kuiscepatjawab", String(s.jawaban), { db, chat, sender: A }), /Benar/);
	assert.match(kuiscepat.jalankan("kuiscepatskor", "", { db, chat, sender: A }), /1 benar/);
	assert.match(kuiscepat.jalankan("kuiscepatpapan", "", { db, chat, sender: A }), /Papan/);
	db.kuiscepatV41[chat] = { tanya: "1 + 1", jawaban: 2, at: 1 };
	assert.match(kuiscepat.jalankan("kuiscepatjawab", "2", { db, chat, sender: A }), /Belum ada soal/);
});

test("simulasi saham", () => {
	const db = fixture();
	const harga = saham.hargaSaham("BBCA");
	assert.ok(harga > 9000 && harga < 11000);
	assert.match(saham.jalankan("sahamharga", "", { db, sender: A }), /BBCA/);
	assert.match(saham.jalankan("sahambeli", "BBCA 1", { db, sender: A }), /Beli BBCA 1 lot/);
	assert.match(saham.jalankan("sahamportofolio", "", { db, sender: A }), /BBCA: 1 lot/);
	assert.match(saham.jalankan("sahamriwayat", "", { db, sender: A }), /beli BBCA/);
	assert.match(saham.jalankan("sahamjual", "BBCA 1", { db, sender: A }), /Jual BBCA 1 lot/);
	assert.match(saham.jalankan("sahamjual", "BBCA 1", { db, sender: A }), /Lot tidak cukup/);
	assert.match(saham.jalankan("sahambeli", "XYZ 1", { db, sender: A }), /Format/);
	assert.match(saham.jalankan("sahambeli", "BBCA 1", { db, sender: B }), /tidak cukup/);
});

test("simulasi pasar", () => {
	const db = fixture();
	assert.match(pasar.jalankan("pasarharga", "", { db, sender: A }), /kopi/);
	assert.match(pasar.jalankan("pasarbeli", "kopi 2", { db, sender: A }), /Beli 2 kopi/);
	assert.match(pasar.jalankan("pasarjual", "kopi 1", { db, sender: A }), /Jual 1 kopi/);
	assert.match(pasar.jalankan("pasartren", "kopi", { db, sender: A }), /Tren kopi/);
	assert.match(pasar.jalankan("pasarpapan", "", { db, sender: A }), /Papan Pasar/);
	assert.match(pasar.jalankan("pasarjual", "kopi 99", { db, sender: A }), /Stok tidak cukup/);
	assert.match(pasar.jalankan("pasarbeli", "tidakada 1", { db, sender: A }), /Format/);
});

test("simulasi kredit", () => {
	const db = fixture();
	assert.match(kredit.jalankan("kreditsimulasi", "100000 5"), /Simulasi kredit/);
	assert.match(kredit.jalankan("kreditajukan", "100000 5", { db, sender: A }), /disetujui/);
	assert.match(kredit.jalankan("kreditajukan", "100000 5", { db, sender: A }), /Masih ada kredit aktif/);
	assert.match(kredit.jalankan("kreditstatus", "", { db, sender: A }), /Kredit Aktif/);
	assert.match(kredit.jalankan("kreditcicil", "", { db, sender: A }), /Pembayaran/);
	assert.match(kredit.jalankan("kreditlunas", "", { db, sender: A }), /Lunas/);
	assert.match(kredit.jalankan("kreditstatus", "", { db, sender: A }), /Tidak ada kredit aktif/);
	assert.match(kredit.jalankan("kreditriwayat", "", { db, sender: A }), /Riwayat Kredit/);
	assert.match(kredit.jalankan("kreditajukan", "1 1", { db, sender: A }), /Format/);
});

test("palet warna", () => {
	assert.match(palet.jalankan("paletacak", ""), /Warna acak: #[0-9a-f]{6}/);
	assert.match(palet.jalankan("paletcampur", "#ff0000 #0000ff"), /#800080/);
	assert.equal(palet.jalankan("paletgradien", "#000000 #ffffff").split("\n").length, 6);
	assert.equal(palet.jalankan("paletharmonis", "#ff0000").split("\n").length, 4);
	assert.match(palet.jalankan("paletkontras", "#ffffff #000000"), /21\.00:1/);
	assert.match(palet.jalankan("paletcampur", "x"), /Format/);
	assert.match(palet.jalankan("palet", ""), /Aksi/);
});

test("sidik jari data", () => {
	assert.match(sidik.jalankan("sidikmd5", "halo"), /^md5: [0-9a-f]{32}$/);
	assert.match(sidik.jalankan("sidiksha1", "halo"), /^sha1: [0-9a-f]{40}$/);
	assert.match(sidik.jalankan("sidiksha256", "halo"), /^sha256: [0-9a-f]{64}$/);
	assert.match(sidik.jalankan("sidiksha512", "halo"), /^sha512: [0-9a-f]{128}$/);
	assert.match(sidik.jalankan("sidikhmac", "halo | kunci"), /hmac-sha256/);
	assert.match(sidik.jalankan("sidikbanding", "halo | halo"), /identik/);
	assert.match(sidik.jalankan("sidikbanding", "a | b"), /Berbeda/);
	assert.match(sidik.jalankan("sidik", ""), /Aksi/);
});

test("totp", () => {
	const buat = totp.jalankan("totpbuat", "");
	const rahasia = buat.match(/Rahasia \(base32\): ([A-Z2-7]+)/)[1];
	const kode = kodeTotp(rahasia);
	assert.ok(/^\d{6}$/.test(kode));
	assert.match(totp.jalankan("totpcek", `${rahasia} ${kode}`), /cocok/);
	assert.match(totp.jalankan("totpcek", `${rahasia} 000000`), /tidak cocok|Kode tidak/);
	assert.match(totp.jalankan("totpsisa", ""), /Sisa waktu/);
	assert.match(totp.jalankan("totprahasia", rahasia), /Kode untuk rahasia/);
	assert.match(totp.jalankan("totp", ""), /Aksi/);
});

test("enkripsi", () => {
	const hasil = enkripsi.jalankan("enkripsiaes", "rahasia | sandi-ku");
	const teks = hasil.split("\n")[1];
	assert.match(enkripsi.jalankan("enkripsidekripsi", `${teks} | sandi-ku`), /rahasia/);
	assert.match(enkripsi.jalankan("enkripsidekripsi", `${teks} | salah`), /Gagal membuka/);
	assert.match(enkripsi.jalankan("enkripsikunci", ""), /Kunci acak/);
	assert.match(enkripsi.jalankan("enkripsiuji", ""), /lolos/);
	assert.match(enkripsi.jalankan("enkripsiinfo", ""), /AES-256-GCM/);
	assert.match(enkripsi.jalankan("enkripsiaes", "tanpa sandi"), /Sandi wajib/);
});

test("forum komunitas", () => {
	const db = fixture();
	assert.match(forum.jalankan("forumbuat", "Belajar Node | Bagaimana event loop?", { db, sender: A }), /dibuat/);
	assert.match(forum.jalankan("forumbuat", "Belajar Node | lagi", { db, sender: A }), /sudah ada/);
	assert.match(forum.jalankan("forumjawab", "Belajar Node | Pakai await", { db, sender: B }), /Jawaban/);
	assert.match(forum.jalankan("forumpapan", "", { db, sender: A }), /Belajar Node/);
	assert.match(forum.jalankan("forumcari", "node", { db, sender: A }), /Belajar Node/);
	assert.match(forum.jalankan("forumterima", "Belajar Node | 1", { db, sender: B }), /Hanya pembuat/);
	assert.match(forum.jalankan("forumterima", "Belajar Node | 1", { db, sender: A }), /terbaik/);
	assert.match(forum.jalankan("forumtutup", "Belajar Node |", { db, sender: A }), /ditutup/);
	assert.match(forum.jalankan("forumjawab", "Belajar Node | x", { db, sender: B }), /sudah ditutup/);
	assert.match(forum.jalankan("forumxyz", "", { db, sender: A }), /tidak dikenal/);
});

test("tantangan komunitas", () => {
	const db = fixture();
	assert.match(tantangan.jalankan("tantanganbuat", "7 hari menulis", { db, sender: A }), /dibuat/);
	assert.match(tantangan.jalankan("tantanganikut", "7 hari menulis", { db, sender: B }), /ikut/);
	assert.match(tantangan.jalankan("tantanganselesai", "7 hari menulis", { db, sender: B }), /Selesai/);
	assert.match(tantangan.jalankan("tantanganpapan", "", { db, sender: A }), /1\/1 selesai/);
	assert.match(tantangan.jalankan("tantangantutup", "7 hari menulis", { db, sender: B }), /Hanya pembuat/);
	assert.match(tantangan.jalankan("tantangantutup", "7 hari menulis", { db, sender: A }), /ditutup/);
	assert.match(tantangan.jalankan("tantanganikut", "tidakada", { db, sender: A }), /tidak ditemukan/);
});

test("kas grup", () => {
	const db = fixture();
	const chat = "g";
	assert.match(kas.jalankan("kasbuka", "", { db, chat, sender: A }), /dibuka/);
	assert.match(kas.jalankan("kascatat", "masuk 50000 iuran", { db, chat, sender: A }), /Saldo: 50\.000/);
	assert.match(kas.jalankan("kasutang", `${B} 20000`, { db, chat, sender: A }), /Saldo kas tetap 50\.000/);
	assert.match(kas.jalankan("kaslunas", `${B}`, { db, chat, sender: A }), /Lunas 20\.000/);
	assert.match(kas.jalankan("kasrekap", "", { db, chat, sender: A }), /Rekap Kas/);
	assert.match(kas.jalankan("kascatat", "keluar 999999 x", { db, chat, sender: A }), /tidak cukup/);
	assert.match(kas.jalankan("kastutup", "", { db, chat, sender: A }), /ditutup/);
	assert.match(kas.jalankan("kasrekap", "", { db, chat, sender: A }), /belum dibuka/);
});

test("buku kontak", () => {
	const db = fixture();
	assert.match(kontak.jalankan("kontaktambah", "Budi | 0812", { db, sender: A }), /disimpan/);
	assert.match(kontak.jalankan("kontaktambah", "Budi | 0812", { db, sender: A }), /sudah ada/);
	assert.match(kontak.jalankan("kontakcari", "bud", { db, sender: A }), /Budi: 0812/);
	assert.match(kontak.jalankan("kontakdaftar", "", { db, sender: A }), /Kontak/);
	assert.match(kontak.jalankan("kontakhapus", "1", { db, sender: A }), /dihapus/);
	assert.match(kontak.jalankan("kontakcari", "zzz", { db, sender: A }), /Tidak ada/);
	assert.match(kontak.jalankan("kontak", "", { db, sender: A }), /Aksi/);
});

test("pustaka prompt", () => {
	const db = fixture();
	assert.match(prompt.jalankan("promptdaftar", "", { db, sender: A }), /bawaan/);
	assert.match(prompt.jalankan("promptlihat", "ringkas", { db, sender: A }), /\{\{teks\}\}/);
	assert.match(prompt.jalankan("promptisi", "ringkas | isi panjang", { db, sender: A }), /isi panjang/);
	assert.match(prompt.jalankan("promptsimpan", "kode | Review: {{teks}}", { db, sender: A }), /disimpan/);
	assert.match(prompt.jalankan("prompthapus", "kode", { db, sender: A }), /dihapus/);
	assert.match(prompt.jalankan("prompthapus", "ringkas", { db, sender: A }), /Hanya prompt milikmu/);
	assert.match(prompt.jalankan("promptlihat", "tidakada", { db, sender: A }), /tidak ada/);
});

test("bagan teks", () => {
	assert.match(bagan.jalankan("baganbatang", "3 7 2"), /#/);
	assert.match(bagan.jalankan("bagangaris", "1 5 3"), /min 1 maks 5/);
	assert.match(bagan.jalankan("baganlingkar", "30 20 50"), /persen/);
	assert.match(bagan.jalankan("baganbanding", "1 2 3 4"), /Set A/);
	assert.match(bagan.jalankan("bagansparkline", "1 2 3 4 5"), /[▁▂▃▄▅▆▇█]+/);
	assert.match(bagan.jalankan("baganbatang", "1"), /minimal 2 angka/);
	assert.match(bagan.jalankan("bagan", ""), /Aksi/);
});

test("tambahan keluarga lama", async () => {
	const { fisika, satuan, matematika, efek } = await import("../lib/v40/indeks.js");
	assert.match(fisika.jalankan("fisikaohm", "12 2"), /6 ohm/);
	assert.match(fisika.jalankan("fisikaoptik", "10 30"), /Jarak bayangan/);
	assert.match(fisika.jalankan("fisikamomentum", "2 5"), /10 kg/);
	assert.match(fisika.jalankan("fisikausaha", "10 3"), /30 J/);
	assert.match(fisika.jalankan("fisikagravitasi", "5.97e24 1000 6.37e6"), /9.819/);
	assert.match(satuan.jalankan("satuansudut", "180 derajat radian"), /3,14159/);
	assert.match(satuan.jalankan("satuanenergi", "1 kkal kj"), /4,184/);
	assert.match(satuan.jalankan("satuantekanan", "1 atm kpa"), /101,325/);
	assert.match(matematika.jalankan("matematikapecahancampur", "7/2"), /3 1\/2/);
	assert.match(matematika.jalankan("matematikapembulatan", "3.14159 2"), /3\.14/);
	assert.match(matematika.jalankan("matematikarata", "1 2 3"), /Rata-rata: 2/);
	assert.match(matematika.jalankan("matematikamodusmedian", "1 2 2 3"), /Modus: 2/);
	const { Jimp } = await import("jimp");
	const img = new Jimp({ width: 12, height: 12, color: 0x336699ff });
	const buf = await img.getBuffer("image/png");
	for (const a of ["efekinvert", "efeksepia", "efekgrayscale", "efekposterize", "efeknormalize", "efekfisheye", "efekopacity", "efekfade"]) {
		assert.ok(Buffer.isBuffer((await efek.jalankan(a, "", buf)).buffer), a);
	}
});

test("kuisdata mencakup semua jenis", async () => {
	const { buatSoal, cocokJawaban } = await import("../lib/v40/kuis-data.js");
	assert.equal(JENIS_KUIS.length, 15);
	for (const jenis of JENIS_KUIS) {
		const soal = await buatSoal(jenis);
		assert.ok(soal && soal.jawaban.length, jenis);
		assert.equal(cocokJawaban(soal, soal.jawaban[0]), true, jenis);
	}
});

test("modul v41 bebas dependency baru dan state berbatas", () => {
	const p = JSON.parse(fs.readFileSync("package.json", "utf8"));
	for (const d of ["lodash", "moment", "mathjs", "otplib"]) assert.equal(Boolean(p.dependencies[d]), false, d);
	for (const f of ["lib/v41/kas.js", "lib/v41/forum.js", "lib/v41/tantangan.js", "lib/v41/saham.js"]) {
		const s = fs.readFileSync(f, "utf8");
		assert.match(s, /MAKS/, f);
	}
	const c = fs.readFileSync("lib/v41/carikata.js", "utf8");
	assert.match(c, /TTL/);
});
