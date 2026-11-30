// Keamanan akun v31. PIN dan pola disimpan sebagai hash, tidak pernah dikembalikan.
// State u.keamananV31 dan u.keamananV31Percobaan dibatasi dua puluh entri.
// Modul murni tanpa jaringan atau berkas, tanpa efek samping saat import.

import crypto from "crypto";

const BATAS = 20;
const PANJANG_NAMA = 40;
const PANJANG_KODE = 32;
const PANJANG_TEKS = 120;
const WAKTU_MAKS = 1000000000000000;

function objekValid(nilai) {
	return nilai !== null && typeof nilai === "object" && !Array.isArray(nilai);
}

function teksBersih(nilai, batas = PANJANG_TEKS) {
	return String(nilai ?? "")
		.replace(/[\u0000-\u001f\u007f]/g, " ")
		.trim()
		.slice(0, batas);
}

function namaBersih(nama) {
	return teksBersih(nama, PANJANG_NAMA)
		.toLowerCase()
		.replace(/^\.+/, "")
		.replace(/\s+/g, " ");
}

function angkaWaktu(nilai) {
	const n = Number(nilai);
	return Number.isSafeInteger(n) && n >= 0 && n <= WAKTU_MAKS ? n : 0;
}

function salin(entri) {
	if (!objekValid(entri)) return null;
	const hasil = {};
	for (const [kunci, nilai] of Object.entries(entri)) {
		if (typeof nilai === "string") hasil[kunci] = nilai.slice(0, PANJANG_TEKS);
		else if (typeof nilai === "number") hasil[kunci] = Number.isFinite(nilai) ? nilai : 0;
		else if (typeof nilai === "boolean" || nilai === null) hasil[kunci] = nilai;
	}
	return hasil;
}

function batasi(list) {
	return list.slice(-BATAS).map(salin).filter(Boolean);
}

function baca(u, kunci) {
	if (!objekValid(u) || !Array.isArray(u[kunci])) return null;
	return u[kunci];
}

function ruang(u, kunci) {
	if (!objekValid(u)) return null;
	if (!Array.isArray(u[kunci])) u[kunci] = [];
	return u[kunci];
}

function coba(fn, fallback) {
	try {
		return fn();
	} catch {
		return fallback;
	}
}

function hashBuat(nilai, salt) {
	return crypto.scryptSync(String(nilai), salt, 32).toString("hex");
}

function sama(a, b) {
	const x = Buffer.from(String(a || ""), "hex");
	const y = Buffer.from(String(b || ""), "hex");
	return x.length === y.length && x.length > 0 && crypto.timingSafeEqual(x, y);
}

function polaBersih(pola) {
	if (Array.isArray(pola)) {
		return pola.slice(0, 20).map((item) => String(item ?? "")).join("-").slice(0, 80);
	}
	return teksBersih(pola, 80);
}

function entriPoli(list) {
	return list.find((entri) => entri?.jenis === "poli") || null;
}

function entriKunci(list, nama) {
	return list.find((entri) => entri?.jenis === "kunci" && entri?.nama === nama) || null;
}

function kodePemulihan(entri) {
	if (!objekValid(entri)) return "";
	const dasar = `${entri.nama || "poli"}:${entri.salt || ""}`;
	const hash = crypto.createHash("sha256").update(dasar).digest("hex").slice(0, 8).toUpperCase();
	return `PM-${hash}`;
}

function catat(u, aksi, nama, berhasil) {
	const list = ruang(u, "keamananV31Percobaan");
	if (!list) return;
	list.push({
		aksi: teksBersih(aksi, 20),
		nama: teksBersih(nama, PANJANG_NAMA),
		berhasil: Boolean(berhasil),
		at: Date.now(),
	});
	if (list.length > BATAS) list.splice(0, list.length - BATAS);
}

/** Pasang poli berbentuk pola. Nilai asli hanya disimpan sebagai hash. */
export function poliPasang(u, pola) {
	const list = ruang(u, "keamananV31");
	const nilai = polaBersih(pola);
	if (!list || !nilai) return false;
	return coba(() => {
		const salt = crypto.randomBytes(16).toString("hex");
		const entri = {
			jenis: "poli",
			nama: "poli",
			hash: hashBuat(nilai, salt),
			salt,
			dipasangAt: Date.now(),
		};
		const lama = entriPoli(list);
		if (lama) Object.assign(lama, entri);
		else list.push(entri);
		if (list.length > BATAS) list.splice(0, list.length - BATAS);
		return true;
	}, false);
}

