// Katalog data v30. Hanya membaca entri dari modul data yang sudah ada.
// Modul ini tidak menambah entri, tidak menulis state, dan tidak memakai timer.

import * as v5 from "../data-v5.js";
import * as v6 from "../data-v6.js";
import * as v62 from "../data-v62.js";
import * as v63 from "../data-v63.js";
import * as v63b from "../data-v63b.js";
import * as v6b from "../data-v6b.js";
import * as v7 from "../data-v7.js";
import * as tambahan from "../data-tambahan.js";
import * as ekspansi from "../data-ekspansi.js";
import * as dataFinal from "../data-final.js";

const BATAS_CARI = 10;
const BATAS_DUPLIKAT = 20;

const SUMBER = [
	{ kunci: "data-v5", modul: v5, field: "SEJARAH" },
	{ kunci: "data-v5", modul: v5, field: "TOKOH" },
	{ kunci: "data-v5", modul: v5, field: "OLAHRAGA" },
	{ kunci: "data-v5", modul: v5, field: "SINGKATAN" },
	{ kunci: "data-v5", modul: v5, field: "SINONIM" },
	{ kunci: "data-v5", modul: v5, field: "ANTONIM" },
	{ kunci: "data-v6", modul: v6, field: "PANTUN_V6" },
	{ kunci: "data-v6", modul: v6, field: "PUISI_V6" },
	{ kunci: "data-v6", modul: v6, field: "HANGMAN_V6" },
	{ kunci: "data-v6", modul: v6, field: "FAKTA_HITUNG" },
	{ kunci: "data-v6", modul: v6, field: "SOAL_V6" },
	{ kunci: "data-v6", modul: v6, field: "PERIBAHASA_V6" },
	{ kunci: "data-v62", modul: v62, field: "FAKTA_MASIF" },
	{ kunci: "data-v62", modul: v62, field: "PANTUN_MASIF" },
	{ kunci: "data-v62", modul: v62, field: "PUISI_MASIF" },
	{ kunci: "data-v62", modul: v62, field: "HANGMAN_MASIF" },
	{ kunci: "data-v62", modul: v62, field: "SOAL_MASIF" },
	{ kunci: "data-v63", modul: v63, field: "PUISI_MASIF2" },
	{ kunci: "data-v63", modul: v63, field: "HANGMAN_MASIF2" },
	{ kunci: "data-v63", modul: v63, field: "FAKTA_MASIF2" },
	{ kunci: "data-v63", modul: v63, field: "SOAL_MASIF2" },
	{ kunci: "data-v63", modul: v63, field: "NEGARA_MASIF2" },
	{ kunci: "data-v63", modul: v63, field: "PLANET_MASIF2" },
	{ kunci: "data-v63b", modul: v63b, field: "PUISI_EXTRA" },
	{ kunci: "data-v63b", modul: v63b, field: "SOAL_EXTRA" },
	{ kunci: "data-v63b", modul: v63b, field: "NEGARA_EXTRA" },
	{ kunci: "data-v63b", modul: v63b, field: "PLANET_EXTRA" },
	{ kunci: "data-v6b", modul: v6b, field: "FAKTA_V6B" },
	{ kunci: "data-v6b", modul: v6b, field: "PANTUN_V6B" },
	{ kunci: "data-v6b", modul: v6b, field: "PUISI_V6B" },
	{ kunci: "data-v6b", modul: v6b, field: "HANGMAN_V6B" },
	{ kunci: "data-v6b", modul: v6b, field: "SOAL_V6B" },
	{ kunci: "data-v7", modul: v7, field: "PUISI_V7" },
	{ kunci: "data-v7", modul: v7, field: "HANGMAN_V7" },
	{ kunci: "data-v7", modul: v7, field: "NEGARA_V7" },
	{ kunci: "data-v7", modul: v7, field: "PLANET_V7" },
	{ kunci: "data-tambahan", modul: tambahan, field: "FAKTA_BARU" },
	{ kunci: "data-tambahan", modul: tambahan, field: "HANGMAN_BARU" },
	{ kunci: "data-tambahan", modul: tambahan, field: "PANTUN_BARU" },
	{ kunci: "data-tambahan", modul: tambahan, field: "PUISI_BARU" },
	{ kunci: "data-tambahan", modul: tambahan, field: "RESEP_BARU" },
	{ kunci: "data-tambahan", modul: tambahan, field: "PERIBAHASA_BARU" },
	{ kunci: "data-tambahan", modul: tambahan, field: "SOAL_BARU" },
	{ kunci: "data-ekspansi", modul: ekspansi, field: "FAKTA_EKSPANSI" },
	{ kunci: "data-ekspansi", modul: ekspansi, field: "PERIBAHASA_EKSPANSI" },
	{ kunci: "data-ekspansi", modul: ekspansi, field: "HANGMAN_EKSPANSI" },
	{ kunci: "data-ekspansi", modul: ekspansi, field: "PANTUN_EKSPANSI" },
	{ kunci: "data-ekspansi", modul: ekspansi, field: "PUISI_EKSPANSI" },
	{ kunci: "data-ekspansi", modul: ekspansi, field: "RESEP_EKSPANSI" },
	{ kunci: "data-ekspansi", modul: ekspansi, field: "KULINER_EKSPANSI" },
	{ kunci: "data-ekspansi", modul: ekspansi, field: "WISATA_EKSPANSI" },
	{ kunci: "data-ekspansi", modul: ekspansi, field: "SOAL_EKSPANSI" },
	{ kunci: "data-final", modul: dataFinal, field: "FAKTA_FINAL" },
	{ kunci: "data-final", modul: dataFinal, field: "PANTUN_FINAL" },
	{ kunci: "data-final", modul: dataFinal, field: "PUISI_FINAL" },
	{ kunci: "data-final", modul: dataFinal, field: "HANGMAN_FINAL" },
	{ kunci: "data-final", modul: dataFinal, field: "SOAL_FINAL" },
	{ kunci: "data-final", modul: dataFinal, field: "PERIBAHASA_FINAL" },
	{ kunci: "data-final", modul: dataFinal, field: "RESEP_FINAL" },
	{ kunci: "data-final", modul: dataFinal, field: "KULINER_FINAL" },
	{ kunci: "data-final", modul: dataFinal, field: "WISATA_FINAL" },
	{ kunci: "data-final", modul: dataFinal, field: "FAUNA_FINAL" },
	{ kunci: "data-final", modul: dataFinal, field: "FLORA_FINAL" },
];

