// Keamanan v29. Modul murni: tanpa jaringan, tanpa penulisan berkas, tanpa efek samping saat import.
// State ditulis ke objek db yang diberikan pemanggil. Setiap daftar dibatasi dua puluh entri.
// aksesAtur dipanggil hanya dari jalur owner di handler; modul ini tidak memeriksa identitas pemanggil.

import { aturAkses } from "../access.js";
import { logKeamanan } from "../v15/keamanan.js";
import { formatPeraturan, statistikSpam } from "../v13/grup.js";

const BATAS_DAFTAR = 20;
const BATAS_TEKS = 200;
const BATAS_WAKTU = 1000000000000000;
const PERAN = ["free", "premium", "vip", "admin", "owner"];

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

function kunciTeks(nilai, batas = 60) {
	return teksAman(nilai, batas).toLowerCase().replace(/^\.+/, "").replace(/\s+/g, " ");
}

function kunciOb(chat) {
	return teksAman(chat, 120) || "umum";
}

function coba(fn, fallback) {
	try {
		return fn();
	} catch {
		return fallback;
	}
}

function daftarArray(db, kunci) {
	if (!objekValid(db)) return [];
	return Array.isArray(db[kunci]) ? db[kunci] : [];
}

function tulisDaftar(db, kunci, daftar) {
	if (!objekValid(db)) return null;
	db[kunci] = daftar.slice(-BATAS_DAFTAR);
	return db[kunci];
}

function entriBlacklist(mentah) {
	return {
		jid: teksAman(mentah?.jid ?? mentah?.id, 120),
		alasan: teksAman(mentah?.alasan ?? mentah?.keterangan) || "-",
		at: angkaAman(mentah?.at, 0, 0, BATAS_WAKTU),
	};
}

function daftarBlacklist(db) {
	return daftarArray(db, "blacklistV29").filter(objekValid);
}

function jidBlacklist(entri) {
	return teksAman(entri?.jid ?? entri?.id, 120);
}

function daftarFilter(db, chat) {
	if (!objekValid(db)) return [];
	const kunci = kunciOb(chat);
	const v29 = objekValid(db.filterKataV29) ? db.filterKataV29[kunci] : null;
	if (Array.isArray(v29)) return v29;
	if (objekValid(db.filterKata) && Array.isArray(db.filterKata[kunci])) return db.filterKata[kunci];
	return [];
}

/** Daftar role perintah, paling banyak dua puluh entri. */
export function aksesDaftar(db) {
	if (!objekValid(db)) return [];
	if (objekValid(db.accessV29)) {
		return Object.entries(db.accessV29)
			.slice(0, BATAS_DAFTAR)
			.map(([perintah, entri]) => ({
				perintah: kunciTeks(perintah, 60),
				role: PERAN.includes(entri?.role) ? entri.role : "free",
				at: angkaAman(entri?.at, 0, 0, BATAS_WAKTU),
			}));
	}
	const sumber = objekValid(db.access) ? db.access : {};
	return Object.entries(sumber)
		.slice(0, BATAS_DAFTAR)
		.map(([perintah, role]) => ({
			perintah: kunciTeks(perintah, 60),
			role: PERAN.includes(role) ? role : "free",
			at: 0,
		}));
}

/** Pemeriksaan role satu perintah tanpa mengubah state. */
export function aksesCek(db, perintah) {
	const kunci = kunciTeks(perintah, 60);
	const didukung = objekValid(db);
	const entri = didukung && objekValid(db.accessV29) ? db.accessV29[kunci] : null;
	const dariV29 = entri && PERAN.includes(entri.role) ? entri.role : null;
	const dariAccess = didukung && objekValid(db.access) && PERAN.includes(db.access[kunci]) ? db.access[kunci] : null;
	const role = dariV29 || dariAccess || "free";
	return { perintah: kunci, role, peran: role, didukung };
}

/** Atur role perintah. Khusus owner di handler. Mengembalikan entri atau null. */
export function aksesAtur(db, perintah, role) {
	if (!objekValid(db)) return null;
	const kunci = kunciTeks(perintah, 60);
	const peran = kunciTeks(role, 20);
	if (!kunci || !PERAN.includes(peran)) return null;
	if (Object.prototype.hasOwnProperty.call(db, "access") && !objekValid(db.access)) return null;
	return coba(() => {
		if (!aturAkses(db, kunci, peran)) return null;
		const entri = { perintah: kunci, role: peran, at: Date.now() };
		if (!objekValid(db.accessV29)) db.accessV29 = {};
		db.accessV29[kunci] = entri;
		const daftarKunci = Object.keys(db.accessV29);
		for (const kunciLama of daftarKunci.slice(0, Math.max(0, daftarKunci.length - BATAS_DAFTAR))) {
			delete db.accessV29[kunciLama];
		}
		logKeamanan(db, `aksesAtur:${kunci}`);
		return entri;
	}, null);
}

/** Daftar blacklist, paling banyak dua puluh entri. */
export function blacklistDaftar(db) {
	return daftarBlacklist(db).slice(-BATAS_DAFTAR).map(entriBlacklist);
}

