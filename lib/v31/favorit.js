// Favorit v31. Modul murni, tanpa efek samping saat import.
// State per pengguna di u.favoritV31 berupa objek kategori -> array nama.
// Setiap kategori dan jumlah kategori dibatasi dua puluh entri.

import { hitungLevel } from "../handler/progres.js";

const BATAS = 20;
const BATAS_TEKS = 80;
const BATAS_WAKTU = 1000000000000000;
const KUNCI_TERLARANG = new Set(["__proto__", "constructor", "prototype"]);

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

function kunciAman(nilai, batas = BATAS_TEKS) {
	const k = teksAman(nilai, batas).toLowerCase();
	if (!k || KUNCI_TERLARANG.has(k)) return "";
	return k;
}

function ruangFavorit(u, buat = false) {
	if (!objekValid(u)) return null;
	if (!objekValid(u.favoritV31)) {
		if (!buat) return {};
		u.favoritV31 = {};
	}
	return u.favoritV31;
}

function daftarNama(arr) {
	if (!Array.isArray(arr)) return [];
	const hasil = [];
	for (const n of arr) {
		if (typeof n !== "string" && typeof n !== "number") continue;
		const t = teksAman(n);
		if (!t || hasil.some((x) => x.toLowerCase() === t.toLowerCase())) continue;
		hasil.push(t);
		if (hasil.length >= BATAS) break;
	}
	return hasil.slice(0, BATAS);
}

function kategoriValid(ruang) {
	return Object.keys(ruang).filter((k) => kunciAman(k) === k).slice(0, BATAS);
}

/** Tambah satu nama ke kategori. Null bila penuh, ganda, atau tidak sah. */
export function favoritTambah(u, kategori, nama) {
	const ruang = ruangFavorit(u, true);
	if (!ruang) return null;
	const kunci = kunciAman(kategori);
	const item = teksAman(nama);
	if (!kunci || !item) return null;
	const baru = !Object.prototype.hasOwnProperty.call(ruang, kunci);
	if (baru && kategoriValid(ruang).length >= BATAS) return null;
	const list = daftarNama(ruang[kunci]);
	if (list.length >= BATAS || list.some((x) => x.toLowerCase() === item.toLowerCase())) return null;
	list.push(item);
	ruang[kunci] = list;
	return { kategori: kunci, nama: item, jumlah: list.length, batas: BATAS };
}

/** Hapus satu nama dari kategori. */
export function favoritHapus(u, kategori, nama) {
	const ruang = ruangFavorit(u);
	if (!ruang) return null;
	const kunci = kunciAman(kategori);
	const item = teksAman(nama);
	if (!kunci || !item || !Array.isArray(ruang[kunci])) return null;
	const list = daftarNama(ruang[kunci]);
	const i = list.findIndex((x) => x.toLowerCase() === item.toLowerCase());
	if (i === -1) return null;
	const terhapus = list.splice(i, 1)[0];
	ruang[kunci] = list;
	return { kategori: kunci, nama: terhapus, tersisa: list.length };
}

/** Lihat daftar nama dalam satu kategori. */
export function favoritLihat(u, kategori) {
	const ruang = ruangFavorit(u);
	if (!ruang) return [];
	const kunci = kunciAman(kategori);
	if (!kunci) return [];
	return daftarNama(ruang[kunci]);
}

/** Daftar nama kategori, paling banyak dua puluh entri. */
export function favoritKategori(u) {
	const ruang = ruangFavorit(u);
	if (!ruang) return [];
	return kategoriValid(ruang);
}

/** Cari nama lintas kategori tanpa mengubah state. */
export function favoritCari(u, kata) {
	const q = teksAman(kata).toLowerCase();
	const ruang = ruangFavorit(u);
	if (!q || !ruang) return [];
	const hasil = [];
	for (const k of kategoriValid(ruang)) {
		for (const nama of daftarNama(ruang[k])) {
			if (!nama.toLowerCase().includes(q)) continue;
			hasil.push({ kategori: k, nama });
			if (hasil.length >= BATAS) return hasil;
		}
	}
	return hasil;
}

/** Papan jumlah favorit dari db.users tanpa mengubah db. */
export function favoritPapan(db) {
	if (!objekValid(db) || !objekValid(db.users)) return [];
	return Object.entries(db.users)
		.map(([jid, u]) => {
			if (!objekValid(u) || !objekValid(u.favoritV31)) return null;
			const kategori = kategoriValid(u.favoritV31);
			const nama = kategori.reduce((a, k) => a + daftarNama(u.favoritV31[k]).length, 0);
			return {
				jid: teksAman(jid, 160),
				kategori: kategori.length,
				nama,
				total: kategori.length + nama,
			};
		})
		.filter((x) => x && x.total > 0 && x.jid)
		.sort((a, b) => b.total - a.total || a.jid.localeCompare(b.jid))
		.slice(0, BATAS);
}

/** Statistik favorit pengguna. Level diambil dari progres bawaan. */
export function favoritStatistik(u) {
	const ruang = ruangFavorit(u);
	const kategori = ruang ? kategoriValid(ruang) : [];
	const perKategori = kategori.map((k) => ({ kategori: k, jumlah: daftarNama(ruang[k]).length }));
	const totalNama = perKategori.reduce((a, x) => a + x.jumlah, 0);
	return {
		kategori: kategori.length,
		nama: totalNama,
		total: kategori.length + totalNama,
		batasKategori: BATAS,
		batasNama: BATAS,
		perKategori: perKategori.slice(0, BATAS),
		level: angkaAman(hitungLevel(objekValid(u) ? u : {}).level, 1, 1, 1000),
	};
}

/** Ekspor state favorit sebagai teks JSON. */
export function favoritEkspor(u) {
	const ruang = ruangFavorit(u);
	const bersih = {};
	if (ruang) {
		for (const k of kategoriValid(ruang)) bersih[k] = daftarNama(ruang[k]);
	}
	try {
		return JSON.stringify({
			favoritV31: bersih,
			at: angkaAman(Date.now(), 0, 0, BATAS_WAKTU),
		});
	} catch {
		return "{}";
	}
}
