import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "fs";
import { serialisasiJson, bersihCacheStore, statistikCacheStore } from "../lib/db-serializer.js";
import { catatHasilPerintah, ringkasMetrikPerintah, resetMetrikPerintah, pesanGagalPerintah, namaPerintahBersih } from "../lib/metrik-perintah.js";
import { buatPermainan, cobaLangkah, statusPermainan, normalisasiPromosi, pulihkanSesi, perluPulihkan, urlPapan } from "../lib/catur.js";
import { jumlahCase, statistikRegistry } from "../lib/command-registry.js";

const kompresUji = async (m) => "C:" + m.key.id + ":" + (m.message?.conversation || "");

function buatStore() {
	return {
		messages: {
			"a@s.whatsapp.net": { array: [{ key: { id: "1", remoteJid: "a" }, message: { conversation: "satu" } }, { key: { id: "2", remoteJid: "a" }, message: { conversation: "dua" } }] },
			"b@s.whatsapp.net": { array: [{ key: { id: "9", remoteJid: "b" }, message: { conversation: "sembilan" } }] },
		},
		users: { u: { money: 5 } },
	};
}

test("v55: cache store memakai hasil chat yang tidak berubah", async () => {
	bersihCacheStore();
	const store = buatStore();
	const pertama = await serialisasiJson(store, { isStore: true, kompres: kompresUji });
	const stats1 = statistikCacheStore();
	assert.equal(stats1.miss, 2);
	const kedua = await serialisasiJson(store, { isStore: true, kompres: kompresUji });
	assert.equal(kedua, pertama);
	assert.equal(statistikCacheStore().hit, 2);
	assert.match(pertama, /C:1:satu/);
	assert.match(pertama, /"money":5/);
});

test("v55: chat berubah terdeteksi lewat pesan baru", async () => {
	bersihCacheStore();
	const store = buatStore();
	await serialisasiJson(store, { isStore: true, kompres: kompresUji });
	store.messages["a@s.whatsapp.net"].array.push({ key: { id: "3", remoteJid: "a" }, message: { conversation: "tiga" } });
	const hasil = await serialisasiJson(store, { isStore: true, kompres: kompresUji });
	assert.match(hasil, /C:3:tiga/);
	assert.match(hasil, /C:9:sembilan/);
});

test("v55: chat terhapus hilang dari cache dan hasil", async () => {
	bersihCacheStore();
	const store = buatStore();
	await serialisasiJson(store, { isStore: true, kompres: kompresUji });
	delete store.messages["b@s.whatsapp.net"];
	const hasil = await serialisasiJson(store, { isStore: true, kompres: kompresUji });
	assert.equal(hasil.includes("C:9"), false);
	assert.equal(statistikCacheStore().entri, 1);
});

test("v55: bersihCacheStore membuat edit isi terdeteksi", async () => {
	bersihCacheStore();
	const store = buatStore();
	await serialisasiJson(store, { isStore: true, kompres: kompresUji });
	store.messages["a@s.whatsapp.net"].array[0].message.conversation = "berubah";
	bersihCacheStore();
	const hasil = await serialisasiJson(store, { isStore: true, kompres: kompresUji });
	assert.match(hasil, /C:1:berubah/);
});

test("v55: data bukan store tidak memakai cache", async () => {
	const hasil = await serialisasiJson({ users: { u: { nama: "x" } } }, { isStore: false });
	assert.match(hasil, /"nama":"x"/);
});

test("v55: metrik perintah mencatat sukses dan gagal tanpa isi pesan", () => {
	resetMetrikPerintah();
	assert.equal(namaPerintahBersih(".Menu"), "menu");
	assert.equal(namaPerintahBersih(""), null);
	catatHasilPerintah("menu", { ok: true, durasiMs: 12 });
	catatHasilPerintah("menu", { ok: false, durasiMs: 3, galat: "salah di dalam rahasia" });
	catatHasilPerintah("sticker", { ok: true, durasiMs: 30 });
	const ringkas = ringkasMetrikPerintah();
	assert.equal(ringkas.total, 3);
	assert.equal(ringkas.sukses, 2);
	assert.equal(ringkas.gagal, 1);
	assert.equal(ringkas.terbanyakGagal[0].nama, "menu");
	assert.equal(JSON.stringify(ringkas).includes("conversation"), false);
	resetMetrikPerintah();
	assert.equal(ringkasMetrikPerintah().total, 0);
});

