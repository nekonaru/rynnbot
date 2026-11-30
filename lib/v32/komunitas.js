// Komunitas v32. Ringkasan baca saja dari state grup, proyek, survei, dan reputasi.
// Modul ini tidak menulis state, tidak menghubungi jaringan, dan tidak mengubah db.

import { daftarAdmin, formatPeraturan, aktivitasGrup } from "../v13/grup.js";
import { apresiasiPapan } from "../v14/sosial.js";
import { papanReputasi } from "../v15/reputasi.js";
import { proyekPapan } from "../v15/proyekgrup.js";
import { surveiHasil } from "../v16/survei.js";

const BATAS = 10;
const BATAS_TEKS = 120;
const BATAS_JID = 160;
const BATAS_NOMINAL = 1000000000000;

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

function jidDari(nilai) {
	if (typeof nilai === "string") return teksAman(nilai, BATAS_JID);
	if (!objekValid(nilai)) return "";
	return teksAman(nilai.id ?? nilai.jid ?? nilai.phoneNumber ?? "", BATAS_JID);
}

function anggotaMentah(db, chat, pesertaRuntime = []) {
	const pengaturan = objekPeta(ambilPeta(db, "set"), chat);
	const grup = objekPeta(ambilPeta(db, "groups"), chat);
	const admin = Array.isArray(pengaturan?.admin) ? pengaturan.admin : [];
	const peserta = Array.isArray(grup?.participants) && grup.participants.length ? grup.participants : (Array.isArray(pesertaRuntime) ? pesertaRuntime : []);
	const daftar = [];
	const labelAdmin = admin.map((nilai) => jidDari(nilai)).filter(Boolean);
	for (const nilai of [...admin, ...peserta]) {
		const jid = jidDari(nilai);
		if (!jid || daftar.some((entri) => entri.jid === jid)) continue;
		daftar.push({ jid, admin: labelAdmin.includes(jid) });
		if (daftar.length >= BATAS) break;
	}
	return daftar;
}

function daftarChat(db, kunci, chat) {
	const peta = ambilPeta(db, kunci);
	if (!objekValid(peta)) return [];
	const hasil = [];
	for (const [kunciEntri, entri] of Object.entries(peta).slice(0, 100)) {
		if (!objekValid(entri) || String(entri.chat ?? "") !== chat) continue;
		hasil.push([kunciEntri, entri]);
		if (hasil.length >= BATAS) break;
	}
	return hasil;
}

/** Papan ringkas satu chat. Mengembalikan objek dengan jumlah dan aktivitas. */
export function komunitasPapan(db, chat, pesertaRuntime = []) {
	const ruang = String(chat ?? "").slice(0, 120);
	if (!objekValid(db) || !ruang) return { chat: ruang, aktivitas: [], keterangan: "Data grup tidak tersedia." };
	const admin = coba(() => daftarAdmin(db, chat, []), []);
	const grup = objekPeta(ambilPeta(db, "groups"), chat);
	const aturan = objekValid(grup?.peraturanKategori) ? Object.keys(grup.peraturanKategori).length : 0;
	const apresiasi = coba(() => apresiasiPapan(db, chat), []);
	const aktivitas = [
		["proyek", daftarChat(db, "proyekGrup", ruang).length],
		["survei", daftarChat(db, "survei", ruang).length],
		["apresiasi", Array.isArray(apresiasi) ? apresiasi.length : 0],
	];
	return {
		chat: ruang,
		admin: Array.isArray(admin) ? admin.map((jid) => teksAman(jid, BATAS_JID)).filter(Boolean).length : 0,
		anggota: anggotaMentah(db, chat, pesertaRuntime).length,
		peraturan: angkaAman(aturan, 0, 0, BATAS_NOMINAL),
		apresiasi: Array.isArray(apresiasi) ? apresiasi.length : 0,
		proyek: daftarChat(db, "proyekGrup", ruang).length,
		survei: daftarChat(db, "survei", ruang).length,
		aktivitas: Array.isArray(aktivitas)
			? aktivitas.slice(0, BATAS).map(([nama, jumlah]) => ({
				nama: teksAman(nama, 40),
				jumlah: angkaAman(jumlah, 0, 0, BATAS_NOMINAL),
			}))
			: [],
		ringkasanPeraturan: teksAman(coba(() => formatPeraturan(db, chat), ""), 600),
		keterangan: "Papan dibaca dari state, tanpa penulisan.",
	};
}

/** Daftar anggota satu chat. Mengembalikan larik maksimal sepuluh entri. */
export function komunitasAnggota(db, chat, pesertaRuntime = []) {
	const ruang = String(chat ?? "").slice(0, 120);
	if (!objekValid(db) || !ruang) return [];
	return anggotaMentah(db, chat, pesertaRuntime).slice(0, BATAS);
}

/** Reputasi satu jid beserta peringkat dan status tepercaya. */
export function komunitasReputasi(db, jid) {
	const id = teksAman(jid, BATAS_JID);
	if (!objekValid(db) || !id) return { jid: id, nilai: 0, peringkat: 0, tepercaya: false, keterangan: "Data tidak tersedia." };
	const nilai = angkaAman(ambilPeta(ambilPeta(db, "reputasi"), id), 0, -1000000, 1000000);
	const papan = coba(() => papanReputasi(db), []);
	const indeks = Array.isArray(papan) ? papan.findIndex(([kunci]) => String(kunci) === id) : -1;
	const tepercaya = Array.isArray(db.tepercaya) && db.tepercaya.includes(id);
	return {
		jid: id,
		nilai,
		peringkat: indeks >= 0 ? indeks + 1 : 0,
		tepercaya,
		keterangan: "Reputasi dibaca dari state, tanpa penulisan.",
	};
}

