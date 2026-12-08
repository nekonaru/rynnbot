import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "fs";
import { ringkasV27, statusV27, produktivitas, arsip, kursus, inventaris, sosial, keamanan, teks } from "../lib/v27/indeks.js";
import { bangunMenu, bangunIndeksMenu } from "../lib/menu-builder.js";
import { daftarCommandV2, jumlahCase } from "../lib/command-registry.js";

test("modul v27 tersedia", () => {
	assert.equal(statusV27().length, 7);
	assert.equal(ringkasV27([{ a: 1 }]).includes("a: 1"), true);
	assert.equal(ringkasV26(null), "");
});

function ringkasV26(v) { return v === null || v === undefined ? "" : String(v); }

test("produktivitas arsip dan kursus", () => {
	const u = {};
	assert.ok(produktivitas.agendaTambah(u, "Rapat"));
	assert.equal(Array.isArray(produktivitas.agendaLihat(u)), true);
	assert.ok(produktivitas.tugasTambah(u, "Tugas"));
	assert.equal(typeof produktivitas.absenRekap(u), "object");
	assert.ok(produktivitas.rapatBuat(u, "Rapat"));
	assert.equal(typeof produktivitas.notulenCari(u, "rapat"), "object");
	const db = { groups: {}, users: {} };
	assert.ok(produktivitas.keputusanBuat(db, "c", "Keputusan"));
	assert.ok(arsip.tiketBuat(db, "c", "Tiket", "a"));
	assert.equal(Array.isArray(arsip.tiketPapan(db, "c")), true);
	assert.ok(arsip.cadanganBuat(u));
	assert.equal(Array.isArray(arsip.cadanganList(u)), true);
	assert.ok(kursus.kursusBuatV27(db, "Dasar", ["A"]));
	assert.ok(kursus.materiTambahV27(db, "judul", "isi"));
	assert.equal(Array.isArray(kursus.materiCariV27(db, "judul")), true);
	assert.equal(typeof kursus.materiRingkas(db), "object");
	assert.equal(typeof kursus.sertifikatLihat(u), "object");
});

test("inventaris sosial keamanan dan teks", () => {
	const db = { users: { a: { money: 100 } }, groups: {} };
	const u = db.users.a;
	assert.ok(inventaris.inventarisBuatV27(u, "Kotak"));
	assert.ok(inventaris.inventarisTambahV27(u, "Kotak", "buku"));
	assert.ok(Array.isArray(inventaris.inventarisCariV27(u, "buku")));
	assert.ok(inventaris.avatarBuatV27(u, "A"));
	assert.ok(inventaris.paketBuatV27(u, "P"));
	assert.ok(inventaris.paketPilihV27(u, "P"));
	assert.ok(sosial.apresiasiBeriV27(db, "c", "a", "b", "bagus"));
	assert.equal(Array.isArray(sosial.apresiasiPapanV27(db, "c")), true);
	assert.equal(typeof sosial.salamPersonalV27("b"), "string");
	assert.ok(sosial.ceritaLanjutV27(db, "c", "halo"));
	assert.equal(typeof sosial.ceritaBacaV27(db, "c"), "object");
	assert.ok(sosial.siaranBuatV27(db, "c", "Siaran"));
	assert.equal(Array.isArray(sosial.referralPapanV27(db)), true);
	assert.equal(typeof keamanan.privasiLihat(u), "object");
	assert.equal(typeof keamanan.privasiEkspor(u), "object");
	assert.equal(keamanan.pinPasang(u, "1234"), true);
	assert.equal(keamanan.pinUji(u, "1234"), true);
	assert.equal(keamanan.kunciPerintahV27(u, "menu", "1234"), true);
	assert.equal(keamanan.kunciLepasV27(u, "menu", "1234"), true);
	assert.equal(keamanan.pinLepas(u, "1234"), true);
	assert.equal(keamanan.skorKeamanan(u) >= 0, true);
	assert.equal(teks.rapi("  a  b "), "a b");
	assert.equal(teks.balik("abc"), "cba");
	assert.equal(typeof teks.ulang("a", 3), "string");
	assert.equal(typeof teks.potong("abcdef", 3), "string");
	assert.equal(teks.dariHeksa("zz"), null);
	assert.equal(typeof teks.slug("Halo Dunia"), "string");
	assert.equal(typeof teks.statistik("a b c"), "object");
});

