// Arsip pribadi dan tiket v27. Modul murni, tanpa efek samping saat import.
// State tiket disimpan di db.tiketV27[chat], cadangan di u.cadanganArsipV27.
// Setiap daftar dibatasi dua puluh entri dan semua angka divalidasi.

import { tiketTutup as tiketTutupV14 } from "../v14/tiket.js";
import { arsipRingkas, arsipTanggal, cariLintas } from "../v15/arsip.js";

const BATAS = 20;
const BATAS_DATA = 20000;
const BATAS_KUNCI = 50;
const BATAS_LISTA = 50;
const BATAS_KEDALAMAN = 4;
const FIELD_CADANGAN = ["catatan", "aset", "koleksi", "riwayat", "riwayatTanggal"];

function objekValid(nilai) {
	return Boolean(nilai) && typeof nilai === "object" && !Array.isArray(nilai);
}

function teks(nilai, batas = 120) {
	return String(nilai ?? "").trim().slice(0, batas);
}

function angkaAman(nilai) {
	if (typeof nilai !== "number" && typeof nilai !== "string") return 0;
	const n = Number(nilai);
	return Number.isSafeInteger(n) && n >= 0 ? n : 0;
}

function waktuAman(nilai) {
	if (typeof nilai !== "number" && typeof nilai !== "string") return 0;
	const n = Number(nilai);
	return Number.isSafeInteger(n) && n > 0 && n < 4102444800000 ? n : 0;
}

function idBaru(awalan) {
	return `${awalan}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`.slice(0, 24);
}

function potong(daftar) {
	return daftar.slice(-BATAS);
}

// Salinan tanpa referensi bersama. Fungsi dan nilai tak dikenal dibuang.
function salinanAman(nilai, kedalaman = 0, dilihat = new WeakSet()) {
	if (nilai === null || typeof nilai !== "object") {
		if (typeof nilai === "number") return Number.isFinite(nilai) ? nilai : 0;
		if (typeof nilai === "string" || typeof nilai === "boolean") return nilai;
		return null;
	}
	if (kedalaman >= BATAS_KEDALAMAN || dilihat.has(nilai)) return null;
	dilihat.add(nilai);
	if (Array.isArray(nilai)) return nilai.slice(0, BATAS_LISTA).map((item) => salinanAman(item, kedalaman + 1, dilihat));
	const hasil = {};
	for (const [kunci, item] of Object.entries(nilai).slice(0, BATAS_KUNCI)) {
		if (!/^[a-zA-Z][a-zA-Z0-9_]*$/.test(kunci)) continue;
		hasil[kunci] = salinanAman(item, kedalaman + 1, dilihat);
	}
	return hasil;
}

function ruangTiket(db, chat, buat) {
	if (!objekValid(db)) return null;
	const c = teks(chat, 80);
	if (!c) return null;
	if (buat && (!objekValid(db.tiketV27) || Array.isArray(db.tiketV27))) db.tiketV27 = {};
	if (!objekValid(db.tiketV27) || Array.isArray(db.tiketV27)) return buat ? null : [];
	if (buat && !Array.isArray(db.tiketV27[c])) db.tiketV27[c] = [];
	return buat ? db.tiketV27[c] : (Array.isArray(db.tiketV27[c]) ? db.tiketV27[c] : []);
}

// Jumlah chat juga dibatasi agar state tidak tumbuh tanpa batas.
function batasiChat(peta) {
	const kunci = Object.keys(peta);
	while (kunci.length > BATAS) {
		kunci.sort((a, b) => {
			const wa = Math.max(0, ...(peta[a] || []).map((t) => waktuAman(t?.at)));
			const wb = Math.max(0, ...(peta[b] || []).map((t) => waktuAman(t?.at)));
			return wa - wb;
		});
		delete peta[kunci.shift()];
	}
}

export function cari(u, kata, tiket = []) {
	const q = teks(kata, 100).toLowerCase();
	if (!q) return [];
	const daftar = Array.isArray(tiket) ? tiket : [];
	const hasil = cariLintas(objekValid(u) ? u : {}, kata, daftar);
	return (Array.isArray(hasil) ? hasil : []).slice(0, BATAS).map((baris) => teks(baris, 160));
}

export function tanggal(u, tanggal) {
	const t = teks(tanggal, 20);
	if (!/^\d{4}-\d{2}-\d{2}$/.test(t)) return [];
	const hasil = arsipTanggal(objekValid(u) ? u : {}, t);
	return (Array.isArray(hasil) ? hasil : []).slice(0, BATAS);
}

