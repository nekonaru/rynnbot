// Saldo v30. Satu jalur perubahan memakai modul transaksi.
// Hanya field money, limit, poin, dan tabungan yang diterima.

import { ubahSaldo, riwayatTransaksi, rekonsiliasi } from "../transaksi.js";

const FIELD = ["money", "limit", "poin", "tabungan"];
const BATAS = 20;

function angkaValid(nilai) {
	if (typeof nilai !== "number" && typeof nilai !== "string") return 0;
	const n = Number(nilai);
	return Number.isSafeInteger(n) && n > 0 ? n : 0;
}

function angkaSaldo(nilai) {
	const n = Number(nilai);
	return Number.isSafeInteger(n) && n >= 0 ? n : 0;
}

function fieldValid(field) {
	return typeof field === "string" && FIELD.includes(field);
}

function jidBersih(jid) {
	return String(jid ?? "").trim().slice(0, 120);
}

export function saldoRingkas(u) {
	return FIELD.map((field) => ({
		field,
		jumlah: u && typeof u === "object" ? angkaSaldo(u[field]) : 0,
	}));
}

export function saldoDetail(u, field) {
	if (!fieldValid(field) || !u || typeof u !== "object") return null;
	return { field, jumlah: angkaSaldo(u[field]) };
}

export function saldoPindah(db, jid, dari, ke, nominal) {
	const id = jidBersih(jid);
	const n = angkaValid(nominal);
	if (!id || !db || typeof db !== "object") return null;
	if (!fieldValid(dari) || !fieldValid(ke) || dari === ke || !n) return null;
	const pasanganAman = (dari === "money" && ke === "tabungan") || (dari === "tabungan" && ke === "money");
	if (!pasanganAman) return null;
	if ((Number(db.users?.[id]?.[dari]) || 0) < n) return null;

	const keluar = ubahSaldo(db, id, dari, -n, "saldo:pindah-keluar");
	if (!keluar) return null;
	const masuk = ubahSaldo(db, id, ke, n, "saldo:pindah-masuk");
	if (!masuk) {
		ubahSaldo(db, id, dari, n, "saldo:pindah-rollback");
		return null;
	}
	return { jid: id, dari, ke, nominal: n, sisaDari: keluar.akhir, sisaKe: masuk.akhir };
}

export function saldoRiwayat(db, field) {
	if (!fieldValid(field)) return [];
	return riwayatTransaksi(db, field, 10);
}

export function saldoRekap(db, field) {
	if (!fieldValid(field)) return [];
	const hasil = new Map();
	for (const t of riwayatTransaksi(db, field, 200)) {
		const sumber = String(t?.sumber || "sistem").slice(0, 60);
		const baris = hasil.get(sumber) || { sumber, pemasukan: 0, pengeluaran: 0 };
		const n = Number(t?.nominal);
		if (Number.isSafeInteger(n) && n > 0) baris.pemasukan += n;
		else if (Number.isSafeInteger(n) && n < 0) baris.pengeluaran += -n;
		hasil.set(sumber, baris);
	}
	return [...hasil.values()].slice(0, BATAS);
}

export function saldoRekonsiliasi(db) {
	if (!db || typeof db !== "object") return [];
	return rekonsiliasi(db).filter((baris) => FIELD.includes(baris.field));
}

export function saldoLimit(u) {
	return { field: "limit", jumlah: u && typeof u === "object" ? angkaSaldo(u.limit) : 0 };
}

export function saldoPoin(u) {
	return { field: "poin", jumlah: u && typeof u === "object" ? angkaSaldo(u.poin) : 0 };
}
