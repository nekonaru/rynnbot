import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "fs";
import {
	statusV48, himpunan, relasi, teorigraf, petualangan, properti, pdf, gambar, foto,
	csv, html, silsilah, wishlist, deteksi, ensiklopedia, sandiklasik, perluasan,
} from "../lib/v48/indeks.js";
import { Jimp, JimpMime } from "jimp";
import { daftarCommandV2, jumlahCase } from "../lib/command-registry.js";
import { resolusiAksi } from "../lib/menu-aksi.js";

const A = "a@s.whatsapp.net";
const CHAT = "g";

function fixture() {
	return { users: { [A]: { money: 200000, promptV41: {} } }, kasV41: {}, forumV41: {}, tantanganV41: {}, turnamen: {}, warungV40: {}, catatanV40: {}, klubV40: {} };
}

test("v48 terdaftar", () => {
	assert.equal(statusV48().length, 16);
	const nama = new Set(daftarCommandV2().map((e) => e.command));
	for (const n of ["himpunan", "relasi", "teorigraf", "petualangan", "properti", "pdf", "gambar", "foto", "csv", "html", "silsilah", "wishlist", "deteksi", "ensiklopedia", "sandiklasik"]) assert.ok(nama.has(n), n);
	assert.equal(jumlahCase(), 2734);
});

test("v48 router aksi spasi", () => {
	assert.deepEqual(resolusiAksi("himpunan", ["gabung", "1", "2", ";", "3"]), { command: "himpunangabung", args: ["1", "2", ";", "3"] });
	assert.deepEqual(resolusiAksi("sandiklasik", ["caesar", "halo", "3"]), { command: "sandiklasikcaesar", args: ["halo", "3"] });
});

test("v48 himpunan", () => {
	assert.match(himpunan.jalankan("himpunangabung", "1 2 3 ; 3 4"), /1 2 3 4/);
	assert.match(himpunan.jalankan("himpunaniris", "1 2 3 ; 2 3 4"), /2 3/);
	assert.match(himpunan.jalankan("himpunanselisih", "1 2 3 ; 2"), /1 3/);
	assert.match(himpunan.jalankan("himpunanbagian", "1 2 ; 1 2 3"), /bagian/);
	assert.match(himpunan.jalankan("himpunanbagian", "1 4 ; 1 2 3"), /bukan/);
	assert.match(himpunan.jalankan("himpunankomplemen", "1 2 ; 1 2 3 4"), /3 4/);
	assert.match(himpunan.jalankan("himpunankardinal", "1 2 ; 2 3"), /gabungan: 3, irisan: 1/);
	assert.match(himpunan.jalankan("himpunangabung", ""), /Masukkan elemen/);
	assert.match(himpunan.jalankan("himpunan", ""), /Aksi/);
});

test("v48 relasi", () => {
	assert.match(relasi.jalankan("relasidomain", "1:2 2:3"), /Domain: 1 2/);
	assert.match(relasi.jalankan("relasirange", "1:2 2:3"), /Range: 2 3/);
	assert.match(relasi.jalankan("relasiinvers", "1:2 2:3"), /2:1 3:2/);
	assert.match(relasi.jalankan("relasikomposisi", "1:2 2:3 ; 3:4"), /2:4/);
	assert.match(relasi.jalankan("relasisifat", "1:1 2:2"), /Refleksif: true/);
	assert.match(relasi.jalankan("relasisifat", "1:2"), /Simetris: false/);
	assert.match(relasi.jalankan("relasidomain", "abc"), /Format pasangan/);
});

test("v48 teori graf", () => {
	assert.match(teorigraf.jalankan("teorigrafbfs", "A-B B-C"), /A -> B -> C/);
	assert.match(teorigraf.jalankan("teorigrafdfs", "A-B B-C"), /A -> B -> C/);
	assert.match(teorigraf.jalankan("teorigrafdijkstra", "A-B B-C"), /C: 2/);
	assert.match(teorigraf.jalankan("teorigrafjalur", "A-B B-C"), /dapat dikunjungi: ya/);
	assert.match(teorigraf.jalankan("teorigraftopologi", "A>B B>C"), /A -> B -> C/);
	assert.match(teorigraf.jalankan("teorigraftopologi", "A>B B>A"), /siklus/);
	assert.match(teorigraf.jalankan("teorigrafbfs", ""), /Masukkan sisi/);
});