export function ringkas(u, tiket = []) {
	const dasar = arsipRingkas(objekValid(u) ? u : {}, Array.isArray(tiket) ? tiket : []);
	const jumlahCadangan = objekValid(u) && Array.isArray(u.cadanganArsipV27) ? u.cadanganArsipV27.length : 0;
	const catatan = angkaAman(dasar?.catatan);
	const aset = angkaAman(dasar?.aset);
	const tiketAda = angkaAman(dasar?.tiket);
	const riwayat = angkaAman(dasar?.riwayat);
	const cadangan = Math.min(angkaAman(jumlahCadangan), BATAS);
	return { catatan, aset, tiket: tiketAda, riwayat, cadangan, total: Math.min(catatan + aset + tiketAda + riwayat + cadangan, BATAS * BATAS) };
}

export function tiketBuat(db, chat, judul, jid) {
	const daftar = ruangTiket(db, chat, true);
	if (!daftar) return null;
	const nama = teks(judul, 120);
	if (!nama) return null;
	const entri = { id: idBaru("tk").toUpperCase(), judul: nama, dari: teks(jid, 80), status: "buka", balasan: [], at: Date.now() };
	daftar.push(entri);
	db.tiketV27[teks(chat, 80)] = potong(daftar);
	batasiChat(db.tiketV27);
	return entri;
}

export function tiketBalas(t, jid, isi) {
	if (!objekValid(t)) return null;
	const balasan = teks(isi, 500);
	if (!balasan) return null;
	if (!Array.isArray(t.balasan)) t.balasan = [];
	t.balasan.push({ jid: teks(jid, 80), teks: balasan, at: Date.now() });
	t.balasan = potong(t.balasan);
	return t;
}

export function tiketTutup(t) {
	if (!objekValid(t)) return null;
	const hasil = tiketTutupV14(t);
	t.status = "tutup";
	t.tutupAt = Date.now();
	return objekValid(hasil) ? hasil : t;
}

export function tiketPapan(db, chat) {
	const daftar = ruangTiket(db, chat, false);
	if (!daftar) return [];
	return daftar
		.filter(objekValid)
		.slice()
		.sort((a, b) => {
			if (a.status === b.status) return waktuAman(b.at) - waktuAman(a.at);
			return a.status === "buka" ? -1 : 1;
		})
		.slice(0, BATAS)
		.map((t) => ({ ...t, balasan: Array.isArray(t.balasan) ? potong(t.balasan) : [] }));
}

export function cadanganBuat(u) {
	if (!objekValid(u)) return null;
	const isi = {};
	for (const field of FIELD_CADANGAN) {
		if (!Object.prototype.hasOwnProperty.call(u, field)) continue;
		isi[field] = salinanAman(u[field]);
	}
	const data = JSON.stringify(isi).slice(0, BATAS_DATA);
	const entri = { id: idBaru("cd").toUpperCase(), ukuran: angkaAman(data.length), field: Object.keys(isi), data, isi, at: Date.now() };
	if (!Array.isArray(u.cadanganArsipV27)) u.cadanganArsipV27 = [];
	u.cadanganArsipV27.push(entri);
	u.cadanganArsipV27 = potong(u.cadanganArsipV27);
	return entri;
}

// Hanya field yang tercadangkan yang ditimpa, bukan saldo uang atau poin.
export function cadanganPulihkan(u, id) {
	if (!objekValid(u)) return null;
	const kunci = teks(id, 24);
	if (!kunci || !Array.isArray(u.cadanganArsipV27)) return null;
	const entri = u.cadanganArsipV27.find((e) => objekValid(e) && e.id === kunci);
	if (!entri) return null;
	let isi = objekValid(entri.isi) ? entri.isi : null;
	if (!isi) {
		try {
			isi = JSON.parse(teks(entri.data, BATAS_DATA));
		} catch {
			return null;
		}
	}
	if (!objekValid(isi)) return null;
	const field = Array.isArray(entri.field) ? entri.field.filter((f) => typeof f === "string") : FIELD_CADANGAN;
	const dipulihkan = [];
	for (const f of field) {
		if (!FIELD_CADANGAN.includes(f) || !Object.prototype.hasOwnProperty.call(isi, f)) continue;
		u[f] = salinanAman(isi[f]);
		dipulihkan.push(f);
	}
	if (!dipulihkan.length) return null;
	return { id: entri.id, field: dipulihkan, jumlah: angkaAman(dipulihkan.length), at: Date.now() };
}

export function cadanganList(u) {
	if (!objekValid(u) || !Array.isArray(u.cadanganArsipV27)) return [];
	return potong(u.cadanganArsipV27).filter(objekValid).map((e) => ({ ...e }));
}
