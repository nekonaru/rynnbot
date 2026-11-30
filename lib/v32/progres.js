// Progres v32. Modul murni tanpa efek samping saat import.
// Menggabungkan skor, level, quest, prestasi, dan poin dari modul existing.
// State ringkas disimpan di u.progresV32 dan db.progresV32, masing-masing dua puluh entri.
// Setiap klaim poin memakai ubahSaldo dari transaksi dan menolak klaim ganda.

import { ubahSaldo } from "../transaksi.js";
import { skorProgres, hitungLevel } from "../handler/progres.js";
import { questLihat, questHadiah, questStatistik, questPapan } from "../v30/quest.js";
import { cekPrestasi, papanPrestasi, levelPapan } from "../v28/prestasi.js";
import { identitasLihat, identitasPapan } from "../v31/identitas.js";
import { papanPoin } from "../v15/poin.js";
import { papanUmum, papanKuis, papanKontribusi } from "../v16/papan.js";

const BATAS = 20;
const BATAS_TEKS = 120;
const BATAS_NAMA = 40;
const BATAS_JID = 160;
const BATAS_ANGKA = 1000000000;
const BATAS_WAKTU = 1000000000000000;

const TARGET = [
	{ kunci: "pemula", nama: "Langkah Pertama", syarat: 1, poin: 5 },
	{ kunci: "pembelajar", nama: "Pembelajar", syarat: 5, poin: 10 },
	{ kunci: "penjawab", nama: "Penjawab", syarat: 10, poin: 15 },
	{ kunci: "perajin", nama: "Perajin", syarat: 25, poin: 25 },
	{ kunci: "ahli", nama: "Ahli", syarat: 50, poin: 50 },
];

function objek(nilai) {
	return nilai !== null && typeof nilai === "object" && !Array.isArray(nilai);
}

function teks(nilai, batas = BATAS_TEKS) {
	return String(nilai ?? "")
		.replace(/[\u0000-\u001f\u007f]/g, " ")
		.trim()
		.slice(0, batas);
}

function angka(nilai, bawaan = 0, minimum = 0, maximum = BATAS_ANGKA) {
	if (nilai === null || nilai === undefined || typeof nilai === "boolean") return bawaan;
	const n = Number(nilai);
	if (!Number.isFinite(n)) return bawaan;
	return Math.min(maximum, Math.max(minimum, Math.round(n)));
}

function waktu(nilai) {
	const n = Number(nilai);
	return Number.isSafeInteger(n) && n > 0 && n < BATAS_WAKTU ? n : 0;
}

function jidBersih(nilai) {
	return teks(nilai, BATAS_JID).replace(/^@/, "");
}

function pokokJid(nilai) {
	return jidBersih(nilai).split("@")[0];
}

function amanU(u) {
	return objek(u) ? u : {};
}

function salinRiwayat(entri) {
	const e = objek(entri) ? entri : {};
	return {
		kunci: teks(e.kunci, BATAS_NAMA),
		nama: teks(e.nama, BATAS_NAMA),
		poin: angka(e.poin),
		jid: jidBersih(e.jid),
		at: waktu(e.at),
	};
}

function bacaKeadaan(u) {
	const ruang = objek(u) && objek(u.progresV32) ? u.progresV32 : {};
	const klaim = Array.isArray(ruang.klaim)
		? ruang.klaim.map((x) => teks(x, BATAS_NAMA)).filter(Boolean).slice(-BATAS)
		: [];
	const riwayat = Array.isArray(ruang.riwayat)
		? ruang.riwayat.filter(objek).slice(-BATAS).map(salinRiwayat)
		: [];
	return { klaim, riwayat };
}

function tulisKeadaan(u) {
	if (!objek(u)) return null;
	if (!objek(u.progresV32)) u.progresV32 = {};
	const ruang = u.progresV32;
	ruang.klaim = bacaKeadaan(u).klaim;
	ruang.riwayat = bacaKeadaan(u).riwayat;
	return ruang;
}

function bacaLog(db) {
	const ruang = objek(db) && objek(db.progresV32) ? db.progresV32 : {};
	return Array.isArray(ruang.riwayat)
		? ruang.riwayat.filter(objek).slice(-BATAS).map(salinRiwayat)
		: [];
}

function tulisLog(db, entri) {
	if (!objek(db)) return;
	if (!objek(db.progresV32)) db.progresV32 = {};
	const daftar = bacaLog(db);
	daftar.push(salinRiwayat(entri));
	db.progresV32.riwayat = daftar.slice(-BATAS);
}