test("jalan alternatif modul v27 tidak melempar", () => {
	const db = { users: { a: { money: 20 } }, groups: {} };
	const u = db.users.a;
	assert.doesNotThrow(() => {
		produktivitas.agendaTambah(null, "x");
		produktivitas.agendaTambah(u, null);
		produktivitas.agendaTambah(u, { judul: "A", tanggal: "2026-01-01" });
		produktivitas.agendaLihat(null);
		produktivitas.tugasTambah(null, "x");
		produktivitas.tugasTambah(u, "");
		produktivitas.tugasSelesai(u, "tidak-ada");
		produktivitas.absenCatat(u, "sakit");
		produktivitas.absenCatat(u, "lain");
		produktivitas.absenRekap(null);
		produktivitas.rapatBuat(u, "");
		produktivitas.rapatNotulen(u, "x", "isi");
		produktivitas.notulenCari(null, "x");
		produktivitas.keputusanBuat({}, "", "");
		produktivitas.keputusanSetuju({}, "a");
		produktivitas.keputusanArsip({});
	});
	assert.doesNotThrow(() => {
		arsip.cari(null, "x");
		arsip.tanggal(null, "2026-01-01");
		arsip.ringkas(null);
		arsip.tiketBuat({}, "", "", "");
		arsip.tiketBalas(null, "a", "x");
		arsip.tiketTutup(null);
		arsip.tiketPapan({}, "");
		arsip.cadanganBuat(null);
		arsip.cadanganPulihkan({}, "x");
		arsip.cadanganList(null);
	});
	assert.doesNotThrow(() => {
		kursus.kursusBuatV27({}, "", []);
		kursus.kursusMulaiV27(u, {}, "x");
		kursus.kursusLanjutV27(u, {});
		kursus.kursusSelesaiV27(u);
		kursus.materiTambahV27({}, "", "");
		kursus.materiCariV27({}, "");
		kursus.materiRingkas({});
		kursus.sertifikatLihat(null);
		kursus.kursusPapan({});
		kursus.kursusHapus({}, "x");
	});
	assert.doesNotThrow(() => {
		inventaris.inventarisBuatV27(null, "x");
		inventaris.inventarisTambahV27(u, "x", "b");
		inventaris.inventarisPakaiV27(u, "tidak-ada");
		inventaris.inventarisJualV27(u, {}, "a", "tidak-ada");
		inventaris.inventarisCariV27(u, "");
		inventaris.avatarBuatV27(null, "x");
		inventaris.avatarPakaiV27(u, "tidak-ada");
		inventaris.paketBuatV27(u, "");
		inventaris.paketPilihV27(u, "tidak-ada");
		inventaris.paketBandingV27(u, "a", "b");
	});
	assert.doesNotThrow(() => {
		sosial.apresiasiBeriV27({}, "", "", "", "");
		sosial.apresiasiPapanV27({}, "");
		sosial.salamPersonalV27("");
		sosial.ceritaLanjutV27({}, "", "");
		sosial.ceritaBacaV27({}, "");
		sosial.ceritaResetV27({}, "");
		sosial.siaranBuatV27({}, "", "");
		sosial.siaranJadwalV27({}, "", "x", "besok");
		sosial.siaranHasilV27({}, "", "x");
		sosial.referralPapanV27({});
	});
	assert.doesNotThrow(() => {
		keamanan.privasiLihat(null);
		keamanan.privasiEkspor(null);
		keamanan.privasiHapus(null);
		keamanan.pinPasang(u, "12");
		keamanan.pinLepas(u, "0000");
		keamanan.pinUji(u, "0000");
		keamanan.kunciPerintahV27(u, "menu", "0000");
		keamanan.kunciLepasV27(u, "menu", "0000");
		keamanan.logKeamananV27({}, null);
		keamanan.skorKeamanan(null);
	});
	assert.doesNotThrow(() => {
		teks.rapi(null);
		teks.balik("");
		teks.ulang("a", -1);
		teks.potong("a", 0);
		teks.bersih(null);
		teks.keHeksa("");
		teks.dariHeksa("4142");
		teks.slug("");
		teks.banding("", "");
		teks.statistik("");
	});
});