/** Tambah atau perbarui blacklist. Mengembalikan entri, bukan boolean. */
export function blacklistTambah(db, jid, alasan) {
	if (!objekValid(db)) return null;
	const kunci = teksAman(jid, 120);
	if (!kunci) return null;
	const daftar = daftarBlacklist(db).slice(-BATAS_DAFTAR);
	const indeks = daftar.findIndex((entri) => jidBlacklist(entri) === kunci);
	const entri = { jid: kunci, alasan: teksAman(alasan) || "-", at: Date.now() };
	if (indeks >= 0) daftar[indeks] = entri;
	else daftar.push(entri);
	return coba(() => (tulisDaftar(db, "blacklistV29", daftar) ? entri : null), null);
}

/** Lepas satu entri blacklist. Mengembalikan entri yang dilepas, bukan boolean. */
export function blacklistLepas(db, jid) {
	if (!objekValid(db)) return null;
	const kunci = teksAman(jid, 120);
	const daftar = daftarBlacklist(db).slice(-BATAS_DAFTAR);
	const indeks = daftar.findIndex((entri) => jidBlacklist(entri) === kunci);
	if (indeks < 0) return null;
	const [entri] = daftar.splice(indeks, 1);
	return coba(() => (tulisDaftar(db, "blacklistV29", daftar) ? entriBlacklist(entri) : null), null);
}

/** Daftar whitelist, paling banyak dua puluh entri. */
export function whitelistDaftar(db) {
	return daftarArray(db, "whitelistV29")
		.filter(objekValid)
		.slice(-BATAS_DAFTAR)
		.map((entri) => ({
			jid: teksAman(entri.jid ?? entri.id, 120),
			keterangan: teksAman(entri.keterangan ?? entri.alasan),
			at: angkaAman(entri.at, 0, 0, BATAS_WAKTU),
		}));
}

/** Daftar kata terfilter untuk satu chat, selalu array dan paling banyak dua puluh entri. */
export function filterDaftar(db, chat) {
	return daftarFilter(db, chat)
		.slice(-BATAS_DAFTAR)
		.map((kata) => kunciTeks(kata, 80))
		.filter(Boolean);
}

/** Tambah kata ke filter chat. Mengembalikan entri atau null. */
export function filterTambah(db, chat, kata) {
	if (!objekValid(db)) return null;
	const kunci = kunciOb(chat);
	const nilai = kunciTeks(kata, 80);
	if (!nilai) return null;
	const daftar = filterDaftar(db, kunci);
	if (daftar.includes(nilai)) return null;
	const entri = { chat: kunci, kata: nilai, at: Date.now() };
	return coba(() => {
		if (!objekValid(db.filterKataV29)) db.filterKataV29 = {};
		db.filterKataV29[kunci] = [...daftar, nilai].slice(-BATAS_DAFTAR);
		return entri;
	}, null);
}

/** Lepas kata dari filter chat. Mengembalikan entri atau null. */
export function filterLepas(db, chat, kata) {
	if (!objekValid(db)) return null;
	const kunci = kunciOb(chat);
	const nilai = kunciTeks(kata, 80);
	const daftar = filterDaftar(db, kunci);
	if (!daftar.includes(nilai)) return null;
	return coba(() => {
		if (!objekValid(db.filterKataV29)) db.filterKataV29 = {};
		db.filterKataV29[kunci] = daftar.filter((item) => item !== nilai).slice(-BATAS_DAFTAR);
		return { chat: kunci, kata: nilai, at: Date.now() };
	}, null);
}

/** Ringkasan peraturan grup, dibatasi dua puluh kategori. */
export function aturanGrup(db, chat) {
	const kunci = kunciOb(chat);
	const grup = objekValid(db?.groups) && objekValid(db.groups[kunci]) ? db.groups[kunci] : null;
	const sumber = objekValid(grup?.peraturanKategori) ? grup.peraturanKategori : {};
	const terbatas = {};
	for (const [kategori, isi] of Object.entries(sumber).slice(0, BATAS_DAFTAR)) {
		terbatas[kunciTeks(kategori, 30)] = teksAman(isi, 500);
	}
	const daftar = Object.entries(terbatas).map(([kategori, isi]) => ({ kategori, isi }));
	return {
		chat: kunci,
		jumlah: daftar.length,
		daftar,
		teks: formatPeraturan({ groups: { [kunci]: { peraturanKategori: terbatas } } }, kunci),
	};
}

/** Statistik spam satu chat dari hit dan kata terfilter. */
export function spamStatistik(db, chat) {
	const kunci = kunciOb(chat);
	const hit = objekValid(db?.hit) ? db.hit[kunci] : null;
	const dariHit = angkaAman(statistikSpam(hit), 0, 0, 1000000);
	const dariAngka = angkaAman(hit, 0, 0, 1000000);
	const spam = Math.max(dariHit, dariAngka);
	const filter = filterDaftar(db, kunci).length;
	return { chat: kunci, spam, filter, total: spam + filter };
}