function daftarTarget(u) {
	const sumber = amanU(u);
	const skor = angka(skorProgres(sumber));
	const diklaim = new Set(bacaKeadaan(sumber).klaim);
	return TARGET.map((t) => ({
		kunci: t.kunci,
		nama: t.nama,
		syarat: t.syarat,
		skor: t.syarat,
		poin: t.poin,
		tercapai: skor >= t.syarat,
		diklaim: diklaim.has(t.kunci),
	}));
}

/** Ringkasan progres gabungan tanpa mengubah state. */
export function progresLihat(u, db) {
	const sumber = amanU(u);
	const level = hitungLevel(sumber);
	const quest = questLihat(sumber);
	const prestasi = cekPrestasi(sumber);
	const target = daftarTarget(sumber);
	const keadaan = bacaKeadaan(sumber);
	const log = bacaLog(db);
	return {
		skor: angka(skorProgres(sumber)),
		level: angka(level.level, 1, 1, BATAS_ANGKA),
		poin: angka(sumber.poin),
		quest: {
			total: angka(quest.total),
			siap: Array.isArray(quest.siap) ? quest.siap.length : 0,
			selesai: quest.harian.filter((q) => q.selesai).length + quest.mingguan.filter((q) => q.selesai).length,
		},
		prestasi: {
			total: prestasi.length,
			dimiliki: prestasi.filter((p) => p.dimiliki).length,
			baru: prestasi.filter((p) => p.baru).length,
		},
		target: {
			total: target.length,
			tercapai: target.filter((t) => t.tercapai).length,
			diklaim: keadaan.klaim.length,
		},
		riwayat: keadaan.riwayat.length,
		klaimGlobal: log.length,
	};
}

/** Rincian komponen skor, quest, prestasi, dan kursus. */
export function progresRincian(u) {
	const sumber = amanU(u);
	const quest = questLihat(sumber);
	const prestasi = cekPrestasi(sumber);
	const identitas = identitasLihat(sumber);
	const aktif = objek(sumber.kursusAktif) ? sumber.kursusAktif : null;
	const selesai = Array.isArray(sumber.kursusSelesai)
		? sumber.kursusSelesai.map((x) => teks(x, BATAS_NAMA)).filter(Boolean).slice(-BATAS)
		: [];
	return {
		skor: angka(skorProgres(sumber)),
		level: hitungLevel(sumber),
		poin: angka(sumber.poin),
		komponen: [
			{ nama: "Belajar", jumlah: angka(sumber.skorBelajar) },
			{ nama: "Soal benar", jumlah: angka(sumber.soal?.benar) },
			{ nama: "Koleksi", jumlah: Array.isArray(sumber.koleksi) ? sumber.koleksi.length : 0 },
		],
		quest: {
			harian: quest.harian.slice(0, BATAS),
			mingguan: quest.mingguan.slice(0, BATAS),
			siap: quest.siap.slice(0, BATAS),
		},
		prestasi: prestasi.filter((p) => p.dimiliki).slice(0, BATAS),
		kursus: {
			aktif: aktif ? { nama: teks(aktif.nama, BATAS_NAMA), indek: angka(aktif.indek) } : null,
			selesai,
		},
		identitas: { nama: teks(identitas.nama, BATAS_NAMA), bidang: Object.keys(identitas.bidang || {}).length },
	};
}

/** Daftar target progres beserta status pencapaian dan klaim. */
export function progresTarget(u) {
	return daftarTarget(u);
}

/** Daftar hadiah quest dan hadiah target yang tersedia untuk pengguna. */
export function progresHadiah(u) {
	const sumber = amanU(u);
	const dariQuest = questHadiah().slice(0, BATAS).map((h) => ({
		nama: teks(h.nama, BATAS_NAMA),
		poin: angka(h.poin),
		sumber: "quest",
		tersedia: true,
	}));
	const dariTarget = daftarTarget(sumber).map((t) => ({
		nama: t.nama,
		poin: t.poin,
		sumber: "target",
		tersedia: t.tercapai && !t.diklaim,
	}));
	return [...dariQuest, ...dariTarget].slice(0, BATAS);
}

