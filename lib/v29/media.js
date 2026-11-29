// Media v29. Spesifikasi dan ringkasan lokal: tanpa unduhan, unggahan, jaringan, atau penulisan berkas.
// Modul murni, tanpa efek samping saat import. Riwayat dan paket dibatasi sepuluh entri.

import { wallpaperTeks as wallpaperTeksV15, kartuPos } from "../v15/media.js";

const BATAS_STATE = 10;
const BATAS_TEKS = 2000;
const BATAS_URL = 500;
const BATAS_NAMA = 80;
const BATAS_WAKTU = 1000000000000000;
const FORMAT_YT = [
	{ id: "18", ekstensi: "mp4", kualitas: "360p", audio: true, video: true },
	{ id: "22", ekstensi: "mp4", kualitas: "720p", audio: true, video: true },
	{ id: "137", ekstensi: "mp4", kualitas: "1080p", audio: false, video: true },
	{ id: "140", ekstensi: "m4a", kualitas: "128kbps", audio: true, video: false },
	{ id: "141", ekstensi: "m4a", kualitas: "256kbps", audio: true, video: false },
	{ id: "160", ekstensi: "mp4", kualitas: "144p", audio: false, video: true },
	{ id: "243", ekstensi: "webm", kualitas: "360p", audio: false, video: true },
	{ id: "251", ekstensi: "webm", kualitas: "audio", audio: true, video: false },
	{ id: "394", ekstensi: "mp4", kualitas: "360p", audio: false, video: true },
	{ id: "95", ekstensi: "mp4", kualitas: "360p", audio: false, video: true },
];
const KONVERSI = [
	{ nama: "mp3", dari: "mp4", ke: "mp3", keterangan: "Audio dari video." },
	{ nama: "ptt", dari: "mp4", ke: "opus", keterangan: "Pesan suara dari video." },
	{ nama: "video", dari: "mp4", ke: "mp4", keterangan: "Kompresi video." },
	{ nama: "gif", dari: "mp4", ke: "webp", keterangan: "GIF menjadi stiker." },
	{ nama: "gambar", dari: "mp4", ke: "png", keterangan: "Ambil satu bingkai." },
	{ nama: "webp", dari: "png", ke: "webp", keterangan: "Gambar menjadi stiker." },
	{ nama: "opus", dari: "mp3", ke: "opus", keterangan: "Audio menjadi pesan suara." },
	{ nama: "ogg", dari: "mp3", ke: "ogg", keterangan: "Audio menjadi ogg." },
	{ nama: "m4a", dari: "mp3", ke: "m4a", keterangan: "Audio menjadi m4a." },
	{ nama: "png", dari: "webp", ke: "png", keterangan: "Stiker menjadi gambar." },
];
const EKSTENSI_GAMBAR = ["png", "jpg", "jpeg", "webp", "gif", "bmp"];

function objekValid(nilai) {
	return nilai !== null && typeof nilai === "object" && !Array.isArray(nilai);
}

function teksAman(nilai, batas = BATAS_TEKS) {
	return String(nilai ?? "")
		.replace(/[\u0000-\u001f\u007f]/g, " ")
		.trim()
		.slice(0, batas);
}

function angkaAman(nilai, bawaan, minimum, maximum) {
	if (nilai === null || nilai === undefined || typeof nilai === "boolean") return bawaan;
	const n = Number(nilai);
	if (!Number.isFinite(n)) return bawaan;
	return Math.min(maximum, Math.max(minimum, Math.round(n)));
}

function kunciTeks(nilai, batas = 60) {
	return teksAman(nilai, batas).toLowerCase().replace(/^\.+/, "").replace(/\s+/g, " ");
}

function coba(fn, fallback) {
	try {
		return fn();
	} catch {
		return fallback;
	}
}

function paketSumber(u) {
	if (!objekValid(u) || !objekValid(u.stikerPaketV29)) return {};
	return u.stikerPaketV29;
}

/** Ringkasan lokal tautan video, tanpa permintaan jaringan. */
export function ytInfo(url) {
	const alamat = teksAman(url, BATAS_URL);
	if (!/^https?:\/\/\S+$/i.test(alamat)) return null;
	return coba(() => {
		const parsed = new URL(alamat);
		if (!/^https?:$/.test(parsed.protocol)) return null;
		const host = teksAman(parsed.hostname, 120).toLowerCase();
		const youtube = /^(www\.|m\.)?(youtube\.com|youtu\.be)$/.test(host);
		const dariJalur = (parsed.pathname.match(/\/(?:shorts|embed|v|live)\/([\w-]{11})/) || [])[1] || "";
		const dariPendek = host === "youtu.be" ? parsed.pathname.slice(1) : "";
		const calon = parsed.searchParams.get("v") || dariJalur || dariPendek || "";
		const id = /^[\w-]{11}$/.test(calon) ? calon : "";
		return {
			jenis: "yt-info",
			url: alamat,
			valid: true,
			host,
			platform: youtube ? "youtube" : "lainnya",
			id,
			format: ytDaftarFormat().slice(0, 3),
			keterangan: "Spesifikasi lokal, tanpa unduhan atau permintaan jaringan.",
			aksi: "spesifikasi",
		};
	}, null);
}

/** Daftar format video yang dikenal, paling banyak sepuluh entri. */
export function ytDaftarFormat() {
	return FORMAT_YT.slice(0, BATAS_STATE).map((format) => ({ ...format }));
}

/** Spesifikasi target unggahan tanpa mengunggah apa pun. */
export function uploadInfo() {
	return {
		jenis: "upload-info",
		target: "uguu",
		method: "POST",
		field: "files[]",
		batasUkuran: 10 * 1024 * 1024,
		format: ["bin", "png", "jpg", "jpeg", "webp", "gif", "mp3", "mp4", "opus", "txt"],
		keterangan: "Spesifikasi lokal, tidak ada unggahan nyata.",
		aksi: "spesifikasi",
	};
}

