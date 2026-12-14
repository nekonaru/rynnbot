import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "fs";
import { artiMimpi, artiNama, cocokNama, arahRezeki, jalankan as primbonJalankan } from "../lib/v56/primbon.js";
import { mulai, rekan, berhenti, berikutnya, statusAntre } from "../lib/v56/anon.js";
import { buat, ikut, undi, batal, pilihPemenang } from "../lib/v56/giveaway.js";
import { simpan, hapus, info, daftarHariIni, parseTanggal } from "../lib/v56/ultah.js";
import { entri, dungeon, latih, sembuh, status as rpgStatus } from "../lib/v56/rpg.js";
import { validasiTerabox, ekstrakLinkUnduh } from "../lib/v56/unduh.js";
import { prosesPiksel, MODE_AIFOTO } from "../lib/v56/aifoto.js";
import { jumlahCase, statistikRegistry, daftarKategoriCommand } from "../lib/command-registry.js";

const A = "628111@s.whatsapp.net";
const B = "628222@s.whatsapp.net";
const C = "628333@s.whatsapp.net";
const T0 = new Date("2026-12-13T10:00:00Z").getTime();

test("v56: tidak ada konten sholat di kode dan dokumentasi", () => {
	const berkas = ["handler.js", "index.js", "settings.js", "src/message.js", "README.md", "lib/daftar-perintah.txt", "lib/template_menu.js"];
	const pola = /sholat|shalat|waktusholat|jadwalSholat|intervalSholat/i;
	for (const f of berkas) assert.equal(pola.test(fs.readFileSync(f, "utf8")), false, `masih ada konten sholat di ${f}`);
	assert.equal(fs.readFileSync("handler.js", "utf8").includes('case "waktusholat"'), false);
});

test("v56: primbon arti mimpi, nama, cocok, dan rezeki deterministik", () => {
	assert.match(artiMimpi("gigi"), /percaya diri/);
	assert.match(artiMimpi("terbang tinggi"), /bebas/);
	assert.ok(artiMimpi("sesuatu yang aneh"));
	assert.match(artiNama("Rina"), /Huruf awal R/);
	const cocok = cocokNama("Rina", "Rini");
	assert.ok(cocok.skor >= 60 && cocok.skor <= 98);
	assert.deepEqual(cocokNama("Rina", "Budi"), cocokNama("Rina", "Budi"));
	const rez = arahRezeki("Rina");
	assert.ok(rez.arah && rez.warna && rez.angka >= 1 && rez.angka <= 9);
	assert.match(primbonJalankan("primbon", ""), /Primbon/);
	assert.match(primbonJalankan("primbon", "mimpi gigi"), /Arti Mimpi/);
});

test("v56: anon memasangkan, meneruskan, dan berhenti", () => {
	const db = {};
	assert.equal(mulai(db, A, "chatA", T0).status, "menunggu");
	assert.equal(statusAntre(db, A, T0), "menunggu");
	const pas = mulai(db, B, "chatB", T0);
	assert.equal(pas.status, "pasangan");
	assert.equal(pas.partner, A);
	assert.equal(rekan(db, A, T0).chat, "chatB");
	assert.equal(rekan(db, B, T0).chat, "chatA");
	const ganti = berikutnya(db, A, "chatA", T0 + 1000);
	assert.equal(ganti.status, "menunggu");
	assert.equal(rekan(db, B, T0 + 1000), null);
	assert.ok(berhenti(db, B, T0 + 2000) === null);
	assert.equal(statusAntre(db, A, T0 + 2000), "menunggu");
	berhenti(db, A, T0 + 3000);
	assert.equal(statusAntre(db, A, T0 + 3000), "kosong");
});

test("v56: giveaway buat, ikut unik, undi oleh pembuat", () => {
	const db = {};
	assert.match(buat(db, "g", A, "Pulsa", 60, T0).teks, /Giveaway dibuka/);
	assert.match(ikut(db, "g", B, T0), /ikut giveaway/);
	assert.match(ikut(db, "g", B, T0), /sudah ikut/);
	ikut(db, "g", C, T0);
	assert.match(undi(db, "g", B, {}, T0).teks, /Hanya pembuat/);
	const hasil = undi(db, "g", A, {}, T0, () => 0.99);
	assert.match(hasil.teks, /Pemenang: @628333/);
	assert.equal(hasil.pemenang, C);
	assert.equal(pilihPemenang([], () => 0.5), null);
	assert.match(batal(db, "g", A), /Belum ada giveaway/);
});