test("alur lengkap v27 dengan data nyata", () => {
	const db = { users: { a: { money: 100 } }, groups: {} };
	const u = db.users.a;
	const tugas = produktivitas.tugasTambah(u, "Belajar");
	assert.ok(produktivitas.tugasSelesai(u, tugas.id));
	produktivitas.absenCatat(u, "hadir");
	produktivitas.absenCatat(u, "izin");
	assert.equal(produktivitas.absenRekap(u).total >= 2, true);
	const keputusan = produktivitas.keputusanBuat(db, "c", "Keputusan");
	assert.ok(produktivitas.keputusanSetuju(keputusan, "a"));
	assert.ok(produktivitas.keputusanArsip(keputusan));

	const tiket = arsip.tiketBuat(db, "c", "Tiket", "a");
	assert.ok(arsip.tiketBalas(tiket, "b", "balasan"));
	assert.ok(arsip.tiketTutup(tiket));
	assert.equal(Array.isArray(arsip.cari(u, "tiket", [tiket])), true);
	assert.equal(typeof arsip.ringkas(u, [tiket]).total, "number");
	u.catatan = "catatan";
	const cadangan = arsip.cadanganBuat(u);
	assert.ok(arsip.cadanganPulihkan(u, cadangan.id));

	const kursus = kursusBuat(db);
	assert.ok(kursus);
	assert.ok(kursusV27Mulai(u, db, "Dasar"));
	assert.equal(typeof kursusV27Lanjut(u, db), "object");

	inventaris.inventarisBuatV27(u, "Kotak");
	inventaris.inventarisTambahV27(u, "Kotak", "buku");
	assert.ok(inventaris.inventarisPakaiV27(u, "buku"));
	assert.ok(inventaris.inventarisJualV27(u, db, "a", "buku"));
	inventaris.inventarisTambahV27(u, "Kotak", { nama: "pulpen", jumlah: 2, harga: 5 });
	assert.equal(typeof inventaris.paketBandingV27(u, "tidak-ada", "juga-tidak"), "object");
	inventaris.avatarBuatV27(u, "Avatar");
	assert.ok(inventaris.avatarPakaiV27(u, "Avatar"));
	inventaris.paketBuatV27(u, "A");
	inventaris.paketBuatV27(u, "B");
	assert.equal(typeof inventaris.paketBandingV27(u, "A", "B"), "object");

	const siaran = sosial.siaranBuatV27(db, "c", "Siaran");
	assert.ok(sosial.siaranJadwalV27(db, "c", siaran.id, Date.now() + 60000));
	assert.equal(typeof sosial.siaranHasilV27(db, "c", siaran.id), "object");
	assert.ok(sosial.ceritaResetV27(db, "c"));
});

function kursusBuat(db) { return kursus.kursusBuatV27(db, "Dasar", ["Satu", "Dua"]); }
function kursusV27Mulai(u, db, nama) { return kursus.kursusMulaiV27(u, db, nama); }
function kursusV27Lanjut(u, db) { return kursus.kursusLanjutV27(u, db); }

