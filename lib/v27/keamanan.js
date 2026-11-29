// Keamanan dan privasi v27. PIN disimpan sebagai hash bergaram, bukan nilai asli.
// Modul murni: tidak ada efek samping saat import dan semua state berbatas ukuran.

import crypto from "crypto";
import { ringkasanData } from "../v14/privasi.js";

const BATAS_KUNCI = 20;
const BATAS_LOG = 30;
const BATAS_TEKS = 80;
const BATAS_NILAI = 500;
const BATAS_ANAK = 50;
const BATAS_KEDALAMAN = 4;

const FIELD_PRIBADI = [
	"bio", "riwayat", "catatan", "koleksi", "badge", "aiRiwayat", "topik", "tugas",
	"target", "proyek", "aset", "flashcard", "rekening", "investasi", "emasGram",
	"sahamLot", "opsiPrivasi", "pinV27", "kunciV27",
];

const RAHASIA = /pin|sandi|password|secret|token|kunci|hash|salt|credential/i;
const POLA_PIN = /(pin|sandi|password|token|secret|kode)\s*[:=]?\s*\d{4,6}/gi;

function objekAman(nilai) {
	return nilai !== null && typeof nilai === "object";
}

function punya(objek, kunci) {
	return Object.prototype.hasOwnProperty.call(objek, kunci);
}

function hashPin(pin, salt) {
	return crypto.scryptSync(pin, salt, 32).toString("hex");
}

function samaHash(a, b) {
	const x = Buffer.from(String(a || ""), "hex");
	const y = Buffer.from(String(b || ""), "hex");
	return x.length === y.length && x.length > 0 && crypto.timingSafeEqual(x, y);
}

function pinTerpasang(u) {
	if (!objekAman(u) || !objekAman(u.pinV27)) return false;
	return typeof u.pinV27.hash === "string" && typeof u.pinV27.salt === "string";
}

function namaKunci(nama) {
	return String(nama ?? "")
		.trim()
		.toLowerCase()
		.replace(/^\.+/, "")
		.replace(/\s+/g, " ")
		.slice(0, 40)
		.trim();
}

function teksAman(nilai) {
	return String(nilai ?? "")
		.replace(/[\u0000-\u001f\u007f]/g, " ")
		.replace(POLA_PIN, "$1=[diredaksi]")
		.trim()
		.slice(0, BATAS_TEKS) || "-";
}

function salinanAman(nilai, kedalaman = 0) {
	if (nilai === null || typeof nilai !== "object") {
		if (typeof nilai === "string") return nilai.slice(0, BATAS_NILAI);
		if (typeof nilai === "number") return Number.isFinite(nilai) ? nilai : 0;
		if (typeof nilai === "boolean") return nilai;
		return null;
	}
	if (kedalaman >= BATAS_KEDALAMAN) return "[dibatas]";
	if (Array.isArray(nilai)) {
		return nilai.slice(0, BATAS_ANAK).map((item) => salinanAman(item, kedalaman + 1));
	}
	const hasil = {};
	let jumlah = 0;
	for (const [kunci, isi] of Object.entries(nilai)) {
		if (jumlah >= BATAS_ANAK) break;
		if (RAHASIA.test(kunci)) continue;
		hasil[kunci] = salinanAman(isi, kedalaman + 1);
		jumlah += 1;
	}
	return hasil;
}

function daftarLog(u) {
	if (!objekAman(u)) return [];
	if (Array.isArray(u.logKeamananV27)) return u.logKeamananV27;
	if (Array.isArray(u.logKeamanan)) return u.logKeamanan;
	return [];
}

export function privasiLihat(u) {
	const aman = objekAman(u) ? u : {};
	const hadir = FIELD_PRIBADI.filter((field) => punya(aman, field));
	const kunci = objekAman(aman.kunciV27) ? Object.keys(aman.kunciV27) : [];
	return {
		...ringkasanData(aman),
		fieldPribadi: hadir,
		jumlahField: hadir.length,
		pinTerpasang: pinTerpasang(aman),
		kunci: kunci.length,
		log: Math.min(BATAS_LOG, daftarLog(aman).length),
	};
}

export function privasiEkspor(u) {
	const aman = objekAman(u) ? u : {};
	const hasil = {};
	for (const field of FIELD_PRIBADI) {
		if (field === "pinV27" || field === "kunciV27") continue;
		if (!punya(aman, field)) continue;
		hasil[field] = salinanAman(aman[field]);
	}
	return hasil;
}

export function privasiHapus(u) {
	if (!objekAman(u)) return 0;
	let jumlah = 0;
	for (const field of FIELD_PRIBADI) {
		if (!punya(u, field)) continue;
		delete u[field];
		jumlah += 1;
	}
	return jumlah;
}

export function pinPasang(u, pin) {
	if (!objekAman(u)) return false;
	const p = String(pin ?? "");
	if (!/^\d{4,6}$/.test(p)) return false;
	const salt = crypto.randomBytes(16).toString("hex");
	u.pinV27 = { salt, hash: hashPin(p, salt) };
	return true;
}

export function pinLepas(u, pin) {
	if (!pinUji(u, pin)) return false;
	delete u.pinV27;
	if (objekAman(u) && objekAman(u.kunciV27)) delete u.kunciV27;
	return true;
}

export function pinUji(u, pin) {
	if (!pinTerpasang(u)) return false;
	const p = String(pin ?? "");
	if (!/^\d{4,6}$/.test(p)) return false;
	return samaHash(hashPin(p, u.pinV27.salt), u.pinV27.hash);
}

export function kunciPerintahV27(u, nama, pin) {
	if (!objekAman(u) || !pinUji(u, pin)) return false;
	const kunci = namaKunci(nama);
	if (!kunci) return false;
	if (!objekAman(u.kunciV27)) u.kunciV27 = {};
	const daftar = Object.keys(u.kunciV27);
	if (!punya(u.kunciV27, kunci) && daftar.length >= BATAS_KUNCI) {
		delete u.kunciV27[daftar[0]];
	}
	u.kunciV27[kunci] = { at: Date.now() };
	return true;
}

export function kunciLepasV27(u, nama, pin) {
	if (!objekAman(u) || !pinUji(u, pin)) return false;
	const kunci = namaKunci(nama);
	if (!kunci || !objekAman(u.kunciV27) || !punya(u.kunciV27, kunci)) return false;
	delete u.kunciV27[kunci];
	return true;
}

export function logKeamananV27(db, entri) {
	if (!objekAman(db)) return [];
	if (!Array.isArray(db.logKeamananV27)) db.logKeamananV27 = [];
	const sumber = objekAman(entri) ? entri : { aksi: entri };
	const aksi = teksAman(sumber.aksi ?? sumber.perintah ?? "");
	const nama = typeof sumber.nama === "string" ? teksAman(sumber.nama).slice(0, 40) : "";
	const waktu = Number.isFinite(Number(sumber.waktu)) ? Number(sumber.waktu) : Date.now();
	const baris = { aksi, waktu };
	if (nama && nama !== "-") baris.nama = nama;
	db.logKeamananV27.push(baris);
	db.logKeamananV27 = db.logKeamananV27.slice(-BATAS_LOG);
	return db.logKeamananV27;
}

export function skorKeamanan(u) {
	if (!objekAman(u)) return 0;
	let skor = 0;
	if (pinTerpasang(u)) skor += 40;
	const kunci = objekAman(u.kunciV27) ? Object.keys(u.kunciV27) : [];
	skor += Math.min(30, kunci.length * 10);
	skor += Math.min(30, daftarLog(u).length);
	return Math.min(100, Math.max(0, Math.round(skor)));
}
