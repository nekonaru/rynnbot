// Laporan dan pencarian Rynn v32. Modul murni tanpa efek samping saat import.
// Pencarian dibatasi sepuluh entri dan ekspor paling banyak 2000 karakter.

import { cariCommand } from "../command-registry.js";
import { dataCari } from "../v30/data.js";
import { daftarModul } from "../data-facade.js";
import { izin, ringkasan } from "../v24/indeks.js";
import { stateUkuran } from "../v30/state.js";
import { antreanStatistik } from "../v30/antrean.js";
import { waktuLokal } from "../v30/waktu.js";

const BATAS = 10;
const BATAS_EKSPOR = 2000;
const BATAS_LOG = 200;
const HARI = 86400000;
const PERIODE = ["harian", "mingguan", "bulanan"];

function objek(nilai) {
	return nilai !== null && typeof nilai === "object" && !Array.isArray(nilai);
}

function teks(nilai, maksimal = 120) {
	return String(nilai ?? "")
		.replace(/[\u0000-\u001f\u007f]/g, " ")
		.trim()
		.slice(0, maksimal);
}

function kunci(nilai, maksimal = 80) {
	return teks(nilai, maksimal).toLowerCase();
}

function angka(nilai, bawaan = 0) {
	if (typeof nilai !== "number" && typeof nilai !== "string" && typeof nilai !== "bigint") return bawaan;
	const n = Number(nilai);
	return Number.isSafeInteger(n) && n >= 0 ? n : bawaan;
}

function angkaBertanda(nilai) {
	if (typeof nilai !== "number" && typeof nilai !== "string" && typeof nilai !== "bigint") return 0;
	const n = Number(nilai);
	return Number.isSafeInteger(n) ? n : 0;
}

function waktu(nilai) {
	if (typeof nilai !== "number" && typeof nilai !== "string" && typeof nilai !== "bigint") return 0;
	const n = Number(nilai);
	return Number.isSafeInteger(n) && n > 0 && n < 4102444800000 ? n : 0;
}

function aman(fn, bawaan) {
	try {
		return fn();
	} catch {
		return bawaan;
	}
}

function potong(daftar) {
	return Array.isArray(daftar) ? daftar.slice(0, BATAS) : [];
}

