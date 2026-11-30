// Generator acak v31. Math.random hanya dipakai di dalam generator.
// Kata dan nama diambil dari dataset yang sudah ada, bukan karangan baru.

import { SINONIM } from "../data-v23/kata.js";
import { NAMA_BAYI_COWO, NAMA_BAYI_CEWE } from "../namabayi.js";

const WARNA = ["merah", "jingga", "kuning", "hijau", "biru", "nila", "ungu", "hitam", "putih", "abu", "coklat", "pink"];
const HURUF_AMAN = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
const HURUF_KODE = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const POLA = ["AB", "AAB", "ABB", "ABA", "ABC", "AABB", "ABAB", "ABBA"];
const BATAS = 20;

function bilangan(min, maks) {
	return min + Math.floor(Math.random() * (maks - min + 1));
}

function ambil(list) {
	if (!Array.isArray(list) || list.length === 0) return null;
	return list[bilangan(0, list.length - 1)];
}

function teksAcak(huruf, panjang) {
	let hasil = "";
	for (let i = 0; i < panjang; i += 1) hasil += huruf[bilangan(0, huruf.length - 1)];
	return hasil;
}

function panjangSah(nilai, minimum, maksimum, bawaan) {
	const angka = Number(nilai);
	if (!Number.isFinite(angka)) return bawaan;
	return Math.min(maksimum, Math.max(minimum, Math.floor(angka)));
}

export function acakAngka(min, maks) {
	const a = Number(min);
	const b = Number(maks);
	if (!Number.isFinite(a) || !Number.isFinite(b)) return null;
	const bawah = Math.max(-Number.MAX_SAFE_INTEGER, Math.ceil(Math.min(a, b)));
	const atas = Math.min(Number.MAX_SAFE_INTEGER, Math.floor(Math.max(a, b)));
	if (atas < bawah) return null;
	return bilangan(bawah, atas);
}

export function acakKata() {
	const pasangan = ambil(SINONIM);
	if (!Array.isArray(pasangan) || pasangan.length === 0) return null;
	const kata = ambil(pasangan);
	return kata === null ? null : String(kata);
}

export function acakWarna() {
	return ambil(WARNA);
}

export function acakNama() {
	const daftar = [...(NAMA_BAYI_COWO || []), ...(NAMA_BAYI_CEWE || [])];
	const entri = ambil(daftar);
	if (!entri || typeof entri.nama !== "string") return null;
	return entri.nama;
}

export function acakSandi(panjang = 12) {
	return teksAcak(HURUF_AMAN, panjangSah(panjang, 8, 32, 12));
}

export function acakToken() {
	return teksAcak(HURUF_AMAN, 32);
}

export function acakKode(panjang = 6) {
	return teksAcak(HURUF_KODE, panjangSah(panjang, 3, 12, 6));
}

export function acakPola() {
	const pola = ambil(POLA);
	if (!pola) return null;
	let hasil = "";
	while (hasil.length < 12) hasil += pola;
	return hasil.slice(0, 12);
}

export function acakDaftar() {
	const kata = (Array.isArray(SINONIM) ? SINONIM : [])
		.map((pasangan) => String(pasangan?.[0] ?? ""))
		.filter(Boolean);
	const hasil = [];
	const pakai = new Set();
	const jumlah = Math.min(5, kata.length);
	for (let i = 0; i < jumlah; i += 1) {
		const pilihan = ambil(kata);
		if (!pilihan || pakai.has(pilihan)) continue;
		pakai.add(pilihan);
		hasil.push(pilihan);
	}
	return hasil;
}

export function acakStatistik(db) {
	const kosong = {
		status: "statistik",
		jumlah: 0,
		batas: BATAS,
		entri: [],
		keterangan: "Belum ada data acak yang tercatat.",
	};
	if (!db || typeof db !== "object" || Array.isArray(db)) {
		return { ...kosong, keterangan: "State tidak tersedia." };
	}
	const ruang = db.acakV31;
	if (Array.isArray(ruang)) {
		const entri = ruang.slice(-BATAS).map((item) => {
			if (item && typeof item === "object" && !Array.isArray(item)) return { ...item };
			return { nilai: item };
		});
		return {
			status: "statistik",
			jumlah: Math.min(ruang.length, BATAS),
			batas: BATAS,
			entri,
			keterangan: entri.length ? "Data acak terbaca." : kosong.keterangan,
		};
	}
	if (ruang && typeof ruang === "object") {
		const ringkas = {};
		for (const [kunci, nilai] of Object.entries(ruang)) {
			if (typeof nilai === "number" && Number.isFinite(nilai)) ringkas[kunci] = nilai;
			else if (typeof nilai === "string") ringkas[kunci] = nilai.slice(0, 80);
		}
		return {
			status: "statistik",
			jumlah: Math.min(Object.keys(ringkas).length, BATAS),
			batas: BATAS,
			entri: [ringkas].slice(0, BATAS),
			keterangan: "Ringkasan data acak terbaca.",
		};
	}
	return kosong;
}
