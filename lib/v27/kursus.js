// Kursus dan materi v27. Modul murni, tanpa efek samping saat import.
// State disimpan di db.kursusV27 dan db.materiV27, maksimal dua puluh kursus dan lima puluh materi.
// Semua angka divalidasi dan sertifikat memakai teks dari modul v15 bila tersedia.

import {
	kursusBuat as kursusBuatV15,
	kursusLanjut as kursusLanjutV15,
	kursusMulai as kursusMulaiV15,
	kursusSelesai as kursusSelesaiV15,
	materiCari as materiCariV15,
	materiTambah as materiTambahV15,
	sertifikat as sertifikatV15,
} from "../v15/kursus.js";

const BATAS_KURSUS = 20;
const BATAS_MATERI = 50;
const BATAS_LANGKAH = 20;

function objekValid(nilai) {
	return Boolean(nilai) && typeof nilai === "object" && !Array.isArray(nilai);
}

function teks(nilai, batas = 120) {
	return String(nilai ?? "").trim().slice(0, batas);
}

function angkaAman(nilai) {
	if (typeof nilai !== "number" && typeof nilai !== "string") return 0;
	const n = Number(nilai);
	return Number.isSafeInteger(n) && n >= 0 ? n : 0;
}

function waktuAman(nilai) {
	if (typeof nilai !== "number" && typeof nilai !== "string") return 0;
	const n = Number(nilai);
	return Number.isSafeInteger(n) && n > 0 && n < 4102444800000 ? n : 0;
}

function kunciNama(nilai) {
	return teks(nilai, 40).toLowerCase();
}

function ruang(db, namaField, buat) {
	if (!objekValid(db)) return null;
	if (buat && (!objekValid(db[namaField]) || Array.isArray(db[namaField]))) db[namaField] = {};
	if (!objekValid(db[namaField]) || Array.isArray(db[namaField])) return null;
	return db[namaField];
}

function teksSertifikat(nama) {
	const judul = teks(nama, 40) || "Kursus";
	if (typeof sertifikatV15 === "function") {
		try {
			const hasil = String(sertifikatV15(judul)).slice(0, 1000);
			if (hasil) return hasil;
		} catch {
			// Pakai teks cadangan bila modul v15 tidak dapat dipanggil.
		}
	}
	return `*Sertifikat*\n\nDengan ini dinyatakan bahwa peserta telah menyelesaikan kursus *${judul}*.\n\nDiterbitkan oleh Rynn.`;
}

export function kursusBuatV27(db, nama, langkah) {
	const peta = ruang(db, "kursusV27", true);
	if (!peta) return null;
	const namaBersih = teks(nama, 40);
	const kunci = kunciNama(namaBersih);
	if (!kunci) return null;
	if (!Object.hasOwn(peta, kunci) && Object.keys(peta).length >= BATAS_KURSUS) return null;
	const alias = { kursus: peta };
	const hasil = kursusBuatV15(alias, namaBersih, langkah);
	if (!objekValid(hasil)) return null;
	db.kursusV27 = alias.kursus;
	const entri = { ...hasil, kunci, at: Date.now() };
	db.kursusV27[kunci] = entri;
	return entri;
}

export function kursusMulaiV27(u, db, nama) {
	if (!objekValid(u)) return null;
	const peta = ruang(db, "kursusV27", false);
	const namaBersih = teks(nama, 40);
	const kunci = kunciNama(namaBersih);
	if (!peta || !kunci || !objekValid(peta[kunci])) return null;
	const sementara = {};
	const hasil = kursusMulaiV15(sementara, { kursus: peta }, namaBersih);
	if (!objekValid(hasil)) return null;
	const aktif = objekValid(sementara.kursusAktif) ? sementara.kursusAktif : { nama: peta[kunci].nama, indek: 0 };
	u.kursusAktifV27 = { nama: teks(aktif.nama, 40), indek: angkaAman(aktif.indek), at: Date.now() };
	return hasil;
}

export function kursusLanjutV27(u, db) {
	if (!objekValid(u) || !objekValid(u.kursusAktifV27)) return null;
	const peta = ruang(db, "kursusV27", false);
	const nama = teks(u.kursusAktifV27.nama, 40);
	const kunci = kunciNama(nama);
	if (!peta || !kunci || !objekValid(peta[kunci]) || !Array.isArray(peta[kunci].langkah)) return null;
	const total = Math.min(angkaAman(peta[kunci].langkah.length), BATAS_LANGKAH);
	const indek = Math.min(angkaAman(u.kursusAktifV27.indek), total);
	const sementara = { kursusAktif: { nama, indek } };
	const hasil = kursusLanjutV15(sementara, { kursus: peta }, nama);
	if (!objekValid(hasil)) return null;
	u.kursusAktifV27 = { nama, indek: angkaAman(sementara.kursusAktif.indek), at: Date.now() };
	return hasil;
}