function tanggal(ms) {
	const d = new Date(waktu(ms) || Date.now());
	return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function rentang(periode, sekarang) {
	const t = waktu(sekarang) || Date.now();
	const d = new Date(t);
	const tahun = d.getFullYear();
	const bulan = d.getMonth();
	let awal;
	let akhir;
	let label;
	if (periode === "mingguan") {
		akhir = new Date(tahun, bulan, d.getDate() + 1).getTime();
		awal = akhir - 7 * HARI;
		label = `${tanggal(awal)} sampai ${tanggal(akhir - HARI)}`;
	} else if (periode === "bulanan") {
		awal = new Date(tahun, bulan, 1).getTime();
		akhir = new Date(tahun, bulan + 1, 1).getTime();
		label = `${tahun}-${String(bulan + 1).padStart(2, "0")}`;
	} else {
		awal = new Date(tahun, bulan, d.getDate()).getTime();
		akhir = new Date(tahun, bulan, d.getDate() + 1).getTime();
		label = tanggal(t);
	}
	return { periode: label, awal: waktu(awal), akhir: waktu(akhir) };
}

function ambilUser(db, jid) {
	const id = teks(jid, 120);
	if (!id || !objek(db)) return null;
	const pengguna = objek(db.users) ? db.users : {};
	const u = pengguna[id];
	return objek(u) ? u : null;
}

function transaksi(db, jid, awal, akhir) {
	const id = teks(jid, 120);
	if (!id || !objek(db)) return [];
	const log = Array.isArray(db.transaksiLog) ? db.transaksiLog.slice(-BATAS_LOG) : [];
	return log.filter((entri) => {
		if (!objek(entri) || (entri.ke !== id && entri.dari !== id)) return false;
		const tanda = waktu(entri.at);
		return tanda >= awal && tanda < akhir;
	});
}

function entriLog(db, jid, awal, akhir) {
	const id = teks(jid, 120);
	if (!id || !objek(db)) return [];
	const log = Array.isArray(db.logTerstruktur) ? db.logTerstruktur.slice(-BATAS_LOG) : [];
	const hasil = [];
	for (const baris of log) {
		let entri = baris;
		if (typeof baris === "string") {
			try {
				entri = JSON.parse(baris);
			} catch {
				continue;
			}
		}
		if (!objek(entri) || teks(entri.pengirim, 120) !== id) continue;
		const tanda = waktu(entri.waktu ?? entri.at);
		if (tanda < awal || tanda >= akhir) continue;
		hasil.push(entri);
	}
	return hasil;
}

function laporanPeriode(db, jid, periode) {
	const id = teks(jid, 120);
	const { periode: label, awal, akhir } = rentang(periode, Date.now());
	const t = transaksi(db, id, awal, akhir);
	const pesan = entriLog(db, id, awal, akhir);
	const poin = t
		.filter((entri) => entri.field === "poin")
		.reduce((jumlah, entri) => jumlah + angkaBertanda(entri.nominal), 0);
	const hari = new Set(pesan.map((entri) => tanggal(entri.waktu ?? entri.at)));
	const game = pesan.filter((entri) => /quiz|soal|hangman|slot|turnamen|wordle|sudoku|game|tebak/i.test(teks(entri.perintah, 40))).length;
	return {
		periode: label,
		jid: id,
		periodeKunci: periode,
		transaksi: Math.min(t.length, BATAS_LOG),
		poin: angka(poin),
		aktif: Math.min(hari.size, 7),
		pesan: Math.min(pesan.length, BATAS_LOG),
		game: Math.min(game, BATAS_LOG),
		pengguna: Boolean(ambilUser(db, id)),
	};
}

export function laporHarian(db, jid) {
	return laporanPeriode(db, jid, "harian");
}

export function laporMingguan(db, jid) {
	return laporanPeriode(db, jid, "mingguan");
}

export function laporBulanan(db, jid) {
	return laporanPeriode(db, jid, "bulanan");
}

export function laporEkspor(db, jid) {
	const id = teks(jid, 120);
	const h = laporHarian(db, id);
	const m = laporMingguan(db, id);
	const b = laporBulanan(db, id);
	const d = objek(db) ? db : {};
	const baris = [
		"Laporan Rynn v32",
		`- Pengguna: ${id || "-"}`,
		`- Waktu: ${teks(aman(() => waktuLokal().iso, "-"), 40)}`,
		"",
		`Harian ${h.periode}: transaksi ${h.transaksi}, poin ${h.poin}, pesan ${h.pesan}, game ${h.game}`,
		`Mingguan ${m.periode}: transaksi ${m.transaksi}, poin ${m.poin}, hari aktif ${m.aktif}`,
		`Bulanan ${b.periode}: transaksi ${b.transaksi}, poin ${b.poin}, hari aktif ${b.aktif}`,
		`- State: ${angka(aman(() => stateUkuran(d).jumlah, 0))} entri`,
		`- Antrean: ${angka(aman(() => antreanStatistik(d).total, 0))} tugas`,
		`- Otomasi: ${angka(aman(() => ringkasan(d).tugas, 0))} tugas`,
		`- Modul data: ${angka(aman(() => daftarModul().length, 0))}`,
	];
	return baris.join("\n").slice(0, BATAS_EKSPOR);
}

export function cariPerintah(kata) {
	const q = kunci(kata);
	if (!q) return [];
	return potong(aman(() => cariCommand(q), []));
}

export function cariData(kata) {
	const q = kunci(kata);
	if (!q) return [];
	return potong(aman(() => dataCari(q), []));
}

export function cariAksi(nama) {
	const q = kunci(nama);
	if (!q) return [];
	const daftar = aman(() => izin(), []);
	return potong((Array.isArray(daftar) ? daftar : []).filter((entri) => kunci(entri).includes(q)));
}

export function cariSemua(kata) {
	const q = kunci(kata);
	if (!q) return [];
	const hasil = [];
	for (const entri of cariPerintah(q)) hasil.push({ ...entri, kategoriSumber: "perintah" });
	for (const entri of cariData(q)) hasil.push({ ...entri, kategoriSumber: "data" });
	for (const entri of cariAksi(q)) hasil.push({ aksi: entri, kategoriSumber: "aksi" });
	return hasil.slice(0, BATAS);
}