/** Daftar proyek satu chat beserta papan tugas. Maksimal sepuluh proyek. */
export function komunitasProyek(db, chat) {
	const ruang = String(chat ?? "").slice(0, 120);
	if (!objekValid(db) || !ruang) return [];
	return daftarChat(db, "proyekGrup", ruang).map(([kunci, proyek]) => {
		const papan = coba(() => proyekPapan(proyek), []);
		const kolom = Array.isArray(papan)
			? papan.slice(0, BATAS).filter(objekValid).map((gugus) => ({
				status: teksAman(gugus.status, 20),
				tugas: Array.isArray(gugus.tugas)
					? gugus.tugas.slice(0, BATAS).filter(objekValid).map((tugas) => ({
						id: teksAman(tugas.id, 20),
						tugas: teksAman(tugas.tugas, 120),
						status: teksAman(tugas.status, 20),
						dari: teksAman(tugas.dari, BATAS_JID),
					}))
					: [],
			}))
			: [];
		return {
			kunci: teksAman(kunci, 80),
			nama: teksAman(proyek.nama, 40),
			anggota: angkaAman(Array.isArray(proyek.anggota) ? proyek.anggota.length : 0, 0, 0, BATAS_NOMINAL),
			arsip: proyek.arsip === true,
			papan: kolom,
		};
	});
}

/** Daftar survei satu chat beserta hasilnya. Maksimal sepuluh survei. */
export function komunitasSurvei(db, chat) {
	const ruang = String(chat ?? "").slice(0, 120);
	if (!objekValid(db) || !ruang) return [];
	return daftarChat(db, "survei", ruang).map(([kunci, survei]) => {
		const hasil = coba(() => surveiHasil(survei), []);
		const rekap = Array.isArray(hasil)
			? hasil.slice(0, BATAS).map(([opsi, jumlah]) => ({
				opsi: teksAman(opsi, 60),
				jumlah: angkaAman(jumlah, 0, 0, BATAS_NOMINAL),
			}))
			: [];
		return {
			id: teksAman(survei.id ?? kunci, 20),
			judul: teksAman(survei.judul, 120),
			tutup: survei.tutup === true,
			opsi: Array.isArray(survei.opsi) ? survei.opsi.slice(0, BATAS).map((opsi) => teksAman(opsi, 60)) : [],
			jawaban: objekValid(survei.jawaban) ? Object.keys(survei.jawaban).length : 0,
			hasil: rekap,
			at: angkaAman(survei.at, 0, 0, 1000000000000000),
		};
	});
}

/** Daftar apresiasi terbaru satu chat. Maksimal sepuluh entri. */
export function komunitasApresiasi(db, chat) {
	const ruang = String(chat ?? "").slice(0, 120);
	const list = coba(() => apresiasiPapan(db, chat), []);
	if (!Array.isArray(list)) return [];
	return list.slice(-BATAS).filter(objekValid).map((entri) => ({
		dari: teksAman(entri.dari, BATAS_JID),
		target: teksAman(entri.target, BATAS_JID),
		teks: teksAman(entri.teks, 200),
		at: angkaAman(entri.at, 0, 0, 1000000000000000),
	}));
}

/** Peraturan grup satu chat. Mengembalikan objek berisi daftar dan teks siap tampil. */
export function komunitasAturan(db, chat) {
	const ruang = String(chat ?? "").slice(0, 120);
	const grup = objekPeta(ambilPeta(db, "groups"), chat);
	const peta = objekValid(grup?.peraturanKategori) ? grup.peraturanKategori : {};
	const daftar = Object.entries(peta).slice(0, BATAS).map(([kategori, aturan]) => ({
		kategori: teksAman(kategori, 30),
		aturan: teksAman(aturan, 500),
	}));
	return {
		chat: ruang,
		daftar,
		jumlah: daftar.length,
		teks: coba(() => formatPeraturan(db, chat), "(belum ada peraturan)"),
		keterangan: "Peraturan dibaca dari state, tanpa penulisan.",
	};
}

/** Statistik komunitas satu chat. Semua angka berasal dari state yang dibaca. */
export function komunitasStatistik(db, chat, pesertaRuntime = []) {
	const anggota = komunitasAnggota(db, chat, pesertaRuntime);
	const proyek = komunitasProyek(db, chat);
	const survei = komunitasSurvei(db, chat);
	const apresiasi = komunitasApresiasi(db, chat);
	const aturan = komunitasAturan(db, chat);
	const papan = komunitasPapan(db, chat, pesertaRuntime);
	const tugas = proyek.reduce((n, entri) => n + entri.papan.reduce((a, gugus) => a + gugus.tugas.length, 0), 0);
	const jawaban = survei.reduce((n, entri) => n + entri.jawaban, 0);
	return {
		chat: String(chat ?? "").slice(0, 120),
		anggota: anggota.length,
		admin: anggota.filter((entri) => entri.admin).length,
		aturan: aturan.jumlah,
		proyek: proyek.length,
		tugas: angkaAman(tugas, 0, 0, BATAS_NOMINAL),
		survei: survei.length,
		jawaban: angkaAman(jawaban, 0, 0, BATAS_NOMINAL),
		apresiasi: apresiasi.length,
		aktivitas: papan.aktivitas.length,
		total: angkaAman(anggota.length + proyek.length + survei.length + apresiasi.length + aturan.jumlah, 0, 0, BATAS_NOMINAL),
		keterangan: "Statistik dibaca dari state, tanpa penulisan.",
	};
}
