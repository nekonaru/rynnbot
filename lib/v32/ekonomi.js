// Ekonomi v32. Ringkasan baca saja dari state ekonomi yang sudah ada.
// Modul ini tidak menulis state, tidak menghubungi jaringan, dan tidak mengubah saldo.

import { riwayatTransaksi } from "../transaksi.js";
import { investasiHarian, sisaAnggaran } from "../v12/ekonomi.js";
import { koperasiRekap } from "../v16/koperasi.js";
import { asuransiPolis, pajakRiwayat, pajakSimulasi } from "../v31/asuransi.js";

const BATAS = 10;
const BATAS_TEKS = 120;
const BATAS_JID = 160;
const BATAS_WAKTU = 1000000000000000;
const BATAS_NOMINAL = 1000000000000;
const HARI = 86400000;
const FIELD = ["money", "limit", "poin", "tabungan"];

function objekValid(nilai) {
	return nilai !== null && typeof nilai === "object" && !Array.isArray(nilai);
}

function teksAman(nilai, batas = BATAS_TEKS) {
	return String(nilai ?? "")
		.replace(/[\u0000-\u001f\u007f]/g, " ")
		.trim()
		.slice(0, batas);
}

function angkaAman(nilai, bawaan = 0, minimum = 0, maximum = BATAS_NOMINAL) {
	if (nilai === null || nilai === undefined || typeof nilai === "boolean") return bawaan;
	const n = Number(nilai);
	if (!Number.isFinite(n)) return bawaan;
	return Math.min(maximum, Math.max(minimum, Math.round(n)));
}

function angkaWaktu(nilai) {
	return angkaAman(nilai, 0, 0, BATAS_WAKTU);
}

function saldoAman(nilai) {
	return angkaAman(nilai, 0, 0, BATAS_NOMINAL);
}

function ambilPeta(peta, kunci) {
	if (!objekValid(peta)) return undefined;
	if (!Object.prototype.hasOwnProperty.call(peta, kunci)) return undefined;
	return peta[kunci];
}

function objekPeta(peta, kunci) {
	const nilai = ambilPeta(peta, kunci);
	return objekValid(nilai) ? nilai : null;
}

function coba(fn, fallback) {
	try {
		return fn();
	} catch {
		return fallback;
	}
}

/** Ringkasan saldo satu pengguna. Mengembalikan objek, bukan perubahan saldo. */
export function ekonomiRingkas(u) {
	const sumber = objekValid(u) ? u : {};
	const investasi = coba(() => investasiHarian(sumber, Date.now()), null);
	const anggaran = coba(() => sisaAnggaran(sumber), null);
	const pokok = objekValid(investasi) ? saldoAman(investasi.pokok) : 0;
	const nilaiInvestasi = objekValid(investasi) ? saldoAman(investasi.nilai) : 0;
	const bagian = {
		money: saldoAman(sumber.money),
		limit: saldoAman(sumber.limit),
		poin: saldoAman(sumber.poin),
		tabungan: saldoAman(sumber.tabungan),
		utang: saldoAman(sumber.utang),
	};
	return {
		...bagian,
		investasi: objekValid(investasi)
			? {
				pokok,
				hari: angkaAman(investasi.hari, 0, 0, 36500),
				nilai: nilaiInvestasi,
				untung: angkaAman(investasi.untung, 0, -BATAS_NOMINAL, BATAS_NOMINAL),
			}
			: null,
		anggaran: objekValid(anggaran)
			? {
				anggaran: saldoAman(anggaran.anggaran),
				keluar: saldoAman(anggaran.keluar),
				sisa: angkaAman(anggaran.sisa, 0, -BATAS_NOMINAL, BATAS_NOMINAL),
			}
			: { anggaran: 0, keluar: 0, sisa: 0 },
		total: angkaAman(bagian.money + bagian.tabungan + nilaiInvestasi, 0, 0, BATAS_NOMINAL),
		keterangan: "Ringkasan dibaca dari state, tanpa perubahan saldo.",
	};
}