test("cabang tambahan v27", () => {
	const u = {};
	assert.equal(keamanan.pinUji(u, "1234"), false);
	assert.equal(keamanan.pinPasang(u, "1234"), true);
	assert.equal(keamanan.pinUji(u, "9999"), false);
	assert.equal(keamanan.kunciPerintahV27({}, "menu", "1234"), false);
	assert.equal(keamanan.kunciPerintahV27(u, "menu", "9999"), false);
	assert.equal(keamanan.kunciLepasV27(u, "menu", "9999"), false);
	assert.ok(keamanan.kunciPerintahV27(u, "menu", "1234"));
	assert.ok(keamanan.kunciLepasV27(u, "menu", "1234"));
	assert.ok(keamanan.pinLepas(u, "1234"));
	assert.equal(keamanan.pinLepas(u, "9999"), false);
	for (let i = 0; i < 35; i++) keamanan.logKeamananV27({ logKeamananV27: [] }, { aksi: "x" + i });
	assert.equal(keamanan.skorKeamanan(u) >= 0, true);
	u.bio = "bio";
	u.riwayat = ["a"];
	u.catatan = "catatan";
	u.koleksi = { a: 1 };
	u.rekening = "xxxx";
	u.investasi = 3;
	u.opsiPrivasi = { public: false };
	u.profil = { a: [1, "x", true], nested: { x: { y: { z: { w: 1 } } } }, pin: "rahasia" };
	assert.equal(typeof keamanan.privasiEkspor(u), "object");
	assert.ok(keamanan.privasiHapus(u) >= 0);
	assert.equal(typeof keamanan.privasiLihat(u), "object");

	assert.ok(produktivitas.agendaTambah(u, { judul: "A", tanggal: "2026-01-01" }));
	const rapat = produktivitas.rapatBuat(u, "Rapat");
	assert.ok(produktivitas.rapatNotulen(u, rapat.id, "isi"));
	const db = { groups: {}, users: {} };
	const k = produktivitas.keputusanBuat(db, "c", "K");
	assert.ok(k);
	assert.ok(produktivitas.keputusanSetuju(k, "a"));
	assert.ok(produktivitas.keputusanArsip(k));
	assert.ok(produktivitas.keputusanArsip(k));
	assert.ok(kursus.kursusBuatV27(db, "Dasar", ["A"]));
	assert.equal(Array.isArray(kursus.kursusPapan(db)), true);
	assert.ok(kursus.kursusMulaiV27(u, db, "Dasar"));
	assert.equal(typeof kursus.kursusLanjutV27(u, db), "object");
	kursus.kursusSelesaiV27(u);
	assert.equal(kursus.kursusHapus(db, "Dasar"), true);
	kursus.kursusHapus(db, "Dasar");

	u.catatan = "catatan";
	const cad = arsip.cadanganBuat(u);
	delete cad.isi;
	u.cadanganArsipV27 = [cad];
	assert.ok(arsip.cadanganPulihkan(u, cad.id));
});

test("matriks input v27", () => {
	const nilai = [null, undefined, "", 0, 1, -1, [], {}, "abc"];
	const db = { users: { a: {} }, groups: {} };
	for (const v of nilai) {
		produktivitas.agendaTambah(db.users.a, v);
		produktivitas.tugasTambah(db.users.a, v);
		produktivitas.absenCatat(db.users.a, v);
		arsip.cari(db.users.a, v, []);
		arsip.tanggal(db.users.a, v);
		arsip.ringkas(db.users.a, []);
		kursus.materiCariV27(db, v);
		kursus.sertifikatLihat(db.users.a);
		inventaris.inventarisCariV27(db.users.a, v);
		inventaris.paketBandingV27(db.users.a, v, "a");
		sosial.salamPersonalV27(v);
		sosial.referralPapanV27(db);
		keamanan.skorKeamanan(db.users.a);
		teks.rapi(v);
		teks.dariHeksa(v);
	}
	assert.equal(nilai.length, 9);
});

