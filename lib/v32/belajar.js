// Belajar v32. Modul murni tanpa efek samping saat import.
// Materi, kartu, dan sertifikat diambil dari modul existing tanpa data baru.
// Angka divalidasi, teks dibersihkan, dan setiap daftar dibatasi dua puluh entri.

import { kartuHarian, kuisAdaptif } from "../v12/belajar.js";
import { sertifikat, materiCari } from "../v15/kursus.js";
import { ambilDataset, datasetV23, cariDataset } from "../data-v23/indeks.js";
import { peribahasaMakna } from "../v29/bahasa.js";
import { kartuStatistik as kartuStatistikV25, kartuUlang } from "../v25/pembelajaran.js";
import { sertifikatLihat } from "../v27/kursus.js";
import { hitungLevel } from "../handler/progres.js";
import { aktivitasTerpadu } from "../v20/integrasi.js";

const BATAS = 20;
const BATAS_TEKS = 120;
const BATAS_JUDUL = 40;
const BATAS_ISI = 300;
const BATAS_ANGKA = 1000000000;

function objek(nilai) {
	return nilai !== null && typeof nilai === "object" && !Array.isArray(nilai);
}

function teks(nilai, batas = BATAS_TEKS) {
	return String(nilai ?? "")
		.replace(/[\u0000-\u001f\u007f]/g, " ")
		.trim()
		.slice(0, batas);
}

function angka(nilai, bawaan = 0, minimum = 0, maximum = BATAS_ANGKA) {
	if (nilai === null || nilai === undefined || typeof nilai === "boolean") return bawaan;
	const n = Number(nilai);
	if (!Number.isFinite(n)) return bawaan;
	return Math.min(maximum, Math.max(minimum, Math.round(n)));
}

function ringkasEntri(entri) {
	if (Array.isArray(entri)) {
		return entri.slice(0, BATAS).map((x) => teks(x, BATAS_ISI)).filter(Boolean).join(" - ");
	}
	if (objek(entri)) {
		return Object.entries(entri)
			.slice(0, BATAS)
			.map(([k, v]) => `${teks(k, BATAS_JUDUL)}: ${teks(typeof v === "object" ? JSON.stringify(v) : v, BATAS_ISI)}`)
			.join(" - ");
	}
	return teks(entri, BATAS_ISI);
}

function daftarSelesai(u) {
	const hasil = [];
	const menambah = (daftar) => {
		if (!Array.isArray(daftar)) return;
		for (const nama of daftar) {
			const t = teks(nama, BATAS_JUDUL);
			if (t && !hasil.includes(t)) hasil.push(t);
		}
	};
	menambah(u.kursusSelesaiV27);
	menambah(u.kursusSelesai);
	return hasil.slice(-BATAS);
}

function kursusAktif(u) {
	const ruang = objek(u.kursusAktifV27) ? u.kursusAktifV27 : (objek(u.kursusAktif) ? u.kursusAktif : null);
	if (!ruang) return null;
	const nama = teks(ruang.nama, BATAS_JUDUL);
	return nama ? { nama, indek: angka(ruang.indek) } : null;
}

function langkahKursus(db, nama) {
	const kunci = nama.toLowerCase();
	const ruang = objek(db?.kursusV27?.[kunci]) ? db.kursusV27[kunci] : (objek(db?.kursus?.[kunci]) ? db.kursus[kunci] : null);
	return Array.isArray(ruang?.langkah) ? ruang.langkah.slice(0, BATAS) : [];
}

function materiDari(db, kata) {
	const hasil = [];
	for (const kunci of ["materi", "materiV27"]) {
		const peta = objek(db?.[kunci]) ? db[kunci] : {};
		const daftar = materiCari({ materi: peta }, kata);
		for (const m of Array.isArray(daftar) ? daftar.slice(0, BATAS) : []) {
			hasil.push({
				sumber: kunci,
				judul: teks(m.judul, BATAS_JUDUL),
				isi: teks(m.isi, BATAS_ISI),
			});
		}
	}
	return hasil.filter((m) => m.judul || m.isi).slice(0, BATAS);
}

/** Jalur belajar pengguna dari kursus aktif, kursus selesai, dan dataset lokal. */
export function belajarJalur(u, db) {
	const sumber = objek(u) ? u : {};
	const aktif = kursusAktif(sumber);
	const langkah = aktif ? langkahKursus(db, aktif.nama) : [];
	const total = langkah.length;
	const indek = aktif ? Math.min(aktif.indek, total) : 0;
	const jalur = datasetV23().slice(0, BATAS).map((d) => ({
		nama: teks(d.nama, BATAS_JUDUL),
		kelas: teks(d.kelas, 20),
		jumlah: angka(d.jumlah),
		sumber: teks(d.sumber, BATAS_TEKS),
	}));
	return {
		aktif: aktif ? {
			nama: aktif.nama,
			indek,
			total,
			langkahSekarang: total ? teks(langkah[indek], BATAS_ISI) : null,
		} : null,
		selesai: daftarSelesai(sumber),
		jalur,
		jumlahJalur: jalur.length,
	};
}