/** Riwayat unggahan dari u.uploadV29, paling banyak sepuluh entri. */
export function uploadRiwayat(u) {
	if (!objekValid(u) || !Array.isArray(u.uploadV29)) return [];
	return u.uploadV29
		.slice(-BATAS_STATE)
		.filter(objekValid)
		.map((entri) => ({
			id: teksAman(entri.id, 40),
			nama: teksAman(entri.nama ?? entri.file, BATAS_NAMA),
			ukuran: angkaAman(entri.ukuran ?? entri.size, 0, 0, 1000000000000),
			status: teksAman(entri.status, 40) || "selesai",
			at: angkaAman(entri.at, 0, 0, BATAS_WAKTU),
		}));
}

/** Daftar konversi yang dikenal, paling banyak sepuluh entri. */
export function konversiDaftar() {
	return KONVERSI.slice(0, BATAS_STATE).map((entri) => ({ ...entri }));
}

/** Satu spesifikasi konversi berdasarkan nama. */
export function konversiInfo(nama) {
	const kunci = kunciTeks(nama, 40);
	if (!kunci) return null;
	return konversiDaftar().find((entri) => kunciTeks(entri.nama, 40) === kunci) || null;
}

/** Ringkasan data gambar tanpa membaca atau menulis berkas. */
export function gambarInfo(data) {
	const mentah = typeof data === "string" ? data : "";
	const objek = objekValid(data) ? data : {};
	const ditebak = (mentah.match(/\.(png|jpe?g|webp|gif|bmp)(?:\?|$)/i) || [])[1] || "";
	const mentahFormat = teksAman(objek.format ?? objek.ekstensi ?? ditebak, 10).toLowerCase().replace(/^\.+/, "");
	const format = EKSTENSI_GAMBAR.includes(mentahFormat) ? mentahFormat : "png";
	const lebar = angkaAman(objek.lebar ?? objek.width, 512, 16, 4096);
	const tinggi = angkaAman(objek.tinggi ?? objek.height, 512, 16, 4096);
	const panjang = Array.isArray(data) ? data.length : (typeof data === "string" ? data.length : Object.keys(objek).length);
	return {
		jenis: "gambar-info",
		format,
		lebar,
		tinggi,
		rasio: Number((lebar / tinggi).toFixed(3)),
		ukuran: angkaAman(panjang, 0, 0, 1000000000000),
		ringkasan: teksAman(mentah || objek.ringkasan || "[data gambar]", 200),
		aksi: "spesifikasi",
	};
}

/** Daftar paket stiker dari u.stikerPaketV29, paling banyak sepuluh paket. */
export function stikerPaket(u) {
	return Object.entries(paketSumber(u))
		.slice(0, BATAS_STATE)
		.map(([kunci, entri]) => {
			const daftar = Array.isArray(entri?.stiker) ? entri.stiker : [];
			return {
				paket: teksAman(entri?.paket ?? kunci, 40),
				judul: teksAman(entri?.judul ?? entri?.nama ?? kunci, 40),
				jumlah: Math.min(BATAS_STATE, daftar.length),
				stiker: daftar.slice(0, BATAS_STATE).map((nama) => teksAman(nama, 40)),
				at: angkaAman(entri?.at, 0, 0, BATAS_WAKTU),
			};
		});
}

/** Tambah stiker ke paket dan menulis u.stikerPaketV29. */
export function stikerTambah(u, paket, nama) {
	if (!objekValid(u)) return null;
	const kunci = kunciTeks(paket, 40) || "umum";
	const label = teksAman(paket, 40) || "umum";
	const stiker = teksAman(nama, 40);
	if (!stiker) return null;
	return coba(() => {
		if (!objekValid(u.stikerPaketV29)) u.stikerPaketV29 = {};
		const sumber = u.stikerPaketV29;
		const daftarKunci = Object.keys(sumber);
		if (!objekValid(sumber[kunci]) && daftarKunci.length >= BATAS_STATE) {
			delete sumber[daftarKunci[0]];
		}
		const entri = objekValid(sumber[kunci]) ? sumber[kunci] : { paket: label, judul: label, stiker: [], at: Date.now() };
		const daftar = Array.isArray(entri.stiker) ? entri.stiker.slice(-BATAS_STATE) : [];
		if (!daftar.includes(stiker)) daftar.push(stiker);
		entri.stiker = daftar.slice(-BATAS_STATE);
		entri.at = Date.now();
		sumber[kunci] = entri;
		return { paket: label, nama: stiker, jumlah: entri.stiker.length, at: entri.at };
	}, null);
}

/** Ringkasan wallpaper teks, dibuat lokal tanpa berkas. */
export function wallpaperTeks(teks) {
	return wallpaperTeksV15(teksAman(teks, 120) || "Rynn");
}

/** Ringkasan kartu pos, dibuat lokal tanpa berkas. */
export function kartuPosBuat(nama, pesan) {
	return kartuPos(teksAman(nama, 40) || "Sahabat", teksAman(pesan, 300));
}

/** Statistik ringkas dari riwayat unggahan dan paket stiker. */
export function mediaStatistik(u) {
	const paket = stikerPaket(u);
	const unggahan = uploadRiwayat(u);
	const stiker = paket.reduce((jumlah, entri) => jumlah + entri.jumlah, 0);
	return {
		unggahan: unggahan.length,
		paket: paket.length,
		stiker,
		format: ytDaftarFormat().length,
		konversi: konversiDaftar().length,
		total: unggahan.length + paket.length + stiker,
	};
}
