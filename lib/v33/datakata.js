// Kamus v33. Pasangan makna dari modul data kata yang sudah ada.
// Modul murni tanpa efek samping saat import. Tidak ada penulisan berkas, timer, atau state global.
// State lokal dibatasi 5000 pasangan per kelas. Satu entri adalah satu pasangan kunci-nilai,
// sehingga duplikat berarti pasangan yang sama dalam kelas yang sama.

import * as kataV23 from "../data-v23/kata.js";
import * as state from "../data-state.js";

const BATAS_CARI = 10;
const BATAS_KELAS = 5000;
const BATAS_TEKS = 160;
const KELAS = ["sinonim", "antonim", "singkatan"];

// Pasangan lazim tambahan. Bukan nama, tokoh, peribahasa, atau fakta.
const TAMBAHAN_SINONIM = [
	["pulang", "kembali"],
];

const TAMBAHAN_ANTONIM = [
	["hidup", "mati"],
	["datang", "pergi"],
	["keras", "lunak"],
	["ringan", "berat"],
	["penuh", "kosong"],
];

const TAMBAHAN_SINGKATAN = [
	["RT", "Rukun Tetangga"],
	["RW", "Rukun Warga"],
	["PNS", "Pegawai Negeri Sipil"],
	["ASN", "Aparatur Sipil Negara"],
];

const keadaan = new Map();
let siap = false;

function norm(nilai) {
	return String(nilai ?? "").toLowerCase()
		.replace(/[^a-z0-9]+/g, " ")
		.trim();
}

function teks(nilai, batas = BATAS_TEKS) {
	return String(nilai ?? "")
		.replace(/[\u0000-\u001f\u007f]/g, " ")
		.replace(/\s+/g, " ")
		.trim()
		.slice(0, batas);
}

function ruang(kelas, buat = false) {
	const kunci = norm(kelas).replace(/ /g, "");
	if (!kunci) return null;
	if (!keadaan.has(kunci) && buat) keadaan.set(kunci, []);
	return keadaan.get(kunci) || null;
}

function pasanganDari(daftar) {
	if (!Array.isArray(daftar)) return [];
	const hasil = [];
	for (const item of daftar) {
		if (!Array.isArray(item) || item.length < 2) continue;
		const kunci = teks(item[0]);
		const nilai = teks(item[1]);
		if (kunci && nilai && norm(kunci) !== norm(nilai)) hasil.push([kunci, nilai]);
	}
	return hasil;
}

function dariState(nama) {
	return Array.isArray(state[nama]) ? state[nama] : [];
}

function pastiSiap() {
	if (siap) return;
	siap = true;
	const sumber = [
		["sinonim", "data-v23/kata", kataV23.SINONIM],
		["sinonim", "data-state", dariState("SINONIM")],
		["sinonim", "lokal", TAMBAHAN_SINONIM],
		["antonim", "data-v23/kata", kataV23.ANTONIM],
		["antonim", "data-state", dariState("ANTONIM")],
		["antonim", "lokal", TAMBAHAN_ANTONIM],
		["singkatan", "data-v23/kata", kataV23.SINGKATAN],
		["singkatan", "data-state", dariState("SINGKATAN")],
		["singkatan", "lokal", TAMBAHAN_SINGKATAN],
	];
	for (const [kelas, asal, daftar] of sumber) {
		const daftarKelas = ruang(kelas, true);
		for (const [kunci, nilai] of pasanganDari(daftar)) {
			if (daftarKelas.length >= BATAS_KELAS) break;
			daftarKelas.push({ kunci, nilai, sumber: asal });
		}
	}
}

function kunciEntri(entri) {
	return `${norm(entri.kunci)}|${norm(entri.nilai)}`;
}

function semuaEntri() {
	pastiSiap();
	const hasil = [];
	for (const [kelas, daftar] of keadaan) {
		for (const entri of daftar) hasil.push({ kelas, ...entri });
	}
	return hasil;
}

function hitungDuplikat() {
	const hitung = new Map();
	for (const entri of semuaEntri()) {
		const kunci = `${entri.kelas}|${kunciEntri(entri)}`;
		hitung.set(kunci, (hitung.get(kunci) || 0) + 1);
	}
	return hitung;
}

function tampil(entri) {
	return { kelas: entri.kelas, kunci: entri.kunci, nilai: entri.nilai, sumber: entri.sumber };
}