let katalog = null;

const norm = (nilai) => String(nilai ?? "").toLowerCase()
	.replace(/[^a-z0-9 ]/g, " ")
	.replace(/\s+/g, " ")
	.trim();

function potong(teks, panjang) {
	return String(teks ?? "").slice(0, panjang);
}

function teksDari(nilai) {
	if (typeof nilai === "string") return nilai;
	if (Array.isArray(nilai)) return nilai.map(teksDari).join(" ");
	if (nilai && typeof nilai === "object") return Object.values(nilai).map(teksDari).join(" ");
	return "";
}

function itemDari(nilai) {
	if (Array.isArray(nilai)) {
		return nilai
			.filter((data) => data !== undefined && data !== null)
			.map((data, indeks) => ({ data, kunci: String(indeks + 1), utama: "" }));
	}
	if (nilai && typeof nilai === "object") {
		const hasil = [];
		for (const [kunci, isi] of Object.entries(nilai)) {
			if (Array.isArray(isi)) {
				isi.forEach((data, indeks) => hasil.push({ data, kunci: `${kunci}-${indeks + 1}`, utama: "" }));
			} else {
				hasil.push({ data: isi, kunci, utama: kunci });
			}
		}
		return hasil;
	}
	return [];
}

function namaDari(item) {
	if (item.utama) return potong(item.utama, 80);
	if (typeof item.data === "string") return item.data.split("\n")[0].slice(0, 80);
	if (Array.isArray(item.data)) return potong(item.data[0] ?? "", 80);
	if (item.data && typeof item.data === "object") {
		for (const kunci of ["nama", "pepatah", "tanggal", "q", "pertanyaan"]) {
			const nilai = item.data[kunci];
			if (typeof nilai === "string" || typeof nilai === "number") return potong(nilai, 80);
		}
	}
	return potong(item.kunci, 80);
}