/** Arus mutasi satu field. Mengembalikan larik maksimal sepuluh entri terbaru. */
export function ekonomiArus(db, field) {
	const kunci = teksAman(field, 20).toLowerCase();
	if (!FIELD.includes(kunci)) return [];
	const list = coba(() => riwayatTransaksi(db, kunci, BATAS), []);
	if (!Array.isArray(list)) return [];
	return list.slice(0, BATAS).filter(objekValid).map((entri) => ({
		id: teksAman(entri.id, 40),
		field: kunci,
		dari: teksAman(entri.dari, BATAS_JID),
		ke: teksAman(entri.ke, BATAS_JID),
		nominal: angkaAman(entri.nominal, 0, -BATAS_NOMINAL, BATAS_NOMINAL),
		sumber: teksAman(entri.sumber, 60),
		at: angkaWaktu(entri.at),
	}));
}

/** Proyeksi investasi simulasi. Mengembalikan objek tanpa menulis state. */
export function ekonomiProyeksi(u, hari) {
	const sumber = objekValid(u) ? u : {};
	const lama = angkaAman(hari, 30, 1, 365);
	const depan = coba(() => investasiHarian(sumber, Date.now() + lama * HARI), null);
	const pokok = objekValid(depan) ? saldoAman(depan.pokok) : 0;
	const nilai = objekValid(depan) ? saldoAman(depan.nilai) : 0;
	const tabungan = saldoAman(sumber.tabungan);
	return {
		hari: lama,
		pokok,
		nilai,
		untung: angkaAman(nilai - pokok, 0, -BATAS_NOMINAL, BATAS_NOMINAL),
		tabungan,
		total: angkaAman(tabungan + nilai, 0, 0, BATAS_NOMINAL),
		keterangan: "Proyeksi simulasi satu persen per hari, tanpa perubahan saldo.",
	};
}

/** Daftar utang satu jid. Mengembalikan larik maksimal sepuluh entri. */
export function ekonomiUtang(db, jid) {
	const id = teksAman(jid, BATAS_JID);
	if (!id || !objekValid(db)) return [];
	const hasil = [];
	const ruang = objekPeta(ambilPeta(db, "utangV25"), id);
	if (ruang) {
		for (const entri of Object.values(ruang).slice(0, BATAS)) {
			if (!objekValid(entri)) continue;
			hasil.push({
				nama: teksAman(entri.nama, 40),
				sisa: saldoAman(entri.sisa),
				at: angkaWaktu(entri.at),
			});
		}
	}
	if (!hasil.length) {
		const sisa = saldoAman(objekPeta(db.users, id)?.utang);
		if (sisa > 0) hasil.push({ nama: "Utang", sisa, at: 0 });
	}
	return hasil.slice(0, BATAS);
}

/** Ringkasan polis asuransi satu jid. Tidak menyentuh saldo. */
export function ekonomiAsuransi(db, jid) {
	const list = coba(() => asuransiPolis(db, jid), []);
	const polis = Array.isArray(list)
		? list.slice(0, BATAS).filter(objekValid).map((entri) => ({
			id: teksAman(entri.id, 40),
			jenis: teksAman(entri.jenis, 40),
			nama: teksAman(entri.nama, 80),
			premi: saldoAman(entri.premi),
			nilai: saldoAman(entri.nilai),
			aktif: entri.aktif === true,
			klaim: entri.klaim === true,
			at: angkaWaktu(entri.at),
		}))
		: [];
	return {
		polis,
		jumlah: polis.length,
		aktif: polis.filter((entri) => entri.aktif).length,
		premi: angkaAman(polis.reduce((n, entri) => n + entri.premi, 0), 0, 0, BATAS_NOMINAL),
		nilai: angkaAman(polis.reduce((n, entri) => n + entri.nilai, 0), 0, 0, BATAS_NOMINAL),
		keterangan: "Polis dibaca dari state, tanpa perubahan saldo.",
	};
}