test("v56: ultah simpan, cek hari ini, dan hapus", () => {
	const db = { users: { [A]: { name: "Ani" }, [B]: { name: "Budi" } } };
	assert.deepEqual(parseTanggal("2000-05-17"), { md: "05-17", tahun: 2000 });
	assert.deepEqual(parseTanggal("17-05"), { md: "05-17", tahun: null });
	assert.equal(parseTanggal("31-99"), null);
	assert.match(simpan(db, A, "17-05"), /disimpan/);
	simpan(db, B, "2001-12-13");
	const hariIni = daftarHariIni(db, new Date("2026-12-13T00:00:00"));
	assert.equal(hariIni.length, 1);
	assert.equal(hariIni[0].jid, B);
	assert.match(info(db, A), /05-17|17-05/);
	assert.match(hapus(db, A), /dihapus/);
	assert.match(info(db, A), /belum menyimpan/i);
});

test("v56: rpg dungeon deterministik dan sembuh", () => {
	const db = {};
	const e = entri(db, A, T0);
	const hasil1 = dungeon(db, A, T0);
	assert.match(hasil1, /Dungeon/);
	const snap = { ...entri(db, A, T0) };
	assert.ok(snap.menang + snap.kalah >= 1);
	assert.match(latih({ users: {} }, "x", T0), /pengguna|Latihan/);
	assert.match(sembuh(db, A), /Nyawa pulih|penuh|tidak cukup/);
	assert.match(rpgStatus(db, A, T0), /Level/);
});

test("v56: terabox validasi host dan ekstrak tautan", () => {
	assert.ok(validasiTerabox("cek https://www.terabox.com/s/abc123 sekarang"));
	assert.equal(validasiTerabox("https://evil.example.com/file"), null);
	assert.equal(validasiTerabox("bukan tautan"), null);
	const html = `<a href="https://dl.terabox.com/dlink?x=1">unduh</a>`;
	assert.equal(ekstrakLinkUnduh(html), "https://dl.terabox.com/dlink?x=1");
	assert.equal(ekstrakLinkUnduh("<p>tidak ada</p>"), null);
});

test("v56: aifoto proses piksel poster, bw, dan sketsa", () => {
	assert.deepEqual([...MODE_AIFOTO], ["poster", "bw", "sketsa"]);
	const data = new Uint8ClampedArray([255, 128, 0, 255, 10, 20, 30, 255]);
	const poster = prosesPiksel(data, "poster");
	assert.ok(poster[0] === 255 && poster[1] === 170);
	const bw = prosesPiksel(data, "bw");
	assert.ok(bw[0] === bw[1] && bw[1] === bw[2]);
	const sketsa = prosesPiksel(data, "sketsa");
	// Peregangan otomatis: piksel terang jadi 0, piksel gelap jadi 255.
	assert.equal(sketsa[0], 0);
	assert.equal(sketsa[4], 255);
	assert.throws(() => prosesPiksel(data, "aneh"));
	assert.equal(data[0], 255);
});

test("v56: menu tombol dinamis dari registry dan navigasi submenu", () => {
	const tpl = fs.readFileSync("lib/template_menu.js", "utf8");
	assert.match(tpl, /barisKategoriMenu\(prefix\)/);
	assert.match(fs.readFileSync("lib/menu-builder.js", "utf8"), /menu \$\{k\.kategori\.toLowerCase\(\)\}/);
	assert.equal(tpl.includes("Menu Pencarian"), false);
	const handler = fs.readFileSync("handler.js", "utf8");
	assert.match(handler, /sendButtonMsg/);
	assert.match(handler, /displayText: "Kembali"/);
	assert.match(handler, /displayText: "Semua Menu"/);
});

test("v56: handler memasang semua keluarga baru dan jumlah perintah", () => {
	const handler = fs.readFileSync("handler.js", "utf8");
	for (const c of ["primbon", "anon", "attp", "qc", "giveaway", "ultah", "rpg", "terabox", "aifoto"]) {
		assert.match(handler, new RegExp(`case "${c}"`), `case ${c} hilang`);
	}
	assert.equal(jumlahCase(), 2743);
	assert.equal(statistikRegistry().terdaftar, 965);
	assert.equal(daftarKategoriCommand().length, 15);
});