/** Tambah satu pasangan makna. Mengembalikan null bila tidak sah, penuh, atau duplikat. */
export function datakataTambah(kelas, kunci, nilai) {
	pastiSiap();
	const daftarKelas = ruang(kelas, true);
	if (!daftarKelas) return null;
	const kunciAman = teks(kunci);
	const nilaiAman = teks(nilai);
	if (!kunciAman || !nilaiAman || norm(kunciAman) === norm(nilaiAman)) return null;
	const pasangan = kunciEntri({ kunci: kunciAman, nilai: nilaiAman });
	if (daftarKelas.some((entri) => kunciEntri(entri) === pasangan)) return null;
	if (daftarKelas.length >= BATAS_KELAS) return null;
	daftarKelas.push({ kunci: kunciAman, nilai: nilaiAman, sumber: "tambahan" });
	return { kelas: norm(kelas).replace(/ /g, ""), kunci: kunciAman, nilai: nilaiAman, jumlah: daftarKelas.length };
}

/** Cari pasangan makna. Hasil dibatasi sepuluh entri. */
export function datakataCari(kata) {
	const kunci = norm(kata);
	if (!kunci) return [];
	const bagian = kunci.split(" ");
	const dilihat = new Set();
	const hasil = [];
	for (const entri of semuaEntri()) {
		const gabungan = `${norm(entri.kunci)} ${norm(entri.nilai)}`;
		if (!bagian.every((bag) => gabungan.includes(bag))) continue;
		const id = `${entri.kelas}|${kunciEntri(entri)}`;
		if (dilihat.has(id)) continue;
		dilihat.add(id);
		const nama = norm(entri.kunci);
		const skor = nama === kunci ? 3 : (nama.startsWith(kunci) ? 2 : 1);
		hasil.push({ entri, skor });
	}
	return hasil
		.sort((a, b) => b.skor - a.skor)
		.slice(0, BATAS_CARI)
		.map(({ entri }) => tampil(entri));
}

/** Contoh sepuluh pasangan pertama dari satu kelas. */
export function datakataContoh(kelas) {
	pastiSiap();
	const daftarKelas = ruang(kelas);
	if (!daftarKelas) return [];
	return daftarKelas.slice(0, BATAS_CARI).map((entri) => tampil({ kelas: norm(kelas).replace(/ /g, ""), ...entri }));
}

/** Daftar pasangan yang muncul lebih dari sekali. Dibatasi sepuluh entri. */
export function datakataDuplikat() {
	const hasil = [];
	for (const [kunci, jumlah] of hitungDuplikat()) {
		if (jumlah <= 1) continue;
		const pemisah = kunci.indexOf("|");
		const kelas = kunci.slice(0, pemisah);
		const [kunciKata, nilaiKata] = kunci.slice(pemisah + 1).split("|");
		hasil.push({ kelas, kunci: kunciKata || "", nilai: nilaiKata || "", jumlah });
		if (hasil.length >= BATAS_CARI) break;
	}
	return hasil;
}

/** Jumlah pasangan, duplikat, dan entri kosong. */
export function datakataValidasi() {
	const entri = semuaEntri();
	let duplikat = 0;
	for (const jumlah of hitungDuplikat().values()) if (jumlah > 1) duplikat += jumlah - 1;
	const kosong = entri.filter((item) => !teks(item.kunci) || !teks(item.nilai)).length;
	return { total: entri.length, duplikat, kosong };
}

/** Ringkasan jumlah pasangan per kelas dan per sumber. */
export function datakataStatistik() {
	const entri = semuaEntri();
	const kelas = new Map();
	const sumber = new Map();
	for (const item of entri) {
		kelas.set(item.kelas, (kelas.get(item.kelas) || 0) + 1);
		sumber.set(item.sumber, (sumber.get(item.sumber) || 0) + 1);
	}
	const urut = (peta) => [...peta.entries()]
		.map(([nama, jumlah]) => ({ nama, jumlah }))
		.sort((a, b) => b.jumlah - a.jumlah)
		.slice(0, BATAS_CARI);
	return { total: entri.length, kelas: urut(kelas), sumber: urut(sumber) };
}

/** Daftar sumber beserta jumlah entri. Dibatasi sepuluh entri. */
export function datakataSumber() {
	const hitung = new Map();
	for (const entri of semuaEntri()) hitung.set(entri.sumber, (hitung.get(entri.sumber) || 0) + 1);
	return [...hitung.entries()]
		.map(([sumber, jumlah]) => ({ sumber, jumlah }))
		.sort((a, b) => b.jumlah - a.jumlah)
		.slice(0, BATAS_CARI);
}

/** Ekspor ringkas sebagai JSON. Contoh dibatasi sepuluh entri per kelas. */
export function datakataEkspor() {
	return JSON.stringify({
		versi: 33,
		modul: "datakata",
		total: semuaEntri().length,
		statistik: datakataStatistik(),
		sumber: datakataSumber(),
		contoh: KELAS.map((kelas) => ({ kelas, entri: datakataContoh(kelas) })),
		catatan: "Hanya ringkasan dan sepuluh contoh per kelas yang dikirim agar muatan pesan tetap aman.",
	});
}
