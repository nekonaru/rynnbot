// Inventaris, avatar, dan paket v27.
// Modul murni tanpa efek samping saat import. State disimpan di objek yang diberikan pemanggil.
// Satuan uang memakai jalur ubahSaldo agar semua mutasi tercatat satu tempat.

import { ubahSaldo } from "../transaksi.js";
import { daftarPaket } from "../v16/paket.js";

const BATAS = 20;
const BATAS_NAMA = 30;
const BATAS_BARANG = 60;
const BATAS_FITUR = 40;
const HARGA_AWAL = 1;
const HARGA_MAKS = 1_000_000_000;
const STOK_MAKS = 1_000_000;
const BATAS_LIMIT = 1_000_000;
const KUNCI_KHUSUS = new Set(["aktif", "riwayat"]);

function objek(nilai) {
	return nilai !== null && typeof nilai === "object" && !Array.isArray(nilai);
}

function teks(nilai, batas) {
	return String(nilai ?? "").trim().slice(0, batas);
}

function kunciNama(nilai) {
	return teks(nilai, BATAS_NAMA).toLowerCase();
}

// Bilangan bulat aman saja. Nilai yang tidak diisi memakai awal, nilai yang rusak ditolak.
function bilangan(nilai, awal, min, maks) {
	if (nilai === undefined || nilai === null || nilai === "") return awal;
	const n = Number(nilai);
	if (!Number.isSafeInteger(n) || n < min || n > maks) return null;
	return n;
}

function kumpulan(wadah, kunci) {
	if (!objek(wadah)) return null;
	if (!objek(wadah[kunci])) wadah[kunci] = {};
	return wadah[kunci];
}

function entri(peta) {
	if (!objek(peta)) return [];
	return Object.keys(peta).filter((k) => !KUNCI_KHUSUS.has(k) && objek(peta[k]));
}

// Barang bisa berupa nama saja atau objek { nama, jumlah, harga }.
function infoBarang(nilai) {
	if (typeof nilai === "string") {
		const nama = teks(nilai, BATAS_BARANG);
		return nama ? { nama, jumlah: 1, harga: HARGA_AWAL } : null;
	}
	if (!objek(nilai)) return null;
	const nama = teks(nilai.nama ?? nilai.barang ?? nilai.judul, BATAS_BARANG);
	if (!nama) return null;
	const jumlah = bilangan(nilai.jumlah ?? nilai.stok ?? nilai.qty, 1, 1, STOK_MAKS);
	const harga = bilangan(nilai.harga ?? nilai.nilai ?? nilai.hargaJual, HARGA_AWAL, 1, HARGA_MAKS);
	if (jumlah === null || harga === null) return null;
	return { nama, jumlah, harga };
}

function daftarFitur(nilai) {
	const sumber = Array.isArray(nilai) ? nilai : typeof nilai === "string" ? nilai.split(/[,;]/) : [];
	return sumber.map((x) => teks(x, BATAS_FITUR)).filter(Boolean).slice(0, BATAS);
}

// Paket bawaan v16 dipakai sebagai fallback agar perbandingan tetap bekerja.
function paketBawaan(kunci) {
	const bawaan = daftarPaket().find((p) => String(p.kunci).toLowerCase() === kunci);
	if (!bawaan) return null;
	const batas = bilangan(bawaan.batasLimit, 10, 1, BATAS_LIMIT);
	return {
		nama: teks(bawaan.nama, BATAS_NAMA),
		batasLimit: batas === null ? 10 : batas,
		fitur: daftarFitur(bawaan.fitur),
	};
}

function ambilPaket(u, nama) {
	const kunci = kunciNama(nama);
	if (!kunci) return null;
	const peta = objek(u?.paketV27) ? u.paketV27 : null;
	const paket = objek(peta?.[kunci]) ? peta[kunci] : null;
	return paket || paketBawaan(kunci);
}

export function inventarisBuatV27(u, nama) {
	if (!objek(u)) return null;
	const kunci = kunciNama(nama);
	if (!kunci) return null;
	const peta = kumpulan(u, "inventarisV27");
	if (!peta || peta[kunci] || entri(peta).length >= BATAS) return null;
	peta[kunci] = { nama: teks(nama, BATAS_NAMA), barang: [] };
	return peta[kunci];
}

export function inventarisTambahV27(u, nama, barang) {
	if (!objek(u)) return null;
	const info = infoBarang(barang);
	if (!info) return null;
	const peta = objek(u.inventarisV27) ? u.inventarisV27 : null;
	const wadah = objek(peta?.[kunciNama(nama)]) ? peta[kunciNama(nama)] : null;
	if (!wadah || !Array.isArray(wadah.barang)) return null;
	if (wadah.barang.length >= BATAS) return null;
	const item = {
		nama: info.nama,
		jumlah: info.jumlah,
		harga: info.harga,
		dipakai: false,
		at: Date.now(),
	};
	wadah.barang.push(item);
	return item;
}