test("v56.0.1: aifoto memakai pola quoted handler dan validasi mode lebih dulu", () => {
	const handler = fs.readFileSync("handler.js", "utf8");
	const blok = handler.slice(handler.indexOf('case "aifoto"'), handler.indexOf('case "aifoto"') + 1200);
	assert.match(blok, /MODE_AIFOTO\.includes\(modeFoto\)/);
	assert.match(blok, /\/image\|sticker\/\.test\(quoted\.type\)/);
	assert.match(blok, /quoted\.download\(\)/);
	assert.equal(blok.indexOf("MODE_AIFOTO.includes") < blok.indexOf("quoted.download()"), true);
});

test("v56.0.1: stiker lanjut hanya mengekspor ATTP aktif", async () => {
	const mod = await import("../lib/v56/stiker-lanjut.js");
	assert.equal(typeof mod.buatAttp, "function");
	assert.equal(mod.buatQC, undefined);
});

test("v56.0.2: semua perintah xxxmenu memakai kirimMenu bertombol", () => {
	const handler = fs.readFileSync("handler.js", "utf8");
	assert.match(handler, /const kirimMenu = async \(teks\) =>/);
	assert.match(handler, /await kirimMenu\(teks\)/);
	const jumlah = handler.split("await kirimMenu(bangunMenu(").length - 1;
	assert.ok(jumlah >= 15, `xxxmenu bertombol hanya ${jumlah}`);
	assert.equal(handler.includes('m.reply(bangunMenu("'), false);
});

test("v56.0.2: tombol template lokasi memakai prefix aktif", () => {
	const tpl = fs.readFileSync("lib/template_menu.js", "utf8");
	assert.match(tpl, /buttonId: `\$\{prefix\}allmenu`/);
	assert.match(tpl, /buttonId: `\$\{prefix\}donasi`/);
	assert.equal(tpl.includes('buttonId: ".allmenu"'), false);
});

test("v56.0.3: .menu list memakai daftar tombol dinamis dengan fallback indeks", () => {
	const handler = fs.readFileSync("handler.js", "utf8");
	const blok = handler.slice(handler.indexOf('args[0] || "").toLowerCase() === "list"'), handler.indexOf('args[0] || "").toLowerCase() === "list"') + 2000);
	assert.match(blok, /single_select/);
	assert.match(blok, /barisKategoriMenu\(prefix\)/);
	assert.match(blok, /bangunIndeksMenu\(setv, prefix\)/);
});

test("v56.0.3: dungeon memakai seed per percobaan", () => {
	const rpg = fs.readFileSync("lib/v56/rpg.js", "utf8");
	assert.match(rpg, /hash\(sender \+ now \+ e\.level\)/);
});

test("v56.0.3: render attp dan aifoto menghasilkan PNG bila canvas tersedia", async () => {
	let adaCanvas = true;
	try {
		await import("@napi-rs/canvas");
	} catch {
		adaCanvas = false;
	}
	const { buatAttp } = await import("../lib/v56/stiker-lanjut.js");
	if (!adaCanvas) {
		await assert.rejects(() => buatAttp("halo"), /Canvas/);
		return;
	}
	const pngAttp = await buatAttp("halo dunia");
	assert.ok(pngAttp.length > 100 && pngAttp[0] === 137 && pngAttp[1] === 80);
	const cm = await import("@napi-rs/canvas");
	const kanvas = cm.createCanvas(8, 8);
	const ctx = kanvas.getContext("2d");
	ctx.fillStyle = "#ff8000";
	ctx.fillRect(0, 0, 8, 8);
	const mentah = Buffer.from(await kanvas.encode("png"));
	const { prosesGambar } = await import("../lib/v56/aifoto.js");
	for (const mode of ["poster", "bw", "sketsa"]) {
		const out = await prosesGambar(mentah, mode);
		assert.ok(out.length > 50 && out[0] === 137 && out[1] === 80, mode);
	}
});

test("v56.0.4: baris kategori menu satu sumber untuk tombol dan list", async () => {
	const mb = await import("../lib/menu-builder.js");
	const baris = mb.barisKategoriMenu(".");
	assert.equal(baris[0].title, "Semua Menu");
	assert.match(baris[0].id, /^\.allmenu$/);
	assert.equal(baris.length, 16);
	const musik = baris.find((b) => b.title === "MUSIK");
	assert.equal(musik.description, "81 aksi");
	assert.equal(musik.id, ".menu musik");
	const handler = fs.readFileSync("handler.js", "utf8");
	const tpl = fs.readFileSync("lib/template_menu.js", "utf8");
	assert.match(handler, /rows: barisKategoriMenu\(prefix\)/);
	assert.match(tpl, /rows: barisKategoriMenu\(prefix\)/);
	assert.equal(tpl.includes('type == 5'), false);
});

