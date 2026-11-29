// Log v30. Modul murni, tanpa efek samping saat import.
// State hanya db.logV30 dengan batas lima puluh entri. Nilai sensitif diredaksi.

import { redaksi } from "../log-terstruktur.js";

const BATAS_STATE = 50;
const BATAS = 20;
const BATAS_TEKS = 200;
const BATAS_AKSI = 60;
const BATAS_CARI = 60;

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

function batasAmbil(nilai) {
	return angkaAman(nilai, BATAS, 1, BATAS_STATE);
}

function batasDaftar(nilai) {
	return angkaAman(nilai, BATAS, 1, BATAS);
}

function daftarLog(db) {
	return objekValid(db) && Array.isArray(db.logV30) ? db.logV30 : [];
}

function salin(entri) {
	return objekValid(entri) ? { ...entri } : {};
}

function tulisLog(db, daftar) {
	if (!objekValid(db)) return [];
	db.logV30 = daftar.slice(-BATAS_STATE);
	return db.logV30;
}

function barisLog(entri) {
	const aman = redaksi(salin(entri));
	const aksi = teksAman(aman.aksi ?? aman.perintah, BATAS_AKSI) || "aktivitas";
	const detail = teksAman(aman.detail ?? aman.pesan, BATAS_TEKS);
	const waktu = teksAman(aman.waktu ?? aman.at, 40);
	return `- ${waktu || "-"} | ${aksi}${detail ? `: ${detail}` : ""}`;
}

/** Tambah satu entri log. Mengembalikan entri baru, atau null bila aksi kosong. */
export { logRingkasV30 } from "./cache.js";

export function logTambahV30(db, aksi, detail) {
	if (!objekValid(db)) return null;
	const nama = teksAman(aksi, BATAS_AKSI);
	if (!nama) return null;
	const sekarang = Date.now();
	const daftar = daftarLog(db).slice(-BATAS_STATE);
	const entri = {
		id: `v30-${sekarang}-${daftar.length + 1}`,
		aksi: nama,
		detail: teksAman(redaksi({ detail }).detail, BATAS_TEKS),
		waktu: new Date(sekarang).toISOString(),
		at: sekarang,
	};
	daftar.push(entri);
	tulisLog(db, daftar);
	return { ...entri };
}

/** Ambil entri log terbaru. Batas bawaan dua puluh, maksimal lima puluh. */
export function logAmbilV30(db, batas = BATAS) {
	const n = batasAmbil(batas);
	return daftarLog(db).slice(-n).map(salin);
}

/** Cari kata di aksi atau detail log. Hasil paling banyak dua puluh entri. */
export function logCariV30(db, kata) {
	const kunci = teksAman(kata, BATAS_CARI).toLowerCase();
	if (!kunci) return [];
	return daftarLog(db)
		.filter((entri) => {
			const aman = salin(entri);
			const gabungan = `${teksAman(aman.aksi, BATAS_AKSI)} ${teksAman(aman.detail, BATAS_TEKS)}`.toLowerCase();
			return gabungan.includes(kunci);
		})
		.slice(-BATAS)
		.map(salin);
}

/** Ekspor log sebagai string ringkas, paling banyak dua puluh baris. */
export function logEksporV30(db) {
	const baris = daftarLog(db).slice(-BATAS).map(barisLog);
	if (!baris.length) return "Log V30 kosong.";
	return `Log V30 (${baris.length} entri)\n${baris.join("\n")}`;
}

/** Statistik log. Daftar aksi teratas dibatasi dua puluh entri. */
export function logStatistikV30(db) {
	const sumber = daftarLog(db);
	const hitung = new Map();
	for (const entri of sumber) {
		const aksi = teksAman(salin(entri).aksi, BATAS_AKSI).toLowerCase() || "aktivitas";
		hitung.set(aksi, (hitung.get(aksi) || 0) + 1);
	}
	const teratas = [...hitung.entries()]
		.sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
		.slice(0, BATAS)
		.map(([aksi, jumlah]) => ({ aksi, jumlah }));
	return {
		total: sumber.length,
		batas: BATAS_STATE,
		jenis: hitung.size,
		teratas,
		terbaru: sumber.length ? barisLog(sumber[sumber.length - 1]) : "",
	};
}

/** Potong entri lama. Batas bawaan dua puluh, maksimal lima puluh. */
export function logBersihV30(db, batas = BATAS) {
	const n = batasDaftar(batas);
	return tulisLog(db, daftarLog(db).slice(-n)).map(salin);
}
