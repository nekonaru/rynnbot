import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "fs";
import {
	statusV50, musik, astronomi, kalkulus, ekspresi, analisis, dev, subnet, http, mime,
	sql, xml, fokus, perjalanan, kompresi, zip, perluasan,
} from "../lib/v50/indeks.js";
import { Jimp, JimpMime } from "jimp";
import { daftarCommandV2, jumlahCase } from "../lib/command-registry.js";
import { resolusiAksi } from "../lib/menu-aksi.js";

const A = "a@s.whatsapp.net";

function fixture() {
	return { users: { [A]: { money: 100000, perjalananV50: { aktif: null, arsip: [] } } }, fokusV50: {} };
}

test("v50 terdaftar", () => {
	assert.equal(statusV50().length, 16);
	const nama = new Set(daftarCommandV2().map((e) => e.command));
	for (const n of ["musik", "astronomi", "kalkulus", "ekspresi", "analisis", "dev", "subnet", "http", "mime", "sql", "xml", "fokus", "perjalanan", "kompresi", "zip"]) assert.ok(nama.has(n), n);
	assert.equal(jumlahCase(), 2734);
});

test("v50 router aksi spasi", () => {
	assert.deepEqual(resolusiAksi("musik", ["akor", "C", "mayor"]), { command: "musikakor", args: ["C", "mayor"] });
	assert.deepEqual(resolusiAksi("kalkulus", ["turunan", "x^2", "3"]), { command: "kalkulusturunan", args: ["x^2", "3"] });
	assert.deepEqual(resolusiAksi("http", ["kode", "404"]), { command: "httpkode", args: ["404"] });
});