test("v56.0.4: anon hanya di chat pribadi kecuali stop", () => {
	const handler = fs.readFileSync("handler.js", "utf8");
	assert.match(handler, /m\.isGroup && aksiAnon !== "stop" && aksiAnon !== "berhenti"/);
	assert.match(handler, /Anonymous chat khusus chat pribadi/);
});

test("v56.0.4: aifoto membatasi dimensi dan attp memotong kata panjang", async () => {
	const ai = fs.readFileSync("lib/v56/aifoto.js", "utf8");
	assert.match(ai, /2000 \/ Math\.max\(gambar\.width, gambar\.height\)/);
	let adaCanvas = true;
	try {
		await import("@napi-rs/canvas");
	} catch {
		adaCanvas = false;
	}
	if (adaCanvas) {
		const { buatAttp } = await import("../lib/v56/stiker-lanjut.js");
		const png = await buatAttp("x".repeat(150));
		assert.ok(png.length > 100 && png[0] === 137);
	}
});

test("v56.0.4: ekstrak terabox menolak tautan unduh umum generik", () => {
	assert.equal(ekstrakLinkUnduh('<a href="https://example.com/download-app">app</a>'), null);
	assert.equal(ekstrakLinkUnduh('<a href="https://cdn.example.com/dl/file.zip">dl</a>'), "https://cdn.example.com/dl/file.zip");
});

test("v56.0.5: undi giveaway dan cek ultah mengembalikan mentions asli", async () => {
	const gw = await import("../lib/v56/giveaway.js");
	const db1 = {};
	gw.buat(db1, "g", A, "Pulsa", 60, T0);
	gw.ikut(db1, "g", B, T0);
	const kirim = gw.jalankan("giveaway", "undi", { db: db1, chat: "g", sender: A, isAdmin: false, isCreator: false });
	assert.equal(typeof kirim, "object");
	assert.deepEqual(kirim.mentions, [B]);
	assert.match(kirim.text, /Pemenang/);
	const ult = await import("../lib/v56/ultah.js");
	const sekarang = new Date();
	const mdHariIni = `${String(sekarang.getMonth() + 1).padStart(2, "0")}-${String(sekarang.getDate()).padStart(2, "0")}`;
	const db2 = { users: { [B]: { name: "Budi", ultahV56: { md: mdHariIni, tahun: null } } } };
	const cek = ult.jalankan("ultah", "cek", { db: db2, sender: A });
	assert.equal(typeof cek, "object");
	assert.deepEqual(cek.mentions, [B]);
	assert.match(cek.text, /Ulang Tahun Hari Ini/);
	const tpl = fs.readFileSync("lib/template_menu.js", "utf8");
	assert.match(tpl, /displayText: "Source"/);
	assert.match(tpl, /displayText: "Pilih Kategori"/);
	assert.equal(tpl.includes('displayText: "SC"'), false);
	assert.equal(tpl.includes('displayText: "list"'), false);
});

test("v56.0.6: giveaway kedaluwarsa menolak ikut baru tetapi tetap bisa diundi", async () => {
	const gw = await import("../lib/v56/giveaway.js");
	const db = {};
	gw.buat(db, "g", A, "Pulsa", 60, T0);
	gw.ikut(db, "g", B, T0);
	const lewat = T0 + 61 * 60000;
	assert.match(gw.ikut(db, "g", C, lewat), /sudah berakhir/);
	assert.match(gw.info(db, "g", lewat), /Berakhir \(siap diundi\)/);
	const diundi = gw.undi(db, "g", A, {}, lewat, () => 0);
	assert.equal(diundi.pemenang, B);
	// Buat baru membersihkan yang kedaluwarsa otomatis.
	gw.buat(db, "g", A, "Saldo", 30, T0);
	assert.match(gw.buat(db, "g", A, "Lain", 30, T0 + 31 * 60000).teks, /Giveaway dibuka/);
});