// Menjual satu satuan barang. Jika barang berupa objek, jumlah di dalamnya boleh lebih dari satu.
export function inventarisJualV27(u, db, jid, barang) {
	const info = infoBarang(barang);
	const kunci = info ? kunciNama(info.nama) : "";
	const id = teks(jid, 100);
	if (!kunci || !id || !objek(db)) return null;
	const peta = objek(u?.inventarisV27) ? u.inventarisV27 : null;
	if (!peta) return null;
	for (const wadah of Object.values(peta)) {
		if (!objek(wadah) || !Array.isArray(wadah.barang)) continue;
		const i = wadah.barang.findIndex((b) => objek(b) && kunciNama(b.nama) === kunci);
		if (i === -1) continue;
		const item = wadah.barang[i];
		const harga = bilangan(item.harga, null, 1, HARGA_MAKS);
		const stok = bilangan(item.jumlah, null, 1, STOK_MAKS);
		if (harga === null || stok === null || stok < info.jumlah) return null;
		const total = harga * info.jumlah;
		if (!Number.isSafeInteger(total) || total < 1) return null;
		const hasil = ubahSaldo(db, id, "money", total, "inventaris:jual");
		if (!hasil) return null;
		item.jumlah = stok - info.jumlah;
		if (item.jumlah < 1) wadah.barang.splice(i, 1);
		return { ...hasil, barang: item.nama, terjual: info.jumlah, sisa: item.jumlah };
	}
	return null;
}

export function inventarisPakaiV27(u, barang) {
	const nama = kunciNama(typeof barang === "string" ? barang : barang?.nama);
	if (!nama || !objek(u?.inventarisV27)) return null;
	let hasil = null;
	for (const wadah of Object.values(u.inventarisV27)) {
		if (!objek(wadah) || !Array.isArray(wadah.barang)) continue;
		const item = wadah.barang.find((b) => objek(b) && kunciNama(b.nama) === nama);
		if (!item) continue;
		const stok = bilangan(item.jumlah, null, 1, STOK_MAKS);
		if (stok === null) continue;
		item.dipakai = true;
		hasil = item;
	}
	return hasil;
}

export function inventarisCariV27(u, kata) {
	const q = kunciNama(kata);
	if (!q) return [];
	const hasil = [];
	const peta = objek(u?.inventarisV27) ? u.inventarisV27 : {};
	for (const wadah of Object.values(peta)) {
		if (!objek(wadah) || !Array.isArray(wadah.barang)) continue;
		for (const item of wadah.barang) {
			if (objek(item) && kunciNama(item.nama).includes(q)) {
				hasil.push({ ...item, wadah: teks(wadah.nama, BATAS_NAMA) });
			}
		}
	}
	return hasil.slice(0, BATAS);
}

export function avatarBuatV27(u, nama) {
	if (!objek(u)) return null;
	const kunci = kunciNama(nama);
	if (!kunci) return null;
	const peta = kumpulan(u, "avatarV27");
	if (!peta || peta[kunci] || entri(peta).length >= BATAS) return null;
	const label = teks(nama, BATAS_NAMA);
	peta[kunci] = { nama: label, teks: `Avatar ${label}` };
	return peta[kunci];
}

export function avatarPakaiV27(u, nama) {
	const kunci = kunciNama(nama);
	if (!kunci || !objek(u?.avatarV27)) return null;
	const avatar = u.avatarV27[kunci];
	if (!objek(avatar)) return null;
	u.avatarV27.aktif = kunci;
	return avatar;
}

export function paketBuatV27(u, nama, opsi) {
	if (!objek(u)) return null;
	const kunci = kunciNama(nama);
	if (!kunci) return null;
	const peta = kumpulan(u, "paketV27");
	if (!peta || peta[kunci] || entri(peta).length >= BATAS) return null;
	const bawaan = paketBawaan(kunci);
	const batas = bilangan(opsi?.batasLimit ?? bawaan?.batasLimit, 10, 1, BATAS_LIMIT);
	if (batas === null) return null;
	peta[kunci] = {
		nama: teks(opsi?.nama ?? nama, BATAS_NAMA),
		batasLimit: batas,
		fitur: daftarFitur(opsi?.fitur ?? bawaan?.fitur),
	};
	return peta[kunci];
}

export function paketPilihV27(u, nama) {
	if (!objek(u)) return null;
	const kunci = kunciNama(nama);
	if (!kunci || !objek(u.paketV27)) return null;
	const paket = objek(u.paketV27[kunci]) ? u.paketV27[kunci] : null;
	if (!paket) return null;
	u.paketV27.aktif = kunci;
	if (!Array.isArray(u.paketV27.riwayat)) u.paketV27.riwayat = [];
	u.paketV27.riwayat.push({ paket: kunci, at: Date.now() });
	u.paketV27.riwayat = u.paketV27.riwayat.slice(-BATAS);
	return paket;
}

export function paketBandingV27(u, a, b) {
	const satu = ambilPaket(u, a);
	const dua = ambilPaket(u, b);
	if (!satu || !dua) return null;
	const fiturA = new Set(satu.fitur);
	const fiturB = new Set(dua.fitur);
	return {
		a: { ...satu },
		b: { ...dua },
		selisihBatas: satu.batasLimit - dua.batasLimit,
		bersama: [...fiturA].filter((f) => fiturB.has(f)),
		hanyaA: [...fiturA].filter((f) => !fiturB.has(f)),
		hanyaB: [...fiturB].filter((f) => !fiturA.has(f)),
	};
}