/** Uji pola terhadap poli. Mengembalikan boolean dan mencatat percobaan. */
export function poliUji(u, pola) {
	const nilai = polaBersih(pola);
	const list = baca(u, "keamananV31");
	const entri = list ? entriPoli(list) : null;
	const hasil = Boolean(entri && nilai && coba(() => sama(hashBuat(nilai, entri.salt), entri.hash), false));
	catat(u, "poli", "poli", hasil);
	return hasil;
}

/** Pasang PIN aplikasi. PIN hanya disimpan sebagai hash dan garam acak. */
export function kunciAplikasiPasang(u, nama, pin) {
	const list = ruang(u, "keamananV31");
	const k = namaBersih(nama);
	const p = String(pin ?? "");
	if (!list || !k || !/^\d{4,6}$/.test(p)) return false;
	return coba(() => {
		const salt = crypto.randomBytes(16).toString("hex");
		const hash = hashBuat(p, salt);
		const lama = entriKunci(list, k);
		if (lama) {
			lama.hash = hash;
			lama.salt = salt;
			lama.dipasangAt = Date.now();
			lama.sementara = false;
		} else {
			list.push({
				jenis: "kunci",
				nama: k,
				hash,
				salt,
				dipasangAt: Date.now(),
				sementara: false,
			});
		}
		if (list.length > BATAS) list.splice(0, list.length - BATAS);
		return true;
	}, false);
}

/** Lepas kunci aplikasi bila PIN cocok. Tidak mengembalikan PIN. */
export function kunciAplikasiLepas(u, nama, pin) {
	const list = baca(u, "keamananV31");
	const k = namaBersih(nama);
	const entri = list ? entriKunci(list, k) : null;
	const cocok = Boolean(entri && coba(() => sama(hashBuat(String(pin ?? ""), entri.salt), entri.hash), false));
	if (!entri || !cocok) {
		catat(u, "lepas", k, false);
		return false;
	}
	u.keamananV31 = list.filter((item) => item !== entri).slice(-BATAS);
	catat(u, "lepas", k, true);
	return true;
}

/** Daftar kunci tanpa hash, garam, PIN, atau pola asli. */
export function daftarKunciLihat(u) {
	const list = baca(u, "keamananV31");
	if (!list) return [];
	return list
		.slice(-BATAS)
		.filter((entri) => entri?.jenis === "kunci")
		.map((entri) => ({
			nama: teksBersih(entri.nama, PANJANG_NAMA),
			kodePemulihan: kodePemulihan(entri),
			dipasangAt: angkaWaktu(entri.dipasangAt),
			sementara: Boolean(entri.sementara),
		}));
}

/** Riwayat percobaan tanpa nilai rahasia apa pun. */
export function percobaanLihat(u) {
	const list = baca(u, "keamananV31Percobaan");
	if (!list) return [];
	return batasi(list).reverse();
}

/** Aktifkan atau nonaktifkan kunci sementara pada satu aplikasi. */
export function kunciSementara(u, nama, aktif) {
	const list = ruang(u, "keamananV31");
	const k = namaBersih(nama);
	const entri = list ? entriKunci(list, k) : null;
	if (!entri) return false;
	entri.sementara = Boolean(aktif);
	catat(u, "sementara", k, entri.sementara);
	return true;
}

/** Uji kode pemulihan yang tampil di daftar kunci. Tidak mengembalikan rahasia. */
export function pemulihanUji(u, kode) {
	const k = teksBersih(kode, PANJANG_KODE).toUpperCase();
	const list = baca(u, "keamananV31");
	const cocok = Boolean(list && k && list.slice(-BATAS).some((entri) => objekValid(entri) && kodePemulihan(entri) === k));
	catat(u, "pemulihan", k.slice(0, PANJANG_NAMA), cocok);
	return cocok;
}
