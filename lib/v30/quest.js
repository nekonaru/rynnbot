// Quest v30. Modul murni, tanpa efek samping saat import.
// Progres per pengguna di u.questV30 dan agregat di db.questV30.
// Setiap daftar dibatasi dua puluh entri. Klaim poin wajib lewat ubahSaldo.

import { ubahSaldo } from "../transaksi.js";
import { hitungLevel } from "../handler/progres.js";

const BATAS = 20;
const BATAS_TEKS = 120;
const BATAS_WAKTU = 1000000000000000;
const BATAS_POINT = 1000000000;

const HARIAN = [
	{ jenis: "edukasi", nama: "Belajar satu materi", periode: "harian", poin: 10 },
	{ jenis: "game", nama: "Selesaikan satu game", periode: "harian", poin: 10 },
	{ jenis: "harian", nama: "Buka bot hari ini", periode: "harian", poin: 5 },
];

const MINGGUAN = [
	{ jenis: "mingguan-edukasi", nama: "Belajar lima materi", periode: "mingguan", poin: 30 },
	{ jenis: "mingguan-game", nama: "Menang tiga game", periode: "mingguan", poin: 30 },
	{ jenis: "mingguan-sosial", nama: "Ajak teman bermain", periode: "mingguan", poin: 20 },
];

const HADIAH = [
	{ nama: "Stiker Rynn", poin: 50 },
	{ nama: "Badge Kucing", poin: 75 },
	{ nama: "Role Premium", poin: 100 },
];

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