export function kursusSelesaiV27(u) {
	if (!objekValid(u) || !objekValid(u.kursusAktifV27)) return null;
	const nama = teks(u.kursusAktifV27.nama, 40);
	if (!nama) return null;
	const sementara = {
		kursusAktif: { nama, indek: angkaAman(u.kursusAktifV27.indek) },
		kursusSelesai: Array.isArray(u.kursusSelesaiV27) ? u.kursusSelesaiV27.slice(-BATAS_KURSUS) : [],
	};
	kursusSelesaiV15(sementara);
	u.kursusSelesaiV27 = Array.isArray(sementara.kursusSelesai) ? sementara.kursusSelesai.slice(-BATAS_KURSUS) : [];
	u.kursusAktifV27 = null;
	return u.kursusSelesaiV27;
}

export function materiTambahV27(db, judul, isi) {
	const peta = ruang(db, "materiV27", true);
	if (!peta) return null;
	const nama = teks(judul, 40);
	const kunci = kunciNama(nama);
	if (!kunci) return null;
	if (!Object.hasOwn(peta, kunci) && Object.keys(peta).length >= BATAS_MATERI) return null;
	const alias = { materi: peta };
	const hasil = materiTambahV15(alias, nama, isi);
	if (!objekValid(hasil)) return null;
	db.materiV27 = alias.materi;
	const entri = { ...db.materiV27[kunci], kunci, at: Date.now() };
	db.materiV27[kunci] = entri;
	return entri;
}

export function materiCariV27(db, kata) {
	const q = teks(kata, 100).toLowerCase();
	if (!q) return [];
	const peta = ruang(db, "materiV27", false);
	if (!peta) return [];
	const hasil = materiCariV15({ materi: peta }, kata);
	return (Array.isArray(hasil) ? hasil : []).slice(0, BATAS_MATERI).map((m) => ({ ...m }));
}

export function materiRingkas(db) {
	const kursus = ruang(db, "kursusV27", false) || {};
	const materi = ruang(db, "materiV27", false) || {};
	const daftarKursus = Object.values(kursus).filter(objekValid).slice(-BATAS_KURSUS);
	const daftarMateri = Object.values(materi).filter(objekValid).slice(-BATAS_MATERI);
	let langkah = 0;
	for (const k of daftarKursus) langkah += Math.min(angkaAman(Array.isArray(k.langkah) ? k.langkah.length : 0), BATAS_LANGKAH);
	return {
		kursus: Math.min(angkaAman(Object.keys(kursus).length), BATAS_KURSUS),
		materi: Math.min(angkaAman(Object.keys(materi).length), BATAS_MATERI),
		langkah: Math.min(langkah, BATAS_KURSUS * BATAS_LANGKAH),
		namaKursus: daftarKursus.map((k) => teks(k.nama, 40)).filter(Boolean),
		judulMateri: daftarMateri.map((m) => teks(m.judul, 40)).filter(Boolean),
	};
}

export function sertifikatLihat(u) {
	if (!objekValid(u) || !Array.isArray(u.kursusSelesaiV27)) return [];
	return u.kursusSelesaiV27.slice(-BATAS_KURSUS).map((nama) => teksSertifikat(nama));
}

export function kursusPapan(db) {
	const peta = ruang(db, "kursusV27", false);
	if (!peta) return [];
	return Object.entries(peta)
		.filter(([kunci, entri]) => Boolean(kunci) && objekValid(entri))
		.map(([kunci, entri]) => ({
			kunci,
			nama: teks(entri.nama, 40),
			langkah: Math.min(angkaAman(Array.isArray(entri.langkah) ? entri.langkah.length : 0), BATAS_LANGKAH),
			at: waktuAman(entri.at),
		}))
		.sort((a, b) => b.at - a.at)
		.slice(0, BATAS_KURSUS);
}

export function kursusHapus(db, nama) {
	const peta = ruang(db, "kursusV27", false);
	const kunci = kunciNama(nama);
	if (!peta || !kunci || !Object.hasOwn(peta, kunci)) return false;
	delete peta[kunci];
	return true;
}
