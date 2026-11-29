// Media kreatif v28. Spesifikasi lokal untuk audio, stiker, gambar, metadata, dan unggahan.
// Modul murni: tidak ada jaringan, tidak ada penulisan berkas, tidak ada efek samping saat import.
// Riwayat dibaca dari u.mediaV28 dan dibatasi sepuluh entri.

import { stikerAnimasiSpec } from "../v12/media.js";
import { spesifikasiStikerTeks } from "../v13/media.js";

const BATAS_RIWAYAT = 10;
const BATAS_TEKS = 2000;
const BATAS_NAMA = 80;
const BATAS_URL = 500;
const FORMAT_AUDIO = ["mp3", "m4a", "ogg", "wav", "aac", "flac"];
const PALET = ["#6D5AE6", "#3B2E8C", "#FF9E5E", "#FFF6E8", "#1B1530", "#F7F5FF"];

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

function ciriTeks(isi) {
	const potongan = teksAman(isi, BATAS_TEKS);
	const huruf = (potongan.match(/\p{L}/gu) || []).length;
	const angka = (potongan.match(/\d/g) || []).length;
	return {
		panjang: potongan.length,
		kata: potongan ? potongan.split(/\s+/).filter(Boolean).length : 0,
		baris: potongan ? potongan.split(/\r?\n/).length : 0,
		huruf,
		angka,
		unik: new Set(potongan.toLowerCase().replace(/\s/g, "").split("")).size,
	};
}

function rawTeks(data) {
	if (typeof data === "string") return teksAman(data, BATAS_TEKS);
	if (Array.isArray(data)) return data.slice(0, 20).map((item) => teksAman(item, 200)).join(" ");
	if (objekValid(data)) {
		return Object.entries(data)
			.slice(0, 20)
			.map(([kunci, nilai]) => `${teksAman(kunci, 40)}=${teksAman(objekValid(nilai) || Array.isArray(nilai) ? "[struktur]" : nilai, 120)}`)
			.join(" ");
	}
	return "";
}

export function audioSpec(format) {
	const diminta = teksAman(format, 24).toLowerCase().replace(/^\.+/, "");
	const didukung = FORMAT_AUDIO.includes(diminta);
	return {
		jenis: "audio",
		format: didukung ? diminta : "mp3",
		formatDiminta: diminta || "mp3",
		didukung,
		encoder: "ffmpeg",
		bitrate: "128k",
		frekuensi: 44100,
		kanal: 2,
	};
}

export function pttSpec(durasi) {
	const mentah = Number(durasi);
	const detik = angkaAman(durasi, 0, 0, 600);
	return {
		jenis: "ptt",
		format: "opus",
		durasi: detik,
		batas: 600,
		bitrate: "128k",
		vbr: true,
		kompresi: 10,
		dibatasi: Number.isFinite(mentah) && mentah > 600,
	};
}

export function gifSpec(ukuran) {
	const sisi = objekValid(ukuran)
		? angkaAman(ukuran.lebar ?? ukuran.sisi, 256, 64, 512)
		: angkaAman(ukuran, 256, 64, 512);
	return {
		jenis: "stiker",
		format: "webp",
		lebar: sisi,
		tinggi: sisi,
		animasi: true,
		aksi: "spesifikasi",
	};
}

export function gambarSpec(lebar, tinggi) {
	const l = angkaAman(lebar, 512, 16, 2048);
	const t = angkaAman(tinggi, 512, 16, 2048);
	return {
		jenis: "gambar",
		format: "png",
		lebar: l,
		tinggi: t,
		rasio: Number((l / t).toFixed(3)),
		aksi: "spesifikasi",
	};
}

export function metadata(data) {
	const isi = rawTeks(data);
	if (!isi) return null;
	return {
		jenis: "ciri-teks",
		...ciriTeks(isi),
		field: objekValid(data) ? Object.keys(data).slice(0, 20) : [],
		awalan: isi.slice(0, 20),
		akhiran: isi.slice(-20),
	};
}

export function exif(data) {
	const sumber = objekValid(data) ? data : { packname: data };
	const packId = teksAman(sumber.pack_id ?? sumber.packId ?? sumber.pack, 60);
	const packname = teksAman(sumber.packname ?? sumber.nama ?? sumber.judul, 80);
	const author = teksAman(sumber.author ?? sumber.penulis, 60);
	const mentahKategori = sumber.categories ?? sumber.kategori;
	const kategori = Array.isArray(mentahKategori)
		? mentahKategori.slice(0, 10).map((item) => teksAman(item, 40))
		: [teksAman(mentahKategori, 80)].filter(Boolean);
	const emojis = Array.isArray(sumber.emojis)
		? sumber.emojis.slice(0, 10).map((item) => teksAman(item, 40))
		: [];
	if (!packId && !packname && !author && !kategori.length && !emojis.length) return null;
	return {
		jenis: "exif-teks",
		format: "webp",
		packId,
		packname,
		author,
		kategori,
		jumlahKategori: kategori.length,
		emojis,
		jumlahEmoji: emojis.length,
		ciri: ciriTeks([packId, packname, author, ...kategori].join(" ")),
		aksi: "spesifikasi",
	};
}

