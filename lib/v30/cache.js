// Cache dan log v30. Modul murni, tanpa efek samping saat import.
// Cache hanya dibaca dan dihapus dari db.cacheV30, cache global tidak disentuh.
// Semua daftar yang dikembalikan dibatasi dua puluh entri.

import { redaksi } from "../log-terstruktur.js";

const BATAS = 20;
const BATAS_TEKS = 200;
const BATAS_KUNCI = 120;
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

function batasAman(nilai) {
	return angkaAman(nilai, BATAS, 1, BATAS);
}

function sumberCache(db) {
	if (!objekValid(db)) return null;
	const nilai = db.cacheV30;
	if (nilai instanceof Map || Array.isArray(nilai) || objekValid(nilai)) return nilai;
	return null;
}

function bentukCache(sumber) {
	if (sumber instanceof Map) return "peta";
	if (Array.isArray(sumber)) return "larik";
	if (objekValid(sumber)) return "objek";
	return "kosong";
}

function jumlahCache(sumber) {
	if (!sumber) return 0;
	if (sumber instanceof Map) return sumber.size;
	if (Array.isArray(sumber)) return sumber.length;
	return Object.keys(sumber).length;
}

function daftarKunciCache(sumber) {
	if (!sumber) return [];
	if (sumber instanceof Map) return [...sumber.keys()].map((k) => teksAman(k, BATAS_KUNCI)).slice(0, BATAS);
	if (Array.isArray(sumber)) return sumber.map((_, indeks) => String(indeks)).slice(0, BATAS);
	return Object.keys(sumber).map((k) => teksAman(k, BATAS_KUNCI)).slice(0, BATAS);
}

function daftarLog(db) {
	return objekValid(db) && Array.isArray(db.logV30) ? db.logV30 : [];
}

function barisLog(entri) {
	const aman = redaksi(objekValid(entri) ? entri : { detail: entri });
	const aksi = teksAman(aman.aksi ?? aman.perintah, 60) || "aktivitas";
	const detail = teksAman(aman.detail ?? aman.pesan, BATAS_TEKS);
	const waktu = teksAman(aman.waktu ?? aman.at, 40);
	return `- ${waktu || "-"} | ${aksi}${detail ? `: ${detail}` : ""}`;
}

/** Informasi ringkas cache lokal v30, paling banyak dua puluh kunci. */
export function cacheInfo(db) {
	const sumber = sumberCache(db);
	return {
		bentuk: bentukCache(sumber),
		jumlah: jumlahCache(sumber),
		kunci: daftarKunciCache(sumber),
	};
}

/** Jumlah entri di db.cacheV30. Cache global tidak dihitung. */
export function cacheUkuran(db) {
	return jumlahCache(sumberCache(db));
}

/** Daftar kunci db.cacheV30, paling banyak dua puluh entri. */
export function cacheKunci(db) {
	return daftarKunciCache(sumberCache(db));
}

/** Hapus satu kunci dari db.cacheV30. Mengembalikan jumlah kunci yang terhapus. */
export function cacheHapus(db, kunci) {
	const sumber = sumberCache(db);
	const k = teksAman(kunci, BATAS_KUNCI);
	if (!sumber || !k) return 0;
	try {
		if (sumber instanceof Map) {
			return sumber.has(kunci) ? (sumber.delete(kunci) ? 1 : 0) : (sumber.delete(k) ? 1 : 0);
		}
		if (Array.isArray(sumber)) {
			const indeks = Number(k);
			if (!Number.isInteger(indeks) || indeks < 0 || indeks >= sumber.length) return 0;
			sumber.splice(indeks, 1);
			return 1;
		}
		if (!Object.prototype.hasOwnProperty.call(sumber, k)) return 0;
		delete sumber[k];
		return 1;
	} catch {
		return 0;
	}
}

/** Ringkasan db.logV30, atau array kosong bila tidak ada. Paling banyak dua puluh entri. */
export function logRingkasV30(db, batas = BATAS) {
	const n = batasAman(batas);
	return daftarLog(db).slice(-n).map(barisLog);
}

/** Cari kata di db.logV30. Hasil paling banyak dua puluh entri. */
export function logCariV30(db, kata) {
	const kunci = teksAman(kata, BATAS_CARI).toLowerCase();
	if (!kunci) return [];
	return daftarLog(db)
		.map(barisLog)
		.filter((baris) => baris.toLowerCase().includes(kunci))
		.slice(-BATAS);
}

/** Ekspor log v30 sebagai string ringkas dengan nilai sensitif diredaksi. */
export function logEkspor(db) {
	const baris = logRingkasV30(db, BATAS);
	if (!baris.length) return "Log V30 kosong.";
	return `Log V30 (${baris.length} entri)\n${baris.join("\n")}`;
}

/** Statistik log v30. Daftar aksi teratas dibatasi dua puluh entri. */
export function logStatistik(db) {
	const sumber = daftarLog(db);
	const hitung = new Map();
	for (const entri of sumber.slice(-BATAS)) {
		const aman = redaksi(objekValid(entri) ? entri : {});
		const aksi = teksAman(aman.aksi ?? aman.perintah, 60).toLowerCase() || "aktivitas";
		hitung.set(aksi, (hitung.get(aksi) || 0) + 1);
	}
	const teratas = [...hitung.entries()]
		.sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
		.slice(0, BATAS)
		.map(([aksi, jumlah]) => ({ aksi, jumlah }));
	const terakhir = sumber[sumber.length - 1];
	return {
		total: sumber.length,
		ditampilkan: Math.min(sumber.length, BATAS),
		jenis: hitung.size,
		teratas,
		terakhir: terakhir ? barisLog(terakhir) : "",
	};
}
