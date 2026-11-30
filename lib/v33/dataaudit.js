// Audit data v33. Membaca semua modul data v23 dan binding data di data-state.
// Modul murni: tidak menulis berkas, tidak mengubah data, tanpa efek saat impor.
// Laporan dibuat saat fungsi dipanggil agar binding live di data-state terbaca setelah siapkanData.

import * as indeks from "./../data-v23/indeks.js";
import * as kata from "./../data-v23/kata.js";
import * as kreatif from "./../data-v23/kreatif.js";
import * as fakta from "./../data-v23/fakta.js";
import * as state from "./../data-state.js";

const BATAS = 10;

const DATA_V23 = [
	{ sumber: "data-v23/kata", field: "SINONIM", modul: kata, kelas: "turunan" },
	{ sumber: "data-v23/kata", field: "ANTONIM", modul: kata, kelas: "turunan" },
	{ sumber: "data-v23/kata", field: "SINGKATAN", modul: kata, kelas: "turunan" },
	{ sumber: "data-v23/kreatif", field: "TEMPLAT_SURAT", modul: kreatif, kelas: "kreatif" },
	{ sumber: "data-v23/kreatif", field: "RESEP", modul: kreatif, kelas: "kreatif" },
	{ sumber: "data-v23/kreatif", field: "PANTUN", modul: kreatif, kelas: "kreatif" },
	{ sumber: "data-v23/kreatif", field: "PUISI", modul: kreatif, kelas: "kreatif" },
	{ sumber: "data-v23/fakta", field: "NAMA_BAYI", modul: fakta, kelas: "fakta" },
	{ sumber: "data-v23/fakta", field: "TOKOH", modul: fakta, kelas: "fakta" },
	{ sumber: "data-v23/fakta", field: "SEJARAH", modul: fakta, kelas: "fakta" },
	{ sumber: "data-v23/fakta", field: "HARI_BERSEJARAH", modul: fakta, kelas: "fakta" },
	{ sumber: "data-v23/fakta", field: "OLAHRAGA", modul: fakta, kelas: "fakta" },
	{ sumber: "data-v23/fakta", field: "GUNUNG", modul: fakta, kelas: "fakta" },
	{ sumber: "data-v23/fakta", field: "DANAU", modul: fakta, kelas: "fakta" },
	{ sumber: "data-v23/fakta", field: "PULAU", modul: fakta, kelas: "fakta" },
	{ sumber: "data-v23/fakta", field: "SUNGAI", modul: fakta, kelas: "fakta" },
	{ sumber: "data-v23/fakta", field: "BUDAYA", modul: fakta, kelas: "fakta" },
	{ sumber: "data-v23/fakta", field: "BAHASA_DAERAH", modul: fakta, kelas: "fakta" },
	{ sumber: "data-v23/fakta", field: "LAGU_DAERAH", modul: fakta, kelas: "fakta" },
	{ sumber: "data-v23/fakta", field: "KULINER", modul: fakta, kelas: "fakta" },
	{ sumber: "data-peribahasa", field: "PERIBAHASA", modul: null, kelas: "fakta" },
];

const FIELD_STATE = [
	"FAKTA", "PUISI", "PANTUN", "SOAL", "PERIBAHASA", "NAMA_BAYI_COWO", "NAMA_BAYI_CEWE",
	"SUKU", "KULINER", "RESEP", "LAGU_DAERAH", "WISATA", "WAYANG", "PROVINSI", "NEGARA",
	"UNSUR", "PLANET", "HANGMAN_KATA", "MBTI_PERTANYAAN", "MBTI_TIPES", "BAHASA", "DANAU",
	"GUNUNG", "PULAU", "SUNGAI", "HARI_BERSEJARAH", "KOTA_WAKTU", "SURAT", "FAUNA", "FLORA",
	"API_COMMANDS", "SEJARAH", "TOKOH", "OLAHRAGA", "SINGKATAN", "SINONIM", "ANTONIM",
	"MATAUANG", "NEGARA_TAMBAHAN", "SUKU_TAMBAHAN", "BAHASA_TAMBAHAN", "PLANET_TAMBAHAN",
	"DANAU_TAMBAHAN", "GUNUNG_TAMBAHAN", "PULAU_TAMBAHAN", "SUNGAI_TAMBAHAN", "BUDAYA",
];