function tanggalHariIni() {
	const d = new Date();
	return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function mingguIni() {
	const d = new Date();
	const awal = new Date(d.getFullYear(), d.getMonth(), d.getDate());
	awal.setDate(awal.getDate() - ((awal.getDay() + 6) % 7));
	return `${awal.getFullYear()}-${String(awal.getMonth() + 1).padStart(2, "0")}-${String(awal.getDate()).padStart(2, "0")}`;
}

function kosongUser() {
	return {
		harian: { tanggal: tanggalHariIni(), progres: {} },
		mingguan: { minggu: mingguIni(), progres: {} },
		diklaim: {},
		poin: 0,
		riwayat: [],
	};
}

function stateUser(u, buat = false) {
	if (!objekValid(u)) return null;
	if (!objekValid(u.questV30)) {
		if (!buat) return kosongUser();
		u.questV30 = kosongUser();
	}
	return u.questV30;
}

function salinState(state) {
	return {
		...state,
		harian: {
			...objekValid(state.harian) ? state.harian : {},
			progres: { ...(objekValid(state.harian?.progres) ? state.harian.progres : {}) },
		},
		mingguan: {
			...objekValid(state.mingguan) ? state.mingguan : {},
			progres: { ...(objekValid(state.mingguan?.progres) ? state.mingguan.progres : {}) },
		},
		diklaim: { ...(objekValid(state.diklaim) ? state.diklaim : {}) },
		riwayat: Array.isArray(state.riwayat) ? state.riwayat.slice(-BATAS).map((e) => ({ ...e })) : [],
	};
}

function segar(state) {
	const hari = tanggalHariIni();
	const minggu = mingguIni();
	if (!objekValid(state.harian) || state.harian.tanggal !== hari) state.harian = { tanggal: hari, progres: {} };
	if (!objekValid(state.mingguan) || state.mingguan.minggu !== minggu) state.mingguan = { minggu, progres: {} };
	if (!objekValid(state.diklaim)) state.diklaim = {};
	if (!Array.isArray(state.riwayat)) state.riwayat = [];
	state.poin = angkaAman(state.poin, 0, 0, BATAS_POINT);
	return state;
}

function stateBaca(u) {
	const dasar = stateUser(u);
	return dasar ? segar(salinState(dasar)) : segar(kosongUser());
}

function definisi(jenis) {
	const kunci = teksAman(jenis, BATAS_TEKS).toLowerCase();
	return [...HARIAN, ...MINGGUAN].find((q) => q.jenis === kunci) || null;
}

function daftarDefinisi(daftar, state) {
	return daftar.slice(0, BATAS).map((q) => ({
		...q,
		selesai: Boolean(state[q.periode].progres[q.jenis]),
		diklaim: Boolean(state.diklaim[q.jenis]),
	}));
}

/** Lihat progres quest pengguna tanpa mengubah state. */
export function questLihat(u) {
	const state = stateBaca(u);
	const harian = daftarDefinisi(HARIAN, state);
	const mingguan = daftarDefinisi(MINGGUAN, state);
	const siap = [...harian, ...mingguan].filter((q) => q.selesai && !q.diklaim).map((q) => q.jenis);
	return {
		harian,
		mingguan,
		siap,
		poin: state.poin,
		riwayat: state.riwayat,
		total: harian.length + mingguan.length,
	};
}

/** Tandai satu quest selesai. Jenis di luar definisi ditolak. */
export function questTandai(u, jenis) {
	const q = definisi(jenis);
	if (!q) return null;
	const state = segar(stateUser(u, true));
	state[q.periode].progres[q.jenis] = true;
	return { jenis: q.jenis, nama: q.nama, periode: q.periode, selesai: true };
}

/** Klaim quest. Poin diberikan hanya lewat tambahPoin dari v15. */
export function questKlaim(u, db, jid, jenis) {
	const q = definisi(jenis);
	const kunciJid = teksAman(jid, BATAS_TEKS);
	if (!q || !objekValid(db) || !kunciJid || !objekValid(u)) return null;
	const state = segar(stateUser(u, true));
	if (!state[q.periode].progres[q.jenis] || state.diklaim[q.jenis]) return null;
	const mutasi = ubahSaldo(db, kunciJid, "poin", q.poin, `quest:${q.jenis}`);
	if (!mutasi) return null;
	state.diklaim[q.jenis] = true;
	state.poin = angkaAman(state.poin + q.poin, 0, 0, BATAS_POINT);
	const entri = { jenis: q.jenis, nama: q.nama, poin: q.poin, jid: kunciJid, at: Date.now() };
	state.riwayat = [...state.riwayat, entri].slice(-BATAS);
	if (!objekValid(db.questV30)) db.questV30 = {};
	if (!objekValid(db.questV30.skor)) db.questV30.skor = {};
	const lama = objekValid(db.questV30.skor[kunciJid]) ? db.questV30.skor[kunciJid] : {};
	const poinLama = angkaAman(lama.poin, 0, 0, BATAS_POINT);
	const selesaiLama = angkaAman(lama.selesai, 0, 0, BATAS_POINT);
	db.questV30.skor[kunciJid] = {
		poin: angkaAman(poinLama + q.poin, 0, 0, BATAS_POINT),
		selesai: angkaAman(selesaiLama + 1, 0, 0, BATAS_POINT),
		at: angkaAman(entri.at, 0, 0, BATAS_WAKTU),
	};
	const kunciSkor = Object.keys(db.questV30.skor);
	for (const kunci of kunciSkor.slice(0, Math.max(0, kunciSkor.length - BATAS))) {
		delete db.questV30.skor[kunci];
	}
	const riwayatDb = Array.isArray(db.questV30.riwayat) ? db.questV30.riwayat : [];
	db.questV30.riwayat = [...riwayatDb, { ...entri }].slice(-BATAS);
	return { ...entri, total: mutasi.akhir };
}

/** Daftar quest harian dari definisi tetap, paling banyak dua puluh entri. */
export function questHarian(u) {
	return daftarDefinisi(HARIAN, stateBaca(u));
}

/** Daftar quest mingguan dari definisi tetap, paling banyak dua puluh entri. */
export function questMingguan(u) {
	return daftarDefinisi(MINGGUAN, stateBaca(u));
}

/** Papan peringkat quest dari agregat db.questV30, paling banyak dua puluh entri. */
export function questPapan(db) {
	const skor = objekValid(db?.questV30) && objekValid(db.questV30.skor) ? db.questV30.skor : {};
	return Object.entries(skor)
		.map(([jid, entri]) => ({
			jid: teksAman(jid, BATAS_TEKS),
			poin: angkaAman(entri?.poin, 0, 0, BATAS_POINT),
			selesai: angkaAman(entri?.selesai, 0, 0, BATAS_POINT),
			at: angkaAman(entri?.at, 0, 0, BATAS_WAKTU),
		}))
		.sort((a, b) => b.poin - a.poin || a.jid.localeCompare(b.jid))
		.slice(0, BATAS);
}

/** Daftar hadiah quest dari definisi tetap, paling banyak dua puluh entri. */
export function questHadiah() {
	return HADIAH.slice(0, BATAS).map((hadiah) => ({ ...hadiah }));
}

/** Statistik quest pengguna. Level diambil dari progres v1. */
export function questStatistik(u) {
	const state = stateBaca(u);
	const harian = HARIAN.filter((q) => state.harian.progres[q.jenis]).length;
	const mingguan = MINGGUAN.filter((q) => state.mingguan.progres[q.jenis]).length;
	const siap = [...questHarian(u), ...questMingguan(u)].filter((q) => q.selesai && !q.diklaim).length;
	return {
		harian,
		mingguan,
		selesai: harian + mingguan,
		siap,
		poin: state.poin,
		riwayat: state.riwayat.length,
		level: hitungLevel(objekValid(u) ? u : {}).level,
	};
}