test("v55: pesan gagal perintah singkat tanpa stack", () => {
	const pesan = pesanGagalPerintah("sticker");
	assert.match(pesan, /gagal dijalankan/);
	assert.equal(pesan.includes("at "), false);
	assert.equal(pesan.includes("Error"), false);
});

test("v55: catur langkah legal dan ilegal", () => {
	const g = buatPermainan();
	assert.equal(cobaLangkah(g, "e2", "e4", "q").ok, true);
	assert.equal(g._fen, g.fen());
	const haram = cobaLangkah(g, "e4", "e9", "q");
	assert.equal(haram.ok, false);
	assert.equal(statusPermainan(g), null);
});

test("v55: catur promosi memakai normalisasi", () => {
	assert.equal(normalisasiPromosi("menteri"), "q");
	assert.equal(normalisasiPromosi("kuda"), "n");
	assert.equal(normalisasiPromosi(undefined), "q");
	const g = buatPermainan("8/P7/8/8/8/8/k6K/8 w - - 0 1");
	const hasil = cobaLangkah(g, "a7", "a8", normalisasiPromosi("queen"));
	assert.equal(hasil.ok, true);
	assert.equal(hasil.langkah.promotion, "q");
});

test("v55: catur skakmat terdeteksi sebagai akhir permainan", () => {
	const g = buatPermainan();
	cobaLangkah(g, "f2", "f3", "q");
	cobaLangkah(g, "e7", "e5", "q");
	cobaLangkah(g, "g2", "g4", "q");
	cobaLangkah(g, "d8", "h4", "q");
	assert.equal(g.isCheck(), true);
	assert.equal(g.isCheckmate(), true);
	assert.equal(statusPermainan(g), "Checkmate");
});

test("v55: catur pulihkan sesi tersimpan", () => {
	const g = buatPermainan();
	cobaLangkah(g, "e2", "e4", "q");
	const tersimpan = { _fen: g._fen, turn: "p1", player1: "p1", player2: "p2", acc: true };
	assert.equal(perluPulihkan(tersimpan), true);
	const pulih = pulihkanSesi(tersimpan, ["turn", "player1", "player2", "acc", "_fen"]);
	assert.equal(pulih.player2, "p2");
	assert.equal(pulih.fen(), g.fen());
	assert.equal(perluPulihkan(pulih), false);
});

test("v55: catur url papan tiap gaya", () => {
	const fen = buatPermainan()._fen;
	assert.equal(urlPapan(fen, { gaya: "solo" }).length, 5);
	assert.match(urlPapan(fen, { gaya: "solo" })[4], /fen2image/);
	assert.equal(urlPapan(fen, { gaya: "solo" })[4].endsWith("/"), true);
	assert.equal(urlPapan(fen, { gaya: "mulai" })[4].endsWith("/"), false);
	assert.match(urlPapan(fen, { gaya: "grup", dariSisiHitam: false })[0], /flip=true/);
	assert.equal(urlPapan(fen, { gaya: "grup", dariSisiHitam: true })[0].includes("flip"), false);
});

test("v55: handler memakai lazy, pembungkus, dan catur lib", () => {
	const handler = fs.readFileSync("handler.js", "utf8");
	const imporStatisLama = handler.split("\n").filter((l) => /^import\s*\{[^}]+\}\s+from\s+"(\.\/lib\/(v1[2-9]|v2[0-4]|data-v23)\/)/.test(l));
	assert.deepEqual(imporStatisLama, []);
	const posisiLoader = handler.indexOf("siapkanModulLama()");
	const posisiSwitch = handler.indexOf("switch (fileSha256 || command)");
	assert.ok(posisiLoader > 0 && posisiLoader < posisiSwitch);
	assert.match(handler, /from "\.\/lib\/catur\.js"/);
	assert.equal(/const validPromotions = \{/.test(handler), false);
	assert.equal(/new Chess\(/.test(handler), false);
	assert.match(handler, /catatHasilPerintah/);
	assert.match(handler, /pesanGagalPerintah/);
	assert.match(handler, /ringkasMetrikPerintah\(\)/);
});

test("v55: bench dan audit tersedia, jumlah perintah tetap", () => {
	const p = JSON.parse(fs.readFileSync("package.json", "utf8"));
	assert.ok(p.scripts["bench:store"]);
	assert.ok(p.scripts["audit:v55"]);
	assert.ok(fs.existsSync("scripts/bench-store.js"));
	assert.ok(fs.existsSync("scripts/audit-v55.js"));
	assert.equal(jumlahCase(), 2734);
	assert.equal(statistikRegistry().terdaftar, 957);
});
