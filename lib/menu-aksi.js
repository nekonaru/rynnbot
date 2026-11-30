// Router aksi spasi v36. Perintah dasar keluarga menerima aksi sebagai argumen pertama.
// Contoh: .pengumuman buat diarahkan ke case pengumumanbuat dengan sisa argumen.

import { daftarCommandV2 } from "./command-registry.js";
import { keluargaDari } from "./menu-builder.js";

function bangunDasar() {
	const fam = new Map();
	for (const e of daftarCommandV2()) {
		const k = (keluargaDari(e.command) || e.command).toLowerCase();
		fam.set(k, (fam.get(k) || 0) + 1);
	}
	const wajib = ["kota", "percobaan", "pemulihan"];
	for (const k of wajib) fam.set(k, (fam.get(k) || 0) + 2);
	return [...fam].filter(([, v]) => v > 1).map(([k]) => k);
}

// Semua keluarga yang ditampilkan sebagai satu entri menu memakai router ini.
export const DASAR_AKSI = new Set(bangunDasar());
const URUTAN = [...DASAR_AKSI].sort((a, b) => b.length - a.length);

let peta = null;

function bangunPeta() {
	if (peta) return peta;
	peta = new Map();
	for (const e of daftarCommandV2()) {
		const nama = e.command.toLowerCase();
		for (const dasar of URUTAN) {
			if (!nama.startsWith(dasar) || nama === dasar) continue;
			const aksi = nama.slice(dasar.length);
			if (!aksi || aksi.length > 24 || !/^[a-z0-9_]+$/.test(aksi)) continue;
			peta.set(`${dasar}:${aksi}`, nama);
		}
	}
	return peta;
}

export function resolusiAksi(command, args) {
	const dasar = String(command || "").toLowerCase();
	if (!DASAR_AKSI.has(dasar)) return null;
	if (!Array.isArray(args) || !args.length) return null;
	const aksi = String(args[0] || "").toLowerCase();
	const tujuan = bangunPeta().get(`${dasar}:${aksi}`);
	if (!tujuan) return null;
	return { command: tujuan, args: args.slice(1) };
}

export function daftarAksiDasar() {
	return [...DASAR_AKSI];
}