test("v48 petualangan", () => {
	const db = fixture();
	assert.match(petualangan.jalankan("petualanganmulai", "", { db, chat: CHAT, sender: A }), /HUTAN/);
	assert.match(petualangan.jalankan("petualanganpilih", "2", { db, chat: CHAT, sender: A }), /SUNGAI/);
	assert.match(petualangan.jalankan("petualanganstatus", "", { db, chat: CHAT, sender: A }), /Nyawa: 95/);
	assert.match(petualangan.jalankan("petualanganpeta", "", { db, chat: CHAT, sender: A }), /Peta/);
	assert.match(petualangan.jalankan("petualanganpilih", "1", { db, chat: CHAT, sender: A }), /DESA/);
	assert.match(petualangan.jalankan("petualanganakhir", "", { db, chat: CHAT, sender: A }), /Perjalanan diakhiri/);
	assert.match(petualangan.jalankan("petualanganstatus", "", { db, chat: CHAT, sender: A }), /Belum ada permainan/);
});

test("v48 properti", () => {
	const db = fixture();
	const u = db.users[A];
	assert.match(properti.jalankan("propertibeli", "kios", { db, sender: A }), /dibeli/);
	assert.equal(u.money, 195000);
	u.propertiV48.kios.terakhir = Date.now() - 2 * 3600000;
	assert.match(properti.jalankan("propertisewa", "", { db, sender: A }), /Sewa dikumpulkan: 100/);
	assert.match(properti.jalankan("propertiupgrade", "kios", { db, sender: A }), /level 2/);
	assert.match(properti.jalankan("propertinilai", "", { db, sender: A }), /Nilai aset/);
	assert.match(properti.jalankan("propertilaporan", "", { db, sender: A }), /Laporan Properti/);
	assert.match(properti.jalankan("propertijual", "kios", { db, sender: A }), /dijual/);
	assert.match(properti.jalankan("propertijual", "kios", { db, sender: A }), /tidak dimiliki/);
	assert.match(properti.jalankan("propertibeli", "xyz", { db, sender: A }), /Pilih aset/);
});

test("v48 pdf", () => {
	const h = pdf.jalankan("pdfteks", "Judul | isi paragraf");
	assert.ok(Buffer.isBuffer(h.buffer));
	assert.equal(h.buffer.subarray(0, 5).toString(), "%PDF-");
	assert.match(pdf.jalankan("pdftabel", "nama,usia ; Budi,20").teks, /tabel/);
	assert.match(pdf.jalankan("pdfkartu", "Halo | dunia").teks, /kartu/);
	assert.match(pdf.jalankan("pdf", "").teks, /Aksi/);
	assert.match(pdf.jalankan("pdfteks", "").teks, /Masukkan/);
});

test("v48 gambar dan foto", async () => {
	const img = new Jimp({ width: 20, height: 20, color: 0x336699ff });
	const buf = await img.getBuffer(JimpMime.png);
	const resize = await gambar.jalankan("gambarresize", "10 10", buf);
	assert.match(resize.teks, /10x10/);
	assert.ok(Buffer.isBuffer((await gambar.jalankan("gambarkompres", "50", buf)).buffer));
	assert.ok(Buffer.isBuffer((await gambar.jalankan("gambarthumb", "", buf)).buffer));
	assert.ok(Buffer.isBuffer((await gambar.jalankan("gambarcrop", "5 5 5 5", buf)).buffer));
	assert.ok(Buffer.isBuffer((await gambar.jalankan("gambarputar", "90", buf)).buffer));
	assert.match((await gambar.jalankan("gambaresize", "", null)).teks, /gambar/i);
	assert.match((await gambar.jalankan("gambarxyz", "", buf)).teks, /tidak dikenal/);
	for (const a of ["fotoprofil", "fotopasfoto", "fotopolaroid", "fotobanner"]) {
		const h = await foto.jalankan(a, "", buf);
		assert.ok(Buffer.isBuffer(h.buffer), a);
	}
	const profil = await Jimp.read((await foto.jalankan("fotoprofil", "", buf)).buffer);
	assert.equal(profil.width, 300);
});

