// Waktu dan jadwal internal v30. Jam memakai Date tanpa efek samping saat impor.
// State db.jadwalV30 dibatasi 20 entri dan hanya ditulis oleh jadwalTambah.

import { KOTA_WAKTU, cariKota, waktuDi } from "../data-waktu.js";

const BATAS = 20;
const PAD = (nilai) => String(nilai).padStart(2, "0");

function potong(teks, panjang) {
	return String(teks ?? "").trim().slice(0, panjang);
}

function normZona(nilai) {
	return String(nilai ?? "").trim().toLowerCase().slice(0, 60);
}

function jamLokal(tanggal) {
	return `${PAD(tanggal.getHours())}:${PAD(tanggal.getMinutes())}:${PAD(tanggal.getSeconds())}`;
}

function tanggalLokal(tanggal) {
	return `${tanggal.getFullYear()}-${PAD(tanggal.getMonth() + 1)}-${PAD(tanggal.getDate())}`;
}

function bacaJadwal(db) {
	if (!db || typeof db !== "object" || !Array.isArray(db.jadwalV30)) return null;
	return db.jadwalV30;
}

function tampil(entri) {
	if (!entri || typeof entri !== "object") return null;
	return {
		id: potong(entri.id, 40),
		nama: potong(entri.nama, 60),
		waktu: potong(entri.waktu, 60),
		at: Number.isSafeInteger(Number(entri.at)) ? Number(entri.at) : 0,
	};
}

function dariEpoch(nilai) {
	try {
		return new Date(nilai).toISOString();
	} catch {
		return null;
	}
}

function waktuValid(nilai) {
	if (typeof nilai === "number" && Number.isSafeInteger(nilai) && nilai > 0) {
		return dariEpoch(nilai);
	}
	const teks = potong(nilai, 60);
	if (!teks) return null;
	if (/^\d{10,13}$/.test(teks)) return dariEpoch(Number(teks));
	const jam = teks.match(/^(\d{1,2}):(\d{2})(?::(\d{2}))?$/);
	if (jam) {
		const jamKe = Number(jam[1]);
		const menit = Number(jam[2]);
		const detik = jam[3] ? Number(jam[3]) : 0;
		if (jamKe > 23 || menit > 59 || detik > 59) return null;
		const dasar = `${PAD(jamKe)}:${PAD(menit)}`;
		return jam[3] ? `${dasar}:${PAD(detik)}` : dasar;
	}
	const waktu = Date.parse(teks);
	return Number.isFinite(waktu) ? new Date(waktu).toISOString() : null;
}

function idBaru() {
	return `jdw-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
}

export function waktuLokal() {
	const sekarang = new Date();
	let zona = "lokal";
	try {
		zona = Intl.DateTimeFormat().resolvedOptions().timeZone || "lokal";
	} catch {
		zona = "lokal";
	}
	return {
		iso: sekarang.toISOString(),
		epoch: sekarang.getTime(),
		tanggal: tanggalLokal(sekarang),
		jam: jamLokal(sekarang),
		zona,
	};
}

export function waktuServer() {
	const sekarang = new Date();
	return {
		iso: sekarang.toISOString(),
		epoch: sekarang.getTime(),
		utc: sekarang.toUTCString(),
		jam: sekarang.toISOString().slice(11, 19),
		zona: "UTC",
	};
}

export function waktuZona(namaZona) {
	const kunci = normZona(namaZona);
	const sekarang = new Date();
	return KOTA_WAKTU
		.filter((kota) => !kunci || normZona(kota.nama).includes(kunci) || normZona(kota.zona).includes(kunci))
		.slice(0, BATAS)
		.map((kota) => ({
			nama: kota.nama,
			zona: kota.zona,
			label: kota.label,
			jam: waktuDi(kota.zona, sekarang),
		}));
}

export function jadwalInternal(db) {
	const daftar = bacaJadwal(db);
	if (!daftar) return [];
	return daftar.slice(-BATAS).map(tampil).filter(Boolean);
}

export function jadwalTambah(db, nama, waktu) {
	if (!db || typeof db !== "object") return null;
	const label = potong(nama, 60);
	const jadwal = waktuValid(waktu);
	if (!label || !jadwal) return null;
	if (!Array.isArray(db.jadwalV30)) db.jadwalV30 = [];
	if (db.jadwalV30.length >= BATAS) return null;
	const entri = { id: idBaru(), nama: label, waktu: jadwal, at: Date.now() };
	db.jadwalV30.push(entri);
	return { ...entri };
}

export function jadwalHapus(db, id) {
	const daftar = bacaJadwal(db);
	const kunci = potong(id, 40);
	if (!daftar || !kunci) return false;
	const indeks = daftar.findIndex((entri) => entri && String(entri.id) === kunci);
	if (indeks < 0) return false;
	daftar.splice(indeks, 1);
	return true;
}

export function jadwalStatus(db) {
	const daftar = jadwalInternal(db);
	return {
		total: daftar.length,
		batas: BATAS,
		penuh: daftar.length >= BATAS,
		terdekat: daftar[0] || null,
	};
}

export function jadwalUji(db, id) {
	const kunci = potong(id, 40);
	if (!kunci) return null;
	const entri = jadwalInternal(db).find((baris) => baris.id === kunci);
	if (!entri) return null;
	const cocok = /^\d{2}:\d{2}/.test(entri.waktu) || Number.isFinite(Date.parse(entri.waktu));
	return {
		id: entri.id,
		nama: entri.nama,
		waktu: entri.waktu,
		status: "uji",
		cocok,
		keterangan: "Simulasi tidak mengubah jadwal.",
	};
}
