// Katalog budaya v33. Hanya membaca entri dari modul data yang sudah ada.
// Modul murni: tidak menulis berkas, tidak mengubah data sumber, tanpa efek saat impor.
// Entri kuliner dari data-ekspansi dan data-final sudah tergabung di data-indonesia.
// Entri fauna dan flora dari data-final sudah tergabung di data-fauna-flora.

import * as state from "./../data-state.js";
import { ambilDataset } from "./../data-v23/indeks.js";
import { SUKU, KULINER, LAGU_DAERAH } from "./../data-indonesia.js";
import { FAUNA, FLORA } from "./../data-fauna-flora.js";
import { BAHASA } from "./../data-bahasa-daerah.js";

const BATAS = 10;

const KELAS = {
	budaya: "budaya",
	suku: "budaya",
	bahasa: "bahasa daerah",
	"bahasa daerah": "bahasa daerah",
	lagu: "lagu daerah",
	"lagu daerah": "lagu daerah",
	kuliner: "kuliner",
	fauna: "fauna",
	hewan: "fauna",
	flora: "flora",
	tumbuhan: "flora",
};

const norm = (nilai) => String(nilai ?? "")
	.replace(/[\u2013\u2014]/g, "-")
	.toLowerCase()
	.replace(/[^a-z0-9 ]/g, " ")
	.replace(/\s+/g, " ")
	.trim();

function ringkas(nilai, panjang = 160) {
	let teks = "";
	if (typeof nilai === "string") teks = nilai;
	else if (Array.isArray(nilai)) teks = nilai.map((bagian) => ringkas(bagian, panjang)).join(" ");
	else if (nilai && typeof nilai === "object") teks = Object.values(nilai).map((bagian) => ringkas(bagian, panjang)).join(" ");
	teks = String(teks)
		.replace(/[\r\n\t]+/g, " ")
		.replace(/\*/g, "")
		.replace(/\s+/g, " ")
		.trim();
	return teks.slice(0, panjang);
}

function namaDari(nilai, kunci) {
	if (typeof nilai === "string") return ringkas(nilai.split("\n")[0], 80);
	if (Array.isArray(nilai)) return ringkas(nilai[0] ?? "", 80);
	if (nilai && typeof nilai === "object" && typeof nilai.nama === "string") return ringkas(nilai.nama, 80);
	return ringkas(kunci, 80);
}

function infoDari(nilai, nama) {
	if (typeof nilai === "string") {
		const sisa = nilai.split("\n").filter(Boolean).slice(1).join(" ");
		return ringkas(sisa || nilai) || nama;
	}
	if (Array.isArray(nilai)) return ringkas(nilai.slice(1)) || nama;
	if (nilai && typeof nilai === "object") {
		const bagian = [];
		if (nilai.asal || nilai.daerah || nilai.provinsi) bagian.push(String(nilai.asal || nilai.daerah || nilai.provinsi));
		if (nilai.info || nilai.catatan || nilai.peran) bagian.push(String(nilai.info || nilai.catatan || nilai.peran));
		if (Array.isArray(nilai.contoh)) bagian.push(nilai.contoh.slice(0, 2).join(", "));
		return ringkas(bagian.join(". ")) || nama;
	}
	return nama;
}

function tambah(hasil, unik, kelas, nilai, kunci, sumber) {
	const nama = namaDari(nilai, kunci);
	if (!nama) return;
	const kunciUnik = `${kelas}|${norm(nama)}`;
	if (unik.has(kunciUnik)) return;
	unik.add(kunciUnik);
	hasil.push({ kelas, nama, info: infoDari(nilai, nama), sumber });
}