/** Ringkasan pajak satu jid beserta simulasi tanpa penulisan. */
export function ekonomiPajak(db, jid) {
	const list = coba(() => pajakRiwayat(db, jid), []);
	const riwayat = Array.isArray(list)
		? list.slice(0, BATAS).filter(objekValid).map((entri) => ({
			id: teksAman(entri.id, 40),
			nominal: saldoAman(entri.nominal),
			at: angkaWaktu(entri.at),
		}))
		: [];
	const dibayar = angkaAman(riwayat.reduce((n, entri) => n + entri.nominal, 0), 0, 0, BATAS_NOMINAL);
	const simulasi = coba(() => pajakSimulasi(dibayar), null);
	return {
		riwayat,
		dibayar,
		jumlah: riwayat.length,
		simulasi: objekValid(simulasi)
			? {
				nominal: saldoAman(simulasi.nominal),
				pajak: saldoAman(simulasi.pajak),
				total: saldoAman(simulasi.total),
				persen: angkaAman(simulasi.persen, 0, 0, 100),
			}
			: null,
		keterangan: "Simulasi hanya menghitung, tanpa perubahan saldo.",
	};
}

/** Ringkasan koperasi satu chat untuk satu jid. Maksimal sepuluh koperasi. */
export function ekonomiKoperasi(db, chat, jid) {
	const ruang = String(chat ?? "").slice(0, 120);
	const id = teksAman(jid, BATAS_JID);
	const kosong = { daftar: [], jumlah: 0, simpanan: 0, pinjaman: 0, keterangan: "Data koperasi tidak tersedia." };
	if (!objekValid(db) || !ruang) return kosong;
	const peta = ambilPeta(db, "koperasi");
	if (!objekValid(peta)) return kosong;
	const daftar = [];
	for (const [kunci, k] of Object.entries(peta).slice(0, 100)) {
		if (!objekValid(k) || String(k.chat ?? "") !== ruang) continue;
		const punya = (Array.isArray(k.anggota) && k.anggota.includes(id))
			|| Boolean(objekPeta(k.simpanan, id))
			|| Boolean(objekPeta(k.pinjaman, id));
		if (!punya) continue;
		const rekap = coba(() => koperasiRekap(k), []);
		const baris = Array.isArray(rekap)
			? rekap.slice(0, BATAS).filter(objekValid).map((entri) => ({
				jid: teksAman(entri.jid, BATAS_JID),
				simpanan: saldoAman(entri.simpanan),
				pinjaman: saldoAman(entri.pinjaman),
			}))
			: [];
		const milik = baris.find((entri) => entri.jid === id) || { simpanan: 0, pinjaman: 0 };
		daftar.push({
			kunci: teksAman(kunci, 80),
			nama: teksAman(k.nama, 40),
			anggota: angkaAman(Array.isArray(k.anggota) ? k.anggota.length : 0, 0, 0, BATAS_NOMINAL),
			simpanan: milik.simpanan,
			pinjaman: milik.pinjaman,
			rekap: baris,
		});
		if (daftar.length >= BATAS) break;
	}
	return {
		daftar,
		jumlah: daftar.length,
		simpanan: angkaAman(daftar.reduce((n, entri) => n + entri.simpanan, 0), 0, 0, BATAS_NOMINAL),
		pinjaman: angkaAman(daftar.reduce((n, entri) => n + entri.pinjaman, 0), 0, 0, BATAS_NOMINAL),
		keterangan: "Data koperasi dibaca dari state, tanpa perubahan saldo.",
	};
}

/** Rekap gabungan satu jid dari saldo, utang, asuransi, pajak, dan mutasi. */
export function ekonomiRekap(db, jid) {
	const id = teksAman(jid, BATAS_JID);
	const u = objekValid(db) ? objekPeta(db.users, id) : null;
	const ringkas = ekonomiRingkas(u || {});
	const utang = ekonomiUtang(db, id);
	const asuransi = ekonomiAsuransi(db, id);
	const pajak = ekonomiPajak(db, id);
	const transaksi = FIELD.reduce((n, field) => n + coba(() => riwayatTransaksi(db, field, BATAS), []).length, 0);
	return {
		jid: id,
		money: ringkas.money,
		limit: ringkas.limit,
		poin: ringkas.poin,
		tabungan: ringkas.tabungan,
		utang: angkaAman(utang.reduce((n, entri) => n + entri.sisa, 0), 0, 0, BATAS_NOMINAL),
		asuransiAktif: asuransi.aktif,
		asuransiPremi: asuransi.premi,
		pajakDibayar: pajak.dibayar,
		transaksi: angkaAman(transaksi, 0, 0, BATAS_NOMINAL),
		total: ringkas.total,
		keterangan: "Rekap dibaca dari state, tanpa perubahan saldo.",
	};
}