test("v48 csv dan html", () => {
	assert.match(csv.jalankan("csvtabel", "nama,usia\nBudi,20"), /Budi \| 20/);
	assert.match(csv.jalankan("csvinfo", "a,b\n1,2"), /Baris: 2/);
	assert.match(csv.jalankan("csvformat", "a,b\n1,2 | ;"), /a;b/);
	assert.equal(html.jalankan("htmlescape", "<b>"), "&lt;b&gt;");
	assert.equal(html.jalankan("htmlstrip", "<p>halo</p>"), "halo");
	assert.match(html.jalankan("htmltabel", "a,b ; 1,2"), /<table>/);
	assert.match(html.jalankan("html", ""), /Aksi/);
});

test("v48 silsilah dan wishlist", () => {
	const db = fixture();
	assert.match(silsilah.jalankan("silsilahtambah", "Budi | Ayah | Ibu", { db, sender: A }), /ditambahkan/);
	assert.match(silsilah.jalankan("silsilahtambah", "Budi", { db, sender: A }), /sudah ada/);
	assert.match(silsilah.jalankan("silsilahlihat", "", { db, sender: A }), /Budi/);
	assert.match(silsilah.jalankan("silsilahcari", "budi", { db, sender: A }), /Budi/);
	assert.match(silsilah.jalankan("silsilahhapus", "1", { db, sender: A }), /dihapus/);
	silsilah.jalankan("silsilahtambah", "Ani", { db, sender: A });
	assert.match(silsilah.jalankan("silsilahekspor", "", { db, sender: A }), /Ani/);
	assert.match(wishlist.jalankan("wishlisttambah", "Headset 250000", { db, sender: A }), /250\.000/);
	assert.match(wishlist.jalankan("wishlistlihat", "", { db, sender: A }), /Headset/);
	assert.match(wishlist.jalankan("wishlistacak", "", { db, sender: A }), /Headset/);
	assert.match(wishlist.jalankan("wishlisthapus", "1", { db, sender: A }), /dihapus/);
});

test("v48 deteksi heuristik", () => {
	assert.match(deteksi.jalankan("deteksibahasa", "This is a test of the system"), /Inggris/);
	assert.match(deteksi.jalankan("deteksibahasa", "aku dan kamu tidak di sini"), /Indonesia/);
	assert.match(deteksi.jalankan("deteksiemosi", "aku sedih dan kecewa"), /sedih/);
	assert.match(deteksi.jalankan("deteksispam", "PROMO GRATIS KLIK https://x"), /mencurigakan/);
	assert.match(deteksi.jalankan("deteksiformalitas", "mohon berkenan hadir"), /formal/);
	assert.match(deteksi.jalankan("deteksikata", "satu dua dua"), /Unik: 2/);
	assert.match(deteksi.jalankan("deteksi", ""), /Aksi/);
});

test("v48 ensiklopedia", async () => {
	assert.match(await ensiklopedia.jalankan("ensiklopediadaftar", ""), /Negara/);
	assert.match(await ensiklopedia.jalankan("ensiklopediacari", "rendang"), /Rendang/i);
	assert.match(await ensiklopedia.jalankan("ensiklopediaacak", "planet"), /Planet/);
	assert.match(await ensiklopedia.jalankan("ensiklopediadetail", "negara Indonesia"), /Nusantara|Jakarta/);
	assert.match(await ensiklopedia.jalankan("ensiklopediakategori", ""), /Dataset/);
	assert.match(await ensiklopedia.jalankan("ensiklopediacari", "zzzz"), /Tidak ada/);
});

