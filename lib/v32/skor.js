// Skor v32. Modul murni tanpa efek samping saat import.
// Menyatukan skor dari modul existing tanpa menulis uang atau saldo.
// Setiap hasil berupa objek, array, atau null. Angka divalidasi dan daftar dibatasi dua puluh entri.

import { hitungLevel } from "../handler/progres.js";
import { aktivitasTerpadu, skorGameTerpadu, normJid, papanJuara } from "../v20/integrasi.js";
import { cekPrestasi, papanPrestasi, levelPapan } from "../v28/prestasi.js";
import { questStatistik, questPapan } from "../v30/quest.js";
import { papanPoin } from "../v15/poin.js";
import { papanUmum, papanKuis } from "../v16/papan.js";
import { identitasPapan } from "../v31/identitas.js";
import { ligaTransfer as ligaTransferV12 } from "../v12/kompetisi.js";
import { klasemen as klasemenMesin } from "../turnamen-mesin.js";

const BATAS = 20;
const BATAS_TEKS = 120;
const BATAS_NAMA = 40;
const BATAS_CHAT = 60;
const BATAS_JID = 160;
const BATAS_ANGKA = 1000000000;
const BATAS_WAKTU = 4102444800000;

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

function pokokJid(nilai) {
	return teks(nilai, BATAS_JID).replace(/^@/, "").split("@")[0];
}

function ligaDari(db, chat) {
	const entri = objek(db?.kompetisiV12?.[chat]);
	if (!entri) return null;
	return objek(entri.liga?.[chat]) ? entri.liga[chat] : null;
}

/** Daftar sumber skor milik satu pengguna. */
export function skorSumber(u) {
	const sumber = objek(u) ? u : {};
	const aktivitas = aktivitasTerpadu(sumber);
	const game = skorGameTerpadu(objek(sumber.hit) ? sumber.hit : {});
	const dasar = [
		{ nama: "Poin", jumlah: angka(aktivitas.poin) },
		{ nama: "Belajar", jumlah: angka(aktivitas.skorBelajar) },
		{ nama: "Koleksi", jumlah: angka(aktivitas.koleksi) },
		{ nama: "Lencana", jumlah: angka(aktivitas.badge) },
		{ nama: "Riwayat", jumlah: angka(aktivitas.riwayat) },
		{ nama: "Soal benar", jumlah: angka(sumber.soal?.benar) },
	];
	return [...dasar, ...game]
		.map((x) => ({ nama: teks(x.nama, BATAS_NAMA), jumlah: angka(x.jumlah) }))
		.filter((x) => x.nama && x.jumlah > 0)
		.sort((a, b) => b.jumlah - a.jumlah || a.nama.localeCompare(b.nama))
		.slice(0, BATAS);
}

/** Skor gabungan satu jid dari seluruh modul existing. */
export function skorGabungan(db, jid) {
	const id = pokokJid(jid);
	if (!id || !objek(db) || !objek(db.users?.[id])) return null;
	const u = db.users[id];
	const sumber = skorSumber(u);
	const level = hitungLevel(u);
	const quest = questStatistik(u);
	const juara = papanJuara(db).filter((j) => pokokJid(j.juara) === id);
	const prestasi = cekPrestasi(u).filter((p) => p.dimiliki).length;
	return {
		jid: id,
		jidLengkap: normJid(id),
		total: angka(sumber.reduce((n, x) => n + x.jumlah, 0)),
		sumber,
		level: angka(level.level, 1, 1, BATAS_ANGKA),
		skor: angka(level.skor),
		poin: angka(u.poin),
		juara: juara.length,
		prestasi,
		quest: {
			selesai: angka(quest.selesai),
			siap: angka(quest.siap),
			poin: angka(quest.poin),
			level: angka(quest.level, 1, 1, BATAS_ANGKA),
		},
	};
}

/** Papan skor terpadu dari semua papan modul existing. */
export function skorPapanTerpadu(db) {
	if (!objek(db)) return [];
	const peta = new Map();
	const ambil = (jid) => {
		const id = pokokJid(jid);
		if (!id) return null;
		if (!peta.has(id)) {
			peta.set(id, {
				jid: id,
				nama: "",
				total: 0,
				poin: 0,
				skor: 0,
				prestasi: 0,
				quest: 0,
				level: 0,
				juara: 0,
			});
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
			e.nama = teks(x.nama, BATAS_NAMA);
			e.skor = angka(x.skor);
			e.total += e.skor;
		}
	}
	for (const x of papanJuara(db)) {
		const e = ambil(x.juara);
		if (e) {
			e.juara += 1;
			e.total += 20;
		}
	}
	return [...peta.values()]
		.map((e) => ({ ...e, total: angka(e.total) }))
		.filter((e) => e.total > 0)
		.sort((a, b) => b.total - a.total || a.jid.localeCompare(b.jid))
		.slice(0, BATAS);
}

