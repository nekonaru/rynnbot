// Pemilik dan pengawasan v29. Tidak mengembalikan nilai kunci rahasia.
// Semua catatan lokal dibatasi 20 entri. Modul murni saat diimpor.

import { modeHemat, cacheInfo } from "../v12/owner.js";
import { relayStatus as relayStatusV13, deployStatus as deployStatusV13 } from "../v13/owner.js";
import { dbEkspor } from "../v14/owner.js";
import { laporanDiagnosa, formatUptime } from "../diagnosa.js";
import { redaksi } from "../log-terstruktur.js";
import { potongTeks, formatWaktu } from "../teks.js";

const BATAS = 20;

const MODE = [
	{ nama: "normal", keterangan: "Semua perintah tersedia." },
	{ nama: "hemat", keterangan: modeHemat(true).pesan },
	{ nama: "fokus", keterangan: "Hanya perintah utama yang aktif." },
];

const KUNCI_CACHE = ["v29Cache", "cacheCatatan", "cacheLokal"];

function daftar(db, kunci) {
	if (!db || typeof db !== "object") return [];
	if (!Array.isArray(db[kunci])) db[kunci] = [];
	return db[kunci];
}

function tambah(db, kunci, entri) {
	const catatan = daftar(db, kunci);
	catatan.push(entri);
	db[kunci] = catatan.slice(-BATAS);
	return db[kunci];
}

function barisAman(baris) {
	const objek = baris && typeof baris === "object" ? redaksi(baris) : redaksi({ pesan: baris });
	const teks = typeof objek.pesan === "string" ? objek.pesan : JSON.stringify(objek);
	return potongTeks(teks, 160);
}

export function backupBuat(db) {
	const info = dbEkspor(db);
	const entri = {
		id: `bkp-${Date.now()}-${daftar(db, "v29Backup").length + 1}`,
		waktu: new Date().toISOString(),
		user: info.user,
		grup: info.grup,
		versi: info.versi,
		status: "siap",
	};
	tambah(db, "v29Backup", entri);
	return entri;
}

export function backupVerifikasi(db) {
	const userSekarang = Object.keys(db?.users || {}).length;
	const grupSekarang = Object.keys(db?.groups || {}).length;
	return daftar(db, "v29Backup").slice(-BATAS).map((b) => {
		const user = Number(b?.user) || 0;
		const grup = Number(b?.grup) || 0;
		const cocok = user === userSekarang && grup === grupSekarang;
		return {
			id: String(b?.id || ""),
			status: cocok ? "cocok" : "berbeda",
			user,
			grup,
			userSekarang,
			grupSekarang,
		};
	});
}

export function backupDaftar(db) {
	return daftar(db, "v29Backup").slice(-BATAS).map((b) => ({ ...b }));
}

export function restoreUji(db, berkas) {
	const entri = {
		berkas: potongTeks(String(berkas ?? ""), 120),
		waktu: new Date().toISOString(),
		status: "dicatat",
		keterangan: "Permintaan uji pulihkan dicatat. Data tidak ditimpa.",
	};
	tambah(db, "v29RestoreUji", entri);
	return entri;
}

export function relayStatus(db) {
	const aktif = Boolean(db?.relayAktif || db?.relay?.aktif);
	return relayStatusV13(aktif);
}

export function deployStatus(db) {
	const paket = db?.paket || {};
	return deployStatusV13({
		version: paket.versi || db?.versi || globalThis?.paket?.version || "29.0.0",
		name: paket.nama || "rynnbot",
	});
}

export function modeDaftar() {
	return MODE.slice(0, BATAS).map((m) => ({ ...m }));
}

export function modePakai(db, nama) {
	const pilihan = MODE.find((m) => m.nama === String(nama || "").toLowerCase());
	if (!pilihan) return null;
	if (db && typeof db === "object") {
		db.v29ModeSekarang = pilihan.nama;
		tambah(db, "v29ModeRiwayat", { nama: pilihan.nama, waktu: new Date().toISOString() });
	}
	return { nama: pilihan.nama, keterangan: pilihan.keterangan, status: "aktif" };
}

export function modeSekarang(db) {
	const aktif = MODE.find((m) => m.nama === String(db?.v29ModeSekarang || "normal"));
	const pilihan = aktif || MODE[0];
	return { nama: pilihan.nama, keterangan: pilihan.keterangan };
}

export function cacheBersih(db) {
	if (!db || typeof db !== "object") return { dihapus: 0, keterangan: "Tidak ada catatan cache lokal." };
	let dihapus = 0;
	for (const kunci of KUNCI_CACHE) {
		const nilai = db[kunci];
		if (nilai instanceof Map) {
			dihapus += nilai.size;
			nilai.clear();
		} else if (Array.isArray(nilai)) {
			dihapus += nilai.length;
			db[kunci] = [];
		} else if (nilai && typeof nilai === "object") {
			dihapus += Object.keys(nilai).length;
			db[kunci] = {};
		}
	}
	return { dihapus, keterangan: "Catatan cache lokal dibersihkan. Cache global tidak disentuh." };
}

export function logRingkas(db, batas = 15) {
	const sumber = Array.isArray(db?.logTerstruktur) ? db.logTerstruktur : [];
	const m = Number(batas);
	const n = Number.isFinite(m) && m > 0 ? Math.min(BATAS, Math.floor(m)) : 15;
	if (!n) return [];
	return sumber.slice(-n).map(barisAman);
}

export function logCari(db, kata) {
	const k = potongTeks(String(kata ?? "").trim().toLowerCase(), 60);
	if (!k) return [];
	const sumber = Array.isArray(db?.logTerstruktur) ? db.logTerstruktur : [];
	return sumber
		.filter((baris) => barisAman(baris).toLowerCase().includes(k))
		.slice(-BATAS)
		.map(barisAman);
}

export function diagnosaPenuh(globalObj, db) {
	const info = {
		nodeVersion: process.version,
		platform: process.platform,
		uptimeMs: process.uptime() * 1000,
		ffmpeg: Boolean(globalObj?.ffmpeg),
		naze: Boolean(globalObj?.nazeApiKey || globalObj?.apiKeyNaze),
		neosantara: Boolean(globalObj?.neosantaraApiKey || globalObj?.apiKeyNeosantara),
		dbTipe: String(globalObj?.database?.path || "lokal").split(":")[0],
		mode: modeSekarang(db).nama,
		prefix: Array.isArray(globalObj?.prefix) ? globalObj.prefix.slice(0, BATAS).map((p) => String(p).slice(0, 40)) : [],
		zona: String(globalObj?.zona || "Asia/Jakarta"),
		totalData: Object.keys(db?.users || {}).length,
	};
	return laporanDiagnosa(info).slice(0, BATAS);
}

export function waktuServer(globalObj) {
	const zona = String(globalObj?.zona || "Asia/Jakarta");
	const sekarang = new Date();
	return {
		iso: sekarang.toISOString(),
		jam: formatWaktu(sekarang, zona),
		zona,
		uptime: formatUptime(process.uptime() * 1000),
	};
}

export function papanOwner(db) {
	const info = dbEkspor(db);
	return {
		status: "aktif",
		backup: backupDaftar(db).length,
		restoreUji: daftar(db, "v29RestoreUji").length,
		mode: modeSekarang(db),
		cache: cacheInfo(db?.v29Cache),
		log: logRingkas(db, 5).length,
		user: info.user,
		grup: info.grup,
		versi: info.versi,
	};
}