test("v48 sandi klasik", () => {
	assert.equal(sandiklasik.jalankan("sandiklasikcaesar", "halo 3"), "kdor");
	assert.equal(sandiklasik.jalankan("sandiklasikatbash", "halo"), "szol");
	assert.equal(sandiklasik.jalankan("sandiklasikvigenere", "halo kunci"), "ruyq");
	const rail = sandiklasik.jalankan("sandiklasikrailfence", "halo dunia 3");
	assert.notEqual(rail, "halo dunia");
	assert.equal([...rail.replace(/\s/g, "")].sort().join(""), [..."halodunia"].sort().join(""));
	assert.equal(sandiklasik.jalankan("sandiklasiksubstitusi", "abc qwertyuiopasdfghjklzxcvbnm"), "qwe");
	assert.match(sandiklasik.jalankan("sandiklasikdaftar", ""), /caesar/);
	assert.match(sandiklasik.jalankan("sandiklasikcaesar", "halo"), /Format/);
	assert.match(sandiklasik.jalankan("sandiklasiksubstitusi", "abc pendek"), /26 huruf/);
});

test("v48 perluasan matematika fisika kartu", () => {
	assert.match(perluasan.fisika("fisikapotensial", "2 10 5"), /100 J/);
	assert.match(perluasan.fisika("fisikainduksi", "2 3 4"), /24 V/);
	assert.match(perluasan.fisika("fisikatermodinamika", "10 2 5"), /20 J/);
	assert.match(perluasan.fisika("fisikarelativitas", "0.6"), /1,25/);
	assert.match(perluasan.matematika("matematikamodul", "10 3"), /1/);
	assert.match(perluasan.matematika("matematikainversmod", "3 7"), /5/);
	assert.match(perluasan.matematika("matematikaphimod", "10"), /4/);
	assert.match(perluasan.matematika("matematikakongruen", "10 4 3"), /benar/);
	assert.match(perluasan.kartu("kartublackjack", ""), /Blackjack/);
	assert.match(perluasan.kartu("kartubaccarat", ""), /Baccarat/);
	assert.match(perluasan.kartu("kartupoker", ""), /Poker/);
	assert.match(perluasan.kartu("karturemi", ""), /Remi/);
});

test("v48 perluasan warung saham kredit", () => {
	const db = fixture();
	db.warungV40[CHAT] = { nama: "W", uang: 5000, stok: { kopi: { jumlah: 5, harga: 100 } }, level: 1, terjual: 0 };
	db.users[A].sahamV41 = { BBCA: { lot: 1, total: 100 } };
	assert.match(perluasan.warung("warungrekrut", "", { db, chat: CHAT }), /Pekerja: 1/);
	assert.match(perluasan.warung("warungiklan", "", { db, chat: CHAT }), /Iklan aktif/);
	assert.match(perluasan.warung("warungproduk", "teh 500", { db, chat: CHAT }), /teh/);
	assert.match(perluasan.warung("warungxyz", "", { db, chat: CHAT }), /tidak dikenal/);
	assert.match(perluasan.saham("sahamrekap", "", { db, sender: A }), /Rekap Saham/);
	assert.match(perluasan.saham("sahamorder", "BBCA 1 1", { db, sender: A }), /disimpan/);
	assert.match(perluasan.saham("sahamorder", "BBCA 1 999999", { db, sender: A }), /Harga sekarang/);
	db.users[A].kreditV41 = { pokok: 100000, tenor: 5, sisa: 50000, cicilan: 10500, dibayar: 50000 };
	assert.match(perluasan.kredit("kreditdenda", "", { db, sender: A }), /Denda/);
	assert.match(perluasan.kredit("kreditpercepat", "10000", { db, sender: A }), /Dipercepat/);
	assert.match(perluasan.kredit("kreditpercepat", "abc", { db, sender: A }), /Format/);
});