/** Cari materi dari modul existing dan dataset lokal. */
export function belajarMateri(db, kata) {
	const q = teks(kata, BATAS_TEKS);
	if (!q) return [];
	const lokal = materiDari(db, q);
	const dataset = cariDataset(q).slice(0, BATAS).map((x) => ({
		sumber: teks(x.dataset, BATAS_JUDUL),
		judul: teks(Array.isArray(x.entri) ? x.entri[0] : x.entri?.nama, BATAS_JUDUL) || teks(x.dataset, BATAS_JUDUL),
		isi: ringkasEntri(x.entri),
	}));
	return [...lokal, ...dataset].slice(0, BATAS);
}

/** Satu soal adaptif dari dataset lokal beserta materi terkait. */
export function belajarKuis(db, kategori) {
	const kunci = teks(kategori, BATAS_JUDUL).toLowerCase();
	if (!kunci) return null;
	const set = ambilDataset(kunci);
	const daftar = Array.isArray(set?.data) ? set.data.slice(0, BATAS) : [];
	const pilih = kuisAdaptif(daftar, 0);
	return {
		kategori: kunci,
		dataset: set ? teks(set.nama, BATAS_JUDUL) : null,
		sumber: set ? teks(set.sumber, BATAS_TEKS) : null,
		jumlah: daftar.length,
		pilihan: pilih ? ringkasEntri(pilih) : null,
		materi: materiDari(db, kunci),
	};
}

/** Nilai belajar dan komponen skor dari modul existing. */
export function belajarNilai(u) {
	const sumber = objek(u) ? u : {};
	const level = hitungLevel(sumber);
	const aktivitas = aktivitasTerpadu(sumber);
	return {
		nilai: angka(sumber.skorBelajar),
		skor: angka(level.skor),
		level: angka(level.level, 1, 1, BATAS_ANGKA),
		benar: angka(sumber.soal?.benar),
		poin: angka(aktivitas.poin),
		koleksi: angka(aktivitas.koleksi),
	};
}

/** Sertifikat dari modul existing, memakai kursus selesai terakhir bila ada. */
export function belajarSertifikat(u) {
	const sumber = objek(u) ? u : {};
	const tersedia = sertifikatLihat(sumber);
	if (Array.isArray(tersedia) && tersedia.length) {
		return {
			nama: daftarSelesai(sumber).slice(-1)[0] || "",
			jumlah: tersedia.length,
			teks: String(tersedia[tersedia.length - 1]).slice(0, BATAS_TEKS * 2),
		};
	}
	const selesai = daftarSelesai(sumber);
	const aktif = kursusAktif(sumber);
	const nama = teks(selesai[selesai.length - 1] || aktif?.nama || sumber.nama, BATAS_JUDUL) || "Belajar";
	return {
		nama,
		jumlah: selesai.length,
		teks: String(sertifikat(nama)),
	};
}

/** Statistik kartu hafalan dari modul pembelajaran existing. */
export function kartuStatistik(u) {
	const hasil = kartuStatistikV25(objek(u) ? u : {});
	const benar = angka(objek(hasil) ? hasil.benar : 0);
	const salah = angka(objek(hasil) ? hasil.salah : 0);
	return {
		benar,
		salah,
		total: angka(objek(hasil) ? hasil.total : benar + salah, benar + salah),
	};
}

/** Kartu yang perlu diulang dari modul pembelajaran existing. */
export function kartuLanjut(u) {
	const daftar = kartuUlang(objek(u) ? u : {});
	if (!Array.isArray(daftar)) return [];
	return daftar.slice(0, BATAS).map((k) => ({
		kategori: teks(k?.kategori, BATAS_JUDUL),
		teks: teks(k?.teks, BATAS_TEKS),
		benar: angka(k?.benar),
		salah: angka(k?.salah),
	}));
}

/** Kartu peribahasa harian dari dataset lokal dan modul bahasa existing. */
export function bahasaHarian() {
	const set = ambilDataset("Peribahasa");
	const daftar = Array.isArray(set?.data) ? set.data : [];
	const pilih = kartuHarian(daftar, Date.now());
	if (!pilih) return null;
	const pepatah = teks(Array.isArray(pilih) ? pilih[0] : pilih?.pepatah, BATAS_ISI);
	let makna = teks(Array.isArray(pilih) ? pilih[1] : pilih?.makna, BATAS_ISI);
	if (!makna && pepatah) {
		makna = teks(peribahasaMakna(pepatah)?.makna, BATAS_ISI);
	}
	const d = new Date();
	const tanggal = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
	return {
		tanggal,
		dataset: teks(set.nama, BATAS_JUDUL),
		sumber: teks(set.sumber, BATAS_TEKS),
		pepatah,
		makna,
	};
}
