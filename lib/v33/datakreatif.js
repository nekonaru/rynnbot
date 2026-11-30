// Karya kreatif v33. Isi diambil dari modul peribahasa, karya kreatif, dan surat yang sudah ada.
// Modul murni tanpa efek samping saat import. State lokal dibatasi 2000 entri per kelas.
// Konten tambahan hanya berupa pola placeholder, bukan klaim fakta atau atribusi.

import * as peribahasaData from "../data-peribahasa.js";
import * as kreatifData from "../data-kreatif.js";
import * as suratData from "../data-surat.js";
import * as state from "../data-state.js";

const BATAS_CARI = 10;
const BATAS_KELAS = 2000;
const BATAS_ISI = 1000;
const BATAS_TAMPIL = 400;
const BATAS_KETERANGAN = 160;
const KELAS = ["peribahasa", "pantun", "puisi", "surat", "pola"];

// Pola aman memakai placeholder sehingga tidak menyatakan fakta apa pun.
const POLA_AMAN = [
	"[Nama] belajar [topik] bersama teman di [tempat].",
	"Di [tempat], [nama] menulis satu catatan kecil tentang [topik].",
	"Satu langkah kecil untuk [tujuan] dimulai hari ini.",
	"[Nama] merawat [benda] dengan sabar setiap pagi.",
	"Pesan untuk [penerima]: pelan-pelan saja, yang penting terus berjalan.",
];

const keadaan = new Map();
let siap = false;

function norm(nilai) {
	return String(nilai ?? "").toLowerCase()
		.replace(/[^a-z0-9]+/g, " ")
		.trim();
}

function teks(nilai, batas = BATAS_ISI) {
	return String(nilai ?? "")
		.replace(/\r\n?/g, "\n")
		.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, " ")
		.trim()
		.slice(0, batas);
}

function potong(nilai, batas) {
	return String(nilai ?? "").slice(0, batas);
}

function dariState(nama) {
	return state[nama] === undefined ? [] : state[nama];
}

function ruang(kelas, buat = false) {
	const kunci = norm(kelas).replace(/ /g, "");
	if (!kunci) return null;
	if (!keadaan.has(kunci) && buat) keadaan.set(kunci, []);
	return keadaan.get(kunci) || null;
}

function teksDari(nilai) {
	if (typeof nilai === "string" || typeof nilai === "number") return String(nilai);
	if (Array.isArray(nilai)) return nilai.map(teksDari).join(" ");
	if (nilai && typeof nilai === "object") return Object.values(nilai).map(teksDari).join(" ");
	return "";
}

function ambilField(nilai, kunci) {
	return nilai && typeof nilai === "object" && !Array.isArray(nilai) ? nilai[kunci] : undefined;
}

function masukkan(kelas, asal, isi, keterangan = "") {
	const daftarKelas = ruang(kelas, true);
	if (daftarKelas.length >= BATAS_KELAS) return;
	const isiAman = teks(isi);
	if (!isiAman) return;
	daftarKelas.push({ isi: isiAman, keterangan: teks(keterangan, BATAS_KETERANGAN), sumber: asal });
}

function tambahPeribahasa(daftar, asal) {
	if (!Array.isArray(daftar)) return;
	for (const item of daftar) {
		const pepatah = teks(ambilField(item, "pepatah") ?? (Array.isArray(item) ? item[0] : item), BATAS_TAMPIL);
		const makna = teks(ambilField(item, "makna") ?? (Array.isArray(item) ? item[1] : ""), BATAS_KETERANGAN);
		masukkan("peribahasa", asal, pepatah, makna);
	}
}

function tambahTeks(daftar, asal, kelas) {
	if (!Array.isArray(daftar)) return;
	for (const item of daftar) masukkan(kelas, asal, teksDari(item));
}

function tambahSurat(daftar, asal) {
	if (!Array.isArray(daftar)) return;
	for (const item of daftar) {
		masukkan("surat", asal, ambilField(item, "isi") ?? item, ambilField(item, "nama") ?? ambilField(item, "kunci") ?? "");
	}
}

function pastiSiap() {
	if (siap) return;
	siap = true;
	tambahPeribahasa(peribahasaData.PERIBAHASA, "data-peribahasa");
	tambahPeribahasa(dariState("PERIBAHASA"), "data-state");
	tambahTeks(kreatifData.PANTUN_LANJUTAN, "data-kreatif", "pantun");
	tambahTeks(dariState("PANTUN"), "data-state", "pantun");
	tambahTeks(kreatifData.PUISI_LANJUTAN, "data-kreatif", "puisi");
	tambahTeks(dariState("PUISI"), "data-state", "puisi");
	tambahSurat(suratData.SURAT, "data-surat");
	tambahSurat(dariState("SURAT"), "data-state");
	for (const pola of POLA_AMAN) masukkan("pola", "lokal", pola);
}