function katalogBudaya() {
	const hasil = [];
	const unik = new Set();
	const dariV23 = (kelas, namaDataset) => {
		const data = ambilDataset(namaDataset)?.data || [];
		for (const [indeks, nilai] of Array.from(data).entries()) {
			tambah(hasil, unik, kelas, nilai, String(indeks + 1), "data-v23");
		}
	};
	dariV23("budaya", "Budaya");
	dariV23("bahasa daerah", "Bahasa daerah");
	dariV23("lagu daerah", "Lagu daerah");
	dariV23("kuliner", "Kuliner");
	for (const [kunci, nilai] of Object.entries(SUKU)) {
		tambah(hasil, unik, "budaya", nilai, kunci, "data-indonesia");
	}
	for (const nilai of LAGU_DAERAH) {
		tambah(hasil, unik, "lagu daerah", nilai, nilai.nama, "data-indonesia");
	}
	for (const [kunci, nilai] of Object.entries(KULINER)) {
		tambah(hasil, unik, "kuliner", nilai, kunci, "data-indonesia");
	}
	for (const nilai of BAHASA) {
		tambah(hasil, unik, "bahasa daerah", nilai, nilai.nama, "data-bahasa-daerah");
	}
	for (const nilai of FAUNA) {
		tambah(hasil, unik, "fauna", nilai, nilai.nama, "data-fauna-flora");
	}
	for (const nilai of FLORA) {
		tambah(hasil, unik, "flora", nilai, nilai.nama, "data-fauna-flora");
	}
	const tambahan = Array.isArray(state.BUDAYA) ? state.BUDAYA : [];
	for (const nilai of tambahan) {
		tambah(hasil, unik, "budaya", nilai, nilai[0], "data-state");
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

// Hanya menerima entri yang sudah ada di sumber. Argumen info tidak dipakai untuk mengarang isi.
export function databudayaTambah(kelas, nama, info) {
	void info;
	const kelasKunci = KELAS[norm(kelas)] || null;
	const namaKunci = norm(nama);
	if (!kelasKunci || !namaKunci) return null;
	const entri = katalogBudaya().find((item) => item.kelas === kelasKunci && norm(item.nama) === namaKunci);
	return entri ? tampil(entri) : null;
}

export function databudayaCari(kata) {
	const kunci = norm(kata);
	if (!kunci) return [];
	const bagian = kunci.split(" ");
	return katalogBudaya()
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

export function databudayaDetail(nama) {
	const kunci = norm(nama);
	if (!kunci) return null;
	const data = katalogBudaya();
	const sama = data.find((entri) => norm(entri.nama) === kunci);
	const mirip = sama || data.find((entri) => norm(entri.nama).includes(kunci));
	const entri = mirip || data.find((item) => norm(item.info).includes(kunci));
	return entri ? tampil(entri) : null;
}

export function databudayaAcak() {
	const data = katalogBudaya();
	if (!data.length) return null;
	return tampil(data[Math.floor(Math.random() * data.length)]);
}

export function databudayaValidasi() {
	const data = katalogBudaya();
	const duplikat = databudayaDuplikat().reduce((jumlah, baris) => jumlah + Math.max(0, baris.jumlah - 1), 0);
	const kosong = data.filter((entri) => !entri.nama || !entri.info).length;
	return { total: data.length, duplikat, kosong };
}

export function databudayaStatistik() {
	const hitung = new Map();
	for (const entri of katalogBudaya()) hitung.set(entri.kelas, (hitung.get(entri.kelas) || 0) + 1);
	const kelas = [...hitung.entries()]
		.map(([nama, jumlah]) => ({ nama, jumlah }))
		.sort((a, b) => b.jumlah - a.jumlah || a.nama.localeCompare(b.nama));
	return { total: kelas.reduce((jumlah, baris) => jumlah + baris.jumlah, 0), kelas };
}

export function databudayaDuplikat() {
	const hitung = new Map();
	for (const entri of katalogBudaya()) {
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

export function databudayaEkspor() {
	const data = katalogBudaya();
	return JSON.stringify({
		versi: 33,
		total: data.length,
		kelas: databudayaStatistik().kelas,
		contoh: data.slice(0, BATAS).map(tampil),
		catatan: "Hanya ringkasan dan sepuluh contoh yang dikirim agar muatan pesan tetap aman.",
	});
}