test("v56.0.6: info giveaway menandai pembuat dan tanggal ultah divalidasi per bulan", async () => {
	const gw = await import("../lib/v56/giveaway.js");
	const db = {};
	gw.buat(db, "g", A, "Pulsa", 60, T0);
	const info = gw.jalankan("giveaway", "info", { db, chat: "g", sender: B });
	assert.equal(typeof info, "object");
	assert.deepEqual(info.mentions, [A]);
	const ult = await import("../lib/v56/ultah.js");
	assert.equal(ult.parseTanggal("31-02"), null);
	assert.equal(ult.parseTanggal("31-04"), null);
	assert.deepEqual(ult.parseTanggal("29-02"), { md: "02-29", tahun: null });
	assert.deepEqual(ult.parseTanggal("2000-02-29"), { md: "02-29", tahun: 2000 });
});

test("v56.0.7: sembuh darurat mencegah jalan buntu dan latih dibatasi nyawa rendah", async () => {
	const rpg = await import("../lib/v56/rpg.js");
	const db = {};
	const e = rpg.entri(db, A, T0);
	e.nyawa = 0;
	e.emas = 0;
	assert.match(rpg.sembuh(db, A), /darurat/);
	assert.equal(rpg.entri(db, A, T0).nyawa, 50);
	assert.match(rpg.dungeon(db, A, T0), /Dungeon/);
	const db2 = {};
	const e2 = rpg.entri(db2, B, T0);
	e2.nyawa = 5;
	assert.match(rpg.latih(db2, B, T0), /terlalu rendah/);
	e2.nyawa = 50;
	assert.match(rpg.latih(db2, B, T0), /Latihan selesai/);
});

test("v56.0.8: sembuh di atas setengah tidak mengklaim darurat dan tahun ultah masuk akal", async () => {
	const rpg = await import("../lib/v56/rpg.js");
	const db = {};
	const e = rpg.entri(db, A, T0);
	e.nyawa = 80;
	e.emas = 10;
	assert.match(rpg.sembuh(db, A), /cari emas dulu/);
	assert.equal(rpg.entri(db, A, T0).nyawa, 80);
	assert.equal(rpg.entri(db, A, T0).emas, 10);
	e.nyawa = 20;
	assert.match(rpg.sembuh(db, A), /darurat/);
	assert.equal(rpg.entri(db, A, T0).nyawa, 50);
	const ult = await import("../lib/v56/ultah.js");
	assert.equal(ult.parseTanggal("1800-01-01"), null);
	assert.equal(ult.parseTanggal("2200-01-01"), null);
	assert.deepEqual(ult.parseTanggal("1995-06-15"), { md: "06-15", tahun: 1995 });
});

test("v56.0.8: keluarga fitur baru dikenal menu builder", async () => {
	const mb = await import("../lib/menu-builder.js");
	for (const fam of ["primbon", "anon", "giveaway", "ultah", "rpg", "terabox", "aifoto", "attp"]) {
		assert.equal(mb.keluargaDari(fam), fam, fam);
	}
});

test("v56.0.9: relay anon dibatasi dan terabox berbatas waktu serta ukuran", () => {
	const handler = fs.readFileSync("handler.js", "utf8");
	assert.match(handler, /sock\.sendMessage\(tujuan\.chat, \{ text: String\(text\)\.slice\(0, 2000\) \}\)/);
	const unduh = fs.readFileSync("lib/v56/unduh.js", "utf8");
	assert.match(unduh, /AbortSignal\.timeout\(20000\)/);
	assert.match(unduh, /terlalu lama merespons \(timeout 20 detik\)/);
	assert.match(unduh, /slice\(0, 2000000\)/);
});

test("v56.0.10: dungeon dan arena punya jeda anti-spam", async () => {
	const rpg = await import("../lib/v56/rpg.js");
	const db = {};
	assert.match(rpg.dungeon(db, A, T0), /Dungeon/);
	assert.match(rpg.dungeon(db, A, T0), /sebentar/);
	rpg.sembuh(db, A);
	assert.match(rpg.dungeon(db, A, T0 + 31000), /Dungeon/);
	assert.match(rpg.arena(db, A, T0 + 31000), /Arena/);
	assert.match(rpg.arena(db, A, T0 + 31000), /sebentar/);
});

test("v56.0.10: validasi terabox membersihkan tanda baca ekor tautan", async () => {
	const { validasiTerabox } = await import("../lib/v56/unduh.js");
	const hasil = validasiTerabox("cek https://www.terabox.com/s/abc123.");
	assert.equal(hasil, "https://www.terabox.com/s/abc123");
	assert.equal(validasiTerabox("(https://www.terabox.com/s/xyz)"), "https://www.terabox.com/s/xyz");
});