const norm = (nilai) => String(nilai ?? "")
	.replace(/[\u2013\u2014]/g, "-")
	.toLowerCase()
	.replace(/[^a-z0-9 ]/g, " ")
	.replace(/\s+/g, " ")
	.trim();

const potong = (teks, panjang) => String(teks ?? "").slice(0, panjang);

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
	if (typeof item.data === "string") return potong(item.data.split("\n")[0], 80);
	if (Array.isArray(item.data)) return potong(item.data[0] ?? "", 80);
	if (item.data && typeof item.data === "object") {
		for (const kunci of ["nama", "pepatah", "tanggal", "q", "pertanyaan", "judul"]) {
			const nilai = item.data[kunci];
			if (typeof nilai === "string" || typeof nilai === "number") return potong(nilai, 80);
		}
	}
	return potong(item.kunci, 80);
}

function kelasDari(field) {
	const nama = String(field ?? "").toUpperCase();
	if (/SINONIM|ANTONIM|SINGKATAN|KATA|HANGMAN/.test(nama)) return "kata";
	if (/PUISI|PANTUN|RESEP|SURAT|WAYANG|SOAL|MBTI/.test(nama)) return "kreatif";
	if (/SUKU|BUDAYA|BAHASA|LAGU|KULINER|FAUNA|FLORA/.test(nama)) return "budaya";
	if (/DANAU|GUNUNG|PULAU|SUNGAI|PROVINSI|NEGARA|PLANET|UNSUR|KOTA|WAKTU|MATAUANG/.test(nama)) return "dunia";
	if (/SEJARAH|TOKOH|HARI/.test(nama)) return "sejarah";
	return "fakta";
}

function bangunKatalog() {
	const hasil = [];
	for (const sumber of DATA_V23) {
		const nilai = sumber.modul ? sumber.modul[sumber.field] : (indeks.ambilDataset(sumber.field)?.data || []);
		if (nilai === undefined) continue;
		for (const item of itemDari(nilai)) {
			const nama = namaDari(item);
			const isi = teksDari(item.data);
			if (!nama && !isi) continue;
			hasil.push({
				id: `${sumber.sumber}:${sumber.field}:${item.kunci}`,
				sumber: sumber.sumber,
				jenis: sumber.field,
				kelas: sumber.kelas,
				nama,
				ringkas: potong(isi || nama, 160),
			});
		}
	}
	for (const field of FIELD_STATE) {
		const nilai = state[field];
		if (nilai === undefined || nilai === null) continue;
		for (const item of itemDari(nilai)) {
			const nama = namaDari(item);
			const isi = teksDari(item.data);
			if (!nama && !isi) continue;
			hasil.push({
				id: `data-state:${field}:${item.kunci}`,
				sumber: "data-state",
				jenis: field,
				kelas: kelasDari(field),
				nama,
				ringkas: potong(isi || nama, 160),
			});
		}
	}
	return hasil;
}

function tampil(entri) {
	return {
		id: entri.id,
		sumber: entri.sumber,
		jenis: entri.jenis,
		kelas: entri.kelas,
		nama: entri.nama,
		ringkas: entri.ringkas,
	};
}

export function dataAudit() {
	const katalog = bangunKatalog();
	const stateAktif = FIELD_STATE.filter((field) => state[field] !== undefined && state[field] !== null).length;
	return {
		versi: 33,
		total: katalog.length,
		datasetV23: indeks.datasetV23().length,
		entriV23: indeks.totalV23(),
		fieldState: stateAktif,
		sumber: dataSumber(),
		kelas: dataKelas(),
		duplikat: hitungDuplikat(),
		kosong: hitungKosong(),
		catatan: "Laporan ringkas hanya membaca data yang sudah ada dan tidak mengubah sumber.",
	};
}

