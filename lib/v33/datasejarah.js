// Katalog sejarah v33. Hanya membaca entri dari modul data yang sudah ada.
// Modul murni: tidak menulis berkas, tidak menambah entri baru, tanpa efek saat impor.
// Sumber: data-v23, data-hari-bersejarah, data-dunia, dan data-state.

import * as state from "./../data-state.js";
import { ambilDataset } from "./../data-v23/indeks.js";
import { HARI_BERSEJARAH, cariHari } from "./../data-hari-bersejarah.js";
import { NEGARA } from "./../data-dunia.js";

const BATAS = 10;

const KELAS = {
	sejarah: "sejarah",
	tokoh: "tokoh",
	"hari bersejarah": "hari bersejarah",
	hari: "hari bersejarah",
	negara: "negara",
	olahraga: "olahraga",
};

const norm = (nilai) => String(nilai ?? "")
	.replace(/[\u2013\u2014]/g, "-")
	.toLowerCase()
	.replace(/[^a-z0-9 ]/g, " ")
	.replace(/\s+/g, " ")
	.trim();

function ringkas(nilai, panjang = 160) {
	return String(nilai ?? "")
		.replace(/[\r\n\t]+/g, " ")
		.replace(/\s+/g, " ")
		.trim()
		.slice(0, panjang);
}

function judul(kunci) {
	return String(kunci ?? "").replace(/\b\w/g, (huruf) => huruf.toUpperCase());
}

function infoNegara(nilai) {
	const bagian = [];
	if (nilai.ibukota) bagian.push(`Ibukota: ${nilai.ibukota}`);
	if (nilai.matauang) bagian.push(`Mata uang: ${nilai.matauang}`);
	if (nilai.benua) bagian.push(`Benua: ${nilai.benua}`);
	if (nilai.penduduk && nilai.penduduk !== "-") bagian.push(`Penduduk: ${nilai.penduduk}`);
	return bagian.join(". ");
}

function tambah(hasil, unik, kelas, nama, info, sumber) {
	const namaBersih = ringkas(nama, 100);
	if (!namaBersih) return;
	const kunci = `${kelas}|${norm(namaBersih)}`;
	if (unik.has(kunci)) return;
	unik.add(kunci);
	hasil.push({ kelas, nama: namaBersih, info: ringkas(info) || namaBersih, sumber });
}

function pasanganV23(namaDataset) {
	const data = ambilDataset(namaDataset)?.data || [];
	return Array.from(data).filter((item) => Array.isArray(item) && item.length >= 2);
}

function katalogSejarah() {
	const hasil = [];
	const unik = new Set();
	for (const [tanggal, peristiwa] of pasanganV23("Sejarah")) {
		tambah(hasil, unik, "sejarah", tanggal, peristiwa, "data-v23");
	}
	const sejarahState = Array.isArray(state.SEJARAH) ? state.SEJARAH : [];
	for (const entri of sejarahState) {
		tambah(hasil, unik, "sejarah", entri.tanggal, entri.info, "data-state");
	}
	for (const [nama, peran] of pasanganV23("Tokoh")) {
		tambah(hasil, unik, "tokoh", nama, peran, "data-v23");
	}
	const tokohState = Array.isArray(state.TOKOH) ? state.TOKOH : [];
	for (const entri of tokohState) {
		tambah(hasil, unik, "tokoh", entri.nama, entri.peran, "data-state");
	}
	for (const [tanggal, peringatan] of pasanganV23("Hari bersejarah")) {
		tambah(hasil, unik, "hari bersejarah", tanggal, peringatan, "data-v23");
	}
	for (const entri of HARI_BERSEJARAH) {
		tambah(hasil, unik, "hari bersejarah", entri.tanggal, entri.info, "data-hari-bersejarah");
	}
	const hariState = Array.isArray(state.HARI_BERSEJARAH) ? state.HARI_BERSEJARAH : [];
	for (const entri of hariState) {
		tambah(hasil, unik, "hari bersejarah", entri.tanggal, entri.info, "data-state");
	}
	const olahragaV23 = ambilDataset("Olahraga")?.data || [];
	for (const nama of Array.from(olahragaV23)) {
		tambah(hasil, unik, "olahraga", nama, nama, "data-v23");
	}
	const olahragaState = Array.isArray(state.OLAHRAGA) ? state.OLAHRAGA : [];
	for (const nama of olahragaState) {
		tambah(hasil, unik, "olahraga", nama, nama, "data-state");
	}
	for (const [kunci, nilai] of Object.entries(NEGARA)) {
		tambah(hasil, unik, "negara", judul(kunci), infoNegara(nilai), "data-dunia");
	}
	const negaraState = state.NEGARA && typeof state.NEGARA === "object" ? state.NEGARA : {};
	for (const [kunci, nilai] of Object.entries(negaraState)) {
		tambah(hasil, unik, "negara", judul(kunci), infoNegara(nilai), "data-state");
	}
	return hasil;
}

