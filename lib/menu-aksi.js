// Router aksi spasi v36. Perintah dasar keluarga menerima aksi sebagai argumen pertama.
// Contoh: .pengumuman buat diarahkan ke case pengumumanbuat dengan sisa argumen.

import { daftarCommandV2 } from "./command-registry.js";

// Hanya keluarga yang case dasarnya berupa petunjuk yang memakai router ini.
// Keluarga yang case dasarnya sudah mendistribusikan aksi sendiri dibiarkan apa adanya.
export const DASAR_AKSI = new Set([
	"pengumuman", "mode", "pet", "antrean", "proses", "log", "skor", "gruppi",
	"utang", "kebun", "karir", "pajak", "laga", "geometri", "belajar", "kuis",
	"kata", "acak", "bahasadaerah", "prestasi", "cache", "state", "pengingat",
	"favorit", "gelar", "iuran", "poli", "kunciaplikasi",
	"profil", "tugas", "media", "studi", "sains", "cerita", "laporan", "komunitas",
	"event", "workflow", "sistem", "asisten", "teki", "edukuis",
]);

let peta = null;

function bangunPeta() {
	if (peta) return peta;
	peta = new Map();
	for (const e of daftarCommandV2()) {
		const nama = e.command.toLowerCase();
		for (const dasar of DASAR_AKSI) {
			if (!nama.startsWith(dasar) || nama === dasar) continue;
			const aksi = nama.slice(dasar.length);
			if (!aksi || aksi.length > 20 || !/^[a-z0-9_]+$/.test(aksi)) continue;
			peta.set(`${dasar}:${aksi}`, nama);
			break;
		}
	}
	return peta;
}

export function resolusiAksi(command, args) {
	if (!DASAR_AKSI.has(String(command || "").toLowerCase())) return null;
	if (!Array.isArray(args) || !args.length) return null;
	const aksi = String(args[0] || "").toLowerCase();
	const tujuan = bangunPeta().get(`${command}:${aksi}`);
	if (!tujuan) return null;
	return { command: tujuan, args: args.slice(1) };
}

export function daftarAksiDasar() {
	return [...DASAR_AKSI];
}