test("v56.0.11: arti mimpi memakai batas kata, bukan subkata", () => {
	assert.match(artiMimpi("api besar"), /Api melambangkan/);
	assert.match(artiMimpi("air laut tenang"), /Air melambangkan/);
	assert.equal(artiMimpi("rapi sekali kamarnya").includes("Api melambangkan"), false);
	assert.equal(artiMimpi("kemasan rapi").includes("uang"), false);
});

test("v56.0.12: aksi anon hanya dikenali sebagai token tunggal", () => {
	const handler = fs.readFileSync("handler.js", "utf8");
	assert.match(handler, /args\.length === 1 \? \(args\[0\] \|\| ""\)\.toLowerCase\(\) : ""/);
});

test("v56.0.12: status rpg menampilkan sisa jeda tiap aksi", async () => {
	const rpg = await import("../lib/v56/rpg.js");
	const db = {};
	assert.match(rpg.status(db, A, T0), /Dungeon: siap/);
	rpg.dungeon(db, A, T0);
	const sesudah = rpg.status(db, A, T0);
	assert.match(sesudah, /Dungeon: tunggu 30 dtk/);
	assert.match(sesudah, /Boss: siap/);
});

test("v56.0.13: .anon bantuan menampilkan panduan pemakaian", () => {
	const handler = fs.readFileSync("handler.js", "utf8");
	assert.match(handler, /aksiAnon === "bantuan" \|\| aksiAnon === "help"/);
	assert.match(handler, /Anonymous Chat/);
	assert.match(fs.readFileSync("lib/deskripsi-perintah.js", "utf8"), /"anon": "Anonymous chat: start, next, stop, bantuan/);
});

test("v56.0.14: ultah menerima DD-MM-YYYY dan menampilkan urutan benar", async () => {
	const ult = await import("../lib/v56/ultah.js");
	assert.deepEqual(ult.parseTanggal("17-05-2000"), { md: "05-17", tahun: 2000 });
	assert.equal(ult.parseTanggal("31-02-2000"), null);
	assert.equal(ult.parseTanggal("17-05-1800"), null);
	const db = { users: { [A]: { name: "Ani" } } };
	assert.match(ult.simpan(db, A, "2000-05-17"), /17-05-2000/);
	assert.match(ult.info(db, A), /17-05-2000/);
	assert.match(ult.simpan(db, A, "17-05-2000"), /17-05-2000/);
});

test("v56.0.15: cocok primbon menerima nama dua kata berpemisah", async () => {
	const { jalankan } = await import("../lib/v56/primbon.js");
	assert.match(jalankan("primbon", "cocok Rina Amelia | Budi Santoso"), /Kecocokan Rina Amelia dan Budi Santoso/);
	assert.match(jalankan("primbon", "cocok Rina Amelia, Budi Santoso"), /Skor:/);
	assert.match(jalankan("primbon", "cocok Rina Budi"), /Kecocokan Rina dan Budi/);
});

test("v56.0.15: bantuan anon bisa dibuka dari grup sebelum pagar pribadi", () => {
	const handler = fs.readFileSync("handler.js", "utf8");
	const iBantuan = handler.indexOf('aksiAnon === "bantuan"');
	const iPagar = handler.indexOf("m.isGroup && aksiAnon");
	assert.ok(iBantuan > 0 && iPagar > 0 && iBantuan < iPagar);
});

test("v56.0.17: posisi antrean anon dan aifoto menerima stiker", async () => {
	const anon = await import("../lib/v56/anon.js");
	const db = {};
	assert.equal(anon.posisiAntre(db, A, T0), 0);
	anon.mulai(db, A, "chatA", T0);
	assert.equal(anon.posisiAntre(db, A, T0), 1);
	anon.mulai(db, B, "chatB", T0);
	assert.equal(anon.posisiAntre(db, A, T0), 0);
	const handler = fs.readFileSync("handler.js", "utf8");
	assert.match(handler, /posisiAntre\(db, m\.sender\)/);
	assert.match(handler, /\/image\|sticker\/\.test\(quoted\.type\)/);
	assert.match(fs.readFileSync("lib/template_menu.js", "utf8"), /title: "Kategori Menu"/);
});

test("v56: audit v56 tersedia dan terdaftar", () => {
	const p = JSON.parse(fs.readFileSync("package.json", "utf8"));
	assert.ok(p.scripts["audit:v56"]);
	assert.ok(fs.existsSync("scripts/audit-v56.js"));
});