function hitungDuplikat() {
	const hitung = new Map();
	for (const entri of bangunKatalog()) {
		const kunci = norm(entri.nama);
		if (!kunci) continue;
		hitung.set(kunci, (hitung.get(kunci) || 0) + 1);
	}
	return [...hitung.values()].filter((jumlah) => jumlah > 1).length;
}

function hitungKosong() {
	return bangunKatalog().filter((entri) => !entri.nama || !entri.ringkas).length;
}

export function dataDuplikat() {
	const hitung = new Map();
	for (const entri of bangunKatalog()) {
		const kunci = norm(entri.nama);
		if (!kunci) continue;
		hitung.set(kunci, (hitung.get(kunci) || 0) + 1);
	}
	return [...hitung.entries()]
		.filter(([, jumlah]) => jumlah > 1)
		.slice(0, BATAS)
		.map(([nama, jumlah]) => ({ nama, jumlah }));
}

export function dataKosong() {
	return bangunKatalog()
		.filter((entri) => !entri.nama || !entri.ringkas)
		.slice(0, BATAS)
		.map(tampil);
}

export function dataSumber() {
	const hitung = new Map();
	for (const entri of bangunKatalog()) hitung.set(entri.sumber, (hitung.get(entri.sumber) || 0) + 1);
	return [...hitung.entries()]
		.map(([sumber, jumlah]) => ({ sumber, jumlah }))
		.sort((a, b) => b.jumlah - a.jumlah || a.sumber.localeCompare(b.sumber));
}

export function dataKelas() {
	const hitung = new Map();
	for (const entri of bangunKatalog()) hitung.set(entri.kelas, (hitung.get(entri.kelas) || 0) + 1);
	return [...hitung.entries()]
		.map(([kelas, jumlah]) => ({ kelas, jumlah }))
		.sort((a, b) => b.jumlah - a.jumlah || a.kelas.localeCompare(b.kelas));
}

export function dataStatistik() {
	const katalog = bangunKatalog();
	return {
		total: katalog.length,
		sumber: dataSumber(),
		kelas: dataKelas(),
		datasetV23: indeks.datasetV23().length,
		entriV23: indeks.totalV23(),
	};
}

function ukuran(nilai) {
	if (typeof nilai === "number") return Number.isFinite(nilai) ? nilai : 0;
	if (Array.isArray(nilai)) return nilai.length;
	const teks = String(nilai ?? "").trim();
	if (!teks) return 0;
	const field = FIELD_STATE.find((item) => item.toLowerCase() === teks.toLowerCase());
	if (field && state[field] !== undefined && state[field] !== null) return itemDari(state[field]).length;
	const dataset = indeks.ambilDataset(teks);
	if (dataset) return dataset.jumlah;
	return bangunKatalog().filter((entri) => norm(entri.jenis) === norm(teks) || norm(entri.sumber) === norm(teks)).length;
}

export function dataBanding(a, b) {
	const jumlahA = ukuran(a);
	const jumlahB = ukuran(b);
	const selisih = Math.abs(jumlahA - jumlahB);
	let status = "sama";
	if (jumlahA === 0 && jumlahB === 0) status = "tidak ditemukan";
	else if (selisih > 0) status = jumlahA > jumlahB ? "a lebih banyak" : "b lebih banyak";
	return {
		a: { nama: String(a ?? ""), jumlah: jumlahA },
		b: { nama: String(b ?? ""), jumlah: jumlahB },
		selisih,
		sama: selisih === 0,
		status,
	};
}

export function dataEkspor() {
	const katalog = bangunKatalog();
	return JSON.stringify({
		versi: 33,
		total: katalog.length,
		sumber: dataSumber(),
		kelas: dataKelas(),
		contoh: katalog.slice(0, BATAS).map(tampil),
		catatan: "Hanya ringkasan dan sepuluh contoh yang dikirim agar muatan pesan tetap aman.",
	});
}
