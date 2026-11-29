// Modul geografi v29. Menyediakan pencarian dan detail dari dataset lokal yang sudah ada.
// Modul ini tidak menambah entri baru dan tidak mengubah data sumber.

import { GUNUNG } from "../data-gunung.js";
import { DANAU } from "../data-danau.js";
import { PULAU } from "../data-pulau.js";
import { SUNGAI } from "../data-sungai.js";
import { PROVINSI } from "../provinsi.js";
import { KULINER, LAGU_DAERAH } from "../data-indonesia.js";
import { BAHASA } from "../data-bahasa-daerah.js";
import { BUDAYA } from "../data-edukasi.js";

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

const DAFTAR_BUDAYA = BUDAYA.map(([nama, jenis, daerah]) => ({ nama, jenis, daerah }));

const DAFTAR_KULINER = Object.entries(KULINER).map(([kunci, detail]) => {
	const cocok = String(detail).match(/^\*([^*]+)\*/);
	return { kunci, nama: cocok ? cocok[1] : kunci, detail };
});

const DAFTAR_KOTA = Object.values(PROVINSI).flatMap((provinsi) => {
	const daftar = [provinsi.ibukota, provinsi.kota].flatMap((nilai) => String(nilai || "").split(","));
	return daftar
		.map((nama) => nama.trim())
		.filter(Boolean)
		.map((nama) => ({ nama, provinsi: provinsi.nama || "" }));
});
const KOTA_UNIK = [...new Map(DAFTAR_KOTA.map((kota) => [`${norm(kota.nama)}|${norm(kota.provinsi)}`, kota])).values()];

const tinggiGunung = (info) => {
	const angka = String(info || "").replace(/\./g, "").match(/(\d+)\s*mdpl/i);
	return angka ? Number(angka[1]) : null;
};

export function gunungCari(kata) {
	return cariEntri(GUNUNG, kata, (g) => [g.nama, g.provinsi, g.info]);
}

export function gunungDetail(nama) {
	return detailEntri(GUNUNG, nama, (g) => g.nama, (g) => [g.nama, g.provinsi]);
}

export function gunungBanding(a, b) {
	const gunungA = gunungDetail(a);
	const gunungB = gunungDetail(b);
	if (!gunungA || !gunungB) return null;
	const tinggiA = tinggiGunung(gunungA.info);
	const tinggiB = tinggiGunung(gunungB.info);
	return {
		a: gunungA,
		b: gunungB,
		tinggiA,
		tinggiB,
		selisih: tinggiA !== null && tinggiB !== null ? Math.abs(tinggiA - tinggiB) : null,
	};
}

export function gunungAcak() {
	const sekarang = new Date();
	const hari = Math.floor(Date.UTC(sekarang.getFullYear(), sekarang.getMonth(), sekarang.getDate()) / 86400000);
	return GUNUNG[((hari % GUNUNG.length) + GUNUNG.length) % GUNUNG.length] || null;
}

export function danauCari(kata) {
	return cariEntri(DANAU, kata, (d) => [d.nama, d.provinsi, d.info]);
}

export function danauDetail(nama) {
	return detailEntri(DANAU, nama, (d) => d.nama, (d) => [d.nama, d.provinsi]);
}

export function pulauCari(kata) {
	return cariEntri(PULAU, kata, (p) => [p.nama, p.info]);
}

export function pulauDetail(nama) {
	return detailEntri(PULAU, nama, (p) => p.nama, (p) => [p.nama, p.info]);
}

export function sungaiCari(kata) {
	return cariEntri(SUNGAI, kata, (s) => [s.nama, s.provinsi, s.info]);
}

export function sungaiDetail(nama) {
	return detailEntri(SUNGAI, nama, (s) => s.nama, (s) => [s.nama, s.provinsi]);
}

export function provinsiCari(kata) {
	return cariEntri(Object.values(PROVINSI), kata, (p) => [p.nama, p.ibukota, p.kota, p.bahasa, p.makanan]);
}

export function provinsiDetail(nama) {
	return detailEntri(Object.values(PROVINSI), nama, (p) => p.nama, (p) => [p.nama, p.ibukota, p.kota]);
}

export function kotaCari(kata) {
	return cariEntri(KOTA_UNIK, kata, (k) => [k.nama, k.provinsi]);
}

export function budayaCari(kata) {
	return cariEntri(DAFTAR_BUDAYA, kata, (b) => [b.nama, b.jenis, b.daerah]);
}

export function budayaDetail(nama) {
	return detailEntri(DAFTAR_BUDAYA, nama, (b) => b.nama, (b) => [b.nama, b.daerah]);
}

export function bahasaDaerahCari(kata) {
	return cariEntri(BAHASA, kata, (b) => [b.nama, b.asal, b.catatan]);
}

export function bahasaDaerahDetail(nama) {
	return detailEntri(BAHASA, nama, (b) => b.nama, (b) => [b.nama, b.asal]);
}

export function laguDaerahCari(kata) {
	return cariEntri(LAGU_DAERAH, kata, (l) => [l.nama, l.daerah]);
}

export function kulinerCari(kata) {
	return cariEntri(DAFTAR_KULINER, kata, (k) => [k.nama, k.detail]);
}

export function kulinerDetail(nama) {
	return detailEntri(DAFTAR_KULINER, nama, (k) => k.nama, (k) => [k.nama, k.kunci]);
}