export function unggahSpec(nama) {
	const asli = teksAman(nama, BATAS_NAMA);
	const bersih = asli.replace(/[\\/]/g, "_").replace(/[\u0000-\u001f\u007f]/g, "").trim();
	if (!bersih) return null;
	const titik = bersih.lastIndexOf(".");
	const ekstensi = titik > 0 ? bersih.slice(titik + 1).toLowerCase().slice(0, 10) : "bin";
	return {
		jenis: "unggah",
		target: "uguu",
		nama: bersih,
		ekstensi,
		batasUkuran: 10 * 1024 * 1024,
		method: "POST",
		aksi: "spesifikasi",
	};
}

export function unduhSpec(url) {
	const alamat = teksAman(url, BATAS_URL);
	if (!/^https?:\/\/\S+$/i.test(alamat)) return null;
	try {
		const parsed = new URL(alamat);
		if (!/^https?:$/.test(parsed.protocol)) return null;
		return {
			jenis: "unduh",
			url: alamat,
			protokol: parsed.protocol.replace(":", ""),
			host: teksAman(parsed.hostname, 120),
			port: teksAman(parsed.port, 10),
			jalur: teksAman(parsed.pathname, 200),
			valid: true,
			aksi: "spesifikasi",
		};
	} catch {
		return null;
	}
}

export function animasiLanjut(nama, frame) {
	const dasar = stikerAnimasiSpec(nama, angkaAman(frame, 8, 2, 16));
	return {
		...dasar,
		jenis: "animasi-lanjut",
		langkah: "lanjut",
		frameAkhir: dasar.frame,
		aksi: "spesifikasi",
	};
}

export function palet(teks) {
	const isi = teksAman(teks, 200);
	const dasar = spesifikasiStikerTeks(isi || "rynn");
	let hash = 0;
	for (const karakter of isi) hash = (hash * 31 + karakter.codePointAt(0)) >>> 0;
	const unik = [dasar.warna, ...PALET].filter((warna, indeks, daftar) => daftar.indexOf(warna) === indeks).slice(0, 6);
	const awal = hash % unik.length;
	const warna = unik.slice(awal).concat(unik.slice(0, awal));
	return {
		utama: dasar.warna,
		latar: "#F7F5FF",
		aksen: warna[0],
		teks: "#1B1530",
		warna,
		jumlah: warna.length,
		format: dasar.format,
	};
}

export function ujiKonversi(data) {
	const isi = rawTeks(data).toLowerCase();
	if (!isi) return null;
	const kandidat = ["mp3", "opus", "webp", "gif", "png", "mp4", "ogg", "wav"];
	const terdeteksi = kandidat.filter((format) => isi.includes(format));
	const formatAsal = terdeteksi[0] || "mp3";
	const formatTujuan = terdeteksi[1] || "webp";
	return {
		jenis: "uji-konversi",
		formatAsal,
		formatTujuan,
		terdeteksi,
		langkah: [`validasi:${formatAsal}`, `konversi:${formatTujuan}`, "ringkasan"],
		ciri: ciriTeks(isi),
		aksi: "spesifikasi",
	};
}

export function simpan(u, jenis, hasil) {
	if (!u || typeof u !== "object" || Array.isArray(u)) return null;
	if (!Array.isArray(u.mediaV28)) u.mediaV28 = [];
	const entri = { id: `M${Date.now().toString(36).slice(-5).toUpperCase()}`, jenis: String(jenis || "media").slice(0, 30), hasil: String(hasil ?? "").slice(0, 300), at: Date.now() };
	u.mediaV28.push(entri);
	u.mediaV28 = u.mediaV28.slice(-10);
	return entri;
}

export function riwayat(u) {
	if (!objekValid(u) || !Array.isArray(u.mediaV28)) return [];
	return u.mediaV28
		.slice(-BATAS_RIWAYAT)
		.filter(objekValid)
		.map((entri) => ({
			id: teksAman(entri.id, 40),
			jenis: teksAman(entri.jenis, 40),
			format: teksAman(entri.format, 20),
			ringkasan: teksAman(entri.ringkasan ?? entri.keterangan, 200),
			at: Number.isSafeInteger(Number(entri.at)) ? Number(entri.at) : 0,
		}));
}
