// Sosial v27: apresiasi, salam, cerita bersama, siaran lokal, dan papan referral.
// Modul murni tanpa efek samping saat import. Tidak ada pengiriman pesan atau timer otomatis.

import { salamPersonal } from "../v14/sosial.js";
import { referralPapan } from "../v16/undang.js";

const BATAS = 20;
const BATAS_CHAT = 60;
const BATAS_JID = 100;
const BATAS_TEKS = 200;
const BATAS_JUDUL = 120;
const BATAS_ID = 20;
const WAKTU = /^\d{4}-\d{2}-\d{2}([T ]\d{2}:\d{2}(:\d{2}(Z|[+-]\d{2}:\d{2})?)?)?$/;

function objek(nilai) {
	return nilai !== null && typeof nilai === "object" && !Array.isArray(nilai);
}

function teks(nilai, batas) {
	return String(nilai ?? "").trim().slice(0, batas);
}

function kunciChat(chat) {
	return teks(chat, BATAS_CHAT);
}

function jidBersih(jid) {
	return teks(jid, BATAS_JID).replace(/^@/, "");
}

function kumpulan(db, kunci) {
	if (!objek(db)) return null;
	if (!objek(db[kunci])) db[kunci] = {};
	return db[kunci];
}

function daftarChat(peta, chat) {
	if (!objek(peta) || !chat) return null;
	if (!Array.isArray(peta[chat])) peta[chat] = [];
	return peta[chat];
}

function ruangChat(peta, chat) {
	if (!objek(peta)) return false;
	return Array.isArray(peta[chat]) || Object.keys(peta).length < BATAS;
}

function salin(entri) {
	return objek(entri) ? { ...entri } : {};
}

// Jadwal menerima epoch milidetik atau tanggal ISO. Nilai lain ditolak.
function waktuValid(nilai) {
	if (typeof nilai === "number" || (typeof nilai === "string" && /^\d+$/.test(nilai.trim()))) {
		const n = Number(nilai);
		return Number.isSafeInteger(n) && n > 0 ? n : null;
	}
	const s = teks(nilai, 40);
	if (!WAKTU.test(s) || !Number.isFinite(Date.parse(s))) return null;
	return s;
}

function idBaru(peta) {
	let n = 1;
	while (peta[`S${String(n).padStart(3, "0")}`]) n += 1;
	return `S${String(n).padStart(3, "0")}`;
}

export function apresiasiBeriV27(db, chat, dari, target, isiApresiasi) {
	const c = kunciChat(chat);
	const isi = teks(isiApresiasi, BATAS_TEKS);
	if (!c || !isi || !objek(db)) return null;
	const peta = kumpulan(db, "apresiasiV27");
	if (!ruangChat(peta, c)) return null;
	const daftar = daftarChat(peta, c);
	if (!daftar || daftar.length >= BATAS) return null;
	const entri = { dari: jidBersih(dari), target: jidBersih(target), teks: isi, at: Date.now() };
	daftar.push(entri);
	peta[c] = daftar.slice(-BATAS);
	return peta[c].map(salin);
}

export function apresiasiPapanV27(db, chat) {
	const c = kunciChat(chat);
	if (!c || !objek(db?.apresiasiV27)) return [];
	const daftar = Array.isArray(db.apresiasiV27[c]) ? db.apresiasiV27[c] : [];
	return daftar.slice(-8).map(salin);
}

export function salamPersonalV27(target) {
	return salamPersonal(target);
}

export function ceritaLanjutV27(db, chat, kalimat) {
	const c = kunciChat(chat);
	const isi = teks(kalimat, BATAS_TEKS);
	if (!c || !isi || !objek(db)) return null;
	const peta = kumpulan(db, "ceritaV27");
	if (!ruangChat(peta, c)) return null;
	const daftar = daftarChat(peta, c);
	if (!daftar || daftar.length >= BATAS) return null;
	daftar.push(isi);
	peta[c] = daftar.slice(-BATAS);
	return [...peta[c]];
}

export function ceritaBacaV27(db, chat) {
	const c = kunciChat(chat);
	if (!c || !objek(db?.ceritaV27)) return [];
	const daftar = Array.isArray(db.ceritaV27[c]) ? db.ceritaV27[c] : [];
	return daftar.slice(-BATAS);
}

// Mengosongkan hanya cerita grup yang diminta, grup lain tidak berubah.
export function ceritaResetV27(db, chat) {
	const c = kunciChat(chat);
	if (!c || !objek(db)) return false;
	const peta = kumpulan(db, "ceritaV27");
	if (!peta) return false;
	peta[c] = [];
	return true;
}

export function siaranBuatV27(db, chat, judul) {
	const c = kunciChat(chat);
	const label = teks(judul, BATAS_JUDUL);
	if (!c || !label || !objek(db)) return null;
	const peta = kumpulan(db, "siaranV27");
	if (!peta) return null;
	const kunci = Object.keys(peta);
	if (kunci.length >= BATAS) {
		const terlama = kunci.reduce((awal, k) => {
			const waktu = objek(peta[k]) ? peta[k].dibuat || 0 : 0;
			return waktu < awal.waktu ? { kunci: k, waktu } : awal;
		}, { kunci: kunci[0], waktu: objek(peta[kunci[0]]) ? peta[kunci[0]].dibuat || 0 : 0 });
		delete peta[terlama.kunci];
	}
	const id = idBaru(peta);
	peta[id] = {
		id,
		chat: c,
		judul: label,
		jadwal: null,
		terkirim: false,
		dibuat: Date.now(),
	};
	return salin(peta[id]);
}

// Hanya mencatat jadwal di state lokal. Tidak mengirim pesan dan tidak membuat timer.
export function siaranJadwalV27(db, chat, id, waktu) {
	const c = kunciChat(chat);
	const when = waktuValid(waktu);
	const kunci = teks(id, BATAS_ID).toUpperCase();
	if (!c || !when || !kunci || !objek(db?.siaranV27)) return null;
	const siaran = objek(db.siaranV27[kunci]) ? db.siaranV27[kunci] : null;
	if (!siaran || siaran.chat !== c) return null;
	siaran.jadwal = when;
	return salin(siaran);
}

export function siaranHasilV27(db, chat, id) {
	const c = kunciChat(chat);
	const kunci = teks(id, BATAS_ID).toUpperCase();
	if (!c || !kunci || !objek(db?.siaranV27)) return null;
	const siaran = objek(db.siaranV27[kunci]) ? db.siaranV27[kunci] : null;
	if (!siaran || siaran.chat !== c) return null;
	return salin(siaran);
}

export function referralPapanV27(db) {
	const papan = referralPapan(db);
	return Array.isArray(papan) ? papan.slice(0, BATAS) : [];
}
