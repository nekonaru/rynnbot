// Cache teks v35. Menyimpan hasil pembangun mahal sampai TTL habis atau kunci berubah.
// Kunci versi diambil dari mtime metadata supaya cache otomatis basi saat registry berubah.

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const BERKAS_METADATA = path.resolve(__dirname, "..", "metadata-case.json");

const penyimpanan = new Map();
let kunciVersi = null;

let _versi = null;
let _versiCek = 0;

export function versiCache() {
	const sekarang = Date.now();
	// Stat hanya sekali di produksi, maksimal per detik di DEV.
	if (_versi !== null && (process.env.RYNN_DEV !== "1" || sekarang - _versiCek < 1000)) return _versi;
	_versiCek = sekarang;
	try {
		_versi = String(fs.statSync(BERKAS_METADATA).mtimeMs);
	} catch {
		_versi = "0";
	}
	return _versi;
}

export function cacheTeks(kunci, pembuat, opsi = {}) {
	const ttl = Number.isSafeInteger(opsi.ttl) && opsi.ttl > 0 ? opsi.ttl : 5 * 60 * 1000;
	const versi = versiCache();
	if (versi !== kunciVersi) {
		penyimpanan.clear();
		kunciVersi = versi;
	}
	const id = `${versi}:${String(kunci)}`;
	const ada = penyimpanan.get(id);
	const sekarang = Date.now();
	if (ada && ada.at > sekarang) return ada.nilai;
	const nilai = pembuat();
	penyimpanan.set(id, { nilai, at: sekarang + ttl });
	return nilai;
}

export function cacheHapus(kunci) {
	if (kunci === undefined) {
		penyimpanan.clear();
		return 0;
	}
	return penyimpanan.delete(`${versiCache()}:${String(kunci)}`) ? 1 : 0;
}

export function cacheUkuran() {
	return penyimpanan.size;
}