/** Skor musim berjalan untuk satu jid dari data turnamen, prestasi, dan quest. */
export function skorMusim(db, jid) {
	const id = pokokJid(jid);
	if (!id || !objek(db)) return null;
	const daftarJuara = papanJuara(db).filter((j) => pokokJid(j.juara) === id);
	const prestasi = papanPrestasi(db).find((x) => pokokJid(x.jid) === id);
	const quest = questPapan(db).find((x) => pokokJid(x.jid) === id);
	const level = levelPapan(db).find((x) => pokokJid(x.jid) === id);
	if (!daftarJuara.length && !prestasi && !quest && !level) return null;
	const jumlahPrestasi = angka(prestasi?.jumlah);
	const poinQuest = angka(quest?.poin);
	const poinLevel = angka(level?.poin);
	return {
		jid: id,
		musim: new Date().getFullYear(),
		juara: daftarJuara.length,
		prestasi: jumlahPrestasi,
		questPoin: poinQuest,
		questSelesai: angka(quest?.selesai),
		level: angka(level?.level, 1, 1, BATAS_ANGKA),
		poin: poinLevel,
		total: angka(daftarJuara.length * 20 + jumlahPrestasi * 10 + poinQuest + poinLevel),
		daftarJuara: daftarJuara.slice(0, BATAS).map((j) => ({
			nama: teks(j.nama, BATAS_NAMA),
			mode: teks(j.mode, 20),
			at: waktu(j.at),
		})),
	};
}

/** Klasemen liga dari state kompetisi existing, dibaca tanpa mengubah db. */
export function ligaKlasemen(db, chat) {
	const c = teks(chat, BATAS_CHAT);
	if (!c) return [];
	const liga = ligaDari(db, c);
	if (!liga) return [];
	const skor = objek(liga.skor) ? liga.skor : {};
	const state = {
		klasemen: Object.fromEntries(
			Object.entries(skor)
				.filter(([nama]) => teks(nama, BATAS_NAMA))
				.map(([nama, nilai]) => [nama, {
					poin: angka(nilai),
					skor: 0,
					menang: 0,
					kalah: 0,
					seri: 0,
				}]),
		),
	};
	return klasemenMesin(state).slice(0, BATAS).map((x) => ({
		nama: teks(x.nama, BATAS_NAMA),
		poin: angka(x.poin),
		skor: angka(x.skor),
		menang: angka(x.menang),
		kalah: angka(x.kalah),
		seri: angka(x.seri),
	}));
}

/** Jadwal liga dari state kompetisi existing, dibaca tanpa mengubah db. */
export function ligaJadwal(db, chat) {
	const c = teks(chat, BATAS_CHAT);
	if (!c) return [];
	const liga = ligaDari(db, c);
	if (!liga) return [];
	const daftar = Array.isArray(liga.jadwal) ? liga.jadwal : [];
	return daftar.slice(-BATAS)
		.map((j) => ({
			lawan: teks(objek(j) ? j.lawan : j, BATAS_NAMA),
			waktu: teks(objek(j) ? j.waktu : "", BATAS_NAMA),
		}))
		.filter((j) => j.lawan || j.waktu);
}

/** Transfer anggota liga memakai modul kompetisi existing. Tidak menyentuh uang. */
export function ligaTransfer(db, chat, dari, ke, nama) {
	const c = teks(chat, BATAS_CHAT);
	const a = teks(dari, BATAS_NAMA).replace(/^@/, "");
	const b = teks(ke, BATAS_NAMA).replace(/^@/, "");
	const p = teks(nama, BATAS_NAMA).replace(/^@/, "");
	const dasar = { ok: false, chat: c, dari: a, ke: b, nama: p, anggota: {}, alasan: "" };
	if (!c || !a || !b || !p || a === b) {
		return { ...dasar, alasan: "Data transfer tidak lengkap." };
	}
	let hasil = null;
	try {
		const salinan = JSON.parse(JSON.stringify(objek(db) ? db : {}));
		hasil = ligaTransferV12(salinan, c, a, b, p);
	} catch {
		hasil = null;
	}
	if (!hasil) {
		return { ...dasar, alasan: "Liga atau anggota tidak ditemukan." };
	}
	const anggota = Object.fromEntries(
		Object.entries(objek(hasil.anggota) ? hasil.anggota : {})
			.slice(0, BATAS)
			.map(([tim, daftar]) => [tim, Array.isArray(daftar) ? daftar.length : 0]),
	);
	return { ...dasar, ok: true, anggota, alasan: "" };
}

/** Daftar juara turnamen pada satu chat dari arsip kompetisi existing. */
export function ligaJuara(db, chat) {
	const c = teks(chat, BATAS_CHAT);
	if (!c) return [];
	const ruang = objek(db?.kompetisiV12?.[c]) ? db.kompetisiV12[c] : null;
	if (!ruang) return [];
	const dariArsip = (Array.isArray(ruang.arsip) ? ruang.arsip : [])
		.filter(objek)
		.map((j) => ({
			id: teks(j.id, 20),
			nama: teks(j.nama, BATAS_NAMA),
			juara: teks(j.juara, BATAS_NAMA),
			waktu: waktu(j.waktu),
			status: "arsip",
		}))
		.filter((j) => j.juara);
	const dariAktif = (Array.isArray(ruang.turnamen) ? ruang.turnamen : [])
		.filter(objek)
		.map((t) => ({
			id: teks(t.id, 20),
			nama: teks(t.nama, BATAS_NAMA),
			juara: teks(t.juara, BATAS_NAMA),
			waktu: waktu(t.waktu),
			status: "aktif",
		}))
		.filter((j) => j.juara);
	return [...dariArsip, ...dariAktif].slice(0, BATAS);
}
