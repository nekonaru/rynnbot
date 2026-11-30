// Asuransi dan pajak simulasi v31. Modul murni tanpa jaringan atau berkas.
// Semua perubahan saldo memakai ubahSaldo dari lib/transaksi.js.
// State db.asuransiV31 dan db.pajakV31 dibatasi dua puluh entri per jid.

import { ubahSaldo } from "../transaksi.js";

const BATAS = 20;
const PANJANG_JID = 120;
const PANJANG_TEKS = 120;
const WAKTU_MAKS = 1000000000000000;

const JENIS = [
	{ jenis: "kesehatan", nama: "Perlindungan Kesehatan", premi: 5000, nilai: 500000 },
	{ jenis: "kecelakaan", nama: "Perlindungan Kecelakaan", premi: 3000, nilai: 300000 },
	{ jenis: "rumah", nama: "Perlindungan Rumah", premi: 10000, nilai: 1000000 },
	{ jenis: "perjalanan", nama: "Perlindungan Perjalanan", premi: 2000, nilai: 200000 },
];

function objekValid(nilai) {
	return nilai !== null && typeof nilai === "object" && !Array.isArray(nilai);
}

function teksBersih(nilai, batas = PANJANG_TEKS) {
	return String(nilai ?? "")
		.replace(/[\u0000-\u001f\u007f]/g, " ")
		.trim()
		.slice(0, batas);
}

function angkaBulat(nilai) {
	if (nilai === null || nilai === undefined || typeof nilai === "boolean") return null;
	const n = Number(nilai);
	return Number.isSafeInteger(n) ? n : null;
}

function angkaWaktu(nilai) {
	const n = angkaBulat(nilai);
	return n !== null && n >= 0 && n <= WAKTU_MAKS ? n : 0;
}

function salin(entri) {
	if (!objekValid(entri)) return null;
	const hasil = {};
	for (const [kunci, nilai] of Object.entries(entri)) {
		if (typeof nilai === "string") hasil[kunci] = nilai.slice(0, PANJANG_TEKS);
		else if (typeof nilai === "number") hasil[kunci] = Number.isFinite(nilai) ? nilai : 0;
		else if (typeof nilai === "boolean" || nilai === null) hasil[kunci] = nilai;
	}
	return hasil;
}

function batasi(list) {
	return list.slice(-BATAS).map(salin).filter(Boolean);
}

function bacaList(db, kunci, jid) {
	if (!objekValid(db) || !objekValid(db[kunci])) return null;
	return Array.isArray(db[kunci][jid]) ? db[kunci][jid] : null;
}

function ruangList(db, kunci, jid) {
	if (!objekValid(db)) return null;
	if (!objekValid(db[kunci])) db[kunci] = {};
	if (!Array.isArray(db[kunci][jid])) db[kunci][jid] = [];
	return db[kunci][jid];
}

function idBaru(list, awalan) {
	let terbesar = 0;
	for (const entri of list) {
		const cocok = /^([A-Z])(\d+)$/.exec(String(entri?.id ?? ""));
		if (cocok && cocok[1] === awalan) terbesar = Math.max(terbesar, Number(cocok[2]));
	}
	return `${awalan}${String(terbesar + 1).padStart(3, "0")}`;
}

function pilihJenis(jenis) {
	const kunci = teksBersih(jenis, 40).toLowerCase();
	return JENIS.find((item) => item.jenis === kunci) || null;
}

/** Katalog asuransi simulasi. Tidak menulis state dan tidak mengubah saldo. */
export function asuransiDaftar() {
	return JENIS.map((item) => ({
		jenis: item.jenis,
		nama: item.nama,
		premi: item.premi,
		nilai: item.nilai,
	}));
}

/** Ikut asuransi. Premi dipotong lewat ubahSaldo. Mengembalikan polis atau null. */
export function asuransiIkut(db, jid, jenis) {
	const id = teksBersih(jid, PANJANG_JID);
	const pilihan = pilihJenis(jenis);
	if (!objekValid(db) || !id || !pilihan) return null;
	const list = ruangList(db, "asuransiV31", id);
	if (!list) return null;
	const sudah = list.find((entri) => entri?.jenis === pilihan.jenis && entri.aktif === true);
	if (sudah) return null;
	const bayar = ubahSaldo(db, id, "money", -pilihan.premi, "asuransi:ikut");
	if (!bayar) return null;
	const entri = {
		id: idBaru(list, "A"),
		jenis: pilihan.jenis,
		nama: pilihan.nama,
		premi: pilihan.premi,
		nilai: pilihan.nilai,
		aktif: true,
		klaim: false,
		at: Date.now(),
	};
	list.push(entri);
	if (list.length > BATAS) list.splice(0, list.length - BATAS);
	return salin(entri);
}

