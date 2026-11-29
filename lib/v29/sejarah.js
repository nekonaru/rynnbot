// Modul sejarah v29. Menyediakan pencarian dan detail dari dataset lokal yang sudah ada.
// Modul ini tidak menambah entri baru dan tidak mengubah data sumber.

import { NEGARA } from "../data-dunia.js";
import { MATAUANG, NEGARA_TAMBAHAN } from "../data-edukasi.js";
import { SEJARAH, TOKOH, OLAHRAGA } from "../data-v5.js";
import { HARI_BERSEJARAH, cariHari, hariHariIni } from "../data-hari-bersejarah.js";

const BATAS = 10;

const norm = (nilai) => String(nilai ?? "").toLowerCase().replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();

function kunciCari(kata) {
	const kunci = norm(kata);
	return kunci || null;
}

function cariEntri(daftar, kata, ambilTeks) {
	const kunci = kunciCari(kata);
	if (!kunci) return null;
	const bagian = kunci.split(" ");
	const skor = (entri) => {
		const teks = ambilTeks(entri).map(norm).filter(Boolean);
		const gabungan = teks.join(" ");
		if (!gabungan.includes(kunci)) return 0;
		if (!bagian.every((item) => gabungan.includes(item))) return 0;
		const utama = teks[0] || "";
		if (utama === kunci) return 3;
		if (utama.startsWith(kunci)) return 2;
		return 1;
	};
	const hasil = daftar
		.map((entri) => [entri, skor(entri)])
		.filter(([, nilai]) => nilai > 0)
		.sort((a, b) => b[1] - a[1])
		.slice(0, BATAS)
		.map(([entri]) => entri);
	return hasil.length ? hasil : null;
}

function detailEntri(daftar, nama, ambilNama, ambilTeks = ambilNama) {
	const kunci = kunciCari(nama);
	if (!kunci) return null;
	const sama = daftar.find((entri) => norm(ambilNama(entri)) === kunci);
	if (sama) return sama;
	const miripNama = daftar.find((entri) => norm(ambilNama(entri)).includes(kunci));
	if (miripNama) return miripNama;
	return daftar.find((entri) => ambilTeks(entri).some((teks) => norm(teks).includes(kunci))) || null;
}

const DAFTAR_NEGARA = [
	...Object.entries(NEGARA).map(([kunci, nilai]) => ({
		nama: kunci.replace(/\b\w/g, (huruf) => huruf.toUpperCase()),
		kunci,
		...nilai,
	})),
	...NEGARA_TAMBAHAN.map(([nama, ibukota, matauang, benua]) => ({
		nama,
		kunci: norm(nama),
		ibukota,
		matauang,
		benua,
	})),
];

const DAFTAR_MATAUANG = MATAUANG.map(([kode, nama, simbol, negara]) => ({ kode, nama, simbol, negara }));
const DAFTAR_OLAHRAGA = OLAHRAGA.map((nama) => ({ nama }));

const BULAN = ["januari", "februari", "maret", "april", "mei", "juni", "juli", "agustus", "september", "oktober", "november", "desember"];

function kodeMataUang(nilai) {
	const kunci = kunciCari(nilai);
	if (!kunci) return null;
	const sama = DAFTAR_MATAUANG.find((m) => [m.kode, m.nama, m.negara].some((teks) => norm(teks) === kunci));
	if (sama) return sama.kode;
	const mirip = DAFTAR_MATAUANG.find((m) => [m.kode, m.nama, m.negara].some((teks) => norm(teks).includes(kunci)));
	return mirip ? mirip.kode : null;
}

export function negaraCari(kata) {
	return cariEntri(DAFTAR_NEGARA, kata, (n) => [n.nama, n.ibukota, n.matauang, n.benua]);
}

export function negaraDetail(nama) {
	return detailEntri(DAFTAR_NEGARA, nama, (n) => n.nama, (n) => [n.nama, n.ibukota]);
}

export function ibukotaCari(kata) {
	return cariEntri(DAFTAR_NEGARA, kata, (n) => [n.ibukota, n.nama]);
}

export function mataUangCari(kata) {
	return cariEntri(DAFTAR_MATAUANG, kata, (m) => [m.kode, m.nama, m.negara]);
}

export function mataUangKonversi(dari, ke, jumlah) {
	const kodeAsal = kodeMataUang(dari);
	const kodeTujuan = kodeMataUang(ke);
	const teksJumlah = String(jumlah ?? "").trim();
	const angka = Number(teksJumlah);
	if (!kodeAsal || !kodeTujuan || !teksJumlah || !Number.isFinite(angka)) return null;
	if (kodeAsal !== kodeTujuan) return null;
	return angka;
}

export function sejarahCari(kata) {
	return cariEntri(SEJARAH, kata, (s) => [s.tanggal, s.info]);
}

export function sejarahTahun(tahun) {
	const kunci = String(tahun ?? "").trim();
	if (!/^\d{4}$/.test(kunci)) return null;
	const hasil = SEJARAH.filter((s) => (String(s.tanggal).match(/\b\d{4}\b/g) || []).includes(kunci)).slice(0, BATAS);
	return hasil.length ? hasil : null;
}

export function tokohCari(kata) {
	return cariEntri(TOKOH, kata, (t) => [t.nama, t.peran]);
}

export function tokohDetail(nama) {
	return detailEntri(TOKOH, nama, (t) => t.nama, (t) => [t.nama, t.peran]);
}

export function hariBersejarahTanggal(tanggal) {
	const langsung = cariHari(tanggal);
	if (langsung) return langsung;
	const kunci = norm(tanggal).replace(/\b\d{4}\b/g, " ").replace(/\s+/g, " ").trim();
	const tanpaTahun = cariHari(kunci);
	if (tanpaTahun) return tanpaTahun;
	const angka = kunci.match(/^(\d{1,2})\s+(\d{1,2})$/);
	if (!angka) return null;
	const bulan = BULAN[Number(angka[2]) - 1];
	return bulan ? cariHari(`${angka[1]} ${bulan}`) : null;
}

export function hariBersejarahHariIni(tanggal) {
	return tanggal instanceof Date ? hariHariIni(tanggal) : hariHariIni();
}

export function olahragaCari(kata) {
	return cariEntri(DAFTAR_OLAHRAGA, kata, (o) => [o.nama]);
}

export function olahragaDetail(nama) {
	return detailEntri(DAFTAR_OLAHRAGA, nama, (o) => o.nama);
}