test("v48 perluasan teks dan data", () => {
	assert.equal(perluasan.markdown("markdownkode", "halo"), "`halo`");
	assert.match(perluasan.markdown("markdownkutipan", "a\nb"), /> a\n> b/);
	assert.match(perluasan.markdown("markdowntabel", "a,b ; 1,2"), /\| a/);
	assert.match(perluasan.json("jsonformat", '{"a":1}'), /"a": 1/);
	assert.equal(perluasan.json("jsonminify", '{ "a": 1 }'), '{"a":1}');
	assert.match(perluasan.json("jsonvalidasi", '{"a":1}'), /valid/);
	assert.match(perluasan.json("jsonvalidasi", "{"), /tidak valid/);
	assert.match(perluasan.bagan("baganheat", "1 2 3 4"), /[ .:-=+*#%@]/);
	assert.match(perluasan.bagan("bagantabel", "1 5"), /#/);
});

test("v48 perluasan forum tantangan kas", () => {
	const db = fixture();
	db.forumV41 = { topik: { judul: "Topik", isi: "x", pembuat: A, jawaban: [], tutup: true } };
	db.tantanganV41 = { t: { nama: "T", pembuat: A, peserta: [], selesai: [], tutup: false } };
	db.kasV41[CHAT] = { saldo: 1000, catatan: [{ jenis: "masuk", jumlah: 1000 }], utang: {}, at: Date.now() };
	assert.match(perluasan.forum("forumlapor", "topik | tidak sopan", { db, sender: A }), /Laporan/);
	assert.match(perluasan.forum("forummoderasi", "topik | pin", { db, sender: A, isCreator: true }), /disematkan/);
	assert.match(perluasan.forum("forummoderasi", "topik | pin", { db, sender: A, isCreator: false }), /owner/);
	assert.match(perluasan.forum("forumarsip", "", { db, sender: A }), /Arsip/);
	assert.match(perluasan.tantangan("tantanganhadiah", "t | 10", { db, sender: A }), /Hadiah 10/);
	assert.match(perluasan.tantangan("tantanganreset", "t", { db, sender: A }), /direset/);
	assert.match(perluasan.kas("kastutupbuku", "", { db, chat: CHAT }), /Buku ditutup/);
	assert.match(perluasan.kas("kasimpor", "masuk 500 x; keluar 200 y", { db, chat: CHAT }), /Masuk 500, keluar 200/);
});

test("v48 perluasan catatan prompt statistik", () => {
	const db = fixture();
	db.catatanV40 = { [A]: [{ teks: "a", tag: "", at: Date.now() }, { teks: "b", tag: "", at: Date.now() }] };
	db.promptV41 = { [A]: { satu: "Isi {{x}}", dua: "Lagi {{y}}" } };
	assert.match(perluasan.catatan("catatanpin", "1", { db, sender: A }), /aktif/);
	assert.match(perluasan.catatan("catatanarsip", "1", { db, sender: A }), /diarsipkan/);
	assert.equal(db.users[A].catatanArsipV48.length, 1);
	assert.match(perluasan.prompt("prompttemplate", "satu", { db, sender: A }), /x/);
	assert.match(perluasan.prompt("promptgabung", "satu | dua", { db, sender: A }), /satu-gabung/);
	db.users[A].klubV40 = undefined;
	db.klubV40 = { k: { nama: "K", anggota: [A], kas: 100 } };
	assert.match(perluasan.statistikku("statistikkuklub", "", { db, sender: A }), /K: 1 anggota/);
	db.users[A].kreditV41 = { pokok: 1000, sisa: 500, cicilan: 100, dibayar: 500 };
	assert.match(perluasan.statistikku("statistikkukredit", "", { db, sender: A }), /Sisa: 500/);
});

test("v48 perluasan turnamen bot diagnosa", () => {
	const db = fixture();
	db.turnamen[CHAT] = { peserta: ["a", "b", "c"], bracket: { babak: 1 } };
	assert.match(perluasan.turnamen("turnamenseed", "", { db, chat: CHAT }), /1\. a/);
	assert.match(perluasan.turnamen("turnamengrup", "2", { db, chat: CHAT }), /Grup A/);
	assert.match(perluasan.turnamen("turnamenbagan", "", { db, chat: CHAT }), /Bagan Turnamen/);
	assert.match(perluasan.bot("botmemori", ""), /Heap/);
	assert.match(perluasan.bot("botdatabase", ""), /Pengguna/);
	assert.match(perluasan.bot("botmodul", ""), /Modul fitur/);
	assert.match(perluasan.bot("botlingkungan", ""), /Node/);
	assert.match(perluasan.diagnosa("diagnosamemori", ""), /Heap/);
	assert.match(perluasan.diagnosa("diagnosacpu", ""), /CPU/);
	assert.match(perluasan.diagnosa("diagnosadisk", ""), /Disk|tidak mendukung/);
	assert.match(perluasan.diagnosa("diagnosajaringan", ""), /IPv4|Tidak ada|:/);
});
