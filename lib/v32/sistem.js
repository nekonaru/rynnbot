// Sistem Rynn v32. Hanya membaca dan merangkum keadaan bot.
// Modul murni tanpa efek samping saat import dan tidak pernah menulis state.

import { formatUptime, statusApiKey, laporanDiagnosa } from "../diagnosa.js";
import { health, formatHealth, metrik, cacheInfo } from "../v12/owner.js";
import { aksesMatriks, memoriPeta, eventLog, jadwalKerja } from "../v16/owner.js";
import { ringkasan, validasi, audit, batas, izin } from "../v24/indeks.js";
import { stateUkuran, stateUji, stateDaftar, stateBatas } from "../v30/state.js";
import { antreanStatistik, antreanLihat } from "../v30/antrean.js";
import { statistikRegistry, daftarKategoriCommand } from "../command-registry.js";
import { waktuLokal } from "../v30/waktu.js";

const BATAS = 10;
const PANJANG = 120;

const DAFTAR_MODUL = [
	"diagnosa",
	"owner12",
	"ai12",
	"ai13",
	"owner16",
	"otomasi24",
	"pencarian26",
	"state30",
	"antrean30",
	"data30",
	"waktu30",
	"pengingat31",
	"sistem32",
	"asisten32",
	"lapor32",
];

function objek(nilai) {
	return nilai !== null && typeof nilai === "object" && !Array.isArray(nilai);
}

function teks(nilai, maksimal = PANJANG) {
	return String(nilai ?? "")
		.replace(/[\u0000-\u001f\u007f]/g, " ")
		.trim()
		.slice(0, maksimal);
}

function angka(nilai, bawaan = 0) {
	if (typeof nilai !== "number" && typeof nilai !== "string" && typeof nilai !== "bigint") return bawaan;
	const n = Number(nilai);
	return Number.isSafeInteger(n) && n >= 0 ? n : bawaan;
}

function aman(fn, bawaan) {
	try {
		return fn();
	} catch {
		return bawaan;
	}
}

function potong(daftar) {
	return Array.isArray(daftar) ? daftar.slice(0, BATAS) : [];
}

function globalAman(globalObj) {
	return objek(globalObj) ? globalObj : {};
}

function dbAman(db) {
	return objek(db) ? db : {};
}

// Nilai kunci hanya diubah ke bentuk boolean, tidak pernah dikembalikan apa adanya.
function infoDiagnosa(globalObj) {
	const g = globalAman(globalObj);
	const proses = objek(g.process) ? g.process : {};
	const prefix = Array.isArray(g.prefix)
		? g.prefix.map((item) => teks(item, 20)).filter(Boolean).slice(0, BATAS)
		: [];
	return {
		nodeVersion: teks(g.nodeVersion ?? proses.version, 30) || "-",
		platform: teks(g.platform ?? proses.platform, 30) || "-",
		uptimeMs: angka(g.uptimeMs ?? proses.uptimeMs),
		ffmpeg: Boolean(g.ffmpeg),
		naze: Boolean(g.naze || g.nazeApiKey || g.NAZE_API_KEY),
		neosantara: Boolean(g.neosantara || g.neosantaraApiKey || g.NEOSANTARA_API_KEY),
		dbTipe: teks(g.dbTipe ?? g.databaseTipe, 30) || "lokal",
		mode: teks(g.mode, 30) || "-",
		prefix,
		zona: teks(g.zona, 40) || "-",
	};
}

export function sistemGambaran(globalObj, db) {
	const g = globalAman(globalObj);
	const d = dbAman(db);
	const info = infoDiagnosa(g);
	const perintah = aman(() => statistikRegistry(), {});
	return {
		ringkasan: `Sistem Rynn v32. Mode ${info.mode}. ${angka(perintah.total)} perintah terdaftar.`,
		diagnosa: potong(aman(() => laporanDiagnosa(info), [])),
		waktu: aman(() => waktuLokal(), null),
		kesehatan: aman(() => health(g), null),
		perintah,
		state: aman(() => stateUkuran(d), null),
		antrean: aman(() => antreanStatistik(d), null),
		otomasi: aman(() => ringkasan(d), null),
		catatan: "Gambaran disusun dari data yang sudah ada tanpa mengubah state.",
	};
}