/** Klaim target pertama yang siap. Poin diberikan lewat ubahSaldo. */
export function progresKlaim(u, db, jid) {
	const id = jidBersih(jid);
	const dasar = { ok: false, jid: id, kunci: "", nama: "", poin: 0, total: 0, alasan: "" };
	if (!objek(u) || !objek(db) || !id) {
		return { ...dasar, alasan: "Data tidak lengkap." };
	}
	const target = daftarTarget(u).find((t) => t.tercapai && !t.diklaim);
	if (!target) {
		return { ...dasar, alasan: "Tidak ada target yang siap diklaim." };
	}
	const ruang = tulisKeadaan(u);
	if (!ruang) {
		return { ...dasar, alasan: "State pengguna tidak valid." };
	}
	if (ruang.klaim.includes(target.kunci)) {
		return { ...dasar, kunci: target.kunci, nama: target.nama, alasan: "Target sudah diklaim." };
	}
	const mutasi = ubahSaldo(db, id, "poin", target.poin, `progres:${target.kunci}`);
	if (!mutasi) {
		return { ...dasar, kunci: target.kunci, nama: target.nama, alasan: "Klaim gagal." };
	}
	const entri = {
		kunci: target.kunci,
		nama: target.nama,
		poin: target.poin,
		jid: id,
		at: Date.now(),
	};
	ruang.klaim.push(target.kunci);
	ruang.klaim = ruang.klaim.slice(-BATAS);
	ruang.riwayat.push(salinRiwayat(entri));
	ruang.riwayat = ruang.riwayat.slice(-BATAS);
	tulisLog(db, entri);
	return {
		ok: true,
		jid: id,
		kunci: target.kunci,
		nama: target.nama,
		poin: target.poin,
		total: angka(mutasi.akhir),
		diklaim: ruang.klaim.length,
		alasan: "",
	};
}

/** Papan progres terpadu dari seluruh papan modul existing. */
export function progresPapan(db) {
	if (!objek(db)) return [];
	const peta = new Map();
	const ambil = (jid) => {
		const id = pokokJid(jid);
		if (!id) return null;
		if (!peta.has(id)) {
			peta.set(id, { jid: id, total: 0, poin: 0, skor: 0, prestasi: 0, quest: 0, level: 0, juara: 0 });
		}
		return peta.get(id);
	};
	const tambah = (daftar, beri) => {
		for (const entri of daftar) {
			const e = ambil(entri.jid);
			if (e) e.total += angka(beri(entri));
		}
	};
	tambah(papanUmum(db), (x) => x.nilai);
	tambah(papanPoin(db), (x) => x.poin);
	tambah(papanKuis(db), (x) => x.nilai);
	tambah(papanKontribusi(db), (x) => x.nilai);
	for (const x of papanPrestasi(db)) {
		const e = ambil(x.jid);
		if (e) {
			e.prestasi = angka(x.jumlah);
			e.total += e.prestasi * 10;
		}
	}
	for (const x of levelPapan(db)) {
		const e = ambil(x.jid);
		if (e) {
			e.level = angka(x.level, 1);
			e.poin = angka(x.poin);
			e.total += e.poin + e.level * 5;
		}
	}
	for (const x of questPapan(db)) {
		const e = ambil(x.jid);
		if (e) {
			e.quest = angka(x.poin);
			e.total += e.quest;
		}
	}
	for (const x of identitasPapan(db)) {
		const e = ambil(x.jid);
		if (e) {
			e.skor = angka(x.skor);
			e.total += e.skor;
		}
	}
	const log = bacaLog(db);
	for (const entri of log) {
		const e = ambil(entri.jid);
		if (e) e.juara += 1;
	}
	return [...peta.values()]
		.map((e) => ({ ...e, total: angka(e.total) }))
		.filter((e) => e.total > 0)
		.sort((a, b) => b.total - a.total || a.jid.localeCompare(b.jid))
		.slice(0, BATAS);
}

/** Riwayat klaim pengguna, disalin dari state agar aman dibaca. */
export function progresRiwayat(u) {
	return bacaKeadaan(amanU(u)).riwayat;
}

/** Statistik progres pengguna dari modul existing. */
export function progresStatistik(u) {
	const sumber = amanU(u);
	const level = hitungLevel(sumber);
	const quest = questStatistik(sumber);
	const prestasi = cekPrestasi(sumber);
	const target = daftarTarget(sumber);
	const keadaan = bacaKeadaan(sumber);
	return {
		skor: angka(skorProgres(sumber)),
		level: angka(level.level, 1, 1, BATAS_ANGKA),
		poin: angka(sumber.poin),
		komponen: {
			belajar: angka(sumber.skorBelajar),
			soal: angka(sumber.soal?.benar),
			koleksi: Array.isArray(sumber.koleksi) ? sumber.koleksi.length : 0,
		},
		quest,
		prestasi: {
			total: prestasi.length,
			dimiliki: prestasi.filter((p) => p.dimiliki).length,
			baru: prestasi.filter((p) => p.baru).length,
		},
		target: {
			total: target.length,
			tercapai: target.filter((t) => t.tercapai).length,
			diklaim: keadaan.klaim.length,
		},
		hadiah: questHadiah().length,
		riwayat: keadaan.riwayat.length,
	};
}