test("v50 musik", () => {
	assert.match(musik.jalankan("musikakor", "C mayor"), /C4 E4 G4/);
	assert.match(musik.jalankan("musiktangga", "A minor"), /A4/);
	assert.match(musik.jalankan("musiktranspose", "C4 3"), /D#4/);
	assert.match(musik.jalankan("musikfrekuensi", "A4"), /440 Hz/);
	assert.match(musik.jalankan("musikinterval", "C4 E4"), /ters mayor/);
	assert.match(musik.jalankan("musikinterval", "C4 C5"), /oktaf/);
	assert.match(musik.jalankan("musikprogresi", "C mayor"), /I-V-vi-IV/);
	assert.match(musik.jalankan("musikakor", "Z mayor"), /Format/);
	assert.match(musik.jalankan("musikakor", "C xyz"), /Jenis akor/);
	assert.match(musik.jalankan("musik", ""), /81 aksi/);
});

test("v50 astronomi", async () => {
	assert.match(await astronomi.jalankan("astronomiplanet", "Mars"), /mars/i);
	assert.match(await astronomi.jalankan("astronomiplanet", ""), /Planet tersedia/);
	assert.match(await astronomi.jalankan("astronomifasebulan", "2026-01-01"), /Fase:/);
	assert.match(await astronomi.jalankan("astronomifasebulan", "bukan"), /Format tanggal/);
	assert.match(await astronomi.jalankan("astronomijarak", "1 au km"), /149\.597\.870/);
	assert.match(await astronomi.jalankan("astronomibanding", "Mars Venus"), /lebih besar|sama/);
	assert.match(await astronomi.jalankan("astronomibanding", ""), /Format/);
	assert.match(await astronomi.jalankan("astronomiacak", ""), /\*/);
	assert.match(await astronomi.jalankan("astronomiplanet", "TidakAda"), /tidak ditemukan/);
});

test("v50 ekspresi dan kalkulus", () => {
	assert.match(ekspresi.jalankan("ekspresihitung", "(2+3)*4"), /Hasil: 20/);
	assert.match(ekspresi.jalankan("ekspresihitung", "sqrt(16)+2^3"), /Hasil: 12/);
	assert.match(ekspresi.jalankan("ekspresivalidasi", "1+"), /tidak valid/);
	assert.match(ekspresi.jalankan("ekspresivalidasi", "2*3"), /valid/);
	assert.match(ekspresi.jalankan("ekspresifungsi", ""), /sqrt/);
	assert.match(ekspresi.jalankan("ekspresihitung", "1/0"), /nol|Gagal/);
	assert.match(kalkulus.jalankan("kalkulusturunan", "x^2 3"), /6/);
	assert.match(kalkulus.jalankan("kalkulusintegral", "x 0 2"), /2/);
	assert.match(kalkulus.jalankan("kalkuluslimit", "sin(x)/x 0"), /1/);
	assert.match(kalkulus.jalankan("kalkulusderet", "1/x 10"), /2,9/);
	assert.match(kalkulus.jalankan("kalkulusmaksimum", "4x-x^2 0 5"), /4/);
	assert.match(kalkulus.jalankan("kalkulus", ""), /Aksi/);
});

test("v50 analisis data", () => {
	assert.match(analisis.jalankan("analisisringkas", "1 2 3"), /Rata-rata: 2/);
	assert.match(analisis.jalankan("analisismodus", "1 2 2 3"), /Modus: 2/);
	assert.match(analisis.jalankan("analisisoutlier", "1 2 3 100"), /100/);
	assert.match(analisis.jalankan("analisistren", "1 2 3"), /naik/);
	assert.match(analisis.jalankan("analisissebaran", "1 2 3 4"), /Simpangan baku/);
	assert.match(analisis.jalankan("analisisringkas", ""), /Masukkan angka/);
	assert.match(analisis.jalankan("analisisxyz", "1 2"), /tidak dikenal/);
});

test("v50 dev utilities", () => {
	assert.match(dev.jalankan("devdiff", "a\nb | a\nc"), /- b[\s\S]*\+ c/);
	assert.match(dev.jalankan("devregex", "\\d+ | abc 123"), /123/);
	assert.match(dev.jalankan("devregex", "[ | x"), /tidak valid/);
	assert.match(dev.jalankan("devcron", "0 9 * * 1-5"), /menit: 0/);
	assert.match(dev.jalankan("devtimestamp", ""), /Epoch sekarang/);
	assert.match(dev.jalankan("devtimestamp", "0"), /1970/);
	const header = Buffer.from(JSON.stringify({ alg: "none" })).toString("base64url");
	const payload = Buffer.from(JSON.stringify({ a: 1 })).toString("base64url");
	assert.match(dev.jalankan("devjwt", `${header}.${payload}.x`), /Payload:[\s\S]*"a": 1/);
	assert.match(dev.jalankan("devhexdump", "halo"), /68 61 6c 6f/);
	assert.match(dev.jalankan("dev", ""), /Aksi/);
});

test("v50 subnet", () => {
	assert.match(subnet.jalankan("subnetcidr", "192.168.1.10/24"), /Network: 192\.168\.1\.0/);
	assert.match(subnet.jalankan("subnetcidr", "192.168.1.10/24"), /Host bisa dipakai: 254/);
	assert.equal(subnet.jalankan("subnetbagi", "192.168.1.0/24 4").split("\n").length, 4);
	assert.match(subnet.jalankan("subnethost", "10.0.0.0/30"), /2/);
	assert.match(subnet.jalankan("subnetmask", "24"), /255\.255\.255\.0/);
	assert.match(subnet.jalankan("subnetkelas", "10.0.0.1"), /Kelas A[\s\S]*privat/);
	assert.match(subnet.jalankan("subnetkelas", "8.8.8.8"), /publik/);
	assert.match(subnet.jalankan("subnetcidr", "999"), /Format/);
	assert.match(subnet.jalankan("subnetbagi", "10.0.0.0/24 3"), /pangkat dua/);
});

test("v50 http dan mime", () => {
	assert.match(http.jalankan("httpkode", "404"), /404 Not Found/);
	assert.match(http.jalankan("httpkode", "999"), /tidak ada/);
	assert.match(http.jalankan("httpkategori", "4"), /Kesalahan klien/);
	assert.match(http.jalankan("httpdaftar", ""), /200 OK/);
	assert.match(mime.jalankan("mimecari", "pdf"), /application\/pdf/);
	assert.match(mime.jalankan("mimeekstensi", "application/json"), /json/);
	assert.match(mime.jalankan("mimedaftar", ""), /png/);
	assert.match(mime.jalankan("mimecari", "zzz"), /Tidak ada/);
});

test("v50 sql dan xml", () => {
	const f = sql.jalankan("sqlformat", "select a,b from t where a=1");
	assert.match(f, /SELECT/);
	assert.match(f, /\nFROM/);
	assert.match(sql.jalankan("sqltabel", "select * from users join orders on users.id=orders.user"), /users, orders/);
	assert.match(sql.jalankan("sqlkolom", "select a, b as x from t"), /a, b/);
	assert.equal(sql.jalankan("sqlminify", "select   a\nfrom t"), "select a from t");
	assert.match(xml.jalankan("xmlformat", "<a><b>1</b></a>"), /\n  <b>/);
	assert.equal(xml.jalankan("xmlminify", "<a>\n  <b>1</b>\n</a>"), "<a><b>1</b></a>");
	assert.match(xml.jalankan("xmltag", "<a><b>1</b></a>"), /a: 2/);
});

test("v50 fokus", () => {
	const db = fixture();
	assert.match(fokus.jalankan("fokusmulai", "25", { db, sender: A }), /25 menit/);
	assert.match(fokus.jalankan("fokusstatus", "", { db, sender: A }), /Sisa waktu/);
	assert.match(fokus.jalankan("fokusjeda", "", { db, sender: A }), /Dijeda/);
	assert.match(fokus.jalankan("fokuslanjut", "", { db, sender: A }), /Dilanjutkan/);
	assert.match(fokus.jalankan("fokusselesai", "", { db, sender: A }), /Sesi selesai/);
	assert.match(fokus.jalankan("fokusstatus", "", { db, sender: A }), /Belum ada sesi/);
});

test("v50 perjalanan", () => {
	const db = fixture();
	assert.match(perjalanan.jalankan("perjalananrencana", "Bali 3", { db, sender: A }), /Bali/);
	assert.match(perjalanan.jalankan("perjalanananggaran", "3000000", { db, sender: A }), /3\.000\.000/);
	assert.match(perjalanan.jalankan("perjalananpacking", "baju", { db, sender: A }), /1/);
	assert.match(perjalanan.jalankan("perjalananlihat", "", { db, sender: A }), /Bali[\s\S]*baju/);
	assert.match(perjalanan.jalankan("perjalanansimpan", "", { db, sender: A }), /disimpan/);
	assert.match(perjalanan.jalankan("perjalananlihat", "", { db, sender: A }), /Belum ada rencana aktif/);
});

test("v50 kompresi", () => {
	const gz = kompresi.jalankan("kompresigzip", "halo dunia");
	const b64 = gz.split("\n").pop();
	assert.match(kompresi.jalankan("kompresigunzip", b64), /halo dunia/);
	assert.match(kompresi.jalankan("kompresiinfo", "halo dunia"), /Rasio/);
	assert.match(kompresi.jalankan("kompresigunzip", "bukan base64"), /Gagal membuka/);
	assert.match(kompresi.jalankan("kompresi", ""), /Aksi/);
});

test("v50 zip menolak input tidak valid", async () => {
	assert.match((await zip.jalankan("zipinfo", "", null)).teks, /Reply berkas/);
	assert.match((await zip.jalankan("zipinfo", "", Buffer.from("bukan zip"))).teks, /Gagal membaca/);
	assert.match((await zip.jalankan("zipxyz", "", Buffer.from("x"))).teks, /tidak dikenal/);
});

test("v50 perluasan media dan catur", async () => {
	const img = new Jimp({ width: 16, height: 16, color: 0x336699ff });
	const buf = await img.getBuffer(JimpMime.png);
	assert.match((await perluasan.ascii("asciigambar", "", buf)).teks, /ASCII 56 kolom/);
	assert.match((await perluasan.ascii("asciigambar", "", null)).teks, /gambar/);
	assert.ok(Buffer.isBuffer((await perluasan.efek("efekemboss", "", buf)).buffer));
	assert.ok(Buffer.isBuffer((await perluasan.efek("efektepi", "", buf)).buffer));
	assert.match((await perluasan.efek("efekxyz", "", buf)).teks, /tidak dikenal/);
	assert.ok(Buffer.isBuffer((await perluasan.gambar("gambargrayscale", "", buf)).buffer));
	assert.ok(Buffer.isBuffer((await perluasan.gambar("gambarflip", "", buf)).buffer));
	assert.ok(Buffer.isBuffer((await perluasan.foto("fotostiker", "", buf)).buffer));
	assert.ok(Buffer.isBuffer((await perluasan.foto("fotokartun", "", buf)).buffer));
	assert.match(perluasan.zodiak("zodiakshio", "2020"), /Tikus \(Logam\)/);
	assert.match(perluasan.kodewarna("kodewarnaansi", "#ff0000"), /ANSI 256: 196/);
	assert.match(perluasan.catur("caturfen", ""), /r  n  b/);
	assert.match(perluasan.catur("caturlangkah", ""), /Langkah legal/);
	assert.match(perluasan.catur("caturpgn", "1. e4 e5 2. Nf3"), /FEN:/);
	assert.match(perluasan.catur("caturfen", "bukan fen"), /tidak valid/i);
});

test("v50 penyelesai sudoku", () => {
	const soal = "530070000600195000098000060800060003400803001700020006060000280000419005000080079";
	const hasil = perluasan.sudoku("sudokusolve", soal);
	assert.match(hasil, /Solusi/);
	assert.match(hasil, /5 3 4 6 7 8 9 1 2/);
	assert.match(perluasan.sudoku("sudokusolve", "123"), /81 digit/);
});

test("v50 perluasan data", () => {
	assert.match(perluasan.csv("csvfilter", "nama,usia\nBudi,20\nAni,21 | usia 20"), /Budi/);
	assert.match(perluasan.csv("csvsort", "nama,usia\nBudi,20\nAni,21 | usia desc"), /Ani[\s\S]*Budi/);
	assert.match(perluasan.csv("csvkolom", "nama,usia |"), /1\. nama/);
	assert.equal(perluasan.markdown("markdowntautan", "Rynn | https://x"), "[Rynn](https://x)");
	assert.equal(perluasan.markdown("markdowngambar", "logo | https://x/a.png"), "![logo](https://x/a.png)");
	assert.match(perluasan.markdown("markdowntugas", "beli susu\nx bayar"), /\[ \] beli susu[\s\S]*\[x\] bayar/);
	assert.match(perluasan.json("jsonkunci", '{"a":1,"b":2}'), /a, b/);
	assert.match(perluasan.json("jsoncari", 'a | {"a":{"b":2}}'), /a = \{"b":2\}/);
	assert.match(perluasan.json("jsonratakan", '{"a":{"b":1},"c":[1]}'), /a\.b = 1/);
	assert.match(perluasan.json("jsoncari", 'z | {"a":1}'), /tidak ditemukan/);
});

test("v50 perluasan graf distribusi kartu", () => {
	assert.match(perluasan.teorigraf("teorigrafderajat", "A-B B-C"), /A: 1[\s\S]*B: 2/);
	assert.match(perluasan.teorigraf("teorigrafkomponen", "A-B C-D"), /Komponen \(2\)/);
	assert.match(perluasan.teorigraf("teorigrafsiklus", "A-B B-C C-A"), /memiliki siklus/);
	assert.match(perluasan.teorigraf("teorigrafsiklus", "A-B B-C"), /tidak memiliki siklus/);
	assert.match(perluasan.teorigraf("teorigrafmst", "A-B:1 B-C:2 A-C:5"), /Total bobot: 3/);
	assert.match(perluasan.distribusi("distribusigeometri", "0.5 2"), /P\(X = 2\) = 0,25/);
	assert.match(perluasan.distribusi("distribusieksponensial", "1 1"), /CDF = 0,6321/);
	assert.match(perluasan.distribusi("distribusiseragam", "0 10 5"), /PDF = 0,1[\s\S]*CDF = 0,5/);
	assert.match(perluasan.kartu("kartudomino", ""), /Domino \(7 kartu\)/);
	assert.match(perluasan.kartu("kartucapsa", ""), /Capsa \(7 kartu\)/);
	assert.match(perluasan.kartu("kartuqiuqiu", ""), /Qiu Qiu/);
});