/** Klaim polis aktif. Dana cairan lewat ubahSaldo dan polis ditutup. */
export function asuransiKlaim(db, jid, jenis) {
	const id = teksBersih(jid, PANJANG_JID);
	const kunci = teksBersih(jenis, 40).toLowerCase();
	if (!objekValid(db) || !id || !kunci) return null;
	const list = bacaList(db, "asuransiV31", id);
	if (!list) return null;
	const polis = list.find((entri) => entri?.jenis === kunci && entri.aktif === true && !entri.klaim);
	if (!polis) return null;
	const masaTunggu = 24 * 60 * 60 * 1000;
	const dibuat = Number(polis.at);
	if (Number.isFinite(dibuat) && Date.now() - dibuat < masaTunggu) return null;
	const nilai = Math.min(angkaBulat(polis.nilai) || 0, 1000);
	if (nilai < 1) return null;
	const bayar = ubahSaldo(db, id, "money", nilai, "asuransi:klaim");
	if (!bayar) return null;
	polis.aktif = false;
	polis.klaim = true;
	polis.klaimAt = Date.now();
	return {
		id: teksBersih(polis.id, PANJANG_TEKS),
		jenis: kunci,
		nominal: nilai,
		dibayar: bayar.akhir - bayar.awal,
		saldo: bayar.akhir,
		at: polis.klaimAt,
	};
}

/** Daftar polis milik satu jid, paling banyak dua puluh entri. */
export function asuransiPolis(db, jid) {
	const id = teksBersih(jid, PANJANG_JID);
	if (!id) return [];
	const list = bacaList(db, "asuransiV31", id);
	if (!list) return [];
	return batasi(list).sort((a, b) => a.at - b.at);
}

/** Hitung pajak bertingkat. Fungsi uji, tidak menulis state atau saldo. */
export function pajakHitung(nominal) {
	const n = angkaBulat(nominal);
	if (n === null || n < 0) return null;
	let pajak;
	if (n > 5000000) pajak = 90000 + Math.floor((n - 5000000) * 0.03);
	else if (n > 1000000) pajak = 10000 + Math.floor((n - 1000000) * 0.02);
	else pajak = Math.floor(n * 0.01);
	const total = n + pajak;
	if (!Number.isSafeInteger(pajak) || !Number.isSafeInteger(total)) return null;
	const persen = n > 0 ? Math.round((pajak / n) * 10000) / 100 : 0;
	return { nominal: n, pajak, persen, total, keterangan: "Hitungan bertingkat, tidak mengubah state." };
}

/** Bayar pajak lewat ubahSaldo dan catat riwayatnya. */
export function pajakBayar(db, jid, nominal) {
	const n = angkaBulat(nominal);
	const id = teksBersih(jid, PANJANG_JID);
	if (!objekValid(db) || !id || n === null || n < 1) return null;
	const list = ruangList(db, "pajakV31", id);
	if (!list) return null;
	const bayar = ubahSaldo(db, id, "money", -n, "pajak:bayar");
	if (!bayar) return null;
	const entri = { id: idBaru(list, "P"), nominal: n, at: Date.now() };
	list.push(entri);
	if (list.length > BATAS) list.splice(0, list.length - BATAS);
	return salin(entri);
}

/** Riwayat pembayaran pajak satu jid, paling banyak dua puluh entri. */
export function pajakRiwayat(db, jid) {
	const id = teksBersih(jid, PANJANG_JID);
	if (!id) return [];
	const list = bacaList(db, "pajakV31", id);
	if (!list) return [];
	return batasi(list).reverse();
}

/** Simulasi pajak tetap sepuluh persen. Tidak menulis state atau saldo. */
export function pajakSimulasi(nominal) {
	const n = angkaBulat(nominal);
	if (n === null || n < 0) return null;
	const pajak = Math.floor((n * 10) / 100);
	const total = n + pajak;
	if (!Number.isSafeInteger(total)) return null;
	return {
		nominal: n,
		persen: 10,
		pajak,
		total,
		status: "uji",
		keterangan: "Simulasi tidak mengubah state dan saldo.",
	};
}