function bangunKatalog() {
	const hasil = [];
	for (const sumber of SUMBER) {
		const nilai = sumber.modul[sumber.field];
		if (nilai === undefined) continue;
		for (const item of itemDari(nilai)) {
			const nama = namaDari(item);
			const isi = teksDari(item.data);
			if (!nama && !isi) continue;
			hasil.push({
				id: `${sumber.kunci}:${sumber.field}:${item.kunci}`,
				sumber: sumber.kunci,
				jenis: sumber.field,
				nama,
				ringkas: potong(isi || nama, 160),
				data: item.data,
			});
		}
	}
	return hasil;
}

function ambilKatalog() {
	if (!katalog) katalog = bangunKatalog();
	return katalog;
}

function tampil(entri) {
	return {
		id: entri.id,
		sumber: entri.sumber,
		jenis: entri.jenis,
		nama: entri.nama,
		ringkas: entri.ringkas,
	};
}

export function dataSumber() {
	const katalogData = ambilKatalog();
	const hitung = new Map();
	for (const entri of katalogData) hitung.set(entri.sumber, (hitung.get(entri.sumber) || 0) + 1);
	return [...hitung.entries()].map(([sumber, jumlah]) => ({ sumber, jumlah }));
}

function semuaKata(bagian, gabungan) {
	return bagian.every((item) => gabungan.includes(item));
}

export function dataCari(kata) {
	const kunci = norm(kata);
	if (!kunci) return [];
	const bagian = kunci.split(" ");
	return ambilKatalog()
		.map((entri) => {
			const nama = norm(entri.nama);
			const gabungan = `${nama} ${norm(entri.ringkas)}`;
			if (!semuaKata(bagian, gabungan)) return null;
			let skor = 1;
			if (nama === kunci) skor = 3;
			else if (nama.startsWith(kunci)) skor = 2;
			return { entri, skor };
		})
		.filter(Boolean)
		.sort((a, b) => b.skor - a.skor)
		.slice(0, BATAS_CARI)
		.map(({ entri }) => tampil(entri));
}

export function dataDetail(nama) {
	const kunci = norm(nama);
	if (!kunci) return null;
	const katalogData = ambilKatalog();
	const sama = katalogData.find((entri) => norm(entri.nama) === kunci);
	const mirip = sama || katalogData.find((entri) => norm(entri.nama).includes(kunci));
	const entri = mirip || katalogData.find((entri) => norm(entri.ringkas).includes(kunci));
	if (!entri) return null;
	return { ...tampil(entri), data: entri.data };
}

export function dataAcak() {
	const katalogData = ambilKatalog();
	if (!katalogData.length) return null;
	const indeks = Math.floor(Math.random() * katalogData.length);
	return tampil(katalogData[indeks]);
}

export function dataStatistik() {
	const katalogData = ambilKatalog();
	const hitung = new Map();
	for (const entri of katalogData) hitung.set(entri.sumber, (hitung.get(entri.sumber) || 0) + 1);
	const sumber = [...hitung.entries()]
		.map(([nama, jumlah]) => ({ nama, jumlah }))
		.sort((a, b) => b.jumlah - a.jumlah);
	return { total: katalogData.length, sumber };
}

export function dataDuplikat() {
	const hitung = new Map();
	for (const entri of ambilKatalog()) {
		const kunci = norm(entri.nama);
		if (!kunci) continue;
		hitung.set(kunci, (hitung.get(kunci) || 0) + 1);
	}
	return [...hitung.entries()]
		.filter(([, jumlah]) => jumlah > 1)
		.slice(0, BATAS_DUPLIKAT)
		.map(([nama, jumlah]) => ({ nama, jumlah }));
}

export function dataValidasi() {
	const katalogData = ambilKatalog();
	const duplikat = dataDuplikat().reduce((jumlah, baris) => jumlah + Math.max(0, baris.jumlah - 1), 0);
	const kosong = katalogData.filter((entri) => !entri.nama || !entri.ringkas).length;
	return { total: katalogData.length, duplikat, kosong };
}

export function dataEkspor() {
	const katalogData = ambilKatalog();
	return JSON.stringify({
		versi: 30,
		total: katalogData.length,
		sumber: dataSumber(),
		contoh: katalogData.slice(0, 10).map(tampil),
		catatan: "Hanya ringkasan dan sepuluh contoh yang dikirim agar muatan pesan tetap aman.",
	});
}