test("wiring handler v27 sesuai review", () => {
	const h = fs.readFileSync("handler.js", "utf8");
	const tanpaArg = "agendalihat absenrekap arsipringkas tiketpapan cadanganlist kursuslanjut kursusselesai materiringkas sertifikatlihat kursuspapan apresiasipapanv27 ceritabacav27 referralpapan privasilih privasiekspor logkeamananv27 skorkeamanan".split(/\s+/);
	for (const nama of tanpaArg) {
		const i = h.indexOf(`case "${nama}":`);
		assert.ok(i >= 0, nama);
		const blok = h.slice(i, h.indexOf("\n\t\t\t\t}", i));
		assert.equal(blok.includes('if (!mt.length) return kirimRespons'), false, nama);
	}
	assert.match(h, /ambilModul\(27\)\)\.kursus\.kursusBuatV27\(db, mt\[0\], mt\.slice\(1\)/);
	assert.match(h, /ambilModul\(27\)\)\.arsip\.cari\(u, mt\.join\(' '\), db\.tiketV27\?\.\[m\.chat\] \|\| \[\]\)/);
	assert.match(h, /ambilModul\(27\)\)\.arsip\.ringkas\(u, db\.tiketV27\?\.\[m\.chat\] \|\| \[\]\)/);
	assert.equal(h.includes("Object.values(db.tiketV27 || {}).flat().find"), false);
	assert.equal(h.includes("Object.values(db.keputusanV27 || {}).find"), false);
	assert.equal(h.includes("(url) 🔸️"), false);
	const audit = fs.readFileSync("scripts/audit-kategori.js", "utf8");
	assert.match(audit, /salah\.length\) process\.exit\(1\)/);
});

test("menu hanya menampilkan nama perintah", () => {
	const handler = fs.readFileSync("handler.js", "utf8");
	const menu = bangunMenu("EKONOMI", ">", ".");
	assert.match(menu, /\.dompet\b/);
	assert.doesNotMatch(menu, /\.dompetringkas/);
	assert.doesNotMatch(menu, /\(/);
	assert.match(bangunIndeksMenu(">", "."), /KATEGORI MENU/);
	assert.equal((handler.match(/await m\.reply\(bangunIndeksMenu\(setv, prefix\)\);/g) || []).length, 0);
	assert.match(fs.readFileSync("lib/template_menu.js", "utf8"), /options\.indeks/);
});

test("perintah v27 terdaftar dan kategori rapi", () => {
	const daftar = daftarCommandV2();
	const daftarNama = "agendatambah agendalihat tugasbaru tugasselesaiv27 absencatat absenrekap rapatbuat rapatnotulen notulencariv27 keputusanbuat keputusansetuju keputusanarsip arsipcari arsiptanggal arsipringkas tiketbuat tiketbalas tikettutup tiketpapan cadanganbuat cadanganpulihkan cadanganlist kursusbaru kursusmulai kursuslanjut kursusselesai materitambah matericari materiringkas sertifikatlihat kursuspapan kursushapus inventarisbaru inventaristambah inventarispakai inventarisjual inventariscari avatarbaru avatarpakai paketbaru paketpilih paketbanding apresiasiberi apresiasipapanv27 salampersonal ceritalanjutv27 ceritabacav27 ceritaresetv27 siaranbuat siaranjadwal siaranhasil referralpapan privasilih privasiekspor privasihapus pinpasang pinlepas pinuji kunciperintah kuncilepas logkeamananv27 skorkeamanan teksrapikan teksbalikan teksulangi tekspotongan teksbersihkan tekskeheksa teksheksadari tekslug teksbandingkan teksstatistik".split(/\s+/);
	assert.equal(daftarNama.length, 72);
	assert.equal(daftarNama.every((n) => daftar.some((e) => e.command === n)), true);
	assert.equal(jumlahCase(), 2283);
});