function tampil(entri) {
	return {
		kelas: entri.kelas,
		nama: entri.nama,
		info: entri.info,
		sumber: entri.sumber,
	};
}

// Hanya menerima entri yang sudah terverifikasi di sumber. Argumen info tidak dipakai untuk mengarang isi.
export function datasejarahTambah(kelas, nama, info) {
	void info;
	const kelasKunci = KELAS[norm(kelas)] || null;
	const namaKunci = norm(nama);
	if (!kelasKunci || !namaKunci) return null;
	const entri = katalogSejarah().find((item) => item.kelas === kelasKunci && norm(item.nama) === namaKunci);
	return entri ? tampil(entri) : null;
}

export function datasejarahCari(kata) {
	const kunci = norm(kata);
	if (!kunci) return [];
	const bagian = kunci.split(" ");
	return katalogSejarah()
		.map((entri) => {
			const nama = norm(entri.nama);
			const gabungan = `${nama} ${norm(entri.info)}`;
			if (!bagian.every((item) => gabungan.includes(item))) return null;
			let skor = 1;
			if (nama === kunci) skor = 3;
			else if (nama.startsWith(kunci)) skor = 2;
			return { entri, skor };
		})
		.filter(Boolean)
		.sort((a, b) => b.skor - a.skor)
		.slice(0, BATAS)
		.map(({ entri }) => tampil(entri));
}

function tahunDari(entri) {
	return `${entri.nama} ${entri.info}`.match(/\b\d{4}\b/g) || [];
}

export function datasejarahTahun(tahun) {
	const kunci = String(tahun ?? "").trim();
	if (!/^\d{4}$/.test(kunci)) return [];
	return katalogSejarah()
		.filter((entri) => tahunDari(entri).includes(kunci))
		.slice(0, BATAS)
		.map(tampil);
}

export function datasejarahTanggal(tanggal) {
	const langsung = cariHari(tanggal);
	const kunci = norm(langsung ? langsung.tanggal : String(tanggal ?? "").replace(/\b\d{4}\b/g, " "));
	if (!kunci) return [];
	return katalogSejarah()
		.filter((entri) => {
			const nama = norm(entri.nama);
			return nama === kunci || (entri.kelas === "sejarah" && nama.startsWith(`${kunci} `));
		})
		.slice(0, BATAS)
		.map(tampil);
}

export function datasejarahValidasi() {
	const data = katalogSejarah();
	const duplikat = datasejarahDuplikat().reduce((jumlah, baris) => jumlah + Math.max(0, baris.jumlah - 1), 0);
	const kosong = data.filter((entri) => !entri.nama || !entri.info).length;
	return { total: data.length, duplikat, kosong };
}

export function datasejarahStatistik() {
	const hitung = new Map();
	for (const entri of katalogSejarah()) hitung.set(entri.kelas, (hitung.get(entri.kelas) || 0) + 1);
	const kelas = [...hitung.entries()]
		.map(([nama, jumlah]) => ({ nama, jumlah }))
		.sort((a, b) => b.jumlah - a.jumlah || a.nama.localeCompare(b.nama));
	return { total: kelas.reduce((jumlah, baris) => jumlah + baris.jumlah, 0), kelas };
}

export function datasejarahDuplikat() {
	const hitung = new Map();
	for (const entri of katalogSejarah()) {
		const kunci = `${entri.kelas}|${norm(entri.nama)}`;
		if (!kunci) continue;
		hitung.set(kunci, (hitung.get(kunci) || 0) + 1);
	}
	return [...hitung.entries()]
		.filter(([, jumlah]) => jumlah > 1)
		.slice(0, BATAS)
		.map(([kunci, jumlah]) => {
			const [kelas, ...bagian] = kunci.split("|");
			return { kelas, nama: bagian.join("|"), jumlah };
		});
}

export function datasejarahEkspor() {
	const data = katalogSejarah();
	return JSON.stringify({
		versi: 33,
		total: data.length,
		kelas: datasejarahStatistik().kelas,
		contoh: data.slice(0, BATAS).map(tampil),
		catatan: "Hanya ringkasan dan sepuluh contoh yang dikirim agar muatan pesan tetap aman.",
	});
}
