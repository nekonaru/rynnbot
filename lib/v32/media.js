// Media v32. Ringkasan baca saja dari state media milik pengguna.
// Modul ini tidak menulis state, tidak membuat berkas, dan tidak menghubungi jaringan.

import { stikerAnimasiSpec } from "../v12/media.js";
import { stikerPaket, konversiDaftar } from "../v29/media.js";
import { favoritKategori, favoritLihat } from "../v31/favorit.js";

const BATAS = 10;
const BATAS_TEKS = 200;
const BATAS_JID = 160;
const BATAS_WAKTU = 1000000000000000;

function objekValid(nilai) {
	return nilai !== null && typeof nilai === "object" && !Array.isArray(nilai);
}

function teksAman(nilai, batas = BATAS_TEKS) {
	return String(nilai ?? "")
		.replace(/[\u0000-\u001f\u007f]/g, " ")
		.trim()
		.slice(0, batas);
}

function angkaAman(nilai, bawaan = 0, minimum = 0, maximum = BATAS_WAKTU) {
	if (nilai === null || nilai === undefined || typeof nilai === "boolean") return bawaan;
	const n = Number(nilai);
	if (!Number.isFinite(n)) return bawaan;
	return Math.min(maximum, Math.max(minimum, Math.round(n)));
}

function angkaWaktu(nilai) {
	return angkaAman(nilai, 0, 0, BATAS_WAKTU);
}

function coba(fn, fallback) {
	try {
		return fn();
	} catch {
		return fallback;
	}
}

function galeri(u) {
	if (!objekValid(u)) return [];
	const data = u.mediaV26;
	if (Array.isArray(data)) return data.filter(objekValid).slice(-BATAS).reverse();
	if (objekValid(data)) return Object.values(data).filter(objekValid).slice(-BATAS).reverse();
	return [];
}

/** Papan pengguna berdasarkan jumlah media yang tersimpan. Maksimal sepuluh entri. */
export function mediaPapan(db) {
	if (!objekValid(db) || !objekValid(db.users)) return [];
	const hasil = [];
	for (const [jid, u] of Object.entries(db.users)) {
		if (!objekValid(u)) continue;
		const stat = mediaStatistik(u);
		hasil.push({
			jid: teksAman(jid, BATAS_JID),
			album: stat.album,
			stiker: stat.stiker,
			favorit: stat.favorit,
			kartu: stat.kartu,
			animasi: stat.animasi,
			total: stat.total,
		});
	}
	return hasil
		.filter((entri) => entri.jid && entri.total > 0)
		.sort((a, b) => b.total - a.total || a.jid.localeCompare(b.jid))
		.slice(0, BATAS);
}

/** Album galeri pengguna. Maksimal sepuluh entri terbaru. */
export function mediaAlbum(u) {
	return galeri(u).slice(0, BATAS).map((entri) => ({
		id: teksAman(entri.id, 40),
		jenis: teksAman(entri.jenis, 30) || "media",
		isi: teksAman(entri.hasil, 300),
		at: angkaWaktu(entri.at),
	}));
}

/** Paket dan stiker pengguna dari state yang sudah ada. Maksimal sepuluh entri. */
export function mediaStiker(u) {
	const paket = coba(() => stikerPaket(u), []);
	const dariPaket = Array.isArray(paket)
		? paket.slice(0, BATAS).filter(objekValid).map((entri) => ({
			id: teksAman(entri.paket, 40),
			nama: teksAman(entri.judul, 40),
			jumlah: angkaAman(entri.jumlah, 0, 0, BATAS),
			stiker: Array.isArray(entri.stiker) ? entri.stiker.slice(0, BATAS).map((nama) => teksAman(nama, 40)) : [],
			at: angkaWaktu(entri.at),
		}))
		: [];
	const dariGaleri = galeri(u)
		.filter((entri) => /stiker/i.test(teksAman(entri.jenis, 30)))
		.slice(0, BATAS)
		.map((entri) => ({
			id: teksAman(entri.id, 40),
			nama: "Stiker",
			jumlah: 1,
			stiker: [teksAman(entri.hasil, 200)],
			at: angkaWaktu(entri.at),
		}));
	return [...dariGaleri, ...dariPaket].slice(0, BATAS);
}

/** Daftar favorit pengguna per kategori. Maksimal sepuluh kategori. */
export function mediaFavorit(u) {
	const kategori = coba(() => favoritKategori(u), []);
	if (!Array.isArray(kategori)) return [];
	return kategori.slice(0, BATAS).map((kunci) => {
		const nama = coba(() => favoritLihat(u, kunci), []);
		return {
			kategori: teksAman(kunci, 80),
			jumlah: Array.isArray(nama) ? Math.min(BATAS, nama.length) : 0,
			nama: Array.isArray(nama) ? nama.slice(0, BATAS).map((item) => teksAman(item, 80)) : [],
		};
	});
}

/** Kartu dan poster yang disimpan pengguna. Maksimal sepuluh entri. */
export function mediaKartu(u) {
	return galeri(u)
		.filter((entri) => /kartu|poster|pos/i.test(teksAman(entri.jenis, 30)))
		.slice(0, BATAS)
		.map((entri) => ({
			id: teksAman(entri.id, 40),
			jenis: teksAman(entri.jenis, 30),
			isi: teksAman(entri.hasil, 300),
			at: angkaWaktu(entri.at),
		}));
}

/** Spesifikasi animasi pengguna dari galeri. Maksimal sepuluh entri. */
export function mediaAnimasi(u) {
	return galeri(u)
		.filter((entri) => /animasi/i.test(teksAman(entri.jenis, 30)))
		.slice(0, BATAS)
		.map((entri) => {
			let isi = {};
			try {
				const parsed = JSON.parse(String(entri.hasil ?? ""));
				if (objekValid(parsed)) isi = parsed;
			} catch {
				isi = {};
			}
			const frame = angkaAman(isi.frame, 8, 2, 16);
			const spec = coba(() => stikerAnimasiSpec(isi.nama ?? entri.hasil ?? "rynn", frame), null);
			return {
				id: teksAman(entri.id, 40),
				nama: teksAman(isi.nama ?? spec?.nama ?? "rynn", 40) || "rynn",
				frame: angkaAman(frame, 8, 2, 16),
				status: teksAman(isi.status, 20) || "siap",
				at: angkaWaktu(entri.at),
			};
		});
}

/** Katalog konversi yang dikenal. Hanya daftar, tanpa menjalankan konversi. */
export function mediaKonversi() {
	const daftar = coba(() => konversiDaftar(), []);
	if (!Array.isArray(daftar)) return [];
	return daftar.slice(0, BATAS).map((entri) => ({
		nama: teksAman(entri.nama, 20),
		dari: teksAman(entri.dari, 10),
		ke: teksAman(entri.ke, 10),
		keterangan: teksAman(entri.keterangan, 80),
	}));
}

/** Statistik media satu pengguna. Semua angka dibaca dari state pengguna. */
export function mediaStatistik(u) {
	const album = mediaAlbum(u);
	const stiker = mediaStiker(u);
	const favorit = mediaFavorit(u);
	const kartu = mediaKartu(u);
	const animasi = mediaAnimasi(u);
	const konversi = mediaKonversi();
	return {
		album: album.length,
		stiker: stiker.length,
		favorit: favorit.length,
		kartu: kartu.length,
		animasi: animasi.length,
		konversi: konversi.length,
		total: album.length + stiker.length + favorit.length + kartu.length + animasi.length,
		keterangan: "Statistik dibaca dari state pengguna, tanpa berkas atau jaringan.",
	};
}
