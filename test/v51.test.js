import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "fs";
import zlib from "zlib";
import { dev, kompresi, kalkulus, musik, astronomi, perjalanan } from "../lib/v50/indeks.js";
import { properti, perluasan as perluasan48, pdf, gambar } from "../lib/v48/indeks.js";
import { warung } from "../lib/v40/indeks.js";
import { buatSoal, cocokJawaban } from "../lib/v40/kuis-data.js";
import { perluasan as perluasan47 } from "../lib/v47/indeks.js";
import { setupState, setSetupState, firstSetupStates } from "../src/setup-wizard.js";
import { Jimp, JimpMime } from "jimp";

const A = "a@s.whatsapp.net";
const CHAT = "g";

test("v51: diff dibatasi", () => {
	const besar = Array.from({ length: 500 }, (_, i) => "b" + i).join("\n");
	assert.match(dev.jalankan("devdiff", besar + " | x"), /maksimal 400 baris/);
});

test("v51: gunzip punya batas keluaran", () => {
	const gz = zlib.gzipSync(Buffer.alloc(2 * 1024 * 1024, 0)).toString("base64");
	assert.match(kompresi.jalankan("kompresigunzip", gz), /Gagal membuka/);
});

test("v51: iklan warung menaikkan harga jual", () => {
	const tanpa = { users: {}, warungV40: {} };
	warung.jalankan("warungbuka", "W", { db: tanpa, chat: CHAT });
	warung.jalankan("warungbeli", "kopi 1 100", { db: tanpa, chat: CHAT });
	assert.match(warung.jalankan("warungjual", "kopi 1", { db: tanpa, chat: CHAT }), /125/);

	const dengan = { users: {}, warungV40: {} };
	warung.jalankan("warungbuka", "W", { db: dengan, chat: CHAT });
	warung.jalankan("warungbeli", "kopi 1 100", { db: dengan, chat: CHAT });
	perluasan48.warung("warungiklan", "", { db: dengan, chat: CHAT });
	assert.match(warung.jalankan("warungjual", "kopi 1", { db: dengan, chat: CHAT }), /138/);
});

test("v51: order saham langsung terisi saat harga memenuhi limit", () => {
	const db = { users: { [A]: { money: 10000000 } } };
	const hasil = perluasan48.saham("sahamorder", "GOTO 1 999999", { db, sender: A });
	assert.match(hasil, /langsung terisi/);
	assert.ok(db.users[A].sahamV41.GOTO.lot >= 1);
	assert.ok(db.users[A].money < 10000000);
	assert.equal((db.users[A].sahamOrderV48 || []).length, 0);
});

test("v51: jawaban kuis resep menerima judul tampilan", async () => {
	for (let i = 0; i < 10; i++) {
		const soal = await buatSoal("resep");
		if (!soal) continue;
		assert.equal(cocokJawaban(soal, soal.nama), true, soal.nama);
	}
});

test("v51: kuis mata uang tidak membocorkan jawaban", async () => {
	for (let i = 0; i < 10; i++) {
		const soal = await buatSoal("matauang");
		if (!soal) continue;
		assert.equal(/\(contoh:/.test(soal.tanya), false);
	}
});

test("v51: impor kas tidak melewati batas catatan", () => {
	const db = {
		users: {},
		kasV41: { [CHAT]: { saldo: 0, catatan: Array.from({ length: 200 }, () => ({ jenis: "masuk", jumlah: 1 })), utang: {}, at: Date.now() } },
	};
	const baris = Array.from({ length: 30 }, (_, i) => "masuk 1 x" + i).join("; ");
	perluasan48.kas("kasimpor", baris, { db, chat: CHAT, sender: A });
	assert.ok(db.kasV41[CHAT].catatan.length <= 200);
});

test("v51: opsi poll klub dibatasi", () => {
	const db = { users: {}, klubV40: { k: { nama: "K", anggota: [A], acara: [], catatan: [] } } };
	for (let i = 0; i < 10; i++) perluasan47.klub("klubpoll", `k opsi${i}`, { db, sender: A });
	assert.match(perluasan47.klub("klubpoll", "k opsi11", { db, sender: A }), /maksimal 10/);
});

test("v51: nada melintasi oktaf dengan benar", () => {
	assert.match(musik.jalankan("musiktranspose", "Cb4 0"), /B3/);
	assert.match(musik.jalankan("musiktranspose", "B#4 0"), /C5/);
	assert.match(musik.jalankan("musiktranspose", "E#4 0"), /F4/);
});

test("v51: nilai properti dan harga jual memakai rumus yang sama", () => {
	const db = { users: { [A]: { money: 100000 } } };
	properti.jalankan("propertibeli", "kios", { db, sender: A });
	properti.jalankan("propertiupgrade", "kios", { db, sender: A });
	assert.match(properti.jalankan("propertinilai", "", { db, sender: A }), /6\.500/);
	assert.match(properti.jalankan("propertijual", "kios", { db, sender: A }), /6\.500/);
});

test("v51: state setup wizard punya waktu kedaluwarsa", () => {
	setSetupState("uji@s.whatsapp.net", "nama");
	assert.equal(setupState("uji@s.whatsapp.net"), "nama");
	firstSetupStates.get("uji@s.whatsapp.net").at = 1;
	assert.equal(setupState("uji@s.whatsapp.net"), null);
	firstSetupStates.delete("uji@s.whatsapp.net");
});

test("v51: kalkulus mendukung pemisah eksplisit", () => {
	assert.match(kalkulus.jalankan("kalkulusturunan", "x + 1 | 2"), /1/);
	assert.match(kalkulus.jalankan("kalkulusintegral", "x | 0 2"), /2/);
});

test("v51: PDF latin1 tidak rusak menjadi karakter liar", () => {
	const hasil = pdf.jalankan("pdfteks", "Judul | simbol Ω dan ü");
	assert.ok(Buffer.isBuffer(hasil.buffer));
	const isi = hasil.buffer.toString("latin1");
	assert.match(isi, /\?/);
	assert.equal(hasil.buffer.subarray(0, 5).toString(), "%PDF-");
});

test("v51: astronomi banding memahami juta", async () => {
	const hasil = await astronomi.jalankan("astronomibanding", "Mars Venus");
	assert.match(hasil, /228000000/);
});

test("v51: perjalanan anggaran kosong memberi format", () => {
	const db = { users: { [A]: { perjalananV50: { aktif: { nama: "Bali", hari: 3, anggaran: 0, packing: [], at: Date.now() }, arsip: [] } } } };
	assert.match(perjalanan.jalankan("perjalanananggaran", "", { db, sender: A }), /Format/);
});

test("v51: crop di luar gambar ditolak jelas", async () => {
	const img = new Jimp({ width: 20, height: 20, color: 0x336699ff });
	const buf = await img.getBuffer(JimpMime.png);
	assert.match((await gambar.jalankan("gambarcrop", "100 100 5 5", buf)).teks, /di luar gambar/);
});

test("v51: audit tersedia", () => {
	const p = JSON.parse(fs.readFileSync("package.json", "utf8"));
	assert.ok(p.scripts["audit:v51"]);
	assert.ok(fs.existsSync("scripts/audit-v51.js"));
});