function kunciEntri(entri) {
	return `${norm(entri.isi)}|${norm(entri.keterangan)}`;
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
	return {
		kelas: entri.kelas,
		isi: potong(entri.isi, BATAS_TAMPIL),
		keterangan: potong(entri.keterangan, BATAS_KETERANGAN),
		sumber: entri.sumber,
	};
}

/** Tambah satu isi ke kelas tertentu. Mengembalikan null bila tidak sah, penuh, atau duplikat. */
export function datakreatifTambah(kelas, isi) {
	pastiSiap();
	const daftarKelas = ruang(kelas, true);
	if (!daftarKelas) return null;
	const isiAman = teks(isi);
	if (!isiAman) return null;
	const pasangan = kunciEntri({ isi: isiAman, keterangan: "" });
	if (daftarKelas.some((entri) => kunciEntri(entri) === pasangan)) return null;
	if (daftarKelas.length >= BATAS_KELAS) return null;
	daftarKelas.push({ isi: isiAman, keterangan: "", sumber: "tambahan" });
	return { kelas: norm(kelas).replace(/ /g, ""), isi: isiAman, jumlah: daftarKelas.length };
}

/** Cari isi kreatif. Hasil dibatasi sepuluh entri. */
export function datakreatifCari(kata) {
	const kunci = norm(kata);
	if (!kunci) return [];
	const bagian = kunci.split(" ");
	const dilihat = new Set();
	const hasil = [];
	for (const entri of semuaEntri()) {
		const gabungan = `${norm(entri.isi)} ${norm(entri.keterangan)}`;
		if (!bagian.every((bag) => gabungan.includes(bag))) continue;
		const id = `${entri.kelas}|${kunciEntri(entri)}`;
		if (dilihat.has(id)) continue;
		dilihat.add(id);
		const judul = norm(entri.keterangan || entri.isi.split("\n")[0]);
		const skor = judul === kunci ? 3 : (judul.startsWith(kunci) ? 2 : 1);
		hasil.push({ entri, skor });
	}
	return hasil
		.sort((a, b) => b.skor - a.skor)
		.slice(0, BATAS_CARI)
		.map(({ entri }) => tampil(entri));
}

/** Satu entri kreatif acak, lengkap dengan isi penuh. */
export function datakreatifAcak() {
	const entri = semuaEntri();
	if (!entri.length) return null;
	const pilih = entri[Math.floor(Math.random() * entri.length)];
	return { ...tampil(pilih), isiPenuh: pilih.isi };
}

/** Daftar isi yang muncul lebih dari sekali. Dibatasi sepuluh entri. */
export function datakreatifDuplikat() {
	const hasil = [];
	for (const [kunci, jumlah] of hitungDuplikat()) {
		if (jumlah <= 1) continue;
		const pemisah = kunci.indexOf("|");
		const kelas = kunci.slice(0, pemisah);
		const [isi, keterangan] = kunci.slice(pemisah + 1).split("|");
		hasil.push({ kelas, isi: isi || "", keterangan: keterangan || "", jumlah });
		if (hasil.length >= BATAS_CARI) break;
	}
	return hasil;
}

/** Jumlah entri, duplikat, dan entri kosong. */
export function datakreatifValidasi() {
	const entri = semuaEntri();
	let duplikat = 0;
	for (const jumlah of hitungDuplikat().values()) if (jumlah > 1) duplikat += jumlah - 1;
	const kosong = entri.filter((item) => !teks(item.isi)).length;
	return { total: entri.length, duplikat, kosong };
}

/** Ringkasan jumlah entri per kelas dan per sumber. */
export function datakreatifStatistik() {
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
export function datakreatifSumber() {
	const hitung = new Map();
	for (const entri of semuaEntri()) hitung.set(entri.sumber, (hitung.get(entri.sumber) || 0) + 1);
	return [...hitung.entries()]
		.map(([sumber, jumlah]) => ({ sumber, jumlah }))
		.sort((a, b) => b.jumlah - a.jumlah)
		.slice(0, BATAS_CARI);
}

/** Ekspor ringkas sebagai JSON. Contoh dibatasi sepuluh entri per kelas. */
export function datakreatifEkspor() {
	return JSON.stringify({
		versi: 33,
		modul: "datakreatif",
		total: semuaEntri().length,
		statistik: datakreatifStatistik(),
		sumber: datakreatifSumber(),
		contoh: KELAS.map((kelas) => ({
			kelas,
			entri: (ruang(kelas) || []).slice(0, BATAS_CARI).map((entri) => tampil({ kelas, ...entri })),
		})),
		catatan: "Hanya ringkasan dan sepuluh contoh per kelas yang dikirim agar muatan pesan tetap aman.",
	});
}