export function sistemKesehatan(globalObj, db) {
	const g = globalAman(globalObj);
	const d = dbAman(db);
	const info = infoDiagnosa(g);
	const valid = aman(() => validasi(d), {});
	const masalah = potong(valid?.masalah);
	return {
		status: masalah.length ? "perlu perhatian" : "aktif",
		uptime: angka(g.uptimeMs ?? objek(g.process)?.uptimeMs),
		uptimeTeks: formatUptime(angka(g.uptimeMs ?? objek(g.process)?.uptimeMs)),
		memori: aman(() => memoriPeta(), {}),
		jadwal: aman(() => jadwalKerja(g), {}),
		cache: angka(aman(() => cacheInfo(g.cache), 0)),
		perintah: angka(aman(() => statistikRegistry().total, 0)),
		akses: potong(aman(() => aksesMatriks(d), [])),
		event: potong(aman(() => eventLog(d), [])),
		masalah,
		api: {
			naze: statusApiKey(info.naze),
			neosantara: statusApiKey(info.neosantara),
		},
		catatan: "Pemeriksaan hanya membaca data dan tidak membersihkan state.",
	};
}

export function sistemModul() {
	return {
		jumlah: DAFTAR_MODUL.length,
		daftar: DAFTAR_MODUL.map((nama) => ({ nama, tersedia: true })),
		kategori: potong(aman(() => daftarKategoriCommand(), [])),
		perintah: aman(() => statistikRegistry(), {}),
		catatan: "Daftar modul yang tersedia di repositori ini.",
	};
}

export function sistemState(db) {
	const d = dbAman(db);
	return {
		ukuran: aman(() => stateUkuran(d), { jumlah: 0, byte: 0, batas: 20 }),
		uji: aman(() => stateUji(d), { jumlah: 0, akanDihapus: 0, batas: 20 }),
		daftar: potong(aman(() => stateDaftar(d), [])),
		batas: aman(() => stateBatas(), {}),
		catatan: "Ringkasan dibaca tanpa pembersihan state.",
	};
}

export function sistemAntrean(db) {
	const d = dbAman(db);
	return {
		statistik: aman(() => antreanStatistik(d), { total: 0, menunggu: 0, jeda: 0, selesai: 0, lain: 0 }),
		daftar: potong(aman(() => antreanLihat(d), [])),
		catatan: "Antrean hanya diamati, tidak dijalankan.",
	};
}

export function sistemOtomasi(db) {
	const d = dbAman(db);
	const valid = aman(() => validasi(d), {});
	return {
		ringkasan: aman(() => ringkasan(d), {}),
		validasi: {
			aturan: potong(valid?.aturan),
			workflow: potong(valid?.workflow),
			masalah: potong(valid?.masalah),
		},
		audit: potong(aman(() => audit(d), [])),
		batas: aman(() => batas(), {}),
		izin: potong(aman(() => izin(), [])),
		catatan: "Pemeriksaan otomasi bersifat baca saja.",
	};
}

export function sistemBackup(db) {
	const d = dbAman(db);
	const kunci = Object.keys(d).slice(0, BATAS * 2);
	const ringkas = kunci.map((nama) => {
		const nilai = d[nama];
		const jumlah = Array.isArray(nilai) ? nilai.length : objek(nilai) ? Object.keys(nilai).length : 1;
		return {
			kunci: teks(nama, 60),
			jenis: Array.isArray(nilai) ? "larik" : objek(nilai) ? "objek" : typeof nilai,
			jumlah: angka(jumlah),
		};
	});
	return {
		totalKunci: kunci.length,
		ringkas,
		byte: angka(aman(() => JSON.stringify(ringkas).length, 0)),
		batas: BATAS * 2,
		siap: kunci.length > 0,
		catatan: "Ringkasan siap cadangan dihitung dari kunci utama db.",
	};
}

export function sistemLaporan(globalObj, db) {
	const g = globalAman(globalObj);
	const d = dbAman(db);
	const info = infoDiagnosa(g);
	const sehat = aman(() => health(g), null);
	return {
		baris: potong(aman(() => laporanDiagnosa(info), [])),
		health: sehat ? teks(aman(() => formatHealth(sehat), ""), 400) : "",
		metrik: potong(aman(() => metrik(d), [])),
		state: aman(() => stateUkuran(d), {}),
		otomasi: aman(() => ringkasan(d), {}),
		waktu: aman(() => waktuLokal(), null),
		catatan: "Laporan sistem disusun dari data yang sudah ada.",
	};
}
